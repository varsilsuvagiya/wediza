import { describe, expect, it } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { resolveConfig } from "@/templates/engine/resolve";
import { siteStrings } from "@/templates/engine/strings";
import { templateConfigSchema } from "@/templates/engine/types";
import { builtInThemes } from "@/templates/themes";
import { sampleWedding } from "@/templates/sample";
import { minimalTheme } from "@/templates/sections/minimal/theme";
import { minimalSections } from "@/templates/sections/minimal/registry";
import { minimalKankotri } from "@/templates/sections/minimal/kankotri";
import type { SectionProps } from "@/templates/sections/shared";

const lookup = (k: keyof typeof builtInThemes) => builtInThemes[k];
const config = resolveConfig("minimal", {}, lookup);
const props = (data = sampleWedding, locale: "en" | "gu" | "hi" = "en"): SectionProps => ({
  variant: "shwet",
  data,
  locale,
  t: siteStrings(locale),
  config,
  mode: "preview",
});
const render = (key: keyof typeof minimalSections, p: SectionProps) => renderToStaticMarkup(createElement(minimalSections[key]!, p));

describe("The Minimal Edit", () => {
  it("has a valid config with Noto Serif Display and Inter", () => {
    expect(templateConfigSchema.safeParse(minimalTheme).success).toBe(true);
    expect(config).toMatchObject({ typography: { display: "noto-serif-display", body: "inter" } });
  });

  it("switches the Kankotri style only for The Minimal Edit", () => {
    expect(minimalKankotri.match(config)).toBe(true);
    expect(minimalKankotri.match(resolveConfig("lavender", {}, lookup))).toBe(false);
  });

  it("renders data-driven sections with ids equal to their keys", () => {
    const p = props();
    const hero = render("hero", p);
    expect(hero).toMatch(/<header id="hero"/);
    expect(hero).toMatch(/<h1[^>]*>[\s\S]*<\/h1>/);
    expect(hero).toContain("The Wedding Edition");
    for (const key of ["couple", "story", "timeline", "venue", "countdown", "family"] as const) expect(render(key, p)).toContain(`id="${key}"`);
    expect(render("couple", p)).toContain("The Bride");
    expect(render("timeline", p)).toContain("Order of celebrations");
    expect(render("gallery", p)).toBe("");
    expect(render("footer", p)).toContain("<footer");
    expect(render("footer", p)).toContain("The Final Page");
  });

  it("renders photographs in monochrome when they exist", () => {
    const data = {
      ...sampleWedding,
      heroImage: "https://example.com/h.jpg",
      gallery: [{ url: "https://example.com/a.jpg", alt: "A" }],
    } as unknown as typeof sampleWedding;
    expect(render("hero", props(data))).toMatch(/wzm-mono/);
    expect(render("gallery", props(data))).toContain('id="gallery"');
  });

  it("renders in Gujarati and Hindi", () => {
    expect(render("couple", props(sampleWedding, "gu"))).toContain("કન્યા");
    expect(render("family", props(sampleWedding, "hi"))).toContain("निमंत्रण");
  });

  it("returns null for sections without data", () => {
    const empty = { ...sampleWedding, date: "", story: undefined, storyMilestones: [], events: [], venue: undefined, gallery: [] } as unknown as typeof sampleWedding;
    const p = props(empty);
    for (const key of ["story", "timeline", "countdown", "venue", "gallery"] as const) expect(render(key, p)).toBe("");
    expect(render("hero", p)).toContain('id="hero"');
  });

  it("renders long names", () => {
    const long = "Abcdefghijklmnopqrstuvwxyzabcdefghij";
    const data = { ...sampleWedding, groom: { ...sampleWedding.groom, name: { en: long } } } as typeof sampleWedding;
    for (const key of ["hero", "couple", "footer", "family"] as const) expect(render(key, props(data))).toContain(long);
  });
});
