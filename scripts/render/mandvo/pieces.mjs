// The pictures of the Mandvo design: banana posts, a turmeric canopy, mango-leaf strings, stacked clay pots and a rangoli floor.
// All shapes and light are calculated here.
import { hex, mix, fbm, hash, clamp } from "../aaras/relief.mjs";
import { PI, sheet, out, rect, circle, petal, doorway, doorwayHole, shape, gold, bead } from "../aaras/marble.mjs";

const LEAF = "#2f7a32", LEAF_D = "#1d5a2a", LIME = "#6fae2f", STEM = "#a9c45a", CREAM = "#fdf7e4", TURMERIC = "#eaa912", SAFFRON = "#e5761a", MARIGOLD = "#f6b417", RED = "#b8321c", CLAY = "#b4532a", DEEP = "#14452a";
const flat = { bevel: 1, depth: 0, lift: 0, gloss: 0 };

function marigold(R, x, y, r, col = MARIGOLD) {
  for (let i = 0; i < 10; i++) shape(R, petal(x, y, i * 36, r, r * 0.34), { fill: col, bevel: r * 0.3, lift: 1 });
  for (let i = 0; i < 7; i++) shape(R, petal(x, y, i * 51 + 18, r * 0.62, r * 0.26), { fill: "#ffcb3d", bevel: r * 0.22, lift: 0.8 });
  shape(R, circle(x, y, r * 0.22), { fill: "#d9860c", bevel: r * 0.2, lift: 0.4 });
}
/** a mango leaf from (x, y) towards angle a */
function mango(R, x, y, a, l, col = LEAF) {
  shape(R, petal(x, y, a, l, l * 0.17), { fill: col, bevel: l * 0.11, lift: 1 });
  shape(R, petal(x, y, a, l * 0.82, 0.55), { fill: "#b9d66a", bevel: 0.5, lift: 0.2 });
}

/** one torn banana leaf: a broad blade along a curved rib, from (x, y) to (tx, ty) */
function banana(R, x, y, tx, ty, wide, col, seed) {
  const mx = (x + tx) / 2, my = Math.min(y, ty) - Math.abs(tx - x) * 0.22;
  const at = (t) => [(1 - t) ** 2 * x + 2 * (1 - t) * t * mx + t * t * tx, (1 - t) ** 2 * y + 2 * (1 - t) * t * my + t * t * ty];
  const N = 26;
  for (const side of [-1, 1])
    for (let i = 1; i < N; i++) {
      const t = i / N, [px, py] = at(t), [qx, qy] = at(Math.min(1, t + 0.05));
      const tang = Math.atan2(qy - py, qx - px), w = Math.sin(PI * clamp(t * 0.92 + 0.06)) * wide * (0.82 + hash(i, side + 2, seed) * 0.3);
      const out_ = tang + side * PI * 0.4, ex = px + Math.cos(out_) * w, ey = py + Math.sin(out_) * w;
      const [bx, by] = at(Math.max(0, t - 0.045)), [cx, cy] = at(Math.min(1, t + 0.045));
      const tone = mix(hex(col), hex(side < 0 ? "#8cc43c" : LEAF_D), hash(i, 7, seed) * 0.35);
      shape(R, `M${bx} ${by}L${ex - Math.cos(tang) * 3} ${ey - Math.sin(tang) * 3}Q${ex + Math.cos(tang) * 5} ${ey + Math.sin(tang) * 5} ${cx} ${cy}Z`, { fill: () => tone, bevel: 3, depth: 0.25, lift: 0.6 });
    }
  for (let i = 0; i < N; i++) {
    const [a, b] = at(i / N), [c, d] = at((i + 1) / N), r = 3.2 * (1 - i / N) + 0.6;
    shape(R, `M${a} ${b - r}L${c} ${d - r}L${c} ${d + r}L${a} ${b + r}Z`, { fill: "#c3d873", bevel: r, lift: 1 });
  }
}

/** a standing banana stem with its leaves and flower bands; 170 x 760, its foot runs out at the bottom */
export function post(u) {
  const R = sheet(170, 760, u), x = 85;
  const stem = (a, b) => {
    const k = (a - x) / 15, streak = fbm(a / 2.2, b / 90, 3, 11) - 0.5;
    return mix(mix(hex("#c9dd82"), hex(STEM), clamp(Math.abs(k) + streak)), hex("#6d8f36"), clamp((k - 0.15) * 0.8 + streak * 1.4));
  };
  shape(R, `M${x - 12} 108L${x + 12} 108L${x + 16} 760L${x - 16} 760Z`, { fill: stem, bevel: 12, depth: 0.7, lift: 3, gloss: 0.12 });
  for (let y = 190; y < 740; y += 96) shape(R, `M${x - 14} ${y}Q${x} ${y + 9} ${x + 14} ${y - 22}L${x + 14} ${y - 17}Q${x} ${y + 16} ${x - 14} ${y + 6}Z`, { fill: "#8fae45", bevel: 2, lift: 1 });
  banana(R, x, 122, 16, 150, 17, LEAF_D, 3);
  banana(R, x, 122, 156, 160, 17, LEAF_D, 5);
  banana(R, x, 118, 14, 76, 22, LEAF, 7);
  banana(R, x, 118, 158, 70, 22, LEAF, 9);
  banana(R, x, 114, 56, 12, 17, LIME, 11);
  banana(R, x, 114, 122, 22, 17, LEAF, 13);
  for (const y of [150, 330]) {
    shape(R, rect(x - 15, y - 3, 30, 6), { fill: RED, bevel: 3, lift: 2 });
    for (let i = -2; i <= 2; i++) marigold(R, x + i * 8, y + 7 + (i % 2 ? 2 : 0), 6.5, i % 2 ? SAFFRON : MARIGOLD);
  }
  return out(R, true);
}

/** turmeric cloth with a red scalloped hem on a bamboo pole; repeats every 390 */
export function canopy(u) {
  const R = sheet(390, 100, u), step = 48.75;
  const cloth = (a, b) => {
    const fold = Math.sin((a / step) * PI * 2) * 0.5 + Math.sin((a / 390) * PI * 18 + b / 40) * 0.18;
    return mix(mix(hex(TURMERIC), hex("#ffd45a"), clamp(fold)), hex("#c57a06"), clamp(-fold));
  };
  shape(R, rect(-4, 0, 398, 52), { fill: cloth, ...flat });
  for (let x = -step; x < 390 + step; x += step) {
    shape(R, `M${x} 50L${x + step} 50Q${x + step} 78 ${x + step / 2} 82Q${x} 78 ${x} 50Z`, { fill: cloth, bevel: 6, depth: 0.4, lift: 2 });
    shape(R, `M${x} 68Q${x + 6} 80 ${x + step / 2} 82Q${x + step - 6} 80 ${x + step} 68L${x + step} 73Q${x + step - 8} 87 ${x + step / 2} 89Q${x + 8} 87 ${x} 73Z`, { fill: RED, bevel: 2, lift: 3 });
    bead(R, x + step / 2, 91, 3.2);
    for (const a of [-45, 0, 45]) shape(R, petal(x + step / 2, 66, 180 + a, 13, 3.2), { fill: RED, bevel: 1.5, lift: 1 });
    bead(R, x + step / 2, 66, 2.6);
  }
  shape(R, rect(-4, 30, 398, 9), { fill: "#c79a4e", bevel: 4.5, lift: 4, gloss: 0.2 });
  gold(R, rect(-4, 48, 398, 3.4), { lift: 2 });
  return out(R, true);
}

/** mango leaves and marigolds hanging from a cord in two swags; repeats every 390 */
export function toran(u) {
  const R = sheet(390, 110, u);
  const sag = (x) => 9 + Math.sin(((x % 195) / 195) * PI) * 22;
  for (let x = 7; x < 390; x += 15) {
    const y = sag(x), k = Math.round(x / 15);
    mango(R, x, y, 180 + ((k % 2) * 2 - 1) * 9, k % 3 === 0 ? 46 : 36, k % 2 ? LEAF : LEAF_D);
  }
  for (let x = 0; x <= 390; x += 9.75) marigold(R, x, sag(x), 6.4, Math.round(x / 9.75) % 2 ? SAFFRON : MARIGOLD);
  for (const x of [0, 195, 390]) {
    for (let i = 1; i < 6; i++) marigold(R, x, 9 + i * 10.5, 6.6 - i * 0.25, i % 2 ? MARIGOLD : SAFFRON);
    for (const a of [-28, 0, 28]) mango(R, x, 68, 180 + a, 24);
  }
  return out(R, true);
}

/** one painted clay pot, its belly centred at (x, y) */
function pot(R, x, y, r, col) {
  const h = r * 0.86;
  shape(R, `M${x - r * 0.42} ${y - h}C${x - r * 1.28} ${y - h * 0.6} ${x - r * 1.12} ${y + h} ${x} ${y + h}C${x + r * 1.12} ${y + h} ${x + r * 1.28} ${y - h * 0.6} ${x + r * 0.42} ${y - h}Z`, { fill: col, bevel: r * 0.75, depth: 0.9, lift: 3, gloss: 0.18 });
  shape(R, rect(x - r * 0.56, y - h - r * 0.2, r * 1.12, r * 0.24), { fill: col, bevel: r * 0.1, lift: 4 });
  shape(R, rect(x - r * 0.95, y - r * 0.16, r * 1.9, r * 0.1), { fill: CREAM, bevel: 1, lift: 4 });
  shape(R, rect(x - r * 0.9, y + r * 0.28, r * 1.8, r * 0.08), { fill: CREAM, bevel: 1, lift: 4 });
  for (let i = -3; i <= 3; i++) shape(R, circle(x + i * r * 0.25, y + r * 0.1, r * 0.075), { fill: TURMERIC, bevel: 1.5, lift: 4.5 });
  for (let i = -2; i <= 2; i++) shape(R, petal(x + i * r * 0.3, y - r * 0.24, 0, r * 0.24, r * 0.08), { fill: CREAM, bevel: 1, lift: 4 });
}

/** the chori: three pots, one on another, with leaves and a coconut on top */
export function pots(u) {
  const R = sheet(96, 180, u);
  for (const a of [-62, -30, 30, 62]) mango(R, 48, 52, a, 34);
  pot(R, 48, 144, 36, CLAY);
  pot(R, 48, 94, 28, "#c25e2e");
  pot(R, 48, 58, 19, "#a9481f");
  shape(R, "M36 40C36 16 60 16 60 40Z", { fill: "#8a4a22", bevel: 10, lift: 5 });
  shape(R, petal(48, 24, 0, 12, 3), { fill: "#d9b56a", bevel: 1.5, lift: 6 });
  return out(R, true);
}

/** earth floor with a cream hem and a row of rangoli flowers; repeats every 390 */
export function ground(u) {
  const R = sheet(390, 180, u);
  shape(R, rect(-4, 20, 398, 164), { fill: (a, b) => mix(mix(hex("#d9a266"), hex("#b87a44"), clamp((b - 20) / 150)), hex("#8e5a30"), clamp((fbm((a % 390) / 7, b / 7, 3, 5) - 0.55) * 1.5)), ...flat });
  shape(R, rect(-4, 14, 398, 9), { fill: CREAM, bevel: 4, lift: 3 });
  shape(R, rect(-4, 23, 398, 5), { fill: RED, bevel: 2, lift: 1 });
  for (let i = 0; i < 70; i++) {
    const x = hash(i, 1, 33) * 390, y = 6 + hash(i, 2, 33) * 8;
    for (const dx of [-390, 0, 390]) shape(R, petal(x + dx, y + 9, (hash(i, 3, 33) - 0.5) * 70, 9 + hash(i, 4, 33) * 9, 1.6), { fill: i % 2 ? LEAF : LIME, bevel: 1, lift: 0.5 });
  }
  for (let x = 0; x <= 390; x += 39) {
    for (let i = 0; i < 6; i++) shape(R, petal(x, 52, i * 60, 9, 3.4), { fill: CREAM, bevel: 1.5, lift: 0.6 });
    shape(R, circle(x, 52, 2.8), { fill: RED, bevel: 2 });
    shape(R, circle(x + 19.5, 52, 2.2), { fill: CREAM, bevel: 1.5 });
  }
  return out(R, true);
}

/** the chowk: a round rangoli on the floor, seen at a slant, with the kalash on it */
export async function chowk(u) {
  const { default: sharp } = await import("sharp");
  const R = sheet(260, 110, u), cx = 130, cy = 72;
  const oval = (r, k = 0.3) => circle(cx, cy, r, r * k);
  shape(R, oval(126), { fill: CREAM, bevel: 3, lift: 1 });
  shape(R, oval(118), { fill: RED, bevel: 2, lift: 1 });
  shape(R, oval(106), { fill: TURMERIC, bevel: 2, lift: 1 });
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * PI * 2, x = cx + Math.cos(a) * 92, y = cy + Math.sin(a) * 92 * 0.3;
    shape(R, circle(x, y, 8, 3.8), { fill: i % 2 ? CREAM : LEAF, bevel: 2, lift: 1 });
  }
  shape(R, oval(74), { fill: CREAM, bevel: 2, lift: 1 });
  shape(R, oval(64), { fill: LEAF_D, bevel: 2, lift: 1 });
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * PI * 2;
    shape(R, circle(cx + Math.cos(a) * 49, cy + Math.sin(a) * 15, 7, 3), { fill: MARIGOLD, bevel: 2, lift: 1 });
  }
  const floor = await out(R, true).png().toBuffer(), k = await kalash(u * 0.82).png().toBuffer();
  return sharp(floor).composite([{ input: k, left: Math.round((cx - 41) * u), top: 0 }]);
}

/** a brass kalash with mango leaves and a coconut */
export function kalash(u) {
  const R = sheet(100, 110, u);
  for (const a of [-72, -44, 44, 72]) mango(R, 50, 46, a, 40);
  for (const a of [-20, 20]) mango(R, 50, 42, a, 34, LIME);
  shape(R, "M34 38C34 6 66 6 66 38Z", { fill: "#8a4a22", bevel: 14, lift: 3 });
  shape(R, petal(50, 14, 0, 13, 3.4), { fill: "#d9b56a", bevel: 2, lift: 4 });
  gold(R, rect(32, 38, 36, 8), { bevel: 4, lift: 4 });
  gold(R, "M38 46C8 58 16 96 50 96C84 96 92 58 62 46Z", { bevel: 24, lift: 3 });
  gold(R, rect(34, 96, 32, 8), { bevel: 3, lift: 2 });
  shape(R, rect(22, 66, 56, 5), { fill: RED, bevel: 2, lift: 5 });
  for (let x = 30; x <= 70; x += 10) shape(R, circle(x, 80, 3.2), { fill: RED, bevel: 3, lift: 5 });
  return out(R, true);
}

/** a tile of faint leaves for the green sections; repeats both ways */
export function leafTile(u) {
  const R = sheet(240, 240, u);
  for (let i = 0; i < 12; i++) {
    const x = (i % 3) * 80 + 20 + hash(i, 1, 41) * 36, y = Math.floor(i / 3) * 60 + 14 + hash(i, 2, 41) * 24, a = hash(i, 3, 41) * 360;
    for (const [dx, dy] of [[0, 0], [-240, 0], [240, 0], [0, -240], [0, 240]]) {
      shape(R, petal(x + dx, y + dy, a, 30, 6), { fill: "#2c6b42", bevel: 2, depth: 0.2, lift: 0, gloss: 0 });
      shape(R, petal(x + dx, y + dy, a + 46, 20, 4), { fill: "#245c39", bevel: 2, depth: 0.2, lift: 0, gloss: 0 });
    }
  }
  return out(R, true);
}

export function petalPiece(u) {
  const R = sheet(32, 32, u);
  shape(R, petal(16, 30, 12, 27, 9), { fill: MARIGOLD, bevel: 7, lift: 1 });
  shape(R, petal(16, 29, 12, 18, 3), { fill: "#ffd766", bevel: 2, lift: 1 });
  return out(R, true);
}

/** the band below the closing words: green, gold lines and a row of small pots */
export function border(u) {
  const R = sheet(390, 100, u);
  shape(R, rect(-4, 34, 398, 70), { fill: (a, b) => mix(hex("#1f5c33"), hex("#0c2c19"), clamp((b - 34) / 66)), ...flat });
  for (const [y, h] of [[32, 5], [41, 2.4], [93, 5]]) gold(R, rect(-4, y, 398, h), { lift: 1.5 });
  for (let x = 6; x < 390; x += 13) gold(R, petal(x + 0.5, 33, 0, 13, 4.6), { bevel: 3 });
  for (let x = 0; x <= 390; x += 39) {
    pot(R, x, 74, 13, CLAY);
    mango(R, x, 62, -40, 13); mango(R, x, 62, 40, 13);
    marigold(R, x + 19.5, 68, 6, SAFFRON);
  }
  return out(R, true);
}

export function frame(u) {
  const R = sheet(280, 374, u);
  const o = (d) => doorway(d, 280 - d, 150 + d * 0.2, 6 + d * 1.5, 368 - d, 5, 0.34), h = (d) => doorwayHole(d, 280 - d, 150 + d * 0.2, 6 + d * 1.5, 368 - d, 5, 0.34);
  gold(R, o(6) + h(14), { bevel: 4, lift: 3 });
  shape(R, o(14) + h(24), { fill: DEEP, bevel: 4 });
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
    gold(R, `M${95 + s * 22} 16L${95 + s * 92} 17L${95 + s * 22} 18.4Z`);
    mango(R, 95 + s * 9, 17, s * 90, 30);
    for (const [a, r] of [[48, 2.6], [62, 2.2]]) bead(R, 95 + s * a, 17, r);
  }
  marigold(R, 95, 17, 11);
  return out(R, true);
}

/** one arched green tile with the sign of the celebration */
function tile(u, icon) {
  const R = sheet(132, 132, u);
  gold(R, doorway(8, 124, 56, 2, 128, 4, 0.34), { bevel: 4, lift: 3 });
  shape(R, doorway(14, 118, 58, 10, 122, 4, 0.34), { fill: (a, b) => mix(hex("#2b7046"), hex("#0f3820"), clamp((b - 10) / 112)), bevel: 3 });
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
