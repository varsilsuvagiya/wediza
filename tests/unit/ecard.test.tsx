import { existsSync, readFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { designKeys } from "@/components/marketing/invitation-mock";
import { WeddingSite } from "@/templates/engine/render";
import { resolveConfig } from "@/templates/engine/resolve";
import { siteLocales, templateConfigSchema, themeKeys, type SiteLocale, type WeddingData } from "@/templates/engine/types";
import { sampleForTheme } from "@/templates/sample";
import { cardFields, fit } from "@/templates/sections/ecard/fields";
import { fontNames } from "@/templates/sections/ecard/fonts";
import { ecardKeys, hiddenEcards, publicEcards, type EcardKey } from "@/templates/sections/ecard/keys";
import { EcardMock } from "@/templates/sections/ecard/mock";
import { sampleEngagement as sample } from "@/templates/sections/ecard/sample";
import { builtInThemes, themeMeta } from "@/templates/themes";
import en from "../../messages/en.json";
import gu from "../../messages/gu.json";
import hi from "../../messages/hi.json";

const site = (key: EcardKey, data: WeddingData = sample, locale: SiteLocale = "en") =>
  renderToStaticMarkup(createElement(WeddingSite, { config: resolveConfig(key, {}, (k) => builtInThemes[k]), data, locale, mode: "preview" }));
const text = (html: string) => html.replace(/<(style|script)[\s\S]*?<\/\1>/g, " ").replace(/<[^>]+>/g, " ").replace(/&amp;/g, "&").replace(/&#x27;/g, "'").replace(/\s+/g, " ");
const holes = /undefined|\bnull\b|NaN|Invalid Date|\[object/;
/** Only two names. */
const bare: WeddingData = { ...sample, groom: { name: { en: "Om" } }, bride: { name: { en: "Ria" } }, date: null, city: {}, invitation: {}, events: [], families: [], contacts: [], rsvp: { enabled: false, deadline: null } };

describe("eCards: registration", () => {
  it("are templates, and public ones have a thumbnail and a name in every language", () => {
    for (const key of ecardKeys) {
      expect(themeKeys).toContain(key);
      expect(designKeys as readonly string[]).not.toContain(key);
      expect(publicEcards.includes(key)).toBe(!hiddenEcards.includes(key));
      expect(existsSync(`public/templates/ecard/${key}/thumb.webp`)).toBe(true);
      for (const m of [en, gu, hi]) expect((m.designs.cards as Record<string, { name: string; style: string }>)[key]?.style).toBeTruthy();
      expect(templateConfigSchema.safeParse(builtInThemes[key]).success).toBe(true);
      expect(builtInThemes[key].sections.filter((s) => s.enabled).map((s) => s.key)).toEqual(["hero"]);
      expect(sampleForTheme(key)).toBe(sample);
    }
    expect(new Set(ecardKeys.map((k) => themeMeta[k].name)).size).toBe(ecardKeys.length);
  });
});

describe.each(ecardKeys)("eCard %s", (key) => {
  it.each(siteLocales)("prints the couple, date, time and venue in %s", (locale) => {
    const f = cardFields(sample, locale);
    const out = text(site(key, sample, locale));
    expect(out).not.toMatch(holes);
    for (const v of [f.first, f.second, f.ceremony, f.date!.day, f.time, f.venue]) expect(out).toContain(v);
  });

  it("works with nothing but two names", () => {
    const out = text(site(key, bare));
    expect(out).toContain("Om");
    expect(out).toContain("Ria");
    expect(out).not.toMatch(holes);
  });

  it("does not leak sample data into a real project", () => {
    expect(text(site(key, bare))).not.toMatch(/Vivaan|Anaya|Desai|Mehta|Lakshmi|Vadodara/);
  });

  it("uses only art that exists, from its own folder", () => {
    const urls = [...site(key).matchAll(/\/templates\/[\w/.-]+/g)].map((m) => m[0]);
    for (const u of urls) {
      expect(u.startsWith(`/templates/ecard/${key}/`)).toBe(true);
      expect(existsSync(`public${u}`)).toBe(true);
    }
  });

  it("has a small preview for the admin", () => {
    expect(renderToStaticMarkup(createElement(EcardMock, { design: key }))).toContain(`data-card="${key}"`);
  });
});

describe("eCards: each is its own design", () => {
  it("has its own colours, type and layout", () => {
    const distinct = (pick: (k: EcardKey) => string) => new Set(ecardKeys.map(pick)).size;
    expect(distinct((k) => JSON.stringify(builtInThemes[k].palette))).toBe(ecardKeys.length);
    expect(distinct((k) => JSON.stringify(builtInThemes[k].typography))).toBe(ecardKeys.length);
    // Same couple, different markup once the design's own key is taken out.
    expect(distinct((k) => renderToStaticMarkup(createElement(EcardMock, { design: k })).replaceAll(k, "").replace(/ style="[^"]*"/g, ""))).toBe(ecardKeys.length);
  });
});

describe("eCards: fields", () => {
  it("leaves the time out when none was entered", () => {
    expect(cardFields({ ...sample, events: [{ ...sample.events[0], startsAt: "2029-02-11T00:00:00+05:30" }] }, "en").time).toBe("");
  });
  it("puts the bride first when asked", () => {
    expect(cardFields({ ...sample, brideFirst: true }, "en").first).toBe("Anaya");
  });
  it("makes long names smaller, counting whole Gujarati letters", () => {
    expect(fit("Om", 8)["--fit"]).toBe("1");
    expect(Number(fit("સિદ્ધાર્થરાજસિંહ", 6)["--fit"])).toBeLessThan(1);
    expect(fit("વિવાન", 3)["--fit"]).toBe("1");
  });
  it("adds the city once, whatever language the address is typed in", () => {
    expect(cardFields(sample, "gu").address).toBe("Gotri Road, Vadodara");
    expect(cardFields({ ...sample, events: [{ ...sample.events[0], address: "Gotri Road" }] }, "gu").address).toBe("Gotri Road, વડોદરા");
  });
  it("names the same fonts as the font file", () => {
    const css = readFileSync("src/fonts/templates.css", "utf8");
    for (const [key, name] of Object.entries(fontNames)) expect(css).toContain(`--wf-${key}: "${name}"`);
  });
});
