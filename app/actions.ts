"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import {
  endSession,
  findSettings,
  hash,
  requireAdmin,
  requireUser,
  setupCode,
  startSession,
  token,
} from "@/lib/auth";
import { DEFAULT_CSS } from "@/lib/css";
import { db } from "@/lib/db";
import { GUIDELINES, PRIVACY, TERMS } from "@/lib/legal";
import { allow } from "@/lib/limit";

export type State = {
  error?: string;
  ok?: string;
  key?: string;
  handle?: string;
};

const text = (f: FormData, k: string, max: number) =>
  String(f.get(k) ?? "")
    .trim()
    .slice(0, max);
const HANDLE = /^[a-z0-9_]{3,20}$/;

function newAccount(f: FormData) {
  const handle = text(f, "handle", 20).toLowerCase();
  const key = token();

  return {
    key,
    handle,
    data: {
      handle,
      name: text(f, "name", 40) || handle,
      keyHash: hash(key),
      css: DEFAULT_CSS,
    },
  };
}

export async function setup(_: State, f: FormData): Promise<State> {
  if (await findSettings()) return { error: "Setup is already complete." };

  if (!(await allow("setup", 5)))
    return { error: "Too many tries. Wait a minute." };

  if (text(f, "code", 100) !== setupCode())
    return { error: "Wrong setup code. Check the server console." };

  const { key, handle, data } = newAccount(f);
  if (!HANDLE.test(handle))
    return { error: "Handle: 3–20 letters, numbers or _" };

  // Creating row 1 inside the transaction means only one setup can ever succeed.
  const [, admin] = await db.$transaction([
    db.setting.create({
      data: {
        id: 1,
        siteName: text(f, "siteName", 30) || "Savage",
        tagline: text(f, "tagline", 80) || "If you want to be savage",
        registrationOpen: f.get("registrationOpen") === "on",
        terms: TERMS,
        privacy: PRIVACY,
        guidelines: GUIDELINES,
      },
    }),
    db.user.create({ data: { ...data, role: "admin" } }),
  ]);

  await startSession(admin.id);
  return { key, handle };
}

export async function signUp(_: State, f: FormData): Promise<State> {
  const settings = await findSettings();
  if (!settings?.registrationOpen) return { error: "Sign-ups are closed." };

  const { key, handle, data } = newAccount(f);
  if (!HANDLE.test(handle))
    return { error: "Handle: 3–20 letters, numbers or _" };

  if (f.get("agree") !== "on")
    return { error: "Please accept the terms first." };

  if (!(await allow("signup", 5)))
    return { error: "Too many accounts. Wait a minute." };

  if (await db.user.findUnique({ where: { handle } }))
    return { error: "That handle is taken." };

  const user = await db.user.create({ data }).catch(() => null);
  if (!user) return { error: "That handle is taken." };

  await startSession(user.id);
  return { key, handle };
}

export async function signIn(_: State, f: FormData): Promise<State> {
  if (!(await allow("login", 10)))
    return { error: "Too many tries. Wait a minute." };

  const user = await db.user.findUnique({
    where: { keyHash: hash(text(f, "key", 100)) },
  });

  if (!user) return { error: "Key not recognised. It may have been replaced." };

  if (user.suspended) return { error: "This account is suspended." };

  await startSession(user.id);
  redirect("/dashboard");
}

export async function signOut() {
  await endSession();
  redirect("/");
}

export async function sendMessage(_: State, f: FormData): Promise<State> {
  const user = await db.user.findUnique({
    where: { handle: text(f, "handle", 20) },
  });
  const body = text(f, "body", 500);

  if (!user || user.suspended || !body)
    return { error: "Write something first." };

  if (!(await allow(`msg:${user.id}`, 5)))
    return { error: "Slow down, savage." };

  if ((await db.message.count({ where: { userId: user.id } })) >= 500)
    return { error: "This inbox is full." };

  await db.message.create({
    data: { userId: user.id, body, style: text(f, "style", 600) },
  });

  return { ok: "Sent anonymously 🔥 It appears if they publish it." };
}

const visible = (id: string) =>
  db.message.findFirst({
    where: { id, published: true, user: { suspended: false } },
  });

export async function addComment(_: State, f: FormData): Promise<State> {
  const msg = await visible(text(f, "messageId", 40));
  const body = text(f, "body", 300);

  if (!msg?.commentsOpen || !body) return { error: "Cannot comment here." };

  if (!(await allow(`comment:${msg.id}`, 8)))
    return { error: "Slow down, savage." };

  if ((await db.comment.count({ where: { messageId: msg.id } })) >= 200)
    return { error: "Comment limit reached." };

  await db.comment.create({
    data: { messageId: msg.id, body, style: text(f, "style", 600) },
  });
  revalidatePath("/u/[handle]", "page");

  return { ok: "Comment posted." };
}

export async function report(_: State, f: FormData): Promise<State> {
  const msg = await visible(text(f, "messageId", 40));
  const commentId = text(f, "commentId", 40) || null;

  if (
    !msg ||
    (commentId &&
      !(await db.comment.findFirst({
        where: { id: commentId, messageId: msg.id },
      })))
  ) {
    return { error: "That post is no longer available." };
  }

  if (!(await allow("report", 5)))
    return { error: "Too many reports. Wait a minute." };

  if ((await db.report.count({ where: { messageId: msg.id } })) < 20) {
    await db.report.create({
      data: {
        messageId: msg.id,
        commentId,
        reason: text(f, "reason", 200) || "No reason given",
      },
    });
  }

  return { ok: "Reported. Thank you." };
}

// Owner actions: every query is filtered by the signed-in user's id.
export async function moderate(f: FormData) {
  const user = await requireUser();
  const mine = { id: text(f, "messageId", 40), userId: user.id };
  const comment = { id: text(f, "commentId", 40), message: mine };
  const op = f.get("op");

  if (op === "delete") await db.message.deleteMany({ where: mine });
  else if (op === "deleteComment")
    await db.comment.deleteMany({ where: comment });
  else if (op === "hideComment") {
    const c = await db.comment.findFirst({ where: comment });
    if (c)
      await db.comment.update({
        where: { id: c.id },
        data: { hidden: !c.hidden },
      });
  } else {
    const m = await db.message.findFirst({ where: mine });
    if (m && op === "publish")
      await db.message.update({
        where: { id: m.id },
        data: { published: !m.published },
      });
    if (m && op === "lock")
      await db.message.update({
        where: { id: m.id },
        data: { commentsOpen: !m.commentsOpen },
      });
  }
  
  revalidatePath("/dashboard");
}

export async function saveProfile(_: State, f: FormData): Promise<State> {
  const user = await requireUser();
  await db.user.update({
    where: { id: user.id },
    data: {
      name: text(f, "name", 40) || user.handle,
      bio: text(f, "bio", 160),
      css: text(f, "css", 5000),
    },
  });
  
  revalidatePath("/", "layout");
  return { ok: "Saved" };
}

export async function newKey(): Promise<State> {
  const user = await requireUser();
  const key = token();
  await db.$transaction([
    db.user.update({ where: { id: user.id }, data: { keyHash: hash(key) } }),
    db.session.deleteMany({ where: { userId: user.id } }),
  ]);
  await startSession(user.id);
  
  return { key, handle: user.handle };
}

export async function deleteAccount() {
  const user = await requireUser();
  
  if (user.role === "admin") return;
  await endSession();
  await db.user.delete({ where: { id: user.id } });
  
  redirect("/");
}

export async function saveSettings(_: State, f: FormData): Promise<State> {
  await requireAdmin();
  await db.setting.update({
    where: { id: 1 },
    data: {
      siteName: text(f, "siteName", 30) || "Savage",
      tagline: text(f, "tagline", 80),
      registrationOpen: f.get("registrationOpen") === "on",
    },
  });
  
  revalidatePath("/", "layout");
  return { ok: "Saved" };
}

export async function savePages(_: State, f: FormData): Promise<State> {
  await requireAdmin();
  await db.setting.update({
    where: { id: 1 },
    data: {
      terms: text(f, "terms", 20000),
      privacy: text(f, "privacy", 20000),
      guidelines: text(f, "guidelines", 20000),
    },
  });
  
  revalidatePath("/", "layout");
  return { ok: "Saved" };
}

export async function adminAction(f: FormData) {
  await requireAdmin();
  const id = text(f, "id", 40);
  const op = f.get("op");
  const target = { id, role: "user" }; // the admin account can never be targeted
  
  if (op === "suspend" || op === "restore") {
    await db.user.updateMany({
      where: target,
      data: { suspended: op === "suspend" },
    });
    if (op === "suspend")
      await db.session.deleteMany({ where: { user: target } });
  } else if (op === "deleteUser") await db.user.deleteMany({ where: target });
  else if (op === "dismiss") await db.report.deleteMany({ where: { id } });
  else if (op === "removeReported") {
    const r = await db.report.findUnique({ where: { id } });
    if (r?.commentId)
      await db.comment.deleteMany({ where: { id: r.commentId } });
    else if (r) await db.message.deleteMany({ where: { id: r.messageId } });
  }
  
  revalidatePath("/admin", "layout");
}
