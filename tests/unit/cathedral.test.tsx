import { describe, expect, it } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { resolveConfig } from "@/templates/engine/resolve";
import { siteStrings } from "@/templates/engine/strings";
import { motionSchema, templateConfigSchema } from "@/templates/engine/types";
import { builtInThemes, themeMeta } from "@/templates/themes";
import { sampleWedding } from "@/templates/sample";
import { cathedralTheme } from "@/templates/sections/cathedral/theme";
import { cathedralSections } from "@/templates/sections/cathedral/registry";
import { cathedralStrings, initial, weekdayOf } from "@/templates/sections/cathedral/strings";
import { buildIcs } from "@/templates/sections/cathedral/ics";
import type { SectionProps } from "@/templates/sections/shared";

const lookup = (k: keyof typeof builtInThemes) => builtInThemes[k];
const config = resolveConfig("cathedral", {}, lookup);
const props = (data = sampleWedding, locale: "en" | "gu" | "hi" = "en"): SectionProps => ({
  variant: "shwet",
  data,
  locale,
  t: siteStrings(locale),
  config,
  mode: "preview",
});
const render = (key: keyof typeof cathedralSections, p: SectionProps) => renderToStaticMarkup(createElement(cathedralSections[key]!, p));
const photos = (n: number) => Array.from({ length: n }, (_, i) => ({ url: `https://example.com/p${i}.jpg`, alt: `caption ${i}` }));

describe("Cathedral", () => {
  it("has a valid config with the black envelope opening", () => {
    expect(templateConfigSchema.safeParse(cathedralTheme).success).toBe(true);
    expect(motionSchema.safeParse(cathedralTheme.motion).success).toBe(true);
    expect(config).toMatchObject({ base: "cathedral", motion: { intro: "noirenvelope" }, typography: { display: "playfair", script: "great-vibes" } });
    expect(themeMeta.cathedral.name).toBe("Cathedral");
    expect(new Set(cathedralTheme.sections.map((s) => s.variant))).toEqual(new Set(["cathedral"]));
  });

  it("renders data-driven sections with the expected ids", () => {
    const p = props();
    const hero = render("hero", p);
    expect(hero).toMatch(/<header id="hero"/);
    expect(hero).toMatch(/<h1[^>]*>[\s\S]*<\/h1>/);
    expect(hero).toContain("Dhruv");
    expect(hero).toContain("Kavya");
    expect(hero).toContain("Together with their families");
    expect(hero.indexOf("Dhruv")).toBeLessThan(hero.indexOf("Kavya"));
    expect(render("invitation", p)).toContain("A Promise");
    expect(render("invitation", p)).toContain("Saturday · 23 January 2027");
    expect(render("countdown", p)).toContain("The Countdown Begins");
    expect(render("timeline", p)).toContain('id="timeline"');
    expect(render("venue", p)).toContain('id="venue"');
    expect(render("footer", p)).toContain("<footer");
    expect(render("gallery", p)).toBe("");
  });

  it("alternates light and dark blocks for events, one per event", () => {
    const html = render("timeline", props());
    const blocks = html.match(/<section[^>]*wzc-(paper|ink)[^>]*>/g) ?? [];
    expect(blocks).toHaveLength(sampleWedding.events.length);
    expect(blocks.map((b) => (b.includes("wzc-ink") ? "ink" : "paper"))).toEqual(sampleWedding.events.map((_, i) => (i % 2 ? "ink" : "paper")));
    for (const e of sampleWedding.events) expect(html).toContain((e.name.en ?? "").replace("&", "&amp;"));
    expect(html).toContain("Add To Calendar");
  });

  it("shows photographs in black and white and drops non-https URLs", () => {
    const data = {
      ...sampleWedding,
      heroImage: "https://example.com/hero.jpg",
      gallery: [...photos(2), { url: "http://example.com/insecure.jpg" }],
      events: sampleWedding.events.map((e, i) => ({ ...e, image: i === 0 ? "https://example.com/e.jpg" : null, mapsUrl: i === 0 ? "javascript:alert(1)" : e.mapsUrl })),
    } as unknown as typeof sampleWedding;
    const p = props(data);
    expect(render("hero", p)).toContain('data-treatment="bw"');
    expect(render("hero", p)).toContain("hero.jpg");
    const gallery = render("gallery", p);
    expect(gallery).toContain("p0.jpg");
    expect(gallery).toContain("caption 1");
    expect(gallery).not.toContain("insecure.jpg");
    const timeline = render("timeline", p);
    expect(timeline).toContain("e.jpg");
    expect(timeline).not.toContain("javascript:");
    expect(render("footer", p)).toContain("p1.jpg");
  });

  it("honours a per-project photo treatment", () => {
    const data = { ...sampleWedding, heroImage: "https://example.com/hero.jpg", photoTreatment: { default: "original", byUrl: {} } } as unknown as typeof sampleWedding;
    expect(render("hero", props(data))).toContain('data-treatment="original"');
  });

  it("stacks at most six polaroids and lays the rest out flat", () => {
    const data = { ...sampleWedding, gallery: photos(9) } as unknown as typeof sampleWedding;
    const html = render("gallery", props(data));
    expect((html.match(/class="wzc-polaroid /g) ?? []).length).toBe(6);
    expect((html.match(/wzc-polaroid-flat/g) ?? []).length).toBe(3);
    expect(html).toContain("Moments we hold dear");
  });

  it("renders in Gujarati and Hindi", () => {
    expect(render("invitation", props(sampleWedding, "gu"))).toContain(cathedralStrings.gu.promise);
    expect(render("countdown", props(sampleWedding, "hi"))).toContain(cathedralStrings.hi.countdownTitle);
    expect(render("hero", props(sampleWedding, "hi"))).toContain(cathedralStrings.hi.request);
  });

  it("returns null for sections without data", () => {
    const empty = { ...sampleWedding, date: "", events: [], venue: undefined, gallery: [] } as unknown as typeof sampleWedding;
    const p = props(empty);
    for (const key of ["countdown", "timeline", "venue", "gallery"] as const) expect(render(key, p)).toBe("");
    expect(render("hero", p)).toContain('id="hero"');
  });

  it("renders long names", () => {
    const long = "Abcdefghijklmnopqrstuvwxyzabcdefghij";
    const data = { ...sampleWedding, groom: { ...sampleWedding.groom, name: { en: long } } } as typeof sampleWedding;
    for (const key of ["hero", "invitation", "footer"] as const) expect(render(key, props(data))).toContain(long);
  });

  it("has a complete label set in every language", () => {
    const keys = Object.keys(cathedralStrings.en).sort();
    expect(Object.keys(cathedralStrings.gu).sort()).toEqual(keys);
    expect(Object.keys(cathedralStrings.hi).sort()).toEqual(keys);
    for (const l of ["en", "gu", "hi"] as const) for (const v of Object.values(cathedralStrings[l])) expect(v.trim()).not.toBe("");
  });

  it("derives seal initials and weekdays", () => {
    expect(initial("Meera")).toBe("M");
    expect(initial(" આરવ")).toBe("આ");
    expect(initial("")).toBe("");
    expect(weekdayOf("2027-01-23", "en")).toBe("Saturday");
  });
});

describe("Cathedral calendar file", () => {
  const base = { uid: "e1@wediza", title: "Wedding, Ceremony; Main", start: "2027-01-23T13:00:00.000Z", location: "Hall, Road", description: "Line one\nLine two" };
  const now = new Date("2026-12-02T10:00:00Z");

  it("builds a CRLF iCalendar with escaped text and a default three hour end", () => {
    const ics = buildIcs(base, now)!;
    expect(ics.startsWith("BEGIN:VCALENDAR\r\n")).toBe(true);
    expect(ics.endsWith("END:VCALENDAR\r\n")).toBe(true);
    expect(ics).toContain("DTSTART:20270123T130000Z");
    expect(ics).toContain("DTEND:20270123T160000Z");
    expect(ics).toContain("DTSTAMP:20261202T100000Z");
    expect(ics).toContain("SUMMARY:Wedding\\, Ceremony\\; Main");
    expect(ics).toContain("LOCATION:Hall\\, Road");
    expect(ics).toContain("DESCRIPTION:Line one\\nLine two");
  });

  it("uses the end time only when it is after the start", () => {
    expect(buildIcs({ ...base, end: "2027-01-23T14:30:00.000Z" }, now)).toContain("DTEND:20270123T143000Z");
    expect(buildIcs({ ...base, end: "2027-01-23T12:00:00.000Z" }, now)).toContain("DTEND:20270123T160000Z");
  });

  it("returns null for an invalid start", () => {
    expect(buildIcs({ ...base, start: "not a date" }, now)).toBeNull();
  });
});
