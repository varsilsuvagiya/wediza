// The pictures of the Kankavati design: cream paper, a red cloth, the tied thread, kumkum, rice and a brass thali.
// All shapes and light are calculated here.
import { hex, mix, fbm, hash, clamp } from "../aaras/relief.mjs";
import { PI, sheet, out, rect, circle, petal, doorway, doorwayHole, shape, gold, bead } from "../aaras/marble.mjs";

const LEAF = "#2f7a32", LIME = "#6fae2f", CREAM = "#fbf2da", RED = "#a02018", KUMKUM = "#c01f12", MARIGOLD = "#f6b417", SAFFRON = "#e5761a", RICE = "#fbf6e6";
const flat = { bevel: 1, depth: 0, lift: 0, gloss: 0 };

function marigold(R, x, y, r, col = MARIGOLD) {
  for (let i = 0; i < 10; i++) shape(R, petal(x, y, i * 36, r, r * 0.34), { fill: col, bevel: r * 0.3, lift: 1 });
  for (let i = 0; i < 7; i++) shape(R, petal(x, y, i * 51 + 18, r * 0.62, r * 0.26), { fill: "#ffcb3d", bevel: r * 0.22, lift: 0.8 });
  shape(R, circle(x, y, r * 0.22), { fill: "#d9860c", bevel: r * 0.2, lift: 0.4 });
}
const mango = (R, x, y, a, l) => { shape(R, petal(x, y, a, l, l * 0.17), { fill: LEAF, bevel: l * 0.11, lift: 1 }); shape(R, petal(x, y, a, l * 0.82, 0.55), { fill: "#b9d66a", bevel: 0.5, lift: 0.2 }); };
const grainAt = (R, x, y, a, l = 9) => shape(R, petal(x, y, a, l, l * 0.2), { fill: RICE, bevel: l * 0.14, lift: 1 });

/** cream handmade paper, repeats both ways */
export function paper(u) {
  const R = sheet(390, 390, u), T = PI * 2 / 390;
  // noise on a torus, so that the tile has no seam
  const n = (a, b, f, seed) => (fbm(Math.cos(a * T) * f, Math.sin(a * T) * f + Math.cos(b * T) * f, 3, seed) + fbm(Math.sin(b * T) * f, Math.cos(a * T) * f, 3, seed + 1)) / 2;
  shape(R, rect(-2, -2, 394, 394), { fill: (a, b) => mix(mix(hex("#f8efd9"), hex("#efdfb8"), clamp((n(a, b, 3, 7) - 0.45) * 2)), hex("#fffaec"), clamp((n(a, b, 22, 13) - 0.56) * 2.4)), ...flat });
  for (let i = 0; i < 260; i++) {
    const x = 6 + hash(i, 1, 51) * 378, y = 6 + hash(i, 2, 51) * 378;
    shape(R, petal(x, y, hash(i, 3, 51) * 360, 3 + hash(i, 4, 51) * 6, 0.45), { fill: i % 3 ? "#d9c08c" : "#fffdf2", bevel: 0.4, depth: 0, lift: 0, gloss: 0 });
  }
  return out(R);
}

/** red cloth with a small woven brass dot, repeats both ways */
export function cloth(u) {
  const R = sheet(240, 240, u);
  shape(R, rect(-2, -2, 244, 244), { fill: (a, b) => mix(hex("#7d1a14"), hex("#69120e"), clamp(0.5 + Math.sin((a + b) * PI / 3) * 0.3 + Math.sin((a - b) * PI / 5) * 0.2)), ...flat });
  for (let j = 0; j <= 6; j++)
    for (let i = 0; i <= 6; i++) {
      const x = i * 40 + (j % 2) * 20, y = j * 40;
      for (const dx of [0, -240]) for (const a of [0, 90, 180, 270]) shape(R, petal(x + dx, y, a, 4, 1.3), { fill: "#8d3a1c", bevel: 0.8, depth: 0.2, lift: 0.2, gloss: 0 });
    }
  return out(R);
}

/** one fold of the closed letter; its inner edge is the right one */
export function flap(u) {
  const R = sheet(180, 600, u);
  shape(R, rect(0, 0, 180, 600), { fill: (a, b) => mix(mix(hex("#f6e8c6"), hex("#eed9a8"), clamp((fbm(a / 30, b / 30, 3, 9) - 0.45) * 2)), hex("#d9bd84"), clamp((a - 150) / 30)), ...flat });
  for (const [d, w, c] of [[8, 9, RED], [21, 3, "gold"]]) {
    const parts = [rect(d, d, 180 - d, w), rect(d, 600 - d - w, 180 - d, w), rect(d, d, w, 600 - 2 * d)];
    for (const p of parts) if (c === "gold") gold(R, p, { bevel: 1.5, lift: 1 }); else shape(R, p, { fill: c, bevel: 3, lift: 1 });
  }
  // half of a rosette on the inner edge, completed by the other fold
  const cx = 180, cy = 190;
  for (let i = 0; i < 16; i++) shape(R, petal(cx, cy, i * 22.5, 74, 11), { fill: i % 2 ? RED : "#c9972f", bevel: 6, depth: 0.5, lift: 1 });
  gold(R, circle(cx, cy, 36), { bevel: 8, lift: 3 });
  shape(R, circle(cx, cy, 28), { fill: CREAM, bevel: 3, lift: 1 });
  for (let i = 0; i < 10; i++) shape(R, petal(cx, cy, i * 36, 23, 6), { fill: KUMKUM, bevel: 3, lift: 2 });
  gold(R, circle(cx, cy, 8), { bevel: 6, lift: 3 });
  for (let y = 290; y < 560; y += 34) for (let i = 0; i < 4; i++) shape(R, petal(150, y, i * 90, 9, 3), { fill: "#c9972f", bevel: 1.5, lift: 0.8 });
  return out(R, true);
}

/** a corner of the letter: a mango leaf spray with a marigold */
export function corner(u) {
  const R = sheet(90, 90, u);
  gold(R, "M8 8L84 8L84 10.4L10.4 10.4L10.4 84L8 84Z", { bevel: 1, lift: 1 });
  for (const a of [96, 118, 140, 174]) mango(R, 20, 20, a, a === 140 ? 46 : 36);
  marigold(R, 20, 20, 14); marigold(R, 46, 14, 7, SAFFRON); marigold(R, 14, 46, 7, SAFFRON);
  return out(R, true);
}

/** the nada chhadi: red and yellow threads twisted, repeats every 390 */
export function thread(u) {
  const R = sheet(390, 40, u), step = 13;
  for (const [dy, col] of [[0, "#c4281a"], [PI, "#e9a712"], [PI / 2, "#a81a10"]])
    for (let x = -step; x < 390 + step; x += 3.25) {
      const y = 20 + Math.sin((x / step) * PI + dy) * 4.2;
      shape(R, circle(x, y, 3), { fill: col, bevel: 2.6, depth: 0.7, lift: 1 + Math.cos((x / step) * PI + dy) });
    }
  return out(R, true);
}

export function knot(u) {
  const R = sheet(120, 90, u);
  const loop = (d, col) => shape(R, d, { fill: col, bevel: 2.5, depth: 0.7, lift: 2 });
  for (const s of [-1, 1]) {
    loop(`M60 34C${60 + s * 22} 4 ${60 + s * 56} 8 ${60 + s * 52} 30C${60 + s * 48} 48 ${60 + s * 22} 44 60 38L60 33C${60 + s * 24} 37 ${60 + s * 42} 40 ${60 + s * 44} 28C${60 + s * 46} 16 ${60 + s * 24} 14 60 38Z`, "#c4281a");
    loop(`M58 38C${60 + s * 12} 58 ${60 + s * 14} 68 ${60 + s * 24} 82L${60 + s * 18} 85C${60 + s * 8} 70 ${60 + s * 4} 58 56 40Z`, s < 0 ? "#e9a712" : "#c4281a");
    for (const a of [-16, 0, 16]) shape(R, petal(60 + s * 21, 81, 180 - s * 26 + a, 9, 1.6), { fill: "#e9a712", bevel: 1, lift: 1 });
  }
  shape(R, circle(60, 36, 9, 8), { fill: "#a81a10", bevel: 7, lift: 4 });
  shape(R, rect(54, 33, 12, 2.6), { fill: "#e9a712", bevel: 1.2, lift: 6 });
  return out(R, true);
}

/** the chandlo: a round kumkum mark with grains of rice on it */
export function chandlo(u) {
  const R = sheet(80, 80, u);
  for (let i = 0; i < 20; i++) bead(R, 40 + Math.cos((i / 20) * PI * 2) * 35, 40 + Math.sin((i / 20) * PI * 2) * 35, 2.6);
  shape(R, circle(40, 40, 28), { fill: KUMKUM, bevel: 16, depth: 0.5, lift: 2 });
  for (const [x, y, a] of [[31, 52, 28], [42, 50, -16], [38, 41, 58], [52, 45, -44], [47, 34, 12]]) grainAt(R, x, y, a, 17);
  return out(R, true);
}

export function grain(u) {
  const R = sheet(16, 32, u);
  shape(R, petal(8, 30, 0, 28, 5), { fill: RICE, bevel: 4, lift: 1 });
  return out(R, true);
}

/** the kankavati: a brass pot heaped with kumkum */
export function pot(u) {
  const R = sheet(100, 110, u);
  shape(R, "M26 46C30 22 42 12 50 12C58 12 70 22 74 46Z", { fill: KUMKUM, bevel: 20, depth: 0.7, lift: 2 });
  for (const [x, y, a] of [[44, 26, 20], [56, 30, -30], [50, 18, 70]]) grainAt(R, x, y, a, 7);
  gold(R, rect(18, 44, 64, 9), { bevel: 4, lift: 5 });
  gold(R, "M22 53C14 78 30 92 50 92C70 92 86 78 78 53Z", { bevel: 22, lift: 3 });
  gold(R, "M36 91L64 91L72 104L28 104Z", { bevel: 5, lift: 2 });
  shape(R, rect(23, 66, 54, 4), { fill: RED, bevel: 2, lift: 6 });
  for (let x = 30; x <= 70; x += 10) bead(R, x, 78, 2.6);
  return out(R, true);
}

/** the puja thali seen at a slant: kumkum pot, rice, betel leaves, a nut and marigolds */
export async function thali(u) {
  const { default: sharp } = await import("sharp");
  const R = sheet(320, 190, u), cx = 160, cy = 126;
  const oval = (r, k = 0.38, dy = 0) => circle(cx, cy + dy, r, r * k);
  shape(R, oval(150, 0.36, 12), { fill: "#3f0b07", bevel: 2, depth: 0, lift: 0, gloss: 0 });
  gold(R, oval(150), { bevel: 10, lift: 2 });
  gold(R, oval(136), { bevel: 3, lift: 3 });
  shape(R, oval(130), { fill: (a, b) => mix(hex("#e9c46a"), hex("#a9761f"), clamp((b - 80) / 90)), bevel: 14, depth: 0.3, lift: 1 });
  for (let i = 0; i < 40; i++) bead(R, cx + Math.cos((i / 40) * PI * 2) * 143, cy + Math.sin((i / 40) * PI * 2) * 143 * 0.38, 2.4);
  // betel leaves with a nut on the left
  for (const [x, y, a] of [[76, 140, -38], [92, 146, -8]]) shape(R, `M${x} ${y}C${x - 34} ${y - 6} ${x - 26} ${y - 46} ${x + a / 2} ${y - 52}C${x + 30} ${y - 40} ${x + 28} ${y - 6} ${x} ${y}Z`, { fill: LEAF, bevel: 9, lift: 3 });
  shape(R, circle(86, 120, 12, 13), { fill: "#8a4a22", bevel: 11, lift: 6 });
  // a heap of rice on the right
  shape(R, "M196 140C204 112 220 102 236 102C252 102 266 118 276 140C254 152 218 152 196 140Z", { fill: "#f2e9cf", bevel: 18, lift: 3 });
  for (let i = 0; i < 130; i++) { const t = hash(i, 1, 61), x = 236 + (hash(i, 2, 61) - 0.5) * (14 + t * 62), y = 108 + t * 38; grainAt(R, x, y, hash(i, 3, 61) * 360, 7.5); }
  marigold(R, 118, 158, 15); marigold(R, 202, 162, 13, SAFFRON); marigold(R, 58, 130, 11, SAFFRON);
  const base = await out(R, true).png().toBuffer(), k = await pot(u * 0.98).png().toBuffer();
  return sharp(base).composite([{ input: k, left: Math.round((cx - 49) * u), top: Math.round(30 * u) }]);
}

/** the band below the closing words: red, gold lines and a row of small kumkum dots */
export function border(u) {
  const R = sheet(390, 100, u);
  shape(R, rect(-4, 34, 398, 70), { fill: (a, b) => mix(hex("#8a1d15"), hex("#3d0805"), clamp((b - 34) / 66)), ...flat });
  for (const [y, h] of [[32, 5], [41, 2.4], [93, 5]]) gold(R, rect(-4, y, 398, h), { lift: 1.5 });
  for (let x = 6; x < 390; x += 13) gold(R, petal(x + 0.5, 33, 0, 13, 4.6), { bevel: 3 });
  for (let x = 0; x <= 390; x += 39) {
    gold(R, circle(x, 68, 12), { bevel: 5, lift: 2 });
    shape(R, circle(x, 68, 8), { fill: KUMKUM, bevel: 6, lift: 3 });
    grainAt(R, x, 71, 20, 7);
    for (const a of [45, 135, 225, 315]) shape(R, petal(x + 19.5, 68, a, 10, 2.8), { fill: MARIGOLD, bevel: 1.5 });
  }
  return out(R, true);
}

export function frame(u) {
  const R = sheet(280, 374, u);
  const o = (d) => doorway(d, 280 - d, 150 + d * 0.2, 6 + d * 1.5, 368 - d, 5, 0.34), h = (d) => doorwayHole(d, 280 - d, 150 + d * 0.2, 6 + d * 1.5, 368 - d, 5, 0.34);
  gold(R, o(6) + h(14), { bevel: 4, lift: 3 });
  shape(R, o(14) + h(24), { fill: RED, bevel: 4 });
  gold(R, o(24) + h(30), { bevel: 2.5, lift: 2 });
  for (let y = 170; y < 350; y += 18) for (const x of [19, 261]) bead(R, x, y, 3);
  for (let x = 37; x < 250; x += 18.8) bead(R, x, 349, 3);
  for (const a of [-62, -32, 32, 62]) mango(R, 140, 22, a, 34);
  marigold(R, 140, 20, 14); marigold(R, 20, 352, 15); marigold(R, 260, 352, 15);
  return out(R, true);
}

export function divider(u) {
  const R = sheet(190, 34, u);
  for (const s of [-1, 1]) {
    gold(R, `M${95 + s * 20} 16L${95 + s * 92} 17L${95 + s * 20} 18.4Z`);
    for (const [a, r] of [[30, 4], [46, 3], [60, 2.2]]) bead(R, 95 + s * a, 17, r);
  }
  gold(R, circle(95, 17, 14), { bevel: 5, lift: 2 });
  shape(R, circle(95, 17, 9.5), { fill: KUMKUM, bevel: 7, lift: 2 });
  grainAt(R, 95, 21, 24, 8);
  return out(R, true);
}

/** one arched red tile with the sign of the celebration */
function tile(u, icon) {
  const R = sheet(132, 132, u);
  gold(R, doorway(8, 124, 56, 2, 128, 4, 0.34), { bevel: 4, lift: 3 });
  shape(R, doorway(14, 118, 58, 10, 122, 4, 0.34), { fill: (a, b) => mix(hex("#a3261b"), hex("#571009"), clamp((b - 10) / 112)), bevel: 3 });
  icon(R);
  return out(R, true);
}
const fire = (R, x, y, s) => { for (const [w, h, c] of [[10, 30, "#ee8420"], [6.4, 21, "#ffbd3d"], [3, 12, "#fff3c4"]]) shape(R, `M${x} ${y}C${x - w * s} ${y - 2} ${x - w * s} ${y - 12} ${x} ${y - h * s}C${x + w * s} ${y - 12} ${x + w * s} ${y - 2} ${x} ${y}Z`, { fill: c, bevel: 1.5, depth: 0.3 }); };
const icons = {
  haldi(R) {
    for (const a of [-70, -40, 40, 70]) shape(R, petal(66, 84, a, 32, 8), { fill: LIME, bevel: 6, lift: 1 });
    shape(R, "M44 76C50 56 58 60 66 52C74 60 84 56 88 76Z", { fill: "#f0ab17", bevel: 12, lift: 2 });
    gold(R, "M36 74L96 74C93 92 80 102 66 102C52 102 39 92 36 74Z", { bevel: 12, lift: 3 }); gold(R, rect(50, 103, 32, 5));
  },
  mehndi(R) {
    gold(R, "M55 108L53 92C48 86 40 78 37 71C36 67 42 65 46 69L53 77L52 50C52 44 59 44 59 50L61 71L62 42C62 37 69 37 69 42L70 71L72 46C72 41 79 41 79 46L79 73L82 57C83 52 90 53 89 59L86 85C85 93 81 96 80 108Z", { bevel: 5, lift: 3 });
    for (let i = 0; i < 8; i++) shape(R, petal(68, 85, i * 45, 10, 2.8), { fill: "#8a1210", bevel: 1.4 });
    for (const [x, y] of [[55.5, 51], [65.5, 44], [75.5, 48], [85.5, 59], [42, 70]]) shape(R, circle(x, y, 2.4), { fill: "#8a1210", bevel: 2 });
  },
  sangeet(R) {
    for (const s of [-1, 1]) {
      gold(R, `M${66 - s * 30} 100L${66 + s * 22} 46L${66 + s * 28} 51L${66 - s * 24} 105Z`, { bevel: 3, lift: s + 3 });
      for (const t of [0.3, 0.55, 0.8]) shape(R, circle(66 - s * 27 + s * 52 * t, 102 - 54 * t, 3.8), { fill: t === 0.55 ? LIME : "#d8447c", bevel: 4, lift: 4 });
      shape(R, circle(66 + s * 28, 44, 5.6), { fill: "#d8447c", bevel: 6, lift: 2 });
    }
    for (const [x, y] of [[66, 42], [40, 70], [92, 70]]) bead(R, x, y, 3.4);
  },
  dhol(R) {
    gold(R, "M38 62C51 51 81 51 94 62L94 90C81 103 51 103 38 90Z", { bevel: 15, lift: 3 });
    for (let i = 0; i < 6; i++) { const x = 42 + i * 9.6; shape(R, `M${x} 62L${x + 4.8} 92L${x + 3.4} 92.5L${x - 1.4} 63Z`, { fill: "#7a0f0d", bevel: 0.8, lift: 0.6 }); shape(R, `M${x + 9.6} 62L${x + 4.8} 92L${x + 6.2} 92.5L${x + 11} 63Z`, { fill: "#7a0f0d", bevel: 0.8, lift: 0.6 }); }
    for (const x of [39, 93]) { gold(R, circle(x, 76, 6.4, 15), { bevel: 3, lift: 2 }); shape(R, circle(x, 76, 3.6, 11), { fill: CREAM, bevel: 2 }); }
    gold(R, "M42 40L70 55L68 58L40 43Z"); gold(R, "M90 40L62 55L64 58L92 43Z"); bead(R, 41, 41, 3.8); bead(R, 91, 41, 3.8);
  },
  mandap(R) {
    gold(R, rect(34, 100, 64, 5)); gold(R, rect(30, 106, 72, 4));
    for (const x of [39, 54, 72, 87]) gold(R, rect(x, 64, 6, 36), { bevel: 3 });
    gold(R, "M32 64C38 52 52 54 66 36C80 54 94 52 100 64Z", { bevel: 10, lift: 2.5 });
    for (let x = 38; x < 98; x += 8.2) shape(R, petal(x, 65, 180, 8, 3.2), { fill: MARIGOLD, bevel: 2, lift: 0.8 });
    bead(R, 66, 33, 4); fire(R, 66, 98, 0.75);
  },
  varmala(R) {
    for (let i = 0; i < 24; i++) {
      const t = (i * 2 * PI) / 24, x = 66 + Math.sin(t) * 27, y = 70 - Math.cos(t) * 31;
      marigold(R, x, y, 7.4, i % 3 === 0 ? "#d8447c" : i % 3 === 1 ? SAFFRON : MARIGOLD);
    }
    for (const k of [-26, 0, 26]) gold(R, petal(66, 101, 180 + k, 14, 3.4), { bevel: 2 });
  },
  diya(R) {
    for (const a of [-75, -48, 48, 75]) shape(R, petal(66, 98, a, 32, 8), { fill: LIME, bevel: 6 });
    gold(R, "M38 80L94 80C90 96 79 103 66 103C53 103 42 96 38 80Z", { bevel: 11, lift: 3 }); gold(R, circle(66, 80, 29, 4));
    for (let i = -2; i <= 2; i++) bead(R, 66 + i * 9, 90, 2.2);
    fire(R, 66, 78, 1.45);
  },
  kalash(R) {
    for (const a of [-58, -28, 28, 58]) shape(R, petal(66, 66, a, 30, 7), { fill: LIME, bevel: 5, lift: 1 });
    shape(R, "M54 58C54 34 78 34 78 58Z", { fill: "#8a4a22", bevel: 9, lift: 2 }); gold(R, rect(50, 60, 32, 6));
    gold(R, "M56 68C34 78 41 106 66 106C91 106 98 78 76 68Z", { bevel: 16, lift: 3 }); gold(R, rect(52, 106, 28, 5));
    for (const x of [54, 66, 78]) shape(R, circle(x, 86, 3.4), { fill: RED, bevel: 3 });
  },
};
export const EVENTS = Object.keys(icons);
export const event = (k, u) => tile(u, icons[k]);
