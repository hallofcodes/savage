import { randomBytes } from "node:crypto";
import { headers } from "next/headers";
import { hash } from "./auth";

// Short-lived and in memory on purpose: addresses are never written to the database.
const g = globalThis as unknown as {
  limits?: { salt: string; hits: Map<string, number[]> };
};
type Limits = NonNullable<typeof g.limits>;
const state: Limits = (g.limits ??= {
  salt: randomBytes(16).toString("hex"),
  hits: new Map(),
});

/** Sliding one-minute limit per visitor. */
export async function allow(bucket: string, max: number) {
  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0] ?? "local";
  const key = `${bucket}:${hash(state.salt + ip)}`;
  const now = Date.now();
  if (state.hits.size > 5000) state.hits.clear();
  const recent = (state.hits.get(key) ?? []).filter((t) => now - t < 60_000);
  if (recent.length >= max) return false;
  state.hits.set(key, [...recent, now]);
  return true;
}
