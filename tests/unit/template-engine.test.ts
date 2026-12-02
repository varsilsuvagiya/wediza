import { describe, expect, it } from "vitest";
import { buildOverrides } from "@/templates/engine/diff";
import { normalizeSections, resolveConfig } from "@/templates/engine/resolve";
import { overridesSchema, sectionKeys, templateConfigSchema, themeKeys } from "@/templates/engine/types";
import { builtInThemes } from "@/templates/themes";
import { isPatola } from "@/templates/kankotri/patola";
import { isEmerald } from "@/templates/kankotri/emerald";

const lookup = (k: (typeof themeKeys)[number]) => builtInThemes[k];

describe("built-in themes", () => {
  it.each(themeKeys)("%s is a valid config with every section exactly once", (key) => {
    const cfg = builtInThemes[key];
    expect(templateConfigSchema.safeParse(cfg).success).toBe(true);
    expect(cfg.sections.map((s) => s.key).sort()).toEqual([...sectionKeys].sort());
  });

  it("scrolling themes differ in more than colour", () => {
    const scroll = themeKeys.filter((k) => (builtInThemes[k].layout ?? "scroll") === "scroll");
    const heroes = new Set(scroll.map((k) => builtInThemes[k].sections.find((s) => s.key === "hero")!.variant));
    // A typeface may be shared (Bellissimo keeps its source Cormorant Garamond), the pairing may not.
    const fonts = new Set(scroll.map((k) => `${builtInThemes[k].typography.display}/${builtInThemes[k].typography.body}/${builtInThemes[k].typography.script}`));
    const orders = new Set(themeKeys.map((k) => builtInThemes[k].sections.map((s) => s.key).join(",")));
    expect(heroes.size).toBe(scroll.length);
    expect(fonts.size).toBe(scroll.length);
    expect(orders.size).toBe(themeKeys.length);
  });

  it("Mahal is a storybook with a wax-seal opening, and layout can be mixed", () => {
    expect(resolveConfig("mahal", {}, lookup)).toMatchObject({ layout: "storybook", motion: { intro: "seal" } });
    expect(resolveConfig("shwet", {}, lookup).layout).toBe("scroll");
    expect(resolveConfig("shwet", { layout: "storybook" }, lookup).layout).toBe("storybook");
    expect(resolveConfig("mahal", { layout: "scroll" }, lookup).layout).toBe("scroll");
  });

  it("Toran has the header menu and invite opening; nav can be toggled per project", () => {
    expect(resolveConfig("toran", {}, lookup)).toMatchObject({ nav: true, motion: { intro: "invite" } });
    expect(resolveConfig("toran", { nav: false }, lookup).nav).toBe(false);
    expect(resolveConfig("shwet", {}, lookup).nav).toBe(false);
  });
});

describe("Patola", () => {
  it("opens on the loom, enters with the weave wipe and uses Gloock + Rasa", () => {
    expect(resolveConfig("patola", {}, lookup)).toMatchObject({
      layout: "scroll",
      nav: false,
      motion: { intro: "loom", preset: "weave" },
      typography: { display: "gloock", body: "rasa", gu: "rasa", hi: "tiro-devanagari" },
      background: { pattern: "none", frame: "none" },
    });
  });

  it("uses only its own variant, so unused sections fall back to Kesariya when enabled", () => {
    expect(new Set(builtInThemes.patola.sections.map((s) => s.variant))).toEqual(new Set(["patola"]));
    const on = builtInThemes.patola.sections.filter((s) => s.enabled).map((s) => s.key);
    expect(on).toEqual(["hero", "invitation", "couple", "countdown", "timeline", "venue", "gallery", "rsvp", "contact", "footer"]);
  });

  it("switches the Kankotri style only for Patola designs", () => {
    expect(isPatola(resolveConfig("patola", {}, lookup))).toBe(true);
    expect(isPatola(resolveConfig("toran", {}, lookup))).toBe(false);
    // A Patola hero on another base keeps the matching Kankotri.
    const sections = builtInThemes.shwet.sections.map((s) => (s.key === "hero" ? { ...s, variant: "patola" as const } : s));
    expect(isPatola(resolveConfig("shwet", { sections }, lookup))).toBe(true);
    // The new motion values are valid per-project overrides.
    expect(overridesSchema.safeParse({ motion: { preset: "weave", intro: "loom" } }).success).toBe(true);
  });
});

describe("Emerald Mahal", () => {
  it("opens through the Mughal arch with Prata and Jost", () => {
    expect(resolveConfig("emerald", {}, lookup)).toMatchObject({
      layout: "scroll",
      motion: { intro: "arch" },
      typography: { display: "prata", body: "jost", gu: "hind-vadodara", hi: "hind" },
      palette: { bg: "#F8F3E8", accent: "#064E3B", accent2: "#D6B46A", text: "#252820" },
    });
  });
  it("switches the Kankotri style only for Emerald designs", () => {
    expect(isEmerald(resolveConfig("emerald", {}, lookup))).toBe(true);
    expect(isEmerald(resolveConfig("rajwada", {}, lookup))).toBe(false);
    expect(isPatola(resolveConfig("emerald", {}, lookup))).toBe(false);
  });
});

describe("resolveConfig", () => {
  it("returns the base unchanged with no overrides", () => {
    const r = resolveConfig("shwet", {}, lookup);
    expect(r.palette).toEqual(builtInThemes.shwet.palette);
    expect(r.sections).toEqual(builtInThemes.shwet.sections);
    expect(r.base).toBe("shwet");
  });

  it("combines elements from different templates", () => {
    const sections = builtInThemes.shwet.sections.map((s) => (s.key === "hero" ? { ...s, variant: "rajwada" as const } : s));
    const r = resolveConfig("shwet", { typographyFrom: "gulbahar", backgroundFrom: "kesariya", motionFrom: "noor", sections }, lookup);
    expect(r.sections.find((s) => s.key === "hero")!.variant).toBe("rajwada");
    expect(r.typography).toEqual(builtInThemes.gulbahar.typography);
    expect(r.background).toEqual(builtInThemes.kesariya.background);
    expect(r.motion).toEqual(builtInThemes.noor.motion);
    expect(r.palette).toEqual(builtInThemes.shwet.palette);
  });

  it("explicit overrides win over ...From", () => {
    const r = resolveConfig("shwet", { paletteFrom: "noor", palette: { accent: "#ff0000" } }, lookup);
    expect(r.palette.accent).toBe("#ff0000");
    expect(r.palette.bg).toBe(builtInThemes.noor.palette.bg);
  });

  it("ignores undefined partial values", () => {
    const r = resolveConfig("shwet", { palette: { accent: undefined } }, lookup);
    expect(r.palette.accent).toBe(builtInThemes.shwet.palette.accent);
  });
});

describe("validation", () => {
  it("rejects bad colours and unknown variants in overrides", () => {
    expect(overridesSchema.safeParse({ palette: { accent: "red" } }).success).toBe(false);
    expect(overridesSchema.safeParse({ palette: { accent: "#ff0000;background:url(x)" } }).success).toBe(false);
    expect(overridesSchema.safeParse({ sections: [{ key: "hero", variant: "evil", enabled: true }] }).success).toBe(false);
  });

  it("dedupes sections", () => {
    const s = normalizeSections([
      { key: "hero", variant: "noor", enabled: true },
      { key: "hero", variant: "shwet", enabled: true },
    ]);
    expect(s).toHaveLength(1);
    expect(s[0].variant).toBe("noor");
  });
});


describe("buildOverrides", () => {
  it("stores only froms when nothing was fine-tuned", () => {
    const baseline = resolveConfig("shwet", { typographyFrom: "noor" }, lookup);
    const o = buildOverrides({ typographyFrom: "noor" }, baseline, baseline, builtInThemes.shwet.sections);
    expect(o).toEqual({ typographyFrom: "noor" });
  });
  it("stores changed fields and round-trips through resolve", () => {
    const baseline = resolveConfig("kesariya", {}, lookup);
    const current = { ...baseline, palette: { ...baseline.palette, accent: "#123456" }, sections: baseline.sections.map((s) => (s.key === "hero" ? { ...s, variant: "noor" as const } : s)) };
    const o = buildOverrides({}, current, baseline, builtInThemes.kesariya.sections);
    expect(o.palette).toEqual({ accent: "#123456" });
    const r = resolveConfig("kesariya", o, lookup);
    expect(r.palette.accent).toBe("#123456");
    expect(r.sections.find((s) => s.key === "hero")!.variant).toBe("noor");
    expect(overridesSchema.safeParse(o).success).toBe(true);
  });
});
