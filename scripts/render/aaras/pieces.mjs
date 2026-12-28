// The pictures of the Aaras design.
import { hex, mix, fbm, clamp } from "./relief.mjs";
import { C, PI, marble, sheet, out, rect, hole, circle, petal, doorway, doorwayHole, shape, gold, bead, jali, frameBox, rosette, lotus, leaf, kalash, lamp } from "./marble.mjs";

const sun = (cx, cy, r, base = "#fbf6ea") => (x, y) => mix(mix(hex("#fffdf5"), hex(base), clamp(Math.hypot((x - cx) / r, (y - cy) / (r * 1.5)))), marble(base, 0.45)(x, y), 0.5);

/** small temple spire with its flag, standing on (x,y) */
function shikhar(R, x, y, w, h) {
  const tiers = 7;
  for (let i = 0; i < tiers; i++) {
    const t = i / tiers, a = w / 2 * (1 - t * t * 0.82), b = w / 2 * (1 - (t + 1 / tiers) ** 2 * 0.82), y0 = y - h * t, y1 = y - h * (t + 1 / tiers);
    shape(R, `M${x - a} ${y0}Q${x - a * 1.02} ${(y0 + y1) / 2} ${x - b} ${y1}L${x + b} ${y1}Q${x + a * 1.02} ${(y0 + y1) / 2} ${x + a} ${y0}Z`, { bevel: w * 0.035, lift: 1.2 });
    gold(R, rect(x - b - 1, y1 - 0.8, 2 * b + 2, 1.8), { lift: 0.4 });
  }
  gold(R, circle(x, y - h - w * 0.06, w * 0.14, w * 0.07), { bevel: w * 0.05 });
  bead(R, x, y - h - w * 0.19, w * 0.065);
  gold(R, rect(x - 0.7, y - h - w * 0.55, 1.4, w * 0.35), { lift: 0 });
  shape(R, `M${x} ${y - h - w * 0.55}L${x + w * 0.3} ${y - h - w * 0.47}L${x} ${y - h - w * 0.4}Z`, { fill: C.saffron, bevel: 1, lift: 0.6 });
}

function pillar(R, cx, top, foot, w) {
  const h = foot - top, P = (a, b) => `${cx + a * w} ${b}`;
  shape(R, rect(cx - w * 0.36, top + w, w * 0.72, h - w * 2), { bevel: w * 0.34, lift: 4 });
  for (const k of [-0.18, 0, 0.18]) shape(R, rect(cx + k * w - w * 0.045, top + w * 1.7, w * 0.09, h - w * 3.6), { fill: marble("#eadfcb"), bevel: w * 0.05, lift: 0.5, dark: 0.3 });
  for (const b of [top + w * 1.4, top + h * 0.42, top + h * 0.46, foot - w * 1.7]) {
    shape(R, rect(cx - w * 0.44, b, w * 0.88, w * 0.2), { bevel: w * 0.09, lift: 1.6 });
    gold(R, rect(cx - w * 0.45, b + w * 0.07, w * 0.9, w * 0.07));
  }
  // capital: bracket, lotus bell, abacus
  for (let i = -2; i <= 2; i++) shape(R, petal(cx + i * w * 0.13, top + w * 1.25, i * 16, w * 0.62, w * 0.11), { bevel: w * 0.08, lift: 1.5 });
  shape(R, `M${P(-0.75, top + w * 0.3)}L${P(0.75, top + w * 0.3)}C${P(0.7, top + w * 0.62)} ${P(0.4, top + w * 0.6)} ${P(0.38, top + w * 0.72)}L${P(-0.38, top + w * 0.72)}C${P(-0.4, top + w * 0.6)} ${P(-0.7, top + w * 0.62)} ${P(-0.75, top + w * 0.3)}Z`, { bevel: w * 0.14, lift: 3 });
  shape(R, rect(cx - w * 0.82, top, w * 1.64, w * 0.3), { bevel: w * 0.1, lift: 3 });
  gold(R, rect(cx - w * 0.82, top + w * 0.11, w * 1.64, w * 0.08));
  // base: pot and steps
  shape(R, circle(cx, foot - w * 1.0, w * 0.56, w * 0.45), { bevel: w * 0.35, lift: 3 });
  gold(R, rect(cx - w * 0.54, foot - w * 1.04, w * 1.08, w * 0.08));
  shape(R, rect(cx - w * 0.68, foot - w * 0.6, w * 1.36, w * 0.32), { bevel: w * 0.1, lift: 3 });
  shape(R, rect(cx - w * 0.82, foot - w * 0.3, w * 1.64, w * 0.3), { bevel: w * 0.1, lift: 3 });
}

/** the arch itself: cut wall, mouldings along the outline, gold cusps */
function archway(R, { x0, x1, spring, apex, foot, wall, lobes }) {
  const d = doorway(x0, x1, spring, apex, foot, lobes);
  shape(R, rect(...wall) + doorwayHole(x0, x1, spring, apex, foot, lobes), { bevel: 3, lift: 8, dark: 0.3 });
  const u = R.u;
  R.mould(d, [-17 * u, 1.5 * u], (s) => {
    const r = -s / u;
    if (r < 2.4) return { h: Math.sin(clamp((r + 1.5) / 3.9) * PI) * 2.2 * u, metal: 1 };
    if (r < 8) return { h: Math.sin(((r - 2.4) / 5.6) * PI) * 3.2 * u, metal: 0, col: hex("#f6f0e4"), gloss: 0.3 };
    if (r < 10) return { h: Math.sin(((r - 8) / 2) * PI) * 1.2 * u, metal: 0, col: hex(C.saffron), gloss: 0.4 };
    if (r < 15) return { h: Math.sin(((r - 10) / 5) * PI) * 2.6 * u, metal: 0, col: hex("#efe6d5"), gloss: 0.2 };
    return { h: Math.sin(((r - 15) / 2) * PI) * 1 * u, metal: 1 };
  }, { m: [u, 0, 0, u, 0, 0], shadow: { r: 6 * u, a: 0.22, dy: 4 * u } });
}

export function archMobile(u, H = 844) {
  const R = sheet(390, H, u), foot = H - 74;
  shape(R, rect(0, 0, 390, H), { fill: sun(195, H * 0.45, 190), bevel: 1, depth: 0, lift: 0, gloss: 0.02 });
  const g = { x0: 40, x1: 350, spring: 204, apex: 112, foot, wall: [-20, -20, 430, foot + 20], lobes: 4 };
  archway(R, g);
  // spandrels and frieze
  shape(R, rect(-4, 20, 398, 9), { bevel: 3, lift: 2 }); gold(R, rect(-4, 33, 398, 3));
  for (let x = 6; x < 390; x += 14) shape(R, petal(x, 38, 180, 12, 3.6), { bevel: 2.5, lift: 1 });
  rosette(R, 55, 90, 33); rosette(R, 335, 90, 33);
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) leaf(R, 195 + s * 90, 92, s * (55 + i * 30), 30 - i * 3, 6, "#e3d3b6");
  for (const s of [-1, 1]) { bead(R, 195 + s * 90, 92, 5); bead(R, 195 + s * 66, 70, 2.6); }
  for (const x of [17, 373]) pillar(R, x, 188, foot, 28);
  kalash(R, 195, 113, 58);
  // plinth
  shape(R, rect(-4, foot - 6, 398, 16), { bevel: 5, lift: 4 }); gold(R, rect(-4, foot + 2, 398, 3));
  shape(R, rect(-4, foot + 10, 398, H - foot), { fill: marble("#e9dfcc"), bevel: 3, lift: 3 });
  for (let x = 14; x < 390; x += 30) rosette(R, x, foot + 30, 11, 8);
  return out(R);
}

export function archDesktop(u) {
  const R = sheet(1280, 900, u), foot = 826;
  shape(R, rect(0, 0, 1280, 900), { fill: sun(640, 420, 330), bevel: 1, depth: 0, lift: 0, gloss: 0.02 });
  archway(R, { x0: 396, x1: 884, spring: 246, apex: 100, foot, wall: [-20, -20, 1320, foot + 20], lobes: 5 });
  shape(R, rect(-4, 26, 1288, 10), { bevel: 3, lift: 2 }); gold(R, rect(-4, 41, 1288, 3));
  for (let x = 6; x < 1280; x += 15) shape(R, petal(x, 46, 180, 13, 3.8), { bevel: 2.5, lift: 1 });
  // side bays: a jharokha window with lattice under a small spire
  for (const cx of [170, 1110]) {
    shikhar(R, cx, 232, 126, 120);
    for (const s of [-1, 1]) shikhar(R, cx + s * 96, 232, 62, 58);
    shape(R, rect(cx - 142, 232, 284, 18), { bevel: 6, lift: 5 }); gold(R, rect(cx - 142, 240, 284, 3));
    jali(R, cx - 100, 280, 200, 420, 40);
    shape(R, rect(cx - 126, 260, 252, 460) + doorwayHole(cx - 96, cx + 96, 370, 296, 696, 4), { bevel: 4, lift: 6 });
    R.mould(doorway(cx - 96, cx + 96, 370, 296, 696, 4), [-7 * u, 1 * u], (s) => ({ h: Math.sin(clamp((-s / u + 1) / 8) * PI) * 2.6 * u, metal: 1 }), { m: [u, 0, 0, u, 0, 0] });
    shape(R, rect(cx - 142, 716, 284, 22), { bevel: 7, lift: 6 }); gold(R, rect(cx - 142, 725, 284, 3.5));
    for (let i = -4; i <= 4; i++) shape(R, petal(cx + i * 29, 740, 180, 30 - Math.abs(i), 9), { bevel: 5, lift: 2 });
  }
  for (const x of [340, 940]) rosette(R, x, 128, 52, 16);
  for (const x of [40, 310, 970, 1240]) pillar(R, x, 300, foot, 44);
  for (const x of [369, 911]) pillar(R, x, 226, foot, 42);
  kalash(R, 640, 101, 74);
  for (const s of [-1, 1]) { for (let i = 0; i < 4; i++) leaf(R, 640 + s * 130, 92, s * (50 + i * 27), 44 - i * 4, 8, "#e3d3b6"); bead(R, 640 + s * 130, 92, 6.5); bead(R, 640 + s * 92, 66, 3.4); }
  shape(R, rect(-4, foot - 8, 1288, 20), { bevel: 6, lift: 5 }); gold(R, rect(-4, foot + 2, 1288, 4));
  shape(R, rect(-4, foot + 12, 1288, 80), { fill: marble("#e9dfcc"), bevel: 3, lift: 3 });
  for (let x = 18; x < 1280; x += 38) rosette(R, x, foot + 40, 15, 8);
  return out(R);
}

/** both leaves of the door; the builder cuts them apart */
export function doors(u) {
  const R = sheet(390, 844, u);
  shape(R, rect(0, 0, 390, 844), { bevel: 1, depth: 0, lift: 0 });
  for (const x of [0, 195]) {
    const l = x + 17, w = 161, inner = x === 0 ? x + 195 - 8 : x + 8;
    shape(R, rect(x + 1, 1, 193, 842), { bevel: 7, lift: 3 });
    // upper lattice light under a cusped head
    jali(R, l, 92, w, 440, 32.2);
    shape(R, rect(l - 3, 89, w + 6, 446) + doorwayHole(l + 5, l + w - 5, 190, 104, 524, 3), { bevel: 4, lift: 5 });
    R.mould(doorway(l + 5, l + w - 5, 190, 104, 524, 3), [-6 * u, 1 * u], (s) => ({ h: Math.sin(clamp((-s / u + 1) / 7) * PI) * 2.4 * u, metal: 1 }), { m: [u, 0, 0, u, 0, 0] });
    frameBox(R, l, 92, w, 440, 6);
    for (const s of [-1, 1]) rosette(R, l + w / 2 + s * 60, 118, 14, 8);
    // top panel
    frameBox(R, l, 26, w, 44, 5);
    for (let i = 0; i < 9; i++) shape(R, petal(l + 8 + i * 18.1, 66, 0, 34 - (i % 2) * 10, 7), { bevel: 4, lift: 1.5 });
    gold(R, rect(l + 4, 62, w - 8, 2.5));
    // middle rail with beads
    shape(R, rect(x + 8, 546, 179, 32), { bevel: 7, lift: 4 });
    gold(R, rect(x + 8, 551, 179, 2.6)); gold(R, rect(x + 8, 571, 179, 2.6));
    for (let i = 0; i < 11; i++) bead(R, x + 20 + i * 15.5, 562, 3.6);
    // lower panel with lotus medallion
    frameBox(R, l, 596, w, 194, 7);
    shape(R, rect(l + 8, 604, w - 16, 178), { fill: marble("#ede3d0"), bevel: 8, lift: 2 });
    rosette(R, l + w / 2, 693, 62, 16);
    for (const [a, b, r] of [[l + 22, 620, 135], [l + w - 22, 620, 225], [l + 22, 766, 45], [l + w - 22, 766, -45]])
      for (const k of [-32, 0, 32]) shape(R, petal(a, b, r + k, 26 - Math.abs(k) / 5, 5), { bevel: 3, lift: 1.2 });
    for (let i = 0; i < 6; i++) bead(R, l + 10 + i * 28.2, 815, 5);
    // handle: boss and ring by the meeting edge
    const hx = x === 0 ? inner - 16 : inner + 16;
    rosette(R, hx, 562, 15, 10);
    gold(R, circle(hx, 584, 12) + circle(hx, 584, 8, 8, true), { bevel: 2.5, lift: 3 });
  }
  gold(R, rect(192.4, 0, 2.2, 844)); gold(R, rect(195.4, 0, 2.2, 844));
  return out(R);
}

export function toran(u) {
  const R = sheet(390, 70, u);
  const n = 13, w = 390 / n;
  for (let i = 0; i < n; i++) {
    const x = (i + 0.5) * w, deep = i % 2;
    for (const a of [-26, 26]) leaf(R, x, 9, 180 + a, 29, 6.2, "#66753a");
    leaf(R, x, 9, 180, deep ? 41 : 36, 8, "#77843f");
    for (const k of [0, 1]) marigold(R, x - w / 2, 16 + k * 11, 6 - k * 0.6, k ? C.saffron : "#e39a2a");
    marigold(R, x, 11, 7, C.saffron);
    gold(R, rect(x - w / 2 - 0.6, 30, 1.2, deep ? 14 : 8), { lift: 0 });
    bead(R, x - w / 2, deep ? 48 : 41, 3.6);
    shape(R, petal(x - w / 2, deep ? 51 : 44, 180, 9, 3.2), { fill: C.maroon, bevel: 2, gloss: 0.8 });
  }
  marigold(R, 390, 16, 6, "#e39a2a"); marigold(R, 390, 27, 5.4, C.saffron);
  gold(R, rect(-4, 1, 398, 7), { bevel: 3, lift: 2 });
  for (let x = 3; x < 390; x += 7.5) bead(R, x, 4.5, 1.6, { lift: 0 });
  return out(R, true);
}
function marigold(R, x, y, r, col) {
  for (const [k, n, o] of [[1, 12, 0], [0.7, 9, 18], [0.42, 6, 0]]) for (let i = 0; i < n; i++) shape(R, circle(x + Math.sin(((i * 360) / n + o) * PI / 180) * r * k * 0.72, y - Math.cos(((i * 360) / n + o) * PI / 180) * r * k * 0.72, r * 0.3), { fill: col, bevel: r * 0.3, lift: 0.7 });
  shape(R, circle(x, y, r * 0.3), { fill: col, bevel: r * 0.3, lift: 0.5 });
}

export function lampArt(u) { const R = sheet(132, 166, u); lamp(R, 66, 160, 150); return out(R, true); }

export function lotusPool(u) {
  const R = sheet(390, 120, u);
  const water = (x, y) => mix(hex("#d6e6df"), hex("#96bdb6"), clamp((y - 40) / 80 + Math.sin(x / 16 + Math.sin(y / 5) * 2) * 0.09 + (fbm(x / 30, y / 6, 3, 4) - 0.5) * 0.7));
  shape(R, `M-10 58C60 46 120 62 195 55C270 48 330 46 400 58L400 130L-10 130Z`, { fill: water, bevel: 5, lift: 0, gloss: 0.5 });
  for (const [x, y, w] of [[40, 70, 26], [120, 84, 20], [260, 74, 30], [350, 92, 22], [200, 104, 34], [70, 108, 30], [300, 112, 26]]) {
    shape(R, circle(x, y, w, w * 0.3), { fill: "#7f8f4c", bevel: 4, lift: 2.5 });
    for (let a = 0; a < 7; a++) gold(R, petal(x, y, a * 51 + 10, w * (a % 2 ? 0.34 : 0.6), 0.45), { bevel: 0.4, lift: 0 });
  }
  for (const [x, y, s] of [[36, 70, 34], [356, 72, 36], [105, 96, 26], [285, 98, 28], [195, 108, 40]]) lotus(R, x, y, s);
  for (const [x, y] of [[150, 80], [236, 88], [14, 100], [378, 108]]) { shape(R, petal(x, y, 0, 22, 6), { fill: "#e3a89d", bevel: 4, lift: 1.5 }); leaf(R, x, y, -6, 8, 3.5); }
  return out(R, true);
}

export function jaliTile(u) { const R = sheet(360, 360, u); jali(R, 0, 0, 360, 360, 30, { back: "#d9c8ac" }); return out(R); }

export function frame(u) {
  const R = sheet(280, 374, u);
  const inner = [34, 246, 130, 40, 342];
  shape(R, doorway(8, 272, 122, 6, 368, 4) + doorwayHole(...inner, 4), { bevel: 6, lift: 0 });
  for (const [a, k] of [[[14, 266, 122, 14, 362], 1], [[29, 251, 129, 35, 347], 0]]) gold(R, doorway(...a, 4) + doorwayHole(a[0] + 3.4, a[1] - 3.4, a[2] + 1, a[3] + 4.4, a[4] - 3.4, 4), { bevel: 1.6, lift: k ? 1.5 : 1 });
  for (let y = 138; y < 340; y += 17) for (const x of [22.5, 257.5]) bead(R, x, y, 3.4);
  for (let x = 52; x <= 230; x += 17.6) bead(R, x, 355, 3.4);
  rosette(R, 30, 36, 21, 10); rosette(R, 250, 36, 21, 10);
  rosette(R, 22, 355, 12, 8); rosette(R, 258, 355, 12, 8);
  lotus(R, 140, 36, 22, "#e0a24a");
  return out(R, true);
}

export function divider(u) {
  const R = sheet(190, 34, u);
  for (const s of [-1, 1]) {
    const x = (a) => 95 + s * a;
    gold(R, `M${x(30)} 18.6L${x(90)} 20L${x(30)} 21.4Z`, { lift: 0.6 });
    gold(R, `M${x(30)} 24L${x(68)} 24.6L${x(30)} 25.6Z`, { lift: 0.6 });
    bead(R, x(31), 20, 3); bead(R, x(91), 20, 2.2);
    shape(R, petal(x(22), 23, s * 62, 17, 4.4), { fill: C.leaf, bevel: 3 });
  }
  lotus(R, 95, 26, 19, "#c9772f");
  return out(R, true);
}

export function petalArt(u) {
  const R = sheet(32, 32, u);
  shape(R, petal(9, 27, 38, 28, 10), { fill: (x, y) => mix(hex("#d4787a"), hex("#f6cfc4"), clamp((x - y + 26) / 40)), bevel: 9, depth: 0.7, lift: 0 });
  return out(R, true);
}

/** a marble plaque with a cusped gold ring, the sign of the celebration on it */
function plaque(u, icon) {
  const R = sheet(132, 132, u);
  const flower = (r, n) => Array.from({ length: n }, (_, i) => circle(66 + Math.sin((i * 2 * PI) / n) * r, 66 - Math.cos((i * 2 * PI) / n) * r, r * 0.2)).join("") + circle(66, 66, r);
  shape(R, flower(53, 16), { bevel: 5, lift: 2.5 });
  gold(R, circle(66, 66, 52) + circle(66, 66, 48.6, 48.6, true), { bevel: 1.8 });
  shape(R, circle(66, 66, 48.6), { fill: sun(60, 52, 60, "#f3e9d6"), bevel: 7, lift: 0, depth: 0.6 });
  for (let i = 0; i < 32; i++) bead(R, 66 + Math.sin((i * PI) / 16) * 44, 66 - Math.cos((i * PI) / 16) * 44, 1.2, { lift: 0.4 });
  icon(R);
  return out(R, true);
}
const icons = {
  haldi(R) {
    for (const a of [-70, -38, 38, 70]) leaf(R, 66, 78, a, 36, 9);
    shape(R, `M40 70C46 50 58 50 66 46C74 50 86 50 92 70Z`, { fill: "#e3a018", bevel: 12, lift: 2 });
    gold(R, `M34 68L98 68C95 88 82 96 66 96C50 96 37 88 34 68Z`, { bevel: 12, lift: 3 });
    gold(R, circle(66, 69, 32, 4.5)); shape(R, rect(46, 78, 40, 5), { fill: C.maroon, bevel: 2, lift: 0.5 });
    for (const [x, y] of [[50, 42], [66, 34], [82, 42]]) bead(R, x, y, 3.2);
  },
  mehndi(R) {
    const h = "M53 100L51 84C46 78 36 68 33 60C32 55 38 53 42 58L50 68L49 36C49 30 57 30 57 36L59 60L60 28C60 22 68 22 68 28L69 60L71 32C71 26 79 26 79 32L79 62L82 44C83 39 91 40 90 46L87 76C86 86 82 88 81 100Z";
    shape(R, h, { fill: "#eec39a", bevel: 5, lift: 3 });
    for (let i = 0; i < 8; i++) shape(R, petal(68, 76, i * 45, 11, 3), { fill: "#8a3418", bevel: 1.4, lift: 0 });
    shape(R, circle(68, 76, 3.4), { fill: "#8a3418", bevel: 2, lift: 0 });
    for (const [x, y] of [[53, 37], [64, 29], [75, 33], [86, 46], [38, 59]]) shape(R, circle(x, y, 2.7), { fill: "#8a3418", bevel: 2, lift: 0 });
    gold(R, rect(52, 94, 30, 5), { bevel: 2 });
  },
  sangeet(R) {
    shape(R, "M40 40C52 66 80 66 92 40L90 40C78 61 54 61 42 40Z", { fill: C.maroon, bevel: 1.5 });
    for (const [x, y] of [[46, 78], [86, 78]]) {
      gold(R, circle(x, y, 21), { bevel: 6, lift: 3 }); gold(R, circle(x, y, 13) + circle(x, y, 10.5, 10.5, true), { bevel: 1.2 }); bead(R, x, y, 6.5);
      shape(R, `M${x} ${y - 6}Q${x === 46 ? 38 : 94} 50 ${x === 46 ? 41 : 91} 39L${x === 46 ? 43 : 89} 40Q${x === 46 ? 41 : 91} 52 ${x + 2} ${y - 6}Z`, { fill: C.maroon, bevel: 1, lift: 0.5 });
    }
    for (const [x, y] of [[60, 34], [75, 28]]) { gold(R, circle(x, y + 12, 4.5, 3.6)); gold(R, rect(x + 2.6, y - 4, 2, 16)); gold(R, petal(x + 4, y - 4, 135, 10, 2.4)); }
  },
  dhol(R) {
    gold(R, "M40 36L98 90L95 93L37 39Z"); gold(R, "M94 36L97 39L39 93L36 90Z"); bead(R, 39, 37, 4); bead(R, 95, 37, 4);
    shape(R, "M36 58C50 46 82 46 96 58L96 84C82 98 50 98 36 84Z", { fill: C.maroon, bevel: 16, lift: 3, gloss: 0.6 });
    for (let i = 0; i < 6; i++) { const x = 40 + i * 10.4; gold(R, `M${x} 58L${x + 5.2} 86L${x + 4} 86.5L${x - 1.2} 59Z`, { lift: 0.5 }); gold(R, `M${x + 10.4} 58L${x + 5.2} 86L${x + 6.4} 86.5L${x + 11.6} 59Z`, { lift: 0.5 }); }
    for (const x of [37, 95]) { gold(R, circle(x, 71, 6, 15), { bevel: 3, lift: 2 }); shape(R, circle(x, 71, 3.6, 11), { fill: "#f3e3c4", bevel: 2, lift: 0 }); }
  },
  mandap(R) {
    shape(R, rect(34, 92, 64, 6), { bevel: 2.5 }); gold(R, rect(30, 98, 72, 4));
    for (const x of [39, 87]) { shape(R, rect(x, 56, 6, 36), { bevel: 3 }); gold(R, rect(x - 1, 60, 8, 3)); gold(R, rect(x - 1, 84, 8, 3)); }
    for (const x of [52, 75]) shape(R, rect(x, 58, 4.5, 34), { fill: marble("#e4d7bf"), bevel: 2 });
    shape(R, "M32 56C36 44 52 46 66 28C80 46 96 44 100 56Z", { fill: C.saffron, bevel: 9, lift: 2.5, gloss: 0.5 });
    gold(R, rect(32, 54, 68, 4)); for (let x = 36; x < 100; x += 8.5) shape(R, petal(x, 58, 180, 8, 3), { fill: C.maroon, bevel: 2, lift: 0.6 });
    bead(R, 66, 25, 4.5); for (let a = 0; a < 3; a++) shape(R, petal(66, 90, (a - 1) * 30, 16 - Math.abs(a - 1) * 4, 4), { fill: "#ee8420", bevel: 3 });
  },
  varmala(R) {
    for (const [r, dx, a, b] of [[25, -10, "#e39a2a", "#fbf3e2"], [25, 10, "#c2495a", "#fbf3e2"]]) for (let i = 0; i < 22; i++) {
      const t = (i * 2 * PI) / 22, x = 66 + dx + Math.sin(t) * r, y = 63 - Math.cos(t) * r * 1.22;
      marigold(R, x, y, 5.2, i % 4 === 0 ? b : a);
    }
    for (const x of [56, 76]) { bead(R, x, 95, 3.6); for (const k of [-24, 0, 24]) shape(R, petal(x, 96, 180 + k, 10, 2.4), { fill: C.maroon, bevel: 1.6 }); }
  },
  diya(R) {
    for (const a of [-75, -45, 45, 75]) shape(R, petal(66, 92, a, 34, 9), { fill: "#e3a89d", bevel: 6 });
    gold(R, "M36 72L96 72C92 90 80 96 66 96C52 96 40 90 36 72Z", { bevel: 11, lift: 3 });
    gold(R, circle(66, 72, 31, 4)); for (let i = -2; i <= 2; i++) bead(R, 66 + i * 9, 82, 2);
    for (const [w, h, c, b] of [[16, 40, "#ee8420", 70], [10, 29, "#ffbd3d", 69], [5, 17, "#fff3c4", 67]]) shape(R, `M66 ${b}C${66 - w} ${b - 3} ${66 - w} ${b - 16} 66 ${b - h}C${66 + w} ${b - 16} ${66 + w} ${b - 3} 66 ${b}Z`, { fill: c, bevel: 1.5, depth: 0.3, lift: 0 });
  },
  kalash(R) { kalash(R, 66, 101, 74); },
};
export const EVENTS = Object.keys(icons);
export const event = (k, u) => plaque(u, icons[k]);
