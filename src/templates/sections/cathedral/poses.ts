/** Fan-out positions for the polaroid stack, reused in order (rotation in degrees, x in %, y in 4px steps). */
export const poses = [
  { rot: -7, x: -14, y: -4 },
  { rot: 6, x: 12, y: 6 },
  { rot: -4, x: -8, y: 8 },
  { rot: 3, x: 6, y: -2 },
  { rot: -5, x: -12, y: 2 },
  { rot: 5, x: 10, y: -6 },
] as const;

/** At most this many photos are stacked; the rest go in a plain grid below. Kept out of the client module so server code can read it. */
export const STACK_MAX = poses.length;
