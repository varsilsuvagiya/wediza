import "server-only";
import type { ProjectDetail } from "@/features/projects/queries";
import { sql } from "@/lib/db/sql";
import { downloadObject, publicUrl, uploadObject } from "@/lib/storage";
import { photoRef } from "@/features/previews/photos";
import type { ManifestAsset } from "../../../workers/media/src/core";
import { getCustomization, resolveCustomization } from "@/features/templates/server";
import { themeLookup } from "@/templates/registry.server";
import { resolveConfig } from "@/templates/engine/resolve";
import { buildWeddingData, photoPlan, siteContentOf } from "@/templates/data.server";
import { siteLocales, type SiteLocale } from "@/templates/engine/types";
import type { SiteSnapshot } from "./published";
import { musicAssetId, publishAssets, publishMusic } from "./media";

const PUBLIC = "wedding-public";

/**
 * Copy the photos the site uses from the private bucket to the public bucket.
 * Deterministic paths (w/<wedding>/<upload>.jpg) make republishing idempotent.
 * Only photos chosen for the site are ever made public.
 */
async function publishPhotos(p: ProjectDetail, ids: string[]): Promise<Map<string, string>> {
  const out = new Map<string, string>();
  for (const id of new Set(ids)) {
    const upload = p.uploads.find((u) => u.id === id && u.bucket === "customer-private");
    if (!upload) continue;
    const path = `w/${p.id}/${id}.jpg`;
    let file: Buffer;
    try {
      file = await downloadObject("customer-private", upload.path);
    } catch (e) {
      throw new Error(`Could not read photo ${id}: ${e instanceof Error ? e.message : "missing"}`);
    }
    try {
      await uploadObject(PUBLIC, path, file, { contentType: "image/jpeg", cacheControl: "max-age=86400" });
    } catch (e) {
      throw new Error(`Could not publish photo ${id}: ${e instanceof Error ? e.message : "upload failed"}`);
    }
    await sql`
      insert into uploads (wedding_id, kind, bucket, path, mime, bytes, field_key)
      values (${p.id}, 'gallery', ${PUBLIC}, ${path}, 'image/jpeg', ${file.length || 1}, ${`published:${id}`})
      on conflict (bucket, path) do update
        set wedding_id = excluded.wedding_id, kind = excluded.kind, mime = excluded.mime, bytes = excluded.bytes, field_key = excluded.field_key`;
    out.set(id, publicUrl(PUBLIC, path));
  }
  return out;
}

/**
 * Build the frozen snapshot a published site renders from.
 * Legacy layout: photos are copied to the public bucket and their URLs stored (v1).
 * R2 layout (`gateway` given): display derivatives are written to the private published bucket and the snapshot stores only
 * references (v2); the returned `assets` are what the caller must put in the manifest, which is the switch that makes them reachable.
 */
export async function buildSnapshot(p: ProjectDetail, gateway?: { epoch: number }): Promise<{ snapshot: SiteSnapshot; assets: Record<string, ManifestAsset> | null }> {
  const [custom, lookup] = await Promise.all([getCustomization(p.id), themeLookup()]);
  if (!custom) throw new Error("Save a design for this project before publishing.");
  const config = custom ? resolveCustomization(custom, lookup) : resolveConfig("rajwada", {}, lookup);

  const site = siteContentOf(p);
  const plan = photoPlan(p, site);
  const ids = [plan.hero, plan.bride, plan.groom, plan.logo, ...plan.gallery, ...plan.extra].filter((x): x is string => !!x);

  const languages = (p.languages.filter((l) => (siteLocales as readonly string[]).includes(l)) as SiteLocale[]) || ["en"];
  const primary = (siteLocales as readonly string[]).includes(p.primary_language) ? (p.primary_language as SiteLocale) : languages[0] ?? "en";
  const common = { config, languages: (languages.length ? languages : ["en"]) as SiteLocale[], primary };

  if (gateway) {
    const photos = [...new Set(ids)].flatMap((id) => {
      const u = p.uploads.find((x) => x.id === id && x.bucket === "customer-private");
      return u ? [{ id, path: u.path }] : [];
    });
    const assets = await publishAssets({ weddingId: p.id, epoch: gateway.epoch, photos, musicPath: site?.music_path ?? null });
    const musicId = site?.music_path ? musicAssetId(site.music_path) : null;
    const data = buildWeddingData(p, (id) => (id && assets[id] ? photoRef(id) : null), musicId && assets[musicId] ? `upload:${musicId}` : null);
    return { snapshot: { v: 2, ...common, data, assets: Object.keys(assets) }, assets };
  }

  const urls = await publishPhotos(p, ids);
  const data = buildWeddingData(p, (id) => (id ? (urls.get(id) ?? null) : null), site?.music_path ? await publishMusic(site.music_path) : null);
  return { snapshot: { v: 1, ...common, data }, assets: null };
}
