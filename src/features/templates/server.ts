import "server-only";
import { sql } from "@/lib/db/sql";
import { builtInThemes } from "@/templates/themes";
import { overridesSchema, knownThemeKeys, templateConfigSchema, type KnownThemeKey, type Overrides, type TemplateConfig, type ThemeKey } from "@/templates/engine/types";
import { resolveConfig } from "@/templates/engine/resolve";
import type { ResolvedConfig } from "@/templates/engine/types";

/** Latest published version of a template; creates version 1 from the built-in config if none exists. */
export async function ensureTemplateVersion(key: ThemeKey): Promise<{ id: string; version: number; config: TemplateConfig }> {
  const [tpl] = await sql<{ id: string }[]>`select id from templates where key = ${key}`;
  if (!tpl) throw new Error(`Template ${key} is not in the database (run the seed).`);
  const [latest] = await sql<{ id: string; version: number; config: unknown }[]>`
    select id, version, config from template_versions
     where template_id = ${tpl.id} and published
     order by version desc limit 1`;
  if (latest) {
    const parsed = templateConfigSchema.safeParse(latest.config);
    if (parsed.success) return { id: latest.id, version: latest.version, config: parsed.data };
  }
  const [created] = await sql<{ id: string; version: number }[]>`
    insert into template_versions (template_id, version, config, changelog, published)
    values (${tpl.id}, ${(latest?.version ?? 0) + 1}, ${sql.json(builtInThemes[key] as never)}, 'Built-in design', true)
    returning id, version`;
  return { id: created.id, version: created.version, config: builtInThemes[key] };
}

export type Customization = { id: string; revision: number; base: KnownThemeKey; overrides: Overrides; baseConfig: TemplateConfig; created_at: string; note: string | null };

/** A project's customisation revision (latest when `revision` is omitted). */
export async function getCustomization(weddingId: string, revision?: number): Promise<Customization | null> {
  const [data] = await sql<{ id: string; revision: number; overrides: unknown; note: string | null; created_at: string; config: unknown; key: string }[]>`
    select c.id, c.revision, c.overrides, c.note, c.created_at, v.config, t.key
      from customization_configs c
      join template_versions v on v.id = c.base_template_version_id
      join templates t on t.id = v.template_id
     where c.wedding_id = ${weddingId} ${revision ? sql`and c.revision = ${revision}` : sql``}
     order by c.revision desc limit 1`;
  if (!data) return null;
  const base = data.key as KnownThemeKey;
  const baseConfig = templateConfigSchema.safeParse(data.config);
  const overrides = overridesSchema.safeParse(data.overrides);
  if (!(knownThemeKeys as readonly string[]).includes(base) || !baseConfig.success || !overrides.success) return null;
  return { id: data.id, revision: data.revision, base, overrides: overrides.data, baseConfig: baseConfig.data, created_at: data.created_at, note: data.note };
}

/**
 * Resolve a customisation. The base template uses the version pinned in the revision
 * (so later template edits don't change an approved design); "...From" sources use latest.
 */
export function resolveCustomization(c: Customization, latest: (k: KnownThemeKey) => TemplateConfig): ResolvedConfig {
  return resolveConfig(c.base, c.overrides, (k) => (k === c.base ? c.baseConfig : latest(k)));
}
