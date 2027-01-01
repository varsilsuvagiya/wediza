import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { WeddingSite } from "@/templates/engine/render";
import { resolveConfig } from "@/templates/engine/resolve";
import { siteLocales, templateConfigSchema, themeKeys, type SiteLocale, type WeddingData } from "@/templates/engine/types";
import { sampleForTheme } from "@/templates/sample";
import { bizcardFields } from "@/templates/sections/bizcard/fields";
import { bizcardKeys, hiddenBizcards, publicBizcards, type BizcardKey } from "@/templates/sections/bizcard/keys";
import { BizcardMock } from "@/templates/sections/bizcard/mock";
import { sampleBusinessFor } from "@/templates/sections/bizcard/sample";
import { bizcardStrings } from "@/templates/sections/bizcard/strings";
import { builtInThemes, themeMeta } from "@/templates/themes";

const site = (key: BizcardKey, data: WeddingData = sampleBusinessFor(key), locale: SiteLocale = "en") =>
  renderToStaticMarkup(createElement(WeddingSite, { config: resolveConfig(key, {}, (k) => builtInThemes[k]), data, locale, mode: "preview" }));
const text = (html: string) => html.replace(/<(style|script)[\s\S]*?<\/\1>/g, " ").replace(/<[^>]+>/g, " ").replace(/&amp;/g, "&").replace(/&#x27;/g, "'").replace(/\s+/g, " ");
/** Text without any spaces: a card may split a line or a date over several elements. */
const tight = (s: string) => s.replace(/\s+/g, "");
const holes = /undefined|\bnull\b|NaN|Invalid Date|\[object/;
/** Only the business name. */
const bare = (key: BizcardKey): WeddingData => ({ ...sampleBusinessFor(key), groom: { name: { en: "Zeal Works" } }, date: null, city: {}, invitation: {}, events: [], contacts: [], rsvp: { enabled: false, deadline: null }, business: undefined });
const extras = { category: "Paper goods", tagline: "Since 1987", owner: "Ila Shah", chiefGuest: "Jayesh Solanki", inauguration: "Lamp lighting at 11", offer: "20% off this week" };
const rich = (key: BizcardKey): WeddingData => ({ ...sampleBusinessFor(key), blessing: "॥ श्री ॥", business: { ...Object.fromEntries(Object.entries(extras).map(([k, v]) => [k, { en: v }])), logo: "/logo.png", website: "https://www.example.com/shop", socials: ["https://instagram.com/x", "javascript:alert(1)"] } });

describe("grand opening cards: registration", () => {
  it("are 33 hidden templates with a thumbnail and their own name", () => {
    expect(bizcardKeys).toHaveLength(33);
    for (const key of bizcardKeys) {
      expect(themeKeys).toContain(key);
      expect(publicBizcards.includes(key)).toBe(!hiddenBizcards.includes(key));
      expect(existsSync(`public/templates/bizcard/${key}/thumb.webp`), key).toBe(true);
      expect(templateConfigSchema.safeParse(builtInThemes[key]).success).toBe(true);
      expect(builtInThemes[key].sections.filter((s) => s.enabled).map((s) => [s.key, s.variant])).toEqual([["hero", "bizcard"]]);
      expect(sampleForTheme(key)).toEqual(sampleBusinessFor(key));
    }
    const names = themeKeys.map((k) => themeMeta[k].name);
    for (const key of bizcardKeys) expect(names.filter((n) => n === themeMeta[key].name), key).toHaveLength(1);
  });
});

describe.each(bizcardKeys)("grand opening card %s", (key) => {
  it.each(siteLocales)("prints the business, title, date, time and place in %s", (locale) => {
    const f = bizcardFields(sampleBusinessFor(key), locale);
    const out = text(site(key, undefined, locale));
    expect(out).not.toMatch(holes);
    for (const v of [f.name, f.ceremony, f.category, f.owner, f.date!.day, f.time, f.venue, f.address]) expect(tight(out)).toContain(tight(v));
  });

  it("prints every detail that is given, the logo too", () => {
    const html = site(key, rich(key));
    for (const v of Object.values(extras)) expect(tight(text(html)), v).toContain(tight(v));
    expect(tight(text(html))).toContain("॥श्री॥");
    expect(html).toContain('src="/logo.png"');
    expect(html).toContain('href="https://www.example.com/shop"');
    expect(html).not.toContain("javascript:");
  });

  it("works with nothing but the business name, and leaves no empty labels", () => {
    const html = site(key, bare(key));
    const out = text(html);
    expect(out).toContain("Zeal Works");
    expect(out).not.toMatch(holes);
    expect(out).not.toMatch(/Parmar|Sopan|Ahmedabad|2029/); // no sample data in a real project
    const s = bizcardStrings.en;
    for (const label of [s.chiefGuest, s.inauguratedBy, s.hosts, s.offer, s.when, s.where]) expect(out.toLowerCase()).not.toContain(label.toLowerCase());
    expect(html).not.toMatch(/<img[^>]+src=""/);
  });

  it("says nothing about a wedding, an engagement or a baby", () => {
    const all = siteLocales.map((l) => text(site(key, undefined, l))).join(" ");
    expect(all).not.toMatch(/wedding|engage|bride|groom|couple|\bbaby\b|shower|લગ્ન|સગાઈ|શ્રીમંત|विवाह|सगाई|गोद भराई/i);
  });

  it("uses only light art that exists, from its own folder", () => {
    for (const [u] of (site(key) + readFileSync(`src/templates/sections/bizcard/designs/${key}/card.css`, "utf8")).matchAll(/\/templates\/[\w/.-]+/g)) {
      expect(u.startsWith(`/templates/bizcard/${key}/`), u).toBe(true);
      expect(existsSync(`public${u}`), u).toBe(true);
    }
    const dir = `public/templates/bizcard/${key}`;
    expect(readdirSync(dir).reduce((n, f) => n + statSync(`${dir}/${f}`).size, 0)).toBeLessThan(450 * 1024);
  });

  it("has a small preview for the admin", () => {
    expect(renderToStaticMarkup(createElement(BizcardMock, { design: key }))).toContain(`data-card="${key}"`);
  });
});

describe("grand opening cards: each is its own design", () => {
  it("has its own colours, type and layout", () => {
    const distinct = (pick: (k: BizcardKey) => string) => new Set(bizcardKeys.map(pick)).size;
    expect(distinct((k) => JSON.stringify(builtInThemes[k].palette))).toBe(33);
    expect(distinct((k) => JSON.stringify(builtInThemes[k].typography))).toBe(33);
  });
});

describe("grand opening cards: fields", () => {
  const S = sampleBusinessFor("go-genda");
  it("names the occasion from the project, else in the card's own words", () => {
    expect(bizcardFields(S, "gu").ceremony).toBe("શુભ ઉદ્ઘાટન");
    expect(bizcardFields({ ...S, events: [{ ...S.events[0], name: { en: "Vastu Puja" } }] }, "en").ceremony).toBe("Vastu Puja");
  });
  it("lists only safe links, with readable names", () => {
    const f = bizcardFields(rich("go-genda"), "en");
    expect(f.website).toBe("example.com");
    expect(f.links.map((l) => l.label)).toEqual(["Website", "Instagram"]);
  });
});
