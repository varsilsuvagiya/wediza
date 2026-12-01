import { describe, expect, it } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { resolveConfig } from "@/templates/engine/resolve";
import { siteStrings } from "@/templates/engine/strings";
import { templateConfigSchema } from "@/templates/engine/types";
import { builtInThemes } from "@/templates/themes";
import { sampleWedding } from "@/templates/sample";
import { glasshouseTheme } from "@/templates/sections/glasshouse/theme";
import { glasshouseSections } from "@/templates/sections/glasshouse/registry";
import { glasshouseKankotri } from "@/templates/sections/glasshouse/kankotri";
import type { SectionProps } from "@/templates/sections/shared";

const lookup = (k: keyof typeof builtInThemes) => builtInThemes[k];
const config = resolveConfig("glasshouse", {}, lookup);
const props = (
  data = sampleWedding,
  locale: "en" | "gu" = "en",
): SectionProps => ({
  variant: "shwet",
  data,
  locale,
  t: siteStrings(locale),
  config,
  mode: "preview",
});
const render = (key: keyof typeof glasshouseSections, p: SectionProps) =>
  renderToStaticMarkup(createElement(glasshouseSections[key]!, p));

describe("Garden Romance", () => {
  it("has a valid config with Newsreader display", () => {
    expect(templateConfigSchema.safeParse(glasshouseTheme).success).toBe(true);
    expect(config).toMatchObject({ typography: { display: "newsreader" } });
  });

  it("switches the Kankotri style only for Garden Romance designs", () => {
    expect(glasshouseKankotri.match(config)).toBe(true);
    expect(glasshouseKankotri.match(resolveConfig("peony", {}, lookup))).toBe(
      false,
    );
  });

  it("renders data-driven sections with ids equal to their keys", () => {
    const p = props();
    const hero = render("hero", p);
    expect(hero).toMatch(/<header id="hero"/);
    expect(hero).toMatch(/<h1[^>]*>[\s\S]*<\/h1>/);
    expect(hero).toContain("exterior.webp");
    expect(hero).toContain("exterior-m.webp");
    for (const key of [
      "couple",
      "story",
      "timeline",
      "venue",
      "countdown",
      "family",
    ] as const) {
      expect(render(key, p)).toContain(`id="${key}"`);
    }
    expect(render("couple", p)).toContain("Our Story, Naturally");
    expect(render("timeline", p)).toContain("Garden Celebrations");
    expect(render("gallery", p)).toBe("");
    expect(render("footer", p)).toContain("<footer");
    expect(render("footer", p)).toContain("The Final Garden");
  });

  it("renders the gallery when photos exist", () => {
    const data = {
      ...sampleWedding,
      gallery: [{ url: "https://example.com/a.jpg", alt: "A" }],
    } as unknown as typeof sampleWedding;
    expect(render("gallery", props(data))).toContain('id="gallery"');
  });

  it("renders in Gujarati", () => {
    expect(render("couple", props(sampleWedding, "gu"))).toContain(
      "અમારી સહજ વાર્તા",
    );
  });

  it("returns null for sections without data", () => {
    const empty = {
      ...sampleWedding,
      date: "",
      story: undefined,
      storyMilestones: [],
      events: [],
      venue: undefined,
      gallery: [],
    } as unknown as typeof sampleWedding;
    const p = props(empty);
    for (const key of [
      "story",
      "timeline",
      "countdown",
      "venue",
      "gallery",
    ] as const) {
      expect(render(key, p)).toBe("");
    }
  });

  it("renders long names", () => {
    const long = "Abcdefghijklmnopqrstuvwxyzabcdefghij";
    const data = {
      ...sampleWedding,
      groom: { ...sampleWedding.groom, name: { en: long } },
    } as typeof sampleWedding;
    for (const key of ["hero", "couple", "footer"] as const)
      expect(render(key, props(data))).toContain(long);
  });
});
