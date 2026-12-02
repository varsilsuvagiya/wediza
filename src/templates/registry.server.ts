import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { createServiceClient } from "@/lib/db/service";
import { builtInThemes } from "./themes";
import { templateConfigSchema, themeKeys, type TemplateConfig, type ThemeKey } from "./engine/types";
import type { ConfigLookup } from "./engine/resolve";

/** Cache tag for template versions; saveTemplateVersion calls updateTag(templatesTag). */
export const templatesTag = "templates";

export type TemplateVersionInfo = { id: string; version: number; config: TemplateConfig };

/**
 * Latest published version of each template from the database, falling back to the built-in
 * config. Template configs are not sensitive (no customer data), so the service client is used
 * to make them available to public demo pages too.
 * Cached (one DB query instead of one per page view) until a template is saved.
 */
export async function latestTemplateVersions(): Promise<Partial<Record<ThemeKey, TemplateVersionInfo>>> {
  "use cache";
  cacheTag(templatesTag);
  cacheLife("hours");
  if (!process.env.SUPABASE_SERVICE_ROLE_KEY || !process.env.NEXT_PUBLIC_SUPABASE_URL) return {};
  try {
    const { data, error } = await createServiceClient()
      .from("template_versions")
      .select("id, version, config, templates!inner(key, deleted_at)")
      .eq("published", true)
      .order("version", { ascending: false });
    if (error || !data) return {};
    const out: Partial<Record<ThemeKey, TemplateVersionInfo>> = {};
    for (const row of data) {
      const key = (row.templates as unknown as { key: string; deleted_at: string | null }).key as ThemeKey;
      if (!(themeKeys as readonly string[]).includes(key) || out[key]) continue;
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
  return (key: ThemeKey) => versions[key]?.config ?? builtInThemes[key];
}
