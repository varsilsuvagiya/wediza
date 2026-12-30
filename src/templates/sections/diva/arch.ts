/**
 * The arch of lamps on the first screen, on a board 390 wide and 740 high. The page places the lamps from this list and
 * scripts/render/diva draws the arch and its little ledges from the same numbers, so the two always meet.
 */
export type Spot = {
  /** centre of the lamp */
  x: number;
  /** foot of the lamp */
  y: number;
  /** 0 lights first, TOP last */
  level: number;
};

const CX = 195, SPRING = 240, R = 160, LEGS = 4, STEP = 54;
export const TOP = 8;

/** Nine lamps a side rise from the floor and meet in one lamp at the crown. */
export const ARCH: Spot[] = (() => {
  const left: { x: number; y: number }[] = [];
  for (let i = LEGS; i > 0; i--) left.push({ x: CX - R, y: SPRING + i * STEP });
  for (let i = 0; i <= TOP - LEGS; i++) {
    const a = (i / (TOP - LEGS)) * (Math.PI / 2);
    left.push({ x: Math.round(CX - R * Math.cos(a)), y: Math.round(SPRING - R * Math.sin(a)) });
  }
  return left.flatMap((p, level) => (level === TOP ? [{ ...p, level }] : [{ ...p, level }, { x: 2 * CX - p.x, y: p.y, level }]));
})();

/** when a lamp of the opening catches, in seconds */
export const lightAt = (level: number): number => Math.round((0.3 + level * 0.27) * 100) / 100;
