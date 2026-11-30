import { describe, expect, it } from "vitest";
import { weddingSlug } from "@/lib/slug";

describe("weddingSlug", () => {
  it("joins names", () => {
    expect(weddingSlug("Rahul", "Priya")).toBe("rahul-weds-priya");
  });
  it("strips accents and symbols", () => {
    expect(weddingSlug(" Rāhul  K. ", "Priya!")).toBe("rahul-k-weds-priya");
  });
  it("handles a missing name", () => {
    expect(weddingSlug("ધ્રુવ", "Priya")).toBe("priya");
  });
});
