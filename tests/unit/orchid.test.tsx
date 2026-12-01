import { describe, expect, it } from "vitest";
import { createElement, Fragment } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { resolveConfig } from "@/templates/engine/resolve";
import { siteStrings } from "@/templates/engine/strings";
import { templateConfigSchema } from "@/templates/engine/types";
import { builtInThemes } from "@/templates/themes";
import { sampleWedding } from "@/templates/sample";
import { orchidTheme } from "@/templates/sections/orchid/theme";
import { orchidSections } from "@/templates/sections/orchid/registry";
import { orchidKankotri } from "@/templates/sections/orchid/kankotri";
import { OrchidIntro } from "@/templates/sections/orchid/intro";
import type { SectionProps } from "@/templates/sections/shared";

const lookup = (k: keyof typeof builtInThemes) => builtInThemes[k];
const config = resolveConfig("orchid", {}, lookup);
const props = (data = sampleWedding): SectionProps => ({
  variant: "shwet",
  data,
  locale: "en",
  t: siteStrings("en"),
  config,
  mode: "preview",
});
const render = (key: keyof typeof orchidSections, p: SectionProps) =>
  renderToStaticMarkup(createElement(orchidSections[key]!, p));

describe("Orchid Elegance", () => {
  it("has a valid config with the orchid envelope opening and Cormorant Infant display", () => {
    expect(templateConfigSchema.safeParse(orchidTheme).success).toBe(true);
    expect(config).toMatchObject({
      motion: { intro: "orchidenvelope" },
      typography: { display: "cormorant-infant" },
    });
  });

  it("switches the Kankotri style only for Orchid designs", () => {
    expect(orchidKankotri.match(config)).toBe(true);
    expect(orchidKankotri.match(resolveConfig("rose", {}, lookup))).toBe(false);
  });

  it("renders data-driven sections with ids equal to their keys", () => {
    const p = props();
    const hero = render("hero", p);
    expect(hero).toMatch(/<header id="hero"/);
    expect(hero).toMatch(/<h1[^>]*>[\s\S]*<\/h1>/);
    expect(hero).toContain("23 . 01 . 2027");
    for (const key of [
      "couple",
      "countdown",
      "family",
      "timeline",
      "venue",
    ] as const) {
      expect(render(key, p)).toContain(`id="${key}"`);
    }
    expect(render("gallery", p)).toBe("");
  });

  it("keeps SVG gradient and filter ids unique across a page", () => {
    const p = props();
    const html = renderToStaticMarkup(
      createElement(
        Fragment,
        null,
        ...(
          ["hero", "couple", "story", "timeline", "venue", "footer"] as const
        ).map((k) => createElement(orchidSections[k]!, { ...p, key: k })),
      ),
    );
    const ids = [...html.matchAll(/ id="(wzo[^"]+)"/g)].map((m) => m[1]);
    expect(ids.length).toBeGreaterThan(0);
    expect(new Set(ids).size).toBe(ids.length);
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
    const long = "Abcdefghijklmnopqrstuvwxyzabcd";
    const data = {
      ...sampleWedding,
      groom: { ...sampleWedding.groom, name: { en: long } },
    } as typeof sampleWedding;
    expect(render("hero", props(data))).toContain(long);
    expect(render("couple", props(data))).toContain(long);
  });

  it("intro markup has Skip and Open Invitation and does not depend on reduced motion", () => {
    const base = {
      opening: false,
      groom: "A",
      bride: "B",
      date: "1 Jan",
      locale: "en" as const,
      onOpen: () => {},
    };
    const a = renderToStaticMarkup(
      createElement(OrchidIntro, { ...base, reduce: false }),
    );
    const b = renderToStaticMarkup(
      createElement(OrchidIntro, { ...base, reduce: true }),
    );
    expect(a).toBe(b);
    expect(a).toContain(">Open Invitation</button>");
    expect(a).toContain(">Skip</button>");
    expect(
      renderToStaticMarkup(
        createElement(OrchidIntro, { ...base, reduce: false, locale: "gu" }),
      ),
    ).toContain("આમંત્રણ ખોલો");
  });
});
