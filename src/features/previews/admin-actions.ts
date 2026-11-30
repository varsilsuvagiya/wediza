"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { createClient } from "@/lib/db/server";
import { createServiceClient } from "@/lib/db/service";
import { audit } from "@/lib/audit";
import { generateToken } from "@/lib/tokens";
import { site } from "@/lib/site";
import { getProject } from "@/features/projects/queries";
import { buildWeddingData, siteContentOf } from "@/templates/data.server";
import { photoRef } from "./photos";

type Result = { ok?: boolean; error?: string; link?: string; revision?: number };
const uuid = z.string().uuid();
const sendSchema = z.object({ message: z.string().trim().max(2000).optional(), attachPdf: z.boolean(), expiresDays: z.number().int().min(1).max(90) });

/**
 * Send the latest saved design as a new preview revision. Freezes the design revision and a copy
 * of the wedding data; the raw link is returned once (only its hash is stored).
 */
export async function sendPreview(weddingId: string, input: unknown): Promise<Result> {
  const admin = await requireAdmin();
  if (!uuid.safeParse(weddingId).success) return { error: "Invalid project." };
  const parsed = sendSchema.safeParse(input);
  if (!parsed.success) return { error: "Invalid options." };

  const db = await createClient();
  const project = await getProject(weddingId);
  if (!project) return { error: "Project not found." };
  const { data: design } = await db.from("customization_configs").select("id").eq("wedding_id", weddingId).order("revision", { ascending: false }).limit(1).maybeSingle();
  if (!design) return { error: "Save a design first (Design page)." };

  const site_ = siteContentOf(project);
  const musicUrl = site_?.music_path ? createServiceClient().storage.from("wedding-public").getPublicUrl(site_.music_path).data.publicUrl : null;
  const data = buildWeddingData(project, photoRef, musicUrl);

  let pdfId: string | null = null;
  if (parsed.data.attachPdf) {
    const { data: pdf } = await db.from("deliverables").select("id").eq("wedding_id", weddingId).eq("kind", "pdf").order("created_at", { ascending: false }).limit(1).maybeSingle();
    if (!pdf) return { error: "No Kankotri PDF generated yet. Generate one or untick 'attach PDF'." };
    pdfId = pdf.id;
  }

  const { data: last } = await db.from("design_revisions").select("number").eq("wedding_id", weddingId).order("number", { ascending: false }).limit(1).maybeSingle();
  const number = (last?.number ?? 0) + 1;
  const { token, hash } = generateToken();
  const now = new Date();

  // Older open previews are superseded (their links keep working read-only, but can't approve).
  await db.from("design_revisions").update({ status: "superseded" }).eq("wedding_id", weddingId).in("status", ["sent", "changes_requested"]);
  const { error } = await db.from("design_revisions").insert({
    wedding_id: weddingId,
    number,
    customization_config_id: design.id,
    preview_token_hash: hash,
    status: "sent",
    sent_at: now.toISOString(),
    expires_at: new Date(now.getTime() + parsed.data.expiresDays * 86_400_000).toISOString(),
    data_snapshot: data,
    message: parsed.data.message || null,
    pdf_deliverable_id: pdfId,
  });
  if (error) return { error: error.message };

  if (["design_in_progress", "revision_in_progress", "preview_ready", "customer_feedback", "advance_payment"].includes(project.status)) {
    await db.rpc("set_wedding_status", { p_wedding_id: weddingId, p_status: "customer_feedback", p_note: `Preview ${number} sent` });
  }
  await audit({ actorId: admin.userId, actorType: "admin", action: "preview.send", entity: "weddings", entityId: weddingId, diff: { number } });
  revalidatePath(`/admin/projects/${weddingId}/previews`);
  revalidatePath(`/admin/projects/${weddingId}`);
  return { ok: true, link: `${site.url}/p/${token}`, revision: number };
}

export async function revokePreview(weddingId: string, revisionId: string): Promise<Result> {
  const admin = await requireAdmin();
  if (!uuid.safeParse(weddingId).success || !uuid.safeParse(revisionId).success) return { error: "Invalid." };
  const db = await createClient();
  const { error } = await db.from("design_revisions").update({ revoked_at: new Date().toISOString() }).eq("id", revisionId).eq("wedding_id", weddingId);
  if (error) return { error: error.message };
  await audit({ actorId: admin.userId, actorType: "admin", action: "preview.revoke", entity: "weddings", entityId: weddingId });
  revalidatePath(`/admin/projects/${weddingId}/previews`);
  return { ok: true };
}

export async function setFeedbackResolved(weddingId: string, feedbackId: string, resolved: boolean): Promise<Result> {
  await requireAdmin();
  if (!uuid.safeParse(weddingId).success || !uuid.safeParse(feedbackId).success) return { error: "Invalid." };
  const db = await createClient();
  const { error } = await db.from("customer_feedback").update({ resolved_at: resolved ? new Date().toISOString() : null }).eq("id", feedbackId);
  if (error) return { error: error.message };
  revalidatePath(`/admin/projects/${weddingId}/previews`);
  return { ok: true };
}
