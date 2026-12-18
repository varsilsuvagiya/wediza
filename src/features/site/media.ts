import "server-only";
import { sql } from "@/lib/db/sql";
import { log } from "@/lib/log";
import { displayDerivative } from "@/lib/images";
import { copyObject, downloadObject, headObject, listObjects, objectExists, publicUrl, removeObjects, signedUrl, uploadObject } from "@/lib/storage";
import { isR2, resolveTarget } from "@/lib/storage-layout";
import type { ManifestAsset } from "../../../workers/media/src/core";
import { deleteManifest, readManifest } from "./manifest";

/**
 * Where a wedding's media lives.
 *   customer-private  originals: always kept, reached only through short signed links (5 minutes on R2)
 *   wedding-public    published copies. Legacy layout: a public bucket, removed on unpublish.
 *                     R2 layout: the PRIVATE published bucket, readable only through the media Worker / gateway, and only
 *                     while the wedding's manifest exists (state/<slug>.json).
 */
const PRIVATE = "customer-private";
const PUBLIC = "wedding-public";
const LEGACY_MUSIC_IN_URL = /\/wedding-public\/(w\/[0-9a-f-]{36}\/music-[0-9a-f-]{36}\.mp3)$/;
const PRIVATE_MUSIC = /^private-music:(w\/[0-9a-f-]{36}\/music-[0-9a-f-]{36}\.mp3)$/;

/** Reference stored in preview snapshots for a track that is not public: signed freshly at view time. */
export const privateMusicRef = (path: string) => `private-music:${path}`;

/** Playable URL for admin and customer previews, without making the track public. */
export async function previewMusicUrl(path: string): Promise<string> {
  if (isR2()) return signedUrl(PRIVATE, path, 300);
  return (await objectExists(PRIVATE, path)) ? signedUrl(PRIVATE, path, 3600) : publicUrl(PUBLIC, path);
}

/** Rewrite a music reference stored in a preview snapshot to a playable URL, only within this wedding. */
export async function resolveSnapshotMusic(weddingId: string, url: string): Promise<string> {
  const priv = PRIVATE_MUSIC.exec(url)?.[1];
  if (priv) return priv.startsWith(`w/${weddingId}/`) ? previewMusicUrl(priv) : "";
  const path = LEGACY_MUSIC_IN_URL.exec(url)?.[1];
  return path?.startsWith(`w/${weddingId}/`) ? previewMusicUrl(path) : url;
}

/** `music-<uuid>` from a track's stored path (its asset id on a published site). */
export const musicAssetId = (path: string): string | null => {
  const m = /music-([0-9a-f-]{36})\.mp3$/.exec(path);
  return m ? `music-${m[1]}` : null;
};

// ───────────── legacy layout (public bucket) ─────────────

/** Make the chosen track public as part of publishing (legacy layout). */
export async function publishMusic(path: string): Promise<string> {
  if (await objectExists(PRIVATE, path)) {
    await uploadObject(PUBLIC, path, await downloadObject(PRIVATE, path), { contentType: "audio/mpeg", cacheControl: "max-age=86400" });
  }
  return publicUrl(PUBLIC, path);
}

async function mapLimit<T, R>(items: T[], limit: number, fn: (item: T) => Promise<R>): Promise<R[]> {
  const out: R[] = new Array(items.length);
  let next = 0;
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, async () => {
    for (let i = next++; i < items.length; i = next++) out[i] = await fn(items[i]);
  }));
  return out;
}

// ───────────── R2 layout: published derivatives ─────────────

/**
 * Build what a published site shows from the private originals, under `<wedding>/<asset>-<epoch>.<ext>` in the published bucket.
 * The epoch in the key means a republish never overwrites a file a cache may still hold. Returns the manifest's asset list.
 * Nothing is reachable yet: the caller writes the manifest afterwards.
 */
export async function publishAssets(args: { weddingId: string; epoch: number; photos: { id: string; path: string }[]; musicPath: string | null }): Promise<Record<string, ManifestAsset>> {
  const assets: Record<string, ManifestAsset> = {};
  const unique = [...new Map(args.photos.map((p) => [p.id, p])).values()];
  await mapLimit(unique, 4, async (photo) => {
    const original = await downloadObject(PRIVATE, photo.path).catch((e) => {
      throw new Error(`Could not read photo ${photo.id}: ${e instanceof Error ? e.message : "missing"}`);
    });
    const derived = await displayDerivative(original).catch(() => {
      throw new Error(`Photo ${photo.id} could not be prepared for publishing`);
    });
    const path = `${args.weddingId}/${photo.id}-${args.epoch}.jpg`;
    await uploadObject(PUBLIC, path, derived.data, { contentType: "image/jpeg" });
    assets[photo.id] = { key: resolveTarget(PUBLIC, path).Key, type: "image/jpeg", size: derived.data.length };
  });
  if (args.musicPath) {
    const id = musicAssetId(args.musicPath);
    if (!id) throw new Error("Invalid music file");
    const path = `${args.weddingId}/${id}-${args.epoch}.mp3`;
    await copyObject({ bucket: PRIVATE, path: args.musicPath }, { bucket: PUBLIC, path }, { contentType: "audio/mpeg" });
    const head = await headObject(PUBLIC, path);
    if (!head) throw new Error("Music could not be published");
    assets[id] = { key: resolveTarget(PUBLIC, path).Key, type: "audio/mpeg", size: head.size };
  }
  return assets;
}

/** After a successful publish: remove the files of earlier epochs (not referenced by the new manifest). Best effort. */
export async function pruneOldEpochs(weddingId: string, keep: Record<string, ManifestAsset>): Promise<number> {
  const keepKeys = new Set(Object.values(keep).map((a) => a.key));
  const existing = await listObjects(PUBLIC, `${weddingId}/`);
  const stale = existing.filter((p) => !keepKeys.has(resolveTarget(PUBLIC, p).Key));
  await removeObjects(PUBLIC, stale);
  return stale.length;
}

// ───────────── removing public access ─────────────

/**
 * Remove public access to a wedding's media. Private originals are never touched.
 * R2 layout: the manifest goes FIRST (throws if that fails, so nothing is half done), then the published files (best effort:
 * once the manifest is gone nothing can reach them, and the daily reconciliation finishes the job).
 * Legacy layout: remove the public copies, restoring a private original of older music first.
 */
export async function retractPublicMedia(weddingId: string): Promise<{ removed: number; leftovers: boolean }> {
  if (isR2()) {
    const t0 = performance.now();
    const [row] = await sql<{ slug: string | null }[]>`select slug from weddings where id = ${weddingId}`;
    const tSlug = performance.now() - t0;
    if (row?.slug) await deleteManifest(row.slug);
    const tManifest = performance.now() - t0;
    try {
      const keys = await listObjects(PUBLIC, `${weddingId}/`);
      await removeObjects(PUBLIC, keys);
      log.info("site.media_retracted", { entity: { type: "weddings", id: weddingId }, durationMs: performance.now() - t0, meta: { files: keys.length, slugMs: Math.round(tSlug), manifestMs: Math.round(tManifest) } });
      return { removed: keys.length, leftovers: false };
    } catch (e) {
      log.error("site.media_cleanup_pending", { entity: { type: "weddings", id: weddingId }, error: e });
      return { removed: 0, leftovers: true };
    }
  }
  const PUBLIC_BUCKET_PREFIX = `w/${weddingId}/`;
  const keys = await listObjects(PUBLIC, PUBLIC_BUCKET_PREFIX);
  if (keys.length) {
    const originals = await sql<{ id: string }[]>`select id from uploads where wedding_id = ${weddingId} and bucket = ${PRIVATE}`;
    const kept = new Set(originals.map((o) => o.id));
    for (const key of keys) {
      const name = key.slice(key.lastIndexOf("/") + 1);
      // Published photos are named after their original upload (publish.ts).
      if (name.endsWith(".jpg") && kept.has(name.slice(0, -4))) continue;
      if (await objectExists(PRIVATE, key)) continue;
      await uploadObject(PRIVATE, key, await downloadObject(PUBLIC, key), { contentType: key.endsWith(".mp3") ? "audio/mpeg" : "image/jpeg" });
    }
    await removeObjects(PUBLIC, keys);
  }
  await sql`delete from uploads where wedding_id = ${weddingId} and bucket = ${PUBLIC}`;
  return { removed: keys.length, leftovers: false };
}

/**
 * Daily safety net (R2 layout): a manifest for a wedding that is not (or no longer) published, archived, or whose slug now
 * belongs to another wedding is deleted together with its published files; published files with no manifest and no published
 * wedding are deleted too. Whatever an earlier step failed to clean up is cleaned here.
 */
export async function reconcilePublishedMedia(limit = 500): Promise<{ manifestsRemoved: number; filesRemoved: number }> {
  if (!isR2()) return { manifestsRemoved: 0, filesRemoved: 0 };
  let manifestsRemoved = 0;
  let filesRemoved = 0;
  const slugs = (await listObjects("state", "")).filter((p) => p.endsWith(".json") && !p.includes("/")).slice(0, limit).map((p) => p.slice(0, -5));
  for (const slug of slugs) {
    const [w] = await sql<{ id: string; published_at: string | null; deleted_at: string | null }[]>`select id, published_at, deleted_at from weddings where slug = ${slug}`;
    const m = await readManifest(slug);
    const live = !!w && !!w.published_at && !w.deleted_at && (!m || m.weddingId === w.id);
    if (live) continue;
    await deleteManifest(slug);
    manifestsRemoved++;
    const weddingId = m?.weddingId ?? w?.id;
    if (weddingId) {
      const keys = await listObjects(PUBLIC, `${weddingId}/`);
      await removeObjects(PUBLIC, keys);
      filesRemoved += keys.length;
    }
  }
  // Published files of weddings that are no longer published (a failed cleanup after the manifest was already gone).
  const all = await listObjects(PUBLIC, "");
  const byWedding = new Map<string, string[]>();
  for (const p of all.slice(0, 5000)) {
    const id = p.split("/")[0];
    if (/^[0-9a-f-]{36}$/.test(id)) byWedding.set(id, [...(byWedding.get(id) ?? []), p]);
  }
  for (const [id, keys] of byWedding) {
    const [w] = await sql<{ published_at: string | null; deleted_at: string | null }[]>`select published_at, deleted_at from weddings where id = ${id}`;
    if (!w || !w.published_at || w.deleted_at) {
      await removeObjects(PUBLIC, keys);
      filesRemoved += keys.length;
    }
  }
  return { manifestsRemoved, filesRemoved };
}
