import { describe, expect, it } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { resolveConfig } from "@/templates/engine/resolve";
import { siteStrings } from "@/templates/engine/strings";
import { templateConfigSchema } from "@/templates/engine/types";
import { builtInThemes } from "@/templates/themes";
import { sampleWedding } from "@/templates/sample";
import { lavenderTheme } from "@/templates/sections/lavender/theme";
import { lavenderSections } from "@/templates/sections/lavender/registry";
import { lavenderKankotri } from "@/templates/sections/lavender/kankotri";
import type { SectionProps } from "@/templates/sections/shared";

const lookup = (k: keyof typeof builtInThemes) => builtInThemes[k];
const config = resolveConfig("lavender", {}, lookup);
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
const render = (key: keyof typeof lavenderSections, p: SectionProps) =>
  renderToStaticMarkup(createElement(lavenderSections[key]!, p));

describe("Lavender Dreams", () => {
  it("has a valid config with Castoro display", () => {
    expect(templateConfigSchema.safeParse(lavenderTheme).success).toBe(true);
    expect(config).toMatchObject({ typography: { display: "castoro" } });
  });

  it("switches the Kankotri style only for Lavender Dreams designs", () => {
    expect(lavenderKankotri.match(config)).toBe(true);
    expect(lavenderKankotri.match(resolveConfig("peony", {}, lookup))).toBe(
      false,
    );
  });

  it("renders data-driven sections with ids equal to their keys", () => {
    const p = props();
    const hero = render("hero", p);
    expect(hero).toMatch(/<header id="hero"/);
    expect(hero).toMatch(/<h1[^>]*>[\s\S]*<\/h1>/);
    expect(hero).toContain("field.webp");
    expect(hero).toContain("field-m.webp");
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
    expect(render("couple", p)).toContain("Written in the Stars");
    expect(render("countdown", p)).toContain("Until Our Forever");
    expect(render("timeline", p)).toMatch(
      /path\.webp|closeup\.webp|field\.webp|<img/,
    );
    expect(render("footer", p)).toContain("night.webp");
    expect(render("timeline", p)).toContain("The Celebration");
    expect(render("gallery", p)).toBe("");
    expect(render("footer", p)).toContain("<footer");
    expect(render("footer", p)).toContain("Forever Begins Tonight");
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
      "તારાઓમાં લખાયેલું",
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

  it("renders the Gujarati family invitation", () => {
    expect(render("family", props(sampleWedding, "gu"))).toContain(
      'id="family"',
    );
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
