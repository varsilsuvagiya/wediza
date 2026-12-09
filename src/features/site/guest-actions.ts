"use server";

import { log, withLogging } from "@/lib/log";
import { createHash } from "node:crypto";
import { z } from "zod";
import { sql, dbError } from "@/lib/db/sql";
import { rateLimit } from "@/lib/ratelimit";
import { clientIp } from "@/lib/request";
import { verifyPassword } from "@/lib/password";
import { toE164 } from "@/lib/phone";
import { getPublishedSite, isExpired, isUnlocked, setUnlockCookie } from "./published";

export type GuestResult = { ok: true } | { ok: false; error: "invalid" | "rate_limited" | "wrong_password" | "validation" | "closed" | "server" };

export const unlockSite = withLogging("action.site.unlockSite", async function unlockSite(slug: string, password: string): Promise<GuestResult> {
  const ip = (await clientIp()) ?? "unknown";
  const limit = await rateLimit("site-unlock", `${ip}:${slug}`, 8, "15 m");
  if (!limit.success) return { ok: false, error: "rate_limited" };
  const site = await getPublishedSite(String(slug));
  if (!site || isExpired(site) || site.visibility !== "password" || !site.passwordHash) return { ok: false, error: "invalid" };
  if (typeof password !== "string" || password.length > 100 || !(await verifyPassword(password, site.passwordHash))) return { ok: false, error: "wrong_password" };
  await setUnlockCookie(site);
  return { ok: true };
});

const rsvpSchema = z.object({
  name: z.string().trim().min(1).max(120),
  phone: z.string().trim().max(30).optional(),
  guests: z.coerce.number().int().min(1).max(20),
  status: z.enum(["attending", "declined"]),
  eventIds: z.array(z.string().max(64)).max(20),
  message: z.string().trim().max(1000).optional(),
  website: z.string().max(0).optional(), // honeypot: real people leave it empty
});

export const submitRsvp = withLogging("action.site.submitRsvp", async function submitRsvp(slug: string, input: unknown): Promise<GuestResult> {
  const ip = (await clientIp()) ?? "unknown";
  const limit = await rateLimit("rsvp", `${ip}:${slug}`, 10, "1 h");
  if (!limit.success) return { ok: false, error: "rate_limited" };

  const site = await getPublishedSite(String(slug));
  if (!site || isExpired(site) || !(await isUnlocked(site))) return { ok: false, error: "invalid" };
  if (!site.snapshot.data.rsvp.enabled) return { ok: false, error: "closed" };
  const deadline = site.snapshot.data.rsvp.deadline;
  if (deadline && Date.now() > new Date(`${deadline}T23:59:59+05:30`).getTime()) return { ok: false, error: "closed" };

  const parsed = rsvpSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "validation" };
  if (parsed.data.website) return { ok: true }; // silently drop bots

  // Only event ids that exist on this site, and only real database ids.
  const known = new Set(site.snapshot.data.events.map((e) => e.id));
  const eventIds = parsed.data.eventIds.filter((id) => known.has(id) && z.string().uuid().safeParse(id).success);
  const phone = parsed.data.phone ? toE164(parsed.data.phone) : null;
  const secret = process.env.TOKEN_SECRET ?? "";

  const ipHash = createHash("sha256").update(`${ip}:${secret}`).digest("hex").slice(0, 32);
  try {
    await sql`
      insert into rsvps (wedding_id, guest_name, phone, guests_count, status, event_ids, message, ip_hash)
      values (${site.id}, ${parsed.data.name}, ${phone}, ${parsed.data.guests}, ${parsed.data.status}, ${eventIds}, ${parsed.data.message || null}, ${ipHash})`;
  } catch (e) {
    log.error("rsvp.save_failed", { entity: { type: "weddings", id: site.id }, error: e });
    return { ok: false, error: "server" };
  }
  return { ok: true };
});
