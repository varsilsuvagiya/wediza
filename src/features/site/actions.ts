"use server";

import { retractPublicMedia } from "./media";
import { log, withLogging } from "@/lib/log";
import { revalidatePath, updateTag } from "next/cache";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { sql, dbError } from "@/lib/db/sql";
import { audit } from "@/lib/audit";
import { hashPassword } from "@/lib/password";
import { site as siteConfig } from "@/lib/site";
import { getProject } from "@/features/projects/queries";
import { publishSchema, reservedSlugs, siteContentSchema } from "./schema";
import { buildSnapshot } from "./publish";
import { siteTag } from "./published";

type Result = { ok?: boolean; error?: string; fieldErrors?: Record<string, string>; url?: string };
const uuid = z.string().uuid();

export const saveSiteContent = withLogging("action.site.saveSiteContent", async function saveSiteContent(weddingId: string, input: unknown): Promise<Result> {
  const admin = await requireAdmin();
  if (!uuid.safeParse(weddingId).success) return { error: "Invalid project." };
  const parsed = siteContentSchema.safeParse(input);
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    return { error: `${issue?.path.join(" › ") || "Content"}: ${issue?.message ?? "invalid"}` };
  }

  const [row] = await sql<{ content: unknown }[]>`select content from weddings where id = ${weddingId} and deleted_at is null`;
  if (!row) return { error: "Project not found." };

  // Photo ids must belong to this project.
  const ids = [parsed.data.hero_upload_id, parsed.data.bride_photo_id, parsed.data.groom_photo_id, ...parsed.data.gallery_upload_ids, ...(parsed.data.story_milestones ?? []).flatMap((m) => m.photo_ids)].filter((x): x is string => !!x);
  if (ids.length) {
    const owned = await sql`select id from uploads where wedding_id = ${weddingId} and id = any(${ids}::uuid[])`;
    if (owned.length !== new Set(ids).size) return { error: "Some selected photos don't belong to this project." };
  }
  if (parsed.data.music_path && !parsed.data.music_path.startsWith(`w/${weddingId}/`)) return { error: "Invalid music file." };

  const content = { ...((row.content as Record<string, unknown>) ?? {}), site: parsed.data };
  try {
    await sql`update weddings set content = ${sql.json(content as never)} where id = ${weddingId}`;
  } catch (e) {
    return { error: dbError(e) };
  }

  await audit({ actorId: admin.userId, actorType: "admin", action: "site.content", entity: "weddings", entityId: weddingId });
  revalidatePath(`/admin/projects/${weddingId}/site`);
  return { ok: true };
});

/**
 * Publish (or republish) the site: freeze a snapshot, copy chosen photos to public storage,
 * set slug/visibility/password/expiry, and refresh the cached page immediately.
 */
export const publishSite = withLogging("action.site.publishSite", async function publishSite(weddingId: string, input: unknown): Promise<Result> {
  const admin = await requireAdmin();
  if (!uuid.safeParse(weddingId).success) return { error: "Invalid project." };
  const parsed = publishSchema.safeParse(input);
  if (!parsed.success) {
    const fe: Record<string, string> = {};
    for (const i of parsed.error.issues) fe[String(i.path[0])] ??= i.message;
    return { error: "Please fix the highlighted fields.", fieldErrors: fe };
  }
  const { slug, visibility, password } = parsed.data;
  if (reservedSlugs.has(slug)) return { error: "That address is reserved.", fieldErrors: { slug: "Reserved, choose another" } };

  const [clash] = await sql`select id from weddings where slug = ${slug} and id <> ${weddingId} limit 1`;
  if (clash) return { error: "That address is taken.", fieldErrors: { slug: "Already used by another wedding" } };

  const project = await getProject(weddingId);
  if (!project) return { error: "Project not found." };
  const [current] = await sql<{ slug: string | null; password_hash: string | null; expires_at: string | null; package: { hosting_days: number | null } | null }[]>`
    select w.slug, w.password_hash, w.expires_at,
      (select json_build_object('hosting_days', p.hosting_days) from packages p where p.id = w.package_id) as package
    from weddings w where w.id = ${weddingId}`;

  let passwordHash: string | null = current?.password_hash ?? null;
  if (visibility === "password") {
    if (password) passwordHash = await hashPassword(password);
    if (!passwordHash) return { error: "Set a password.", fieldErrors: { password: "Required" } };
  } else {
    passwordHash = null;
  }

  let snapshot;
  try {
    snapshot = await buildSnapshot(project);
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Could not build the site." };
  }

  const hostingDays = current?.package?.hosting_days ?? null;
  const expiresAt = current?.expires_at ?? (hostingDays ? new Date(Date.now() + hostingDays * 86_400_000).toISOString() : null);
  const now = new Date().toISOString();

  try {
    await sql`
      update weddings set slug = ${slug}, visibility = ${visibility}, password_hash = ${passwordHash}, published_snapshot = ${sql.json(snapshot as never)},
        published_at = ${now}, expires_at = ${expiresAt}
      where id = ${weddingId}`;
  } catch (e) {
    return { error: dbError(e) };
  }

  const url = `${siteConfig.url}/w/${slug}`;
  // Best effort, as before: a failure here doesn't undo the publish.
  try {
    await sql`delete from deliverables where wedding_id = ${weddingId} and kind::text in ('website', 'qr')`;
    await sql`
      insert into deliverables (wedding_id, kind, status, url, meta) values
        (${weddingId}, 'website', 'ready', ${url}, ${sql.json({ visibility } as never)}),
        (${weddingId}, 'qr', 'ready', ${`/api/admin/qr/${weddingId}`}, ${sql.json({ target: url } as never)})`;
  } catch (e) {
    log.error("site.publish_deliverables_failed", { entity: { type: "weddings", id: weddingId }, error: e });
  }

  updateTag(siteTag(slug));
  if (current?.slug && current.slug !== slug) updateTag(siteTag(current.slug));
  await audit({ actorId: admin.userId, actorType: "admin", action: "site.publish", entity: "weddings", entityId: weddingId, diff: { slug, visibility } });
  revalidatePath(`/admin/projects/${weddingId}/site`);
  revalidatePath(`/admin/projects/${weddingId}`);
  return { ok: true, url };
});

export const unpublishSite = withLogging("action.site.unpublishSite", async function unpublishSite(weddingId: string): Promise<Result> {
  const admin = await requireAdmin();
  if (!uuid.safeParse(weddingId).success) return { error: "Invalid project." };
  let data: { slug: string | null } | undefined;
  try {
    [data] = await sql<{ slug: string | null }[]>`update weddings set published_at = null, published_snapshot = null where id = ${weddingId} returning slug`;
  } catch (e) {
    return { error: dbError(e) };
  }
  if (!data) return { error: "Project not found." };
  if (data.slug) updateTag(siteTag(data.slug));
  let removed = 0;
  let failed = false;
  try {
    removed = await retractPublicMedia(weddingId);
  } catch (e) {
    failed = true;
    log.error("site.media_retract_failed", { entity: { type: "weddings", id: weddingId }, error: e });
  }
  await audit({ actorId: admin.userId, actorType: "admin", action: "site.unpublish", entity: "weddings", entityId: weddingId, diff: { publicFilesRemoved: removed, failed } });
  revalidatePath(`/admin/projects/${weddingId}/site`);
  return failed ? { error: "The site is offline, but some photos or music could not be removed from public storage. Check Logs." } : { ok: true };
});

export const setExpiry = withLogging("action.site.setExpiry", async function setExpiry(weddingId: string, date: string | null): Promise<Result> {
  const admin = await requireAdmin();
  if (!uuid.safeParse(weddingId).success) return { error: "Invalid project." };
  if (date !== null && !/^\d{4}-\d{2}-\d{2}$/.test(date)) return { error: "Invalid date." };
  let data: { slug: string | null } | undefined;
  try {
    [data] = await sql<{ slug: string | null }[]>`update weddings set expires_at = ${date ? `${date}T23:59:59+05:30` : null} where id = ${weddingId} returning slug`;
  } catch (e) {
    return { error: dbError(e) };
  }
  if (!data) return { error: "Project not found." };
  if (data.slug) updateTag(siteTag(data.slug));
  await audit({ actorId: admin.userId, actorType: "admin", action: "site.expiry", entity: "weddings", entityId: weddingId, diff: { date } });
  revalidatePath(`/admin/projects/${weddingId}/site`);
  return { ok: true };
});
