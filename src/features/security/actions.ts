"use server";

import { isIP } from "node:net";
import { z } from "zod";
import { withLogging } from "@/lib/log";
import { sql, dbError } from "@/lib/db/sql";
import { audit } from "@/lib/audit";
import { clientIp } from "@/lib/request";
import { ownerOrError } from "@/lib/security/owner";
import { ipKey } from "@/lib/security/ip";
import { invalidateLists, rememberBlock } from "@/lib/security/lists";
import { recordSecurityEvent } from "@/lib/security/events";
import { hashKey } from "@/lib/security/ip";

export type SecurityResult = { ok?: true; error?: string };

const uuid = z.string().uuid();
const ip = z.string().trim().max(45).refine((v) => isIP(v) !== 0, "Enter a valid IPv4 or IPv6 address.").transform((v) => ipKey(v)!);
const note = z.string().trim().max(200).optional();

/** Trail of every owner action in the security events table (the activity log gets a matching entry through audit()). */
async function trail(admin: { userId: string }, action: string, reason: string, meta: Record<string, unknown>, address?: string) {
  await recordSecurityEvent({ type: "admin_action", severity: "info", reason, action, sessionRef: admin.userId, ip: address ?? null, ipHash: address ? hashKey(address) : null, meta });
  await audit({ actorId: admin.userId, actorType: "admin", action: `security.${action}`, entity: "security", diff: { reason, ...meta } });
}

const blockSchema = z.object({
  ip,
  /** Minutes, or null for "until an owner lifts it". */
  minutes: z.number().int().min(1).max(525_600).nullable(),
  reason: z.string().trim().min(1, "Give a reason.").max(300),
});

export const blockIpAction = withLogging("action.security.blockIp", async function blockIpAction(input: unknown): Promise<SecurityResult> {
  const auth = await ownerOrError();
  if ("error" in auth) return auth;
  const p = blockSchema.safeParse(input);
  if (!p.success) return { error: p.error.issues[0]?.message ?? "Invalid block." };
  const own = await clientIp();
  if (own && ipKey(own) === p.data.ip) return { error: "That is your own address; blocking it could lock you out." };
  try {
    const [allowed] = await sql`select 1 from ip_allow where ip = ${p.data.ip}`;
    if (allowed) return { error: "That address is on the allow list. Remove it from the allow list first." };
    await sql`select block_ip(${p.data.ip}, 'admin', ${p.data.reason}, ${p.data.minutes}, null, ${auth.admin.userId})`;
  } catch (e) {
    return { error: dbError(e) };
  }
  rememberBlock(p.data.ip, p.data.minutes === null ? null : Date.now() + p.data.minutes * 60_000);
  await trail(auth.admin, "ip_block", p.data.reason, { minutes: p.data.minutes }, p.data.ip);
  return { ok: true };
});

export const unblockIpAction = withLogging("action.security.unblockIp", async function unblockIpAction(blockId: string): Promise<SecurityResult> {
  const auth = await ownerOrError();
  if ("error" in auth) return auth;
  if (!uuid.safeParse(blockId).success) return { error: "Invalid block." };
  let released: { ip: string } | undefined;
  try {
    [released] = await sql<{ ip: string }[]>`update ip_blocks set released_at = now(), released_by = ${auth.admin.userId} where id = ${blockId} and released_at is null returning ip`;
  } catch (e) {
    return { error: dbError(e) };
  }
  if (!released) return { error: "That block is already lifted." };
  invalidateLists();
  await trail(auth.admin, "ip_unblock", "Block lifted", {}, released.ip);
  return { ok: true };
});

export const allowIpAction = withLogging("action.security.allowIp", async function allowIpAction(input: unknown): Promise<SecurityResult> {
  const auth = await ownerOrError();
  if ("error" in auth) return auth;
  const p = z.object({ ip, note }).safeParse(input);
  if (!p.success) return { error: p.error.issues[0]?.message ?? "Invalid address." };
  try {
    await sql`insert into ip_allow (ip, note, created_by) values (${p.data.ip}, ${p.data.note ?? null}, ${auth.admin.userId}) on conflict (ip) do update set note = excluded.note`;
    await sql`update ip_blocks set released_at = now(), released_by = ${auth.admin.userId} where ip = ${p.data.ip} and released_at is null`;
  } catch (e) {
    return { error: dbError(e) };
  }
  invalidateLists();
  await trail(auth.admin, "ip_allow", p.data.note ?? "Allow-listed", {}, p.data.ip);
  return { ok: true };
});

export const removeAllowAction = withLogging("action.security.removeAllow", async function removeAllowAction(addr: string): Promise<SecurityResult> {
  const auth = await ownerOrError();
  if ("error" in auth) return auth;
  const p = ip.safeParse(addr);
  if (!p.success) return { error: "Invalid address." };
  try {
    await sql`delete from ip_allow where ip = ${p.data}`;
  } catch (e) {
    return { error: dbError(e) };
  }
  invalidateLists();
  await trail(auth.admin, "ip_allow_removed", "Removed from the allow list", {}, p.data);
  return { ok: true };
});

/** Mark a detection as a false positive; optionally lift the block and allow-list the address so it cannot recur. */
export const reviewEventAction = withLogging("action.security.reviewEvent", async function reviewEventAction(eventId: string, input: unknown): Promise<SecurityResult> {
  const auth = await ownerOrError();
  if ("error" in auth) return auth;
  const p = z.object({ falsePositive: z.boolean(), allowAddress: z.boolean().default(false) }).safeParse(input);
  if (!uuid.safeParse(eventId).success || !p.success) return { error: "Invalid review." };
  let row: { ip: string | null } | undefined;
  try {
    [row] = await sql<{ ip: string | null }[]>`update security_events set false_positive = ${p.data.falsePositive}, reviewed_by = ${auth.admin.userId}, reviewed_at = now() where id = ${eventId} returning ip`;
    if (row?.ip && p.data.falsePositive && p.data.allowAddress) {
      await sql`insert into ip_allow (ip, note, created_by) values (${row.ip}, 'False positive', ${auth.admin.userId}) on conflict (ip) do nothing`;
      await sql`update ip_blocks set released_at = now(), released_by = ${auth.admin.userId} where ip = ${row.ip} and released_at is null`;
    }
  } catch (e) {
    return { error: dbError(e) };
  }
  if (!row) return { error: "Event not found." };
  invalidateLists();
  await trail(auth.admin, "event_review", p.data.falsePositive ? "Marked as a false positive" : "Review cleared", { eventId, allowAddress: p.data.allowAddress }, row.ip ?? undefined);
  return { ok: true };
});

const settingsSchema = z
  .object({
    guardEnabled: z.boolean(),
    pagesPerMinute: z.number().int().min(10).max(5000),
    distinctPerMinute: z.number().int().min(3).max(500),
    distinctPer10Min: z.number().int().min(5).max(2000),
    artDeniedPer10Min: z.number().int().min(3).max(500),
    throttleScore: z.number().int().min(10).max(1000),
    blockScore: z.number().int().min(20).max(2000),
    blockMinutes: z.number().int().min(1).max(10080),
    eventRetentionDays: z.number().int().min(7).max(730),
  })
  .refine((s) => s.blockScore >= s.throttleScore, { message: "The block score must not be lower than the throttle score." });

export const saveGuardSettingsAction = withLogging("action.security.saveSettings", async function saveGuardSettingsAction(input: unknown): Promise<SecurityResult> {
  const auth = await ownerOrError();
  if ("error" in auth) return auth;
  const p = settingsSchema.safeParse(input);
  if (!p.success) return { error: p.error.issues[0]?.message ?? "Invalid settings." };
  const s = p.data;
  try {
    await sql`
      update security_settings set guard_enabled = ${s.guardEnabled}, pages_per_minute = ${s.pagesPerMinute}, distinct_per_minute = ${s.distinctPerMinute},
        distinct_per_10min = ${s.distinctPer10Min}, art_denied_per_10min = ${s.artDeniedPer10Min}, throttle_score = ${s.throttleScore},
        block_score = ${s.blockScore}, block_minutes = ${s.blockMinutes}, event_retention_days = ${s.eventRetentionDays},
        updated_at = now(), updated_by = ${auth.admin.userId}
      where id`;
  } catch (e) {
    return { error: dbError(e) };
  }
  invalidateLists();
  await trail(auth.admin, "settings", "Protection settings saved", s);
  return { ok: true };
});
