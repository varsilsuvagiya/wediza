"use server";

import { z } from "zod";
import { createServiceClient } from "@/lib/db/service";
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

export async function submitPreviewFeedback(token: string, input: unknown): Promise<PreviewResult> {
  const ip = (await clientIp()) ?? "unknown";
  if (!(await rateLimit("preview-feedback", `${ip}:${String(token).slice(0, 12)}`, 20, "1 h")).success) return { ok: false, error: "rate_limited" };
  const p = await loadPreview(String(token));
  if (p.state !== "ok") return { ok: false, error: "invalid" };
  if (p.status !== "sent" && p.status !== "changes_requested") return { ok: false, error: "closed" };
  const parsed = feedbackSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "validation" };

  const db = createServiceClient();
  const { error } = await db.from("customer_feedback").insert({ design_revision_id: p.revisionId, message: parsed.data.message, section_key: parsed.data.section ?? null, author_name: parsed.data.name || null });
  if (error) return { ok: false, error: "server" };

  if (p.status === "sent") {
    await db.from("design_revisions").update({ status: "changes_requested", changes_requested_at: new Date().toISOString() }).eq("id", p.revisionId).eq("status", "sent");
    await db.rpc("set_wedding_status", { p_wedding_id: p.weddingId, p_status: "revision_in_progress", p_note: `Changes requested on preview ${p.number}` }).then(
      () => undefined,
      () => undefined,
    );
  }
  await audit({ actorType: "customer_token", action: "preview.feedback", entity: "weddings", entityId: p.weddingId, diff: { revision: p.number } });
  await notifyAdmin(`Changes requested (preview ${p.number})`, [parsed.data.name ? `From: ${parsed.data.name}` : "", parsed.data.section ? `Section: ${parsed.data.section}` : "", "", parsed.data.message].filter(Boolean), p.weddingId);
  return { ok: true };
}

export async function approvePreview(token: string, input: unknown): Promise<PreviewResult> {
  const ip = (await clientIp()) ?? "unknown";
  if (!(await rateLimit("preview-approve", `${ip}:${String(token).slice(0, 12)}`, 10, "1 h")).success) return { ok: false, error: "rate_limited" };
  const p = await loadPreview(String(token));
  if (p.state !== "ok") return { ok: false, error: "invalid" };
  if (p.status !== "sent" && p.status !== "changes_requested") return { ok: false, error: "closed" };
  const parsed = approveSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "validation" };

  const db = createServiceClient();
  const now = new Date().toISOString();
  const { data, error } = await db
    .from("design_revisions")
    .update({ status: "approved", approved_at: now, approved_by_name: parsed.data.name, approved_ip: ip === "unknown" ? null : ip })
    .eq("id", p.revisionId)
    .in("status", ["sent", "changes_requested"])
    .select("id");
  if (error || !data?.length) return { ok: false, error: error ? "server" : "closed" };

  // set_wedding_status runs as the caller; with the service role, RLS is bypassed and auth.uid() is null (history shows no admin).
  await db.rpc("set_wedding_status", { p_wedding_id: p.weddingId, p_status: "final_approval", p_note: `Approved by ${parsed.data.name} (preview ${p.number})` }).then(
    () => undefined,
    () => undefined,
  );
  await audit({ actorType: "customer_token", action: "preview.approve", entity: "weddings", entityId: p.weddingId, diff: { revision: p.number, name: parsed.data.name } });
  await notifyAdmin(`Design approved (preview ${p.number})`, [`Approved by ${parsed.data.name} on ${new Date(now).toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })}.`], p.weddingId);
  return { ok: true };
}
