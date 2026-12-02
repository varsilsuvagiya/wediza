import { describe, expect, it } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { resolveConfig } from "@/templates/engine/resolve";
import { siteStrings } from "@/templates/engine/strings";
import { templateConfigSchema } from "@/templates/engine/types";
import { builtInThemes } from "@/templates/themes";
import { sampleWedding } from "@/templates/sample";
import { sageTheme } from "@/templates/sections/sage/theme";
import { sageSections } from "@/templates/sections/sage/registry";
import { sageKankotri } from "@/templates/sections/sage/kankotri";
import type { SectionProps } from "@/templates/sections/shared";

const lookup = (k: keyof typeof builtInThemes) => builtInThemes[k];
const config = resolveConfig("sage", {}, lookup);
const props = (data = sampleWedding, locale: "en" | "gu" | "hi" = "en"): SectionProps => ({
  variant: "shwet",
  data,
  locale,
  t: siteStrings(locale),
  config,
  mode: "preview",
});
const render = (key: keyof typeof sageSections, p: SectionProps) => renderToStaticMarkup(createElement(sageSections[key]!, p));

describe("Sage & Silk", () => {
  it("has a valid config with Lora and Manrope", () => {
    expect(templateConfigSchema.safeParse(sageTheme).success).toBe(true);
    expect(config).toMatchObject({ typography: { display: "lora", body: "manrope" } });
  });

  it("switches the Kankotri style only for Sage & Silk", () => {
    expect(sageKankotri.match(config)).toBe(true);
    expect(sageKankotri.match(resolveConfig("terra", {}, lookup))).toBe(false);
  });

  it("renders data-driven sections with ids equal to their keys", () => {
    const p = props();
    const hero = render("hero", p);
    expect(hero).toMatch(/<header id="hero"/);
    expect(hero).toMatch(/<h1[^>]*>[\s\S]*<\/h1>/);
    expect(hero).toContain("Together with their families");
    for (const key of ["couple", "story", "timeline", "venue", "countdown", "family"] as const) expect(render(key, p)).toContain(`id="${key}"`);
    expect(render("couple", p)).toContain("The Bride");
    expect(render("timeline", p)).toContain("The Celebrations");
    expect(render("gallery", p)).toBe("");
    expect(render("footer", p)).toContain("<footer");
    expect(render("footer", p)).toContain("A Beautiful Forever");
  });

  it("renders photographs when they exist", () => {
    const data = {
      ...sampleWedding,
      heroImage: "https://example.com/h.jpg",
      gallery: [{ url: "https://example.com/a.jpg", alt: "A" }],
    } as unknown as typeof sampleWedding;
    expect(render("venue", props({ ...data, events: data.events.map((e) => ({ ...e, image: null })) }))).toContain("h.jpg");
    expect(render("gallery", props(data))).toContain('id="gallery"');
  });

  it("renders in Gujarati and Hindi", () => {
    expect(render("couple", props(sampleWedding, "gu"))).toContain("કન્યા");
    expect(render("family", props(sampleWedding, "hi"))).toContain("आशीर्वाद");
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

describe("Sage & Silk intro and initials", () => {
  it("derives initials for Latin, Gujarati and Hindi names", async () => {
    const { initial } = await import("@/templates/sections/sage/strings");
    expect(initial("Meera")).toBe("M");
    expect(initial(" આરવ")).toBe("આ");
    expect(initial("क्षितिज")).toBe("क्षि");
    expect(initial("")).toBe("");
  });
  it("defaults photos to their original look", () => {
    const data = { ...sampleWedding, heroImage: null, events: [{ ...sampleWedding.events[0], image: "https://example.com/e.jpg" }] } as unknown as typeof sampleWedding;
    expect(render("timeline", props(data))).toContain('data-treatment="original"');
  });
});
