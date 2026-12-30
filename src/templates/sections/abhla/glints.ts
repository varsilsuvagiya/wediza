/**
 * Where the round mirrors of the medallion (chakla) sit, in its 390 by 390 board. The picture is drawn from this list by
 * scripts/render/abhla, and the page lays its points of light on the same places. No imports.
 */
export type Mirror = readonly [x: number, y: number, r: number];

const ring = (count: number, radius: number, r: number, turn = 0): Mirror[] =>
  Array.from({ length: count }, (_, i) => {
    const a = ((i + turn) * 2 * Math.PI) / count;
    return [Math.round((195 + radius * Math.sin(a)) * 10) / 10, Math.round((195 - radius * Math.cos(a)) * 10) / 10, r] as const;
  });

/** the large mirrors round the clear middle */
export const INNER_MIRRORS = ring(20, 142, 9);
/** the small mirrors of the rim */
export const OUTER_MIRRORS = ring(32, 182, 5, 0.5);
/** every third large and every fifth small mirror catches the light */
export const GLINTS: readonly Mirror[] = [...INNER_MIRRORS.filter((_, i) => i % 3 === 0), ...OUTER_MIRRORS.filter((_, i) => i % 5 === 2)];
