import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { WeddingSite } from "@/templates/engine/render";
import { resolveConfig } from "@/templates/engine/resolve";
import { siteLocales, templateConfigSchema, themeKeys, type SiteLocale, type WeddingData } from "@/templates/engine/types";
import { sampleForTheme } from "@/templates/sample";
import { birthcardFields } from "@/templates/sections/birthcard/fields";
import { birthcardKeys, genderOf, hiddenBirthcards, publicBirthcards, type BirthcardKey } from "@/templates/sections/birthcard/keys";
import { BirthcardMock } from "@/templates/sections/birthcard/mock";
import { sampleBirthFor } from "@/templates/sections/birthcard/sample";
import { birthcardStrings } from "@/templates/sections/birthcard/strings";
import { builtInThemes, themeMeta } from "@/templates/themes";

const site = (key: BirthcardKey, data: WeddingData = sampleBirthFor(key), locale: SiteLocale = "en") =>
  renderToStaticMarkup(createElement(WeddingSite, { config: resolveConfig(key, {}, (k) => builtInThemes[k]), data, locale, mode: "preview" }));
const text = (html: string) => html.replace(/<(style|script)[\s\S]*?<\/\1>/g, " ").replace(/<[^>]+>/g, " ").replace(/&amp;/g, "&").replace(/&#x27;/g, "'").replace(/\s+/g, " ");
/** Text without any spaces: a card may split a line or a date over several elements. */
const tight = (s: string) => s.replace(/\s+/g, "");
const count = (all: string, part: string) => tight(all).split(tight(part)).length - 1;
const holes = /undefined|\bnull\b|NaN|Invalid Date|\[object|TODO/;
/** Only the birth date: no facts, no party. */
const bare = (key: BirthcardKey): WeddingData => ({ ...sampleBirthFor(key), groom: { name: {} }, city: {}, invitation: {}, events: [], contacts: [], birth: undefined });
const rich = (key: BirthcardKey): WeddingData => ({ ...sampleBirthFor(key), heroImage: "/baby.jpg", blessing: "॥ श्री ॥", grandparents: { en: "Ila and Ramesh Joshi" } });
/** Cards whose design has a place for a photo (docs: inventory). */
const photoCards: BirthcardKey[] = ["bb-neelambar", "bb-gubbaro", "bb-orado", "bb-meghdhanush", "bb-nakshatra", "bb-udaan", "bb-pagla", "bb-pehlo-ank", "bb-rajkumari", "bb-chandrika", "bb-sasli", "bb-ramtu-ghar", "bb-gulistan", "bb-chhabi"];

describe("birth cards: registration", () => {
  it("are 20 boy and 20 girl templates with a thumbnail and their own name", () => {
    expect(birthcardKeys).toHaveLength(40);
    expect(birthcardKeys.filter((k) => genderOf(k) === "boy")).toHaveLength(20);
    expect(birthcardKeys.filter((k) => genderOf(k) === "girl")).toHaveLength(20);
    const names = themeKeys.map((k) => themeMeta[k].name);
    for (const key of birthcardKeys) {
      expect(themeKeys).toContain(key);
      expect(publicBirthcards.includes(key)).toBe(!hiddenBirthcards.includes(key));
      expect(existsSync(`public/templates/birthcard/${key}/thumb.webp`), key).toBe(true);
      expect(templateConfigSchema.safeParse(builtInThemes[key]).success).toBe(true);
      expect(builtInThemes[key].sections.filter((s) => s.enabled).map((s) => [s.key, s.variant])).toEqual([["hero", "birthcard"]]);
      expect(sampleForTheme(key)).toEqual(sampleBirthFor(key));
      expect(names.filter((n) => n === themeMeta[key].name), key).toHaveLength(1);
      expect(themeMeta[key].style, key).not.toBe("TODO");
    }
  });
  it("have their own colours and type", () => {
    const distinct = (pick: (k: BirthcardKey) => string) => new Set(birthcardKeys.map(pick)).size;
    expect(distinct((k) => JSON.stringify(builtInThemes[k].palette))).toBe(40);
    expect(distinct((k) => JSON.stringify(builtInThemes[k].typography))).toBe(40);
  });
});

describe.each(birthcardKeys)("birth card %s", (key) => {
  it.each(siteLocales)("prints the baby, the birth, its facts, the parents and the party in %s", (locale) => {
    const f = birthcardFields(sampleBirthFor(key), locale, key);
    const out = text(site(key, undefined, locale));
    expect(out).not.toMatch(holes);
    for (const v of [f.title, f.kicker, f.born!.day, f.born!.month, f.born!.year, ...f.facts.map((x) => x.value), f.parents, f.message, f.event!.title, f.event!.date!.day, f.event!.date!.month, f.event!.time, f.event!.venue, f.event!.address]) expect(tight(out), v).toContain(tight(v));
  });

  it("prints everything given, each once, and the photo where the design has a place for it", () => {
    const html = site(key, rich(key));
    const out = text(html);
    const f = birthcardFields(rich(key), "en", key);
    for (const v of ["॥ श्री ॥", f.grandparents, f.parents, f.message, f.event!.venue, ...f.facts.map((x) => x.value)]) expect(count(out, v), v).toBe(1);
    expect(html.includes('src="/baby.jpg"')).toBe(photoCards.includes(key));
  });

  it("works with nothing but the birth date: no empty labels", () => {
    const html = site(key, bare(key));
    const out = text(html);
    const s = birthcardStrings.en;
    expect(tight(out)).toContain(tight(s[genderOf(key)]));
    expect(out).toContain("14");
    expect(out).not.toMatch(holes);
    expect(out).not.toMatch(/Amrakunj|Ahmedabad|December|\bkg\b/); // no sample data in a real project
    for (const label of [s.time, s.weight, s.length, s.grandparents, s.celebration, s.where, s.when]) expect(out, label).not.toMatch(new RegExp(`\\b${label}\\b`, "i"));
    expect(html).not.toMatch(/<img[^>]+src=""/);
  });

  it("never prints the baby's name, even when the project has one", () => {
    const html = site(key, { ...rich(key), groom: { ...sampleBirthFor(key).groom, name: { en: "Zorawar" } } });
    expect(html).not.toContain("Zorawar");
    expect(tight(text(html))).toContain(tight(birthcardStrings.en[genderOf(key)]));
  });

  it("works with one fact only", () => {
    const out = text(site(key, { ...sampleBirthFor(key), birth: { weight: { en: "2.9 kg" } } }));
    expect(count(out, "2.9 kg")).toBe(1);
    expect(out).not.toMatch(new RegExp(`\\b${birthcardStrings.en.length}\\b`));
  });

  it("follows the project's own choice of gender", () => {
    const other = genderOf(key) === "boy" ? "girl" : "boy";
    const out = text(site(key, { ...sampleBirthFor(key), birth: { gender: other } }));
    expect(tight(out)).toContain(tight(birthcardStrings.en[other]));
    expect(out).not.toMatch(genderOf(key) === "boy" ? /\b(boy|son|prince|his)\b/i : /\b(girl|daughter|princess|her)\b/i);
  });

  it("says nothing about a wedding, a shower or a business", () => {
    const all = siteLocales.map((l) => text(site(key, undefined, l))).join(" ");
    expect(all).not.toMatch(/wedding|engage|bride|groom|couple|shower|opening|reveal|લગ્ન|સગાઈ|શ્રીમંત|ઉદ્ઘાટન|विवाह|सगाई|गोद भराई|उद्घाटन/i);
  });

  it("uses only light art that exists, from its own folder", () => {
    for (const [u] of (site(key) + readFileSync(`src/templates/sections/birthcard/designs/${key}/card.css`, "utf8")).matchAll(/\/templates\/[\w/.-]+/g)) {
      expect(u.startsWith(`/templates/birthcard/${key}/`), u).toBe(true);
      expect(existsSync(`public${u}`), u).toBe(true);
    }
    const dir = `public/templates/birthcard/${key}`;
    expect(readdirSync(dir).reduce((n, f) => n + statSync(`${dir}/${f}`).size, 0)).toBeLessThan(450 * 1024);
  });

  it("has a small preview for the admin", () => {
    expect(renderToStaticMarkup(createElement(BirthcardMock, { design: key }))).toContain(`data-card="${key}"`);
  });
});

describe("birth cards: fields", () => {
  const S = sampleBirthFor("bb-pagla");
  it("never mixes the birth date and the party date", () => {
    const f = birthcardFields(S, "en", "bb-pagla");
    expect([f.born!.day, f.born!.month, f.event!.date!.day, f.event!.date!.month]).toEqual(["14", "November", "6", "December"]);
    expect(birthcardFields({ ...S, events: [] }, "en", "bb-pagla").event).toBeNull();
  });
  it("shows links only with a party", () => {
    const f = birthcardFields({ ...S, events: [], venue: { name: "Home", address: "Surat", mapsUrl: "https://maps.google.com/x" } }, "en", "bb-pagla");
    expect([f.mapsUrl, f.contacts]).toEqual([null, []]);
  });
  it("reads the time of birth as India time and leaves out an unusable one", () => {
    expect(birthcardFields(S, "en", "bb-pagla")).toMatchObject({ bornTime: "6:42 am", clock: { h: 6, m: 42 } });
    expect(birthcardFields({ ...S, birth: { time: "soon" } }, "en", "bb-pagla").facts).toEqual([]);
  });
});
