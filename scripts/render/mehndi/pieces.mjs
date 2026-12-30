// The pictures of the Mehndi design: cream paper, henna-brown cloth, a leaf vine, frames and tiles.
// The henna line art itself is drawn in the page (src/templates/sections/mehndi/henna.ts), so that it can draw itself.
import { hex, mix, fbm, clamp } from "../aaras/relief.mjs";
import { PI, sheet, out, rect, circle, petal, doorway, doorwayHole, shape, gold, bead } from "../aaras/marble.mjs";

const RANI = "#8a3216", CREAM = "#fbeed4", RED = "#a63a1c", DEEPRED = "#5e2210", ROSE = "#c8623a", SAFFRON = "#d9861f", YELLOW = "#f0b429";
const flat = { bevel: 1, depth: 0, lift: 0, gloss: 0 };
/** one piece of cut paper: a flat colour with a soft shadow below */
const cut = (R, d, fill, o = {}) => shape(R, d, { fill, bevel: 1.6, depth: 0.35, lift: 1.2, gloss: 0, ...o });

function marigold(R, x, y, r, col = YELLOW) {
  for (let i = 0; i < 10; i++) cut(R, petal(x, y, i * 36, r, r * 0.34), col, { bevel: r * 0.3, depth: 0.8 });
  cut(R, circle(x, y, r * 0.5), col === YELLOW ? SAFFRON : YELLOW, { bevel: r * 0.4, depth: 0.8 });
}

/** cream paper with a faint weave, repeats both ways */
export function ivory(u) {
  const R = sheet(390, 390, u), T = (PI * 2) / 390;
  const n = (a, b, f, seed) => (fbm(Math.cos(a * T) * f, Math.sin(a * T) * f + Math.cos(b * T) * f, 3, seed) + fbm(Math.sin(b * T) * f, Math.cos(a * T) * f, 3, seed + 1)) / 2;
  cut(R, rect(-2, -2, 394, 394), (a, b) => mix(mix(hex("#fbf1dc"), hex("#f3e1ba"), clamp((n(a, b, 3, 17) - 0.45) * 2)), hex("#fffaec"), clamp((n(a, b, 24, 23) - 0.56) * 2.4)), flat);
  for (let j = 0; j < 10; j++)
    for (let i = 0; i < 10; i++) {
      const x = i * 39 + (j % 2) * 19.5 + 10, y = j * 39 + 19;
      for (const a of [0, 90, 180, 270]) cut(R, petal(x, y, a, 3.6, 1.2), "#e6cd98", flat);
    }
  return out(R);
}

/** henna-brown cloth with small gold diamonds, repeats both ways */
export function cloth(u) {
  const R = sheet(240, 240, u);
  cut(R, rect(-2, -2, 244, 244), (a, b) => mix(hex("#5e2210"), hex("#4a1a0b"), clamp(0.5 + Math.sin(((a + b) * PI) / 3) * 0.35)), flat);
  for (let j = 0; j <= 6; j++)
    for (let i = 0; i <= 6; i++) {
      const x = i * 40 + (j % 2) * 20, y = j * 40;
      for (const dx of [0, -240]) cut(R, `M${x + dx} ${y - 4}L${x + dx + 3} ${y}L${x + dx} ${y + 4}L${x + dx - 3} ${y}Z`, "#8a4a22", flat);
    }
  return out(R);
}

/** a vine of leaves and small flowers, repeats every 390 */
export function toran(u) {
  const R = sheet(390, 40, u), y = (x) => 20 + Math.sin((x / 65) * PI) * 6;
  for (let x = -2; x <= 392; x += 3) cut(R, circle(x, y(x), 1.7), "#7a5a1e", { bevel: 1.5 });
  for (let x = 0; x <= 390; x += 32.5) {
    for (const [a, c] of [[35, "#5f7d2a"], [145, "#4d6b2a"]]) cut(R, petal(x + 8, y(x + 8), a, 13, 4), c, { bevel: 2.5 });
    marigold(R, x + 24, y(x + 24), 5.6, ROSE);
  }
  return out(R, true);
}

/** the runner under the closing words: a henna band with gold lines and leaves */
export function border(u) {
  const R = sheet(390, 100, u);
  cut(R, rect(-4, 34, 398, 70), (a, b) => mix(hex("#7a2e14"), hex("#3a1206"), clamp((b - 34) / 66)), flat);
  for (const [y, h] of [[32, 5], [42, 2], [93, 5]]) gold(R, rect(-4, y, 398, h), { lift: 1.5 });
  for (let x = 0; x <= 390; x += 39) {
    for (let i = 0; i < 8; i++) gold(R, petal(x, 68, i * 45, 12, 3), { bevel: 1.5 });
    cut(R, circle(x, 68, 3.6), RANI, { bevel: 3 });
    for (const a of [-90, 90]) cut(R, petal(x + 19.5, 68, a, 12, 3), "#5f7d2a");
    bead(R, x + 19.5, 68, 2.8);
  }
  for (let x = 6.5; x < 390; x += 13) cut(R, petal(x, 34, 0, 9, 4), "#5f7d2a");
  return out(R, true);
}

export function frame(u) {
  const R = sheet(280, 374, u);
  const o = (d) => doorway(d, 280 - d, 150 + d * 0.2, 6 + d * 1.5, 368 - d, 5, 0.34), h = (d) => doorwayHole(d, 280 - d, 150 + d * 0.2, 6 + d * 1.5, 368 - d, 5, 0.34);
  gold(R, o(6) + h(14), { bevel: 4, lift: 3 });
  cut(R, o(14) + h(24), RANI, { bevel: 4 });
  gold(R, o(24) + h(30), { bevel: 2.5, lift: 2 });
  for (let y = 170; y < 350; y += 18) for (const x of [19, 261]) bead(R, x, y, 3);
  for (let x = 37; x < 250; x += 18.8) bead(R, x, 349, 3);
  marigold(R, 140, 20, 16); marigold(R, 112, 26, 10, ROSE); marigold(R, 168, 26, 10, ROSE);
  marigold(R, 20, 352, 15); marigold(R, 260, 352, 15);
  return out(R, true);
}

export function divider(u) {
  const R = sheet(190, 34, u);
  for (const s of [-1, 1]) {
    gold(R, `M${95 + s * 20} 16L${95 + s * 92} 17L${95 + s * 20} 18.4Z`);
    for (const [a, r] of [[30, 4], [46, 3], [60, 2.2]]) bead(R, 95 + s * a, 17, r);
  }
  marigold(R, 95, 17, 14);
  return out(R, true);
}

/** one arched tile with the sign of the celebration */
function tile(u, icon) {
  const R = sheet(132, 132, u);
  gold(R, doorway(8, 124, 56, 2, 128, 4, 0.34), { bevel: 4, lift: 3 });
  cut(R, doorway(14, 118, 58, 10, 122, 4, 0.34), (a, b) => mix(hex("#8a3216"), hex("#461707"), clamp((b - 10) / 112)), { bevel: 3 });
  icon(R);
  return out(R, true);
}
const fire = (R, x, y, s) => { for (const [w, h, c] of [[10, 30, "#ee8420"], [6.4, 21, "#ffbd3d"], [3, 12, "#fff3c4"]]) cut(R, `M${x} ${y}C${x - w * s} ${y - 2} ${x - w * s} ${y - 12} ${x} ${y - h * s}C${x + w * s} ${y - 12} ${x + w * s} ${y - 2} ${x} ${y}Z`, c, { bevel: 1.5 }); };
const LIME = "#6fae2f";
const icons = {
  haldi(R) {
    for (const a of [-70, -40, 40, 70]) cut(R, petal(66, 84, a, 32, 8), LIME, { bevel: 6 });
    cut(R, "M44 76C50 56 58 60 66 52C74 60 84 56 88 76Z", YELLOW, { bevel: 12, depth: 0.8 });
    gold(R, "M36 74L96 74C93 92 80 102 66 102C52 102 39 92 36 74Z", { bevel: 12, lift: 3 }); gold(R, rect(50, 103, 32, 5));
  },
  mehndi(R) {
    gold(R, "M55 108L53 92C48 86 40 78 37 71C36 67 42 65 46 69L53 77L52 50C52 44 59 44 59 50L61 71L62 42C62 37 69 37 69 42L70 71L72 46C72 41 79 41 79 46L79 73L82 57C83 52 90 53 89 59L86 85C85 93 81 96 80 108Z", { bevel: 5, lift: 3 });
    for (let i = 0; i < 8; i++) cut(R, petal(68, 85, i * 45, 10, 2.8), DEEPRED);
    for (const [x, y] of [[55.5, 51], [65.5, 44], [75.5, 48], [85.5, 59], [42, 70]]) cut(R, circle(x, y, 2.4), DEEPRED);
  },
  sangeet(R) {
    for (const s of [-1, 1]) {
      gold(R, `M${66 - s * 30} 100L${66 + s * 22} 46L${66 + s * 28} 51L${66 - s * 24} 105Z`, { bevel: 3, lift: s + 3 });
      for (const t of [0.3, 0.55, 0.8]) cut(R, circle(66 - s * 27 + s * 52 * t, 102 - 54 * t, 3.8), t === 0.55 ? LIME : ROSE, { bevel: 4 });
      cut(R, circle(66 + s * 28, 44, 5.6), ROSE, { bevel: 6 });
    }
    for (const [x, y] of [[66, 42], [40, 70], [92, 70]]) bead(R, x, y, 3.4);
  },
  dhol(R) {
    gold(R, "M38 62C51 51 81 51 94 62L94 90C81 103 51 103 38 90Z", { bevel: 15, lift: 3 });
    for (let i = 0; i < 6; i++) { const x = 42 + i * 9.6; cut(R, `M${x} 62L${x + 4.8} 92L${x + 3.4} 92.5L${x - 1.4} 63Z`, DEEPRED); cut(R, `M${x + 9.6} 62L${x + 4.8} 92L${x + 6.2} 92.5L${x + 11} 63Z`, DEEPRED); }
    for (const x of [39, 93]) { gold(R, circle(x, 76, 6.4, 15), { bevel: 3, lift: 2 }); cut(R, circle(x, 76, 3.6, 11), CREAM); }
    gold(R, "M42 40L70 55L68 58L40 43Z"); gold(R, "M90 40L62 55L64 58L92 43Z"); bead(R, 41, 41, 3.8); bead(R, 91, 41, 3.8);
  },
  mandap(R) {
    gold(R, rect(34, 100, 64, 5)); gold(R, rect(30, 106, 72, 4));
    for (const x of [39, 54, 72, 87]) gold(R, rect(x, 64, 6, 36), { bevel: 3 });
    gold(R, "M32 64C38 52 52 54 66 36C80 54 94 52 100 64Z", { bevel: 10, lift: 2.5 });
    for (let x = 38; x < 98; x += 8.2) cut(R, petal(x, 65, 180, 8, 3.2), YELLOW);
    bead(R, 66, 33, 4); fire(R, 66, 98, 0.75);
  },
  varmala(R) {
    for (let i = 0; i < 24; i++) {
      const t = (i * 2 * PI) / 24;
      marigold(R, 66 + Math.sin(t) * 27, 70 - Math.cos(t) * 31, 7.4, i % 3 === 0 ? ROSE : i % 3 === 1 ? SAFFRON : YELLOW);
    }
    for (const k of [-26, 0, 26]) gold(R, petal(66, 101, 180 + k, 14, 3.4), { bevel: 2 });
  },
  diya(R) {
    for (const a of [-75, -48, 48, 75]) cut(R, petal(66, 98, a, 32, 8), LIME, { bevel: 6 });
    gold(R, "M38 80L94 80C90 96 79 103 66 103C53 103 42 96 38 80Z", { bevel: 11, lift: 3 }); gold(R, circle(66, 80, 29, 4));
    for (let i = -2; i <= 2; i++) bead(R, 66 + i * 9, 90, 2.2);
    fire(R, 66, 78, 1.45);
  },
  kalash(R) {
    for (const a of [-58, -28, 28, 58]) cut(R, petal(66, 66, a, 30, 7), LIME, { bevel: 5 });
    cut(R, "M54 58C54 34 78 34 78 58Z", "#8a4a22", { bevel: 9, depth: 0.8 }); gold(R, rect(50, 60, 32, 6));
    gold(R, "M56 68C34 78 41 106 66 106C91 106 98 78 76 68Z", { bevel: 16, lift: 3 }); gold(R, rect(52, 106, 28, 5));
    for (const x of [54, 66, 78]) cut(R, circle(x, 86, 3.4), RED, { bevel: 3 });
  },
};
export const EVENTS = Object.keys(icons);
export const event = (k, u) => tile(u, icons[k]);
