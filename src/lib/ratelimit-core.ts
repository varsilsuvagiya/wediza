import { dbCall } from "./security/db";
import { hashKey } from "./security/ip";

type Window = `${number} ${"s" | "m" | "h"}`;
export type LimitResult = { success: boolean; reset: number };

const memory = new Map<string, { count: number; reset: number }>();
let lastSweep = 0;

function windowMs(window: Window): number {
  const [n, unit] = window.split(" ") as [string, "s" | "m" | "h"];
  return Number(n) * { s: 1_000, m: 60_000, h: 3_600_000 }[unit];
}

/**
 * Fixed-window rate limit counted in the shared database, so every server instance sees the same number
 * (the security boundary). Keys are hashed before they are stored. If the shared store is unavailable the limit
 * falls back to this instance's memory (see localRateLimit), so an outage degrades protection but never the site.
 */
export async function rateLimit(name: string, key: string, limit: number, window: Window): Promise<LimitResult> {
  const row = await dbCall((sql) => sql`select hits, reset_at from rate_hit(${`rl:${name}:${hashKey(key)}`}, ${windowMs(window) / 1000})`);
  const r = (row as unknown as { hits: number; reset_at: string | Date }[] | null)?.[0];
  if (r) return { success: Number(r.hits) <= limit, reset: new Date(r.reset_at).getTime() };
  return localRateLimit(name, key, limit, window);
}

/**
 * Fixed-window rate limit kept in this server process's memory.
 * Counts are per instance: exact on one server, only a fallback on serverless (see rateLimit).
 */
export async function localRateLimit(name: string, key: string, limit: number, window: Window): Promise<LimitResult> {
  const now = Date.now();
  // Drop expired entries once a minute so the map can't grow without bound.
  if (now - lastSweep > 60_000) {
    lastSweep = now;
    for (const [k, v] of memory) if (v.reset <= now) memory.delete(k);
  }
  const k = `${name}:${limit}:${window}:${key}`;
  const entry = memory.get(k);
  if (!entry || entry.reset <= now) {
    const reset = now + windowMs(window);
    memory.set(k, { count: 1, reset });
    return { success: true, reset };
  }
  entry.count += 1;
  return { success: entry.count <= limit, reset: entry.reset };
}
