// The pictures of the Mameru design: the maternal uncle's gifts. A carved trunk, silk, bangles and sweets on parrot-green cloth.
// All shapes and light are calculated here.
import { hex, mix, fbm, hash, clamp } from "../aaras/relief.mjs";
import { PI, sheet, out, rect, circle, petal, doorway, doorwayHole, shape, gold, bead } from "../aaras/marble.mjs";

const RANI = "#b31c62", CREAM = "#fbeed4", IVORY = "#f8f1e2", RED = "#c0301f", DEEPRED = "#8d1a16", ROSE = "#dd4f7c", SAFFRON = "#ee8a1c", YELLOW = "#f7bd1e";
const flat = { bevel: 1, depth: 0, lift: 0, gloss: 0 };
/** one piece of cut paper: a flat colour with a soft shadow below */
const cut = (R, d, fill, o = {}) => shape(R, d, { fill, bevel: 1.6, depth: 0.35, lift: 1.2, gloss: 0, ...o });
const line = (R, d, o = {}) => gold(R, d, { bevel: 1, lift: 0.5, ...o });

function marigold(R, x, y, r, col = YELLOW) {
  for (let i = 0; i < 10; i++) cut(R, petal(x, y, i * 36, r, r * 0.34), col, { bevel: r * 0.3, depth: 0.8 });
  cut(R, circle(x, y, r * 0.5), col === YELLOW ? SAFFRON : YELLOW, { bevel: r * 0.4, depth: 0.8 });
}

/** ivory silk paper with a faint weave, repeats both ways */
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

/** parrot-green silk with small gold diamonds, repeats both ways */
export function cloth(u) {
  const R = sheet(240, 240, u);
  cut(R, rect(-2, -2, 244, 244), (a, b) => mix(hex("#0f5138"), hex("#0b412d"), clamp(0.5 + Math.sin(((a + b) * PI) / 3) * 0.35)), flat);
  for (let j = 0; j <= 6; j++)
    for (let i = 0; i <= 6; i++) {
      const x = i * 40 + (j % 2) * 20, y = j * 40;
      for (const dx of [0, -240]) cut(R, `M${x + dx} ${y - 4}L${x + dx + 3} ${y}L${x + dx} ${y + 4}L${x + dx - 3} ${y}Z`, "#4f7a3c", flat);
    }
  return out(R);
}

/** the silk valance over the first screen: pink swags with a gold hem and tassels, repeats every 390 */
export function swag(u) {
  const R = sheet(390, 130, u);
  for (let i = 0; i < 3; i++) {
    const x = i * 130;
    cut(R, `M${x} 0H${x + 130}V34C${x + 110} 92 ${x + 20} 92 ${x} 34Z`, (a) => mix(hex("#c4246b"), hex("#7d0f42"), Math.abs(Math.sin((a * PI) / 26)) * 0.7), { bevel: 3, depth: 0.5, lift: 3 });
    line(R, `M${x} 34C${x + 20} 92 ${x + 110} 92 ${x + 130} 34V40C${x + 110} 99 ${x + 20} 99 ${x} 40Z`, { bevel: 2 });
    for (const [dx, y] of [[30, 71], [65, 82], [100, 71]]) { bead(R, x + dx, y + 5, 2.6); cut(R, petal(x + dx, y + 6, 180, 14, 3.6), "#0f6b47"); }
  }
  gold(R, rect(0, 0, 390, 7), { lift: 1.5 });
  for (const x of [0, 130, 260, 390]) {
    cut(R, `M${x - 9} 0H${x + 9}L${x + 5} 66L${x} 58L${x - 5} 66Z`, "#0f6b47", { lift: 2 });
    gold(R, circle(x, 30, 8), { bevel: 5, lift: 2 }); cut(R, circle(x, 30, 3.6), RANI);
  }
  return out(R, true);
}

/** a garland of pink blooms, pearls and mango leaves, repeats every 390 */
export function toran(u) {
  const R = sheet(390, 40, u);
  for (let x = 0; x <= 390; x += 39)
    for (const dx of [-390, 0, 390]) {
      const X = x + dx;
      for (let k = 1; k < 6; k++) { const t = k / 6; bead(R, X + 39 * t, 8 + Math.sin(t * PI) * 13, 2.6); }
      cut(R, petal(X, 10, 180, 27, 4.8), "#2f7a3c", { bevel: 2 });
      marigold(R, X, 10, 8.4, ROSE);
      marigold(R, X + 19.5, 23, 5.4, YELLOW);
    }
  return out(R, true);
}

/** one bangle seen at a slant */
function bangle(R, cx, cy, r, col, ry = r * 0.42) {
  cut(R, circle(cx, cy, r, ry) + circle(cx, cy, r * 0.8, ry * 0.68, true), col, { bevel: r * 0.12, depth: 1, lift: 2 });
  for (let i = 0; i < 14; i++) bead(R, cx + Math.cos((i / 14) * PI * 2) * r * 0.9, cy + Math.sin((i / 14) * PI * 2) * ry * 0.84, r * 0.045);
}

/** a string of bangles hanging from a silk tassel */
export function hang(u) {
  const R = sheet(60, 150, u);
  line(R, rect(29, 0, 2, 44));
  for (let i = 0; i < 6; i++) bangle(R, 30, 50 + i * 13, 22, i % 2 ? "#0f6b47" : "#c4246b", 7);
  gold(R, circle(30, 130, 6), { bevel: 5 });
  for (const a of [155, 180, 205]) cut(R, petal(30, 132, a, 17, 3), RANI);
  return out(R, true);
}

/** a pair of bangles that roll out of the trunk */
export function kada(u) {
  const R = sheet(70, 40, u);
  bangle(R, 30, 22, 27, "#c4246b"); bangle(R, 42, 18, 24, "#0f6b47");
  return out(R, true);
}

const WOOD = (a, b) => mix(mix(hex("#7a3b1c"), hex("#572409"), clamp((fbm(a / 60, b / 6, 3, 31) - 0.4) * 2)), hex("#9a5328"), clamp((fbm(a / 30, b / 3, 2, 37) - 0.6) * 2));
const strap = (R, x, y, w, h) => { gold(R, rect(x, y, w, h), { bevel: 2, lift: 1.5 }); for (let k = y + 9; k < y + h - 5; k += 17) bead(R, x + w / 2, k, 2.6); };
function rosette(R, x, y, r) {
  for (let i = 0; i < 12; i++) cut(R, petal(x, y, i * 30, r, r * 0.22), i % 2 ? RANI : "#0f6b47", { bevel: r * 0.12, depth: 0.7 });
  gold(R, circle(x, y, r * 0.38), { bevel: r * 0.22, lift: 2 });
  cut(R, circle(x, y, r * 0.18), RANI, { bevel: r * 0.12 });
}

/** the front of the trunk (the patara) on its brass feet */
export function trunk(u) {
  const R = sheet(360, 150, u);
  for (const x of [26, 298]) gold(R, `M${x} 128H${x + 36}L${x + 28} 148H${x + 8}Z`, { bevel: 6, lift: 2 });
  cut(R, rect(12, 8, 336, 126), WOOD, { bevel: 5, depth: 0.7, lift: 3 });
  gold(R, rect(8, 2, 344, 13), { bevel: 4, lift: 2 }); gold(R, rect(8, 126, 344, 12), { bevel: 4, lift: 2 });
  for (const x of [12, 86, 260, 334]) strap(R, x, 14, 14, 112);
  for (const x of [49, 297]) rosette(R, x, 70, 27);
  gold(R, doorway(118, 242, 62, 24, 118, 4, 0.34) + doorwayHole(124, 236, 64, 33, 112, 4, 0.34), { bevel: 3, lift: 2 });
  rosette(R, 180, 82, 32);
  for (let x = 36; x < 340; x += 18) bead(R, x, 8.5, 2.6);
  return out(R, true);
}

/** the closed lid, sitting on the trunk */
export function lid(u) {
  const R = sheet(370, 80, u);
  cut(R, "M16 76V40C16 20 70 10 185 10C300 10 354 20 354 40V76Z", WOOD, { bevel: 14, depth: 0.8, lift: 3 });
  gold(R, rect(10, 66, 350, 13), { bevel: 4, lift: 2 });
  for (const x of [26, 98, 258, 330]) strap(R, x, x === 26 || x === 330 ? 30 : 16, 14, x === 26 || x === 330 ? 38 : 52);
  rosette(R, 185, 40, 22);
  return out(R, true);
}

/** the latch with its little lock */
export function latch(u) {
  const R = sheet(40, 60, u);
  gold(R, "M10 2H30V26L20 36L10 26Z", { bevel: 4, lift: 2 });
  line(R, "M13 36C13 26 27 26 27 36V40H23V36C23 32 17 32 17 36V40H13Z", { bevel: 2 });
  gold(R, rect(8, 38, 24, 19), { bevel: 7, lift: 3 });
  cut(R, circle(20, 45, 2.8), "#3a1606"); cut(R, rect(19, 45, 2, 7), "#3a1606", flat);
  return out(R, true);
}

/** the lid standing open behind the gifts, lined with silk */
export function lidup(u) {
  const R = sheet(360, 130, u);
  cut(R, "M14 130V44C14 18 70 4 180 4C290 4 346 18 346 44V130Z", WOOD, { bevel: 8, depth: 0.7, lift: 3 });
  cut(R, "M28 130V48C28 30 76 18 180 18C284 18 332 30 332 48V130Z", (a) => mix(hex("#a81a5b"), hex("#6a0b37"), Math.abs(Math.sin((a * PI) / 34)) * 0.8), { bevel: 5, depth: 0.6 });
  line(R, "M28 130V48C28 30 76 18 180 18C284 18 332 30 332 48V130H328V49C328 34 282 22 180 22C78 22 32 34 32 49V130Z");
  for (let x = 52; x < 320; x += 32) for (const y of [52, 86]) { const dx = y === 86 ? 16 : 0; if (x + dx < 318) marigold(R, x + dx, y, 5, YELLOW); }
  return out(R, true);
}

/** a folded sari or shawl: a stack of silk with a gold zari edge */
function folded(R, x, y, w, col, edge) {
  cut(R, `M${x} ${y}Q${x + w / 2} ${y - 9} ${x + w} ${y}V${y + 20}Q${x + w / 2} ${y + 13} ${x} ${y + 20}Z`, col, { bevel: 8, depth: 0.7, lift: 2 });
  gold(R, `M${x} ${y + 12}Q${x + w / 2} ${y + 4} ${x + w} ${y + 12}V${y + 17}Q${x + w / 2} ${y + 9} ${x} ${y + 17}Z`, { bevel: 1, lift: 0.5 });
  for (let k = x + 9; k < x + w - 5; k += 12) cut(R, circle(k, y + 2 - Math.sin(((k - x) / w) * PI) * 4.4, 1.7), edge, flat);
}

/** what the uncle brings: saris, a box of sweets, a coconut in its kalash, a jewel box and bangles */
export function goods(u) {
  const R = sheet(330, 150, u);
  // two stacks of saris
  for (const [dy, c] of [[96, "#0f6b47"], [76, "#f7bd1e"], [56, "#c4246b"]]) folded(R, 18, dy, 108, c, IVORY);
  for (const [dy, c] of [[100, "#c0301f"], [80, "#157f7a"], [62, "#ee8a1c"]]) folded(R, 210, dy, 100, c, IVORY);
  // the panetar on top: ivory silk with a red border
  folded(R, 30, 36, 84, IVORY, "#c0301f");
  // the kalash with coconut and leaves in the middle
  for (const a of [-72, -40, 40, 72]) cut(R, petal(166, 62, a, 36, 8.6), "#3f8a35", { bevel: 6, depth: 0.7 });
  cut(R, "M152 58C150 22 182 22 180 58Z", "#8a4a22", { bevel: 10, depth: 0.8 });
  cut(R, petal(166, 30, 0, 14, 4), "#a8672f");
  gold(R, rect(144, 56, 44, 9), { bevel: 4, lift: 3 });
  gold(R, "M150 64C118 80 128 126 166 126C204 126 214 80 182 64Z", { bevel: 26, lift: 3 });
  for (let x = 140; x <= 192; x += 13) cut(R, circle(x, 94, 3.6), RANI, { bevel: 3 });
  // a box of sweets
  gold(R, rect(214, 36, 80, 28), { bevel: 4, lift: 2 });
  cut(R, rect(219, 40, 70, 20), RANI);
  for (const [x, y] of [[232, 36], [254, 36], [276, 36], [243, 22], [265, 22], [254, 9]]) { cut(R, circle(x, y, 11), (a, b) => mix(hex("#ffc53d"), hex("#e2860f"), clamp((b - y + 11) / 22)), { bevel: 10, depth: 0.9, lift: 2 }); for (let i = 0; i < 9; i++) cut(R, circle(x - 6 + hash(i, x, 5) * 12, y - 6 + hash(i, y, 6) * 12, 1.2), "#ffdf8a", flat); }
  // the jewel box and a necklace
  cut(R, rect(116, 112, 46, 30), "#6a0b37", { bevel: 5, lift: 3 }); gold(R, rect(116, 112, 46, 6)); bead(R, 139, 128, 5);
  for (let i = 0; i <= 16; i++) { const t = i / 16; bead(R, 178 + t * 60, 120 + Math.sin(t * PI) * 22, i === 8 ? 6 : 3); }
  return out(R, true);
}

/** the floor under the trunk and the foot of the last page: a pink silk runner with a gold hem */
export function border(u) {
  const R = sheet(390, 100, u);
  cut(R, rect(-4, 34, 398, 70), (a, b) => mix(hex("#a81a5b"), hex("#4f0829"), clamp((b - 34) / 66)), flat);
  for (const [y, h] of [[32, 5], [42, 2], [93, 5]]) gold(R, rect(-4, y, 398, h), { lift: 1.5 });
  for (let x = 0; x <= 390; x += 39) {
    for (const s of [1, 0.55]) gold(R, `M${x} ${68 - 15 * s}L${x + 12 * s} 68L${x} ${68 + 15 * s}L${x - 12 * s} 68Z`, { bevel: 2 });
    cut(R, circle(x, 68, 3.6), "#0f6b47", { bevel: 3 });
    for (const dx of [14.5, 19.5, 24.5]) bead(R, x + dx, 68, dx === 19.5 ? 3.4 : 2);
  }
  for (let x = 6.5; x < 390; x += 13) cut(R, petal(x, 34, 0, 9, 4), x % 26 < 13 ? "#0f6b47" : "#1d8a5c");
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
  cut(R, doorway(14, 118, 58, 10, 122, 4, 0.34), (a, b) => mix(hex("#b31c62"), hex("#5e0a33"), clamp((b - 10) / 112)), { bevel: 3 });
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
