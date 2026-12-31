// The pictures of the Agni design: a brass havan kund, its fire, seven sparks, a mango leaf toran and brass thalis.
// All shapes and light are calculated here.
import { hex, mix, fbm, clamp, sharp } from "../aaras/relief.mjs";
import { PI, sheet, out, rect, circle, petal, shape, gold, bead } from "../aaras/marble.mjs";

const flat = { bevel: 1, depth: 0, lift: 0, gloss: 0 };
const paint = (R, d, fill, o = {}) => shape(R, d, { fill, bevel: 2, depth: 0.5, lift: 1.4, gloss: 0, ...o });
const at = (x, y, r, deg) => [x + Math.sin((deg * PI) / 180) * r, y - Math.cos((deg * PI) / 180) * r];
const poly = (...p) => `M${p.map((q) => q.join(" ")).join("L")}Z`;

const BRASS = (a, b) => mix(mix(hex("#b9852e"), hex("#f6d77e"), clamp(1 - Math.abs(a - 115) / 70)), hex("#6e4712"), clamp((a - 200) / 130 + fbm(a / 30, b / 8, 2, 11) * 0.3 - 0.15));
const brass = (R, d, o = {}) => shape(R, d, { fill: BRASS, bevel: 4, depth: 1, lift: 3, gloss: 0.65, ...o });
const SINDOOR = "#a81d17", HALDI = "#f0b21e";

function leaf(R, x, y, a, l, w, col = "#3f6b24") {
  paint(R, petal(x, y, a, l, w), col, { bevel: w * 0.7, depth: 0.6 });
  const [ex, ey] = at(x, y, l * 0.86, a), [ox, oy] = at(0, 0, Math.min(1, w * 0.13), a + 90);
  paint(R, poly([x + ox, y + oy], [ex, ey], [x - ox, y - oy]), "#86a843", flat);
}
function flower(R, x, y, r, col = "#e8780c", tip = "#ffbf2e") {
  for (let i = 0; i < 12; i++) paint(R, petal(x, y, i * 30, r, r * 0.3), col, { bevel: r * 0.2 });
  for (let i = 0; i < 9; i++) paint(R, petal(x, y, i * 40 + 20, r * 0.66, r * 0.24), tip, { bevel: r * 0.18 });
  bead(R, x, y, r * 0.2);
}

/** the stepped brass havan kund with wood laid for the fire: 320 by 210, the mouth at y 70 */
export function kund(u) {
  const R = sheet(320, 210, u);
  // foot plate
  brass(R, poly([62, 176], [258, 176], [274, 196], [46, 196]), { bevel: 5 });
  // three steps, the narrowest below
  const step = (top, bot, wt, wb) => {
    brass(R, poly([160 - wt, top], [160 + wt, top], [160 + wb, bot], [160 - wb, bot]), { bevel: 6 });
    gold(R, rect(160 - wt - 3, top - 3, wt * 2 + 6, 6), { bevel: 2.5, lift: 2 });
  };
  step(150, 176, 90, 84);
  step(124, 150, 112, 104);
  step(94, 124, 136, 124);
  // the diamonds of the upper step, the sacred thread on the middle one
  for (let i = -5; i <= 5; i++) {
    const x = 160 + i * 22;
    paint(R, poly([x, 100], [x + 8, 110], [x, 120], [x - 8, 110]), SINDOOR, { bevel: 4 });
    bead(R, x, 110, 2.6);
  }
  paint(R, rect(52, 134, 216, 4), SINDOOR);
  paint(R, rect(52, 139, 216, 3), HALDI);
  for (let i = -6; i <= 6; i++) bead(R, 160 + i * 14, 163, 2.4);
  // the mouth: a rim in perspective with a sooty inside
  brass(R, poly([60, 46], [260, 46], [300, 94], [20, 94]), { bevel: 6 });
  paint(R, poly([74, 53], [246, 53], [277, 87], [43, 87]), (a, b) => mix(hex("#1a0a05"), hex("#4a2410"), clamp((b - 56) / 34)), { bevel: 3, lift: 0 });
  // wood sticks laid across, their cut ends lighter
  const stick = (x1, y1, x2, y2, t) => {
    const a = Math.atan2(y2 - y1, x2 - x1), ox = -Math.sin(a) * t, oy = Math.cos(a) * t;
    paint(R, poly([x1 + ox, y1 + oy], [x2 + ox, y2 + oy], [x2 - ox, y2 - oy], [x1 - ox, y1 - oy]), (p, q) => mix(hex("#8a5426"), hex("#4c2a10"), clamp(fbm(p / 3, q / 14, 2, 31) * 1.5 - 0.3)), { bevel: t, depth: 1, lift: 2.5 });
    paint(R, circle(x1, y1, t, t * 0.85), "#cf9a5a", { bevel: t * 0.6 });
  };
  stick(96, 80, 196, 48, 6); stick(224, 80, 124, 48, 6); stick(84, 70, 232, 66, 5.5); stick(130, 84, 176, 40, 5); stick(190, 84, 146, 40, 5);
  // gold studs at the rim corners, flowers and leaves offered at the foot
  for (const [x, y] of [[60, 46], [260, 46], [20, 94], [300, 94]]) bead(R, x, y, 6);
  for (const s of [-1, 1]) {
    leaf(R, 160 + s * 112, 193, s * 74, 44, 11); leaf(R, 160 + s * 106, 196, s * 106, 40, 10, "#2f561c");
    flower(R, 160 + s * 116, 190, 15); flower(R, 160 + s * 92, 198, 10, SINDOOR, "#d8452f");
  }
  return out(R, true);
}

/** tongues of fire drawn as soft coloured shapes: w by h, the foot at the bottom middle */
function fire(u, w, h, tongues, halo = true) {
  const tongue = (x, foot, hw, top, lean) => `M${x} ${foot}C${x - hw * 1.25} ${foot} ${x - hw * 1.15} ${foot - (foot - top) * 0.38} ${x - hw * 0.45} ${foot - (foot - top) * 0.55}C${x - hw * 0.05} ${foot - (foot - top) * 0.68} ${x + lean * 0.4} ${foot - (foot - top) * 0.8} ${x + lean} ${top}C${x + lean * 0.5 + hw * 0.35} ${foot - (foot - top) * 0.72} ${x + hw * 1.2} ${foot - (foot - top) * 0.45} ${x + hw * 1.1} ${foot - (foot - top) * 0.24}C${x + hw * 1.05} ${foot - (foot - top) * 0.04} ${x + hw * 0.6} ${foot} ${x} ${foot}Z`;
  const W = Math.round(w * u), H = Math.round(h * u);
  const body = tongues.map(([x, hw, top, lean, fill, blur = 0.8, op = 1, lift = 0]) => `<path d="${tongue(x * w, h * 0.97 - lift * h, hw * w, top * h, lean * w)}" fill="${fill}" opacity="${op}" style="filter:blur(${blur}px)"/>`).join("");
  const glow = halo ? `<radialGradient id="g"><stop offset="0" stop-color="#ffb23a" stop-opacity=".55"/><stop offset=".55" stop-color="#e2541a" stop-opacity=".2"/><stop offset="1" stop-color="#c0301f" stop-opacity="0"/></radialGradient><ellipse cx="${w / 2}" cy="${h * 0.66}" rx="${w * 0.5}" ry="${h * 0.34}" fill="url(#g)"/>` : "";
  return sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${w} ${h}">${glow}<linearGradient id="o" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c8251a"/><stop offset=".55" stop-color="#ee5f12"/><stop offset="1" stop-color="#ff8c1a"/></linearGradient><linearGradient id="m" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f4731a"/><stop offset="1" stop-color="#ffbe2b"/></linearGradient>${body}</svg>`));
}
export const flame = (u) => fire(u, 180, 220, [
  [0.5, 0.25, 0.04, 0.06, "url(#o)", 1.6, 0.96], [0.34, 0.13, 0.3, -0.1, "url(#o)", 1.2, 0.94], [0.67, 0.13, 0.24, 0.1, "url(#o)", 1.2, 0.94],
  [0.5, 0.17, 0.26, -0.05, "url(#m)", 1.6], [0.39, 0.08, 0.5, -0.04, "url(#m)", 1.2], [0.62, 0.08, 0.46, 0.05, "url(#m)", 1.2],
  [0.5, 0.1, 0.48, 0.03, "#ffe06a", 2], [0.5, 0.055, 0.68, -0.01, "#fff6d2", 2.4],
]);
export const wick = (u) => fire(u, 48, 64, [[0.5, 0.3, 0.06, 0.06, "url(#o)", 0.5], [0.5, 0.2, 0.3, -0.04, "url(#m)", 0.6], [0.5, 0.11, 0.55, 0.01, "#fff0b8", 0.7]], false);

/** one spark that rises from the fire */
export function spark(u) {
  const n = Math.round(48 * u);
  return sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${n}" height="${n}" viewBox="0 0 48 48"><radialGradient id="g"><stop offset="0" stop-color="#fff8df"/><stop offset=".18" stop-color="#ffd86a"/><stop offset=".42" stop-color="#ff8c1f" stop-opacity=".45"/><stop offset="1" stop-color="#e2541a" stop-opacity="0"/></radialGradient><circle cx="24" cy="24" r="23" fill="url(#g)"/><path d="M24 8Q25.4 22.6 34 24Q25.4 25.4 24 40Q22.6 25.4 14 24Q22.6 22.6 24 8Z" fill="#fff4cc"/></svg>`));
}

/** thin smoke rising, repeats downwards every 600 */
export function smoke(u) {
  const W = Math.round(390 * u), H = Math.round(600 * u);
  const wisp = (x, a, sw, op, b) => [-600, 0, 600].map((dy) => `<path d="M${x} ${dy}C${x + a} ${dy + 100} ${x + a} ${dy + 200} ${x} ${dy + 300}C${x - a} ${dy + 400} ${x - a} ${dy + 500} ${x} ${dy + 600}" fill="none" stroke="#e9cdb2" stroke-width="${sw}" stroke-opacity="${op}" style="filter:blur(${b}px)"/>`).join("");
  return sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 390 600">${wisp(78, 40, 30, 0.06, 13)}${wisp(96, -38, 8, 0.1, 5)}${wisp(196, 90, 60, 0.04, 24)}${wisp(308, -40, 28, 0.06, 13)}${wisp(346, 34, 7, 0.1, 4)}</svg>`));
}

/** ivory handmade paper, repeats both ways */
export function paper(u) {
  const R = sheet(240, 240, u), T = (PI * 2) / 240;
  const n = (a, b, f, seed) => (fbm(Math.cos(a * T) * f, Math.sin(a * T) * f + Math.cos(b * T) * f, 3, seed) + fbm(Math.sin(b * T) * f, Math.cos(a * T) * f, 3, seed + 1)) / 2;
  paint(R, rect(-2, -2, 244, 244), (a, b) => mix(mix(hex("#fbf3e2"), hex("#f2e3c6"), clamp((n(a, b, 3, 41) - 0.46) * 1.7)), hex("#fffaee"), clamp((n(a, b, 22, 43) - 0.56) * 2.2)), flat);
  return out(R);
}

/** the toran: mango leaves on a red and yellow sacred thread with small brass bells, repeats every 390 */
export function toran(u) {
  const R = sheet(390, 58, u);
  for (let i = -1; i <= 10; i++) {
    const x = i * 39 + 19.5;
    leaf(R, x, 9, 180, 33, 8); leaf(R, x - 8, 9, 208, 23, 5.4, "#567f2c"); leaf(R, x + 8, 9, 152, 23, 5.4, "#567f2c");
  }
  paint(R, rect(-4, 5, 398, 4), SINDOOR);
  for (let x = -2; x < 392; x += 9.75) paint(R, poly([x, 5], [x + 3, 5], [x + 6, 9], [x + 3, 9]), HALDI, flat);
  for (let i = 0; i <= 10; i++) {
    const x = i * 39;
    paint(R, rect(x - 0.7, 8, 1.4, 24), HALDI, flat);
    brass(R, `M${x - 7} 45C${x - 6} 40 ${x - 6} 31 ${x} 31C${x + 6} 31 ${x + 6} 40 ${x + 7} 45Z`, { bevel: 4, lift: 2 });
    gold(R, rect(x - 8, 44, 16, 2.6), { lift: 1 });
    bead(R, x, 50, 2.4);
    flower(R, x, 10, 7);
  }
  return out(R, true);
}

/** the stepped band of the kund, at the edges of the dark grounds; repeats every 390 */
export function edge(u) {
  const R = sheet(390, 24, u);
  paint(R, rect(-4, 3, 398, 18), "#8f1a14", flat);
  gold(R, rect(-4, 1, 398, 3.5), { lift: 1 }); gold(R, rect(-4, 19.5, 398, 3.5), { lift: 1 });
  for (let i = -1; i <= 13; i++) {
    const x = i * 30 + 15;
    gold(R, poly([x - 13, 17], [x - 13, 14], [x - 8, 14], [x - 8, 10.5], [x - 3, 10.5], [x - 3, 7], [x + 3, 7], [x + 3, 10.5], [x + 8, 10.5], [x + 8, 14], [x + 13, 14], [x + 13, 17]), { bevel: 1.2, lift: 0.8 });
    bead(R, x + 15, 8.6, 1.8);
  }
  return out(R, true);
}

export function divider(u) {
  const R = sheet(190, 40, u);
  for (const s of [-1, 1]) {
    gold(R, poly([95 + s * 24, 26], [95 + s * 90, 27], [95 + s * 24, 29]));
    for (const [a, r] of [[30, 3], [42, 2.2]]) bead(R, 95 + s * a, 27.5, r);
  }
  brass(R, poly([80, 26], [110, 26], [104, 37], [86, 37]), { bevel: 3, lift: 2 });
  gold(R, rect(78, 24, 34, 4), { lift: 1 });
  for (const [w, h, c] of [[9, 22, "#e2541a"], [5.6, 15, "#ffb62c"], [2.6, 8, "#fff0bd"]]) paint(R, `M95 24C${95 - w} 23 ${95 - w} 15 95 ${24 - h}C${95 + w} 15 ${95 + w} 23 95 24Z`, c, { bevel: 1.5 });
  return out(R, true);
}

/** an eight sided brass plate of red enamel with the sign of the celebration */
const oct = (c, r) => poly(...Array.from({ length: 8 }, (_, i) => at(c, c, r, i * 45 + 22.5).map((v) => +v.toFixed(2))));
function plate(u, icon) {
  const R = sheet(132, 132, u);
  gold(R, oct(66, 66), { bevel: 6, lift: 3 });
  paint(R, oct(66, 58), (a, b) => mix(hex("#a3201a"), hex("#560c0a"), clamp(Math.hypot(a - 52, b - 46) / 84)), { bevel: 3 });
  for (let i = 0; i < 8; i++) bead(R, ...at(66, 66, 61.5, i * 45 + 22.5), 2.6);
  icon(R);
  return out(R, true);
}
const CREAM = "#fff3d4";
const small = (R, x, y, s) => { for (const [w, h, c] of [[10, 30, "#ee7a1a"], [6.4, 21, "#ffbd3d"], [3, 12, "#fff3c4"]]) paint(R, `M${x} ${y}C${x - w * s} ${y - 2} ${x - w * s} ${y - 12 * s} ${x} ${y - h * s}C${x + w * s} ${y - 12 * s} ${x + w * s} ${y - 2} ${x} ${y}Z`, c, { bevel: 1.5 }); };
const icons = {
  haldi(R) {
    gold(R, "M32 68H100C98 90 84 100 66 100C48 100 34 90 32 68Z", { bevel: 14, lift: 3 }); gold(R, rect(50, 101, 32, 5));
    gold(R, circle(66, 68, 36, 9), { bevel: 3 });
    paint(R, "M37 68C42 56 56 58 62 46C68 38 74 50 80 48C86 58 92 60 95 68C84 76 48 76 37 68Z", "#ffc41f", { bevel: 12, depth: 0.9 });
  },
  mehndi(R) {
    paint(R, "M53 110L52 93C47 87 39 79 36 72C35 68 41 66 45 70L52 78L51 49C51 43 58 43 58 49L60 71L61 41C61 36 68 36 68 41L69 70L71 45C71 40 78 40 78 45L78 72L81 56C82 51 89 52 88 58L85 86C84 94 80 97 79 110Z", "#f2c69a", { bevel: 6, depth: 0.8, lift: 3 });
    for (let i = 0; i < 8; i++) paint(R, petal(66, 85, i * 45, 10, 2.8), "#7a2e14");
    for (const [x, y] of [[54.5, 49], [64.5, 43], [74.5, 46], [84.5, 57], [41, 71]]) paint(R, circle(x, y, 3), "#7a2e14");
  },
  sangeet(R) {
    for (const s of [-1, 1]) {
      gold(R, poly([66 - s * 30, 96], [66 + s * 22, 42], [66 + s * 28, 47], [66 - s * 24, 101]), { bevel: 3, lift: s + 3 });
      for (const t of [0.3, 0.55, 0.8]) paint(R, circle(66 - s * 27 + s * 52 * t, 98 - 54 * t, 4), t === 0.55 ? HALDI : "#2f6a43", { bevel: 4 });
      flower(R, 66 + s * 27, 41, 10);
    }
  },
  dhol(R) {
    paint(R, "M36 56C50 45 82 45 96 56L96 84C82 97 50 97 36 84Z", "#d07a1c", { bevel: 15, depth: 0.9, lift: 3 });
    for (let i = 0; i < 6; i++) { const x = 40 + i * 10; gold(R, poly([x, 56], [x + 5, 88], [x + 3.4, 88.5], [x - 1.6, 57])); gold(R, poly([x + 10, 56], [x + 5, 88], [x + 6.6, 88.5], [x + 11.6, 57])); }
    for (const x of [37, 95]) { gold(R, circle(x, 70, 7, 16), { bevel: 3, lift: 2 }); paint(R, circle(x, 70, 4, 12), CREAM); }
    gold(R, "M40 34L68 49L66 52L38 37Z"); gold(R, "M92 34L64 49L66 52L94 37Z"); bead(R, 39, 35, 4); bead(R, 93, 35, 4);
  },
  mandap(R) {
    gold(R, rect(34, 95, 64, 5)); gold(R, rect(30, 101, 72, 4));
    for (const x of [39, 87]) gold(R, rect(x, 52, 6, 43), { bevel: 3 });
    paint(R, "M32 52C38 40 52 42 66 26C80 42 94 40 100 52Z", "#e8920c", { bevel: 10, lift: 2.5 });
    gold(R, poly([48, 82], [84, 82], [78, 94], [54, 94]), { bevel: 3 }); small(R, 66, 81, 0.9); bead(R, 66, 24, 4);
  },
  varmala(R) {
    for (let i = 0; i < 18; i++) { const t = i * 20, [x, y] = at(66, 62, 1, t); flower(R, 66 + (x - 66) * 29, 62 + (y - 62) * 33, 9.5, i % 2 ? "#e8780c" : "#d63a55", i % 2 ? "#ffc23a" : "#ef7d90"); }
    for (const k of [-24, 0, 24]) gold(R, petal(66, 96, 180 + k, 18, 4), { bevel: 2 });
  },
  diya(R) {
    paint(R, "M34 76L98 76C94 94 82 102 66 102C50 102 38 94 34 76Z", "#c25a24", { bevel: 12, depth: 0.9, lift: 3 }); gold(R, circle(66, 76, 32, 5));
    for (let i = -2; i <= 2; i++) bead(R, 66 + i * 10, 88, 2.4);
    small(R, 66, 74, 1.45);
  },
  kalash(R) {
    for (const a of [-58, -28, 28, 58]) leaf(R, 66, 62, a, 34, 8, "#6fa83a");
    paint(R, "M54 54C54 30 78 30 78 54Z", "#8a4a22", { bevel: 9, depth: 0.8 }); gold(R, rect(50, 56, 32, 6));
    gold(R, "M56 64C34 74 41 102 66 102C91 102 98 74 76 64Z", { bevel: 16, lift: 3 }); gold(R, rect(52, 102, 28, 5));
    for (const x of [54, 66, 78]) paint(R, circle(x, 82, 3.6), SINDOOR, { bevel: 3 });
  },
};
export const EVENTS = Object.keys(icons);
export const event = (k, u) => plate(u, icons[k]);
