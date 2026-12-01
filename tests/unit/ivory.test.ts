import { describe, expect, it } from "vitest";
import { dateNumerals, ivoryStrings } from "@/templates/sections/ivory/strings";
import { ivorySections } from "@/templates/sections/ivory/registry";
import { ivoryTheme } from "@/templates/sections/ivory/theme";

describe("ivory dynasty", () => {
  it("formats the numeral date as dd · mm · yy parts", () => {
    expect(dateNumerals("2027-01-23")).toEqual(["23", "01", "27"]);
    expect(dateNumerals(null)).toBeNull();
    expect(dateNumerals("soon")).toBeNull();
  });

  it("has every label in every locale, with an English Enter button", () => {
    const keys = Object.keys(ivoryStrings.en).sort();
    for (const loc of ["gu", "hi"] as const) expect(Object.keys(ivoryStrings[loc]).sort()).toEqual(keys);
    for (const l of Object.values(ivoryStrings)) for (const v of Object.values(l)) expect(v.trim()).not.toBe("");
    expect(ivoryStrings.en.enter).toBe("Enter");
  });

  it("designs the concept's sections and leaves RSVP to the fallback", () => {
    for (const k of ["hero", "invitation", "couple", "story", "countdown", "timeline", "venue", "gallery", "family", "footer"] as const) {
      expect(ivorySections[k]).toBeTypeOf("function");
    }
    expect(ivorySections.rsvp).toBeUndefined();
    expect(ivoryTheme.motion.intro).toBe("card");
  });
});
