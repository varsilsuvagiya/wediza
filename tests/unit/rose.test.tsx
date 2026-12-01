import { describe, expect, it } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { resolveConfig } from "@/templates/engine/resolve";
import { siteStrings } from "@/templates/engine/strings";
import { templateConfigSchema } from "@/templates/engine/types";
import { builtInThemes } from "@/templates/themes";
import { sampleWedding } from "@/templates/sample";
import { roseTheme } from "@/templates/sections/rose/theme";
import { roseSections } from "@/templates/sections/rose/registry";
import { roseKankotri } from "@/templates/sections/rose/kankotri";
import { RoseIntro } from "@/templates/sections/rose/intro";
import type { SectionProps } from "@/templates/sections/shared";

const lookup = (k: keyof typeof builtInThemes) => builtInThemes[k];

describe("Rose Garden", () => {
  it("has a valid config with the rose envelope opening and Fraunces display", () => {
    expect(templateConfigSchema.safeParse(roseTheme).success).toBe(true);
    expect(resolveConfig("rose", {}, lookup)).toMatchObject({
      motion: { intro: "roseenvelope" },
      typography: { display: "fraunces" },
    });
  });

  it("switches the Kankotri style only for Velvet designs", () => {
    expect(roseKankotri.match(resolveConfig("rose", {}, lookup))).toBe(true);
    expect(roseKankotri.match(resolveConfig("emerald", {}, lookup))).toBe(
      false,
    );
  });

  it("renders data-driven sections with ids equal to their keys", () => {
    const config = resolveConfig("rose", {}, lookup);
    const props: SectionProps = {
      variant: "shwet",
      data: sampleWedding,
      locale: "en",
      t: siteStrings("en"),
      config,
      mode: "preview",
    };
    const hero = renderToStaticMarkup(createElement(roseSections.hero!, props));
    expect(hero).toMatch(/<header id="hero"/);
    expect(hero).toMatch(/<h1[^>]*>[\s\S]*<\/h1>/);
    for (const key of [
      "couple",
      "countdown",
      "family",
      "timeline",
      "venue",
    ] as const) {
      expect(
        renderToStaticMarkup(createElement(roseSections[key]!, props)),
      ).toContain(`id="${key}"`);
    }
    // Watercolour filter ids never repeat on a page.
    const ids = [...hero.matchAll(/ id="(wzr[^"]+)"/g)].map((m) => m[1]);
    expect(ids.length).toBeGreaterThan(0);
    expect(new Set(ids).size).toBe(ids.length);
    // Sample has no photos: the gallery hides.
    expect(
      renderToStaticMarkup(createElement(roseSections.gallery!, props)),
    ).toBe("");
  });

  it("intro markup has Skip and Enter and does not depend on reduced motion", () => {
    const base = {
      opening: false,
      groom: "A",
      bride: "B",
      date: "1 Jan",
      locale: "en" as const,
      onOpen: () => {},
    };
    const a = renderToStaticMarkup(
      createElement(RoseIntro, { ...base, reduce: false }),
    );
    const b = renderToStaticMarkup(
      createElement(RoseIntro, { ...base, reduce: true }),
    );
    expect(a).toBe(b);
    expect(a).toContain(">Enter</button>");
    expect(a).toContain(">Skip</button>");
    expect(
      renderToStaticMarkup(
        createElement(RoseIntro, { ...base, reduce: false, locale: "hi" }),
      ),
    ).toContain("प्रवेश करें");
  });
});
