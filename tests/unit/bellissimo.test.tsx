import { describe, expect, it } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { resolveConfig } from "@/templates/engine/resolve";
import { siteStrings } from "@/templates/engine/strings";
import { motionSchema, templateConfigSchema } from "@/templates/engine/types";
import { builtInThemes, themeMeta } from "@/templates/themes";
import { sampleWedding } from "@/templates/sample";
import { bellissimoTheme } from "@/templates/sections/bellissimo/theme";
import { bellissimoSections } from "@/templates/sections/bellissimo/registry";
import { bellissimoStrings, weekdayDate } from "@/templates/sections/bellissimo/strings";
import type { SectionProps } from "@/templates/sections/shared";

const lookup = (k: keyof typeof builtInThemes) => builtInThemes[k];
const config = resolveConfig("bellissimo", {}, lookup);
const props = (data = sampleWedding, locale: "en" | "gu" | "hi" = "en"): SectionProps => ({
  variant: "noor",
  data,
  locale,
  t: siteStrings(locale),
  config,
  mode: "preview",
});
const render = (key: keyof typeof bellissimoSections, p: SectionProps) => renderToStaticMarkup(createElement(bellissimoSections[key]!, p));

describe("Bellissimo", () => {
  it("has a valid config with the wax-sealed envelope opening", () => {
    expect(templateConfigSchema.safeParse(bellissimoTheme).success).toBe(true);
    expect(motionSchema.safeParse(bellissimoTheme.motion).success).toBe(true);
    expect(config).toMatchObject({ base: "bellissimo", motion: { intro: "waxenvelope" }, typography: { display: "cormorant", script: "great-vibes" } });
    expect(themeMeta.bellissimo.name).toBe("Bellissimo");
  });

  it("only uses its own variant for every section", () => {
    expect(new Set(bellissimoTheme.sections.map((s) => s.variant))).toEqual(new Set(["bellissimo"]));
  });

  it("renders data-driven sections with ids equal to their keys", () => {
    const p = props();
    const hero = render("hero", p);
    expect(hero).toMatch(/<header id="hero"/);
    expect(hero).toMatch(/<h1[^>]*>[\s\S]*<\/h1>/);
    expect(hero).toContain("The Wedding Invitation Of");
    expect(hero).toContain("Dhruv");
    expect(hero).toContain("Kavya");
    for (const key of ["welcome", "invitation", "couple", "story", "countdown", "timeline", "venue", "family"] as const) expect(render(key, p)).toContain(`id="${key}"`);
    expect(render("invitation", p)).toContain("Son of");
    expect(render("invitation", p)).toContain("Daughter of");
    expect(render("timeline", p)).toContain("The Schedule");
    expect(render("venue", p)).toContain("Open in Google Maps");
    expect(render("gallery", p)).toBe("");
    expect(render("footer", p)).toContain("<footer");
  });

  it("puts the groom first, as the source design does", () => {
    const hero = render("hero", props());
    expect(hero.indexOf("Dhruv")).toBeLessThan(hero.indexOf("Kavya"));
  });

  it("shows the story timeline with every milestone", () => {
    const html = render("story", props());
    for (const m of sampleWedding.storyMilestones ?? []) expect(html).toContain(m.title.en);
    expect(html).toContain("From “Will You?” to “I Do.”");
  });

  it("renders photographs when they exist", () => {
    const data = {
      ...sampleWedding,
      gallery: [{ url: "https://example.com/a.jpg", alt: "A" }],
      groom: { ...sampleWedding.groom, photo: "https://example.com/g.jpg" },
      storyMilestones: [{ ...sampleWedding.storyMilestones![0], photos: ["https://example.com/m.jpg"] }],
    } as unknown as typeof sampleWedding;
    expect(render("gallery", props(data))).toContain("a.jpg");
    expect(render("couple", props(data))).toContain("g.jpg");
    expect(render("story", props(data))).toContain("m.jpg");
  });

  it("drops non-https photo and map URLs", () => {
    const data = {
      ...sampleWedding,
      gallery: [{ url: "http://example.com/a.jpg" }],
      venue: { name: "Hall", address: "Road", mapsUrl: "javascript:alert(1)" },
      events: sampleWedding.events.map((e) => ({ ...e, mapsUrl: null })),
    } as unknown as typeof sampleWedding;
    expect(render("gallery", props(data))).toBe("");
    expect(render("venue", props(data))).not.toContain("javascript:");
    expect(render("venue", props(data))).not.toContain("Open in Google Maps");
  });

  it("renders in Gujarati and Hindi", () => {
    expect(render("hero", props(sampleWedding, "gu"))).toContain(bellissimoStrings.gu.weddingOf);
    expect(render("invitation", props(sampleWedding, "hi"))).toContain(bellissimoStrings.hi.joyfulInvite);
    expect(render("family", props(sampleWedding, "hi"))).toContain("आशीर्वाद");
  });

  it("returns null for sections without data", () => {
    const empty = { ...sampleWedding, date: "", welcome: {}, story: undefined, storyMilestones: [], events: [], venue: undefined, gallery: [], families: [], bride: { ...sampleWedding.bride, parents: undefined }, groom: { ...sampleWedding.groom, parents: undefined } } as unknown as typeof sampleWedding;
    const p = props(empty);
    for (const key of ["welcome", "story", "timeline", "countdown", "venue", "gallery", "family"] as const) expect(render(key, p)).toBe("");
    expect(render("hero", p)).toContain('id="hero"');
  });

  it("renders long names", () => {
    const long = "Abcdefghijklmnopqrstuvwxyzabcdefghij";
    const data = { ...sampleWedding, groom: { ...sampleWedding.groom, name: { en: long } } } as typeof sampleWedding;
    for (const key of ["hero", "invitation", "couple", "footer"] as const) expect(render(key, props(data))).toContain(long);
  });

  it("has a complete label set in every language", () => {
    const keys = Object.keys(bellissimoStrings.en).sort();
    expect(Object.keys(bellissimoStrings.gu).sort()).toEqual(keys);
    expect(Object.keys(bellissimoStrings.hi).sort()).toEqual(keys);
    for (const l of ["en", "gu", "hi"] as const) for (const v of Object.values(bellissimoStrings[l])) expect(v.trim()).not.toBe("");
  });

  it("formats the calendar date without a timezone shift", () => {
    expect(weekdayDate("2027-01-23", "en")).toBe("Saturday, 23 January 2027");
  });
});
