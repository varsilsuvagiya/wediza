"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { sql, dbError } from "@/lib/db/sql";
import { audit } from "@/lib/audit";
import { withLogging } from "@/lib/log";
import { copyObject, objectExists, removeObjects, signedUrl } from "@/lib/storage";
import { previewMusicUrl } from "./media";

const PRIVATE = "customer-private";
const uuid = z.string().uuid();
const WEDDING_MUSIC = /^w\/([0-9a-f-]{36})\/music-[0-9a-f-]{36}\.mp3$/;

export type MusicTrack = { id: string; title: string };
type Result<T = object> = ({ ok: true; error?: undefined } & T) | { ok?: undefined; error: string };

/** Library tracks, newest first. */
export const listMusicTracks = withLogging("action.site.listMusicTracks", async function listMusicTracks(): Promise<MusicTrack[]> {
  await requireAdmin();
  return sql<MusicTrack[]>`select id, title from music_tracks order by created_at desc limit 200`;
});

/** Copy a project's uploaded MP3 into the library so other projects can use it. */
export const addToMusicLibrary = withLogging("action.site.addToMusicLibrary", async function addToMusicLibrary(weddingId: string, path: string, title: string): Promise<Result<{ track: MusicTrack }>> {
  const admin = await requireAdmin();
  const m = WEDDING_MUSIC.exec(path);
  if (!uuid.safeParse(weddingId).success || !m || m[1] !== weddingId) return { error: "Invalid music file." };
  const name = title.trim().slice(0, 120);
  if (!name) return { error: "Give the song a title first." };
  if (!(await objectExists(PRIVATE, path))) return { error: "Save the content first, then add the song to the library." };

  const libPath = `music-library/${crypto.randomUUID()}.mp3`;
  try {
    await copyObject({ bucket: PRIVATE, path }, { bucket: PRIVATE, path: libPath }, { contentType: "audio/mpeg" });
    const [row] = await sql<MusicTrack[]>`insert into music_tracks (title, path, created_by) values (${name}, ${libPath}, ${admin.userId}) returning id, title`;
    await audit({ actorId: admin.userId, actorType: "admin", action: "music.library_add", entity: "music_tracks", entityId: row.id });
    return { ok: true, track: row };
  } catch (e) {
    return { error: dbError(e) };
  }
});

/** Copy a library track into a project (a fresh private file, so publishing and retention work as for an upload). */
export const copyMusicTrack = withLogging("action.site.copyMusicTrack", async function copyMusicTrack(weddingId: string, trackId: string): Promise<Result<{ path: string; url: string; title: string }>> {
  const admin = await requireAdmin();
  if (!uuid.safeParse(weddingId).success || !uuid.safeParse(trackId).success) return { error: "Invalid request." };
  const [wedding] = await sql`select id from weddings where id = ${weddingId} and deleted_at is null`;
  if (!wedding) return { error: "Project not found." };
  const [track] = await sql<{ title: string; path: string }[]>`select title, path from music_tracks where id = ${trackId}`;
  if (!track) return { error: "That song is no longer in the library." };

  const path = `w/${weddingId}/music-${crypto.randomUUID()}.mp3`;
  try {
    await copyObject({ bucket: PRIVATE, path: track.path }, { bucket: PRIVATE, path }, { contentType: "audio/mpeg" });
  } catch {
    return { error: "Could not copy the song. Try again." };
  }
  await audit({ actorId: admin.userId, actorType: "admin", action: "site.music", entity: "weddings", entityId: weddingId, diff: { library: trackId } });
  return { ok: true, path, url: await previewMusicUrl(path), title: track.title };
});

/** Preview URL for a library track (short-lived). */
export const musicTrackUrl = withLogging("action.site.musicTrackUrl", async function musicTrackUrl(trackId: string): Promise<string | null> {
  await requireAdmin();
  if (!uuid.safeParse(trackId).success) return null;
  const [track] = await sql<{ path: string }[]>`select path from music_tracks where id = ${trackId}`;
  return track ? signedUrl(PRIVATE, track.path, 600) : null;
});

/** Remove a song from the library. Projects that already use it keep their own copy. */
export const deleteMusicTrack = withLogging("action.site.deleteMusicTrack", async function deleteMusicTrack(trackId: string): Promise<Result> {
  const admin = await requireAdmin();
  if (!uuid.safeParse(trackId).success) return { error: "Invalid request." };
  const [track] = await sql<{ path: string }[]>`delete from music_tracks where id = ${trackId} returning path`;
  if (!track) return { ok: true };
  await removeObjects(PRIVATE, [track.path]).catch(() => {});
  await audit({ actorId: admin.userId, actorType: "admin", action: "music.library_delete", entity: "music_tracks", entityId: trackId });
  revalidatePath("/admin/projects");
  return { ok: true };
});
