/**
 * The henna of the design as SVG markup, made in code: strokes carry pathLength="1" and a delay (--d), so that the stylesheet can draw them
 * one after the other. Used by the page and by the script that draws the list cover. No imports.
 */
const INK = "#7a2e14", SKIN = "#f2d8ba", LEAF = "#5f7d2a", GOLD = "#b8872f";

const n = (v: number) => Math.round(v * 10) / 10;
const at = (cx: number, cy: number, r: number, deg: number): [number, number] => [n(cx + r * Math.sin((deg * Math.PI) / 180)), n(cy - r * Math.cos((deg * Math.PI) / 180))];

const line = (d: string, delay: number, w = 1.6, color = INK, fill = "none") =>
  `<path class="mhd-l" d="${d}" pathLength="1" fill="${fill}" stroke="${color}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" style="--d:${n(delay)}s"/>`;
const dot = (x: number, y: number, r: number, delay: number, color = INK) => `<circle class="mhd-d" cx="${n(x)}" cy="${n(y)}" r="${r}" fill="${color}" style="--d:${n(delay)}s"/>`;
const ring = (cx: number, cy: number, r: number, delay: number, w = 1.6, color = INK) =>
  line(`M${cx} ${n(cy - r)}A${r} ${r} 0 1 1 ${n(cx - 0.1)} ${n(cy - r)}Z`, delay, w, color);

/** a petal between two radii, pointing outwards at the angle */
function petal(cx: number, cy: number, deg: number, from: number, to: number, spread: number): string {
  const [x0, y0] = at(cx, cy, from, deg), [x1, y1] = at(cx, cy, to, deg), mid = from + (to - from) * 0.55;
  const [ax, ay] = at(cx, cy, mid, deg - spread), [bx, by] = at(cx, cy, mid, deg + spread);
  return `M${x0} ${y0}Q${ax} ${ay} ${x1} ${y1}Q${bx} ${by} ${x0} ${y0}`;
}

/** the round medallion the names stand in: 390 by 390, clear in the middle (radius 134) */
export function mandala(): string {
  const c = 195;
  let s = ring(c, c, 137, 0, 2.2) + ring(c, c, 143, 0.15, 1);
  for (let i = 0; i < 48; i++) s += dot(...at(c, c, 149, i * 7.5), 1.5, 0.35 + i * 0.008);
  for (let i = 0; i < 24; i++) {
    s += line(petal(c, c, i * 15, 154, 180, 4.4), 0.5 + i * 0.028, 1.6);
    s += line(petal(c, c, i * 15, 158, 172, 2), 0.75 + i * 0.028, 1, LEAF);
    const [x0, y0] = at(c, c, 176, i * 15 + 1.5), [x1, y1] = at(c, c, 176, i * 15 + 13.5), [mx, my] = at(c, c, 192, i * 15 + 7.5);
    s += line(`M${x0} ${y0}Q${mx} ${my} ${x1} ${y1}`, 1.1 + i * 0.028, 1.3);
    s += dot(...at(c, c, 190, i * 15), 2.2, 1.5 + i * 0.02, GOLD);
  }
  return s;
}

/** a paisley with curls for the top left corner, 110 by 110; the right one is its mirror */
export function corner(): string {
  let s = line("M0 92C40 96 92 68 90 36C88 10 58 4 48 22C40 38 54 52 66 44C72 38 68 30 61 33", 0.3, 2);
  s += line("M0 80C34 82 76 62 76 38C76 22 62 18 56 28", 0.55, 1.2, LEAF);
  s += line("M0 66C22 68 52 56 52 34C52 14 70 -2 100 6", 0.8, 1.6);
  for (let i = 0; i < 7; i++) s += line(petal(0, 0, 98 + i * 12, 22, 40, 9), 0.9 + i * 0.06, 1.3);
  s += ring(0, 0, 18, 0.7, 1.8);
  for (let i = 0; i < 9; i++) s += dot(12 + i * 9.4, 101 - i * i * 0.55, 2, 1.2 + i * 0.05, GOLD);
  return s;
}

// one open palm, thumb to the left; 150 wide, the wrist runs out at the bottom
const PALM = "M46 250C48 224 46 206 38 192C26 174 12 156 4 136C0 122 17 116 25 128L42 152C45 155 48 152 47 148L38 66C36 50 56 48 58 62L68 130C69 135 72 134 72 130L71 32C70 16 92 16 92 32L93 128C93 133 97 133 97 128L104 42C106 27 125 30 123 45L118 134C118 138 121 139 123 134L132 80C135 66 152 70 150 84L140 172C136 200 124 214 122 250";

const escape = (t: string) => t.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);

/** one palm with its henna; `letter` is the partner's initial, hidden in the middle of the flower as the old custom has it */
function palm(letter: string, mirror: boolean): string {
  let s = `<path d="${PALM}Z" fill="${SKIN}" stroke="none"/>` + line(PALM, 0, 2);
  // henna-dipped finger tips and two bands on every finger
  for (const [x, y, tilt] of [[48, 62, -6], [81, 30, -1], [114, 42, 5], [141, 80, 10]]) {
    s += `<ellipse cx="${x}" cy="${y + 3}" rx="7.6" ry="11" fill="${INK}" transform="rotate(${tilt} ${x} ${y})"/>`;
    for (const k of [26, 34]) s += line(`M${n(x - 9 - tilt * 0.3)} ${y + k}Q${x} ${y + k + 7} ${n(x + 9 - tilt * 0.3)} ${y + k}`, 0.2, 1.3);
  }
  s += `<ellipse cx="16" cy="132" rx="7" ry="10" fill="${INK}" transform="rotate(-36 16 132)"/>`;
  const cx = 84, cy = 184;
  s += ring(cx, cy, 17, 0.2, 1.8) + ring(cx, cy, 21, 0.3, 0.9);
  for (let i = 0; i < 12; i++) s += line(petal(cx, cy, i * 30, 22, 38, 12), 0.3, 1.3);
  for (let i = 0; i < 12; i++) s += dot(...at(cx, cy, 34, i * 30 + 15), 1.7, 0.4);
  for (const y of [230, 242]) s += line(`M48 ${y}Q85 ${y + 10} 123 ${y}`, 0.4, 1.6);
  for (let i = 0; i < 9; i++) s += dot(52 + i * 8.4, 237 + Math.sin((i / 8) * Math.PI) * 4.6, 1.8, 0.45);
  // the letter is never mirrored
  const text = letter ? `<text x="${cx}" y="${cy + 7}" text-anchor="middle" font-size="20" font-weight="700" fill="${INK}" class="mhd-initial"${mirror ? ` transform="matrix(-1 0 0 1 ${cx * 2} 0)"` : ""}>${escape(letter)}</text>` : "";
  return s + text;
}

/** both palms, offered side by side: 390 by 240 */
export const hands = (left: string, right: string): string =>
  `<g transform="translate(36 2)">${palm(left, false)}</g><g transform="matrix(-1 0 0 1 354 2)">${palm(right, true)}</g>`;

/** one length of the vine beside a ceremony: 40 by 100, stretches to the height of its card */
export function vine(): string {
  let s = line("M20 0C32 16 32 34 20 50C8 66 8 84 20 100", 0, 1.8);
  s += line("M27 22C38 20 40 30 34 34C30 36 27 32 30 29", 0.3, 1.3, LEAF) + line("M13 72C2 70 0 80 6 84C10 86 13 82 10 79", 0.6, 1.3, LEAF);
  for (const [x, y] of [[31, 12], [9, 92], [32, 46], [8, 56]]) s += dot(x, y, 2, 0.5);
  return s;
}

/** the vine that runs down one edge of the first screen: 40 by 1600, lengths of the vine one under another; a shorter screen cuts the foot off */
export function edge(): string {
  let s = "";
  for (let i = 0; i < 16; i++) s += `<g transform="translate(0 ${i * 100})">${vine().replace(/--d:([\d.]+)s/g, (_, d) => `--d:${n(Number(d) + 0.6 + i * 0.12)}s`)}</g>`;
  return s;
}

/** the flower that marks one ceremony, 64 by 64 */
export function bloom(): string {
  let s = `<circle cx="32" cy="32" r="30" fill="#fbf1dc"/>`;
  for (let i = 0; i < 10; i++) s += line(petal(32, 32, i * 36, 15, 29, 14), i * 0.05, 1.5);
  return s + ring(32, 32, 14, 0.4, 1.6);
}
