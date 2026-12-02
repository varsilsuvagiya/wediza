import { describe, expect, it } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { resolveConfig } from "@/templates/engine/resolve";
import { siteStrings } from "@/templates/engine/strings";
import { templateConfigSchema } from "@/templates/engine/types";
import { builtInThemes, themeMeta } from "@/templates/themes";
import { sampleWedding } from "@/templates/sample";
import { vrindavanTheme } from "@/templates/sections/vrindavan/theme";
import { vrindavanSections } from "@/templates/sections/vrindavan/registry";
import { dayParts, eventArt, vrindavanStrings } from "@/templates/sections/vrindavan/strings";
import type { SectionProps } from "@/templates/sections/shared";

const config = resolveConfig("vrindavan", {}, (k) => builtInThemes[k]);
const props = (data = sampleWedding, locale: "en" | "gu" | "hi" = "en"): SectionProps => ({ variant: "gulbahar", data, locale, t: siteStrings(locale), config, mode: "preview" });
const render = (key: keyof typeof vrindavanSections, p: SectionProps) => renderToStaticMarkup(createElement(vrindavanSections[key]!, p));

describe("Vrindavan", () => {
  it("has a valid config with the Pichwai envelope opening", () => {
    expect(templateConfigSchema.safeParse(vrindavanTheme).success).toBe(true);
    expect(config).toMatchObject({ base: "vrindavan", motion: { intro: "pichwaienvelope" } });
    expect(themeMeta.vrindavan.name).toBe("Vrindavan");
  });

  it("writes live text on the erased cover and invitation cards", () => {
    const hero = render("hero", props());
    expect(hero).toMatch(/<header id="hero"/);
    expect(hero).toMatch(/<h1[^>]*>Dhruv/);
    expect(hero).toContain("card-cover.webp");
    expect(hero).toContain("#DhruvKiKavya");
    const inv = render("invitation", props());
    expect(inv).toContain("Daughter of Smt. Nisha");
    expect(inv).toContain("With the blessings of Lord Krishna");
    expect(inv.indexOf("Late Shri Ramesh")).toBeLessThan(inv.indexOf("Shri Rajesh Patel and family"));
    expect(inv.indexOf("Kavya")).toBeLessThan(inv.indexOf("Dhruv</p>"));
  });

  it("gives each event its painted card and lists its programme", () => {
    const html = render("timeline", props());
    expect([...html.matchAll(/card-(arrival|raas|haldi|fera)\.webp/g)].map((m) => m[1])).toEqual(sampleWedding.events.map((e) => eventArt(e.kind)));
    for (const e of sampleWedding.events) for (const item of e.program ?? []) expect(html).toContain(item.time);
  });

  it("formats day parts with English ordinals only", () => {
    expect(dayParts("2027-01-22T09:00:00+05:30", "en")).toMatchObject({ day: "22", suffix: "nd", weekday: "Friday", monthYear: "January, 2027" });
    expect(dayParts("2027-01-11T09:00:00+05:30", "en").suffix).toBe("th");
    expect(dayParts("2027-01-22T09:00:00+05:30", "hi").suffix).toBe("");
  });

  it("renders family, welcome, venue and footer, and nothing without data", () => {
    expect(render("family", props())).toContain("Sharing the Joy");
    const poem = render("welcome", props());
    expect(poem).toContain("card-poem.webp");
    expect(poem).toContain("Smt. Nisha");
    expect(render("venue", props())).toContain("https://maps.google.com/");
    expect(render("footer", props())).toContain("#DhruvKiKavya");
    const empty = { ...sampleWedding, date: "", events: [], venue: undefined, families: [], welcome: {} } as unknown as typeof sampleWedding;
    for (const key of ["countdown", "timeline", "family", "venue"] as const) expect(render(key, props(empty))).toBe("");
  });

  it("renders in Gujarati and Hindi with complete labels", () => {
    expect(render("timeline", props(sampleWedding, "gu"))).toContain(vrindavanStrings.gu.eventsTitle);
    expect(render("family", props(sampleWedding, "hi"))).toContain(vrindavanStrings.hi.sharingJoy);
    const keys = Object.keys(vrindavanStrings.en).sort();
    for (const l of ["gu", "hi"] as const) expect(Object.keys(vrindavanStrings[l]).sort()).toEqual(keys);
  });
});
