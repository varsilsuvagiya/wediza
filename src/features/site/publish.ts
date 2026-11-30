import "server-only";
import type { ProjectDetail } from "@/features/projects/queries";
import { createServiceClient } from "@/lib/db/service";
import { getCustomization, resolveCustomization } from "@/features/templates/server";
import { themeLookup } from "@/templates/registry.server";
import { resolveConfig } from "@/templates/engine/resolve";
import { buildWeddingData, photoPlan, siteContentOf } from "@/templates/data.server";
import { siteLocales, type SiteLocale } from "@/templates/engine/types";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { SiteSnapshot } from "./published";

const PUBLIC = "wedding-public";

/**
 * Copy the photos the site uses from the private bucket to the public bucket.
 * Deterministic paths (w/<wedding>/<upload>.jpg) make republishing idempotent.
 * Only photos chosen for the site are ever made public.
 */
async function publishPhotos(p: ProjectDetail, ids: string[]): Promise<Map<string, string>> {
  const db = createServiceClient();
  const out = new Map<string, string>();
  for (const id of new Set(ids)) {
    const upload = p.uploads.find((u) => u.id === id && u.bucket === "customer-private");
    if (!upload) continue;
    const path = `w/${p.id}/${id}.jpg`;
    const { data: file, error: dlErr } = await db.storage.from("customer-private").download(upload.path);
    if (dlErr || !file) throw new Error(`Could not read photo ${id}: ${dlErr?.message ?? "missing"}`);
    const { error: upErr } = await db.storage.from(PUBLIC).upload(path, file, { contentType: "image/jpeg", upsert: true, cacheControl: "31536000" });
    if (upErr) throw new Error(`Could not publish photo ${id}: ${upErr.message}`);
    await db.from("uploads").upsert(
      { wedding_id: p.id, kind: "gallery", bucket: PUBLIC, path, mime: "image/jpeg", bytes: file.size || 1, field_key: `published:${id}` },
      { onConflict: "bucket,path" },
    );
    out.set(id, db.storage.from(PUBLIC).getPublicUrl(path).data.publicUrl);
  }
  return out;
}

/** Build the frozen snapshot a published site renders from. */
export async function buildSnapshot(db: SupabaseClient, p: ProjectDetail): Promise<SiteSnapshot> {
  const [custom, lookup] = await Promise.all([getCustomization(db, p.id), themeLookup()]);
  if (!custom) throw new Error("Save a design for this project before publishing.");
  const config = custom ? resolveCustomization(custom, lookup) : resolveConfig("kesariya", {}, lookup);

  const site = siteContentOf(p);
  const plan = photoPlan(p, site);
  const urls = await publishPhotos(p, [plan.hero, plan.bride, plan.groom, ...plan.gallery, ...plan.extra].filter((x): x is string => !!x));
  const storage = createServiceClient().storage.from(PUBLIC);
  const data = buildWeddingData(p, (id) => (id ? (urls.get(id) ?? null) : null), site?.music_path ? storage.getPublicUrl(site.music_path).data.publicUrl : null);

  const languages = (p.languages.filter((l) => (siteLocales as readonly string[]).includes(l)) as SiteLocale[]) || ["en"];
  const primary = (siteLocales as readonly string[]).includes(p.primary_language) ? (p.primary_language as SiteLocale) : languages[0] ?? "en";
  return { v: 1, config, data, languages: languages.length ? languages : ["en"], primary };
}
