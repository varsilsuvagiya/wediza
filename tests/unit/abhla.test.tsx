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
import { sampleAbhla as sample, sampleForTheme, sampleWedding } from "@/templates/sample";
import { ABHLA_ART, art } from "@/templates/sections/abhla/art";
import { fitNames } from "@/templates/sections/abhla/fit";
import { GLINTS, INNER_MIRRORS, OUTER_MIRRORS } from "@/templates/sections/abhla/glints";
import { AbhlaIntro } from "@/templates/sections/abhla/intro";
import { AbhlaMock } from "@/templates/sections/abhla/mock";
import { abhlaSections } from "@/templates/sections/abhla/registry";
import { abhlaCopy } from "@/templates/sections/abhla/strings";
import { abhlaTheme } from "@/templates/sections/abhla/theme";
import type { SectionProps } from "@/templates/sections/shared";

const locales = ["en", "gu", "hi"] as const;
const lookup = (k: keyof typeof builtInThemes) => builtInThemes[k];
const config = (over: Overrides = {}) => resolveConfig("abhla", over, lookup);
const props = (data: WeddingData = sample, locale: SiteLocale = "en", cfg = config()): SectionProps => ({ variant: "shwet", data, locale, t: siteStrings(locale), config: cfg, mode: "preview" });
const render = (key: SectionKey, p: SectionProps = props()) => renderToStaticMarkup(createElement(abhlaSections[key]!, p));
const site = (data: WeddingData, locale: SiteLocale = "en", cfg = config()) => renderToStaticMarkup(createElement(WeddingSite, { config: cfg, data, locale, mode: "preview" }));
const text = (html: string) => html.replace(/<(style|script)[\s\S]*?<\/\1>/g, " ").replace(/<[^>]+>/g, " ").replace(/&amp;/g, "&").replace(/&#x27;/g, "'").replace(/\s+/g, " ");
const holes = /undefined|\bnull\b|NaN|Invalid Date|\[object|\{\w+\}/;

/** A project with nothing but two names. */
const bare: WeddingData = { ...sampleWedding, bride: { name: { en: "Diya" } }, groom: { name: { en: "Manan" } }, date: null, city: {}, heroImage: null, welcome: {}, story: {}, invitation: {}, blessing: null, events: [], venue: null, gallery: [], families: [], contacts: [], music: null, rsvp: { enabled: false, deadline: null }, hashtag: null, storyMilestones: [], rituals: [], travel: [], closing: {}, blessedBy: undefined, grandparents: undefined, storyPhoto: null };

describe("Abhla: registration", () => {
  it("is a valid design with its own opening and all sixteen sections", () => {
    expect(templateConfigSchema.safeParse(abhlaTheme).success).toBe(true);
    expect(config()).toMatchObject({ base: "abhla", motion: { intro: "mirrorcurtain" } });
    expect(Object.keys(abhlaSections).sort()).toEqual([...sectionKeys].sort());
    expect(themeMeta.abhla.name).toBe("Abhla");
    expect(sampleForTheme("abhla")).toBe(sample);
  });

  it("is in the public list once", () => {
    expect(designKeys.filter((key) => key === "abhla")).toHaveLength(1);
  });
});

describe("Abhla: sections", () => {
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
    expect(text(html)).toContain("Devanshi & Harshil");
    expect(text(html)).toContain("24 November 2029");
    expect(text(html)).toContain("Rann Vatika Lawns, Bhuj");
    expect(text(render("hero", props(sample, "gu")))).toContain("દેવાંશી અને હર્ષિલ");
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
    const cfg = config({ sections: (["hero", "timeline", "travel", "family", "footer"] as const).map((key) => ({ key, variant: "abhla" as VariantKey, enabled: true })) });
    expect(render("timeline", props(sample, "en", cfg))).toContain("abh-divider");
    expect(render("travel", props(sample, "en", cfg))).not.toContain("abh-divider");
  });

  it("brings music and share once", () => {
    expect(site({ ...sample, music: { url: "https://media.example.com/song.mp3" } }).match(/<audio/g)).toHaveLength(1);
  });

  it("keeps the words of the first screen readable on any page colour", () => {
    // the first screen is always indigo, so its words keep their own light inks
    expect(readFileSync("src/templates/sections/abhla/abhla.css", "utf8")).toMatch(/\.abh-stage \{[^}]*--w-text: #fdf0d8;/);
  });
});

describe("Abhla: the ceremonies", () => {
  it.each(locales)("lists every ceremony with its words in %s", (locale) => {
    const html = render("rituals", props(sample, locale));
    expect(html.match(/class="abh-node"/g)).toHaveLength(sample.rituals!.length);
    expect(text(html)).toContain(sample.rituals![0].title[locale]!);
    expect(text(html)).toContain(sample.rituals!.at(-1)!.text[locale]!);
  });

  it("keeps the rest closed after eight", () => {
    const many = { ...sample, rituals: [...sample.rituals!, ...sample.rituals!.slice(0, 3)] };
    expect(render("rituals", props(many))).toContain("<details");
  });
});

describe("Abhla: the mirrors", () => {
  it("lights only places where the picture has a mirror, inside the board", () => {
    const all = new Set([...INNER_MIRRORS, ...OUTER_MIRRORS].map(String));
    for (const g of GLINTS) expect(all.has(String(g))).toBe(true);
    for (const [x, y, r] of [...INNER_MIRRORS, ...OUTER_MIRRORS]) for (const v of [x - r, x + r, y - r, y + r]) expect(v >= 0 && v <= 390).toBe(true);
  });

  it("puts the same points of light on the first screen and on both curtains", () => {
    expect(render("hero").match(/<i style="left:/g)).toHaveLength(GLINTS.length);
  });

  it("escapes a name written like markup", () => {
    expect(render("couple", props({ ...sample, groom: { ...sample.groom, name: { en: "<img src=y>" } } }))).not.toContain("<img src=y>");
  });
});

describe("Abhla: names", () => {
  it("measures the widest line and cuts long names", () => {
    expect(fitNames("Diya", "Manan")).toMatchObject({ a: ["Diya"], b: ["Manan"], vars: { "--rows": "2" } });
    const long = fitNames("Aishwaryalakshmi Venkataraman", "Raj");
    expect(long.a).toEqual(["Aishwaryalakshmi", "Venkataraman"]);
    expect(long.vars["--rows"]).toBe("3");
    expect(fitNames("Diya", "Manan", { ...abhlaTheme.typography, script: "cinzel" }).vars["--fit"]).not.toBe(fitNames("Diya", "Manan", abhlaTheme.typography).vars["--fit"]);
  });
});

describe("Abhla: opening and words", () => {
  const intro = (over: Record<string, unknown> = {}) => renderToStaticMarkup(createElement(AbhlaIntro, { opening: false, reduce: false, groom: "Harshil", bride: "Devanshi", date: "", isoDate: "2029-11-24", brideFirst: true, locale: "en", label: {}, onOpen: () => {}, ...over } as unknown as Parameters<typeof AbhlaIntro>[0]));

  it("shows names and one button, then Skip while it runs", () => {
    expect(text(intro())).toContain("Devanshi & Harshil");
    expect(intro().match(/<button/g)).toHaveLength(1);
    expect(intro({ opening: true })).toContain('data-run=""');
    expect(text(intro({ opening: true }))).toContain("Skip");
    expect(intro({ opening: true, reduce: true })).not.toContain("data-run");
    expect(text(intro({ isoDate: undefined }))).not.toMatch(holes);
  });

  it("is complete in three languages", () => {
    for (const l of ["gu", "hi"] as const) expect(Object.keys(abhlaCopy(l))).toEqual(Object.keys(abhlaCopy("en")));
  });
});

describe("Abhla: files", () => {
  const css = readFileSync("src/templates/sections/abhla/abhla.css", "utf8").replace(/\/\*[\s\S]*?\*\//g, "");

  it("has every picture the code and the stylesheet ask for", () => {
    const inCode = Object.entries(art).flatMap(([name, { w }]) => (["avif", "webp"] as const).flatMap((ext) => (w.length > 1 ? w.map((n) => `${name}-${n}.${ext}`) : [`${name}.${ext}`])));
    const inCss = [...css.matchAll(/url\("(\/[^"]+)"\)/g)].map((m) => m[1].replace(`${ABHLA_ART}/`, ""));
    const inMock = [...renderToStaticMarkup(createElement(AbhlaMock)).matchAll(/\/templates\/abhla\/([\w.-]+)/g)].map((m) => m[1]);
    const used = new Set([...inCode, ...inCss, ...inMock]);
    for (const f of used) expect(existsSync(`public${ABHLA_ART}/${f}`), f).toBe(true);
    expect(readdirSync(`public${ABHLA_ART}`).filter((f) => !used.has(f))).toEqual([]);
  });

  it("styles nothing outside itself", () => {
    const heads = [...css.matchAll(/(?:^|[{}])\s*([^{}@;]+?)\s*\{/gm)].map((m) => m[1].trim()).filter((h) => !/^(from|to|\d+%)/.test(h));
    expect(heads.length).toBeGreaterThan(100);
    expect(heads.filter((h) => !/\.abh\b|\.abh-|data-template="?abhla/.test(h))).toEqual([]);
  });
});
