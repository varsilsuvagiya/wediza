import { describe, expect, it } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { TokenSectionEditor } from "@/components/admin/design-editor";
import { sectionKeys, themeKeys, templateConfigSchema, variantKeys } from "@/templates/engine/types";
import { builtInThemes, themeMeta } from "@/templates/themes";

const html = (k: (typeof themeKeys)[number]) => renderToStaticMarkup(createElement(TokenSectionEditor, { value: builtInThemes[k], onChange: () => {} }));
const selected = (markup: string, value: string) => markup.includes(`value="${value}" selected`);

/**
 * The admin Templates page edits every design with one generic editor. A design is only editable if every
 * value in its config has a matching option (otherwise the select silently shows the wrong choice).
 */
describe("admin design editor", () => {
  it.each(themeKeys)("%s: every setting maps to an option the editor offers", (key) => {
    const cfg = builtInThemes[key];
    expect(templateConfigSchema.safeParse(cfg).success).toBe(true);
    const out = html(key);
    for (const v of [cfg.typography.display, cfg.typography.body, cfg.typography.script, cfg.typography.gu, cfg.typography.hi, cfg.radius, cfg.background.pattern, cfg.background.frame, cfg.motion.preset, cfg.motion.intro, cfg.layout ?? "scroll"]) {
      expect(selected(out, v), `${key}: no option for "${v}"`).toBe(true);
    }
    for (const s of cfg.sections) expect(selected(out, s.variant), `${key}: no section design option for "${s.variant}"`).toBe(true);
    for (const hex of Object.values(cfg.palette)) expect(out).toContain(`value="${hex}"`);
  });

  it("names every template and every section design", () => {
    for (const k of themeKeys) expect(themeMeta[k].name.length).toBeGreaterThan(0);
    const out = html("cathedral");
    for (const k of variantKeys) expect(out).toContain(`value="${k}"`);
    for (const key of sectionKeys) expect(builtInThemes.cathedral.sections.some((s) => s.key === key)).toBe(true);
  });
});
