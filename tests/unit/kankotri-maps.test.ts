import { describe, expect, it } from "vitest";
import { mapsSearchUrl, mapUrlFor, safeHttpsUrl, samePlace } from "@/templates/kankotri/traditional/maps";

describe("kankotri map links", () => {
  it("keeps only well-formed https links", () => {
    expect(safeHttpsUrl("https://maps.app.goo.gl/abc123")).toBe("https://maps.app.goo.gl/abc123");
    expect(safeHttpsUrl("  https://www.google.com/maps/place/X  ")).toBe("https://www.google.com/maps/place/X");
    expect(safeHttpsUrl("http://maps.google.com/")).toBeNull();
    expect(safeHttpsUrl("javascript:alert(1)")).toBeNull();
    expect(safeHttpsUrl("data:text/html,hi")).toBeNull();
    expect(safeHttpsUrl("https://user:pw@evil.example/")).toBeNull();
    expect(safeHttpsUrl("https://localhost/")).toBeNull();
    expect(safeHttpsUrl("//maps.google.com")).toBeNull();
    expect(safeHttpsUrl("not a url")).toBeNull();
    expect(safeHttpsUrl(`https://a.co/${"x".repeat(2100)}`)).toBeNull();
    expect(safeHttpsUrl(null)).toBeNull();
  });

  it("builds an encoded Google Maps search from name and address", () => {
    const u = mapsSearchUrl("Laxmi Vilas  Gardens", "Nehru Marg, Vadodara & Co");
    expect(u).toBe("https://www.google.com/maps/search/?api=1&query=Laxmi%20Vilas%20Gardens%2C%20Nehru%20Marg%2C%20Vadodara%20%26%20Co");
    expect(mapsSearchUrl("", "  ")).toBeNull();
    expect(mapsSearchUrl("શુભમ ફાર્મ", null)).toContain(encodeURIComponent("શુભમ ફાર્મ"));
  });

  it("prefers the override, then the saved link, then a search", () => {
    const place = { name: "Hall", address: "Surat", mapsUrl: "https://maps.app.goo.gl/saved" };
    expect(mapUrlFor(place, "https://maps.app.goo.gl/override")).toBe("https://maps.app.goo.gl/override");
    expect(mapUrlFor(place, "javascript:alert(1)")).toBe("https://maps.app.goo.gl/saved");
    expect(mapUrlFor({ ...place, mapsUrl: "ftp://x" })).toContain("google.com/maps/search");
    expect(mapUrlFor({})).toBeNull();
    expect(mapUrlFor(null)).toBeNull();
  });

  it("compares places by name, ignoring case and spacing", () => {
    expect(samePlace({ name: "Laxmi  Vilas" }, { name: "laxmi vilas" })).toBe(true);
    expect(samePlace({ name: "Patel Residence" }, { name: "Laxmi Vilas" })).toBe(false);
    expect(samePlace({}, {})).toBe(false);
  });
});
