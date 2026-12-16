import { describe, expect, it } from "vitest";
import { COMPRESSION_STEPS, MAX_INPUT_BYTES, TARGET_BYTES, scaleToFit } from "@/lib/image-upload";

describe("scaleToFit", () => {
  it("keeps the aspect ratio and fits the longest side", () => {
    expect(scaleToFit(4032, 3024, 2800)).toEqual({ width: 2800, height: 2100 });
    expect(scaleToFit(3024, 4032, 2800)).toEqual({ width: 2100, height: 2800 });
    expect(scaleToFit(6000, 1000, 1200)).toEqual({ width: 1200, height: 200 });
  });
  it("never enlarges and never returns a zero side", () => {
    expect(scaleToFit(800, 600, 2800)).toEqual({ width: 800, height: 600 });
    expect(scaleToFit(10000, 1, 100)).toEqual({ width: 100, height: 1 });
  });
});

describe("limits", () => {
  it("leaves headroom under Vercel's 4.5 MB request limit for the form fields", () => {
    expect(TARGET_BYTES).toBeLessThan(4.5 * 1024 * 1024 - 256 * 1024);
    expect(TARGET_BYTES).toBeGreaterThan(3_000_000);
  });
  it("accepts originals up to 30 MB", () => expect(MAX_INPUT_BYTES).toBe(30 * 1024 * 1024));
  it("tries ever smaller sizes and lower quality, best first", () => {
    for (let i = 1; i < COMPRESSION_STEPS.length; i++) {
      expect(COMPRESSION_STEPS[i].edge).toBeLessThan(COMPRESSION_STEPS[i - 1].edge);
      expect(COMPRESSION_STEPS[i].quality).toBeLessThan(COMPRESSION_STEPS[i - 1].quality);
    }
    expect(COMPRESSION_STEPS[0].quality).toBeLessThanOrEqual(0.9);
    expect(COMPRESSION_STEPS.at(-1)!.edge).toBeGreaterThanOrEqual(1200); // still a usable photo at the last resort
  });
});
