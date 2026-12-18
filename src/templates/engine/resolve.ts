import { sectionKeys, type Overrides, type ResolvedConfig, type TemplateConfig, type KnownThemeKey } from "./types";

export type ConfigLookup = (key: KnownThemeKey) => TemplateConfig;

/**
 * Merge a base template with per-project overrides. Pure and deterministic.
 *
 * Order of precedence (later wins):
 *   base template → "...From" template (whole group) → explicit partial overrides.
 */
export function resolveConfig(base: KnownThemeKey, overrides: Overrides, lookup: ConfigLookup): ResolvedConfig {
  const b = lookup(base);
  const from = <K extends keyof TemplateConfig>(key: KnownThemeKey | undefined, field: K): TemplateConfig[K] => (key ? lookup(key)[field] : b[field]);

  const palette = { ...from(overrides.paletteFrom, "palette"), ...stripUndefined(overrides.palette) };
  const typography = { ...from(overrides.typographyFrom, "typography"), ...stripUndefined(overrides.typography) };
  const background = { ...from(overrides.backgroundFrom, "background"), ...stripUndefined(overrides.background) };
  const motion = { ...from(overrides.motionFrom, "motion"), ...stripUndefined(overrides.motion) };
  const radius = overrides.radius ?? (overrides.paletteFrom ? lookup(overrides.paletteFrom).radius : b.radius);

  const layout = overrides.layout ?? b.layout ?? "scroll";
  const nav = overrides.nav ?? b.nav ?? false;
  const look = overrides.look ?? b.look;
  return { base, palette, typography, background, motion, radius, layout, nav, ...(look ? { look } : {}), sections: normalizeSections(overrides.sections ?? b.sections) };
}

/** Each section at most once; unknown keys dropped. Order preserved. */
export function normalizeSections(sections: TemplateConfig["sections"]): TemplateConfig["sections"] {
  const seen = new Set<string>();
  return sections.filter((s) => {
    if (!(sectionKeys as readonly string[]).includes(s.key) || seen.has(s.key)) return false;
    seen.add(s.key);
    return true;
  });
}

function stripUndefined<T extends object>(obj: T | undefined): Partial<T> {
  if (!obj) return {};
  return Object.fromEntries(Object.entries(obj).filter(([, v]) => v !== undefined)) as Partial<T>;
}
