type Window = `${number} ${"s" | "m" | "h"}`;
export type LimitResult = { success: boolean; reset: number };

const memory = new Map<string, { count: number; reset: number }>();
let lastSweep = 0;

function windowMs(window: Window): number {
  const [n, unit] = window.split(" ") as [string, "s" | "m" | "h"];
  return Number(n) * { s: 1_000, m: 60_000, h: 3_600_000 }[unit];
}

/**
 * Fixed-window rate limit kept in this server process's memory.
 * Counts are per instance: on a single server that is exact; on serverless with many instances
 * each one counts separately, so pair it with edge rate limiting (Cloudflare / Vercel Firewall).
 */
export async function rateLimit(name: string, key: string, limit: number, window: Window): Promise<LimitResult> {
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
