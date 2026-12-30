// The pictures of the Abhla design: Kutchi embroidery with round mirrors (abhla bharat) on indigo and maroon cloth.
// All shapes and light are calculated here; a stitch is a small raised petal of one thread colour.
import { INNER_MIRRORS, OUTER_MIRRORS } from "../../../src/templates/sections/abhla/glints.ts";
import { hex, mix, fbm, clamp } from "../aaras/relief.mjs";
import { PI, sheet, out, rect, circle, petal, doorway, doorwayHole, shape, gold, bead } from "../aaras/marble.mjs";

const RANI = "#d92d6a", SUN = "#f5a623", PARROT = "#2f9e55", TURQ = "#17a29b", VERM = "#d8452a", CREAM = "#fbeed4", BLUE = "#3a62c4", YELLOW = "#f7c52b", MAROON = "#5a1230", INDIGO = "#1b1846";
export const THREADS = [RANI, SUN, PARROT, TURQ, VERM, BLUE];
const flat = { bevel: 1, depth: 0, lift: 0, gloss: 0 };
/** a patch of thread: flat colour, a little raised */
const cut = (R, d, fill, o = {}) => shape(R, d, { fill, bevel: 1.6, depth: 0.45, lift: 0.9, gloss: 0.08, ...o });
/** one satin stitch from (x,y) towards angle a */
const stitch = (R, x, y, a, l, w, col, o = {}) => cut(R, petal(x, y, a, l, w), col, { bevel: w, depth: 0.9, lift: 0.7, ...o });
const at = (x, y, r, deg) => [x + r * Math.sin((deg * PI) / 180), y - r * Math.cos((deg * PI) / 180)];

/** a round mirror held by a ring of buttonhole stitches */
function mirror(R, x, y, r, col = SUN, edge = CREAM) {
  const n = Math.max(12, Math.round(r * 2.4));
  cut(R, circle(x, y, r * 1.42), col, { bevel: r * 0.3, lift: 1.4 });
  for (let i = 0; i < n; i++) {
    const a = (i * 360) / n, [px, py] = at(x, y, r * 0.95, a);
    stitch(R, px, py, a, r * 0.62, r * 0.14, edge, { lift: 0.3 });
  }
  cut(R, circle(x, y, r), (u, v) => {
    const d = (u - x + (v - y)) / (r * 2);
    return mix(mix(hex("#f4f8ff"), hex("#8d9ab2"), clamp(0.5 + d * 1.5)), hex("#ffffff"), clamp(1 - Math.abs(d + 0.14) * 9));
  }, { bevel: r * 0.3, depth: 0.7, gloss: 0.9, lift: 0.5 });
}
/** a row of triangles (a stitched zigzag) */
function teeth(R, x0, x1, y, h, step, col) {
  for (let x = x0; x < x1; x += step) cut(R, `M${x} ${y}L${x + step / 2} ${y + h}L${x + step} ${y}Z`, col, { bevel: Math.abs(h) * 0.25 });
}
/** a row of running stitches */
function running(R, x0, x1, y, step, col = CREAM) {
  for (let x = x0; x < x1; x += step) stitch(R, x, y, 90, step * 0.7, 1.1, col);
}

/** handloom cloth with a faint weave and small cross stitches; repeats both ways */
function weave(u, a, b, speck) {
  const R = sheet(240, 240, u), T = (PI * 2) / 240;
  cut(R, rect(-2, -2, 244, 244), (x, y) => {
    const t = clamp(0.5 + Math.sin((x * PI) / 2) * 0.16 + Math.sin((y * PI) / 2) * 0.16 + (fbm(Math.cos(x * T) * 3 + Math.sin(y * T) * 3, Math.sin(x * T) * 3 + Math.cos(y * T) * 3, 3, 11) - 0.5));
    return mix(hex(a), hex(b), t);
  }, flat);
  for (let j = 0; j < 6; j++)
    for (let i = 0; i < 6; i++) {
      const x = i * 40 + 10 + (j % 2) * 20, y = j * 40 + 20;
      for (const d of [45, 135, 225, 315]) cut(R, petal(x, y, d, 3.6, 0.9), speck, flat);
    }
  return out(R);
}
export const indigo = (u) => weave(u, "#1b1846", "#120f33", "#3b3679");
export const maroon = (u) => weave(u, "#57102c", "#420a20", "#8a2b4b");

/** the embroidered band: triangles, running stitch and a row of mirrors; repeats every 390 */
export function band(u) {
  const R = sheet(390, 44, u);
  cut(R, rect(-4, 0, 398, 44), MAROON, flat);
  teeth(R, 0, 390, 1, 9, 13, SUN); teeth(R, 0, 390, 43, -9, 13, PARROT);
  running(R, 0, 390, 11.5, 7.8); running(R, 0, 390, 32.5, 7.8);
  for (let x = 0; x <= 390; x += 39) {
    mirror(R, x, 22, 6, RANI);
    for (const s of [-1, 1]) stitch(R, x + 19.5, 22, s * 90, 9, 3, TURQ);
    for (const s of [0, 180]) stitch(R, x + 19.5, 22, s, 7, 2.6, YELLOW);
    bead(R, x + 19.5, 22, 2.2);
  }
  return out(R, true);
}

/** the toran over the doorway: a band and ten hanging flaps with mirrors and tassels; repeats every 390 */
export function toran(u) {
  const R = sheet(390, 80, u);
  for (let i = 0; i < 10; i++) {
    const x = i * 39, col = [RANI, TURQ, SUN, PARROT, VERM][i % 5], low = i % 2 ? 54 : 64;
    cut(R, `M${x + 1} 16H${x + 38}V34L${x + 19.5} ${low}L${x + 1} 34Z`, col, { bevel: 3, lift: 2.4 });
    cut(R, `M${x + 6} 18H${x + 33}V31L${x + 19.5} ${low - 9}L${x + 6} 31Z`, MAROON);
    mirror(R, x + 19.5, 28, 6, i % 5 === 2 ? RANI : SUN);
    bead(R, x + 19.5, low + 1, 2.6);
    for (const a of [160, 180, 200]) stitch(R, x + 19.5, low + 2, a, 11, 1.5, i % 2 ? YELLOW : CREAM);
  }
  cut(R, rect(-4, 0, 398, 17), INDIGO);
  gold(R, rect(-4, 0, 398, 2.6)); gold(R, rect(-4, 15, 398, 2.6));
  teeth(R, 0, 390, 3, 5, 9.75, YELLOW);
  running(R, 0, 390, 11.5, 7.8);
  return out(R, true);
}

/** the upright border of the curtain edges; repeats downwards every 390 */
export function edge(u) {
  const R = sheet(44, 390, u);
  cut(R, rect(0, -4, 44, 398), INDIGO, flat);
  for (let y = 0; y < 390; y += 13) {
    cut(R, `M1 ${y}L10 ${y + 6.5}L1 ${y + 13}Z`, SUN); cut(R, `M43 ${y}L34 ${y + 6.5}L43 ${y + 13}Z`, PARROT);
  }
  for (let y = 0; y < 390; y += 7.8) for (const x of [12.5, 31.5]) stitch(R, x, y, 180, 5.4, 1.1, CREAM);
  for (let y = 0; y <= 390; y += 39) {
    mirror(R, 22, y, 5.6, RANI);
    for (const s of [0, 180]) stitch(R, 22, y + 19.5, s, 8, 2.8, TURQ);
    for (const s of [90, 270]) stitch(R, 22, y + 19.5, s, 7, 2.6, YELLOW);
    bead(R, 22, y + 19.5, 2);
  }
  return out(R, true);
}

/** the round embroidery with mirrors (chakla); the middle stays dark and clear for the names */
export function chakla(u) {
  const R = sheet(390, 390, u), c = 195;
  for (let i = 0; i < 32; i++) {
    const [x, y] = at(c, c, 178, (i + 0.5) * 11.25);
    cut(R, circle(x, y, 13), i % 2 ? RANI : TURQ, { bevel: 4, lift: 2 });
  }
  cut(R, circle(c, c, 180), MAROON, { bevel: 4, lift: 3 });
  for (let i = 0; i < 60; i++) {
    const a = i * 6, [x, y] = at(c, c, 154, a);
    stitch(R, x, y, a, i % 3 === 0 ? 20 : 15, 3.4, [SUN, PARROT, YELLOW, TURQ, VERM, CREAM][i % 6]);
  }
  for (let i = 0; i < 20; i++) {
    const a = (i + 0.5) * 18;
    for (const [d, l, w, col] of [[0, 22, 5.6, RANI], [-4.4, 15, 3, SUN], [4.4, 15, 3, SUN]]) { const [x, y] = at(c, c, 131, a + d); stitch(R, x, y, a + d * 3, l, w, col); }
  }
  for (const [x, y, r] of INNER_MIRRORS) mirror(R, x, y, r, PARROT);
  for (const [x, y, r] of OUTER_MIRRORS) mirror(R, x, y, r, SUN);
  cut(R, circle(c, c, 129), (x, y) => mix(hex("#2a2462"), hex("#141138"), clamp(Math.hypot(x - c, y - c) / 129)), { bevel: 3, lift: 2 });
  gold(R, circle(c, c, 129) + circle(c, c, 126, 126, true), { bevel: 1.4 });
  for (let i = 0; i < 90; i++) { const [x, y] = at(c, c, 121, i * 4); stitch(R, x, y, i * 4 + 90, 5, 1, "#e9b85a"); }
  return out(R, true);
}

/** a peacock of Kutchi embroidery, looking right */
export function mor(u) {
  const R = sheet(150, 150, u);
  // the tail: a fan of feathers, each with a mirror
  for (let i = 0; i < 7; i++) {
    const a = -112 + i * 19;
    stitch(R, 78, 100, a, 74, 9.5, i % 2 ? PARROT : TURQ, { lift: 2 });
    stitch(R, 78, 100, a, 62, 4, i % 2 ? YELLOW : BLUE);
    const [x, y] = at(78, 100, 57, a);
    mirror(R, x, y, 4.2, i % 2 ? RANI : SUN);
  }
  cut(R, "M58 104C60 84 78 80 92 88C98 82 96 64 100 52C104 40 122 42 120 54C119 60 112 60 110 66C106 78 116 92 108 106C98 122 66 122 58 104Z", BLUE, { bevel: 10, depth: 0.9, lift: 2.6 });
  for (let i = 0; i < 4; i++) stitch(R, 76 + i * 3, 96 + i * 5, 250, 26 - i * 3, 4, [SUN, RANI, CREAM, PARROT][i]);
  cut(R, circle(112, 52, 3), CREAM); cut(R, circle(112.6, 52, 1.5), INDIGO, flat);
  gold(R, "M119 52L132 57L118 60Z");
  for (const [a, col] of [[-22, SUN], [6, RANI], [34, YELLOW]]) { stitch(R, 108, 43, a, 17, 1, CREAM); const [x, y] = at(108, 43, 18, a); cut(R, circle(x, y, 3.2), col); }
  for (const x of [78, 94]) { gold(R, rect(x, 116, 2.6, 20)); gold(R, `M${x - 5} 138L${x + 1.3} 133L${x + 9} 138L${x + 1.3} 136Z`); }
  running(R, 56, 118, 143, 8, SUN);
  return out(R, true);
}

/** the portrait frame: an embroidered arch set with mirrors */
export function frame(u) {
  const R = sheet(280, 374, u);
  const o = (d) => doorway(d, 280 - d, 150 + d * 0.2, 6 + d * 1.5, 368 - d, 5, 0.34), h = (d) => doorwayHole(d, 280 - d, 150 + d * 0.2, 6 + d * 1.5, 368 - d, 5, 0.34);
  gold(R, o(3) + h(8), { bevel: 2.5, lift: 3 });
  cut(R, o(8) + h(26), MAROON, { bevel: 3 });
  gold(R, o(26) + h(30), { bevel: 2, lift: 2 });
  for (let y = 158, i = 0; y < 350; y += 32, i++) for (const x of [17, 263]) { mirror(R, x, y, 5.4, i % 2 ? RANI : SUN); stitch(R, x, y + 10, 180, 13, 3, i % 2 ? PARROT : TURQ); }
  for (let x = 48, i = 0; x < 250; x += 30.6, i++) { mirror(R, x, 355, 5.4, i % 2 ? RANI : SUN); }
  for (let x = 63; x < 235; x += 30.6) for (const a of [-90, 90]) stitch(R, x, 355, a, 9, 2.6, TURQ);
  mirror(R, 140, 22, 11, RANI);
  for (const s of [-1, 1]) for (const [a, col, l] of [[62, TURQ, 30], [90, SUN, 36], [118, PARROT, 28]]) stitch(R, 140 + s * 15, 22, s * a, l, 5, col);
  mirror(R, 20, 356, 9, PARROT); mirror(R, 260, 356, 9, PARROT);
  return out(R, true);
}

export function divider(u) {
  const R = sheet(190, 34, u);
  for (const s of [-1, 1]) {
    gold(R, `M${95 + s * 18} 16L${95 + s * 92} 17L${95 + s * 18} 18.4Z`);
    for (const [d, col] of [[34, TURQ], [50, SUN], [66, PARROT]]) for (const a of [0, 180]) stitch(R, 95 + s * d, 17, a, 8, 3, col);
    mirror(R, 95 + s * 23, 17, 4, PARROT);
  }
  mirror(R, 95, 17, 8.5, RANI);
  return out(R, true);
}

/** one round patch for a celebration: a ring of stitches and mirrors round its sign */
function tile(u, icon) {
  const R = sheet(132, 132, u);
  for (let i = 0; i < 24; i++) { const [x, y] = at(66, 66, 57, i * 15); cut(R, circle(x, y, 8), i % 2 ? SUN : RANI, { bevel: 3, lift: 1.6 }); }
  cut(R, circle(66, 66, 59), MAROON, { bevel: 4, lift: 2 });
  for (let i = 0; i < 12; i++) { const [x, y] = at(66, 66, 52, i * 30); mirror(R, x, y, 3.8, i % 2 ? PARROT : TURQ); }
  cut(R, circle(66, 66, 45), (a, b) => mix(hex("#2a2462"), hex("#141138"), clamp(Math.hypot(a - 66, b - 66) / 45)), { bevel: 3 });
  gold(R, circle(66, 66, 45) + circle(66, 66, 43, 43, true), { bevel: 1 });
  icon(R);
  return out(R, true);
}
const fire = (R, x, y, s) => { for (const [w, h, c] of [[10, 30, "#ee8420"], [6.4, 21, "#ffbd3d"], [3, 12, "#fff3c4"]]) cut(R, `M${x} ${y}C${x - w * s} ${y - 2} ${x - w * s} ${y - 12} ${x} ${y - h * s}C${x + w * s} ${y - 12} ${x + w * s} ${y - 2} ${x} ${y}Z`, c, { bevel: 1.5 }); };
const icons = {
  haldi(R) {
    for (const a of [-62, -30, 30, 62]) stitch(R, 66, 80, a, 30, 8, PARROT);
    cut(R, "M48 72C54 54 60 58 66 50C72 58 82 54 84 72Z", YELLOW, { bevel: 10, depth: 0.8 });
    cut(R, "M40 72L92 72C89 87 79 96 66 96C53 96 43 87 40 72Z", SUN, { bevel: 10, lift: 2.4 });
    running(R, 46, 86, 80, 8); gold(R, rect(52, 96, 28, 4));
  },
  mehndi(R) {
    cut(R, "M57 98L55 85C51 80 45 73 42 67C41 63 47 61 50 65L56 72L55 47C55 41 62 41 62 47L64 66L65 39C65 34 72 34 72 39L73 66L75 43C75 38 81 38 82 43L81 68L84 54C85 50 91 50 90 56L88 79C87 86 83 89 82 99Z", "#f0c9a0", { bevel: 5, lift: 2.4 });
    for (let i = 0; i < 8; i++) stitch(R, 70, 80, i * 45, 9, 2.6, VERM);
    bead(R, 70, 80, 2.4);
    for (const [x, y] of [[58.5, 48], [68.5, 41], [78.5, 45], [87, 56], [46, 66]]) cut(R, circle(x, y, 2.4), VERM);
  },
  sangeet(R) {
    for (const s of [-1, 1]) {
      gold(R, `M${66 - s * 26} 92L${66 + s * 20} 46L${66 + s * 25} 51L${66 - s * 21} 97Z`, { bevel: 3, lift: s + 3 });
      for (const [t, col] of [[0.3, TURQ], [0.55, RANI], [0.8, YELLOW]]) cut(R, circle(66 - s * 23.5 + s * 46 * t, 94.5 - 48 * t, 3.6), col, { bevel: 3 });
      mirror(R, 66 + s * 25, 45, 4, SUN);
    }
    mirror(R, 66, 36, 3.6, RANI);
  },
  dhol(R) {
    cut(R, "M40 58C52 48 80 48 92 58L92 84C80 96 52 96 40 84Z", VERM, { bevel: 14, depth: 0.9, lift: 2.6 });
    for (let i = 0; i < 5; i++) { const x = 45 + i * 9; stitch(R, x, 58, 172, 30, 1.2, CREAM); stitch(R, x + 8, 58, 188, 30, 1.2, CREAM); }
    for (const x of [41, 91]) { gold(R, circle(x, 71, 6, 14), { bevel: 3, lift: 2 }); cut(R, circle(x, 71, 3.4, 10), CREAM); }
    gold(R, "M44 37L68 52L66 55L42 40Z"); gold(R, "M88 37L64 52L66 55L90 40Z"); bead(R, 43, 38, 3.6); bead(R, 89, 38, 3.6);
  },
  mandap(R) {
    gold(R, rect(38, 92, 56, 4)); gold(R, rect(34, 97, 64, 4));
    for (const x of [42, 55, 72, 85]) cut(R, rect(x, 62, 5, 30), x === 42 || x === 85 ? TURQ : SUN, { bevel: 2.4 });
    cut(R, "M36 62C42 50 54 52 66 34C78 52 90 50 96 62Z", RANI, { bevel: 8, lift: 2 });
    for (let x = 41; x < 96; x += 8.4) stitch(R, x, 63, 180, 8, 3, YELLOW);
    bead(R, 66, 31, 3.6); fire(R, 66, 91, 0.7);
  },
  varmala(R) {
    for (let i = 0; i < 22; i++) {
      const t = (i * 2 * PI) / 22, x = 66 + Math.sin(t) * 24, y = 64 - Math.cos(t) * 27, col = [RANI, YELLOW, SUN][i % 3];
      for (let k = 0; k < 6; k++) stitch(R, x, y, k * 60, 7, 2.4, col);
      bead(R, x, y, 1.8);
    }
    for (const k of [-24, 0, 24]) stitch(R, 66, 91, 180 + k, 13, 3, PARROT);
  },
  diya(R) {
    for (const a of [-74, -46, 46, 74]) stitch(R, 66, 90, a, 28, 7, PARROT);
    cut(R, "M42 74L90 74C86 90 77 96 66 96C55 96 46 90 42 74Z", SUN, { bevel: 10, lift: 2.4 }); gold(R, circle(66, 74, 25, 3.6));
    for (let i = -2; i <= 2; i++) bead(R, 66 + i * 8, 83, 2);
    fire(R, 66, 72, 1.3);
  },
  kalash(R) {
    for (const a of [-58, -28, 28, 58]) stitch(R, 66, 62, a, 28, 7, PARROT);
    cut(R, "M55 55C55 33 77 33 77 55Z", "#a8652c", { bevel: 9, depth: 0.8 }); gold(R, rect(51, 56, 30, 5));
    cut(R, "M57 63C37 72 43 98 66 98C89 98 95 72 75 63Z", RANI, { bevel: 14, lift: 2.6 }); gold(R, rect(53, 97, 26, 4));
    mirror(R, 66, 80, 5.4, SUN);
    for (const x of [52, 80]) cut(R, circle(x, 80, 2.8), CREAM);
  },
};
export const EVENTS = Object.keys(icons);
export const event = (k, u) => tile(u, icons[k]);
