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
import { sampleGaja as sample, sampleForTheme, sampleWedding } from "@/templates/sample";
import { GAJA_ART, art } from "@/templates/sections/gaja/art";
import { fitNames } from "@/templates/sections/gaja/fit";
import { GajaIntro } from "@/templates/sections/gaja/intro";
import { GajaMock } from "@/templates/sections/gaja/mock";
import { gajaSections } from "@/templates/sections/gaja/registry";
import { gajaCopy } from "@/templates/sections/gaja/strings";
import { gajaTheme } from "@/templates/sections/gaja/theme";
import type { SectionProps } from "@/templates/sections/shared";

const locales = ["en", "gu", "hi"] as const;
const lookup = (k: keyof typeof builtInThemes) => builtInThemes[k];
const config = (over: Overrides = {}) => resolveConfig("gaja", over, lookup);
const props = (data: WeddingData = sample, locale: SiteLocale = "en", cfg = config()): SectionProps => ({ variant: "shwet", data, locale, t: siteStrings(locale), config: cfg, mode: "preview" });
const render = (key: SectionKey, p: SectionProps = props()) => renderToStaticMarkup(createElement(gajaSections[key]!, p));
const site = (data: WeddingData, locale: SiteLocale = "en", cfg = config()) => renderToStaticMarkup(createElement(WeddingSite, { config: cfg, data, locale, mode: "preview" }));
const text = (html: string) => html.replace(/<(style|script)[\s\S]*?<\/\1>/g, " ").replace(/<[^>]+>/g, " ").replace(/&amp;/g, "&").replace(/&#x27;/g, "'").replace(/\s+/g, " ");
const holes = /undefined|\bnull\b|NaN|Invalid Date|\[object|\{\w+\}/;

/** A project with nothing but two names. */
const bare: WeddingData = { ...sampleWedding, bride: { name: { en: "Diya" } }, groom: { name: { en: "Manan" } }, date: null, city: {}, heroImage: null, welcome: {}, story: {}, invitation: {}, blessing: null, events: [], venue: null, gallery: [], families: [], contacts: [], music: null, rsvp: { enabled: false, deadline: null }, hashtag: null, storyMilestones: [], rituals: [], travel: [], closing: {}, blessedBy: undefined, grandparents: undefined, storyPhoto: null };

describe("Gaja: registration", () => {
  it("is a valid design with its own opening and all sixteen sections", () => {
    expect(templateConfigSchema.safeParse(gajaTheme).success).toBe(true);
    expect(config()).toMatchObject({ base: "gaja", motion: { intro: "elephantgarland" } });
    expect(Object.keys(gajaSections).sort()).toEqual([...sectionKeys].sort());
    expect(themeMeta.gaja.name).toBe("Gaja");
    expect(sampleForTheme("gaja")).toBe(sample);
  });

  it("is in the public list once", () => {
    expect(designKeys.filter((key) => key === "gaja")).toHaveLength(1);
  });
});

describe("Gaja: sections", () => {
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
    expect(text(html)).toContain("Nandini & Rudra");
    expect(text(html)).toContain("11 February 2029");
    expect(text(html)).toContain("Rajmahal Lawns, Vadodara");
    expect(text(render("hero", props(sample, "gu")))).toContain("નંદિની અને રુદ્ર");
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
    const cfg = config({ sections: (["hero", "venue", "travel", "gallery", "footer"] as const).map((key) => ({ key, variant: "gaja" as VariantKey, enabled: true })) });
    expect(render("venue", props(sample, "en", cfg))).toContain("gja-divider");
    expect(render("travel", props(sample, "en", cfg))).not.toContain("gja-divider");
  });

  it("brings music and share once", () => {
    expect(site({ ...sample, music: { url: "https://media.example.com/song.mp3" } }).match(/<audio/g)).toHaveLength(1);
  });

  it("keeps the words of the first screen readable on any page colour", () => {
    // the first screen is always ivory-coloured, so its words keep their own dark inks
    expect(readFileSync("src/templates/sections/gaja/gaja.css", "utf8")).toMatch(/\.gja-stage \{[^}]*--w-text: #3b0d14;/);
  });
});

describe("Gaja: the procession", () => {
  it.each(locales)("has one banner for each celebration and both buttons in %s", (locale) => {
    const html = render("timeline", props(sample, locale));
    expect(html.match(/class="gja-station"/g)).toHaveLength(sample.events.length);
    expect(html.match(/class="gja-turn"/g)).toHaveLength(2);
    expect(html).toMatch(/class="gja-track" role="region" aria-label="[^"]+" tabindex="0"/);
    expect(text(html)).toContain(sample.events[0].name[locale]!);
    expect(html).toContain(`aria-label="${gajaCopy(locale).next}"`);
  });

  it("scrolls inside its own box", () => {
    expect(readFileSync("src/templates/sections/gaja/gaja.css", "utf8")).toMatch(/\.gja-track \{[^}]*overflow-x: auto;/);
  });
});

describe("Gaja: the rituals", () => {
  it.each(locales)("writes every ritual on the scroll in %s", (locale) => {
    const html = render("rituals", props(sample, locale));
    expect(html.match(/class="gja-rite"/g)).toHaveLength(sample.rituals!.length);
    expect(text(html)).toContain(sample.rituals![0].title[locale]!);
    expect(text(html)).toContain(sample.rituals!.at(-1)!.text[locale]!);
  });

  it("keeps the rest closed after eight", () => {
    const many = { ...sample, rituals: [...sample.rituals!, ...sample.rituals!.slice(0, 3)] };
    expect(render("rituals", props(many))).toContain("<details");
  });
});

describe("Gaja: the elephants", () => {
  it("has two on the first screen and on the opening, with both garlands", () => {
    for (const html of [render("hero"), renderToStaticMarkup(createElement(GajaIntro, { opening: false, reduce: false, groom: "Rudra", bride: "Nandini", date: "", isoDate: "2029-02-11", locale: "en", label: {}, onOpen: () => {} } as unknown as Parameters<typeof GajaIntro>[0]))]) {
      expect(html.match(/class="gja-trunk"/g)).toHaveLength(2);
      expect(html).toContain("gja-garland-left");
      expect(html).toContain("gja-garland-right");
    }
  });

  it("renders the same whatever the reduced-motion setting is, before the tap", () => {
    const at = (reduce: boolean) => renderToStaticMarkup(createElement(GajaIntro, { opening: false, reduce, groom: "Rudra", bride: "Nandini", date: "", locale: "en", label: {}, onOpen: () => {} } as unknown as Parameters<typeof GajaIntro>[0]));
    expect(at(true)).toBe(at(false));
  });
});

describe("Gaja: names", () => {
  it("measures the widest line and cuts long names", () => {
    expect(fitNames("Diya", "Manan")).toMatchObject({ a: ["Diya"], b: ["Manan"], vars: { "--rows": "2" } });
    const long = fitNames("Aishwaryalakshmi Venkataraman", "Raj");
    expect(long.a).toEqual(["Aishwaryalakshmi", "Venkataraman"]);
    expect(long.vars["--rows"]).toBe("3");
    expect(fitNames("Diya", "Manan", { ...gajaTheme.typography, script: "cinzel" }).vars["--fit"]).not.toBe(fitNames("Diya", "Manan", gajaTheme.typography).vars["--fit"]);
  });
});

describe("Gaja: opening and words", () => {
  const intro = (over: Record<string, unknown> = {}) => renderToStaticMarkup(createElement(GajaIntro, { opening: false, reduce: false, groom: "Rudra", bride: "Nandini", date: "", isoDate: "2029-02-11", brideFirst: true, locale: "en", label: {}, onOpen: () => {}, ...over } as unknown as Parameters<typeof GajaIntro>[0]));

  it("shows names and one button, then Skip while it runs", () => {
    expect(text(intro())).toContain("Nandini & Rudra");
    expect(intro().match(/<button/g)).toHaveLength(1);
    expect(intro({ opening: true })).toContain('data-run=""');
    expect(text(intro({ opening: true }))).toContain("Skip");
    expect(intro({ opening: true, reduce: true })).not.toContain("data-run");
    expect(text(intro({ isoDate: undefined }))).not.toMatch(holes);
  });

  it("is complete in three languages", () => {
    for (const l of ["gu", "hi"] as const) expect(Object.keys(gajaCopy(l))).toEqual(Object.keys(gajaCopy("en")));
  });
});

describe("Gaja: files", () => {
  const css = readFileSync("src/templates/sections/gaja/gaja.css", "utf8").replace(/\/\*[\s\S]*?\*\//g, "");

  it("has every picture the code and the stylesheet ask for", () => {
    const inCode = Object.entries(art).flatMap(([name, { w }]) => (["avif", "webp"] as const).flatMap((ext) => (w.length > 1 ? w.map((n) => `${name}-${n}.${ext}`) : [`${name}.${ext}`])));
    const inCss = [...css.matchAll(/url\("(\/[^"]+)"\)/g)].map((m) => m[1].replace(`${GAJA_ART}/`, ""));
    const inMock = [...renderToStaticMarkup(createElement(GajaMock)).matchAll(/\/templates\/gaja\/([\w.-]+)/g)].map((m) => m[1]);
    const used = new Set([...inCode, ...inCss, ...inMock]);
    for (const f of used) expect(existsSync(`public${GAJA_ART}/${f}`), f).toBe(true);
    expect(readdirSync(`public${GAJA_ART}`).filter((f) => !used.has(f))).toEqual([]);
  });

  it("styles nothing outside itself", () => {
    const heads = [...css.matchAll(/(?:^|[{}])\s*([^{}@;]+?)\s*\{/gm)].map((m) => m[1].trim()).filter((h) => !/^(from|to|\d+%)/.test(h));
    expect(heads.length).toBeGreaterThan(100);
    expect(heads.filter((h) => !/\.gja\b|\.gja-|data-template="?gaja/.test(h))).toEqual([]);
  });
});
