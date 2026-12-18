import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { sql } from "@/lib/db/sql";
import { builtInThemes } from "./themes";
import { templateConfigSchema, knownThemeKeys, type KnownThemeKey, type TemplateConfig } from "./engine/types";
import type { ConfigLookup } from "./engine/resolve";

/** Cache tag for template versions; saveTemplateVersion calls updateTag(templatesTag). */
export const templatesTag = "templates";

export type TemplateVersionInfo = { id: string; version: number; config: TemplateConfig };

/**
 * Latest published version of each template from the database, falling back to the built-in
 * config. Template configs are not sensitive (no customer data), so they are read directly
 * to make them available to public demo pages too.
 * Cached (one DB query instead of one per page view) until a template is saved.
 */
export async function latestTemplateVersions(): Promise<Partial<Record<KnownThemeKey, TemplateVersionInfo>>> {
  "use cache";
  cacheTag(templatesTag);
  cacheLife("hours");
  if (!process.env.DATABASE_URL) return {};
  try {
    const data = await sql<{ id: string; version: number; config: unknown; key: string }[]>`
      select v.id, v.version, v.config, t.key
        from template_versions v join templates t on t.id = v.template_id
       where v.published
       order by v.version desc`;
    const out: Partial<Record<KnownThemeKey, TemplateVersionInfo>> = {};
    for (const row of data) {
      const key = row.key as KnownThemeKey;
      if (!(knownThemeKeys as readonly string[]).includes(key) || out[key]) continue;
      const parsed = templateConfigSchema.safeParse(row.config);
      if (parsed.success) out[key] = { id: row.id, version: row.version, config: parsed.data };
    }
    return out;
  } catch {
    return {};
  }
}

export async function themeLookup(): Promise<ConfigLookup> {
  const versions = await latestTemplateVersions();
  return (key: KnownThemeKey) => versions[key]?.config ?? builtInThemes[key];
}
