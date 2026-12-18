import { resolveSnapshotMusic } from "@/features/site/media";
import "server-only";
import { sql } from "@/lib/db/sql";
import { signedUrls } from "@/lib/storage";
import { hashToken, isWellFormedToken } from "@/lib/tokens";
import { overridesSchema, siteLocales, knownThemeKeys, templateConfigSchema, type KnownThemeKey, type ResolvedConfig, type SiteLocale, type WeddingData } from "@/templates/engine/types";
import { resolveConfig } from "@/templates/engine/resolve";
import { themeLookup } from "@/templates/registry.server";
import { hydratePhotos, referencedUploads } from "./photos";

export type LoadedPreview =
  | { state: "invalid" | "expired" }
  | {
      state: "ok";
      revisionId: string;
      weddingId: string;
      number: number;
      status: "sent" | "changes_requested" | "approved" | "superseded";
      message: string | null;
      approvedAt: string | null;
      approvedBy: string | null;
      config: ResolvedConfig;
      data: WeddingData;
      languages: SiteLocale[];
      primary: SiteLocale;
      feedback: { id: string; message: string; section_key: string | null; created_at: string; author_name: string | null }[];
      hasPdf: boolean;
      revisionsIncluded: number | null;
      changeRounds: number;
    };

/** Resolve a preview from its raw token (direct query, scoped to that one revision by its token hash). */
export async function loadPreview(token: string, { markViewed = false } = {}): Promise<LoadedPreview> {
  if (!isWellFormedToken(token)) return { state: "invalid" };
  const [rev] = await sql`
    select dr.id, dr.wedding_id, dr.number, dr.status::text as status, dr.message, dr.expires_at, dr.revoked_at, dr.approved_at, dr.approved_by_name,
      dr.first_viewed_at, dr.data_snapshot, dr.pdf_deliverable_id,
      (select json_build_object('overrides', cc.overrides, 'template_versions',
          (select json_build_object('config', tv.config, 'templates', (select json_build_object('key', t.key) from templates t where t.id = tv.template_id))
           from template_versions tv where tv.id = cc.base_template_version_id))
       from customization_configs cc where cc.id = dr.customization_config_id) as customization,
      (select json_build_object('languages', w.languages, 'primary_language', w.primary_language, 'deleted_at', w.deleted_at,
          'package', (select json_build_object('revisions_included', pk.revisions_included) from packages pk where pk.id = w.package_id))
       from weddings w where w.id = dr.wedding_id) as wedding,
      coalesce((select json_agg(json_build_object('id', f.id, 'message', f.message, 'section_key', f.section_key, 'created_at', f.created_at, 'author_name', f.author_name))
       from customer_feedback f where f.design_revision_id = dr.id), '[]'::json) as feedback
    from design_revisions dr
    where dr.preview_token_hash = ${hashToken(token)}`;
  if (!rev) return { state: "invalid" };
  const r = rev as unknown as {
    id: string; wedding_id: string; number: number; status: string; message: string | null; expires_at: string | null; revoked_at: string | null;
    approved_at: string | null; approved_by_name: string | null; first_viewed_at: string | null; data_snapshot: WeddingData | null; pdf_deliverable_id: string | null;
    customization: { overrides: unknown; template_versions: { config: unknown; templates: { key: string } } } | null;
    wedding: { languages: string[]; primary_language: string; deleted_at: string | null; package: { revisions_included: number } | null } | null;
    feedback: { id: string; message: string; section_key: string | null; created_at: string; author_name: string | null }[];
  };
  if (r.revoked_at || !r.wedding || r.wedding.deleted_at || !r.data_snapshot || !r.customization) return { state: "invalid" };
  if (r.status !== "approved" && r.expires_at && new Date(r.expires_at) < new Date()) return { state: "expired" };

  // Design: base version pinned in the customization; "...From" sources use latest.
  const base = r.customization.template_versions.templates.key as KnownThemeKey;
  const baseConfig = templateConfigSchema.safeParse(r.customization.template_versions.config);
  const overrides = overridesSchema.safeParse(r.customization.overrides);
  if (!(knownThemeKeys as readonly string[]).includes(base) || !baseConfig.success || !overrides.success) return { state: "invalid" };
  const latest = await themeLookup();
  const config = resolveConfig(base, overrides.data, (k) => (k === base ? baseConfig.data : latest(k)));

  // Fresh signed URLs for referenced photos, limited to this wedding's uploads.
  const ids = referencedUploads(r.data_snapshot);
  const urls = new Map<string, string>();
  if (ids.length) {
    const ups = await sql<{ id: string; path: string }[]>`select id, path from uploads where wedding_id = ${r.wedding_id} and bucket = 'customer-private' and id = any(${ids}::uuid[])`;
    if (ups.length) {
      const signed = await signedUrls("customer-private", ups.map((u) => u.path), 3600);
      ups.forEach((u) => {
        const s = signed.get(u.path);
        if (s) urls.set(u.id, s);
      });
    }
  }

  const music = r.data_snapshot.music;
  const snapshot = music?.url ? { ...r.data_snapshot, music: { ...music, url: await resolveSnapshotMusic(r.wedding_id, music.url) } } : r.data_snapshot;

  if (markViewed) {
    const now = new Date().toISOString();
    await sql`update design_revisions set last_viewed_at = ${now}, first_viewed_at = coalesce(first_viewed_at, ${now}) where id = ${r.id}`.catch(() => undefined);
  }

  const [{ count }] = await sql<{ count: number }[]>`select count(*)::int as count from design_revisions where wedding_id = ${r.wedding_id} and changes_requested_at is not null`;
  const languages = r.wedding.languages.filter((l): l is SiteLocale => (siteLocales as readonly string[]).includes(l));
  return {
    state: "ok",
    revisionId: r.id,
    weddingId: r.wedding_id,
    number: r.number,
    status: r.status as "sent",
    message: r.message,
    approvedAt: r.approved_at,
    approvedBy: r.approved_by_name,
    config,
    data: hydratePhotos(snapshot, (id) => urls.get(id)),
    languages: languages.length ? languages : ["en"],
    primary: (siteLocales as readonly string[]).includes(r.wedding.primary_language) ? (r.wedding.primary_language as SiteLocale) : "en",
    feedback: [...r.feedback].sort((a, b) => a.created_at.localeCompare(b.created_at)),
    hasPdf: !!r.pdf_deliverable_id,
    revisionsIncluded: r.wedding.package?.revisions_included ?? null,
    changeRounds: count ?? 0,
  };
}
