import { describe, expect, it } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { resolveConfig } from "@/templates/engine/resolve";
import { siteStrings } from "@/templates/engine/strings";
import { templateConfigSchema } from "@/templates/engine/types";
import { builtInThemes } from "@/templates/themes";
import { sampleWedding } from "@/templates/sample";
import { peonyTheme } from "@/templates/sections/peony/theme";
import { peonySections } from "@/templates/sections/peony/registry";
import { peonyKankotri } from "@/templates/sections/peony/kankotri";
import type { SectionProps } from "@/templates/sections/shared";

const lookup = (k: keyof typeof builtInThemes) => builtInThemes[k];
const config = resolveConfig("peony", {}, lookup);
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
const render = (key: keyof typeof peonySections, p: SectionProps) =>
  renderToStaticMarkup(createElement(peonySections[key]!, p));

describe("Blush Bloom", () => {
  it("has a valid config with Instrument Serif display", () => {
    expect(templateConfigSchema.safeParse(peonyTheme).success).toBe(true);
    expect(config).toMatchObject({
      typography: { display: "instrument-serif" },
    });
  });

  it("switches the Kankotri style only for Blush Bloom designs", () => {
    expect(peonyKankotri.match(config)).toBe(true);
    expect(peonyKankotri.match(resolveConfig("orchid", {}, lookup))).toBe(
      false,
    );
  });

  it("renders data-driven sections with ids equal to their keys", () => {
    const p = props();
    const hero = render("hero", p);
    expect(hero).toMatch(/<header id="hero"/);
    expect(hero).toMatch(/<h1[^>]*>[\s\S]*<\/h1>/);
    expect(hero).toContain("23 · 01 · 2027");
    expect(hero).toContain("peony-bloom.webp");
    for (const key of [
      "couple",
      "story",
      "countdown",
      "timeline",
      "venue",
      "family",
    ] as const) {
      expect(render(key, p)).toContain(`id="${key}"`);
    }
    expect(render("timeline", p)).toContain("Chapter");
    expect(render("gallery", p)).toBe("");
    expect(render("footer", p)).toContain("<footer");
  });

  it("renders in Gujarati", () => {
    expect(render("couple", props(sampleWedding, "gu"))).toContain(
      "બે હૃદય, એક વાર્તા",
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
