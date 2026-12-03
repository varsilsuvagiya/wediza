import { describe, expect, it } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { resolveConfig } from "@/templates/engine/resolve";
import { siteStrings } from "@/templates/engine/strings";
import { templateConfigSchema } from "@/templates/engine/types";
import { builtInThemes, themeMeta } from "@/templates/themes";
import { sampleWedding } from "@/templates/sample";
import { kesarTheme } from "@/templates/sections/kesar/theme";
import { kesarSections } from "@/templates/sections/kesar/registry";
import { eventArt, eventWhen, kesarStrings, ordinalDate } from "@/templates/sections/kesar/strings";
import type { SectionProps } from "@/templates/sections/shared";

const config = resolveConfig("kesar", {}, (k) => builtInThemes[k]);
const props = (data = sampleWedding, locale: "en" | "gu" | "hi" = "en"): SectionProps => ({ variant: "gulbahar", data, locale, t: siteStrings(locale), config, mode: "preview" });
const render = (key: keyof typeof kesarSections, p: SectionProps) => renderToStaticMarkup(createElement(kesarSections[key]!, p));

describe("Kesar", () => {
  it("has a valid config with the sage envelope opening", () => {
    expect(templateConfigSchema.safeParse(kesarTheme).success).toBe(true);
    expect(config).toMatchObject({ base: "kesar", motion: { intro: "sageenvelope" } });
    expect(themeMeta.kesar.name).toBe("Kesar");
  });

  it("puts Ganesh, the groom then the bride with their parents on the painted hero", () => {
    const hero = render("hero", props());
    expect(hero).toMatch(/<header id="hero"/);
    expect(hero).toContain("hero.webp");
    expect(hero).toContain("Shree Ganeshaya Namah");
    expect(hero).toMatch(/<h1[^>]*>Dhruv/);
    expect(hero.indexOf("S/o")).toBeLessThan(hero.indexOf("D/o"));
    expect(hero).toContain("D/o Smt. Nisha");
  });

  it("gives each event its illustrated scene and couple", () => {
    const html = render("timeline", props());
    const scenes = [...html.matchAll(/bg-(\w+)\.webp/g)].map((m) => m[1]);
    expect(scenes).toEqual(sampleWedding.events.map((e) => eventArt(e.kind)));
    expect([...html.matchAll(/couple-(\w+)\.webp/g)].map((m) => m[1])).toEqual(scenes);
    for (const e of sampleWedding.events) expect(html).toContain(e.name.en!);
  });

  it("formats event dates like the source", () => {
    expect(eventWhen("2026-12-11T20:00:00+05:30", "en")).toEqual({ date: "FRI · December 11, 2026", time: "08:00 PM" });
    expect(ordinalDate("2026-12-13", "en")).toBe("13th December 2026");
    expect(ordinalDate("2026-12-22", "en")).toBe("22nd December 2026");
  });

  it("renders the scratch card, awaiting, families, venue and footer; skips what has no data", () => {
    expect(render("countdown", props())).toContain("wzks-scratch");
    expect(render("welcome", props())).toContain("Awaiting Your Noble Presence");
    expect(render("family", props())).toContain("The Families");
    expect(render("venue", props())).toContain("https://maps.google.com/");
    expect(render("footer", props())).toContain("#DhruvKiKavya");
    const empty = { ...sampleWedding, date: "", events: [], venue: undefined, families: [] } as unknown as typeof sampleWedding;
    for (const key of ["countdown", "timeline", "family", "venue"] as const) expect(render(key, props(empty))).toBe("");
  });

  it("renders in Gujarati and Hindi with complete labels", () => {
    expect(render("timeline", props(sampleWedding, "gu"))).toContain(kesarStrings.gu.eventsTitle);
    expect(render("family", props(sampleWedding, "hi"))).toContain(kesarStrings.hi.families);
    const keys = Object.keys(kesarStrings.en).sort();
    for (const l of ["gu", "hi"] as const) expect(Object.keys(kesarStrings[l]).sort()).toEqual(keys);
  });
});
