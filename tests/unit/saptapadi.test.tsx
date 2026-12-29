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
import { sampleSaptapadi as sample, sampleForTheme, sampleWedding } from "@/templates/sample";
import { SAPTAPADI_ART, art } from "@/templates/sections/saptapadi/art";
import { fitNames } from "@/templates/sections/saptapadi/fit";
import { SaptapadiIntro } from "@/templates/sections/saptapadi/intro";
import { SaptapadiMock } from "@/templates/sections/saptapadi/mock";
import { saptapadiSections } from "@/templates/sections/saptapadi/registry";
import { saptapadiCopy } from "@/templates/sections/saptapadi/strings";
import { saptapadiTheme } from "@/templates/sections/saptapadi/theme";
import type { SectionProps } from "@/templates/sections/shared";

const locales = ["en", "gu", "hi"] as const;
const lookup = (k: keyof typeof builtInThemes) => builtInThemes[k];
const config = (over: Overrides = {}) => resolveConfig("saptapadi", over, lookup);
const props = (data: WeddingData = sample, locale: SiteLocale = "en", cfg = config()): SectionProps => ({ variant: "shwet", data, locale, t: siteStrings(locale), config: cfg, mode: "preview" });
const render = (key: SectionKey, p: SectionProps = props()) => renderToStaticMarkup(createElement(saptapadiSections[key]!, p));
const site = (data: WeddingData, locale: SiteLocale = "en", cfg = config()) => renderToStaticMarkup(createElement(WeddingSite, { config: cfg, data, locale, mode: "preview" }));
const text = (html: string) => html.replace(/<(style|script)[\s\S]*?<\/\1>/g, " ").replace(/<[^>]+>/g, " ").replace(/&amp;/g, "&").replace(/&#x27;/g, "'").replace(/\s+/g, " ");
const holes = /undefined|\bnull\b|NaN|Invalid Date|\[object|\{\w+\}/;

/** A project with nothing but two names. */
const bare: WeddingData = { ...sampleWedding, bride: { name: { en: "Diya" } }, groom: { name: { en: "Manan" } }, date: null, city: {}, heroImage: null, welcome: {}, story: {}, invitation: {}, blessing: null, events: [], venue: null, gallery: [], families: [], contacts: [], music: null, rsvp: { enabled: false, deadline: null }, hashtag: null, storyMilestones: [], rituals: [], travel: [], closing: {}, blessedBy: undefined, grandparents: undefined, storyPhoto: null };

describe("Saptapadi: registration", () => {
  it("is a valid design with its own opening and all sixteen sections", () => {
    expect(templateConfigSchema.safeParse(saptapadiTheme).success).toBe(true);
    expect(config()).toMatchObject({ base: "saptapadi", motion: { intro: "sevensteps" } });
    expect(Object.keys(saptapadiSections).sort()).toEqual([...sectionKeys].sort());
    expect(themeMeta.saptapadi.name).toBe("Saptapadi");
    expect(sampleForTheme("saptapadi")).toBe(sample);
  });

  it("stays out of the public list until it is approved", () => {
    expect(designKeys as readonly string[]).not.toContain("saptapadi");
  });
});

describe("Saptapadi: sections", () => {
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
    expect(text(html)).toContain("Aanya & Dev");
    expect(text(html)).toContain("22 April 2028");
    expect(text(html)).toContain("Sayaji Lawns, Vadodara");
    expect(text(render("hero", props(sample, "gu")))).toContain("આન્યા અને દેવ");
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
    const cfg = config({ sections: (["hero", "venue", "travel", "family", "footer"] as const).map((key) => ({ key, variant: "saptapadi" as VariantKey, enabled: true })) });
    expect(render("venue", props(sample, "en", cfg))).toContain("spt-divider");
    expect(render("travel", props(sample, "en", cfg))).not.toContain("spt-divider");
  });

  it("brings music and share once", () => {
    expect(site({ ...sample, music: { url: "https://media.example.com/song.mp3" } }).match(/<audio/g)).toHaveLength(1);
  });

  it("keeps the words on the light panel readable on a dark page colour", () => {
    expect(render("hero")).not.toContain("spt-dusk");
    expect(render("hero", props(sample, "en", config({ palette: { ...saptapadiTheme.palette, bg: "#1c1016" } })))).toContain("spt-dusk");
  });
});

describe("Saptapadi: the seven steps", () => {
  it.each(locales)("walks seven steps with their words in %s", (locale) => {
    const html = render("rituals", props(sample, locale));
    expect(html.match(/class="spt-node"/g)).toHaveLength(7);
    expect(text(html)).toContain(saptapadiCopy(locale).steps);
    expect(text(html)).toContain(sample.rituals![6].text[locale]!);
  });

  it("uses the usual heading and keeps the rest closed when there are not seven", () => {
    const many = { ...sample, rituals: [...sample.rituals!, ...sample.rituals!.slice(0, 2)] };
    const html = render("rituals", props(many));
    expect(html).toContain("<details");
    expect(text(html)).not.toContain(saptapadiCopy("en").steps);
  });
});

describe("Saptapadi: names", () => {
  it("measures the widest line and cuts long names", () => {
    expect(fitNames("Diya", "Manan")).toMatchObject({ a: ["Diya"], b: ["Manan"], vars: { "--rows": "2" } });
    const long = fitNames("Aishwaryalakshmi Venkataraman", "Raj");
    expect(long.a).toEqual(["Aishwaryalakshmi", "Venkataraman"]);
    expect(long.vars["--rows"]).toBe("3");
    expect(fitNames("Diya", "Manan", { ...saptapadiTheme.typography, script: "cinzel" }).vars["--fit"]).not.toBe(fitNames("Diya", "Manan", saptapadiTheme.typography).vars["--fit"]);
  });
});

describe("Saptapadi: opening and words", () => {
  const intro = (over: Record<string, unknown> = {}) => renderToStaticMarkup(createElement(SaptapadiIntro, { opening: false, reduce: false, groom: "Dev", bride: "Aanya", date: "", isoDate: "2028-04-22", brideFirst: true, locale: "en", label: {}, onOpen: () => {}, ...over } as unknown as Parameters<typeof SaptapadiIntro>[0]));

  it("shows names and one button, then Skip while it runs", () => {
    expect(text(intro())).toContain("Aanya & Dev");
    expect(intro().match(/<button/g)).toHaveLength(1);
    expect(intro({ opening: true })).toContain('data-run=""');
    expect(text(intro({ opening: true }))).toContain("Skip");
    expect(intro({ opening: true, reduce: true })).not.toContain("data-run");
    expect(text(intro({ isoDate: undefined }))).not.toMatch(holes);
  });

  it("is complete in three languages", () => {
    for (const l of ["gu", "hi"] as const) expect(Object.keys(saptapadiCopy(l))).toEqual(Object.keys(saptapadiCopy("en")));
  });
});

describe("Saptapadi: files", () => {
  const css = readFileSync("src/templates/sections/saptapadi/saptapadi.css", "utf8").replace(/\/\*[\s\S]*?\*\//g, "");

  it("has every picture the code and the stylesheet ask for", () => {
    const inCode = Object.entries(art).flatMap(([name, { w }]) => (["avif", "webp"] as const).flatMap((ext) => (w.length > 1 ? w.map((n) => `${name}-${n}.${ext}`) : [`${name}.${ext}`])));
    const inCss = [...css.matchAll(/url\("(\/[^"]+)"\)/g)].map((m) => m[1].replace(`${SAPTAPADI_ART}/`, ""));
    const inMock = [...renderToStaticMarkup(createElement(SaptapadiMock)).matchAll(/\/templates\/saptapadi\/([\w.-]+)/g)].map((m) => m[1]);
    const used = new Set([...inCode, ...inCss, ...inMock]);
    for (const f of used) expect(existsSync(`public${SAPTAPADI_ART}/${f}`), f).toBe(true);
    expect(readdirSync(`public${SAPTAPADI_ART}`).filter((f) => !used.has(f))).toEqual([]);
  });

  it("styles nothing outside itself", () => {
    const heads = [...css.matchAll(/(?:^|[{}])\s*([^{}@;]+?)\s*\{/gm)].map((m) => m[1].trim()).filter((h) => !/^(from|to|\d+%)/.test(h));
    expect(heads.length).toBeGreaterThan(100);
    expect(heads.filter((h) => !/\.spt\b|\.spt-|data-template="?saptapadi/.test(h))).toEqual([]);
  });
});
