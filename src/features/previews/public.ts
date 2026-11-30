import "server-only";
import { createServiceClient } from "@/lib/db/service";
import { hashToken, isWellFormedToken } from "@/lib/tokens";
import { overridesSchema, siteLocales, templateConfigSchema, themeKeys, type ResolvedConfig, type SiteLocale, type ThemeKey, type WeddingData } from "@/templates/engine/types";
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

/** Resolve a preview from its raw token (service client, scoped to that one revision). */
export async function loadPreview(token: string, { markViewed = false } = {}): Promise<LoadedPreview> {
  if (!isWellFormedToken(token)) return { state: "invalid" };
  const db = createServiceClient();
  const { data: rev } = await db
    .from("design_revisions")
    .select(
      "id, wedding_id, number, status, message, expires_at, revoked_at, approved_at, approved_by_name, first_viewed_at, data_snapshot, pdf_deliverable_id, " +
        "customization:customization_configs(overrides, template_versions(config, templates(key))), " +
        "wedding:weddings(languages, primary_language, deleted_at, package:packages(revisions_included)), " +
        "feedback:customer_feedback(id, message, section_key, created_at, author_name)",
    )
    .eq("preview_token_hash", hashToken(token))
    .maybeSingle();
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
  const base = r.customization.template_versions.templates.key as ThemeKey;
  const baseConfig = templateConfigSchema.safeParse(r.customization.template_versions.config);
  const overrides = overridesSchema.safeParse(r.customization.overrides);
  if (!(themeKeys as readonly string[]).includes(base) || !baseConfig.success || !overrides.success) return { state: "invalid" };
  const latest = await themeLookup();
  const config = resolveConfig(base, overrides.data, (k) => (k === base ? baseConfig.data : latest(k)));

  // Fresh signed URLs for referenced photos, limited to this wedding's uploads.
  const ids = referencedUploads(r.data_snapshot);
  const urls = new Map<string, string>();
  if (ids.length) {
    const { data: ups } = await db.from("uploads").select("id, path").eq("wedding_id", r.wedding_id).eq("bucket", "customer-private").in("id", ids);
    if (ups?.length) {
      const { data: signed } = await db.storage.from("customer-private").createSignedUrls(ups.map((u) => u.path), 3600);
      ups.forEach((u, i) => signed?.[i]?.signedUrl && urls.set(u.id, signed[i].signedUrl));
    }
  }

  if (markViewed) {
    const now = new Date().toISOString();
    await db.from("design_revisions").update({ last_viewed_at: now, ...(r.first_viewed_at ? {} : { first_viewed_at: now }) }).eq("id", r.id);
  }

  const { count } = await db.from("design_revisions").select("id", { count: "exact", head: true }).eq("wedding_id", r.wedding_id).not("changes_requested_at", "is", null);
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
    data: hydratePhotos(r.data_snapshot, (id) => urls.get(id)),
    languages: languages.length ? languages : ["en"],
    primary: (siteLocales as readonly string[]).includes(r.wedding.primary_language) ? (r.wedding.primary_language as SiteLocale) : "en",
    feedback: [...r.feedback].sort((a, b) => a.created_at.localeCompare(b.created_at)),
    hasPdf: !!r.pdf_deliverable_id,
    revisionsIncluded: r.wedding.package?.revisions_included ?? null,
    changeRounds: count ?? 0,
  };
}
