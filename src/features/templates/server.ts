import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { builtInThemes } from "@/templates/themes";
import { overridesSchema, templateConfigSchema, themeKeys, type Overrides, type TemplateConfig, type ThemeKey } from "@/templates/engine/types";
import { resolveConfig } from "@/templates/engine/resolve";
import type { ResolvedConfig } from "@/templates/engine/types";

/** Latest published version of a template; creates version 1 from the built-in config if none exists. */
export async function ensureTemplateVersion(db: SupabaseClient, key: ThemeKey): Promise<{ id: string; version: number; config: TemplateConfig }> {
  const { data: tpl, error: tplErr } = await db.from("templates").select("id").eq("key", key).maybeSingle();
  if (tplErr || !tpl) throw new Error(`Template ${key} is not in the database (run the seed).`);
  const { data: latest } = await db
    .from("template_versions")
    .select("id, version, config")
    .eq("template_id", tpl.id)
    .eq("published", true)
    .order("version", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (latest) {
    const parsed = templateConfigSchema.safeParse(latest.config);
    if (parsed.success) return { id: latest.id, version: latest.version, config: parsed.data };
  }
  const { data: created, error } = await db
    .from("template_versions")
    .insert({ template_id: tpl.id, version: (latest?.version ?? 0) + 1, config: builtInThemes[key], changelog: "Built-in design", published: true })
    .select("id, version")
    .single();
  if (error) throw new Error(error.message);
  return { id: created.id, version: created.version, config: builtInThemes[key] };
}

export type Customization = { id: string; revision: number; base: ThemeKey; overrides: Overrides; baseConfig: TemplateConfig; created_at: string; note: string | null };

/** A project's customisation revision (latest when `revision` is omitted). */
export async function getCustomization(db: SupabaseClient, weddingId: string, revision?: number): Promise<Customization | null> {
  let q = db
    .from("customization_configs")
    .select("id, revision, overrides, note, created_at, template_versions!inner(config, templates!inner(key))")
    .eq("wedding_id", weddingId)
    .order("revision", { ascending: false })
    .limit(1);
  if (revision) q = q.eq("revision", revision);
  const { data } = await q.maybeSingle();
  if (!data) return null;
  const tv = data.template_versions as unknown as { config: unknown; templates: { key: string } };
  const base = tv.templates.key as ThemeKey;
  const baseConfig = templateConfigSchema.safeParse(tv.config);
  const overrides = overridesSchema.safeParse(data.overrides);
  if (!(themeKeys as readonly string[]).includes(base) || !baseConfig.success || !overrides.success) return null;
  return { id: data.id, revision: data.revision, base, overrides: overrides.data, baseConfig: baseConfig.data, created_at: data.created_at, note: data.note };
}

/**
 * Resolve a customisation. The base template uses the version pinned in the revision
 * (so later template edits don't change an approved design); "...From" sources use latest.
 */
export function resolveCustomization(c: Customization, latest: (k: ThemeKey) => TemplateConfig): ResolvedConfig {
  return resolveConfig(c.base, c.overrides, (k) => (k === c.base ? c.baseConfig : latest(k)));
}
