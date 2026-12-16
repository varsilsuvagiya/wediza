import postgres from "postgres";

/**
 * Small Postgres client for the protection layer. Lives apart from "@/lib/db/sql" because the proxy (Node runtime)
 * cannot import "server-only" modules. Every call has a short timeout and, after a failure, the shared store is skipped
 * for 30 seconds: protection then falls back to per-instance memory instead of slowing or breaking the site.
 */
export type SecSql = ReturnType<typeof postgres>;
type G = { __wzSec?: SecSql; __wzSecDown?: number; __wzSecWarned?: boolean; __wzSecTest?: SecSql };
const g = globalThis as unknown as G;

export function secSql(): SecSql | null {
  if (g.__wzSecTest) return g.__wzSecTest;
  const url = process.env.DATABASE_URL;
  if (!url) return null;
  return (g.__wzSec ??= postgres(url, { prepare: false, max: Number(process.env.SECURITY_DB_POOL_MAX ?? 2), idle_timeout: 20, connect_timeout: 3, onnotice: () => {} }));
}

/** Run a query against the shared store. Resolves null when the store is unavailable, slow or not installed yet. */
export async function dbCall<T>(fn: (sql: SecSql) => Promise<T>, opts: { timeoutMs?: number } = {}): Promise<T | null> {
  const sql = secSql();
  if (!sql || Date.now() < (g.__wzSecDown ?? 0)) return null;
  let timer: ReturnType<typeof setTimeout> | undefined;
  const started = Date.now();
  const debug = process.env.SECURITY_DEBUG === "1";
  try {
    const out = await Promise.race([
      fn(sql),
      new Promise<never>((_, reject) => {
        timer = setTimeout(() => reject(new Error("shared store timeout")), opts.timeoutMs ?? 500);
        timer.unref?.();
      }),
    ]);
    if (debug) console.log(`[security] ok ${Date.now() - started}ms ${fn.toString().replace(/\s+/g, " ").slice(0, 90)}`);
    return out;
  } catch (e) {
    if (debug) console.log(`[security] FAIL ${Date.now() - started}ms ${e instanceof Error ? e.message : e}`);
    g.__wzSecDown = Date.now() + 30_000;
    if (!g.__wzSecWarned) {
      g.__wzSecWarned = true;
      console.warn("[security] shared store unavailable, using in-memory limits:", e instanceof Error ? e.message : e);
    }
    return null;
  } finally {
    if (timer) clearTimeout(timer);
  }
}

/** Tests only: point the layer at another database (or null to reset) and clear the failure memory. */
export function __setSecuritySql(sql: SecSql | null): void {
  g.__wzSecTest = sql ?? undefined;
  g.__wzSecDown = 0;
  g.__wzSecWarned = false;
}
