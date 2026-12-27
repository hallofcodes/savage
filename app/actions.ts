"use server";
import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import {
  allow,
  createUser,
  currentUser,
  db,
  endSession,
  hash,
  startSession,
  token,
  userByKey,
} from "@/lib/store";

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

// Only a salted hash of the address is held, for rate limiting. It is never attached to a message.
async function visitor() {
  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0] ?? "local";
  return hash(db.salt + ip);
}

export async function signUp(_: State, f: FormData): Promise<State> {
  const handle = text(f, "handle", 20).toLowerCase();
  if (!/^[a-z0-9_]{3,20}$/.test(handle))
    return { error: "Handle: 3–20 letters, numbers or _" };
  if (!allow(`signup:${await visitor()}`, 5))
    return { error: "Too many accounts. Wait a minute." };
  if (db.users.has(handle)) return { error: "That handle is taken." };
  if (db.users.size >= 1000) return { error: "Server is full." };
  const key = createUser(handle, text(f, "name", 40) || handle);
  await startSession(handle);
  return { key, handle };
}

export async function signIn(_: State, f: FormData): Promise<State> {
  if (!allow(`login:${await visitor()}`, 10))
    return { error: "Too many tries. Wait a minute." };
  const user = userByKey(text(f, "key", 100));
  if (!user)
    return {
      error:
        "Key not recognised. It may have been replaced, or the server restarted.",
    };
  await startSession(user.handle);
  redirect("/dashboard");
}

export async function signOut() {
  await endSession();
  redirect("/");
}

export async function sendMessage(_: State, f: FormData): Promise<State> {
  const user = db.users.get(text(f, "handle", 20));
  const body = text(f, "body", 500);
  if (!user || !body) return { error: "Write something first." };
  if (!allow(`msg:${user.id}:${await visitor()}`, 5))
    return { error: "Slow down, savage." };
  if (user.messages.length >= 200) return { error: "This inbox is full." };
  user.messages.unshift({
    id: token(),
    body,
    style: text(f, "style", 600),
    at: Date.now(),
    published: false,
    commentsOpen: true,
    comments: [],
  });
  return { ok: "Sent anonymously 🔥 It appears if they publish it." };
}

export async function addComment(_: State, f: FormData): Promise<State> {
  const handle = text(f, "handle", 20);
  const msg = db.users
    .get(handle)
    ?.messages.find((m) => m.id === text(f, "messageId", 20));
  const body = text(f, "body", 300);
  if (!msg?.published || !msg.commentsOpen || !body)
    return { error: "Cannot comment here." };
  if (!allow(`comment:${msg.id}:${await visitor()}`, 8))
    return { error: "Slow down, savage." };
  if (msg.comments.length >= 100) return { error: "Comment limit reached." };
  msg.comments.push({
    id: token(),
    body,
    style: text(f, "style", 600),
    hidden: false,
    at: Date.now(),
  });
  revalidatePath(`/u/${handle}`);
  return { ok: "Posted." };
}

// Owner actions: they only ever look inside the signed-in user's own data.
export async function moderate(f: FormData) {
  const user = await currentUser();
  if (!user) redirect("/enter");
  const msg = user.messages.find((m) => m.id === f.get("messageId"));
  if (!msg) return;
  const comment = msg.comments.find((c) => c.id === f.get("commentId"));
  switch (f.get("op")) {
    case "publish":
      msg.published = !msg.published;
      break;
    case "lock":
      msg.commentsOpen = !msg.commentsOpen;
      break;
    case "delete":
      user.messages = user.messages.filter((m) => m !== msg);
      break;
    case "hideComment":
      if (comment) comment.hidden = !comment.hidden;
      break;
    case "deleteComment":
      msg.comments = msg.comments.filter((c) => c !== comment);
      break;
  }
  revalidatePath("/dashboard");
}

export async function saveProfile(_: State, f: FormData): Promise<State> {
  const user = await currentUser();
  if (!user) redirect("/enter");
  user.name = text(f, "name", 40) || user.handle;
  user.bio = text(f, "bio", 160);
  user.css = text(f, "css", 5000);
  revalidatePath("/dashboard");
  return { ok: "Saved." };
}

export async function newKey(): Promise<State> {
  const user = await currentUser();
  if (!user) redirect("/enter");
  const key = token(32);
  user.keyHash = hash(key);
  for (const [id, h] of db.sessions)
    if (h === user.handle) db.sessions.delete(id);
  await startSession(user.handle);
  return { key, handle: user.handle };
}
