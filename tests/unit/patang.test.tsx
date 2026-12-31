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
import { samplePatang as sample, sampleForTheme, sampleWedding } from "@/templates/sample";
import { PATANG_ART, art } from "@/templates/sections/patang/art";
import { fitNames } from "@/templates/sections/patang/fit";
import { PatangIntro } from "@/templates/sections/patang/intro";
import { PatangMock } from "@/templates/sections/patang/mock";
import { patangSections } from "@/templates/sections/patang/registry";
import { patangCopy } from "@/templates/sections/patang/strings";
import { patangTheme } from "@/templates/sections/patang/theme";
import type { SectionProps } from "@/templates/sections/shared";

const locales = ["en", "gu", "hi"] as const;
const lookup = (k: keyof typeof builtInThemes) => builtInThemes[k];
const config = (over: Overrides = {}) => resolveConfig("patang", over, lookup);
const props = (data: WeddingData = sample, locale: SiteLocale = "en", cfg = config()): SectionProps => ({ variant: "shwet", data, locale, t: siteStrings(locale), config: cfg, mode: "preview" });
const render = (key: SectionKey, p: SectionProps = props()) => renderToStaticMarkup(createElement(patangSections[key]!, p));
const site = (data: WeddingData, locale: SiteLocale = "en", cfg = config()) => renderToStaticMarkup(createElement(WeddingSite, { config: cfg, data, locale, mode: "preview" }));
const text = (html: string) => html.replace(/<(style|script)[\s\S]*?<\/\1>/g, " ").replace(/<[^>]+>/g, " ").replace(/&amp;/g, "&").replace(/&#x27;/g, "'").replace(/\s+/g, " ");
const holes = /undefined|\bnull\b|NaN|Invalid Date|\[object|\{\w+\}/;

/** A project with nothing but two names. */
const bare: WeddingData = { ...sampleWedding, bride: { name: { en: "Diya" } }, groom: { name: { en: "Manan" } }, date: null, city: {}, heroImage: null, welcome: {}, story: {}, invitation: {}, blessing: null, events: [], venue: null, gallery: [], families: [], contacts: [], music: null, rsvp: { enabled: false, deadline: null }, hashtag: null, storyMilestones: [], rituals: [], travel: [], closing: {}, blessedBy: undefined, grandparents: undefined, storyPhoto: null };

describe("Patang: registration", () => {
  it("is a valid design with its own opening and all sixteen sections", () => {
    expect(templateConfigSchema.safeParse(patangTheme).success).toBe(true);
    expect(config()).toMatchObject({ base: "patang", motion: { intro: "kitelift" } });
    expect(Object.keys(patangSections).sort()).toEqual([...sectionKeys].sort());
    expect(themeMeta.patang.name).toBe("Patang");
    expect(sampleForTheme("patang")).toBe(sample);
  });

  it("is in the public list once", () => {
    expect(designKeys.filter((key) => key === "patang")).toHaveLength(1);
  });
});

describe("Patang: sections", () => {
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
    expect(text(html)).toContain("Krisha & Meet");
    expect(text(html)).toContain("21 January 2029");
    expect(text(html)).toContain("Sabarmati Party Plot, Ahmedabad");
    expect(text(render("hero", props(sample, "gu")))).toContain("ક્રિશા અને મીત");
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

  it("ties one kite to the string for every celebration", () => {
    const html = render("timeline");
    expect(html.match(/class="ptg-tie"/g)).toHaveLength(sample.events.length);
    expect(html.match(/class="ptg-stamp"/g)).toHaveLength(sample.events.length);
    expect(text(render("timeline", props({ ...sample, events: [{ ...sample.events[0], startsAt: null }] })))).not.toMatch(holes);
  });

  it("parts two sections on the same ground with a divider", () => {
    const cfg = config({ sections: (["hero", "venue", "gallery", "travel", "footer"] as const).map((key) => ({ key, variant: "patang" as VariantKey, enabled: true })) });
    expect(render("venue", props(sample, "en", cfg))).toContain("ptg-divider");
    expect(render("gallery", props(sample, "en", cfg))).not.toContain("ptg-divider");
  });

  it("brings music and share once", () => {
    expect(site({ ...sample, music: { url: "https://media.example.com/song.mp3" } }).match(/<audio/g)).toHaveLength(1);
  });

  it("keeps the words of the first screen readable on any page colour", () => {
    // the first screen is always a morning sky, so its words keep their own dark inks
    expect(readFileSync("src/templates/sections/patang/patang.css", "utf8")).toMatch(/\.ptg-stage \{[^}]*--w-text: #14304f;/);
  });
});

describe("Patang: the ceremonies", () => {
  it.each(locales)("lists every ceremony with its words in %s", (locale) => {
    const html = render("rituals", props(sample, locale));
    expect(html.match(/class="ptg-knot"/g)).toHaveLength(sample.rituals!.length);
    expect(text(html)).toContain(sample.rituals![0].title[locale]!);
    expect(text(html)).toContain(sample.rituals!.at(-1)!.text[locale]!);
  });

  it("keeps the rest closed after eight", () => {
    const many = { ...sample, rituals: [...sample.rituals!, ...sample.rituals!.slice(0, 3)] };
    expect(render("rituals", props(many))).toContain("<details");
  });
});

describe("Patang: the sky", () => {
  it("carries the names with two kites over the rooftops, on the first screen and in the opening", () => {
    for (const html of [render("hero"), renderToStaticMarkup(createElement(PatangIntro, { opening: false, reduce: false, groom: "Meet", bride: "Krisha", date: "", isoDate: "2029-01-21", brideFirst: true, locale: "en", label: {}, onOpen: () => {} } as unknown as Parameters<typeof PatangIntro>[0]))]) {
      expect(html.match(/class="ptg-lead /g)).toHaveLength(2);
      expect(html).toContain("ptg-roofs");
    }
  });

  it("keeps the opening still for guests who ask for less motion", () => {
    const styles = readFileSync("src/templates/sections/patang/patang.css", "utf8");
    expect(styles).toMatch(/@media \(prefers-reduced-motion: no-preference\) \{\s*\.ptg-veil\[data-run\]/);
  });
});

describe("Patang: names", () => {
  it("measures the widest line and cuts long names", () => {
    expect(fitNames("Diya", "Manan")).toMatchObject({ a: ["Diya"], b: ["Manan"], vars: { "--rows": "2" } });
    const long = fitNames("Aishwaryalakshmi Venkataraman", "Raj");
    expect(long.a).toEqual(["Aishwaryalakshmi", "Venkataraman"]);
    expect(long.vars["--rows"]).toBe("3");
    expect(fitNames("Diya", "Manan", { ...patangTheme.typography, script: "cinzel" }).vars["--fit"]).not.toBe(fitNames("Diya", "Manan", patangTheme.typography).vars["--fit"]);
  });
});

describe("Patang: opening and words", () => {
  const intro = (over: Record<string, unknown> = {}) => renderToStaticMarkup(createElement(PatangIntro, { opening: false, reduce: false, groom: "Meet", bride: "Krisha", date: "", isoDate: "2029-01-21", brideFirst: true, locale: "en", label: {}, onOpen: () => {}, ...over } as unknown as Parameters<typeof PatangIntro>[0]));

  it("shows names and one button, then Skip while it runs", () => {
    expect(text(intro())).toContain("Krisha & Meet");
    expect(intro().match(/<button/g)).toHaveLength(1);
    expect(intro({ opening: true })).toContain('data-run=""');
    expect(text(intro({ opening: true }))).toContain("Skip");
    // the markup never depends on the motion setting; the stylesheet keeps it still
    expect(intro({ opening: true, reduce: true })).toBe(intro({ opening: true }));
    expect(text(intro({ isoDate: undefined }))).not.toMatch(holes);
  });

  it("is complete in three languages", () => {
    for (const l of ["gu", "hi"] as const) expect(Object.keys(patangCopy(l))).toEqual(Object.keys(patangCopy("en")));
  });
});

describe("Patang: files", () => {
  const css = readFileSync("src/templates/sections/patang/patang.css", "utf8").replace(/\/\*[\s\S]*?\*\//g, "");

  it("has every picture the code and the stylesheet ask for", () => {
    const inCode = Object.entries(art).flatMap(([name, { w }]) => (["avif", "webp"] as const).flatMap((ext) => (w.length > 1 ? w.map((n) => `${name}-${n}.${ext}`) : [`${name}.${ext}`])));
    const inCss = [...css.matchAll(/url\("(\/[^"]+)"\)/g)].map((m) => m[1].replace(`${PATANG_ART}/`, ""));
    const inMock = [...renderToStaticMarkup(createElement(PatangMock)).matchAll(/\/templates\/patang\/([\w.-]+)/g)].map((m) => m[1]);
    const used = new Set([...inCode, ...inCss, ...inMock]);
    for (const f of used) expect(existsSync(`public${PATANG_ART}/${f}`), f).toBe(true);
    expect(readdirSync(`public${PATANG_ART}`).filter((f) => !used.has(f))).toEqual([]);
  });

  it("styles nothing outside itself", () => {
    const heads = [...css.matchAll(/(?:^|[{}])\s*([^{}@;]+?)\s*\{/gm)].map((m) => m[1].trim()).filter((h) => !/^(from|to|\d+%)/.test(h));
    expect(heads.length).toBeGreaterThan(100);
    expect(heads.filter((h) => !/\.ptg\b|\.ptg-|data-template="?patang/.test(h))).toEqual([]);
  });
});
