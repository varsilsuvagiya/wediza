import { describe, expect, it } from "vitest";
import { resolveConfig } from "@/templates/engine/resolve";
import type { themeKeys } from "@/templates/engine/types";
import { builtInThemes } from "@/templates/themes";
import { siteLocales } from "@/templates/engine/types";
import { midnightKankotri } from "@/templates/sections/midnight/kankotri";
import { midnightSections } from "@/templates/sections/midnight/registry";
import { midnightStrings } from "@/templates/sections/midnight/strings";
import { starPoints } from "@/templates/sections/midnight/art";

const lookup = (k: (typeof themeKeys)[number]) => builtInThemes[k];

describe("Midnight Royale", () => {
  it("resolves to the celestial opening, Gilda display and the scroll layout", () => {
    expect(resolveConfig("midnight", {}, lookup)).toMatchObject({ layout: "scroll", motion: { intro: "celestial" }, typography: { display: "gilda" } });
  });

  it("designs its own sections, leaving RSVP and contact to the fallback", () => {
    for (const k of ["hero", "invitation", "couple", "story", "countdown", "timeline", "venue", "gallery", "family", "footer"] as const) expect(midnightSections[k]).toBeTypeOf("function");
    expect(midnightSections.rsvp).toBeUndefined();
  });

  it("switches the Kankotri style only for Midnight designs", () => {
    expect(midnightKankotri.match(resolveConfig("midnight", {}, lookup))).toBe(true);
    expect(midnightKankotri.match(resolveConfig("noor", {}, lookup))).toBe(false);
    expect(midnightKankotri.match(resolveConfig("emerald", {}, lookup))).toBe(false);
  });

  it("has every label in every language, with an English Enter button", () => {
    const keys = Object.keys(midnightStrings("en")).sort();
    for (const l of siteLocales) {
      expect(Object.keys(midnightStrings(l)).sort()).toEqual(keys);
      for (const v of Object.values(midnightStrings(l))) expect(v.length).toBeGreaterThan(0);
    }
    expect(midnightStrings("en").enter).toBe("Enter");
  });

  it("places stars deterministically (identical on server and client)", () => {
    expect(starPoints(12, 5)).toEqual(starPoints(12, 5));
    expect(starPoints(40).every((s) => s.x >= 0 && s.x <= 100 && s.y >= 0 && s.y <= 100)).toBe(true);
  });

  it("keeps reading text above WCAG AA on the dark grounds", () => {
    const lum = (h: string) => {
      const c = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
      return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
    };
    const ratio = (a: string, b: string) => {
      const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m);
      return (x + 0.05) / (y + 0.05);
    };
    const p = builtInThemes.midnight.palette;
    for (const bg of [p.bg, p.surface, p.accent2]) for (const fg of [p.text, p.muted, p.accent]) expect(ratio(fg, bg)).toBeGreaterThanOrEqual(4.5);
  });
});
