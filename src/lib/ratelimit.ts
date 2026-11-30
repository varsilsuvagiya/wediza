import "server-only";
import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";

type Window = `${number} ${"s" | "m" | "h"}`;
export type LimitResult = { success: boolean; reset: number };

const limiters = new Map<string, Ratelimit>();
const memory = new Map<string, { count: number; reset: number }>();
let warned = false;

function windowMs(window: Window): number {
  const [n, unit] = window.split(" ") as [string, "s" | "m" | "h"];
  return Number(n) * { s: 1_000, m: 60_000, h: 3_600_000 }[unit];
}

/**
 * Sliding-window rate limit. Uses Upstash Redis when configured (required in production:
 * serverless instances don't share memory). Falls back to an in-process map for local dev.
 */
export async function rateLimit(name: string, key: string, limit: number, window: Window): Promise<LimitResult> {
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;

  if (url && token) {
    const id = `${name}:${limit}:${window}`;
    let rl = limiters.get(id);
    if (!rl) {
      rl = new Ratelimit({ redis: new Redis({ url, token }), limiter: Ratelimit.slidingWindow(limit, window), prefix: `wediza:${name}` });
      limiters.set(id, rl);
    }
    const r = await rl.limit(key);
    return { success: r.success, reset: r.reset };
  }

  if (process.env.NODE_ENV === "production" && !warned) {
    warned = true;
    console.warn("[ratelimit] UPSTASH_REDIS_REST_URL not set — using per-instance memory limiter (not effective on serverless).");
  }
  const now = Date.now();
  const k = `${name}:${key}`;
  const entry = memory.get(k);
  if (!entry || entry.reset <= now) {
    memory.set(k, { count: 1, reset: now + windowMs(window) });
    return { success: true, reset: now + windowMs(window) };
  }
  entry.count += 1;
  return { success: entry.count <= limit, reset: entry.reset };
}
