import { existsSync, readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { designKeys } from "@/components/marketing/invitation-mock";
import { WeddingSite } from "@/templates/engine/render";
import { resolveConfig } from "@/templates/engine/resolve";
import { siteStrings } from "@/templates/engine/strings";
import { sectionKeys, templateConfigSchema, type Overrides, type SectionKey, type SiteLocale, type VariantKey, type WeddingData } from "@/templates/engine/types";
import { builtInThemes, themeMeta } from "@/templates/themes";
import { sampleMor as sample, sampleForTheme, sampleWedding } from "@/templates/sample";
import { MOR_ART, art } from "@/templates/sections/mor/art";
import { fitNames } from "@/templates/sections/mor/fit";
import { MorIntro } from "@/templates/sections/mor/intro";
import { MorMock } from "@/templates/sections/mor/mock";
import { TAIL } from "@/templates/sections/mor/parts";
import { morSections } from "@/templates/sections/mor/registry";
import { morCopy } from "@/templates/sections/mor/strings";
import { morTheme } from "@/templates/sections/mor/theme";
import type { SectionProps } from "@/templates/sections/shared";

const locales = ["en", "gu", "hi"] as const;
const lookup = (k: keyof typeof builtInThemes) => builtInThemes[k];
const config = (over: Overrides = {}) => resolveConfig("mor", over, lookup);
const props = (data: WeddingData = sample, locale: SiteLocale = "en", cfg = config()): SectionProps => ({ variant: "shwet", data, locale, t: siteStrings(locale), config: cfg, mode: "preview" });
const render = (key: SectionKey, p: SectionProps = props()) => renderToStaticMarkup(createElement(morSections[key]!, p));
const site = (data: WeddingData, locale: SiteLocale = "en", cfg = config()) => renderToStaticMarkup(createElement(WeddingSite, { config: cfg, data, locale, mode: "preview" }));
const text = (html: string) => html.replace(/<(style|script)[\s\S]*?<\/\1>/g, " ").replace(/<[^>]+>/g, " ").replace(/&amp;/g, "&").replace(/&#x27;/g, "'").replace(/\s+/g, " ");
const holes = /undefined|\bnull\b|NaN|Invalid Date|\[object|\{\w+\}/;

/** A project with nothing but two names. */
const bare: WeddingData = { ...sampleWedding, bride: { name: { en: "Diya" } }, groom: { name: { en: "Manan" } }, date: null, city: {}, heroImage: null, welcome: {}, story: {}, invitation: {}, blessing: null, events: [], venue: null, gallery: [], families: [], contacts: [], music: null, rsvp: { enabled: false, deadline: null }, hashtag: null, storyMilestones: [], rituals: [], travel: [], closing: {}, blessedBy: undefined, grandparents: undefined, storyPhoto: null };

describe("Mor: registration", () => {
  it("is a valid design with its own opening and all sixteen sections", () => {
    expect(templateConfigSchema.safeParse(morTheme).success).toBe(true);
    expect(config()).toMatchObject({ base: "mor", motion: { intro: "featherfan" } });
    expect(Object.keys(morSections).sort()).toEqual([...sectionKeys].sort());
    expect(themeMeta.mor.name).toBe("Mor");
    expect(sampleForTheme("mor")).toBe(sample);
  });

  it("is in the public list once", () => {
    expect(designKeys.filter((key) => key === "mor")).toHaveLength(1);
  });
});

describe("Mor: sections", () => {
  it.each(locales)("renders every section in %s without holes", (locale) => {
    for (const key of sectionKeys) {
      const html = render(key, props(sample, locale));
      expect(html.length, key).toBeGreaterThan(200);
      expect(text(html), key).not.toMatch(holes);
    }
  });

  it("shows names, date and place on the first screen", () => {
    const html = render("hero");
    expect(html.match(/<h1/g)).toHaveLength(1);
    expect(text(html)).toContain("Urvi & Devarsh");
    expect(text(html)).toContain("11 May 2029");
    expect(text(html)).toContain("Mayur Party Plot, Morbi");
    expect(text(render("hero", props(sample, "gu")))).toContain("ઉર્વી અને દેવર્ષ");
  });

  it("carries the blessing in the invitation", () => {
    const words = text(render("invitation"));
    for (const line of sample.blessing!.split("\n")) expect(words).toContain(line);
  });

  it("leaves out sections without data", () => {
    for (const locale of locales) {
      for (const key of ["welcome", "countdown", "timeline", "rituals", "story", "gallery", "venue", "travel", "dresscode", "family", "rsvp", "contact"] as const) expect(render(key, props(bare, locale)), key).toBe("");
      for (const key of ["hero", "invitation", "couple", "footer"] as const) expect(text(render(key, props(bare, locale))), key).not.toMatch(holes);
    }
    expect(site(bare)).not.toContain('id="rituals"');
  });

  it("drops unsafe links and escapes what families type", () => {
    const bad = "javascript:alert(1)";
    const html = site({ ...sample, venue: { name: "Hall", address: "Road 1", mapsUrl: bad }, gallery: [{ url: bad }, { url: "//evil.example/x.jpg" }], bride: { ...sample.bride, photo: bad }, closing: { en: "<img src=x onerror=alert(1)>" } });
    expect(html).not.toContain("javascript:");
    expect(html).not.toContain("evil.example");
    expect(html).not.toContain("<img src=x");
  });

  it("parts two sections on the same ground with a divider", () => {
    const cfg = config({ sections: (["hero", "venue", "travel", "family", "footer"] as const).map((key) => ({ key, variant: "mor" as VariantKey, enabled: true })) });
    expect(render("venue", props(sample, "en", cfg))).toContain("mor-divider");
    expect(render("travel", props(sample, "en", cfg))).not.toContain("mor-divider");
  });

  it("brings music and share once", () => {
    expect(site({ ...sample, music: { url: "https://media.example.com/song.mp3" } }).match(/<audio/g)).toHaveLength(1);
  });

  it("keeps the words of the first screen readable on any page colour", () => {
    // the first screen is always ivory, so its words keep their own dark inks
    expect(readFileSync("src/templates/sections/mor/mor.css", "utf8")).toMatch(/\.mor-stage \{[^}]*--w-text: #0d2b33;/);
  });
});

describe("Mor: the ceremonies", () => {
  it.each(locales)("lists every ceremony with its words in %s", (locale) => {
    const html = render("rituals", props(sample, locale));
    expect(html.match(/class="mor-node"/g)).toHaveLength(sample.rituals!.length);
    expect(text(html)).toContain(sample.rituals![0].title[locale]!);
    expect(text(html)).toContain(sample.rituals!.at(-1)!.text[locale]!);
  });

  it("keeps the rest closed after eight", () => {
    const many = { ...sample, rituals: [...sample.rituals!, ...sample.rituals!.slice(0, 3)] };
    expect(render("rituals", props(many))).toContain("<details");
  });
});

describe("Mor: the tail", () => {
  it("spreads three rings of one feather, evenly to both sides", () => {
    const angles = [...render("hero").matchAll(/--a:(-?[\d.]+)deg/g)].map((m) => Number(m[1]));
    expect(angles).toHaveLength(TAIL.reduce((n, [count]) => n + count, 0));
    expect(angles.reduce((n, a) => n + a, 0)).toBeCloseTo(0, 0);
  });

  it("draws the list cover with the same rings as the page", () => {
    expect(readFileSync("scripts/render/mor/pieces.mjs", "utf8")).toContain(`export const TAIL = ${JSON.stringify(TAIL).replaceAll(",", ", ")};`);
  });
});

describe("Mor: names", () => {
  it("measures the widest line and cuts long names", () => {
    expect(fitNames("Diya", "Manan")).toMatchObject({ a: ["Diya"], b: ["Manan"], vars: { "--rows": "2" } });
    const long = fitNames("Aishwaryalakshmi Venkataraman", "Raj");
    expect(long.a).toEqual(["Aishwaryalakshmi", "Venkataraman"]);
    expect(long.vars["--rows"]).toBe("3");
    expect(fitNames("Diya", "Manan", { ...morTheme.typography, script: "cinzel" }).vars["--fit"]).not.toBe(fitNames("Diya", "Manan", morTheme.typography).vars["--fit"]);
  });
});

describe("Mor: opening and words", () => {
  const intro = (over: Record<string, unknown> = {}) => renderToStaticMarkup(createElement(MorIntro, { opening: false, reduce: false, groom: "Devarsh", bride: "Urvi", date: "", isoDate: "2029-05-11", brideFirst: true, locale: "en", label: {}, onOpen: () => {}, ...over } as unknown as Parameters<typeof MorIntro>[0]));

  it("shows names and one button, then Skip while it runs", () => {
    expect(text(intro())).toContain("Urvi & Devarsh");
    expect(intro().match(/<button/g)).toHaveLength(1);
    expect(intro({ opening: true })).toContain('data-run=""');
    expect(text(intro({ opening: true }))).toContain("Skip");
    expect(intro({ opening: true, reduce: true })).not.toContain("data-run");
    expect(text(intro({ isoDate: undefined }))).not.toMatch(holes);
  });

  it("is complete in three languages", () => {
    for (const l of ["gu", "hi"] as const) expect(Object.keys(morCopy(l))).toEqual(Object.keys(morCopy("en")));
  });
});

describe("Mor: files", () => {
  const css = readFileSync("src/templates/sections/mor/mor.css", "utf8").replace(/\/\*[\s\S]*?\*\//g, "");

  it("has every picture the code and the stylesheet ask for", () => {
    const inCode = Object.entries(art).flatMap(([name, { w }]) => (["avif", "webp"] as const).flatMap((ext) => (w.length > 1 ? w.map((n) => `${name}-${n}.${ext}`) : [`${name}.${ext}`])));
    const inCss = [...css.matchAll(/url\("(\/[^"]+)"\)/g)].map((m) => m[1].replace(`${MOR_ART}/`, ""));
    const inMock = [...renderToStaticMarkup(createElement(MorMock)).matchAll(/\/templates\/mor\/([\w.-]+)/g)].map((m) => m[1]);
    const used = new Set([...inCode, ...inCss, ...inMock]);
    for (const f of used) expect(existsSync(`public${MOR_ART}/${f}`), f).toBe(true);
    expect(readdirSync(`public${MOR_ART}`).filter((f) => !used.has(f))).toEqual([]);
  });

  it("styles nothing outside itself", () => {
    const heads = [...css.matchAll(/(?:^|[{}])\s*([^{}@;]+?)\s*\{/gm)].map((m) => m[1].trim()).filter((h) => !/^(from|to|\d+%)/.test(h));
    expect(heads.length).toBeGreaterThan(100);
    expect(heads.filter((h) => !/\.mor\b|\.mor-|data-template="?mor/.test(h))).toEqual([]);
  });
});
