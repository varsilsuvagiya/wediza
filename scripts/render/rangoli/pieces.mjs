// The pictures of the Rangoli design: coloured powder poured on a warm stone floor. Every shape, grain and shadow is calculated here.
import { hex, mix, fbm, hash, clamp, parse, flatten, vnoise } from "../aaras/relief.mjs";
import { PI, sheet, out, rect, circle, petal, shape } from "../aaras/marble.mjs";

export const C = { pink: "#e0246b", red: "#c81e3a", orange: "#f47a12", yellow: "#ffc61a", green: "#3f9a3a", teal: "#0f8f8a", blue: "#2456b8", violet: "#7a3aa8", white: "#fff8ea", cream: "#fff1d2" };
const at = (x, y, r, deg) => [x + Math.sin((deg * PI) / 180) * r, y - Math.cos((deg * PI) / 180) * r];
const flat = { bevel: 1, depth: 0, lift: 0, gloss: 0 };

/** the outline, walked in small steps and shaken: the soft ragged edge of poured powder */
function ragged(d, amp = 0.9, seed = 1) {
  let path = "";
  for (const sub of flatten(parse(d), undefined, 16)) {
    const pts = [];
    for (let i = 0; i < sub.length; i++) {
      const [ax, ay] = sub[i], [bx, by] = sub[(i + 1) % sub.length], len = Math.hypot(bx - ax, by - ay), n = Math.max(1, Math.ceil(len / 1.2));
      for (let k = 0; k < n; k++) {
        const x = ax + ((bx - ax) * k) / n, y = ay + ((by - ay) * k) / n;
        pts.push([x + (vnoise(x / 1.7, y / 1.7, seed) - 0.5) * 2 * amp, y + (vnoise(x / 1.7, y / 1.7, seed + 9) - 0.5) * 2 * amp]);
      }
    }
    path += `M${pts.map(([x, y]) => `${x.toFixed(2)} ${y.toFixed(2)}`).join("L")}Z`;
  }
  return path;
}

/** grain of dry colour: every output pixel a little lighter or darker, with a few pale and dark specks */
const grain = (colour, seed) => {
  const c = hex(colour);
  return (a, b, _d, X, Y) => {
    const h = hash(X, Y, seed), soft = (fbm(a / 9, b / 9, 3, seed) - 0.5) * 0.22;
    const k = (hash(X, Y, seed + 3) - 0.5) * 0.2 + soft;
    let f = c.map((v) => clamp(v * (1 + k)));
    if (h > 0.955) f = mix(f, [1, 0.98, 0.9], 0.45);
    else if (h < 0.035) f = f.map((v) => v * 0.68);
    return f;
  };
};

/** one heap of powder: a shape with a ragged edge, a low rounded top and a soft shadow on the stone */
function pour(R, d, colour, o = {}) {
  const seed = o.seed ?? 5;
  shape(R, ragged(d, o.amp ?? 0.8, seed), { fill: grain(colour, seed), bevel: o.bevel ?? 4, depth: o.depth ?? 0.75, profile: "soft", lift: o.lift ?? 1.3, dark: 0.3, gloss: 0 });
}
/** loose grains around a place */
function dust(R, x, y, r, colour, n, seed) {
  for (let i = 0; i < n; i++) {
    const [px, py] = at(x, y, Math.sqrt(hash(i, 1, seed)) * r, hash(i, 2, seed) * 360);
    shape(R, circle(px, py, 0.4 + hash(i, 3, seed) * 0.9), { ...flat, fill: colour, alpha: 0.75 });
  }
}
const dot = (R, x, y, r, colour, seed = 3) => pour(R, circle(x, y, r), colour, { bevel: r, amp: Math.min(0.6, r * 0.2), seed });
const ringPath = (cx, cy, r0, r1) => circle(cx, cy, r1) + circle(cx, cy, r0, r0, true);
/** a pointed petal that begins at radius r on the angle a and reaches outwards */
const ray = (c, r, a, l, w) => {
  const [x, y] = at(c, c, r, a);
  return petal(x, y, a, l, w);
};

// ───────── floor ─────────

/** warm sandstone slabs, repeats both ways */
export function floor(u) {
  const R = sheet(390, 390, u), T = (PI * 2) / 390;
  const n = (a, b, f, seed) => (fbm(Math.cos(a * T) * f, Math.sin(a * T) * f + Math.cos(b * T) * f, 3, seed) + fbm(Math.sin(b * T) * f, Math.cos(a * T) * f, 3, seed + 1)) / 2;
  shape(R, rect(-3, -3, 396, 396), {
    ...flat,
    fill: (a, b, _d, X, Y) => {
      const tile = (Math.floor(((a + 390) % 390) / 195) + Math.floor(((b + 390) % 390) / 195) * 2) * 0.012;
      let f = mix(hex("#ead7b4"), hex("#dcc197"), clamp((n(a, b, 3, 41) - 0.42) * 2));
      f = mix(f, hex("#f4e6c8"), clamp((n(a, b, 11, 47) - 0.55) * 2.2));
      const g = (hash(X, Y, 5) - 0.5) * 0.06 + tile - 0.018;
      return f.map((v) => clamp(v + g));
    },
  });
  // the joints between slabs
  for (const v of [0, 195, 390]) {
    shape(R, rect(-3, v - 1.2, 396, 2.4), { ...flat, fill: "#c2a478", alpha: 0.28 });
    shape(R, rect(v - 1.2, -3, 2.4, 396), { ...flat, fill: "#c2a478", alpha: 0.28 });
  }
  return out(R);
}

/** a dark slate floor for the evening parts, repeats both ways */
export function night(u) {
  const R = sheet(240, 240, u), T = (PI * 2) / 240;
  const n = (a, b, f, seed) => (fbm(Math.cos(a * T) * f, Math.sin(a * T) * f + Math.cos(b * T) * f, 3, seed) + fbm(Math.sin(b * T) * f, Math.cos(a * T) * f, 3, seed + 1)) / 2;
  shape(R, rect(-3, -3, 246, 246), {
    ...flat,
    fill: (a, b, _d, X, Y) => {
      const f = mix(hex("#27213f"), hex("#171430"), clamp((n(a, b, 3, 61) - 0.4) * 2.2));
      const h = hash(X, Y, 8), g = (hash(X, Y, 9) - 0.5) * 0.045;
      return (h > 0.997 ? mix(f, hex("#c9a3d0"), 0.6) : f).map((v) => clamp(v + g));
    },
  });
  return out(R);
}

// ───────── the great rangoli: five layers on one 390 board ─────────

const c = 195;
/** the clear pale disk the names stand on */
export function ring0(u) {
  const R = sheet(390, 390, u);
  pour(R, circle(c, c, 126), C.cream, { bevel: 7, amp: 1.2, seed: 11 });
  pour(R, ringPath(c, c, 122, 128), C.pink, { bevel: 2.6, seed: 12 });
  for (let i = 0; i < 60; i++) dot(R, ...at(c, c, 117, i * 6), 1.7, i % 2 ? C.orange : C.teal, i);
  return out(R, true);
}
export function ring1(u) {
  const R = sheet(390, 390, u);
  pour(R, ringPath(c, c, 129, 133), C.white, { bevel: 2, seed: 21 });
  for (let i = 0; i < 24; i++) {
    pour(R, ray(c, 132, i * 15, 17, 10), C.pink, { seed: 22 + i });
    pour(R, ray(c, 134, i * 15, 11, 4.8), C.yellow, { bevel: 2.5, seed: 50 + i });
    pour(R, ray(c, 133, i * 15 + 7.5, 10, 3.8), C.violet, { bevel: 2.5, seed: 80 + i });
  }
  return out(R, true);
}
export function ring2(u) {
  const R = sheet(390, 390, u);
  pour(R, ringPath(c, c, 149, 158), C.teal, { bevel: 4, seed: 31 });
  for (let i = 0; i < 36; i++) pour(R, circle(...at(c, c, 158, i * 10), 4.6), C.teal, { bevel: 4, seed: 32 + i });
  for (let i = 0; i < 36; i++) { dot(R, ...at(c, c, 158, i * 10), 2.2, C.white, i); dot(R, ...at(c, c, 152, i * 10 + 5), 2.1, C.yellow, i + 40); }
  return out(R, true);
}
export function ring3(u) {
  const R = sheet(390, 390, u);
  for (let i = 0; i < 16; i++) {
    const a = i * 22.5, col = i % 2 ? C.yellow : C.orange;
    pour(R, ray(c, 156, a, 34, 22), col, { bevel: 7, amp: 1, seed: 40 + i });
    pour(R, ray(c, 163, a, 20, 11), i % 2 ? C.red : C.pink, { bevel: 4, seed: 60 + i });
    dot(R, ...at(c, c, 188, a), 2.2, C.white, i);
  }
  return out(R, true);
}
export function ring4(u) {
  const R = sheet(390, 390, u);
  for (let i = 0; i < 16; i++) {
    const a = i * 22.5 + 11.25;
    pour(R, ray(c, 160, a, 28, 9), C.blue, { bevel: 4, seed: 70 + i });
    for (const d of [-4.6, 4.6]) pour(R, ray(c, 172, a + d, 14, 3.4), C.green, { bevel: 2.2, seed: 90 + i });
    dot(R, ...at(c, c, 192, a), 2.8, C.pink, i + 3);
  }
  for (let i = 0; i < 16; i++) dust(R, ...at(c, c, 184, i * 22.5 + 5), 9, [C.pink, C.orange, C.teal, C.violet][i % 4], 10, i + 1);
  return out(R, true);
}

// ───────── edges ─────────

/** a quarter rangoli for the top left corner, 130 square */
export function corner(u) {
  const R = sheet(130, 130, u);
  const q = (r) => `M0 0L${r} 0C${r} ${r * 0.55} ${r * 0.55} ${r} 0 ${r}Z`;
  for (let i = 0; i < 6; i++) pour(R, petal(20, 20, 92 + i * 17.2, i % 2 ? 80 : 95, 10), [C.orange, C.pink, C.yellow, C.violet, C.orange, C.pink][i], { bevel: 6, seed: 101 + i });
  pour(R, q(62), C.teal, { seed: 110 });
  pour(R, q(52), C.cream, { seed: 111 });
  pour(R, q(42), C.pink, { seed: 112 });
  pour(R, q(24), C.yellow, { seed: 113 });
  for (let i = 0; i < 6; i++) dot(R, ...at(0, 0, 57, 93 + i * 16.8), 2.3, C.pink, i);
  for (let i = 0; i < 4; i++) dot(R, ...at(0, 0, 33, 100 + i * 23), 2.4, C.white, i + 9);
  for (let i = 0; i < 7; i++) dot(R, ...at(20, 20, i % 2 ? 90 : 104, 92 + i * 14.6), 2.6, i % 2 ? C.green : C.blue, i + 20);
  return out(R, true);
}

/** a poured band for the edges of a section, repeats every 390 across */
export function border(u) {
  const R = sheet(390, 34, u);
  for (let i = -1; i <= 10; i++) {
    const x = i * 39 + 19.5;
    for (const s of [-1, 1]) pour(R, petal(x, 17, s * 90, 17, 5), C.green, { bevel: 3, seed: 130 + ((i + 10) % 10) });
    for (const a of [0, 180]) pour(R, petal(x, 17, a, 14, 6), C.pink, { bevel: 3.5, seed: 140 + ((i + 10) % 10) });
    dot(R, x, 17, 5, C.yellow, 7);
    for (const y of [8, 26]) dot(R, x + 19.5, y, 2.4, C.orange, 9);
    dot(R, x + 19.5, 17, 3.4, C.teal, 11);
  }
  return out(R, true);
}

/** a small round flower of powder, 64 square */
function flower(R, x, y, s, colours, seed) {
  for (let i = 0; i < 8; i++) pour(R, ray2(x, y, i * 45, s * 0.98, s * 0.3), colours[0], { bevel: s * 0.18, amp: 0.6, seed: seed + i });
  for (let i = 0; i < 8; i++) pour(R, ray2(x, y, i * 45 + 22.5, s * 0.7, s * 0.2), colours[1], { bevel: s * 0.12, amp: 0.5, seed: seed + 9 + i });
  dot(R, x, y, s * 0.3, colours[2], seed);
  dot(R, x, y, s * 0.12, C.white, seed + 1);
}
const ray2 = (x, y, a, l, w) => petal(x, y, a, l, w);
export function bloom(u) {
  const R = sheet(64, 64, u);
  flower(R, 32, 32, 30, [C.pink, C.teal, C.yellow], 150);
  return out(R, true);
}
export function divider(u) {
  const R = sheet(190, 36, u);
  flower(R, 95, 18, 17, [C.orange, C.pink, C.yellow], 160);
  for (const s of [-1, 1]) {
    for (const [x, r, col] of [[24, 3.6, C.teal], [36, 3, C.violet], [47, 2.5, C.pink], [57, 2, C.orange], [66, 1.6, C.teal], [74, 1.2, C.violet]]) dot(R, 95 + s * x, 18, r, col, x);
  }
  return out(R, true);
}

// ───────── the plate of powders (the button) ─────────

export function thali(u) {
  const R = sheet(320, 200, u);
  const brass = (a, b) => mix(mix(hex("#c99a3c"), hex("#f3d67c"), clamp(1 - Math.abs(a - 110) / 90)), hex("#84591c"), clamp((b - 108) / 80 + (a - 210) / 150));
  shape(R, circle(160, 118, 150, 74), { fill: brass, bevel: 10, lift: 7, gloss: 0.55, dark: 0.45 });
  shape(R, circle(160, 115, 136, 64), { fill: (a, b) => mix(hex("#a87722"), hex("#d9b055"), clamp((b - 70) / 100)), bevel: 6, depth: 0.5, lift: 0, gloss: 0.3 });
  for (let i = 0; i < 46; i++) shape(R, circle(160 + Math.cos((i / 46) * 2 * PI) * 143, 116.5 + Math.sin((i / 46) * 2 * PI) * 69, 2), { fill: "#ffe9a6", bevel: 2, lift: 0.5 });
  const heap = (x, y, w, h, colour, seed) => {
    // a cone of powder: a wide soft foot and a lit peak
    dust(R, x, y, w * 0.72, colour, 40, seed);
    pour(R, `M${x - w / 2} ${y}C${x - w * 0.3} ${y - h * 0.35} ${x - w * 0.1} ${y - h} ${x} ${y - h}C${x + w * 0.1} ${y - h} ${x + w * 0.3} ${y - h * 0.35} ${x + w / 2} ${y}C${x + w * 0.3} ${y + h * 0.36} ${x - w * 0.3} ${y + h * 0.36} ${x - w / 2} ${y}Z`, colour, { bevel: w * 0.3, depth: 1.1, amp: 1.1, lift: 3, seed });
  };
  heap(96, 96, 74, 56, C.teal, 201);
  heap(162, 88, 76, 66, C.pink, 202);
  heap(228, 97, 72, 54, C.violet, 203);
  heap(122, 138, 82, 60, C.yellow, 204);
  heap(204, 139, 82, 58, C.orange, 205);
  flower(R, 42, 122, 17, [C.white, C.yellow, C.orange], 210);
  flower(R, 279, 122, 17, [C.white, C.pink, C.yellow], 230);
  return out(R, true);
}

/** the ring round a portrait, 280 square; the window has radius 98 */
export function halo(u) {
  const R = sheet(280, 280, u), m = 140;
  for (let i = 0; i < 24; i++) {
    const [x, y] = at(m, m, 108, i * 15);
    pour(R, petal(x, y, i * 15, 30, 12), i % 2 ? C.orange : C.pink, { bevel: 6, seed: 250 + i });
    pour(R, petal(x, y, i * 15, 17, 5.5), C.yellow, { bevel: 3, seed: 280 + i });
    dot(R, ...at(m, m, 128, i * 15 + 7.5), 3.4, i % 2 ? C.teal : C.violet, i);
  }
  pour(R, ringPath(m, m, 98, 110), C.teal, { bevel: 4, seed: 310 });
  for (let i = 0; i < 40; i++) dot(R, ...at(m, m, 104, i * 9), 2.2, C.white, i);
  return out(R, true);
}

// ───────── medallions of the celebrations, 168 square ─────────

/** petals outside, a band of dots, a cream middle with the sign of the day */
function medal(u, [outer, inner, band], seed, sign) {
  const R = sheet(168, 168, u), m = 84;
  for (let i = 0; i < 16; i++) {
    const [x, y] = at(m, m, 56, i * 22.5);
    pour(R, petal(x, y, i * 22.5, 27, 12.5), outer, { bevel: 6, seed: seed + i });
    pour(R, petal(x, y, i * 22.5, 15, 5.4), inner, { bevel: 3, seed: seed + 20 + i });
    dot(R, ...at(m, m, 75, i * 22.5 + 11.25), 3.2, inner, i);
  }
  pour(R, circle(m, m, 62), band, { bevel: 4, seed: seed + 40 });
  for (let i = 0; i < 32; i++) dot(R, ...at(m, m, 56.5, i * 11.25), 2.1, C.white, i);
  pour(R, circle(m, m, 50), C.cream, { bevel: 6, seed: seed + 41 });
  sign(R);
  return out(R, true);
}
const flame = (R, x, y, h) => { for (const [w, k, col] of [[0.34, 1, C.orange], [0.22, 0.7, C.yellow], [0.1, 0.4, C.white]]) pour(R, `M${x} ${y}C${x - w * h} ${y - h * 0.05} ${x - w * h} ${y - h * 0.4 * k} ${x} ${y - h * k}C${x + w * h} ${y - h * 0.4 * k} ${x + w * h} ${y - h * 0.05} ${x} ${y}Z`, col, { bevel: 2.5, amp: 0.4 }); };
const bar = (x0, y0, x1, y1, w) => {
  const l = Math.hypot(x1 - x0, y1 - y0), nx = (-(y1 - y0) / l) * w, ny = ((x1 - x0) / l) * w;
  return `M${x0 + nx} ${y0 + ny}L${x1 + nx} ${y1 + ny}L${x1 - nx} ${y1 - ny}L${x0 - nx} ${y0 - ny}Z`;
};
const SIGNS = {
  haldi: [[C.yellow, C.orange, C.green], (R) => {
    pour(R, "M54 86H114C112 106 100 116 84 116C68 116 56 106 54 86Z", C.orange, { bevel: 8 });
    pour(R, "M58 86C62 74 72 76 76 66C82 56 88 70 96 66C100 76 108 76 110 86C96 92 72 92 58 86Z", C.yellow, { bevel: 8 });
    pour(R, bar(96, 72, 114, 52, 3.4), C.red, { bevel: 3 });
    for (let i = 0; i < 5; i++) dot(R, 68 + i * 8, 100, 2.2, C.white, i);
  }],
  mehndi: [[C.green, C.yellow, C.red], (R) => {
    pour(R, "M72 122L71 106C66 100 58 92 55 85C55 80 61 80 65 84L70 90L69 62C69 56 76 56 76 62L77 83L79 54C79 48 86 48 86 54L86 83L89 58C89 52 96 52 96 58L95 85L98 69C99 64 106 65 105 71L102 99C101 108 97 111 96 122Z", C.orange, { bevel: 4, amp: 0.5 });
    for (let i = 0; i < 8; i++) pour(R, petal(84, 98, i * 45, 9, 2.6), C.red, { bevel: 2, amp: 0.3 });
    for (const [x, y] of [[72.5, 63], [82.5, 55], [92.5, 59], [101.5, 71], [60, 86]]) dot(R, x, y, 2.6, C.red);
  }],
  sangeet: [[C.violet, C.pink, C.teal], (R) => {
    for (const s of [-1, 1]) {
      pour(R, bar(84 - s * 28, 112, 84 + s * 26, 58, 4.2), s > 0 ? C.pink : C.teal, { bevel: 3.6 });
      for (const t of [0.25, 0.5, 0.75]) dot(R, 84 - s * 28 + s * 54 * t, 112 - 54 * t, 3.4, C.yellow);
      dot(R, 84 + s * 28, 56, 7, C.orange); dot(R, 84 + s * 28, 56, 2.6, C.white);
    }
    for (const [x, y] of [[84, 56], [56, 84], [112, 84]]) dot(R, x, y, 3, C.violet);
  }],
  dhol: [[C.red, C.yellow, C.blue], (R) => {
    pour(R, "M56 72C70 60 98 60 112 72L112 100C98 112 70 112 56 100Z", C.red, { bevel: 12 });
    for (let i = 0; i < 4; i++) { const x = 61 + i * 12; pour(R, bar(x, 70, x + 6, 102, 1.4), C.yellow, { bevel: 1.4, amp: 0.3 }); pour(R, bar(x + 12, 70, x + 6, 102, 1.4), C.yellow, { bevel: 1.4, amp: 0.3 }); }
    for (const x of [56, 112]) { pour(R, circle(x, 86, 7, 16), C.teal, { bevel: 4 }); pour(R, circle(x, 86, 3.4, 9), C.cream, { bevel: 3 }); }
    for (const s of [-1, 1]) { pour(R, bar(84 + s * 6, 54, 84 + s * 28, 42, 2.2), C.violet, { bevel: 2 }); dot(R, 84 + s * 6, 54, 4, C.orange); }
  }],
  mandap: [[C.red, C.orange, C.yellow], (R) => {
    pour(R, rect(52, 110, 64, 6), C.teal, { bevel: 3 });
    for (const x of [56, 70, 93, 107]) pour(R, rect(x, 74, 5.5, 36), C.teal, { bevel: 2.6, amp: 0.4 });
    pour(R, "M50 76C58 62 72 66 84 46C96 66 110 62 118 76Z", C.red, { bevel: 7 });
    for (let x = 55; x <= 113; x += 9.7) dot(R, x, 78, 3.6, C.yellow, x);
    dot(R, 84, 43, 3.6, C.orange);
    flame(R, 84, 108, 26);
  }],
  varmala: [[C.pink, C.violet, C.green], (R) => {
    for (let i = 0; i < 22; i++) { const t = (i * 360) / 22, x = 84 + Math.sin((t * PI) / 180) * 25, y = 82 - Math.cos((t * PI) / 180) * 29; dot(R, x, y, 6.4, [C.pink, C.white, C.orange][i % 3], i); dot(R, x, y, 1.8, C.red, i); }
    for (const a of [-28, 0, 28]) pour(R, petal(84, 111, 180 + a, 14, 3.6), C.yellow, { bevel: 2 });
  }],
  diya: [[C.blue, C.teal, C.pink], (R) => {
    pour(R, "M54 88H114C110 106 98 114 84 114C70 114 58 106 54 88Z", C.red, { bevel: 9 });
    pour(R, circle(84, 88, 30, 6), C.orange, { bevel: 4 });
    flame(R, 84, 87, 40);
    for (let i = -2; i <= 2; i++) dot(R, 84 + i * 9, 101, 2.4, C.yellow, i + 3);
  }],
  kalash: [[C.teal, C.pink, C.orange], (R) => {
    for (const a of [-60, -30, 30, 60]) pour(R, petal(84, 75, a, 28, 7), C.green, { bevel: 4 });
    pour(R, "M72 68C72 46 96 46 96 68Z", C.orange, { bevel: 7 });
    pour(R, rect(68, 70, 32, 7), C.yellow, { bevel: 3 });
    pour(R, "M74 77C52 86 58 118 84 118C110 118 116 86 94 77Z", C.red, { bevel: 12 });
    for (const x of [72, 84, 96]) dot(R, x, 97, 3.6, C.yellow);
    pour(R, bar(68, 108, 100, 108, 1.8), C.white, { bevel: 1.6, amp: 0.3 });
  }],
};
export const EVENTS = Object.keys(SIGNS);
export const event = (k, u) => medal(u, SIGNS[k][0], 400 + EVENTS.indexOf(k) * 60, SIGNS[k][1]);
