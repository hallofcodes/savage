import { createHash, randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { cache } from "react";
import { db } from "./db";
import { connection } from "next/server";

const COOKIE = "savage_session";
const MAX_AGE = 60 * 60 * 24 * 365;

export const token = (bytes = 32) => randomBytes(bytes).toString("base64url");
export const hash = (s: string) => createHash("sha256").update(s).digest("hex");

export async function startSession(userId: string) {
  const id = token();
  await db.session.create({
    data: {
      id: hash(id),
      userId,
      expiresAt: new Date(Date.now() + MAX_AGE * 1000),
    },
  });
  (await cookies()).set(COOKIE, id, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: MAX_AGE,
    secure: process.env.COOKIE_SECURE === "true",
  });
}

export async function endSession() {
  const jar = await cookies();
  await db.session.deleteMany({
    where: { id: hash(jar.get(COOKIE)?.value ?? "") },
  });
  jar.delete(COOKIE);
}

export const currentUser = cache(async () => {
  await connection();

  const id = (await cookies()).get(COOKIE)?.value;
  if (!id) return null;

  const s = await db.session.findUnique({
    where: { id: hash(id) },
    include: { user: true },
  });

  return s && s.expiresAt.getTime() > Date.now() && !s.user.suspended
    ? s.user
    : null;
});

export async function requireUser() {
  return (await currentUser()) ?? redirect("/enter");
}

export async function requireAdmin() {
  const user = await requireUser();
  if (user.role !== "admin") notFound();
  return user;
}

export const findSettings = cache(() =>
  db.setting.findUnique({ where: { id: 1 } }),
);

/** Pages call this so a fresh install lands on the setup screen. */
export async function requireSetup() {
  return (await findSettings()) ?? redirect("/setup");
}

const g = globalThis as unknown as { setupCode?: string };

/** Proves whoever runs setup can read the server console. */
export function setupCode() {
  if (process.env.SETUP_CODE) return process.env.SETUP_CODE;
  if (!g.setupCode) {
    g.setupCode = randomBytes(4).toString("hex");
    console.log(`\n🔥 Savage first-launch setup code: ${g.setupCode}\n`);
  }
  return g.setupCode;
}
