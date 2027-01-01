import { existsSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { WeddingSite } from "@/templates/engine/render";
import { resolveConfig } from "@/templates/engine/resolve";
import { siteLocales, templateConfigSchema, themeKeys, type SiteLocale, type WeddingData } from "@/templates/engine/types";
import { sampleForTheme } from "@/templates/sample";
import { babycardFields } from "@/templates/sections/babycard/fields";
import { babycardKeys, hiddenBabycards, publicBabycards, type BabycardKey } from "@/templates/sections/babycard/keys";
import { BabycardMock } from "@/templates/sections/babycard/mock";
import { sampleBabyShower as sample } from "@/templates/sections/babycard/sample";
import { builtInThemes, themeMeta } from "@/templates/themes";
import en from "../../messages/en.json";
import gu from "../../messages/gu.json";
import hi from "../../messages/hi.json";

const site = (key: BabycardKey, data: WeddingData = sample, locale: SiteLocale = "en") =>
  renderToStaticMarkup(createElement(WeddingSite, { config: resolveConfig(key, {}, (k) => builtInThemes[k]), data, locale, mode: "preview" }));
const text = (html: string) => html.replace(/<(style|script)[\s\S]*?<\/\1>/g, " ").replace(/<[^>]+>/g, " ").replace(/&amp;/g, "&").replace(/&#x27;/g, "'").replace(/\s+/g, " ");
const holes = /undefined|\bnull\b|NaN|Invalid Date|\[object/;
/** Only the mother's name. */
const bare: WeddingData = { ...sample, groom: { name: { en: "Ria" } }, bride: { name: {} }, date: null, city: {}, invitation: {}, events: [], families: [], contacts: [], rsvp: { enabled: false, deadline: null } };

describe("baby cards: registration", () => {
  it("are templates, and public ones have a thumbnail and a name in every language", () => {
    for (const key of babycardKeys) {
      expect(themeKeys).toContain(key);
      expect(publicBabycards.includes(key)).toBe(!hiddenBabycards.includes(key));
      expect(existsSync(`public/templates/babycard/${key}/thumb.webp`), key).toBe(true);
      for (const m of [en, gu, hi]) expect((m.designs.babyCards as Record<string, { name: string; style: string }>)[key]?.style).toBeTruthy();
      expect(templateConfigSchema.safeParse(builtInThemes[key]).success).toBe(true);
      expect(builtInThemes[key].sections.filter((s) => s.enabled).map((s) => s.key)).toEqual(["hero"]);
      expect(sampleForTheme(key)).toBe(sample);
    }
    expect(new Set(babycardKeys.map((k) => themeMeta[k].name)).size).toBe(39);
  });
});

describe.each(babycardKeys)("baby card %s", (key) => {
  it.each(siteLocales)("prints the names, occasion, date, time and venue in %s", (locale) => {
    const f = babycardFields(sample, locale, key);
    const out = text(site(key, sample, locale));
    expect(out).not.toMatch(holes);
    for (const v of [f.first, f.second, f.ceremony, f.date!.day, f.time, f.venue]) expect(out).toContain(v);
  });

  it("works with nothing but the mother's name", () => {
    const out = text(site(key, bare));
    expect(out).toContain("Ria");
    expect(out).not.toMatch(holes);
    expect(out).not.toContain("&");
    expect(out).not.toMatch(/Meera|Rohan|Kapadia|Parijat|Surat/); // no sample data in a real project
  });

  it("says nothing about a wedding, an engagement or the baby's sex", () => {
    const all = siteLocales.map((l) => text(site(key, sample, l))).join(" ");
    expect(all).not.toMatch(/wedding|engage|ring ceremony|bride|groom|\bboy\b|\bgirl\b|prince|\bhis\b|\bher\b|લગ્ન|સગાઈ|विवाह|सगाई/i);
  });

  it("uses only art that exists, from its own folder", () => {
    for (const [u] of site(key).matchAll(/\/templates\/[\w/.-]+/g)) {
      expect(u.startsWith(`/templates/babycard/${key}/`)).toBe(true);
      expect(existsSync(`public${u}`), u).toBe(true);
    }
  });

  it("has a small preview for the admin", () => {
    expect(renderToStaticMarkup(createElement(BabycardMock, { design: key }))).toContain(`data-card="${key}"`);
  });
});

describe("baby cards: each is its own design", () => {
  it("has its own colours, type and layout", () => {
    const distinct = (pick: (k: BabycardKey) => string) => new Set(babycardKeys.map(pick)).size;
    expect(distinct((k) => JSON.stringify(builtInThemes[k].palette))).toBe(39);
    expect(distinct((k) => JSON.stringify(builtInThemes[k].typography))).toBe(39);
    expect(distinct((k) => renderToStaticMarkup(createElement(BabycardMock, { design: k })).replaceAll(k, "").replace(/ style="[^"]*"/g, ""))).toBe(39);
  });
});

describe("baby cards: fields", () => {
  it("names the occasion from the project, else in the card's own words", () => {
    expect(babycardFields(sample, "gu", "bs-chunri").ceremony).toBe("શ્રીમંત");
    expect(babycardFields(sample, "en", "bs-kaathi").ceremony).toBe("Baby Welcome Party");
    expect(babycardFields({ ...sample, events: [{ ...sample.events[0], name: { en: "Seemantham" } }] }, "en", "bs-chunri").ceremony).toBe("Seemantham");
  });
  it("needs only one name", () => {
    const f = babycardFields(bare, "en", "bs-chunri");
    expect([f.names, f.honour]).toEqual(["Ria", "Honouring the mother-to-be"]);
  });
  it("gives the event day in India", () => {
    expect(babycardFields({ ...sample, events: [{ ...sample.events[0], startsAt: "2029-01-20T20:00:00.000Z" }] }, "en", "bs-panchang").isoDay).toBe("2029-01-21");
  });
});
