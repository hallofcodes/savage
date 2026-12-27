import { createHash, randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { DEFAULT_CSS } from "./css";

export type Comment = {
  id: string;
  body: string;
  style: string;
  hidden: boolean;
  at: number;
};
export type Message = {
  id: string;
  body: string;
  style: string;
  at: number;
  published: boolean;
  commentsOpen: boolean;
  comments: Comment[];
};
export type User = {
  id: string;
  handle: string;
  name: string;
  bio: string;
  css: string;
  keyHash: string;
  messages: Message[];
};
type DB = {
  users: Map<string, User>; // by handle
  sessions: Map<string, string>; // session id -> handle
  hits: Map<string, number[]>;
  salt: string;
};

const g = globalThis as unknown as { savage?: DB };
export const db: DB = (g.savage ??= {
  users: new Map(),
  sessions: new Map(),
  hits: new Map(),
  salt: randomBytes(16).toString("hex"),
});

export const token = (bytes = 8) => randomBytes(bytes).toString("base64url");
export const hash = (s: string) => createHash("sha256").update(s).digest("hex");

export function createUser(handle: string, name: string) {
  const key = token(32);
  db.users.set(handle, {
    id: token(),
    handle,
    name,
    bio: "",
    css: DEFAULT_CSS,
    keyHash: hash(key),
    messages: [],
  });
  return key;
}

export function userByKey(key: string) {
  const h = hash(key);
  return [...db.users.values()].find((u) => u.keyHash === h);
}

const COOKIE = "savage_session";

export async function startSession(handle: string) {
  const id = token(32);
  db.sessions.set(id, handle);
  (await cookies()).set(COOKIE, id, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
    secure: process.env.COOKIE_SECURE === "true",
  });
}

export async function endSession() {
  const jar = await cookies();
  db.sessions.delete(jar.get(COOKIE)?.value ?? "");
  jar.delete(COOKIE);
}

export async function currentUser() {
  const handle = db.sessions.get((await cookies()).get(COOKIE)?.value ?? "");
  return handle ? db.users.get(handle) : undefined;
}

/** Sliding one-minute rate limit. */
export function allow(bucket: string, max: number) {
  const now = Date.now();
  if (db.hits.size > 5000) db.hits.clear();
  const recent = (db.hits.get(bucket) ?? []).filter((t) => now - t < 60_000);
  if (recent.length >= max) return false;
  db.hits.set(bucket, [...recent, now]);
  return true;
}
