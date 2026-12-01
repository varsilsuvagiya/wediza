import { describe, expect, it } from "vitest";
import {
  bandTile,
  eventMotif,
  latticeCell,
  motifs,
  motifSize,
  pixelPaths,
  steppedDiamondPoints,
} from "@/templates/sections/patola/motifs";

describe("patola motifs", () => {
  it.each(Object.keys(motifs) as (keyof typeof motifs)[])(
    "%s is a rectangular grid of known cell codes",
    (name) => {
      const map = motifs[name];
      const { w } = motifSize(name);
      for (const row of map) {
        expect(row.length).toBe(w);
        expect(row).toMatch(/^[rgiyw.]+$/);
      }
    },
  );

  it("merges horizontal runs into one subpath per run", () => {
    const p = pixelPaths(["rr.g", "rrrr"]);
    expect(p.r).toBe("M0 0h2v1h-2zM0 1h4v1h-4z");
    expect(p.g).toBe("M3 0h1v1h-1z");
    expect(p.y).toBeUndefined();
  });

  it("offsets paths", () => {
    expect(pixelPaths(["y"], 5, 2).y).toBe("M5 2h1v1h-1z");
  });

  it("builds a closed stepped diamond inside the 0..100 box", () => {
    const pts = steppedDiamondPoints(4);
    expect(pts).toHaveLength(32);
    expect(pts[0]).toEqual([50, 0]);
    for (const [x, y] of pts) {
      expect(x).toBeGreaterThanOrEqual(0);
      expect(x).toBeLessThanOrEqual(100);
      expect(y).toBeGreaterThanOrEqual(0);
      expect(y).toBeLessThanOrEqual(100);
    }
    // touches all four extremes
    expect(pts.some(([x]) => x === 100)).toBe(true);
    expect(pts.some(([, y]) => y === 100)).toBe(true);
    expect(pts.some(([x]) => x === 0)).toBe(true);
  });

  it("maps functions to motifs", () => {
    expect(eventMotif("reception")).toBe("kunjar");
    expect(eventMotif("garba")).toBe("popat");
    expect(eventMotif("custom")).toBe("ratan");
  });

  it("scales the diamond about its centre", () => {
    const k = 6 / 7;
    const pts = steppedDiamondPoints(6, k);
    expect(Math.min(...pts.map(([x]) => x))).toBeCloseTo(50 - 50 * k, 1);
    expect(Math.max(...pts.map(([, y]) => y))).toBeCloseTo(50 + 50 * k, 1);
  });

  it("builds a band repeat with motifs centred in the field", () => {
    const t = bandTile(["ratan", "popat", "phul", "kunjar"], {
      top: "r",
      bottom: "i",
    });
    expect(t.h).toBe(20);
    expect(t.w).toBe(9 + 12 + 9 + 14 + 4 * 2);
    expect(t.map).toHaveLength(20);
    for (const row of t.map)
      expect(row).toMatch(new RegExp(`^[rgiyw]{${t.w}}$`));
    expect(t.map[0]).toBe("r".repeat(t.w));
    expect(t.map[19]).toBe("i".repeat(t.w));
    // Kunjar (elephant) cells appear in the field rows only.
    expect(t.map.slice(4, 16).join("")).toContain("i");
    expect(t.map.slice(4, 16).some((r) => r.includes("g"))).toBe(true);
  });

  it("places lattice diamonds so alternate columns drop half a diamond", () => {
    expect(latticeCell(0, 2)).toEqual({ col: 1, row: 1 });
    expect(latticeCell(1, 2)).toEqual({ col: 2, row: 2 });
    expect(latticeCell(2, 2)).toEqual({ col: 1, row: 3 });
    expect(latticeCell(5, 4)).toEqual({ col: 2, row: 4 });
    expect(latticeCell(6, 4)).toEqual({ col: 3, row: 3 });
  });
});
