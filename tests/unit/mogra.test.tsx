import { existsSync, readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { designKeys } from "@/components/marketing/invitation-mock";
import { WeddingSite } from "@/templates/engine/render";
import { resolveConfig } from "@/templates/engine/resolve";
import { siteStrings } from "@/templates/engine/strings";
import { sectionKeys, templateConfigSchema, type KnownThemeKey, type Overrides, type SectionKey, type SiteLocale, type VariantKey, type WeddingData } from "@/templates/engine/types";
import { builtInThemes, themeMeta } from "@/templates/themes";
import { sampleMogra as sample, sampleForTheme, sampleWedding } from "@/templates/sample";
import { MOGRA_ART, art } from "@/templates/sections/mogra/art";
import { em, fitNames } from "@/templates/sections/mogra/fit";
import { glyphOf, litPath } from "@/templates/sections/mogra/glyphs";
import { MograIntro } from "@/templates/sections/mogra/intro";
import { MograMock } from "@/templates/sections/mogra/mock";
import { mograSections } from "@/templates/sections/mogra/registry";
import { mograCopy } from "@/templates/sections/mogra/strings";
import { mograTheme } from "@/templates/sections/mogra/theme";
import type { SectionProps } from "@/templates/sections/shared";

const KEY = "mogra" as KnownThemeKey;
const locales = ["en", "gu", "hi"] as const;
const lookup = (k: KnownThemeKey) => builtInThemes[k];
const config = (over: Overrides = {}) => resolveConfig(KEY, over, lookup);
const props = (data: WeddingData = sample, locale: SiteLocale = "en", cfg = config()): SectionProps => ({ variant: "shwet", data, locale, t: siteStrings(locale), config: cfg, mode: "preview" });
const render = (key: SectionKey, p: SectionProps = props()) => renderToStaticMarkup(createElement(mograSections[key]!, p));
const site = (data: WeddingData, locale: SiteLocale = "en", cfg = config()) => renderToStaticMarkup(createElement(WeddingSite, { config: cfg, data, locale, mode: "preview" }));
const text = (html: string) => html.replace(/<(style|script)[\s\S]*?<\/\1>/g, " ").replace(/<[^>]+>/g, " ").replace(/&amp;/g, "&").replace(/&#x27;/g, "'").replace(/\s+/g, " ");
const holes = /undefined|\bnull\b|NaN|Invalid Date|\[object|\{\w+\}/;

/** A project with nothing but two names. */
const bare: WeddingData = { ...sampleWedding, bride: { name: { en: "Diya" } }, groom: { name: { en: "Manan" } }, date: null, city: {}, heroImage: null, welcome: {}, story: {}, invitation: {}, blessing: null, events: [], venue: null, gallery: [], families: [], contacts: [], music: null, rsvp: { enabled: false, deadline: null }, hashtag: null, storyMilestones: [], rituals: [], travel: [], closing: {}, blessedBy: undefined, grandparents: undefined, storyPhoto: null };

describe("Mogra: registration", () => {
  it("is a valid design with its own opening and all sixteen sections", () => {
    expect(templateConfigSchema.safeParse(mograTheme).success).toBe(true);
    expect(config()).toMatchObject({ base: "mogra", motion: { intro: "jasmineparting" } });
    expect(Object.keys(mograSections).sort()).toEqual([...sectionKeys].sort());
    expect(themeMeta.mogra.name).toBe("Mogra");
    expect(sampleForTheme(KEY)).toBe(sample);
  });

  it("is in the public list once", () => {
    expect(designKeys.filter((key) => key === "mogra")).toHaveLength(1);
  });
});

describe("Mogra: sections", () => {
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
    expect(text(html)).toContain("Ishita & Dhaval");
    expect(text(html)).toContain("21 January 2029");
    expect(text(html)).toContain("Nilambag Lawns, Bhavnagar");
    expect(text(render("hero", props(sample, "gu")))).toContain("ઈશિતા અને ધવલ");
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

  it("parts two sections on the same ground with a sprig", () => {
    const cfg = config({ sections: (["hero", "venue", "story", "family", "footer"] as const).map((key) => ({ key, variant: "mogra" as VariantKey, enabled: true })) });
    expect(render("venue", props(sample, "en", cfg))).toContain("mgr-divider");
    expect(render("story", props(sample, "en", cfg))).not.toContain("mgr-divider");
  });

  it("brings music and share once", () => {
    expect(site({ ...sample, music: { url: "https://media.example.com/song.mp3" } }).match(/<audio/g)).toHaveLength(1);
  });
});

describe("Mogra: the hanging cards", () => {
  it.each(locales)("hangs every ceremony from two strings in %s", (locale) => {
    const html = render("timeline", props(sample, locale));
    expect(html.match(/class="mgr-hanging"/g)).toHaveLength(sample.events.length);
    expect(html.match(/class="mgr-cords"/g)).toHaveLength(sample.events.length);
    expect(text(html)).toContain(sample.events[0].name[locale]!);
  });

  it("chains the two columns: each card starts where the one above it ends", () => {
    const rows = [...render("timeline").matchAll(/--col:(\d);--row:(\d+) \/ span (\d)/g)].map((m) => ({ col: +m[1], from: +m[2], to: +m[2] + +m[3] }));
    expect(rows.map((r) => r.col)).toEqual([1, 2, 1, 2, 1, 2]);
    for (let i = 2; i < rows.length; i++) expect(rows[i].from).toBe(rows[i - 2].to);
    // both chains start at the rail
    expect([rows[0].from, rows[1].from]).toEqual([1, 1]);
  });

  it("draws an event of the family's own with the picture its name asks for", () => {
    expect(glyphOf({ kind: "custom", name: { en: "Mameru" } } as never)).toBe("kalash");
    expect(glyphOf({ kind: "custom", name: { en: "Something else" } } as never)).toBe("diya");
  });
});

describe("Mogra: the moons of the rituals", () => {
  it.each(locales)("gives every ritual a moon in %s", (locale) => {
    const html = render("rituals", props(sample, locale));
    expect(html.match(/class="mgr-phase"/g)).toHaveLength(sample.rituals!.length);
    expect(html.match(/data-full="true"/g)).toHaveLength(1);
    expect(text(html)).toContain(sample.rituals!.at(-1)!.text[locale]!);
  });

  it("waxes from crescent to full and keeps the rest closed after eight", () => {
    expect(litPath(0.2)).toContain("A12 20 0 0 0");
    expect(litPath(0.8)).toContain("A12 20 0 0 1");
    expect(litPath(1)).not.toMatch(holes);
    const many = { ...sample, rituals: [...sample.rituals!, ...sample.rituals!.slice(0, 3)] };
    expect(render("rituals", props(many))).toContain("<details");
  });
});

describe("Mogra: names", () => {
  it("measures the widest line and cuts long names", () => {
    expect(fitNames("Diya", "Manan")).toMatchObject({ a: ["Diya"], b: ["Manan"], vars: { "--rows": "2" } });
    const long = fitNames("Aishwaryalakshmi Venkataraman", "Raj");
    expect(long.a).toEqual(["Aishwaryalakshmi", "Venkataraman"]);
    expect(long.vars["--rows"]).toBe("3");
    expect(em("ઈશિતા")).toBeGreaterThan(1.5);
  });
});

describe("Mogra: opening and words", () => {
  const intro = (over: Record<string, unknown> = {}) => renderToStaticMarkup(createElement(MograIntro, { opening: false, reduce: false, groom: "Dhaval", bride: "Ishita", date: "", isoDate: "2029-01-21", brideFirst: true, locale: "en", label: {}, onOpen: () => {}, ...over } as unknown as Parameters<typeof MograIntro>[0]));

  it("shows names and one button, then Skip while it runs", () => {
    expect(text(intro())).toContain("Ishita & Dhaval");
    expect(intro().match(/<button/g)).toHaveLength(1);
    expect(intro({ opening: true })).toContain('data-run=""');
    expect(text(intro({ opening: true }))).toContain("Skip");
    expect(intro({ opening: true, reduce: true })).not.toContain("data-run");
    expect(text(intro({ isoDate: undefined }))).not.toMatch(holes);
  });

  it("renders the same on the server whatever the motion setting", () => {
    expect(intro({ reduce: true })).toBe(intro({ reduce: false }));
  });

  it("is complete in three languages", () => {
    for (const l of ["gu", "hi"] as const) expect(Object.keys(mograCopy(l))).toEqual(Object.keys(mograCopy("en")));
  });
});

describe("Mogra: files", () => {
  const css = readFileSync("src/templates/sections/mogra/mogra.css", "utf8").replace(/\/\*[\s\S]*?\*\//g, "");

  it("has every picture the code and the stylesheet ask for", () => {
    const inCode = Object.entries(art).flatMap(([name, { w }]) => (["avif", "webp"] as const).flatMap((ext) => (w.length > 1 ? w.map((n) => `${name}-${n}.${ext}`) : [`${name}.${ext}`])));
    const inCss = [...css.matchAll(/url\("(\/[^"]+)"\)/g)].map((m) => m[1].replace(`${MOGRA_ART}/`, ""));
    const inMock = [...renderToStaticMarkup(createElement(MograMock)).matchAll(/\/templates\/mogra\/([\w.-]+)/g)].map((m) => m[1]);
    const used = new Set([...inCode, ...inCss, ...inMock]);
    for (const f of used) expect(existsSync(`public${MOGRA_ART}/${f}`), f).toBe(true);
    expect(readdirSync(`public${MOGRA_ART}`).filter((f) => !used.has(f))).toEqual([]);
  });

  it("styles nothing outside itself", () => {
    const heads = [...css.matchAll(/(?:^|[{}])\s*([^{}@;]+?)\s*\{/gm)].map((m) => m[1].trim()).filter((h) => !/^(from|to|\d+%)/.test(h));
    expect(heads.length).toBeGreaterThan(100);
    expect(heads.filter((h) => !/\.mgr\b|\.mgr-|data-template="?mogra/.test(h))).toEqual([]);
  });
});
