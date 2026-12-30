/**
 * Where the petals of the lotus stand. The flower is a box of 300 by 200 design px with the foot of every petal at (150, 185); one petal
 * picture is 80 by 150 with its foot at (40, 148). `a` and `s`: angle and size of the open flower, `c` and `z`: of the closed bud, `w`: how
 * broad the petal is. Used by the page and by the script that draws the list cover. No imports.
 */
export type Petal = { art: "petal" | "petal-pale"; a: number; s: number; c: number; z: number; w: number };

export const FLOWER = { width: 300, height: 200, foot: [150, 185], petal: [80, 150], petalFoot: [40, 148], pod: { x: 113, y: 92, width: 74, height: 52 } } as const;

const pair = (art: Petal["art"], a: number, s: number, c: number, z: number, w: number): Petal[] => [
  { art, a: -a, s, c: -c, z, w },
  { art, a, s, c, z, w },
];

export const PETALS: { back: Petal[]; front: Petal[] } = {
  // behind the seed pod, the outermost first
  back: [...pair("petal", 58, 0.88, 11, 0.84, 0.92), ...pair("petal", 39, 1, 8, 0.93, 0.9), ...pair("petal", 19, 1.08, 4, 1, 0.9), { art: "petal", a: 0, s: 1.14, c: 0, z: 1.06, w: 0.9 }, ...pair("petal-pale", 29, 0.82, 5, 0.9, 0.82), ...pair("petal-pale", 10, 0.86, 2, 0.95, 0.8)],
  // in front of it, lying low over the water
  front: [...pair("petal", 99, 0.64, 17, 0.8, 0.95), ...pair("petal", 76, 0.68, 10, 0.86, 0.98), ...pair("petal-pale", 54, 0.6, 4, 0.82, 1), ...pair("petal-pale", 24, 0.4, 3, 0.74, 1.15)],
};
