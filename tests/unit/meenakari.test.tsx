import { existsSync, readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { designKeys } from "@/components/marketing/invitation-mock";
import { WeddingSite } from "@/templates/engine/render";
import { resolveConfig } from "@/templates/engine/resolve";
import { siteStrings } from "@/templates/engine/strings";
import { motionSchema, sectionKeys, templateConfigSchema, type Overrides, type SectionKey, type SiteLocale, type VariantKey, type WeddingData } from "@/templates/engine/types";
import { builtInThemes, themeMeta } from "@/templates/themes";
import { sampleForTheme, sampleMeenakari as sample, sampleWedding } from "@/templates/sample";
import { art, MEENAKARI_ART } from "@/templates/sections/meenakari/art";
import { dateWords } from "@/templates/sections/meenakari/dates";
import { dateWidth, em, fitNames, fitPlace, fontFactors, scriptOf } from "@/templates/sections/meenakari/fit";
import { MeenakariIntro } from "@/templates/sections/meenakari/intro";
import { MeenakariMock } from "@/templates/sections/meenakari/mock";
import { neighbours } from "@/templates/sections/meenakari/parts";
import { meenakariSections } from "@/templates/sections/meenakari/registry";
import { fill, meenakariCopy } from "@/templates/sections/meenakari/strings";
import { meenakariTheme } from "@/templates/sections/meenakari/theme";
import type { SectionProps } from "@/templates/sections/shared";

const locales = ["en", "gu", "hi"] as const;
const lookup = (k: keyof typeof builtInThemes) => builtInThemes[k];
const config = (over: Overrides = {}, base: keyof typeof builtInThemes = "meenakari") => resolveConfig(base, over, lookup);
const props = (data: WeddingData = sample, locale: SiteLocale = "en", cfg = config()): SectionProps => ({ variant: "shwet", data, locale, t: siteStrings(locale), config: cfg, mode: "preview" });
const render = (key: SectionKey, p: SectionProps = props()) => renderToStaticMarkup(createElement(meenakariSections[key]!, p));
const site = (data: WeddingData, locale: SiteLocale = "en", cfg = config()) => renderToStaticMarkup(createElement(WeddingSite, { config: cfg, data, locale, mode: "preview" }));
const text = (html: string) => html.replace(/<(style|script)[\s\S]*?<\/\1>/g, " ").replace(/<[^>]+>/g, " ").replace(/&amp;/g, "&").replace(/&#x27;/g, "'").replace(/\s+/g, " ");
/** Words that show up when a value is missing. */
const holes = /undefined|\bnull\b|NaN|Invalid Date|\[object|\{\w+\}/;

/** A project with nothing but two names. */
const bare: WeddingData = { ...sampleWedding, bride: { name: { en: "Riddhi" } }, groom: { name: { en: "Harshil" } }, date: null, city: {}, heroImage: null, welcome: {}, story: {}, invitation: {}, blessing: null, events: [], venue: null, gallery: [], families: [], contacts: [], music: null, rsvp: { enabled: false, deadline: null }, hashtag: null, storyMilestones: [], rituals: [], travel: [], closing: {}, blessedBy: undefined, grandparents: undefined, storyPhoto: null };
const order = (keys: SectionKey[], other: Partial<Record<SectionKey, VariantKey>> = {}): Overrides => ({ sections: keys.map((key) => ({ key, variant: other[key] ?? ("meenakari" as VariantKey), enabled: true })) });

describe("Meenakari: registration", () => {
  it("is a valid design with its own opening and all sixteen sections", () => {
    expect(templateConfigSchema.safeParse(meenakariTheme).success).toBe(true);
    expect(motionSchema.safeParse(meenakariTheme.motion).success).toBe(true);
    expect(config()).toMatchObject({ base: "meenakari", motion: { intro: "pearlveil", preset: "gentle" }, layout: "scroll", typography: { display: "gilda", body: "lora", script: "pinyon", gu: "rasa", hi: "tiro-devanagari" } });
    expect(meenakariTheme.sections.map((s) => s.key).sort()).toEqual([...sectionKeys].sort());
    expect(Object.keys(meenakariSections).sort()).toEqual([...sectionKeys].sort());
    expect(meenakariTheme.sections.every((s) => s.variant === ("meenakari" as VariantKey))).toBe(true);
    expect(themeMeta.meenakari.name).toBe("Meenakari");
    expect(sampleForTheme("meenakari")).toBe(sample);
  });

  it("is in the public list of designs, with its texts in every language", () => {
    expect(designKeys.filter((k) => k === "meenakari")).toHaveLength(1);
    for (const l of locales) {
      const { designs } = JSON.parse(readFileSync(`messages/${l}.json`, "utf8"));
      for (const k of ["name", "style", "tagline", "suits"]) expect(designs.items.meenakari[k], `${l} ${k}`).toBeTruthy();
    }
  });
});

describe("Meenakari: sections", () => {
  it.each(locales)("renders every section in %s without holes", (locale) => {
    for (const key of sectionKeys) {
      const html = render(key, props(sample, locale));
      expect(html.length, key).toBeGreaterThan(200);
      expect(text(html), key).not.toMatch(holes);
    }
  });

  it("shows names, date and place on the first screen, the bride first when the project says so", () => {
    const html = render("hero");
    expect(html).toMatch(/<section id="hero"/);
    expect(html.match(/<h1/g)).toHaveLength(1);
    expect(text(html)).toContain("Riddhi & Harshil");
    expect(text(html)).toContain("Friday, 17 December 2027");
    expect(text(html)).toContain("Shri Vatika, Ahmedabad");
    expect(text(render("hero", props({ ...sample, brideFirst: false })))).toContain("Harshil & Riddhi");
    expect(text(render("hero", props(sample, "gu")))).toContain("રિદ્ધિ અને હર્ષિલ");
    expect(text(render("hero", props(sample, "hi")))).toContain("रिद्धि और हर्षिल");
  });

  it("does not repeat the town when the venue already names it", () => {
    expect(text(render("hero", props({ ...sample, venue: { name: "Ahmedabad Garden Club", address: null, mapsUrl: null } })))).not.toContain("Ahmedabad Garden Club, Ahmedabad");
  });

  it("tells the stylesheet how many lines are missing below the names, so that they stay above the peacocks", () => {
    const gone = (data: WeddingData) => render("hero", props(data)).match(/--gone:(\d)/)?.[1];
    const noDate = { ...sample, date: null, events: [] }, noPlace = { ...sample, venue: null, city: {}, events: [] };
    expect([sample, noDate, noPlace, bare].map(gone)).toEqual([undefined, "1", "1", "2"]);
    for (const data of [sample, bare]) expect(render("hero", props(data))).toContain("mee-words-divider");
  });

  it("leaves out sections without data, and keeps the ones that always make sense", () => {
    for (const locale of locales) {
      for (const key of ["welcome", "countdown", "timeline", "rituals", "story", "gallery", "venue", "travel", "dresscode", "family", "rsvp", "contact"] as const) expect(render(key, props(bare, locale)), key).toBe("");
      for (const key of ["hero", "invitation", "couple", "footer"] as const) {
        const html = render(key, props(bare, locale));
        expect(html, key).toContain(`id="${key}"`);
        expect(text(html), key).not.toMatch(holes);
      }
    }
  });

  it("asks for a visit in its own words when the family wrote no invitation", () => {
    expect(text(render("invitation", props(bare)))).toContain("at the wedding of Harshil and Riddhi");
    expect(text(render("invitation"))).toContain("wedding of their granddaughter");
  });

  it("shows enamel with the initial instead of a missing portrait", () => {
    const none = render("couple", props({ ...sample, bride: { ...sample.bride, photo: null }, groom: { ...sample.groom, photo: null } }, "gu"));
    expect(none).toContain("letter-a-388.webp");
    expect(none).toContain("letter-b-388.webp");
    expect(none).toMatch(/mee-letter"[^>]*>રિ<\/span>/);
    expect(none).toMatch(/mee-letter"[^>]*>હ<\/span>/);
    expect(render("couple")).toContain("portrait-a-388.webp");
    expect(render("couple")).not.toContain("mee-letter");
  });

  it("writes parents, and a few words about each when there are any", () => {
    const data = { ...sample, bride: { ...sample.bride, bio: { en: "Architect who draws by hand." } } };
    expect(text(render("couple", props(data)))).toContain("Architect who draws by hand.");
    expect(render("couple")).not.toContain("mee-bio");
    expect(text(render("couple"))).toContain("Smt. Kalpanaben & Shri Nileshbhai Patel");
  });

  it("gives every celebration the picture of its kind, custom ones by their name", () => {
    const pictures = (events: WeddingData["events"]) => [...render("timeline", props({ ...sample, events })).matchAll(/<img[^>]*src="[^"]*\/(event-[a-z]+)-264\.webp/g)].map((m) => m[1]);
    expect(pictures(sample.events)).toEqual(["event-haldi", "event-mehndi", "event-dandiya", "event-mandap", "event-varmala"]);
    const custom = (name: string) => ({ ...sample.events[0], id: name, kind: "custom", name: { en: name } });
    expect(pictures(["Pithi", "Mehendi", "Raas night", "Baraat", "Hasta Melap"].map(custom))).toEqual(["event-haldi", "event-mehndi", "event-dandiya", "event-dhol", "event-mandap"]);
    expect(pictures(["Engagement", "Lunch"].map(custom))).toEqual(["event-varmala", "event-diya"]);
  });

  it("hangs the celebrations in even rows of at most five", () => {
    const rows = (n: number) => {
      const html = render("timeline", props({ ...sample, events: Array.from({ length: n }, (_, i) => ({ ...sample.events[i % 5], id: `x${i}` })) }));
      return html.split('<ol class="mee-row">').slice(1).map((r) => r.match(/class="mee-event"/g)?.length);
    };
    expect(rows(1)).toEqual([1]);
    expect(rows(5)).toEqual([5]);
    expect(rows(6)).toEqual([3, 3]);
    expect(rows(7)).toEqual([4, 3]);
    expect(rows(11)).toEqual([4, 4, 3]);
  });

  it("shows six rituals and folds the rest away", () => {
    const many = { ...sample, rituals: [...sample.rituals!, ...sample.rituals!.slice(0, 2)] };
    expect(render("rituals")).not.toContain("<details");
    const html = render("rituals", props(many, "gu"));
    expect(html).toMatch(/<details[^>]*><summary[^>]*>બધું જુઓ<\/summary><ol[^>]*start="7"/);
    expect(text(html)).toContain("૮");
  });

  it("lists each photo of the gallery once, the main photograph first", () => {
    const data = { ...sample, heroImage: "/templates/velvetbox/couple/3.webp" };
    const shown = [...render("gallery", props(data)).matchAll(/<img src="([^"]+couple[^"]+)"/g)].map((m) => m[1]);
    expect(shown).toHaveLength(6);
    expect(new Set(shown).size).toBe(6);
    expect(shown[0]).toBe("/templates/velvetbox/couple/3.webp");
  });

  it("uses the place of the ceremony when the project has no venue of its own", () => {
    const html = text(render("venue", props({ ...sample, venue: null })));
    expect(html).toContain("Shri Vatika");
    expect(html).toContain("Sindhu Bhavan Road");
  });

  it("offers colours only for celebrations that have some", () => {
    const data = { ...sample, events: sample.events.map((e, i) => (i ? { ...e, dressCode: null, colors: [] } : e)) };
    const html = render("dresscode", props(data));
    expect(html.match(/<h3>/g)).toHaveLength(1);
    expect(html).toContain("--stone:#e9a90f");
  });

  it("drops unsafe links and builds safe ones", () => {
    const bad = "javascript:alert(1)";
    const data = { ...sample, venue: { name: "Hall", address: "Road 1", mapsUrl: bad }, events: sample.events.map((e) => ({ ...e, mapsUrl: bad, image: bad })), gallery: [{ url: bad }, { url: "//evil.example/x.jpg" }], bride: { ...sample.bride, photo: bad }, storyPhoto: bad, contacts: [{ name: "Parth", phone: "+91 98000-00003" }] };
    const html = site(data);
    expect(html).not.toContain("javascript:");
    expect(html).not.toContain("evil.example");
    expect(render("venue", props(data))).toContain("https://www.google.com/maps/search/?api=1&amp;query=Hall%2C%20Road%201");
    expect(render("contact", props(data))).toContain('href="tel:+919800000003"');
    expect(render("contact", props(data))).toContain('href="https://wa.me/919800000003"');
  });

  it("escapes what families type", () => {
    const html = site({ ...sample, closing: { en: "<img src=x onerror=alert(1)>" }, hashtag: "<b>#x</b>" });
    expect(html).not.toContain("<img src=x");
    expect(html).not.toContain("<b>#x</b>");
  });
});

describe("Meenakari: how sections meet", () => {
  const meets = (html: string, key: string) => html.match(new RegExp(`<section id="${key}"[^>]*data-before="([a-z]+)" data-after="([a-z]+)"`))?.slice(1);

  it("knows what stands before and after each section in the standard order", () => {
    const html = site(sample);
    expect(meets(html, "invitation")).toEqual(["hero", "ivory"]);
    expect(meets(html, "countdown")).toEqual(["ivory", "ivory"]);
    expect(meets(html, "rituals")).toEqual(["ivory", "ivory"]);
    expect(meets(html, "footer")).toEqual(["ivory", "none"]);
    expect(html.match(/<main/g)).toHaveLength(1);
  });

  it("skips hidden sections and sections without data", () => {
    const html = site({ ...sample, rituals: [], storyMilestones: [], story: {} });
    expect(meets(html, "gallery")).toEqual(["ivory", "ivory"]);
    expect(html).not.toContain('id="rituals"');
    const p = props(bare);
    expect(neighbours(p, "couple")).toMatchObject({ before: "ivory", after: "garnet" });
  });

  it("puts a lotus between two ivory sections and a hem under enamel, whatever the order", () => {
    const cfg = config(order(["hero", "venue", "travel", "gallery", "family", "couple", "footer"]));
    expect(render("venue", props(sample, "en", cfg))).toContain('class="mee-divider"');
    expect(render("travel", props(sample, "en", cfg))).not.toContain('class="mee-divider"');
    expect(render("gallery", props(sample, "en", cfg))).not.toContain("mee-hem");
    expect(render("family", props(sample, "en", cfg))).toContain("mee-hem-garnet");
    expect(render("footer", props(sample, "en", cfg))).not.toContain("mee-hem");
  });

  it("continues the enamel under the first screen when an enamel section follows it", () => {
    expect(render("hero")).not.toContain("mee-strip");
    expect(render("hero", props(sample, "en", config(order(["hero", "gallery", "footer"]))))).toContain("mee-strip mee-peacock");
  });

  it("brings music and share once, and only on its own site", () => {
    const data = { ...sample, music: { url: "https://media.example.com/song.mp3" } };
    expect(site(data).match(/<audio/g)).toHaveLength(1);
    const without = config(order(["couple", "gallery", "footer"]));
    expect(site(data, "en", without).match(/<audio/g)).toHaveLength(1);
    const guest = config(order(["hero", "couple", "footer"], { hero: "palace" as VariantKey }), "palace");
    expect(render("couple", props(data, "en", guest))).not.toContain("<audio");
  });

  it("lends its sections to another design", () => {
    const cfg = config(order(["hero", "couple", "timeline", "footer"], { hero: "shwet" as VariantKey, footer: "shwet" as VariantKey }), "shwet");
    const html = site(sample, "en", cfg);
    expect(html).toContain('data-template="shwet"');
    expect(meets(html, "couple")).toEqual(["other", "ivory"]);
    expect(meets(html, "timeline")).toEqual(["ivory", "other"]);
  });
});

describe("Meenakari: colours and fonts of the editor", () => {
  it("adds no extra rules with the design's own settings", () => {
    expect(render("hero")).not.toContain("<style");
    expect(render("hero")).not.toContain("mee-dusk");
  });

  it("lights up headings on a dark page colour", () => {
    const cfg = config({ palette: { ...meenakariTheme.palette, bg: "#1c1016" } });
    expect(render("hero", props(sample, "en", cfg))).toContain("mee-dusk");
    expect(render("hero", props(sample, "en", cfg))).toContain("--mee-veil");
    expect(render("couple", props(sample, "en", cfg))).toMatch(/class="mee mee-section mee-ivory mee-dusk/);
    expect(render("countdown", props(sample, "en", cfg))).not.toMatch(/mee-garnet mee-dusk/);
  });

  it("widens the measure of the names for wider fonts", () => {
    const t = meenakariTheme.typography;
    expect(fontFactors(t)).toBe("");
    expect(fontFactors({ ...t, script: "great-vibes" })).toBe(".w-site{--mee-fl:1.1;--mee-fg:1;--mee-fh:1}.mee-names[data-script=en]{--air:0.12}");
    expect(fontFactors({ ...t, gu: "hind-vadodara" })).toContain(".mee-names[data-script=gu]{--air:0.24}");
    expect(fontFactors({ ...t, script: "parisienne" as typeof t.script })).toContain("--mee-fl:1.46");
  });
});

describe("Meenakari: names and places that fit", () => {
  it("tells the script from the text, not from the page", () => {
    expect([scriptOf("Riddhi"), scriptOf("રિદ્ધિ"), scriptOf("रिद्धि")]).toEqual(["en", "gu", "hi"]);
    expect(render("hero", props({ ...sample, bride: { name: { en: "Riddhi" } }, groom: { name: { en: "Harshil" } } }, "gu"))).toMatch(/<h1[^>]*data-script="en"/);
  });

  it("keeps short names on one line and cuts long ones at the space that balances them", () => {
    expect(fitNames("Riddhi", "Harshil")).toMatchObject({ a: ["Riddhi"], b: ["Harshil"], stacked: false });
    const long = fitNames("Aishwaryalakshmi Venkataraman", "Raj");
    expect(long).toMatchObject({ a: ["Aishwaryalakshmi", "Venkataraman"], b: ["Raj"], stacked: true });
    expect(long.vars["--rows"]).toBe("3");
    expect(Number(long.vars["--fit"])).toBeGreaterThan(Number(fitNames("Riddhi", "Harshil").vars["--fit"]));
    expect(fitNames("  Riddhi  ", "Harshil").a).toEqual(["Riddhi"]);
  });

  it("shows a name without spaces in full, however long", () => {
    const long = "Abcdefghijklmnopqrstuvwxyzabcdefghij";
    for (const key of ["hero", "couple", "footer"] as const) expect(render(key, props({ ...sample, groom: { name: { en: long } } }))).toContain(long);
  });

  it("moves the “and” down below letters that hang under the line", () => {
    expect(fitNames("Yug", "Riddhi").vars["--tail"]).toBe("1");
    expect(fitNames("Riddhi", "Yug").vars["--tail"]).toBeUndefined();
    expect(fitNames("મયુ", "રિદ્ધિ").vars["--tail"]).toBe("1");
  });

  it("measures conjuncts by what is drawn", () => {
    expect(em("")).toBe(0);
    expect(em("હર્ષ")).toBeCloseTo(em("હષ"), 5);
    expect(em("Harshil Harshil")).toBeGreaterThan(2 * em("Harshil"));
  });

  it("writes venue and town, drops the town when two lines are not enough, and ends a very long venue with …", () => {
    const t = meenakariTheme.typography;
    expect(fitPlace("Shri Vatika", "Ahmedabad", t).text).toBe("Shri Vatika, Ahmedabad");
    expect(fitPlace("", "Ahmedabad", t).text).toBe("Ahmedabad");
    expect(fitPlace("Shri Vatika", "", t).text).toBe("Shri Vatika");
    expect(fitPlace("", "", t).text).toBe("");
    const two = fitPlace("The Grand Bhagwati Convention Centre", "Gandhinagar", t);
    expect(two.text).toBe("The Grand Bhagwati Convention Centre");
    const cut = fitPlace("The Grand Bhagwati Palace Banquets and International Convention Centre, Sindhu Bhavan Road", "Ahmedabad", t).text;
    expect(cut).toMatch(/^The Grand Bhagwati .+[^\s,]…$/);
    expect(fitPlace("Shri Vatika", "Ahmedabad", { ...t, body: "cinzel" }).width).toBeGreaterThan(fitPlace("Shri Vatika", "Ahmedabad", t).width);
  });

  it("knows how wide a date is", () => {
    const t = meenakariTheme.typography;
    expect(dateWidth("Friday, 17 December 2027", t)).toBeGreaterThan(dateWidth("Friday", t));
    expect(dateWidth("Friday", { ...t, display: "cinzel" })).toBeGreaterThan(dateWidth("Friday", t));
    expect(dateWidth("શુક્રવાર", t)).toBeGreaterThan(1);
  });
});

describe("Meenakari: dates", () => {
  it("reads a day as that day and a moment in Indian time", () => {
    expect(dateWords("2027-12-17", "en")).toMatchObject({ full: "Friday, 17 December 2027", date: "17 December 2027", short: "Fri, 17 Dec", time: "" });
    expect(dateWords("2027-12-17T18:30:00+05:30", "en")).toMatchObject({ full: "Friday, 17 December 2027", time: "6:30 pm" });
    expect(dateWords("2027-12-16T19:00:00Z", "en")).toMatchObject({ day: "17", time: "12:30 am" });
  });

  it("writes Gujarati and Hindi with their digits and the part of the day", () => {
    expect(dateWords("2027-12-17T18:30:00+05:30", "gu")).toMatchObject({ full: "શુક્રવાર, ૧૭ ડિસેમ્બર ૨૦૨૭", time: "સાંજે ૬:૩૦ વાગ્યે" });
    expect(dateWords("2027-12-17T09:05:00+05:30", "hi")).toMatchObject({ full: "शुक्रवार, १७ दिसंबर २०२७", time: "सुबह ९:०५ बजे" });
    expect(dateWords("2027-12-17T00:30:00+05:30", "gu")?.time).toBe("રાત્રે ૧૨:૩૦ વાગ્યે");
  });

  it("returns nothing for a missing or broken date", () => {
    for (const v of [null, undefined, "", "soon"]) expect(dateWords(v, "en")).toBeNull();
  });

  it("names the hour only when the ceremony has one", () => {
    expect(text(render("countdown"))).toContain("The ceremony begins at 6:30 pm");
    const untimed = text(render("countdown", props({ ...sample, events: [] })));
    expect(untimed).not.toContain("begins at");
    expect(untimed).toContain("Friday, 17 December 2027");
  });
});

describe("Meenakari: opening", () => {
  const intro = (over: Record<string, unknown> = {}) => renderToStaticMarkup(createElement(MeenakariIntro, { opening: false, reduce: false, groom: "Harshil", bride: "Riddhi", date: "", isoDate: "2027-12-17", brideFirst: true, locale: "en", label: {}, onOpen: () => {}, ...over } as unknown as Parameters<typeof MeenakariIntro>[0]));

  it("shows the names in the order of the page, the date and one button", () => {
    const html = intro();
    expect(text(html)).toContain("Riddhi & Harshil");
    expect(text(html)).toContain("17 December 2027");
    expect(html.match(/<button/g)).toHaveLength(1);
    expect(text(html)).toContain("Open the invitation");
    expect(text(intro({ brideFirst: false }))).toContain("Harshil & Riddhi");
    expect(text(intro({ locale: "gu" }))).toContain("આમંત્રણ ખોલો");
    expect(text(intro({ locale: "hi" }))).toContain("निमंत्रण खोलें");
  });

  it("offers Skip while it runs and stands still for guests who asked for less movement", () => {
    expect(intro({ opening: true })).toContain('data-run=""');
    expect(text(intro({ opening: true }))).toContain("Skip");
    expect(intro({ opening: true, reduce: true })).not.toContain("data-run");
  });

  it("works without a date", () => {
    expect(text(intro({ isoDate: undefined }))).not.toMatch(holes);
  });

  it("fetches the pearl strings together with the doorway", () => {
    const html = intro();
    for (const f of ["strand-0", "strand-1", "strand-2", "belt"]) expect(html).toMatch(new RegExp(`<link rel="preload"[^>]*href="/templates/meenakari/${f}\\.avif"`));
    expect(html.match(/fetchPriority="high"[^>]*>/gi)!.length).toBeGreaterThanOrEqual(7);
  });

  it("is the first thing on the page and draws the doorway of the first screen", () => {
    const html = site(sample), front = /<div class="mee-front"[\s\S]*?<div class="mee-lamp"/g;
    const [veil, hero] = [...html.matchAll(front)].map((m) => m[0]);
    expect(veil).toBe(hero);
    expect(html.indexOf("mee-veil")).toBeLessThan(html.indexOf('id="hero"'));
  });

  it("leaves the peacocks of the closing for later", () => {
    expect(render("footer")).toMatch(/<img[^>]*class="mee-birds"[^>]*loading="lazy"/);
    expect(render("hero")).not.toMatch(/<img[^>]*class="mee-(birds|door-art)"[^>]*loading="lazy"/);
  });
});

describe("Meenakari: words", () => {
  it("is complete in three languages, with the same values to fill in", () => {
    const flat = (l: SiteLocale) => Object.entries(meenakariCopy(l)).flatMap(([k, v]) => (Array.isArray(v) ? v.map((x, i) => [`${k}.${i}`, x] as const) : [[k, v] as const]));
    const slots = (s: string) => [...s.matchAll(/\{\w+\}/g)].map((m) => m[0]).sort();
    const en = flat("en");
    for (const l of ["gu", "hi"] as const) {
      const other = new Map(flat(l));
      expect([...other.keys()]).toEqual(en.map(([k]) => k));
      for (const [k, v] of en) {
        expect(other.get(k)!.trim(), `${l}.${k}`).not.toBe("");
        expect(slots(other.get(k)!), `${l}.${k}`).toEqual(slots(v));
      }
    }
  });

  it("fills values in once and leaves no braces", () => {
    expect(fill("Dress: {x}", { x: "{y}" })).toBe("Dress: {y}");
    expect(fill("{a} and {b}", { a: "A" })).toBe("A and ");
  });
});

describe("Meenakari: files", () => {
  const dir = `public${MEENAKARI_ART}`;
  const css = readFileSync("src/templates/sections/meenakari/meenakari.css", "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
  const inCss = [...css.matchAll(/url\("(\/[^"]+)"\)/g)].map((m) => m[1]);
  const inCode = Object.entries(art).flatMap(([name, { w }]) => (["avif", "webp"] as const).flatMap((ext) => (w.length > 1 ? w.map((n) => `${name}-${n}.${ext}`) : [`${name}.${ext}`])));
  const inMarkup = [...`${render("welcome")}${renderToStaticMarkup(createElement(MeenakariMock))}`.matchAll(/\/templates\/meenakari\/([\w.-]+)/g)].map((m) => m[1]);

  it("has every picture the code and the stylesheet ask for", () => {
    for (const f of inCode) expect(existsSync(`${dir}/${f}`), f).toBe(true);
    for (const f of inCss) expect(existsSync(`public${f}`), f).toBe(true);
    for (const f of inMarkup) expect(existsSync(`${dir}/${f}`), f).toBe(true);
  });

  it("ships no picture that nothing uses", () => {
    const used = new Set([...inCode, ...inMarkup, ...inCss.map((f) => f.split("/").pop()!)]);
    expect(readdirSync(dir).filter((f) => !used.has(f))).toEqual([]);
  });

  it("uses only its own pictures in the frame of the page", () => {
    for (const f of inCss) expect(f.startsWith(`${MEENAKARI_ART}/`), f).toBe(true);
  });

  it("styles nothing outside itself", () => {
    const selectors: string[] = [], open: string[] = [];
    let head = "", depth = 0;
    for (const ch of css) {
      if (ch === "{" || ch === "}" || ch === ";") {
        if (ch === "{") {
          if (!head.trim().startsWith("@") && !open.some((o) => o.startsWith("@keyframes"))) selectors.push(...head.split("\n,").map((s) => s.trim()));
          open.push(head.trim());
        } else if (ch === "}") open.pop();
        head = "";
        continue;
      }
      if (ch === "(" || ch === "[") depth++;
      if (ch === ")" || ch === "]") depth--;
      head += ch === "," && depth === 0 ? "\n," : ch;
    }
    expect(selectors.length).toBeGreaterThan(300);
    expect(selectors.filter((s) => !/\.mee\b|\.mee-|\[data-mee-|data-template="?meenakari/.test(s))).toEqual([]);
    for (const [, name] of css.matchAll(/@(?:keyframes|property)\s+([\w-]+)/g)) expect(name).toMatch(/^(--)?mee-/);
  });
});
