"use server";

import { privateMusicRef } from "@/features/site/media";
import { isR2 } from "@/lib/storage-layout";
import { withLogging } from "@/lib/log";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { sql, dbError } from "@/lib/db/sql";
import { publicUrl } from "@/lib/storage";
import { setWeddingStatus } from "@/features/payments/server";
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
export const sendPreview = withLogging("action.previews.sendPreview", async function sendPreview(weddingId: string, input: unknown): Promise<Result> {
  const admin = await requireAdmin();
  if (!uuid.safeParse(weddingId).success) return { error: "Invalid project." };
  const parsed = sendSchema.safeParse(input);
  if (!parsed.success) return { error: "Invalid options." };

  const project = await getProject(weddingId);
  if (!project) return { error: "Project not found." };
  const [design] = await sql<{ id: string }[]>`select id from customization_configs where wedding_id = ${weddingId} order by revision desc limit 1`;
  if (!design) return { error: "Save a design first (Design page)." };

  const site_ = siteContentOf(project);
  const musicUrl = site_?.music_path ? (isR2() ? privateMusicRef(site_.music_path) : publicUrl("wedding-public", site_.music_path)) : null;
  const data = buildWeddingData(project, photoRef, musicUrl);

  let pdfId: string | null = null;
  if (parsed.data.attachPdf) {
    const [pdf] = await sql<{ id: string }[]>`select id from deliverables where wedding_id = ${weddingId} and kind = 'pdf' order by created_at desc limit 1`;
    if (!pdf) return { error: "No Kankotri PDF generated yet. Generate one or untick 'attach PDF'." };
    pdfId = pdf.id;
  }

  const [last] = await sql<{ number: number }[]>`select number from design_revisions where wedding_id = ${weddingId} order by number desc limit 1`;
  const number = (last?.number ?? 0) + 1;
  const { token, hash } = generateToken();
  const now = new Date();

  // Older open previews are superseded (their links keep working read-only, but can't approve).
  await sql`update design_revisions set status = 'superseded' where wedding_id = ${weddingId} and status in ('sent', 'changes_requested')`.catch(() => undefined);
  try {
    await sql`
      insert into design_revisions (wedding_id, number, customization_config_id, preview_token_hash, status, sent_at, expires_at, data_snapshot, message, pdf_deliverable_id)
      values (${weddingId}, ${number}, ${design.id}, ${hash}, 'sent', ${now.toISOString()}, ${new Date(now.getTime() + parsed.data.expiresDays * 86_400_000).toISOString()},
              ${sql.json(data as never)}, ${parsed.data.message || null}, ${pdfId})`;
  } catch (e) {
    return { error: dbError(e) };
  }

  if (["design_in_progress", "revision_in_progress", "preview_ready", "customer_feedback", "advance_payment"].includes(project.status)) {
    await setWeddingStatus(weddingId, "customer_feedback", `Preview ${number} sent`, admin.userId).catch(() => undefined);
  }
  await audit({ actorId: admin.userId, actorType: "admin", action: "preview.send", entity: "weddings", entityId: weddingId, diff: { number } });
  revalidatePath(`/admin/projects/${weddingId}/previews`);
  revalidatePath(`/admin/projects/${weddingId}`);
  return { ok: true, link: `${site.url}/p/${token}`, revision: number };
});

export const revokePreview = withLogging("action.previews.revokePreview", async function revokePreview(weddingId: string, revisionId: string): Promise<Result> {
  const admin = await requireAdmin();
  if (!uuid.safeParse(weddingId).success || !uuid.safeParse(revisionId).success) return { error: "Invalid." };
  try {
    await sql`update design_revisions set revoked_at = ${new Date().toISOString()} where id = ${revisionId} and wedding_id = ${weddingId}`;
  } catch (e) {
    return { error: dbError(e) };
  }
  await audit({ actorId: admin.userId, actorType: "admin", action: "preview.revoke", entity: "weddings", entityId: weddingId });
  revalidatePath(`/admin/projects/${weddingId}/previews`);
  return { ok: true };
});

export const setFeedbackResolved = withLogging("action.previews.setFeedbackResolved", async function setFeedbackResolved(weddingId: string, feedbackId: string, resolved: boolean): Promise<Result> {
  await requireAdmin();
  if (!uuid.safeParse(weddingId).success || !uuid.safeParse(feedbackId).success) return { error: "Invalid." };
  try {
    await sql`update customer_feedback set resolved_at = ${resolved ? new Date().toISOString() : null} where id = ${feedbackId}`;
  } catch (e) {
    return { error: dbError(e) };
  }
  revalidatePath(`/admin/projects/${weddingId}/previews`);
  return { ok: true };
});
