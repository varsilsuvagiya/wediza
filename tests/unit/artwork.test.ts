import { describe, expect, it } from "vitest";
import { isArtwork } from "@/lib/artwork";

/** Minimal stand-in for an element: `inside` lists the selectors an ancestor-or-self matches. */
const el = (tagName: string, inside: string[] = [], src = "") => ({
  tagName,
  closest: (selector: string) => (inside.some((s) => selector.includes(s)) ? {} : null),
  getAttribute: (name: string) => (name === "src" ? src : null),
});

describe("isArtwork", () => {
  it("covers marked areas and template art", () => {
    expect(isArtwork(el("DIV", ["[data-artwork]"]))).toBe(true);
    expect(isArtwork(el("IMG", [], "/templates/palace/arch.webp"))).toBe(true);
    expect(isArtwork(el("IMG", [], "/_next/image?url=%2Ftemplates%2Fpalace%2Farch.webp&w=640"))).toBe(true);
  });
  it("leaves text, forms, links and customer photos alone", () => {
    expect(isArtwork(el("P"))).toBe(false);
    expect(isArtwork(el("INPUT", ["input", "[data-artwork]"]))).toBe(false);
    expect(isArtwork(el("SPAN", ["a[href]", "[data-artwork]"]))).toBe(false);
    expect(isArtwork(el("IMG", [], "https://x.supabase.co/storage/v1/object/public/wedding-public/w/1/2.jpg"))).toBe(false);
    expect(isArtwork(null)).toBe(false);
  });
});
