import "server-only";
import type { ProjectDetail } from "@/features/projects/queries";
import { sql } from "@/lib/db/sql";
import { downloadObject, publicUrl, uploadObject } from "@/lib/storage";
import { getCustomization, resolveCustomization } from "@/features/templates/server";
import { themeLookup } from "@/templates/registry.server";
import { resolveConfig } from "@/templates/engine/resolve";
import { buildWeddingData, photoPlan, siteContentOf } from "@/templates/data.server";
import { siteLocales, type SiteLocale } from "@/templates/engine/types";
import type { SiteSnapshot } from "./published";
import { publishMusic } from "./media";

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

/** Build the frozen snapshot a published site renders from. */
export async function buildSnapshot(p: ProjectDetail): Promise<SiteSnapshot> {
  const [custom, lookup] = await Promise.all([getCustomization(p.id), themeLookup()]);
  if (!custom) throw new Error("Save a design for this project before publishing.");
  const config = custom ? resolveCustomization(custom, lookup) : resolveConfig("kesariya", {}, lookup);

  const site = siteContentOf(p);
  const plan = photoPlan(p, site);
  const urls = await publishPhotos(p, [plan.hero, plan.bride, plan.groom, ...plan.gallery, ...plan.extra].filter((x): x is string => !!x));
  const data = buildWeddingData(p, (id) => (id ? (urls.get(id) ?? null) : null), site?.music_path ? await publishMusic(site.music_path) : null);

  const languages = (p.languages.filter((l) => (siteLocales as readonly string[]).includes(l)) as SiteLocale[]) || ["en"];
  const primary = (siteLocales as readonly string[]).includes(p.primary_language) ? (p.primary_language as SiteLocale) : languages[0] ?? "en";
  return { v: 1, config, data, languages: languages.length ? languages : ["en"], primary };
}
