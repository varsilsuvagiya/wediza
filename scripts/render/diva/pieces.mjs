// The pictures of the Diva design: a warm indigo night, a terracotta courtyard, clay lamps and their flames.
// All shapes and light are calculated here. The arch and its ledges come from the page's own list (arch.ts).
import { hex, mix, fbm, hash, clamp } from "../aaras/relief.mjs";
import { PI, sheet, out, rect, circle, petal, doorway, doorwayHole, shape, gold, bead } from "../aaras/marble.mjs";

const flat = { bevel: 1, depth: 0, lift: 0, gloss: 0 };
/** one flat piece with a soft edge and a little shadow */
const cut = (R, d, fill, o = {}) => shape(R, d, { fill, bevel: 1.6, depth: 0.35, lift: 1.2, gloss: 0, ...o });
const CREAM = "#fbeed6", SAFFRON = "#ee8a1c", YELLOW = "#f7bb2c", CLAY = "#b45231", DARKCLAY = "#6b2a1a", INDIGO = "#241a4e", LEAF = "#4f7a35";

/** baked clay: warm, a little mottled */
const clayFill = (base = CLAY, seed = 5) => (x, y) => {
  const n = fbm(x / 22, y / 22, 4, seed) - 0.5, g = hash(Math.round(x * 4), Math.round(y * 4), seed) - 0.5;
  return mix(hex(base), n > 0 ? hex("#d9794a") : hex("#5a2012"), Math.abs(n) * 0.9).map((c) => clamp(c + g * 0.05));
};

function marigold(R, x, y, r, col = YELLOW) {
  for (let i = 0; i < 12; i++) cut(R, petal(x, y, i * 30, r, r * 0.3), col, { bevel: r * 0.3, depth: 0.8 });
  for (let i = 0; i < 8; i++) cut(R, petal(x, y, i * 45 + 20, r * 0.66, r * 0.26), col === YELLOW ? SAFFRON : YELLOW, { bevel: r * 0.25, depth: 0.8, lift: 0.6 });
  cut(R, circle(x, y, r * 0.22), "#c2611a", { bevel: r * 0.2, depth: 0.8, lift: 0.4 });
}

/** a flame standing on (x,y), h high */
export function fire(R, x, y, h) {
  for (const [w, k, c] of [[0.34, 1, "#e8641a"], [0.25, 0.76, "#ff9c24"], [0.16, 0.52, "#ffd256"], [0.08, 0.3, "#fff6d2"]])
    cut(R, `M${x} ${y}C${x - w * h * 1.1} ${y} ${x - w * h} ${y - k * h * 0.42} ${x} ${y - k * h}C${x + w * h} ${y - k * h * 0.42} ${x + w * h * 1.1} ${y} ${x} ${y}Z`, c, { bevel: h * w * 0.5, depth: 0.25, lift: 0 });
}

/** one clay lamp: the rim ellipse at (x,y), w wide, with its wick */
export function bowl(R, x, y, w, paint = true) {
  const h = w * 0.36, ry = w * 0.1;
  cut(R, `M${x - w / 2} ${y}C${x - w * 0.46} ${y + h * 0.8} ${x - w * 0.22} ${y + h} ${x} ${y + h}C${x + w * 0.22} ${y + h} ${x + w * 0.46} ${y + h * 0.8} ${x + w / 2} ${y}Z`, clayFill(), { bevel: w * 0.14, depth: 1, lift: w * 0.04, gloss: 0.18 });
  cut(R, circle(x, y, w / 2, ry), clayFill("#c96438", 9), { bevel: ry * 0.6, depth: 0.8, lift: 0 });
  cut(R, circle(x, y + ry * 0.08, w * 0.42, ry * 0.64), "#5a2412", { bevel: ry * 0.4, lift: 0 });
  cut(R, circle(x, y + ry * 0.22, w * 0.34, ry * 0.4), "#c8861e", { bevel: ry * 0.3, lift: 0, gloss: 0.5 });
  cut(R, `M${x - w * 0.025} ${y + ry * 0.2}L${x - w * 0.012} ${y - w * 0.1}L${x + w * 0.018} ${y - w * 0.1}L${x + w * 0.03} ${y + ry * 0.2}Z`, CREAM, { bevel: w * 0.01, lift: 0 });
  if (!paint) return;
  for (let i = -2; i <= 2; i++) {
    const dx = i * w * 0.15, dy = h * 0.5 - Math.abs(i) * h * 0.07;
    cut(R, circle(x + dx, y + dy, w * 0.03), i % 2 ? YELLOW : CREAM, { bevel: w * 0.02, lift: 0 });
  }
  for (let i = -5; i <= 5; i++) cut(R, petal(x + i * w * 0.072, y + h * 0.72 - Math.abs(i) * h * 0.045, 180, h * 0.14, w * 0.012), CREAM, { bevel: 0.6, lift: 0 });
}

export function diya(u) {
  const R = sheet(60, 34, u);
  bowl(R, 30, 12, 54);
  return out(R, true);
}

export function flame(u) {
  const R = sheet(30, 52, u);
  fire(R, 15, 46, 42);
  return out(R, true);
}

/** the great lamp on its rangoli, for the foot of the first screen */
export function bigdiya(u) {
  const R = sheet(220, 130, u);
  for (const [rx, ry, c] of [[106, 27, "#e2a02c"], [99, 24.6, "#2c2060"], [90, 21.6, "#c6492c"]]) cut(R, circle(110, 101, rx, ry), c, { bevel: 2, lift: 0.6 });
  for (let i = 0; i < 28; i++) {
    const a = (i / 28) * PI * 2;
    cut(R, circle(110 + Math.cos(a) * 94.5, 101 + Math.sin(a) * 23, 2.2, 1.3), CREAM, { bevel: 1, lift: 0 });
    cut(R, petal(110 + Math.cos(a) * 62, 101 + Math.sin(a) * 15, (Math.atan2(Math.cos(a) * 0.25, -Math.sin(a)) * 180) / PI, 10, 3), i % 2 ? YELLOW : "#f2e3c2", { bevel: 1, lift: 0.4 });
  }
  gold(R, "M92 100H128L122 109H98Z", { bevel: 3, lift: 2 });
  bowl(R, 110, 60, 124);
  for (const x of [20, 200]) marigold(R, x, 104, 10, SAFFRON);
  return out(R, true);
}

/** the arch of the first screen: two thin mouldings and a ledge below every lamp */
export function arch(u, spots) {
  const R = sheet(390, 480, u);
  const path = (r, foot) => `M${195 - r} ${foot}V240C${195 - r} ${240 - r * 0.5523} ${195 - r * 0.5523} ${240 - r} 195 ${240 - r}C${195 + r * 0.5523} ${240 - r} ${195 + r} ${240 - r * 0.5523} ${195 + r} 240V${foot}`;
  const band = (r, t, o) => gold(R, `${path(r + t / 2, 466)}H${195 + r - t / 2}V240C${195 + r - t / 2} ${240 - (r - t / 2) * 0.5523} ${195 + (r - t / 2) * 0.5523} ${240 - (r - t / 2)} 195 ${240 - (r - t / 2)}C${195 - (r - t / 2) * 0.5523} ${240 - (r - t / 2)} ${195 - (r - t / 2)} ${240 - (r - t / 2) * 0.5523} ${195 - (r - t / 2)} 240V466Z`, o);
  band(160, 2.4, { bevel: 1.2, lift: 2 });
  band(150, 1, { bevel: 0.5, lift: 0.5 });
  for (let i = 0; i < 46; i++) {
    const a = PI + (i / 45) * PI;
    bead(R, 195 + Math.cos(a) * 155, 240 + Math.sin(a) * 155, 1.3);
  }
  for (const s of spots) {
    const y = s.y - 3;
    cut(R, `M${s.x - 20} ${y}H${s.x + 20}L${s.x + 15} ${y + 5}H${s.x - 15}Z`, clayFill("#8e3a22"), { bevel: 2.4, depth: 0.9, lift: 2.4 });
    cut(R, petal(s.x, y + 5, 180, 7, 3.4), DARKCLAY, { bevel: 2 });
    gold(R, rect(s.x - 20, y - 1, 40, 1.6), { lift: 0.6 });
  }
  return out(R, true);
}

/** the courtyard: a low terracotta wall with niches and a tiled floor. Repeats every 390, clear above the wall. */
export function court(u) {
  const R = sheet(390, 260, u);
  const wall = clayFill("#7a2f1f", 13);
  cut(R, rect(-20, 46, 430, 108), (x, y) => mix(wall(x, y), hex("#2a1238"), clamp(0.55 - (y - 46) / 150)), { bevel: 2, depth: 0.3, lift: 0 });
  for (let x = 0; x <= 390; x += 26) cut(R, `M${x - 13} 48V38Q${x} 22 ${x + 13} 38V48Z`, clayFill("#8c3823", 17), { bevel: 3, depth: 0.6, lift: 1 });
  cut(R, rect(-20, 46, 430, 7), clayFill("#a4472b", 19), { bevel: 3, lift: 2 });
  for (let i = 0; i < 30; i++) cut(R, circle(i * 13 + 6.5, 59, 2), CREAM, { bevel: 1.4, lift: 0 });
  for (const x of [65, 195, 325]) {
    cut(R, doorway(x - 24, x + 24, 98, 68, 144, 3, 0.34), (a, b) => mix(hex("#1c0d28"), hex("#4a1c1a"), clamp((b - 68) / 76)), { bevel: 4, depth: 0.4, lift: 0 });
    cut(R, doorway(x - 28, x + 28, 98, 62, 146, 3, 0.34) + doorwayHole(x - 23, x + 23, 98, 69, 142, 3, 0.34), clayFill("#b0512f", 23), { bevel: 2.4, lift: 2 });
  }
  for (const x of [0, 130, 260, 390]) for (let k = 0; k < 8; k++) cut(R, petal(x, 104, k * 45, 16, 4.4), k % 2 ? "#c9672f" : "#e9b54a", { bevel: 2, lift: 1 });
  for (const x of [0, 130, 260, 390]) gold(R, circle(x, 104, 4.5), { bevel: 3 });
  cut(R, rect(-20, 150, 430, 112), (x, y) => mix(hex("#4a1e1c"), hex("#1d0e28"), clamp((y - 150) / 110)), flat);
  // floor tiles widen as they come nearer
  let y = 156;
  for (let row = 0; y < 262; row++) {
    const h = 11 + row * 5.5, w = 39;
    for (let x = -w + (row % 2) * (w / 2); x < 410; x += w) cut(R, `M${x + 1.2} ${y}H${x + w - 1.2}V${y + h - 2.4}H${x + 1.2}Z`, (a, b) => mix(clayFill("#8a3a26", 29)(a, b), hex("#241032"), clamp((b - 150) / 120)), { bevel: 2, depth: 0.5, lift: 0 });
    y += h;
  }
  gold(R, rect(-20, 149, 430, 3), { lift: 2 });
  return out(R, true);
}

/** warm indigo night with a few stars, repeats both ways */
export function night(u) {
  const R = sheet(390, 390, u), T = (PI * 2) / 390;
  const n = (a, b, f, seed) => (fbm(Math.cos(a * T) * f, Math.sin(a * T) * f + Math.cos(b * T) * f, 3, seed) + fbm(Math.sin(b * T) * f, Math.cos(a * T) * f, 3, seed + 1)) / 2;
  cut(R, rect(-2, -2, 394, 394), (a, b) => mix(mix(hex("#1d1542"), hex("#291a4c"), clamp((n(a, b, 1.6, 41) - 0.42) * 2.6)), hex("#33204a"), clamp((n(a, b, 3, 47) - 0.55) * 2)), flat);
  for (let i = 0; i < 70; i++) {
    const x = 6 + hash(i, 1, 3) * 378, y = 6 + hash(i, 2, 3) * 378, r = 0.45 + hash(i, 3, 3) ** 3 * 1.2;
    cut(R, circle(x, y, r), mix(hex("#8d7fb8"), hex("#ffe9bd"), hash(i, 4, 3)), flat);
  }
  return out(R);
}

/** terracotta plaster with small lime motifs, repeats both ways */
export function clay(u) {
  const R = sheet(240, 240, u), T = (PI * 2) / 240;
  cut(R, rect(-2, -2, 244, 244), (a, b) => mix(hex("#6c2a1b"), hex("#5b2117"), clamp(0.5 + (fbm(Math.cos(a * T) * 3 + Math.cos(b * T), Math.sin(a * T) * 3 + Math.sin(b * T) * 3, 4, 53) - 0.5) * 3)), flat);
  for (let j = 0; j <= 6; j++)
    for (let i = 0; i <= 6; i++) {
      const x = i * 40 + (j % 2) * 20, y = j * 40;
      for (const dx of [0, -240]) {
        for (const a of [0, 90, 180, 270]) cut(R, petal(x + dx, y, a, 4.2, 1.3), "#8c4029", flat);
        cut(R, circle(x + dx + 20, y + 20, 0.9), "#8c4029", flat);
      }
    }
  return out(R);
}

/** a garland of marigolds and mango leaves, repeats every 390 */
export function toran(u) {
  const R = sheet(390, 44, u);
  for (let x = 0; x <= 390; x += 39)
    for (const dx of [-390, 0, 390]) {
      const X = x + dx;
      for (let k = 1; k < 8; k++) { const t = k / 8; marigold(R, X + 39 * t, 9 + Math.sin(t * PI) * 11, 4.4, k % 2 ? SAFFRON : YELLOW); }
      cut(R, petal(X, 12, 180, 30, 5), LEAF, { bevel: 2.4 });
      for (const a of [152, 208]) cut(R, petal(X, 10, a, 20, 3.6), "#3f6a2e", { bevel: 2 });
      marigold(R, X, 10, 8, SAFFRON);
      gold(R, circle(X + 19.5, 28, 2.6), { bevel: 2 });
    }
  return out(R, true);
}

/** the parapet under the closing words with a row of burning lamps, repeats every 390 */
export function parapet(u) {
  const R = sheet(390, 100, u);
  cut(R, rect(-20, 58, 430, 46), clayFill("#7a2f1f", 31), { bevel: 3, lift: 2 });
  gold(R, rect(-20, 56, 430, 3.4), { lift: 1.5 });
  for (let x = 0; x <= 390; x += 19.5) cut(R, petal(x, 62, 180, 12, 5), "#a84a2c", { bevel: 2.4 });
  for (let x = 0; x <= 390; x += 39) { for (let i = 0; i < 8; i++) gold(R, petal(x + 19.5, 86, i * 45, 7, 2), { bevel: 1 }); cut(R, circle(x, 86, 2.4), CREAM); }
  for (let x = 32.5; x < 390; x += 65) { fire(R, x, 39, 27); bowl(R, x, 42, 38); }
  return out(R, true);
}

export function frame(u) {
  const R = sheet(280, 374, u);
  const o = (d) => doorway(d, 280 - d, 148 + d * 0.2, 8 + d * 1.5, 368 - d, 6, 0.3), h = (d) => doorwayHole(d, 280 - d, 148 + d * 0.2, 8 + d * 1.5, 368 - d, 6, 0.3);
  gold(R, o(6) + h(12), { bevel: 3, lift: 3 });
  cut(R, o(12) + h(26), clayFill("#a4472b", 37), { bevel: 5, depth: 0.8 });
  gold(R, o(26) + h(31), { bevel: 2.4, lift: 2 });
  for (let y = 176; y < 344; y += 21) for (const x of [19, 261]) cut(R, circle(x, y, 3.4), y % 2 ? CREAM : YELLOW, { bevel: 2 });
  for (let x = 45; x < 240; x += 19) cut(R, circle(x, 349, 3.2), CREAM, { bevel: 2 });
  fire(R, 140, 24, 22); bowl(R, 140, 26, 34);
  marigold(R, 20, 350, 15, SAFFRON); marigold(R, 260, 350, 15, SAFFRON);
  return out(R, true);
}

export function divider(u) {
  const R = sheet(190, 34, u);
  for (const s of [-1, 1]) {
    gold(R, `M${95 + s * 24} 24L${95 + s * 92} 25L${95 + s * 24} 26.4Z`);
    for (const [a, r] of [[34, 3.4], [50, 2.6], [64, 2]]) bead(R, 95 + s * a, 25, r);
  }
  fire(R, 95, 18, 17); bowl(R, 95, 20, 34, false);
  return out(R, true);
}

/** a lit niche in a clay wall with the sign of the celebration */
function tile(u, icon) {
  const R = sheet(132, 132, u);
  cut(R, doorway(6, 126, 54, 2, 130, 5, 0.34), clayFill("#a4472b", 43), { bevel: 5, depth: 0.8, lift: 2 });
  cut(R, doorway(15, 117, 58, 14, 121, 5, 0.34), (a, b) => mix(hex("#7a3a5a"), hex(INDIGO), clamp(Math.hypot((a - 66) / 54, (b - 78) / 62))), { bevel: 3, depth: 0.4, lift: 0 });
  gold(R, doorway(14, 118, 58, 13, 122, 5, 0.34) + doorwayHole(17, 115, 59, 16.5, 119, 5, 0.34), { bevel: 1, lift: 0.6 });
  icon(R);
  return out(R, true);
}
const GREEN = "#6fa23a";
const icons = {
  haldi(R) {
    for (const a of [-62, -30, 30, 62]) cut(R, petal(66, 88, a, 34, 8), GREEN, { bevel: 6 });
    cut(R, "M46 78C48 64 58 56 66 56C74 56 84 64 86 78Z", YELLOW, { bevel: 12, depth: 0.9 });
    gold(R, "M37 76H95C92 93 81 103 66 103C51 103 40 93 37 76Z", { bevel: 11, lift: 3 });
    gold(R, rect(54, 104, 24, 5));
    for (const x of [52, 66, 80]) cut(R, circle(x, 87, 3), "#a63a1c", { bevel: 2 });
  },
  mehndi(R) {
    // a henna cone and the flower it has drawn
    gold(R, "M80 36L96 48L54 100Z", { bevel: 7, lift: 3 });
    cut(R, "M77 34C82 27 98 39 97 49L94 51L78 39Z", GREEN, { bevel: 4 });
    cut(R, "M54 100L47 108L51 110Z", "#8c4a1e");
    for (let i = 0; i < 8; i++) cut(R, petal(46, 62, i * 45, 17, 5), i % 2 ? "#e0894a" : CREAM, { bevel: 3 });
    gold(R, circle(46, 62, 5), { bevel: 4 });
    for (const [x, y] of [[40, 88], [34, 97], [66, 104], [80, 100]]) bead(R, x, y, 2.4);
  },
  sangeet(R) {
    for (const s of [-1, 1]) {
      gold(R, `M${66 - s * 29} 98L${66 + s * 20} 44L${66 + s * 27} 50L${66 - s * 23} 104Z`, { bevel: 3, lift: s + 3 });
      for (const t of [0.2, 0.45, 0.7]) cut(R, circle(66 - s * 25 + s * 48 * t, 100 - 53 * t, 4), t === 0.45 ? GREEN : "#d6497a", { bevel: 4 });
      marigold(R, 66 + s * 27, 43, 8, SAFFRON);
    }
    for (const [x, y] of [[66, 36], [38, 66], [94, 66]]) bead(R, x, y, 3);
  },
  dhol(R) {
    cut(R, "M34 62C50 52 82 52 98 62L98 92C82 103 50 103 34 92Z", clayFill("#c2562e", 47), { bevel: 15, depth: 1, lift: 3 });
    for (const x of [37, 95]) { gold(R, circle(x, 77, 8, 17), { bevel: 3, lift: 2 }); cut(R, circle(x, 77, 5, 13), CREAM, { bevel: 2 }); }
    for (let i = 0; i < 5; i++) { const x = 44 + i * 9; gold(R, `M${x} 60L${x + 9} 93L${x + 7.4} 93.4L${x - 1.4} 61Z`); }
    gold(R, "M40 36L66 56L64 59L38 39Z"); bead(R, 39, 37, 4);
    gold(R, "M92 36L70 54L72 57L94 39Z"); bead(R, 93, 37, 4);
  },
  mandap(R) {
    gold(R, rect(32, 101, 68, 5)); gold(R, rect(28, 107, 76, 5));
    for (const x of [35, 47, 80, 92]) gold(R, rect(x, 58, 5, 43), { bevel: 2.5 });
    cut(R, "M28 58C40 52 54 46 66 26C78 46 92 52 104 58Z", "#c6492c", { bevel: 8, depth: 0.8, lift: 2 });
    for (let x = 34; x < 100; x += 9.2) cut(R, petal(x, 58, 180, 9, 3.6), YELLOW);
    bead(R, 66, 24, 4);
    gold(R, "M53 90H79L75 101H57Z", { bevel: 3 }); fire(R, 66, 90, 27);
  },
  varmala(R) {
    for (const [cx, c] of [[53, SAFFRON], [79, "#d6497a"]])
      for (let i = 0; i < 18; i++) { const t = (i / 18) * PI * 2; marigold(R, cx + Math.sin(t) * 22, 68 - Math.cos(t) * 27, 6, i % 2 ? c : YELLOW); }
    for (const x of [53, 79]) { gold(R, circle(x, 96, 4), { bevel: 3 }); for (const k of [-20, 20]) cut(R, petal(x, 98, 180 + k, 13, 3.4), GREEN); }
  },
  diya(R) {
    for (let i = 0; i < 16; i++) { const a = (i / 16) * PI * 2; bead(R, 66 + Math.cos(a) * 34, 66 + Math.sin(a) * 34, 1.6); }
    fire(R, 66, 74, 46); bowl(R, 66, 80, 76);
  },
  kalash(R) {
    for (const a of [-64, -34, 34, 64]) cut(R, petal(66, 64, a, 30, 7), GREEN, { bevel: 5 });
    cut(R, "M55 58C50 40 66 32 66 26C66 32 82 40 77 58Z", "#8a4a22", { bevel: 9, depth: 0.8 });
    gold(R, rect(49, 58, 34, 6));
    cut(R, "M57 64C30 72 34 108 66 108C98 108 102 72 75 64Z", clayFill("#c2562e", 49), { bevel: 18, depth: 1, lift: 3 });
    gold(R, rect(40, 80, 52, 4));
    for (const x of [50, 66, 82]) cut(R, circle(x, 93, 3.6), CREAM, { bevel: 3 });
  },
};
export const EVENTS = Object.keys(icons);
export const event = (k, u) => tile(u, icons[k]);
