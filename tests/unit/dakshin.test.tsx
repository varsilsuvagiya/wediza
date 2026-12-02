import { describe, expect, it } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { resolveConfig } from "@/templates/engine/resolve";
import { siteStrings } from "@/templates/engine/strings";
import { motionSchema, templateConfigSchema } from "@/templates/engine/types";
import { builtInThemes, themeMeta } from "@/templates/themes";
import { sampleWedding } from "@/templates/sample";
import { dakshinTheme } from "@/templates/sections/dakshin/theme";
import { dakshinSections } from "@/templates/sections/dakshin/registry";
import { dakshinStrings, eventArt, initial, joinLine, seeded } from "@/templates/sections/dakshin/strings";
import type { SectionProps } from "@/templates/sections/shared";

const lookup = (k: keyof typeof builtInThemes) => builtInThemes[k];
const config = resolveConfig("dakshin", {}, lookup);
const props = (data = sampleWedding, locale: "en" | "gu" | "hi" = "en"): SectionProps => ({
  variant: "gulbahar",
  data,
  locale,
  t: siteStrings(locale),
  config,
  mode: "preview",
});
const render = (key: keyof typeof dakshinSections, p: SectionProps) => renderToStaticMarkup(createElement(dakshinSections[key]!, p));

describe("Dakshin", () => {
  it("has a valid config with the maroon envelope opening", () => {
    expect(templateConfigSchema.safeParse(dakshinTheme).success).toBe(true);
    expect(motionSchema.safeParse(dakshinTheme.motion).success).toBe(true);
    expect(config).toMatchObject({ base: "dakshin", motion: { intro: "maroonenvelope" }, typography: { display: "cinzel", body: "cormorant", hi: "tiro-devanagari" } });
    expect(themeMeta.dakshin.name).toBe("Dakshin");
    expect(new Set(dakshinTheme.sections.map((s) => s.variant))).toEqual(new Set(["dakshin"]));
  });

  it("renders the welcome with blessing, parents and both names, groom first", () => {
    const hero = render("hero", props());
    expect(hero).toMatch(/<header id="hero"/);
    expect(hero).toMatch(/<h1[^>]*>Dhruv weds Kavya<\/h1>/);
    expect(hero).toContain("|| Om Shree Ganeshaya Namah ||");
    expect(hero).toContain("वक्रतुण्ड");
    expect(hero).toContain("S/o Smt. Hema &amp; Shri Mahesh Shah");
    expect(hero).toContain("D/o Smt. Nisha &amp; Shri Rajesh Patel");
    expect(hero.indexOf("S/o")).toBeLessThan(hero.indexOf("D/o"));
  });

  it("falls back to the house invitation line when the project has none", () => {
    const data = { ...sampleWedding, invitation: {} } as typeof sampleWedding;
    expect(render("hero", props(data))).toContain(dakshinStrings.en.requestHonor);
    expect(render("hero", props())).toContain("request the honour of your presence");
  });

  it("gives every event an illustrated card that matches its kind", () => {
    const html = render("timeline", props());
    const arts = [...html.matchAll(/data-art="([a-z]+)"/g)].map((m) => m[1]);
    expect(arts).toEqual(sampleWedding.events.map((e, i) => eventArt(e.kind, i)));
    expect(arts).toEqual(["mehndi", "sangeet", "haldi", "wedding", "wedding"]);
    expect(html).toContain("/templates/dakshin/event-haldi.webp");
    expect(html).toContain("/templates/dakshin/couple-sangeet.webp");
    for (const e of sampleWedding.events) for (const item of e.program ?? []) expect(html).toContain(item.time);
  });

  it("words the invitation by time of day, and the ceremony as sacred", () => {
    const s = dakshinStrings.en;
    expect(joinLine({ kind: "haldi", startsAt: "2027-01-22T09:00:00+05:30" }, s)).toBe(s.joinMorning);
    expect(joinLine({ kind: "mehndi", startsAt: "2027-01-21T14:00:00+05:30" }, s)).toBe(s.joinAfternoon);
    expect(joinLine({ kind: "garba", startsAt: "2027-01-21T20:00:00+05:30" }, s)).toBe(s.joinEvening);
    expect(joinLine({ kind: "ceremony", startsAt: "2027-01-23T09:00:00+05:30" }, s)).toBe(s.joinSacred);
    expect(joinLine({ kind: "custom", startsAt: null }, s)).toBe(s.joinEvening);
  });

  it("cycles artwork for custom events", () => {
    expect([0, 1, 2, 3, 4].map((i) => eventArt("custom", i))).toEqual(["haldi", "mehndi", "sangeet", "wedding", "haldi"]);
  });

  it("lists dress codes and colours, and hides the wardrobe when there are none", () => {
    const html = render("dresscode", props());
    expect(html).toContain('id="dresscode"');
    expect(html).toContain("Wardrobe Guide");
    for (const e of sampleWedding.events.filter((x) => x.dressCode)) expect(html).toContain(e.dressCode!.replace(/&/g, "&amp;"));
    const none = { ...sampleWedding, events: sampleWedding.events.map((e) => ({ ...e, dressCode: null, colors: [] })) } as typeof sampleWedding;
    expect(render("dresscode", props(none))).toBe("");
  });

  it("shows closing words and family groups, the venue and a dated footer", () => {
    const family = render("family", props());
    expect(family).toContain("Awaiting Your Noble Presence");
    expect(family).toContain("Patel family");
    const venue = render("venue", props());
    expect(venue).toContain("Laxmi Vilas Gardens");
    expect(venue).toContain("https://maps.google.com/");
    const footer = render("footer", props());
    expect(footer).toContain("21 – 24 January 2027");
    expect(footer).toContain("#DhruvKiKavya");
  });

  it("drops unsafe map links", () => {
    const data = { ...sampleWedding, venue: { name: "Hall", address: "Road", mapsUrl: "javascript:alert(1)" }, events: sampleWedding.events.map((e) => ({ ...e, mapsUrl: null })) } as unknown as typeof sampleWedding;
    const html = render("venue", props(data));
    expect(html).not.toContain("javascript:");
    expect(html).not.toContain("<a ");
  });

  it("renders in Gujarati and Hindi", () => {
    expect(render("timeline", props(sampleWedding, "gu"))).toContain(dakshinStrings.gu.eventsTitle);
    expect(render("hero", props(sampleWedding, "hi"))).toContain(dakshinStrings.hi.invocation);
    expect(render("family", props(sampleWedding, "hi"))).toContain(dakshinStrings.hi.awaiting);
  });

  it("returns null for sections without data", () => {
    const empty = { ...sampleWedding, date: "", events: [], venue: undefined, families: [], closing: {} } as unknown as typeof sampleWedding;
    const p = props(empty);
    for (const key of ["countdown", "timeline", "dresscode", "family", "venue"] as const) expect(render(key, p)).toBe("");
    expect(render("hero", p)).toContain('id="hero"');
  });

  it("renders long names", () => {
    const long = "Abcdefghijklmnopqrstuvwxyzabcdefghij";
    const data = { ...sampleWedding, groom: { ...sampleWedding.groom, name: { en: long } } } as typeof sampleWedding;
    for (const key of ["hero", "footer"] as const) expect(render(key, props(data))).toContain(long);
  });

  it("has a complete label set in every language and stable decorations", () => {
    const keys = Object.keys(dakshinStrings.en).sort();
    expect(Object.keys(dakshinStrings.gu).sort()).toEqual(keys);
    expect(Object.keys(dakshinStrings.hi).sort()).toEqual(keys);
    for (const l of ["en", "gu", "hi"] as const) for (const v of Object.values(dakshinStrings[l])) expect(v.trim()).not.toBe("");
    expect(seeded(3, 1)).toBe(seeded(3, 1));
    expect(seeded(3, 1)).toBeGreaterThanOrEqual(0);
    expect(seeded(3, 1)).toBeLessThan(1);
    expect(render("hero", props())).toBe(render("hero", props()));
    expect(initial(" ધ્રુવ")).toBe("ધ્રુ");
  });
});
