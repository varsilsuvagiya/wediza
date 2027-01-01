"use server";

import { pruneOldEpochs, retractPublicMedia } from "./media";
import { deleteManifest, setManifestExpiry, writeManifest } from "./manifest";
import { isR2 } from "@/lib/storage-layout";
import type { Manifest } from "../../../workers/media/src/core";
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
  const ids = [parsed.data.hero_upload_id, parsed.data.bride_photo_id, parsed.data.groom_photo_id, parsed.data.business?.logo_upload_id, ...parsed.data.gallery_upload_ids, ...(parsed.data.story_milestones ?? []).flatMap((m) => m.photo_ids)].filter((x): x is string => !!x);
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
  const [current] = await sql<{ slug: string | null; password_hash: string | null; expires_at: string | null; visibility: string; published_at: string | null; published_snapshot: unknown; package: { hosting_days: number | null } | null }[]>`
    select w.slug, w.password_hash, w.expires_at, w.visibility::text as visibility, w.published_at, w.published_snapshot,
      (select json_build_object('hosting_days', p.hosting_days) from packages p where p.id = w.package_id) as package
    from weddings w where w.id = ${weddingId}`;

  let passwordHash: string | null = current?.password_hash ?? null;
  if (visibility === "password") {
    if (password) passwordHash = await hashPassword(password);
    if (!passwordHash) return { error: "Set a password.", fieldErrors: { password: "Required" } };
  } else {
    passwordHash = null;
  }

  // R2 layout: reserve a new media epoch (it is part of every published file's name, so a republish can never be served from an old cache).
  const r2 = isR2();
  let epoch = 0;
  if (r2) {
    try {
      const [e] = await sql<{ media_epoch: number }[]>`update weddings set media_epoch = media_epoch + 1 where id = ${weddingId} returning media_epoch`;
      epoch = e?.media_epoch ?? 1;
    } catch (e) {
      return { error: dbError(e) };
    }
  }

  let built;
  try {
    built = await buildSnapshot(project, r2 ? { epoch } : undefined);
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Could not build the site." };
  }
  const snapshot = built.snapshot;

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

  if (built.assets) {
    // The manifest is written LAST: it is what makes the files reachable. If it fails, put the previous state back so the
    // page and its media never disagree (a first publish goes back to unpublished).
    const manifest: Manifest = {
      v: 1, weddingId, slug, epoch, visibility,
      ...(expiresAt ? { expiresAt: Math.floor(new Date(expiresAt).getTime() / 1000) } : {}),
      assets: built.assets,
    };
    try {
      await writeManifest(manifest);
    } catch (e) {
      log.error("site.manifest_write_failed", { entity: { type: "weddings", id: weddingId }, error: e });
      await sql`
        update weddings set slug = ${current?.slug ?? null}, visibility = ${current?.visibility ?? "unlisted"}, password_hash = ${current?.password_hash ?? null},
          published_snapshot = ${current?.published_snapshot ? sql.json(current.published_snapshot as never) : null}, published_at = ${current?.published_at ?? null}, expires_at = ${current?.expires_at ?? null}
        where id = ${weddingId}`.catch(() => {});
      return { error: "The photos could not be switched on, so the site was left as it was. Please try again." };
    }
    if (current?.slug && current.slug !== slug) await deleteManifest(current.slug).catch((e) => log.error("site.old_manifest_delete_failed", { entity: { type: "weddings", id: weddingId }, error: e }));
    await pruneOldEpochs(weddingId, built.assets).catch((e) => log.error("site.prune_failed", { entity: { type: "weddings", id: weddingId }, error: e }));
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

  // R2 layout: take the media offline FIRST. Deleting the manifest ends public access at once; if that fails nothing else changes.
  let removed = 0;
  let leftovers = false;
  if (isR2()) {
    try {
      ({ removed, leftovers } = await retractPublicMedia(weddingId));
    } catch (e) {
      log.error("site.media_retract_failed", { entity: { type: "weddings", id: weddingId }, error: e });
      return { error: "The site's media could not be switched off, so nothing was changed. Please try again." };
    }
  }

  let data: { slug: string | null } | undefined;
  try {
    [data] = await sql<{ slug: string | null }[]>`update weddings set published_at = null, published_snapshot = null where id = ${weddingId} returning slug`;
  } catch (e) {
    return { error: dbError(e) };
  }
  if (!data) return { error: "Project not found." };
  if (data.slug) updateTag(siteTag(data.slug));

  let failed = leftovers;
  if (!isR2()) {
    try {
      ({ removed } = await retractPublicMedia(weddingId));
    } catch (e) {
      failed = true;
      log.error("site.media_retract_failed", { entity: { type: "weddings", id: weddingId }, error: e });
    }
  }
  await audit({ actorId: admin.userId, actorType: "admin", action: "site.unpublish", entity: "weddings", entityId: weddingId, diff: { publicFilesRemoved: removed, failed } });
  revalidatePath(`/admin/projects/${weddingId}/site`);
  return failed ? { error: "The site is offline, but some published files could not be removed yet. They are not reachable and will be cleaned up automatically." } : { ok: true };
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
  if (isR2() && data.slug) {
    // The media gateway enforces the hosting term too, so a site past its term serves nothing (and an extended one serves again).
    await setManifestExpiry(data.slug, date ? new Date(`${date}T23:59:59+05:30`).getTime() : null).catch((e) => log.error("site.manifest_expiry_failed", { entity: { type: "weddings", id: weddingId }, error: e }));
  }
  await audit({ actorId: admin.userId, actorType: "admin", action: "site.expiry", entity: "weddings", entityId: weddingId, diff: { date } });
  revalidatePath(`/admin/projects/${weddingId}/site`);
  return { ok: true };
});
