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
import { sampleAgni as sample, sampleForTheme, sampleWedding } from "@/templates/sample";
import { AGNI_ART, art } from "@/templates/sections/agni/art";
import { fitNames } from "@/templates/sections/agni/fit";
import { AgniIntro } from "@/templates/sections/agni/intro";
import { AgniMock } from "@/templates/sections/agni/mock";
import { agniSections } from "@/templates/sections/agni/registry";
import { SPARK_COUNT, sparks } from "@/templates/sections/agni/sparks";
import { byDay } from "@/templates/sections/agni/sections";
import { agniCopy } from "@/templates/sections/agni/strings";
import { agniTheme } from "@/templates/sections/agni/theme";
import type { SectionProps } from "@/templates/sections/shared";

const locales = ["en", "gu", "hi"] as const;
const lookup = (k: keyof typeof builtInThemes) => builtInThemes[k];
const config = (over: Overrides = {}) => resolveConfig("agni", over, lookup);
const props = (data: WeddingData = sample, locale: SiteLocale = "en", cfg = config()): SectionProps => ({ variant: "shwet", data, locale, t: siteStrings(locale), config: cfg, mode: "preview" });
const render = (key: SectionKey, p: SectionProps = props()) => renderToStaticMarkup(createElement(agniSections[key]!, p));
const site = (data: WeddingData, locale: SiteLocale = "en", cfg = config()) => renderToStaticMarkup(createElement(WeddingSite, { config: cfg, data, locale, mode: "preview" }));
const text = (html: string) => html.replace(/<(style|script)[\s\S]*?<\/\1>/g, " ").replace(/<[^>]+>/g, " ").replace(/&amp;/g, "&").replace(/&#x27;/g, "'").replace(/\s+/g, " ");
const holes = /undefined|\bnull\b|NaN|Invalid Date|\[object|\{\w+\}/;

/** A project with nothing but two names. */
const bare: WeddingData = { ...sampleWedding, bride: { name: { en: "Diya" } }, groom: { name: { en: "Manan" } }, date: null, city: {}, heroImage: null, welcome: {}, story: {}, invitation: {}, blessing: null, events: [], venue: null, gallery: [], families: [], contacts: [], music: null, rsvp: { enabled: false, deadline: null }, hashtag: null, storyMilestones: [], rituals: [], travel: [], closing: {}, blessedBy: undefined, grandparents: undefined, storyPhoto: null };

describe("Agni: registration", () => {
  it("is a valid design with its own opening and all sixteen sections", () => {
    expect(templateConfigSchema.safeParse(agniTheme).success).toBe(true);
    expect(config()).toMatchObject({ base: "agni", motion: { intro: "sacredfire" } });
    expect(Object.keys(agniSections).sort()).toEqual([...sectionKeys].sort());
    expect(themeMeta.agni.name).toBe("Agni");
    expect(sampleForTheme("agni")).toBe(sample);
  });

  it("is in the public list once", () => {
    expect(designKeys.filter((key) => key === "agni")).toHaveLength(1);
  });
});

describe("Agni: sections", () => {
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
    expect(text(html)).toContain("Vaidehi & Aarav");
    expect(text(html)).toContain("25 November 2029");
    expect(text(html)).toContain("Gomti Party Plot, Dwarka");
    expect(text(render("hero", props(sample, "gu")))).toContain("વૈદેહી અને આરવ");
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
    const cfg = config({ sections: (["hero", "venue", "travel", "gallery", "footer"] as const).map((key) => ({ key, variant: "agni" as VariantKey, enabled: true })) });
    expect(render("venue", props(sample, "en", cfg))).toContain("agn-divider");
    expect(render("travel", props(sample, "en", cfg))).not.toContain("agn-divider");
  });

  it("brings music and share once", () => {
    expect(site({ ...sample, music: { url: "https://media.example.com/song.mp3" } }).match(/<audio/g)).toHaveLength(1);
  });

  it("keeps the words of the first screen readable on any page colour", () => {
    // the first screen is always dark, so its words keep their own light inks
    expect(readFileSync("src/templates/sections/agni/agni.css", "utf8")).toMatch(/\.agn-stage \{[^}]*--w-text: #fdf0da;/);
  });
});

describe("Agni: the seven vows", () => {
  it.each(locales)("numbers every vow with its words in %s", (locale) => {
    const html = render("rituals", props(sample, locale));
    expect(html.match(/class="agn-node"/g)).toHaveLength(7);
    expect(html.match(/class="agn-vow-no"/g)).toHaveLength(7);
    expect(text(html)).toContain(agniCopy(locale).vows);
    expect(text(html)).toContain(sample.rituals![0].title[locale]!);
    expect(text(html)).toContain(sample.rituals![6].text[locale]!);
  });

  it("takes the usual heading for any other list and keeps the rest closed after seven", () => {
    expect(text(render("rituals", props({ ...sample, rituals: sample.rituals!.slice(0, 4) })))).not.toContain(agniCopy("en").vows);
    expect(render("rituals", props({ ...sample, rituals: [...sample.rituals!, ...sample.rituals!.slice(0, 3)] }))).toContain("<details");
  });
});

describe("Agni: the day book", () => {
  it("groups the celebrations by day, keeping their order", () => {
    const groups = byDay(sample.events);
    expect(groups.map((g) => g.events.length)).toEqual([1, 2, 2]);
    expect(render("timeline").match(/class="agn-daygroup"/g)).toHaveLength(3);
  });

  it("copes with events without a time", () => {
    const html = render("timeline", props({ ...sample, events: sample.events.map((e) => ({ ...e, startsAt: null, endsAt: null })) }));
    expect(text(html)).not.toMatch(holes);
    expect(html.match(/class="agn-daygroup"/g)).toHaveLength(1);
  });
});

describe("Agni: the fire and the sparks", () => {
  it("has seven sparks in an arc within the board, rising one after another", () => {
    const list = sparks();
    expect(list).toHaveLength(SPARK_COUNT);
    expect(SPARK_COUNT).toBe(7);
    for (const [i, f] of list.entries()) {
      expect(f.x).toBeGreaterThan(0);
      expect(f.x).toBeLessThan(390);
      if (i) expect(f.delay).toBeGreaterThan(list[i - 1].delay);
    }
    expect(list[3].y).toBe(Math.min(...list.map((f) => f.y)));
  });

  const intro = (over: Record<string, unknown> = {}) => renderToStaticMarkup(createElement(AgniIntro, { opening: false, reduce: false, groom: "Aarav", bride: "Vaidehi", date: "", isoDate: "2029-11-25", brideFirst: true, locale: "en", label: {}, onOpen: () => {}, ...over } as unknown as Parameters<typeof AgniIntro>[0]));

  it("has a kund that is the button of the opening", () => {
    expect(render("hero")).toContain("agn-kund");
    expect(intro()).toMatch(/<button[^>]*class="agn-open"/);
    expect(intro().match(/<i style/g)).toHaveLength(7);
  });

  it("draws the same markup whatever the motion setting is", () => {
    expect(intro({ reduce: true })).toBe(intro());
    expect(intro({ opening: true, reduce: true })).not.toContain("data-run");
  });
});

describe("Agni: names", () => {
  it("measures the widest line and cuts long names", () => {
    expect(fitNames("Diya", "Manan")).toMatchObject({ a: ["Diya"], b: ["Manan"], vars: { "--rows": "2" } });
    const long = fitNames("Aishwaryalakshmi Venkataraman", "Raj");
    expect(long.a).toEqual(["Aishwaryalakshmi", "Venkataraman"]);
    expect(long.vars["--rows"]).toBe("3");
    expect(fitNames("Diya", "Manan", { ...agniTheme.typography, script: "cinzel" }).vars["--fit"]).not.toBe(fitNames("Diya", "Manan", agniTheme.typography).vars["--fit"]);
  });
});

describe("Agni: opening and words", () => {
  const intro = (over: Record<string, unknown> = {}) => renderToStaticMarkup(createElement(AgniIntro, { opening: false, reduce: false, groom: "Aarav", bride: "Vaidehi", date: "", isoDate: "2029-11-25", brideFirst: true, locale: "en", label: {}, onOpen: () => {}, ...over } as unknown as Parameters<typeof AgniIntro>[0]));

  it("has one button, then Skip while it runs", () => {
    expect(text(intro())).toContain("Vaidehi & Aarav");
    expect(intro().match(/<button/g)).toHaveLength(1);
    expect(intro({ opening: true })).toContain('data-run=""');
    expect(text(intro({ opening: true }))).toContain("Skip");
    expect(text(intro({ isoDate: undefined }))).not.toMatch(holes);
  });

  it("is complete in three languages", () => {
    for (const l of ["gu", "hi"] as const) expect(Object.keys(agniCopy(l))).toEqual(Object.keys(agniCopy("en")));
  });
});

describe("Agni: files", () => {
  const css = readFileSync("src/templates/sections/agni/agni.css", "utf8").replace(/\/\*[\s\S]*?\*\//g, "");

  it("has every picture the code and the stylesheet ask for", () => {
    const inCode = Object.entries(art).flatMap(([name, { w }]) => (["avif", "webp"] as const).flatMap((ext) => (w.length > 1 ? w.map((n) => `${name}-${n}.${ext}`) : [`${name}.${ext}`])));
    const inCss = [...css.matchAll(/url\("(\/[^"]+)"\)/g)].map((m) => m[1].replace(`${AGNI_ART}/`, ""));
    const inMock = [...renderToStaticMarkup(createElement(AgniMock)).matchAll(/\/templates\/agni\/([\w.-]+)/g)].map((m) => m[1]);
    const used = new Set([...inCode, ...inCss, ...inMock]);
    for (const f of used) expect(existsSync(`public${AGNI_ART}/${f}`), f).toBe(true);
    expect(readdirSync(`public${AGNI_ART}`).filter((f) => !used.has(f))).toEqual([]);
  });

  it("styles nothing outside itself", () => {
    const heads = [...css.matchAll(/(?:^|[{}])\s*([^{}@;]+?)\s*\{/gm)].map((m) => m[1].trim()).filter((h) => !/^(from|to|\d+%)/.test(h));
    expect(heads.length).toBeGreaterThan(100);
    expect(heads.filter((h) => !/\.agn\b|\.agn-|data-template="?agni/.test(h))).toEqual([]);
  });
});
