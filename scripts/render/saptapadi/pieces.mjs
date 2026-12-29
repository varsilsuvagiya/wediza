// The pictures of the Saptapadi design: a night mandap, brass, the sacred fire and seven heaps of rice. All shapes and light are calculated here.
import { hex, mix, fbm, hash, clamp } from "../aaras/relief.mjs";
import { PI, sheet, out, rect, circle, petal, doorway, doorwayHole, shape, gold, bead } from "../aaras/marble.mjs";

const PLUM = "#2b0c24", IVORY = "#f9f0dd", MAROON = "#7c1730", LEAF = "#2f6b3a", SAFFRON = "#e07b1a", MARIGOLD = "#f0a818", ROSE = "#c8385e", RICE = "#f7efdd";
const flat = { bevel: 1, depth: 0, lift: 0, gloss: 0 };

/** night sky: deep plum, warmer towards the fire at (fx, fy) */
const night = (W, H, fx, fy) => {
  const top = hex("#1b0718"), mid = hex(PLUM), warm = hex("#7a2a26");
  return (x, y) => {
    const c = mix(top, mid, clamp(y / (H * 0.6) + (fbm(x / 160, y / 160, 3, 4) - 0.5) * 0.5));
    const d = Math.hypot((x - fx) / 1.25, y - fy);
    return mix(c, warm, clamp(1 - d / (H * 0.62)) ** 1.7);
  };
};
/** ivory paper with a soft warm cloud */
const paper = (x, y) => {
  const g = (hash(Math.round(x * 2), Math.round(y * 2), 3) - 0.5) * 0.03;
  return mix(hex(IVORY), hex("#efdcb6"), clamp((fbm(x / 120, y / 120, 3, 8) - 0.42) * 1.6)).map((c) => clamp(c + g));
};
function stars(R, W, H, n, seed, lo = 0) {
  for (let i = 0; i < n; i++) {
    const x = hash(i, 1, seed) * W, y = lo + hash(i, 2, seed) * (H - lo), r = 0.7 + hash(i, 3, seed) ** 3 * 1.5;
    shape(R, circle(x, y, r), { fill: hash(i, 4, seed) > 0.8 ? "#ffd58a" : "#d9c3d6", ...flat });
  }
}

function marigold(R, x, y, r, col = MARIGOLD) {
  for (let i = 0; i < 10; i++) shape(R, petal(x, y, i * 36, r, r * 0.34), { fill: col, bevel: r * 0.3, lift: 1 });
  for (let i = 0; i < 7; i++) shape(R, petal(x, y, i * 51 + 18, r * 0.62, r * 0.26), { fill: col === ROSE ? "#e86f8b" : "#ffc43a", bevel: r * 0.22, lift: 0.8 });
  shape(R, circle(x, y, r * 0.22), { fill: col === ROSE ? "#f7c3ce" : "#d9860c", bevel: r * 0.2, lift: 0.4 });
}
const mango = (R, x, y, a, l) => { shape(R, petal(x, y, a, l, l * 0.17), { fill: LEAF, bevel: l * 0.12, lift: 1 }); gold(R, petal(x, y, a, l * 0.8, 0.5), { bevel: 0.4, lift: 0 }); };

/** a garland hanging in a curve from a to b */
function garland(R, ax, ay, bx, by, sag, r = 7) {
  const n = Math.max(4, Math.round(Math.hypot(bx - ax, by - ay) / (r * 1.25)));
  for (let i = 0; i <= n; i++) {
    const t = i / n, x = ax + (bx - ax) * t, y = ay + (by - ay) * t + Math.sin(t * PI) * sag;
    marigold(R, x, y, r, i % 5 === 2 ? ROSE : i % 2 ? SAFFRON : MARIGOLD);
  }
}

/** a turned brass pillar from y0 to y1 */
function pillar(R, x, y0, y1, w = 16) {
  gold(R, rect(x - w / 2, y0, w, y1 - y0), { bevel: w / 2, lift: 4 });
  for (let y = y0 + 30; y < y1 - 50; y += 74) {
    gold(R, circle(x, y, w * 0.82, 6), { bevel: 5, lift: 2 });
    gold(R, circle(x, y + 12, w * 0.66, 3.4), { bevel: 3, lift: 1 });
    for (const a of [-40, 0, 40]) gold(R, petal(x, y + 18, 180 + a, 20, 3.4), { bevel: 2, lift: 0.6 });
  }
  for (const [y, k, h] of [[y1 - 40, 1, 9], [y1 - 28, 1.35, 12], [y1 - 14, 1.8, 14]]) gold(R, rect(x - w * k / 2 - 2, y, w * k + 4, h), { bevel: 4, lift: 2 });
  gold(R, `M${x - w} ${y0}L${x + w} ${y0}L${x + w * 0.55} ${y0 + 16}L${x - w * 0.55} ${y0 + 16}Z`, { bevel: 5, lift: 2 });
}

/** the maroon cloth of the canopy with its brass beam */
function canopy(R, x0, x1, y, step) {
  shape(R, rect(x0, 0, x1 - x0, y), { fill: (a) => mix(hex("#4a0d22"), hex(MAROON), clamp(0.5 + Math.sin(a / 11) * 0.5)), ...flat });
  for (let x = x0; x < x1; x += step) {
    shape(R, `M${x} ${y}L${x + step} ${y}Q${x + step} ${y + step * 0.62} ${x + step / 2} ${y + step * 0.66}Q${x} ${y + step * 0.62} ${x} ${y}Z`, { fill: MAROON, bevel: 8, lift: 3 });
    gold(R, petal(x + step / 2, y + step * 0.64, 180, 12, 3.4), { bevel: 2 });
    bead(R, x + step / 2, y + step * 0.3, 3);
  }
  gold(R, rect(x0, y - 7, x1 - x0, 10), { bevel: 4, lift: 4 });
  for (let x = x0 + 8; x < x1; x += 16) bead(R, x, y - 2, 2.4);
}

/** the ivory arch that carries the words, with a brass edge */
function arch(R, x0, x1, spring, apex, foot) {
  const ring = (o) => doorway(x0 - o, x1 + o, spring - o * 0.3, apex - o * 1.5, foot + o, 5, 0.34);
  gold(R, ring(11), { bevel: 5, lift: 8 });
  shape(R, ring(6), { fill: MAROON, bevel: 3, lift: 1 });
  gold(R, ring(3), { bevel: 1.5, lift: 0.5 });
  shape(R, ring(0), { fill: paper, bevel: 3, depth: 0.4, lift: 1, gloss: 0.05 });
  const cx = (x0 + x1) / 2;
  for (const a of [-60, -30, 0, 30, 60]) gold(R, petal(cx, apex - 17, a, 17 - Math.abs(a) / 12, 4), { bevel: 2, lift: 2 });
  bead(R, cx, apex - 15, 4.5);
}

/** the floor in front of the altar: warm boards and a rangoli half circle */
function floor(R, W, y, H, cx) {
  shape(R, rect(0, y, W, H - y), { fill: (a, b) => mix(hex("#4a1420"), hex("#1d0712"), clamp((b - y) / (H - y) + (fbm(a / 8, b / 60, 3, 2) - 0.5) * 0.5)), ...flat });
  gold(R, rect(0, y - 2, W, 4), { bevel: 2, lift: 3 });
  for (const [r, n, col] of [[150, 30, SAFFRON], [122, 24, ROSE], [96, 20, MARIGOLD]])
    for (let i = 0; i <= n; i++) {
      const a = PI * (i / n), x = cx - Math.cos(a) * r, yy = y + 10 + Math.sin(a) * r * 0.34;
      if (yy < H) shape(R, circle(x, yy, 3.2, 2.2), { fill: col, bevel: 2, lift: 0.5 });
    }
}

export function fieldMobile(u) {
  const W = 650, H = 844, R = sheet(W, H, u);
  shape(R, rect(0, 0, W, H), { fill: night(W, H, 325, 720), ...flat });
  stars(R, W, 640, 150, 5, 60);
  floor(R, W, 690, H, 325);
  canopy(R, 0, W, 76, 43.3);
  for (const x of [52, 598]) { pillar(R, x, 80, 700, 13); garland(R, x, 100, x < 325 ? 147 : 503, 100, 40, 6); }
  for (const x of [147, 503]) pillar(R, x, 84, 712, 15);
  arch(R, 176, 474, 250, 140, 590);
  for (const [x, s] of [[147, 1], [503, -1]]) {
    for (const a of [-55, -20, 20, 55]) mango(R, x, 106, 180 + a, 34);
    for (let y = 112, i = 0; y < 330; y += 12, i++) marigold(R, x + s * Math.sin(i * 0.8) * 4, y, 6.5, i % 4 === 1 ? ROSE : i % 2 ? SAFFRON : MARIGOLD);
  }
  return out(R);
}

export function fieldDesktop(u) {
  const W = 1920, H = 900, R = sheet(W, H, u);
  shape(R, rect(0, 0, W, H), { fill: night(W, H, 960, 780), ...flat });
  stars(R, W, 700, 420, 6, 60);
  floor(R, W, 744, H, 960);
  canopy(R, 0, W, 76, 48);
  for (const x of [160, 420, 1500, 1760]) pillar(R, x, 80, 754, 16);
  for (const [a, b] of [[160, 420], [420, 560], [1360, 1500], [1500, 1760]]) garland(R, a, 98, b, 98, 58, 8);
  for (const x of [560, 1360]) pillar(R, x, 84, 776, 22);
  arch(R, 708, 1212, 262, 122, 660);
  for (const [x, s] of [[560, 1], [1360, -1]]) {
    for (const a of [-55, -20, 20, 55]) mango(R, x, 108, 180 + a, 46);
    for (let y = 116, i = 0; y < 420; y += 15, i++) marigold(R, x + s * Math.sin(i * 0.8) * 5, y, 9, i % 4 === 1 ? ROSE : i % 2 ? SAFFRON : MARIGOLD);
  }
  return out(R);
}

/** faint stars, a tile for the dark sections */
export function starTile(u) {
  const R = sheet(240, 240, u);
  stars(R, 240, 240, 46, 9);
  return out(R, true);
}

/** the sacred fire, its foot at the bottom middle */
export function flame(u) {
  const R = sheet(96, 128, u);
  const tongue = (x, y, w, h, lean, col, tip) => shape(R, `M${x} ${y}C${x - w} ${y} ${x - w * 1.1} ${y - h * 0.35} ${x - w * 0.35} ${y - h * 0.6}C${x - w * 0.1} ${y - h * 0.75} ${x + lean * 0.4} ${y - h * 0.85} ${x + lean} ${y - h}C${x + lean * 0.5 + w * 0.3} ${y - h * 0.75} ${x + w * 1.15} ${y - h * 0.42} ${x + w} ${y - h * 0.2}C${x + w * 0.9} ${y - h * 0.04} ${x + w * 0.6} ${y} ${x} ${y}Z`, { fill: (a, b) => mix(hex(col), hex(tip), clamp((y - b) / h)), bevel: 3, depth: 0.2, lift: 0, gloss: 0 });
  tongue(28, 126, 18, 72, -12, "#d5471a", "#ef8a1e");
  tongue(68, 126, 18, 80, 14, "#d5471a", "#ef8a1e");
  tongue(48, 126, 28, 122, 6, "#e85d14", "#f9a825");
  tongue(48, 126, 18, 84, -5, "#ffa51f", "#ffd34d");
  tongue(47, 126, 9, 48, 3, "#fff6cf", "#ffe487");
  return out(R, true);
}

/** the square fire altar in brass with its wood */
export function kund(u) {
  const R = sheet(220, 96, u);
  for (const [a, x] of [[-62, 150], [62, 70], [-80, 160], [80, 60]]) shape(R, petal(x, 30, a, 84, 8), { fill: "#6b3418", bevel: 6, lift: 2 });
  gold(R, rect(36, 28, 148, 14), { bevel: 5, lift: 3 });
  gold(R, "M46 42L174 42L164 68L56 68Z", { bevel: 9, lift: 3 });
  shape(R, rect(64, 48, 92, 13), { fill: MAROON, bevel: 4 });
  for (let x = 72; x <= 148; x += 12.7) gold(R, petal(x, 60, 0, 11, 3.6), { bevel: 2 });
  gold(R, rect(28, 68, 164, 12), { bevel: 5, lift: 3 });
  gold(R, rect(14, 80, 192, 13), { bevel: 5, lift: 3 });
  for (let x = 26; x <= 194; x += 14) bead(R, x, 86.5, 2.6);
  return out(R, true);
}

/** one of the seven heaps: rice on a betel leaf, a betel nut and kumkum on top */
export function heap(u) {
  const R = sheet(64, 56, u);
  for (const a of [-112, -90, 90, 112]) shape(R, petal(32, 45, a, 30, 9), { fill: LEAF, bevel: 5, lift: 1 });
  shape(R, "M10 46C14 30 24 20 32 19C40 20 50 30 54 46C46 52 18 52 10 46Z", { fill: RICE, bevel: 12, lift: 2 });
  for (let i = 0; i < 110; i++) {
    const t = hash(i, 1, 21), x = 32 + (hash(i, 2, 21) - 0.5) * (8 + t * 36), y = 22 + t * 26;
    shape(R, petal(x, y, hash(i, 3, 21) * 360, 4.6, 1.25), { fill: i % 9 === 0 ? "#f3ca55" : RICE, bevel: 1.1, lift: 0.5 });
  }
  shape(R, circle(32, 19, 7, 8), { fill: "#8a4a22", bevel: 7, lift: 2 });
  shape(R, circle(32, 15, 2.6), { fill: "#c31f16", bevel: 2 });
  return out(R, true);
}

export function spark(u) {
  const R = sheet(32, 32, u);
  shape(R, "M16 1C17 12 20 15 31 16C20 17 17 20 16 31C15 20 12 17 1 16C12 15 15 12 16 1Z", { fill: "#ffcf5c", bevel: 3, lift: 0 });
  return out(R, true);
}

/** mango leaf and marigold toran; repeats every 390 */
export function top(u) {
  const R = sheet(390, 70, u);
  for (let i = 0; i <= 13; i++) {
    const x = i * 30;
    for (const a of [-32, 32, 0]) mango(R, x, 14, 180 + a, a ? 30 : i % 2 ? 36 : 46);
  }
  gold(R, rect(-4, 8, 398, 5), { bevel: 2 });
  for (let i = 0; i <= 26; i++) marigold(R, i * 15, 12, 8, i % 2 ? SAFFRON : MARIGOLD);
  return out(R, true);
}

/** the band below the closing words: brass, maroon and a row of small lamps */
export function border(u) {
  const R = sheet(390, 100, u);
  shape(R, rect(0, 30, 390, 70), { fill: (a, b) => mix(hex("#6d1429"), hex("#2a0712"), clamp((b - 30) / 70)), ...flat });
  for (const [y, h] of [[28, 6], [38, 2.4], [92, 5]]) gold(R, rect(-4, y, 398, h), { lift: 1.5 });
  for (let x = 0; x <= 390; x += 39) {
    gold(R, `M${x - 13} 66L${x + 13} 66C${x + 11} 76 ${x + 5} 80 ${x} 80C${x - 5} 80 ${x - 11} 76 ${x - 13} 66Z`, { bevel: 5, lift: 2 });
    shape(R, petal(x, 65, 0, 17, 5.4), { fill: "#f59a1f", bevel: 3, depth: 0.3 });
    shape(R, petal(x, 64, 0, 9, 2.8), { fill: "#fff1b8", bevel: 2, depth: 0.3 });
    bead(R, x + 19.5, 72, 3); bead(R, x + 19.5, 60, 1.6); bead(R, x + 19.5, 84, 1.6);
  }
  for (let x = 6; x < 390; x += 13) gold(R, petal(x + 0.5, 29, 0, 13, 4.6), { bevel: 3 });
  return out(R, true);
}

export function frame(u) {
  const R = sheet(280, 374, u);
  const o = (d) => doorway(d, 280 - d, 150 + d * 0.2, 6 + d * 1.5, 368 - d, 5, 0.34), h = (d) => doorwayHole(d, 280 - d, 150 + d * 0.2, 6 + d * 1.5, 368 - d, 5, 0.34);
  gold(R, o(6) + h(14), { bevel: 4, lift: 3 });
  shape(R, o(14) + h(24), { fill: MAROON, bevel: 4 });
  gold(R, o(24) + h(30), { bevel: 2.5, lift: 2 });
  for (let y = 170; y < 350; y += 18) for (const x of [19, 261]) bead(R, x, y, 3);
  for (let x = 37; x < 250; x += 18.8) bead(R, x, 349, 3);
  for (const a of [-58, -29, 0, 29, 58]) gold(R, petal(140, 17, a, 17 - Math.abs(a) / 14, 4.2), { bevel: 2, lift: 2 });
  marigold(R, 20, 352, 15); marigold(R, 260, 352, 15);
  return out(R, true);
}

export function divider(u) {
  const R = sheet(190, 34, u);
  for (const s of [-1, 1]) {
    gold(R, `M${95 + s * 20} 19L${95 + s * 92} 20L${95 + s * 20} 21.4Z`);
    for (const [a, r] of [[30, 3.6], [45, 3], [59, 2.4]]) bead(R, 95 + s * a, 20, r);
  }
  for (const [w, h, c] of [[9, 26, "#e85d14"], [5.6, 17, "#ffa51f"], [2.6, 9, "#fff1b8"]]) shape(R, petal(95, 28, 0, h, w), { fill: c, bevel: 2, depth: 0.3, lift: 0 });
  gold(R, "M80 27L110 27C106 33 100 34 95 34C90 34 84 33 80 27Z", { bevel: 3 });
  return out(R, true);
}

/** altar and fire together, the crest of the last page */
export async function crest(u) {
  const { default: sharp } = await import("sharp");
  const png = (img) => img.png().toBuffer(), px = (v) => Math.round(v * u);
  const k = await png(kund(u * 0.6)), f = await png(flame(u));
  return sharp({ create: { width: px(132), height: px(166), channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } })
    .composite([{ input: f, left: px(18), top: px(14) }, { input: k, left: 0, top: px(108) }]);
}

/** one arched plum tile with the sign of the celebration */
function tile(u, icon) {
  const R = sheet(132, 132, u);
  gold(R, doorway(8, 124, 56, 2, 128, 4, 0.34), { bevel: 4, lift: 3 });
  shape(R, doorway(14, 118, 58, 10, 122, 4, 0.34), { fill: (a, b) => mix(hex("#5a1c48"), hex("#2b0c24"), clamp((b - 10) / 112)), bevel: 3 });
  icon(R);
  return out(R, true);
}
const fire = (R, x, y, s) => { for (const [w, h, c] of [[10, 30, "#ee8420"], [6.4, 21, "#ffbd3d"], [3, 12, "#fff3c4"]]) shape(R, `M${x} ${y}C${x - w * s} ${y - 2} ${x - w * s} ${y - 12} ${x} ${y - h * s}C${x + w * s} ${y - 12} ${x + w * s} ${y - 2} ${x} ${y}Z`, { fill: c, bevel: 1.5, depth: 0.3 }); };
const icons = {
  haldi(R) {
    for (const a of [-70, -40, 40, 70]) shape(R, petal(66, 84, a, 32, 8), { fill: LEAF, bevel: 6, lift: 1 });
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
      for (const t of [0.3, 0.55, 0.8]) shape(R, circle(66 - s * 27 + s * 52 * t, 102 - 54 * t, 3.8), { fill: t === 0.55 ? LEAF : ROSE, bevel: 4, lift: 4 });
      shape(R, circle(66 + s * 28, 44, 5.6), { fill: ROSE, bevel: 6, lift: 2 });
    }
    for (const [x, y] of [[66, 42], [40, 70], [92, 70]]) bead(R, x, y, 3.4);
  },
  dhol(R) {
    gold(R, "M38 62C51 51 81 51 94 62L94 90C81 103 51 103 38 90Z", { bevel: 15, lift: 3 });
    for (let i = 0; i < 6; i++) { const x = 42 + i * 9.6; shape(R, `M${x} 62L${x + 4.8} 92L${x + 3.4} 92.5L${x - 1.4} 63Z`, { fill: "#7a0f0d", bevel: 0.8, lift: 0.6 }); shape(R, `M${x + 9.6} 62L${x + 4.8} 92L${x + 6.2} 92.5L${x + 11} 63Z`, { fill: "#7a0f0d", bevel: 0.8, lift: 0.6 }); }
    for (const x of [39, 93]) { gold(R, circle(x, 76, 6.4, 15), { bevel: 3, lift: 2 }); shape(R, circle(x, 76, 3.6, 11), { fill: IVORY, bevel: 2 }); }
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
      marigold(R, x, y, 7.4, i % 3 === 0 ? ROSE : i % 3 === 1 ? SAFFRON : MARIGOLD);
    }
    for (const k of [-26, 0, 26]) gold(R, petal(66, 101, 180 + k, 14, 3.4), { bevel: 2 });
  },
  diya(R) {
    for (const a of [-75, -48, 48, 75]) shape(R, petal(66, 98, a, 32, 8), { fill: LEAF, bevel: 6 });
    gold(R, "M38 80L94 80C90 96 79 103 66 103C53 103 42 96 38 80Z", { bevel: 11, lift: 3 }); gold(R, circle(66, 80, 29, 4));
    for (let i = -2; i <= 2; i++) bead(R, 66 + i * 9, 90, 2.2);
    fire(R, 66, 78, 1.45);
  },
  kalash(R) {
    for (const a of [-58, -28, 28, 58]) shape(R, petal(66, 66, a, 30, 7), { fill: LEAF, bevel: 5, lift: 1 });
    shape(R, "M54 58C54 34 78 34 78 58Z", { fill: "#8a4a22", bevel: 9, lift: 2 }); gold(R, rect(50, 60, 32, 6));
    gold(R, "M56 68C34 78 41 106 66 106C91 106 98 78 76 68Z", { bevel: 16, lift: 3 }); gold(R, rect(52, 106, 28, 5));
    for (const x of [54, 66, 78]) shape(R, circle(x, 86, 3.4), { fill: MAROON, bevel: 3 });
  },
};
export const EVENTS = Object.keys(icons);
export const event = (k, u) => tile(u, icons[k]);
