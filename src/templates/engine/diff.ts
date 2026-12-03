import type { Overrides, ResolvedConfig, TemplateConfig } from "./types";

function changed<T extends Record<string, unknown>>(current: T, baseline: T): Partial<T> | undefined {
  const out: Partial<T> = {};
  for (const k of Object.keys(current) as (keyof T)[]) if (current[k] !== baseline[k]) out[k] = current[k];
  return Object.keys(out).length ? out : undefined;
}

/**
 * Build overrides from the editor state: keep the "...From" choices, and store only the
 * fine-tuned values that differ from what those choices already produce.
 */
export function buildOverrides(
  froms: Pick<Overrides, "paletteFrom" | "typographyFrom" | "backgroundFrom" | "motionFrom">,
  current: TemplateConfig,
  baseline: ResolvedConfig,
  baseSections: TemplateConfig["sections"],
): Overrides {
  const o: Overrides = { ...Object.fromEntries(Object.entries(froms).filter(([, v]) => v)) };
  const palette = changed(current.palette, baseline.palette);
  const typography = changed(current.typography, baseline.typography);
  const background = changed(current.background, baseline.background);
  const motion = changed(current.motion, baseline.motion);
  if (palette) o.palette = palette;
  if (typography) o.typography = typography;
  if (background) o.background = background;
  if (motion) o.motion = motion;
  if (current.radius !== baseline.radius) o.radius = current.radius;
  if (current.look !== baseline.look && current.look) o.look = current.look;
  if (JSON.stringify(current.sections) !== JSON.stringify(baseSections)) o.sections = current.sections;
  return o;
}
