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
import { sampleMehndi as sample, sampleForTheme, sampleWedding } from "@/templates/sample";
import { MEHNDI_ART, art } from "@/templates/sections/mehndi/art";
import { fitNames } from "@/templates/sections/mehndi/fit";
import { bloom, corner, hands, mandala, vine } from "@/templates/sections/mehndi/henna";
import { MehndiIntro } from "@/templates/sections/mehndi/intro";
import { MehndiMock } from "@/templates/sections/mehndi/mock";
import { mehndiSections } from "@/templates/sections/mehndi/registry";
import { mehndiCopy } from "@/templates/sections/mehndi/strings";
import { mehndiTheme } from "@/templates/sections/mehndi/theme";
import type { SectionProps } from "@/templates/sections/shared";

const locales = ["en", "gu", "hi"] as const;
const lookup = (k: keyof typeof builtInThemes) => builtInThemes[k];
const config = (over: Overrides = {}) => resolveConfig("mehndi", over, lookup);
const props = (data: WeddingData = sample, locale: SiteLocale = "en", cfg = config()): SectionProps => ({ variant: "shwet", data, locale, t: siteStrings(locale), config: cfg, mode: "preview" });
const render = (key: SectionKey, p: SectionProps = props()) => renderToStaticMarkup(createElement(mehndiSections[key]!, p));
const site = (data: WeddingData, locale: SiteLocale = "en", cfg = config()) => renderToStaticMarkup(createElement(WeddingSite, { config: cfg, data, locale, mode: "preview" }));
const text = (html: string) => html.replace(/<(style|script)[\s\S]*?<\/\1>/g, " ").replace(/<[^>]+>/g, " ").replace(/&amp;/g, "&").replace(/&#x27;/g, "'").replace(/\s+/g, " ");
const holes = /undefined|\bnull\b|NaN|Invalid Date|\[object|\{\w+\}/;

/** A project with nothing but two names. */
const bare: WeddingData = { ...sampleWedding, bride: { name: { en: "Diya" } }, groom: { name: { en: "Manan" } }, date: null, city: {}, heroImage: null, welcome: {}, story: {}, invitation: {}, blessing: null, events: [], venue: null, gallery: [], families: [], contacts: [], music: null, rsvp: { enabled: false, deadline: null }, hashtag: null, storyMilestones: [], rituals: [], travel: [], closing: {}, blessedBy: undefined, grandparents: undefined, storyPhoto: null };

describe("Mehndi: registration", () => {
  it("is a valid design with its own opening and all sixteen sections", () => {
    expect(templateConfigSchema.safeParse(mehndiTheme).success).toBe(true);
    expect(config()).toMatchObject({ base: "mehndi", motion: { intro: "hennadraw" } });
    expect(Object.keys(mehndiSections).sort()).toEqual([...sectionKeys].sort());
    expect(themeMeta.mehndi.name).toBe("Mehndi");
    expect(sampleForTheme("mehndi")).toBe(sample);
  });

  it("is in the public list once", () => {
    expect(designKeys.filter((k) => k === "mehndi")).toHaveLength(1);
  });
});

describe("Mehndi: sections", () => {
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
    expect(text(html)).toContain("Tanvi & Neel");
    expect(text(html)).toContain("14 February 2029");
    expect(text(html)).toContain("Lotus Party Plot, Jamnagar");
    expect(text(render("hero", props(sample, "gu")))).toContain("તન્વી અને નીલ");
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
    const cfg = config({ sections: (["hero", "venue", "travel", "family", "footer"] as const).map((key) => ({ key, variant: "mehndi" as VariantKey, enabled: true })) });
    expect(render("venue", props(sample, "en", cfg))).toContain("mhd-divider");
    expect(render("travel", props(sample, "en", cfg))).not.toContain("mhd-divider");
  });

  it("brings music and share once", () => {
    expect(site({ ...sample, music: { url: "https://media.example.com/song.mp3" } }).match(/<audio/g)).toHaveLength(1);
  });

  it("keeps the words of the first screen readable on any page colour", () => {
    // the first screen is always cream, so its words keep their own dark inks
    expect(readFileSync("src/templates/sections/mehndi/mehndi.css", "utf8")).toMatch(/\.mhd-stage \{[^}]*--w-text: #331a10;/);
  });
});

describe("Mehndi: the ceremonies", () => {
  it.each(locales)("lists every ceremony with its words in %s", (locale) => {
    const html = render("rituals", props(sample, locale));
    expect(html.match(/class="mhd-node"/g)).toHaveLength(sample.rituals!.length);
    expect(text(html)).toContain(sample.rituals![0].title[locale]!);
    expect(text(html)).toContain(sample.rituals!.at(-1)!.text[locale]!);
  });

  it("keeps the rest closed after eight", () => {
    const many = { ...sample, rituals: [...sample.rituals!, ...sample.rituals!.slice(0, 3)] };
    expect(render("rituals", props(many))).toContain("<details");
  });
});

describe("Mehndi: the henna", () => {
  it("hides the partner's initial in each palm, whole letters in Gujarati", () => {
    expect([...render("hero").matchAll(/class="mhd-initial"[^>]*>([^<]*)</g)].map((m) => m[1])).toEqual(["N", "T"]);
    expect([...render("hero", props(sample, "gu")).matchAll(/class="mhd-initial"[^>]*>([^<]*)</g)].map((m) => m[1])).toEqual(["ની", "ત"]);
  });

  it("escapes a name that starts like markup", () => {
    expect(render("hero", props({ ...sample, groom: { ...sample.groom, name: { en: "<b>" } } }))).not.toContain("<b>");
  });

  it("draws the same lines every time", () => {
    expect(mandala()).toBe(mandala());
    for (const art of [mandala(), corner(), hands("A", "B"), vine(), bloom()]) expect(art).not.toMatch(holes);
  });
});

describe("Mehndi: names", () => {
  it("measures the widest line and cuts long names", () => {
    expect(fitNames("Diya", "Manan")).toMatchObject({ a: ["Diya"], b: ["Manan"], vars: { "--rows": "2" } });
    const long = fitNames("Aishwaryalakshmi Venkataraman", "Raj");
    expect(long.a).toEqual(["Aishwaryalakshmi", "Venkataraman"]);
    expect(long.vars["--rows"]).toBe("3");
    expect(fitNames("Diya", "Manan", { ...mehndiTheme.typography, script: "cinzel" }).vars["--fit"]).not.toBe(fitNames("Diya", "Manan", mehndiTheme.typography).vars["--fit"]);
  });
});

describe("Mehndi: opening and words", () => {
  const intro = (over: Record<string, unknown> = {}) => renderToStaticMarkup(createElement(MehndiIntro, { opening: false, reduce: false, groom: "Neel", bride: "Tanvi", date: "", isoDate: "2029-02-14", brideFirst: true, locale: "en", label: {}, onOpen: () => {}, ...over } as unknown as Parameters<typeof MehndiIntro>[0]));

  it("shows names and one button, then Skip while it runs", () => {
    expect(text(intro())).toContain("Tanvi & Neel");
    expect(intro().match(/<button/g)).toHaveLength(1);
    expect(intro({ opening: true })).toContain('data-run=""');
    expect(text(intro({ opening: true }))).toContain("Skip");
    expect(intro({ opening: true, reduce: true })).not.toContain("data-run");
    expect(text(intro({ isoDate: undefined }))).not.toMatch(holes);
  });

  it("is complete in three languages", () => {
    for (const l of ["gu", "hi"] as const) expect(Object.keys(mehndiCopy(l))).toEqual(Object.keys(mehndiCopy("en")));
  });
});

describe("Mehndi: files", () => {
  const css = readFileSync("src/templates/sections/mehndi/mehndi.css", "utf8").replace(/\/\*[\s\S]*?\*\//g, "");

  it("has every picture the code and the stylesheet ask for", () => {
    const inCode = Object.entries(art).flatMap(([name, { w }]) => (["avif", "webp"] as const).flatMap((ext) => (w.length > 1 ? w.map((n) => `${name}-${n}.${ext}`) : [`${name}.${ext}`])));
    const inCss = [...css.matchAll(/url\("(\/[^"]+)"\)/g)].map((m) => m[1].replace(`${MEHNDI_ART}/`, ""));
    const inMock = [...renderToStaticMarkup(createElement(MehndiMock)).matchAll(/\/templates\/mehndi\/([\w.-]+)/g)].map((m) => m[1]);
    const used = new Set([...inCode, ...inCss, ...inMock]);
    for (const f of used) expect(existsSync(`public${MEHNDI_ART}/${f}`), f).toBe(true);
    expect(readdirSync(`public${MEHNDI_ART}`).filter((f) => !used.has(f))).toEqual([]);
  });

  it("styles nothing outside itself", () => {
    const heads = [...css.matchAll(/(?:^|[{}])\s*([^{}@;]+?)\s*\{/gm)].map((m) => m[1].trim()).filter((h) => !/^(from|to|\d+%)/.test(h));
    expect(heads.length).toBeGreaterThan(100);
    expect(heads.filter((h) => !/\.mhd\b|\.mhd-|data-template="?mehndi/.test(h))).toEqual([]);
  });
});
