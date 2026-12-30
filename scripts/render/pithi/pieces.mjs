// The pictures of the Pithi design: a brass bowl of pithi on a low stool, marigolds, mango leaves and turmeric.
// All shapes and light are calculated here.
import { hex, mix, fbm, hash, clamp } from "../aaras/relief.mjs";
import { PI, sheet, out, rect, circle, petal, doorway, doorwayHole, shape, gold, bead } from "../aaras/marble.mjs";

const flat = { bevel: 1, depth: 0, lift: 0, gloss: 0 };
/** one piece of cut paper: a flat colour with a soft shadow below */
const cut = (R, d, fill, o = {}) => shape(R, d, { fill, bevel: 1.6, depth: 0.35, lift: 1.2, gloss: 0, ...o });
const at = (x, y, r, deg) => [x + Math.sin((deg * PI) / 180) * r, y - Math.cos((deg * PI) / 180) * r];

const ORANGE = ["#d85a06", "#ee7a0c", "#f89a16", "#ffb727"], YELLOW = ["#e8a006", "#f6bd12", "#ffd22c", "#ffe25c"];

/** one ruffled petal end: a blunt tongue with two small scallops */
function frill(x, y, a, l, w) {
  const r = (a * PI) / 180, p = (i, j) => `${(x + Math.sin(r) * i + Math.cos(r) * j).toFixed(2)} ${(y - Math.cos(r) * i + Math.sin(r) * j).toFixed(2)}`;
  return `M${p(0, -w * 0.35)}C${p(l * 0.5, -w)} ${p(l * 0.95, -w * 1.15)} ${p(l, -w * 0.45)}Q${p(l * 0.86, 0)} ${p(l, w * 0.45)}C${p(l * 0.95, w * 1.15)} ${p(l * 0.5, w)} ${p(0, w * 0.35)}Z`;
}
/** a marigold: rings of ruffled petals, lighter towards the middle */
function marigold(R, x, y, r, tones = ORANGE, seed = 1) {
  const rings = r < 7 ? [[9, 1], [6, 0.62]] : [[14, 1], [12, 0.8], [9, 0.6], [6, 0.4]];
  rings.forEach(([n, k], j) => {
    for (let i = 0; i < n; i++) {
      const a = (i * 360) / n + j * 17 + (hash(i, j, seed) - 0.5) * 14;
      cut(R, frill(x, y, a, r * k * (0.92 + hash(j, i, seed) * 0.14), r * k * (r < 7 ? 0.36 : 0.27)), tones[Math.min(3, j + (i % 2 && j ? 1 : 0))], { bevel: Math.max(1, r * 0.1), depth: 0.9, lift: r * 0.05 });
    }
  });
  cut(R, circle(x, y, r * 0.16), tones[3], { bevel: r * 0.12, depth: 1 });
}
/** a mango leaf from its stalk at (x,y), pointing at angle a */
function leaf(R, x, y, a, l, w, col = "#3f7d28") {
  cut(R, petal(x, y, a, l, w), col, { bevel: w * 0.7, depth: 0.6, lift: 1.5 });
  const [ex, ey] = at(x, y, l * 0.88, a), [ox, oy] = at(0, 0, Math.min(1, w * 0.14), a + 90);
  cut(R, `M${x + ox} ${y + oy}L${ex} ${ey}L${x - ox} ${y - oy}Z`, "#8fb845", flat);
}

/** turmeric cream paper with a faint grain and scattered petals, repeats both ways */
export function paper(u) {
  const R = sheet(390, 390, u), T = (PI * 2) / 390;
  const n = (a, b, f, seed) => (fbm(Math.cos(a * T) * f, Math.sin(a * T) * f + Math.cos(b * T) * f, 3, seed) + fbm(Math.sin(b * T) * f, Math.cos(a * T) * f, 3, seed + 1)) / 2;
  cut(R, rect(-2, -2, 394, 394), (a, b) => mix(mix(hex("#fdf0c8"), hex("#f8e09a"), clamp((n(a, b, 3, 41) - 0.45) * 1.8)), hex("#fff7de"), clamp((n(a, b, 24, 43) - 0.56) * 2.4)), flat);
  for (let j = 0; j < 8; j++)
    for (let i = 0; i < 8; i++) {
      const x = i * 48.75 + (j % 2) * 24 + 12, y = j * 48.75 + 22;
      cut(R, petal(x, y, hash(i, j, 5) * 360, 6.5, 2.2), "#f2cf72", flat);
    }
  return out(R);
}

/** leaf green silk with small brass flowers, repeats both ways */
export function cloth(u) {
  const R = sheet(240, 240, u);
  cut(R, rect(-2, -2, 244, 244), (a, b) => mix(hex("#255a22"), hex("#1b451a"), clamp(0.5 + Math.sin(((a - b) * PI) / 4) * 0.35)), flat);
  for (let j = 0; j <= 6; j++)
    for (let i = 0; i <= 6; i++) {
      const x = i * 40 + (j % 2) * 20, y = j * 40;
      for (const dx of [0, -240]) for (let k = 0; k < 4; k++) cut(R, petal(x + dx, y, 45 + k * 90, 4.6, 1.6), "#5d7c2c", flat);
    }
  return out(R);
}

/** the toran over a door: marigolds on a cord and mango leaves hanging, repeats every 390 */
export function toran(u) {
  const R = sheet(390, 44, u);
  for (let i = -1; i <= 10; i++) {
    const x = i * 39 + 19.5;
    leaf(R, x, 11, 180, 31, 7.4, "#376f24");
    leaf(R, x - 7, 11, 205, 22, 5.2, "#4f8c2e");
    leaf(R, x + 7, 11, 155, 22, 5.2, "#4f8c2e");
  }
  cut(R, rect(-4, 8, 398, 3), "#8a5a14");
  for (let i = -1; i <= 20; i++) marigold(R, i * 19.5, 10, 9.6, i % 2 ? YELLOW : ORANGE, ((i + 20) % 20) + 3);
  return out(R, true);
}

/** a hanging marigold string, repeats every 240 downwards */
export function string(u) {
  const R = sheet(40, 240, u);
  cut(R, rect(19, -4, 2, 248), "#8a5a14");
  for (let i = -1; i <= 10; i++) {
    const y = i * 24 + 12, k = (i + 10) % 10;
    if (k % 5 === 2) { leaf(R, 20, y, 118, 19, 5.4); leaf(R, 20, y, 242, 19, 5.4); }
    marigold(R, 20, y, 13.5, k % 2 ? YELLOW : ORANGE, k + 11);
  }
  return out(R, true);
}

export function bloom(u, tones) {
  const R = sheet(56, 56, u);
  marigold(R, 28, 28, 26, tones, 7);
  return out(R, true);
}
export function loose(u) {
  const R = sheet(24, 24, u);
  cut(R, frill(8, 20, 28, 19, 6.4), ORANGE[2], { bevel: 4, depth: 0.8 });
  return out(R, true);
}
export function looseLeaf(u) {
  const R = sheet(24, 24, u);
  leaf(R, 4, 20, 45, 22, 6);
  return out(R, true);
}

/** the flower ring the names stand in: 390 by 390, clear in the middle (radius about 136) */
export function ring(u) {
  const R = sheet(390, 390, u), c = 195;
  for (let i = 0; i < 40; i++) {
    const [x, y] = at(c, c, 164, i * 9);
    leaf(R, x, y, i * 9 + 56, 29, 7.6, i % 2 ? "#376f24" : "#4f8c2e");
    leaf(R, x, y, i * 9 + 118, 23, 6, "#316320");
  }
  for (let i = 0; i < 36; i++) marigold(R, ...at(c, c, 165, i * 10), 18.5, i % 2 ? YELLOW : ORANGE, i + 2);
  for (let i = 0; i < 36; i++) marigold(R, ...at(c, c, 149, i * 10 + 5), 8.5, i % 2 ? ORANGE : YELLOW, i + 50);
  gold(R, circle(c, c, 140) + circle(c, c, 137, 137, true), { bevel: 1.5, lift: 1.5 });
  for (let i = 0; i < 72; i++) bead(R, ...at(c, c, 134, i * 5), 1.6);
  return out(R, true);
}

/** petals and a few flowers fallen at the foot of the screen, repeats every 390 */
export function heap(u) {
  const R = sheet(390, 110, u);
  const wrap = (x, draw) => { for (const dx of [-390, 0, 390]) if (x + dx > -40 && x + dx < 430) draw(x + dx); };
  for (let i = 0; i < 230; i++) {
    const x = hash(i, 1, 9) * 390, t = hash(i, 2, 9), y = 108 - t * t * 62;
    wrap(x, (X) => cut(R, frill(X, y, hash(i, 3, 9) * 360, 10 + hash(i, 4, 9) * 7, 3.6), [...ORANGE, ...YELLOW][i % 8], { bevel: 2.5, depth: 0.7 }));
  }
  for (let i = 0; i < 12; i++) wrap(i * 32.5 + 8, (X) => marigold(R, X, 100 - hash(i, 5, 9) * 20, 13 + hash(i, 6, 9) * 6, i % 3 === 1 ? YELLOW : ORANGE, i + 70));
  return out(R, true);
}

const BRASS = (a, b) => mix(mix(hex("#c79a3c"), hex("#f4d879"), clamp(1 - Math.abs(a - 120) / 60)), hex("#8a601c"), clamp((b - 120) / 90 + (a - 190) / 140));
const brass = (R, d, o = {}) => shape(R, d, { fill: BRASS, bevel: 4, depth: 1, lift: 3, gloss: 0.6, ...o });
const PASTE = (a, b) => mix(mix(hex("#f7b30b"), hex("#ffd438"), clamp((fbm(a / 14, b / 9, 3, 61) - 0.4) * 2.4)), hex("#d98c04"), clamp((fbm(a / 7, b / 7, 2, 67) - 0.55) * 2.2));

/** the brass bowl of pithi on its low stool (patlo), with mango leaves and a marigold at each side */
export function bowl(u) {
  const R = sheet(320, 240, u);
  // the stool: a red lacquered board with brass corners on two turned feet
  for (const x of [62, 232]) brass(R, `M${x} 204H${x + 26}L${x + 20} 214L${x + 24} 230H${x + 2}L${x + 6} 214Z`);
  cut(R, "M46 186H274L292 204H28Z", (a, b) => mix(hex("#b23a1c"), hex("#8a2410"), clamp((b - 186) / 18)), { bevel: 3, lift: 3 });
  cut(R, rect(28, 203, 264, 15), "#7a1e0c", { bevel: 4, depth: 0.8, lift: 3 });
  gold(R, rect(34, 208, 252, 4), { lift: 1 });
  for (let x = 46; x < 280; x += 19) bead(R, x, 210.5, 3);
  for (const s of [-1, 1]) { leaf(R, 160 + s * 92, 188, s * 72, 56, 14); leaf(R, 160 + s * 96, 192, s * 104, 48, 12, "#316320"); leaf(R, 160 + s * 80, 182, s * 42, 46, 11, "#4f8c2e"); }
  // foot, belly, rim
  brass(R, "M112 172H208L220 196H100Z", { bevel: 6 });
  brass(R, "M52 100C54 156 96 182 160 182C224 182 266 156 268 100Z", { bevel: 40, depth: 1.1, lift: 4 });
  for (const y of [126, 134]) gold(R, `M${y === 126 ? 56 : 59} ${y}Q160 ${y + 24} ${y === 126 ? 264 : 261} ${y}L${y === 126 ? 263 : 260} ${y + 3}Q160 ${y + 28} ${y === 126 ? 57 : 60} ${y + 3}Z`, { bevel: 1.5 });
  for (let i = 0; i < 11; i++) { const x = 80 + i * 16, y = 148 + Math.sin((i / 10) * PI) * 11; for (let k = 0; k < 6; k++) bead(R, ...at(x, y, 4.4, k * 60), 1.7); bead(R, x, y, 2.4); }
  brass(R, circle(160, 100, 116, 31), { bevel: 9 });
  cut(R, circle(160, 100, 101, 23), "#7d5214", { bevel: 3, lift: 0 });
  // the paste, heaped, with a swirl and a wooden spoon standing in it
  cut(R, "M63 101C68 84 96 80 112 66C128 50 150 62 164 46C178 62 204 52 214 72C230 82 252 84 257 101C240 126 80 126 63 101Z", PASTE, { bevel: 26, depth: 1.1, lift: 2 });
  cut(R, "M118 96C130 78 186 74 204 90C188 82 140 84 132 98C130 108 164 108 176 100C166 114 118 112 118 96Z", "#ffdd55", { bevel: 6, depth: 0.8 });
  cut(R, "M206 92L262 38C268 32 278 40 272 47L218 99Z", (a, b) => mix(hex("#b0713a"), hex("#7a4418"), clamp(fbm(a / 4, b / 20, 2, 71))), { bevel: 6, depth: 0.9, lift: 3 });
  cut(R, circle(211, 96, 13, 10), PASTE, { bevel: 8 });
  // turmeric spilled on the stool, flowers beside the bowl
  for (let i = 0; i < 46; i++) cut(R, circle(58 + hash(i, 1, 3) * 204, 188 + hash(i, 2, 3) * 13, 1 + hash(i, 3, 3) * 1.8), "#f5b814", flat);
  marigold(R, 56, 182, 24, ORANGE, 90); marigold(R, 86, 193, 15, YELLOW, 91); marigold(R, 264, 182, 24, YELLOW, 92); marigold(R, 236, 194, 15, ORANGE, 93);
  return out(R, true);
}

/** the runner under the closing words: a brass band with marigolds and mango leaves, repeats every 390 */
export function border(u) {
  const R = sheet(390, 100, u);
  cut(R, rect(-4, 36, 398, 70), (a, b) => mix(hex("#e9930f"), hex("#b85a06"), clamp((b - 36) / 62)), flat);
  for (const [y, h] of [[34, 5], [44, 2], [92, 5]]) gold(R, rect(-4, y, 398, h), { lift: 1.5 });
  for (let i = -1; i <= 10; i++) { const x = i * 39 + 19.5; leaf(R, x, 69, 90, 19, 6, "#2f6420"); leaf(R, x, 69, 270, 19, 6, "#2f6420"); bead(R, x, 56, 2.6); bead(R, x, 82, 2.6); }
  for (let i = 0; i <= 10; i++) marigold(R, i * 39, 69, 17, i % 2 ? YELLOW : ORANGE, (i % 10) + 30);
  for (let i = -1; i <= 20; i++) marigold(R, i * 19.5 + 9.75, 33, 8, i % 2 ? ORANGE : YELLOW, ((i + 20) % 20) + 40);
  return out(R, true);
}

/** an arched brass frame for a photograph, with marigolds at the crown and the foot */
export function frame(u) {
  const R = sheet(280, 374, u);
  const o = (d) => doorway(d, 280 - d, 150 + d * 0.2, 6 + d * 1.5, 368 - d, 5, 0.34), h = (d) => doorwayHole(d, 280 - d, 150 + d * 0.2, 6 + d * 1.5, 368 - d, 5, 0.34);
  gold(R, o(6) + h(14), { bevel: 4, lift: 3 });
  cut(R, o(14) + h(24), "#e07b08", { bevel: 4 });
  gold(R, o(24) + h(30), { bevel: 2.5, lift: 2 });
  for (let y = 170; y < 350; y += 18) for (const x of [19, 261]) bead(R, x, y, 3);
  for (let x = 37; x < 250; x += 18.8) bead(R, x, 349, 3);
  for (const [s, x, y] of [[1, 140, 20], [1, 20, 350], [-1, 260, 350]]) { leaf(R, x, y, 100 * s, 36, 9); if (y < 100) leaf(R, x, y, 260, 36, 9); else leaf(R, x, y, 0, 34, 8); }
  marigold(R, 140, 21, 19, ORANGE, 4); marigold(R, 112, 29, 11, YELLOW, 5); marigold(R, 168, 29, 11, YELLOW, 6);
  marigold(R, 21, 351, 17, ORANGE, 7); marigold(R, 259, 351, 17, ORANGE, 8);
  return out(R, true);
}

export function divider(u) {
  const R = sheet(190, 34, u);
  for (const s of [-1, 1]) {
    gold(R, `M${95 + s * 22} 16L${95 + s * 92} 17L${95 + s * 22} 18.4Z`);
    leaf(R, 95 + s * 12, 17, s * 72, 28, 6.4); leaf(R, 95 + s * 12, 17, s * 112, 24, 5.6, "#316320");
    for (const [a, r] of [[50, 2.8], [64, 2.2]]) bead(R, 95 + s * a, 17, r);
  }
  marigold(R, 95, 17, 15, ORANGE, 12);
  return out(R, true);
}

/** one round brass thali with the sign of the celebration */
function thali(u, icon) {
  const R = sheet(132, 132, u);
  gold(R, circle(66, 66, 63), { bevel: 6, lift: 3 });
  cut(R, circle(66, 66, 55), (a, b) => mix(hex("#2f6a26"), hex("#173f16"), clamp(Math.hypot(a - 56, b - 50) / 80)), { bevel: 3 });
  for (let i = 0; i < 36; i++) bead(R, ...at(66, 66, 59, i * 10), 1.7);
  icon(R);
  return out(R, true);
}
const fire = (R, x, y, s) => { for (const [w, h, c] of [[10, 30, "#ee8420"], [6.4, 21, "#ffbd3d"], [3, 12, "#fff3c4"]]) cut(R, `M${x} ${y}C${x - w * s} ${y - 2} ${x - w * s} ${y - 12} ${x} ${y - h * s}C${x + w * s} ${y - 12} ${x + w * s} ${y - 2} ${x} ${y}Z`, c, { bevel: 1.5 }); };
const CREAM = "#fff3d4", RED = "#b83a1c";
const icons = {
  haldi(R) {
    gold(R, "M32 68H100C98 90 84 100 66 100C48 100 34 90 32 68Z", { bevel: 14, lift: 3 }); gold(R, rect(50, 101, 32, 5));
    gold(R, circle(66, 68, 36, 9), { bevel: 3 });
    cut(R, "M37 68C42 56 56 58 62 46C68 38 74 50 80 48C86 58 92 60 95 68C84 76 48 76 37 68Z", "#ffc41f", { bevel: 12, depth: 0.9 });
    marigold(R, 40, 98, 10, ORANGE, 1); marigold(R, 93, 98, 10, ORANGE, 2);
  },
  mehndi(R) {
    cut(R, "M53 110L52 93C47 87 39 79 36 72C35 68 41 66 45 70L52 78L51 49C51 43 58 43 58 49L60 71L61 41C61 36 68 36 68 41L69 70L71 45C71 40 78 40 78 45L78 72L81 56C82 51 89 52 88 58L85 86C84 94 80 97 79 110Z", "#f2c69a", { bevel: 6, depth: 0.8, lift: 3 });
    for (let i = 0; i < 8; i++) cut(R, petal(66, 85, i * 45, 10, 2.8), "#7a2e14");
    for (const [x, y] of [[54.5, 49], [64.5, 43], [74.5, 46], [84.5, 57], [41, 71]]) cut(R, circle(x, y, 3), "#7a2e14");
  },
  sangeet(R) {
    for (const s of [-1, 1]) {
      gold(R, `M${66 - s * 30} 96L${66 + s * 22} 42L${66 + s * 28} 47L${66 - s * 24} 101Z`, { bevel: 3, lift: s + 3 });
      for (const t of [0.3, 0.55, 0.8]) cut(R, circle(66 - s * 27 + s * 52 * t, 98 - 54 * t, 4), t === 0.55 ? "#ffd22c" : RED, { bevel: 4 });
      marigold(R, 66 + s * 27, 41, 9, ORANGE, s + 3);
    }
  },
  dhol(R) {
    cut(R, "M36 56C50 45 82 45 96 56L96 84C82 97 50 97 36 84Z", "#c4461a", { bevel: 15, depth: 0.9, lift: 3 });
    for (let i = 0; i < 6; i++) { const x = 40 + i * 10; gold(R, `M${x} 56L${x + 5} 88L${x + 3.4} 88.5L${x - 1.6} 57Z`); gold(R, `M${x + 10} 56L${x + 5} 88L${x + 6.6} 88.5L${x + 11.6} 57Z`); }
    for (const x of [37, 95]) { gold(R, circle(x, 70, 7, 16), { bevel: 3, lift: 2 }); cut(R, circle(x, 70, 4, 12), CREAM); }
    gold(R, "M40 34L68 49L66 52L38 37Z"); gold(R, "M92 34L64 49L66 52L94 37Z"); bead(R, 39, 35, 4); bead(R, 93, 35, 4);
  },
  mandap(R) {
    gold(R, rect(34, 95, 64, 5)); gold(R, rect(30, 101, 72, 4));
    for (const x of [39, 54, 72, 87]) gold(R, rect(x, 58, 6, 37), { bevel: 3 });
    cut(R, "M32 58C38 46 52 48 66 30C80 48 94 46 100 58Z", "#e8780c", { bevel: 10, lift: 2.5 });
    for (let x = 36; x < 100; x += 10) marigold(R, x, 60, 5.4, YELLOW, x);
    bead(R, 66, 28, 4); fire(R, 66, 93, 0.75);
  },
  varmala(R) {
    for (let i = 0; i < 20; i++) { const t = i * 18, [x, y] = [66 + Math.sin((t * PI) / 180) * 29, 62 - Math.cos((t * PI) / 180) * 33]; marigold(R, x, y, 9, i % 3 === 0 ? ["#c4264e", "#de4468", "#ef6b84", "#f89aa8"] : i % 3 === 1 ? ORANGE : YELLOW, i); }
    for (const k of [-24, 0, 24]) gold(R, petal(66, 95, 180 + k, 18, 4), { bevel: 2 });
  },
  diya(R) {
    for (const a of [-72, -46, 46, 72]) leaf(R, 66, 98, a, 34, 9, "#6fa83a");
    cut(R, "M34 76L98 76C94 94 82 102 66 102C50 102 38 94 34 76Z", "#c25a24", { bevel: 12, depth: 0.9, lift: 3 }); gold(R, circle(66, 76, 32, 5));
    for (let i = -2; i <= 2; i++) bead(R, 66 + i * 10, 88, 2.4);
    fire(R, 66, 74, 1.45);
  },
  kalash(R) {
    for (const a of [-58, -28, 28, 58]) leaf(R, 66, 62, a, 34, 8, "#6fa83a");
    cut(R, "M54 54C54 30 78 30 78 54Z", "#8a4a22", { bevel: 9, depth: 0.8 }); gold(R, rect(50, 56, 32, 6));
    gold(R, "M56 64C34 74 41 102 66 102C91 102 98 74 76 64Z", { bevel: 16, lift: 3 }); gold(R, rect(52, 102, 28, 5));
    for (const x of [54, 66, 78]) cut(R, circle(x, 82, 3.6), RED, { bevel: 3 });
  },
};
export const EVENTS = Object.keys(icons);
export const event = (k, u) => thali(u, icons[k]);
export const orange = (u) => bloom(u, ORANGE);
export const yellow = (u) => bloom(u, YELLOW);
