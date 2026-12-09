"use server";

import { withLogging } from "@/lib/log";
import { z } from "zod";
import { sql } from "@/lib/db/sql";
import { setWeddingStatus } from "@/features/payments/server";
import { rateLimit } from "@/lib/ratelimit";
import { clientIp } from "@/lib/request";
import { audit } from "@/lib/audit";
import { sendEmail } from "@/lib/email";
import { site } from "@/lib/site";
import { sectionKeys } from "@/templates/engine/types";
import { loadPreview } from "./public";

export type PreviewResult = { ok: true } | { ok: false; error: "invalid" | "closed" | "rate_limited" | "validation" | "server" };

const feedbackSchema = z.object({
  message: z.string().trim().min(1).max(5000),
  section: z.enum(sectionKeys).optional(),
  name: z.string().trim().max(120).optional(),
});
const approveSchema = z.object({ name: z.string().trim().min(2).max(120), confirm: z.literal(true) });

async function notifyAdmin(subject: string, lines: string[], weddingId: string) {
  const to = process.env.ADMIN_NOTIFY_EMAIL;
  if (!to) return;
  await sendEmail({ to, subject, template: "preview_response", weddingId, text: [...lines, "", `Open: ${site.url}/admin/projects/${weddingId}/previews`].join("\n") });
}

export const submitPreviewFeedback = withLogging("action.previews.submitPreviewFeedback", async function submitPreviewFeedback(token: string, input: unknown): Promise<PreviewResult> {
  const ip = (await clientIp()) ?? "unknown";
  if (!(await rateLimit("preview-feedback", `${ip}:${String(token).slice(0, 12)}`, 20, "1 h")).success) return { ok: false, error: "rate_limited" };
  const p = await loadPreview(String(token));
  if (p.state !== "ok") return { ok: false, error: "invalid" };
  if (p.status !== "sent" && p.status !== "changes_requested") return { ok: false, error: "closed" };
  const parsed = feedbackSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "validation" };

  try {
    await sql`insert into customer_feedback (design_revision_id, message, section_key, author_name) values (${p.revisionId}, ${parsed.data.message}, ${parsed.data.section ?? null}, ${parsed.data.name || null})`;
  } catch {
    return { ok: false, error: "server" };
  }

  if (p.status === "sent") {
    await sql`update design_revisions set status = 'changes_requested', changes_requested_at = ${new Date().toISOString()} where id = ${p.revisionId} and status = 'sent'`.catch(() => undefined);
    await setWeddingStatus(p.weddingId, "revision_in_progress", `Changes requested on preview ${p.number}`, null).catch(() => undefined);
  }
  await audit({ actorType: "customer_token", action: "preview.feedback", entity: "weddings", entityId: p.weddingId, diff: { revision: p.number } });
  await notifyAdmin(`Changes requested (preview ${p.number})`, [parsed.data.name ? `From: ${parsed.data.name}` : "", parsed.data.section ? `Section: ${parsed.data.section}` : "", "", parsed.data.message].filter(Boolean), p.weddingId);
  return { ok: true };
});

export const approvePreview = withLogging("action.previews.approvePreview", async function approvePreview(token: string, input: unknown): Promise<PreviewResult> {
  const ip = (await clientIp()) ?? "unknown";
  if (!(await rateLimit("preview-approve", `${ip}:${String(token).slice(0, 12)}`, 10, "1 h")).success) return { ok: false, error: "rate_limited" };
  const p = await loadPreview(String(token));
  if (p.state !== "ok") return { ok: false, error: "invalid" };
  if (p.status !== "sent" && p.status !== "changes_requested") return { ok: false, error: "closed" };
  const parsed = approveSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "validation" };

  const now = new Date().toISOString();
  let updated: { id: string }[];
  try {
    updated = await sql<{ id: string }[]>`
      update design_revisions
      set status = 'approved', approved_at = ${now}, approved_by_name = ${parsed.data.name}, approved_ip = ${ip === "unknown" ? null : ip}
      where id = ${p.revisionId} and status in ('sent', 'changes_requested')
      returning id`;
  } catch {
    return { ok: false, error: "server" };
  }
  if (!updated.length) return { ok: false, error: "closed" };

  // No actor: the customer approved via the token link (history shows no admin).
  await setWeddingStatus(p.weddingId, "final_approval", `Approved by ${parsed.data.name} (preview ${p.number})`, null).catch(() => undefined);
  await audit({ actorType: "customer_token", action: "preview.approve", entity: "weddings", entityId: p.weddingId, diff: { revision: p.number, name: parsed.data.name } });
  await notifyAdmin(`Design approved (preview ${p.number})`, [`Approved by ${parsed.data.name} on ${new Date(now).toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })}.`], p.weddingId);
  return { ok: true };
});
