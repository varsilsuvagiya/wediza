import { describe, expect, it } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { resolveConfig } from "@/templates/engine/resolve";
import { siteStrings } from "@/templates/engine/strings";
import { templateConfigSchema } from "@/templates/engine/types";
import { builtInThemes } from "@/templates/themes";
import { sampleWedding } from "@/templates/sample";
import { velvetTheme } from "@/templates/sections/velvet/theme";
import { velvetSections } from "@/templates/sections/velvet/registry";
import { velvetKankotri } from "@/templates/sections/velvet/kankotri";
import { VelvetIntro } from "@/templates/sections/velvet/intro";
import type { SectionProps } from "@/templates/sections/shared";

const lookup = (k: keyof typeof builtInThemes) => builtInThemes[k];

describe("Velvet Maharaja", () => {
  it("has a valid config with the velvet box opening and Rufina display", () => {
    expect(templateConfigSchema.safeParse(velvetTheme).success).toBe(true);
    expect(resolveConfig("velvet", {}, lookup)).toMatchObject({ motion: { intro: "velvetbox" }, typography: { display: "rufina" } });
  });

  it("switches the Kankotri style only for Velvet designs", () => {
    expect(velvetKankotri.match(resolveConfig("velvet", {}, lookup))).toBe(true);
    expect(velvetKankotri.match(resolveConfig("emerald", {}, lookup))).toBe(false);
  });

  it("renders data-driven sections with ids equal to their keys", () => {
    const config = resolveConfig("velvet", {}, lookup);
    const props: SectionProps = { variant: "shwet", data: sampleWedding, locale: "en", t: siteStrings("en"), config, mode: "preview" };
    const hero = renderToStaticMarkup(createElement(velvetSections.hero!, props));
    expect(hero).toMatch(/<header id="hero"/);
    expect(hero).toMatch(/<h1[^>]*>[\s\S]*<\/h1>/);
    for (const key of ["welcome", "couple", "timeline", "venue"] as const) {
      expect(renderToStaticMarkup(createElement(velvetSections[key]!, props))).toContain(`id="${key}"`);
    }
    // Sample has no photos: the gallery hides.
    expect(renderToStaticMarkup(createElement(velvetSections.gallery!, props))).toBe("");
  });

  it("intro markup has Skip and Enter and does not depend on reduced motion", () => {
    const base = { opening: false, groom: "A", bride: "B", date: "1 Jan", locale: "en" as const, onOpen: () => {} };
    const a = renderToStaticMarkup(createElement(VelvetIntro, { ...base, reduce: false }));
    const b = renderToStaticMarkup(createElement(VelvetIntro, { ...base, reduce: true }));
    expect(a).toBe(b);
    expect(a).toContain(">Enter</button>");
    expect(a).toContain(">Skip</button>");
    expect(renderToStaticMarkup(createElement(VelvetIntro, { ...base, reduce: false, locale: "hi" }))).toContain("प्रवेश करें");
  });
});
