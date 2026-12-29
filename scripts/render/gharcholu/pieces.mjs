// The pictures of the Gharcholu design: bridal silk, gold zari and tie-dye dots. All shapes and light are calculated here.
import { hex, mix, fbm, clamp } from "../aaras/relief.mjs";
import { PI, sheet, out, rect, circle, petal, shape, gold, bead } from "../aaras/marble.mjs";

const VERMILION = "#be1e1a", IVORY = "#f8efdc", GREEN = "#1f7a4d", PINK = "#c8246a", LIGHT = "#f6dc9a";

/** woven silk: soft folds, a fine weave and, on request, rows of tie-dye dots */
function silk(base, { fold = 0.14, wave = 0.04, dots = 0, step = 15 } = {}) {
  const c = hex(base), light = hex("#fff1cf"), dark = hex("#3a0504");
  return (x, y) => {
    const f = Math.sin(x * wave + y * wave * 0.22 + fbm(x / 110, y / 300, 3, 7) * 7);
    const grain = (fbm(x * 1.4, y * 0.35, 2, 3) - 0.5) * 0.09 + (fbm(x * 0.35, y * 1.4, 2, 5) - 0.5) * 0.07;
    const k = f * fold + grain;
    let col = k > 0 ? mix(c, light, k * 0.7) : mix(c, dark, -k);
    if (dots) {
      const row = Math.round(y / step), ox = (row % 2) * step / 2;
      const d = Math.hypot(x - (Math.round((x - ox) / step) * step + ox), y - row * step);
      if (d < 1.6) col = mix(col, hex(LIGHT), dots);
      else if (d < 3.3) col = mix(col, dark, dots * 0.38);
    }
    return col;
  };
}
const cloth = (R, d, base, o = {}, s = {}) => shape(R, d, { fill: silk(base, s), bevel: 1, depth: 0, lift: 0, gloss: 0.12, ...o });

// ───────── the five motifs of the squares, about 40 wide around (x, y) ─────────
const motifs = {
  lotus(R, x, y) {
    for (const a of [-72, -36, 0, 36, 72]) gold(R, petal(x, y + 11, a, 24 - Math.abs(a) / 12, 5.4), { bevel: 3 });
    gold(R, `M${x - 17} ${y + 13}Q${x} ${y + 21} ${x + 17} ${y + 13}Q${x} ${y + 17} ${x - 17} ${y + 13}Z`);
  },
  peacock(R, x, y) {
    for (let a = -100; a <= 10; a += 22) { gold(R, petal(x + 4, y + 4, a, 20, 2.6), { bevel: 1.6 }); bead(R, x + 4 + Math.sin(a * PI / 180) * 19, y + 4 - Math.cos(a * PI / 180) * 19, 2.4); }
    gold(R, `M${x - 4} ${y + 8}C${x + 4} ${y - 1} ${x + 16} ${y + 6} ${x + 8} ${y + 13}C${x + 1} ${y + 18} ${x - 6} ${y + 14} ${x - 4} ${y + 8}Z`, { bevel: 4 });
    gold(R, `M${x + 8} ${y + 8}C${x + 17} ${y} ${x + 8} ${y - 7} ${x + 14} ${y - 11}L${x + 17} ${y - 9}C${x + 14} ${y - 5} ${x + 22} ${y + 2} ${x + 12} ${y + 12}Z`, { bevel: 2 });
    bead(R, x + 16, y - 11, 3);
    for (const k of [0, 6]) gold(R, rect(x + k, y + 16, 1.4, 5));
  },
  elephant(R, x, y) {
    gold(R, `M${x - 15} ${y + 14}L${x - 15} ${y - 1}C${x - 14} ${y - 12} ${x + 4} ${y - 13} ${x + 8} ${y - 8}C${x + 17} ${y - 10} ${x + 19} ${y - 1} ${x + 17} ${y + 5}C${x + 16} ${y + 10} ${x + 18} ${y + 12} ${x + 21} ${y + 10}L${x + 20} ${y + 14}C${x + 13} ${y + 17} ${x + 11} ${y + 10} ${x + 11} ${y + 4}L${x + 7} ${y + 6}L${x + 7} ${y + 14}L${x + 1} ${y + 14}L${x + 1} ${y + 7}L${x - 8} ${y + 7}L${x - 8} ${y + 14}Z`, { bevel: 3.5 });
    shape(R, `M${x + 3} ${y - 6}C${x + 12} ${y - 7} ${x + 11} ${y + 3} ${x + 4} ${y + 2}Z`, { fill: PINK, bevel: 2, lift: 0.8 });
    shape(R, rect(x - 11, y - 8, 11, 8), { fill: GREEN, bevel: 2, lift: 0.8 }); bead(R, x + 12, y - 3, 1.3);
  },
  kalash(R, x, y) {
    for (const a of [-58, -28, 28, 58]) gold(R, petal(x, y - 4, a, 15, 3.6), { bevel: 2 });
    shape(R, `M${x - 6} ${y - 8}C${x - 6} ${y - 20} ${x + 6} ${y - 20} ${x + 6} ${y - 8}Z`, { fill: GREEN, bevel: 4, lift: 1 });
    gold(R, rect(x - 8, y - 6, 16, 3.4));
    gold(R, `M${x - 5} ${y - 3}C${x - 19} ${y + 2} ${x - 15} ${y + 17} ${x} ${y + 17}C${x + 15} ${y + 17} ${x + 19} ${y + 2} ${x + 5} ${y - 3}Z`, { bevel: 7 });
    gold(R, rect(x - 8, y + 17, 16, 3)); bead(R, x, y + 7, 2.4);
  },
  dancer(R, x, y) {
    bead(R, x, y - 14, 4.4);
    gold(R, `M${x - 4} ${y - 9}L${x + 4} ${y - 9}L${x + 3} ${y}L${x - 3} ${y}Z`);
    gold(R, `M${x - 3} ${y}L${x + 3} ${y}L${x + 16} ${y + 16}Q${x} ${y + 22} ${x - 16} ${y + 16}Z`, { bevel: 5 });
    gold(R, `M${x - 3} ${y - 8}L${x - 15} ${y - 14}L${x - 14} ${y - 17}L${x - 2} ${y - 11}Z`);
    gold(R, `M${x + 3} ${y - 8}L${x + 15} ${y - 2}L${x + 14} ${y + 1}L${x + 2} ${y - 5}Z`);
    for (const k of [-9, 0, 9]) bead(R, x + k, y + 15, 1.7);
  },
};
const ORDER = ["lotus", "peacock", "elephant", "kalash", "dancer"];

/** a zari thread with a row of tie dots on both sides */
function zari(R, horizontal, at, length) {
  gold(R, horizontal ? rect(-4, at - 1.4, length + 8, 2.8) : rect(at - 1.4, -4, 2.8, length + 8), { bevel: 1.4 });
  for (let v = 4; v < length; v += 9) for (const s of [-5, 5]) shape(R, circle(horizontal ? v : at + s, horizontal ? at + s : v, 1.3), { fill: "#f8ead0", bevel: 1.2, lift: 0.4 });
}

/** the ivory name panel with its borders */
function panel(R, x, y, w, h) {
  gold(R, rect(x - 8, y - 8, w + 16, h + 16), { bevel: 4, lift: 6 });
  shape(R, rect(x - 3, y - 3, w + 6, h + 6), { fill: GREEN, bevel: 2, lift: 1 });
  gold(R, rect(x, y, w, h), { bevel: 1.5, lift: 0.5 });
  cloth(R, rect(x + 3, y + 3, w - 6, h - 6), IVORY, { bevel: 2 }, { fold: 0.035, wave: 0.03 });
  for (const [a, b] of [[x - 5, y - 5], [x + w + 5, y - 5], [x - 5, y + h + 5], [x + w + 5, y + h + 5]]) {
    for (let i = 0; i < 8; i++) gold(R, petal(a, b, i * 45, 13, 3.6), { bevel: 2, lift: 2 });
    shape(R, circle(a, b, 4), { fill: PINK, bevel: 4, lift: 2 });
  }
}

function field(u, W, H, cell, box) {
  const R = sheet(W, H, u), ox = (W % cell) / 2;
  cloth(R, rect(0, 0, W, H), VERMILION, {}, { fold: 0.17, wave: 0.028 });
  for (let j = 0, y = cell / 2 + 22; y < H; y += cell, j++)
    for (let i = 0, x = ox + cell / 2; x < W; x += cell, i++) {
      if (x > box[0] - 10 && x < box[0] + box[2] + 10 && y > box[1] - 10 && y < box[1] + box[3] + 10) continue;
      motifs[ORDER[(i + j * 2) % ORDER.length]](R, x, y);
    }
  for (let y = 22; y < H; y += cell) zari(R, true, y, W);
  for (let x = ox; x <= W; x += cell) zari(R, false, x, H);
  panel(R, ...box);
  return out(R);
}
// ten squares of 65 across: a phone shows the six in the middle
export const fieldMobile = (u, H = 844) => field(u, 650, H, 65, [170, 148, 310, H - 300]);
export const fieldDesktop = (u) => field(u, 1920, 900, 80, [720, 136, 480, 628]);

/** the cloth before it is opened: gathered folds, tied all over with thread */
export function tied(u, W, H) {
  const R = sheet(W, H, u);
  cloth(R, rect(0, 0, W, H), "#a81612", {}, { fold: 0.34, wave: 0.075 });
  const step = 25;
  let i = 0;
  for (let j = 0, y = 12; y < H; y += step * 0.86, j++)
    for (let x = (j % 2) * step / 2; x < W + step; x += step) {
      const jx = x + (fbm(x / 9, y / 9, 2, 11) - 0.5) * 9, jy = y + (fbm(x / 9, y / 9, 2, 12) - 0.5) * 9;
      shape(R, circle(jx, jy, 8), { fill: "#a2130f", bevel: 8, lift: 2, gloss: 0.2 });
      for (let k = 0; k < 5; k++) shape(R, petal(jx, jy, k * 72 + (i++ % 4) * 20, 11, 2), { fill: "#c8261e", bevel: 2, lift: 1 });
      shape(R, circle(jx, jy - 1, 4.2, 3.4) + circle(jx, jy - 1, 2.2, 1.7, true), { fill: "#f3d9a0", bevel: 1.2, lift: 2.4 });
      shape(R, circle(jx, jy - 2.6, 2.2), { fill: "#e0503a", bevel: 2.2, lift: 3 });
    }
  return out(R);
}
/** the same cloth once the ties are gone: a light ring stays where each one sat */
export function dotted(u, W, H) {
  const R = sheet(W, H, u);
  cloth(R, rect(0, 0, W, H), VERMILION, {}, { fold: 0.2, wave: 0.05, dots: 1, step: 21 });
  return out(R);
}

/** the green border of the sari, with zari and a row of small flowers; `flip` hangs tassels below it */
export function border(u) {
  const R = sheet(390, 120, u);
  cloth(R, rect(0, 22, 390, 98), GREEN, {}, { fold: 0.14, wave: 0.05 });
  for (const y of [24, 34, 108]) gold(R, rect(-4, y, 398, y === 34 ? 2 : 5), { lift: 1.5 });
  for (let x = 0; x <= 390; x += 39) { motifs.lotus(R, x, 68); bead(R, x + 19.5, 72, 3.4); bead(R, x + 19.5, 58, 1.8); bead(R, x + 19.5, 86, 1.8); }
  for (let x = 6; x < 390; x += 13) gold(R, petal(x + 0.5, 22, 0, 12, 4.4), { bevel: 3 });
  return out(R, true);
}
export function top(u) {
  const R = sheet(390, 70, u);
  cloth(R, rect(0, 0, 390, 30), GREEN, {}, { fold: 0.14, wave: 0.05 });
  for (const y of [4, 26]) gold(R, rect(-4, y, 398, 3));
  for (let x = 0; x <= 390; x += 15) bead(R, x, 15.5, 2.6);
  for (let i = 0; i <= 13; i++) {
    const x = i * 30, long = i % 2 ? 10 : 18;
    gold(R, rect(x - 0.6, 30, 1.2, long), { lift: 0 });
    shape(R, circle(x, 32 + long, 4), { fill: i % 2 ? PINK : "#e9a90f", bevel: 4, lift: 1 });
    gold(R, `M${x - 6} ${46 + long}Q${x - 5} ${36 + long} ${x} ${36 + long}Q${x + 5} ${36 + long} ${x + 6} ${46 + long}Z`, { bevel: 3 });
  }
  return out(R, true);
}
export function weave(u) {
  const R = sheet(120, 120, u);
  cloth(R, rect(0, 0, 120, 120), "#d9b46a", {}, { fold: 0, wave: 0 });
  for (const v of [0, 40, 80, 120]) { gold(R, rect(-2, v - 0.8, 124, 1.6), { lift: 0.3 }); gold(R, rect(v - 0.8, -2, 1.6, 124), { lift: 0.3 }); }
  for (const y of [20, 60, 100]) for (const x of [20, 60, 100]) bead(R, x, y, 2.4, { lift: 0.3 });
  return out(R);
}

export function frame(u) {
  const R = sheet(280, 374, u);
  const ring = (d, o, w) => rect(d, d, 280 - 2 * d, 374 - 2 * d) + `M${d + w} ${d + w}L${d + w} ${374 - d - w}L${280 - d - w} ${374 - d - w}L${280 - d - w} ${d + w}Z`;
  gold(R, ring(4, {}, 7), { bevel: 3, lift: 3 });
  cloth(R, ring(11, {}, 17), VERMILION, { bevel: 3 }, { fold: 0.12, wave: 0.07 });
  gold(R, ring(28, {}, 4), { bevel: 2, lift: 2 });
  shape(R, ring(32, {}, 3), { fill: GREEN, bevel: 1.5, lift: 1 });
  for (let x = 40; x < 250; x += 20) for (const y of [19.5, 354.5]) bead(R, x, y, 3.2);
  for (let y = 40; y < 345; y += 20) for (const x of [19.5, 260.5]) bead(R, x, y, 3.2);
  for (const [x, y] of [[19.5, 19.5], [260.5, 19.5], [19.5, 354.5], [260.5, 354.5]]) { for (let i = 0; i < 8; i++) gold(R, petal(x, y, i * 45, 14, 3.8), { bevel: 2 }); shape(R, circle(x, y, 4.5), { fill: PINK, bevel: 4, lift: 2 }); }
  return out(R, true);
}
export function divider(u) {
  const R = sheet(190, 34, u);
  for (const s of [-1, 1]) {
    gold(R, `M${95 + s * 26} 16L${95 + s * 92} 17L${95 + s * 26} 18.4Z`);
    for (const [a, r] of [[30, 3.6], [42, 2.6], [52, 1.8]]) bead(R, 95 + s * a, 25, r);
  }
  motifs.lotus(R, 95, 11);
  return out(R, true);
}
export function tie(u) {
  const R = sheet(32, 32, u);
  shape(R, circle(16, 16, 11) + "M16 11C9 11 9 21 16 21C23 21 23 11 16 11Z", { fill: LIGHT, bevel: 4, lift: 1 });
  shape(R, circle(16, 16, 3), { fill: LIGHT, bevel: 3 });
  return out(R, true);
}
export function crest(u) {
  const R = sheet(132, 166, u), k = (v) => v;
  for (const a of [-66, -40, -16, 16, 40, 66]) shape(R, petal(66, 78, a, k(54), 10), { fill: GREEN, bevel: 7, lift: 1.5 });
  shape(R, "M46 66C46 18 86 18 86 66Z", { fill: "#8a4a22", bevel: 18, lift: 3 });
  gold(R, "M60 30C62 20 70 20 72 30Z"); bead(R, 66, 21, 4);
  gold(R, rect(36, 68, 60, 10), { bevel: 4, lift: 3 });
  gold(R, "M46 80C8 94 20 146 66 146C112 146 124 94 86 80Z", { bevel: 26, lift: 4 });
  shape(R, rect(30, 104, 72, 12), { fill: VERMILION, bevel: 4, lift: 1 });
  for (let x = 37; x <= 96; x += 9.8) bead(R, x, 110, 3);
  for (let x = 40; x <= 92; x += 13) gold(R, petal(x, 134, 180, 11, 4), { bevel: 2 });
  gold(R, rect(42, 148, 48, 8), { bevel: 3, lift: 2 }); gold(R, rect(34, 156, 64, 8), { bevel: 3, lift: 2 });
  return out(R, true);
}

/** one square of the sari with the sign of the celebration in gold */
function square(u, icon) {
  const R = sheet(132, 132, u);
  gold(R, rect(3, 3, 126, 126), { bevel: 4, lift: 2 });
  cloth(R, rect(9, 9, 114, 114), VERMILION, { bevel: 4 }, { fold: 0.14, wave: 0.07 });
  gold(R, rect(17, 17, 98, 1.8) + rect(17, 113, 98, 1.8) + rect(17, 18, 1.8, 96) + rect(113, 18, 1.8, 96), { lift: 0.6 });
  for (let v = 26; v <= 106; v += 10) for (const [x, y] of [[v, 13.5], [v, 118.5], [13.5, v], [118.5, v]]) shape(R, circle(x, y, 1.6), { fill: "#f8ead0", bevel: 1.4 });
  icon(R);
  return out(R, true);
}
const flame = (R, x, y, s) => { for (const [w, h, c] of [[10, 30, "#ee8420"], [6.4, 21, "#ffbd3d"], [3, 12, "#fff3c4"]]) shape(R, `M${x} ${y}C${x - w * s} ${y - 2} ${x - w * s} ${y - 12} ${x} ${y - h * s}C${x + w * s} ${y - 12} ${x + w * s} ${y - 2} ${x} ${y}Z`, { fill: c, bevel: 1.5, depth: 0.3 }); };
const icons = {
  haldi(R) {
    for (const a of [-68, -36, 36, 68]) shape(R, petal(66, 76, a, 36, 9), { fill: GREEN, bevel: 6, lift: 1 });
    shape(R, "M42 70C48 50 58 52 66 46C74 52 86 50 90 70Z", { fill: "#f0ab17", bevel: 12, lift: 2 });
    gold(R, "M34 68L98 68C95 88 82 96 66 96C50 96 37 88 34 68Z", { bevel: 12, lift: 3 }); gold(R, rect(50, 97, 32, 5));
  },
  mehndi(R) {
    gold(R, "M53 100L51 84C46 78 36 68 33 60C32 55 38 53 42 58L50 68L49 36C49 30 57 30 57 36L59 60L60 28C60 22 68 22 68 28L69 60L71 32C71 26 79 26 79 32L79 62L82 44C83 39 91 40 90 46L87 76C86 86 82 88 81 100Z", { bevel: 5, lift: 3 });
    for (let i = 0; i < 8; i++) shape(R, petal(68, 76, i * 45, 11, 3), { fill: "#8a1210", bevel: 1.4 });
    for (const [x, y] of [[53, 37], [64, 29], [75, 33], [86, 46], [38, 59]]) shape(R, circle(x, y, 2.7), { fill: "#8a1210", bevel: 2 });
  },
  sangeet(R) {
    for (const s of [-1, 1]) {
      gold(R, `M${66 - s * 34} 96L${66 + s * 26} 34L${66 + s * 32} 40L${66 - s * 28} 101Z`, { bevel: 3, lift: s + 3 });
      for (const t of [0.3, 0.5, 0.7]) shape(R, circle(66 - s * 31 + s * 60 * t, 98.5 - 62 * t, 4.2), { fill: t === 0.5 ? GREEN : PINK, bevel: 4, lift: 4 });
      shape(R, circle(66 + s * 33, 31, 6), { fill: PINK, bevel: 6, lift: 2 });
    }
    for (const [x, y] of [[66, 30], [36, 62], [96, 62], [66, 100]]) bead(R, x, y, 3.6);
  },
  dhol(R) {
    gold(R, "M36 54C50 42 82 42 96 54L96 84C82 98 50 98 36 84Z", { bevel: 16, lift: 3 });
    for (let i = 0; i < 6; i++) { const x = 40 + i * 10.4; shape(R, `M${x} 54L${x + 5.2} 86L${x + 3.6} 86.5L${x - 1.6} 55Z`, { fill: "#7a0f0d", bevel: 0.8, lift: 0.6 }); shape(R, `M${x + 10.4} 54L${x + 5.2} 86L${x + 6.8} 86.5L${x + 12} 55Z`, { fill: "#7a0f0d", bevel: 0.8, lift: 0.6 }); }
    for (const x of [37, 95]) { gold(R, circle(x, 69, 7, 16), { bevel: 3, lift: 2 }); shape(R, circle(x, 69, 4, 11.6), { fill: IVORY, bevel: 2 }); }
    gold(R, "M40 30L70 46L68 49L38 33Z"); gold(R, "M92 30L62 46L64 49L94 33Z"); bead(R, 39, 31, 4); bead(R, 93, 31, 4);
  },
  mandap(R) {
    gold(R, rect(32, 94, 68, 5)); gold(R, rect(28, 100, 76, 4));
    for (const x of [38, 54, 72, 88]) { gold(R, rect(x, 56, 6, 38), { bevel: 3 }); for (const y of [68, 82]) shape(R, circle(x + 3, y, 4.4, 3), { fill: GREEN, bevel: 2.5, lift: 1 }); }
    gold(R, "M30 56C36 42 52 44 66 26C80 44 96 42 102 56Z", { bevel: 10, lift: 2.5 });
    for (let x = 36; x < 100; x += 8.5) shape(R, petal(x, 57, 180, 9, 3.4), { fill: PINK, bevel: 2, lift: 0.8 });
    bead(R, 66, 23, 4.5); flame(R, 66, 92, 0.7);
  },
  varmala(R) {
    for (let i = 0; i < 26; i++) {
      const t = (i * 2 * PI) / 26, x = 66 + Math.sin(t) * 30, y = 62 - Math.cos(t) * 34;
      for (let p = 0; p < 6; p++) shape(R, petal(x, y, p * 60 + i * 13, 8, 3), { fill: i % 3 === 0 ? PINK : i % 3 === 1 ? "#f8ead0" : "#eea31a", bevel: 2.4, lift: 1 });
      bead(R, x, y, 1.8, { lift: 1.5 });
    }
    for (const k of [-26, 0, 26]) gold(R, petal(66, 97, 180 + k, 15, 3.4), { bevel: 2 });
  },
  diya(R) {
    for (const a of [-75, -45, 45, 75]) shape(R, petal(66, 92, a, 34, 9), { fill: GREEN, bevel: 6 });
    gold(R, "M36 72L96 72C92 90 80 96 66 96C52 96 40 90 36 72Z", { bevel: 11, lift: 3 }); gold(R, circle(66, 72, 31, 4));
    for (let i = -2; i <= 2; i++) bead(R, 66 + i * 9, 82, 2.2);
    flame(R, 66, 70, 1.4);
  },
  kalash(R) { for (let i = 0; i < 12; i++) bead(R, 66 + Math.sin((i * PI) / 6) * 40, 66 - Math.cos((i * PI) / 6) * 40, 2.2); motifsBig(R); },
};
function motifsBig(R) {
  for (const a of [-58, -28, 28, 58]) shape(R, petal(66, 60, a, 30, 7), { fill: GREEN, bevel: 5, lift: 1 });
  shape(R, "M54 52C54 28 78 28 78 52Z", { fill: "#8a4a22", bevel: 9, lift: 2 }); gold(R, rect(50, 54, 32, 6));
  gold(R, "M56 62C32 72 40 100 66 100C92 100 100 72 76 62Z", { bevel: 16, lift: 3 }); gold(R, rect(52, 100, 28, 5));
  for (const x of [54, 66, 78]) shape(R, circle(x, 80, 3.4), { fill: VERMILION, bevel: 3 });
}
export const EVENTS = Object.keys(icons);
export const event = (k, u) => square(u, icons[k]);
