import "server-only";
import { sql } from "@/lib/db/sql";
import { downloadObject, listObjects, objectExists, publicUrl, removeObjects, signedUrl, uploadObject } from "@/lib/storage";

/**
 * Where a wedding's media lives.
 *   customer-private  originals: always kept, reached only through signed URLs
 *   wedding-public    copies made at publish time, removed again on unpublish / archive
 * Music uploaded before this rule existed has no private original, so it is copied back before removal.
 */
const PRIVATE = "customer-private";
const PUBLIC = "wedding-public";
const MUSIC_IN_URL = /\/wedding-public\/(w\/[0-9a-f-]{36}\/music-[0-9a-f-]{36}\.mp3)$/;

/** Playable URL for admin and customer previews, without making the track public. */
export async function previewMusicUrl(path: string): Promise<string> {
  return (await objectExists(PRIVATE, path)) ? signedUrl(PRIVATE, path, 3600) : publicUrl(PUBLIC, path);
}

/** Rewrite a stored public music URL (preview snapshots) to a playable one, only within this wedding. */
export async function resolveSnapshotMusic(weddingId: string, url: string): Promise<string> {
  const path = MUSIC_IN_URL.exec(url)?.[1];
  return path?.startsWith(`w/${weddingId}/`) ? previewMusicUrl(path) : url;
}

/** Make the chosen track public as part of publishing. */
export async function publishMusic(path: string): Promise<string> {
  if (await objectExists(PRIVATE, path)) {
    await uploadObject(PUBLIC, path, await downloadObject(PRIVATE, path), { contentType: "audio/mpeg", cacheControl: "max-age=86400" });
  }
  return publicUrl(PUBLIC, path);
}

/**
 * Remove every public file of a wedding. A file is removed only once a private original is certain.
 * Returns the number of public files removed. Throws if storage fails; safe to run again.
 */
export async function retractPublicMedia(weddingId: string): Promise<number> {
  const keys = await listObjects(PUBLIC, `w/${weddingId}/`);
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
  return keys.length;
}
