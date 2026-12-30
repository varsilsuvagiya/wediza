/** The pieces that fall in the opening. Worked out from their number, so the server and the browser draw the same shower. */
export type Flake = { kind: "orange" | "yellow" | "petal" | "leaf" | "dust"; x: number; size: number; delay: number; time: number; end: number; drift: number; spin: number };

const KINDS: Flake["kind"][] = ["orange", "petal", "yellow", "dust", "petal", "orange", "dust", "leaf", "petal", "yellow", "dust"];
const rnd = (i: number, k: number) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); };
const two = (v: number) => Math.round(v * 100) / 100;

export const FLAKES = 90;
export function shower(): Flake[] {
  return Array.from({ length: FLAKES }, (_, i) => {
    const kind = KINDS[i % KINDS.length];
    const size = kind === "dust" ? 4 + rnd(i, 1) * 7 : kind === "petal" || kind === "leaf" ? 16 + rnd(i, 1) * 14 : 24 + rnd(i, 1) * 24;
    // most settle on the heap at the foot, the rest fall through
    const settles = i % 3 !== 0;
    return { kind, x: two((i * 61.8034) % 100), size: two(size), delay: two(0.2 + rnd(i, 2) * 1.3), time: two(1.1 + rnd(i, 3) * 0.8), end: two(settles ? 86 + rnd(i, 4) * 10 : 108), drift: two((rnd(i, 5) - 0.5) * 70), spin: Math.round((rnd(i, 6) - 0.5) * 540) };
  });
}
