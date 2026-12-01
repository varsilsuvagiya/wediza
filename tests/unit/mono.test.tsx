import { describe, expect, it } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { resolveConfig } from "@/templates/engine/resolve";
import { siteStrings } from "@/templates/engine/strings";
import { templateConfigSchema } from "@/templates/engine/types";
import { builtInThemes } from "@/templates/themes";
import { sampleWedding } from "@/templates/sample";
import { monoTheme } from "@/templates/sections/mono/theme";
import { monoSections } from "@/templates/sections/mono/registry";
import { monoKankotri } from "@/templates/sections/mono/kankotri";
import type { SectionProps } from "@/templates/sections/shared";

const lookup = (k: keyof typeof builtInThemes) => builtInThemes[k];
const config = resolveConfig("mono", {}, lookup);
const props = (data = sampleWedding, locale: "en" | "gu" | "hi" = "en"): SectionProps => ({
  variant: "shwet",
  data,
  locale,
  t: siteStrings(locale),
  config,
  mode: "preview",
});
const render = (key: keyof typeof monoSections, p: SectionProps) => renderToStaticMarkup(createElement(monoSections[key]!, p));

describe("Monochrome Love", () => {
  it("has a valid config with Antic Didone and Hanken Grotesk", () => {
    expect(templateConfigSchema.safeParse(monoTheme).success).toBe(true);
    expect(config).toMatchObject({ typography: { display: "antic-didone", body: "hanken-grotesk" } });
  });

  it("switches the Kankotri style only for Monochrome Love", () => {
    expect(monoKankotri.match(config)).toBe(true);
    expect(monoKankotri.match(resolveConfig("terra", {}, lookup))).toBe(false);
  });

  it("renders data-driven sections with ids equal to their keys", () => {
    const p = props();
    const hero = render("hero", p);
    expect(hero).toMatch(/<header id="hero"/);
    expect(hero).toMatch(/<h1[^>]*>[\s\S]*<\/h1>/);
    expect(hero).toContain("Reel 01");
    for (const key of ["couple", "story", "timeline", "venue", "countdown", "family"] as const) expect(render(key, p)).toContain(`id="${key}"`);
    expect(render("couple", p)).toContain("The Bride");
    expect(render("timeline", p)).toContain("The Wedding Programme");
    expect(render("gallery", p)).toBe("");
    expect(render("footer", p)).toContain("<footer");
    expect(render("footer", p)).toContain("The Final Chapter");
  });

  it("renders photographs when they exist", () => {
    const data = {
      ...sampleWedding,
      heroImage: "https://example.com/h.jpg",
      gallery: [{ url: "https://example.com/a.jpg", alt: "A" }],
    } as unknown as typeof sampleWedding;
    expect(render("hero", props(data))).toContain("h.jpg");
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
    for (const key of ["hero", "couple", "footer"] as const) expect(render(key, props(data))).toContain(long);
  });
});

describe("Monochrome Love photo treatments", () => {
  it("defaults to black and white and honours site and per-photo choices", async () => {
    const { photoTreatment } = await import("@/templates/engine/style");
    const a = "https://example.com/a.jpg";
    expect(photoTreatment({}, a, "bw")).toBe("bw");
    expect(photoTreatment({ photoTreatment: { default: "original", byUrl: {} } }, a, "bw")).toBe("original");
    expect(photoTreatment({ photoTreatment: { default: "original", byUrl: { [a]: "contrast" } } }, a, "bw")).toBe("contrast");
  });
});
