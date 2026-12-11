import { dbCall } from "./db";

export type GuardSettings = {
  guardEnabled: boolean; pagesPerMinute: number; distinctPerMinute: number; distinctPer10Min: number; artDeniedPer10Min: number;
  throttleScore: number; blockScore: number; blockMinutes: number; eventRetentionDays: number;
};

export const DEFAULT_SETTINGS: GuardSettings = {
  guardEnabled: true, pagesPerMinute: 60, distinctPerMinute: 15, distinctPer10Min: 40, artDeniedPer10Min: 15,
  throttleScore: 60, blockScore: 100, blockMinutes: 60, eventRetentionDays: 90,
};

type Lists = { at: number; settings: GuardSettings; blocks: Map<string, number | null>; allow: Set<string> };
const TTL = 60_000;
const g = globalThis as unknown as { __wzLists?: Lists };

type Row = Record<string, unknown>;

/**
 * Settings, active blocks and the allow list, cached per instance for a minute: one query set per instance per minute,
 * nothing per request. A change made by an owner reaches the other instances within that minute.
 */
export async function getLists(): Promise<Lists> {
  const cached = g.__wzLists;
  if (cached && Date.now() - cached.at < TTL) return cached;
  const fresh = await dbCall(async (sql) => {
    const [s] = (await sql`select * from security_settings where id`) as unknown as Row[];
    const blocks = (await sql`select ip, expires_at from ip_blocks where released_at is null and (expires_at is null or expires_at > now())`) as unknown as Row[];
    const allow = (await sql`select ip from ip_allow`) as unknown as Row[];
    return { s, blocks, allow };
  }, { timeoutMs: 800 });
  if (fresh) {
    const s = fresh.s;
    g.__wzLists = {
      at: Date.now(),
      settings: s ? {
        guardEnabled: Boolean(s.guard_enabled), pagesPerMinute: Number(s.pages_per_minute), distinctPerMinute: Number(s.distinct_per_minute),
        distinctPer10Min: Number(s.distinct_per_10min), artDeniedPer10Min: Number(s.art_denied_per_10min), throttleScore: Number(s.throttle_score),
        blockScore: Number(s.block_score), blockMinutes: Number(s.block_minutes), eventRetentionDays: Number(s.event_retention_days),
      } : DEFAULT_SETTINGS,
      blocks: new Map(fresh.blocks.map((b) => [String(b.ip), b.expires_at ? new Date(b.expires_at as string).getTime() : null])),
      allow: new Set(fresh.allow.map((a) => String(a.ip))),
    };
    return g.__wzLists;
  }
  // Store unavailable: keep what we knew (or defaults) and look again in 5 seconds.
  g.__wzLists = { at: Date.now() - TTL + 5_000, settings: cached?.settings ?? DEFAULT_SETTINGS, blocks: cached?.blocks ?? new Map(), allow: cached?.allow ?? new Set() };
  return g.__wzLists;
}

export function isBlocked(lists: Lists, key: string): boolean {
  if (!lists.blocks.has(key)) return false;
  const exp = lists.blocks.get(key);
  return exp === null || (exp ?? 0) > Date.now();
}

/** Apply a change on this instance at once; the others catch up within the cache time. */
export function rememberBlock(key: string, expiresAtMs: number | null): void {
  g.__wzLists?.blocks.set(key, expiresAtMs);
}
export function invalidateLists(): void {
  g.__wzLists = undefined;
}
