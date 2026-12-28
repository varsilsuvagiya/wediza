// Materials and building blocks of the Aaras art. All shapes are in design px; u = output px per design px.
import { Relief, hex, mix, fbm, hash, clamp, smooth, S } from "./relief.mjs";
export const PI = Math.PI;
export const C = { marble: "#f5efe3", vein: "#c4b196", saffron: "#c2661a", deep: "#8f4710", gold: "#b08c46", maroon: "#6e1f2a", leaf: "#5d6b33", rose: "#d8948c", recess: "#a98e6c" };
export const marble = (base = C.marble, k = 1) => {
  const b = hex(base), v = hex(C.vein);
  return (x, y) => {
    const n = Math.abs(fbm(x / 95 + fbm(x / 40, y / 40, 3, 5) * 1.4, y / 140, 4, 2) - 0.5);
    const cloud = fbm(x / 130, y / 130, 3, 9) - 0.5, g = (hash(Math.round(x * 3), Math.round(y * 3), 4) - 0.5) * 0.028;
    return mix(b, v, clamp(Math.exp(-((n / 0.012) ** 2)) * 0.34 * k + cloud * 0.22)).map((c) => clamp(c + g));
  };
};
export const sheet = (w, h, u) => { const R = new Relief(Math.round(w * u), Math.round(h * u)); R.u = u; return R; };
export const out = (R, alpha) => R.shade({ alpha, ambient: 0.555 });

// ---- paths
export const rect = (x, y, w, h) => `M${x} ${y}L${x + w} ${y}L${x + w} ${y + h}L${x} ${y + h}Z`;
/** the same rectangle wound the other way: a hole */
export const hole = (x, y, w, h) => `M${x} ${y}L${x} ${y + h}L${x + w} ${y + h}L${x + w} ${y}Z`;
const K = 0.5523;
export const circle = (cx, cy, r, ry = r, rev = false) => {
  const s = rev ? -1 : 1;
  return `M${cx + r} ${cy}C${cx + r} ${cy + s * ry * K} ${cx + r * K} ${cy + s * ry} ${cx} ${cy + s * ry}C${cx - r * K} ${cy + s * ry} ${cx - r} ${cy + s * ry * K} ${cx - r} ${cy}C${cx - r} ${cy - s * ry * K} ${cx - r * K} ${cy - s * ry} ${cx} ${cy - s * ry}C${cx + r * K} ${cy - s * ry} ${cx + r} ${cy - s * ry * K} ${cx + r} ${cy}Z`;
};
/** petal from (x,y) pointing at angle a (degrees, 0 = up), length l, half width w */
export const petal = (x, y, a, l, w) => {
  const r = (a * PI) / 180, p = (i, j) => `${(x + Math.cos(r) * i + Math.sin(r) * j).toFixed(2)} ${(y + Math.sin(r) * i - Math.cos(r) * j).toFixed(2)}`;
  return `M${p(0, 0)}C${p(w * 1.2, l * 0.2)} ${p(w, l * 0.7)} ${p(0, l)}C${p(-w, l * 0.7)} ${p(-w * 1.2, l * 0.2)} ${p(0, 0)}Z`;
};
/** cusped pointed arch from (x0,spring) over (mid,apex) to (x1,spring): the points and lobes of one side mirrored */
function arc(x0, x1, spring, apex, lobes, bulge) {
  const cx = (x0 + x1) / 2, side = [];
  for (let i = 0; i <= lobes; i++) {
    const t = i / lobes, q = 1 - t;
    side.push([q * q * x0 + 2 * q * t * (x0 + (cx - x0) * 0.04) + t * t * cx, q * q * spring + 2 * q * t * (apex + (spring - apex) * 0.16) + t * t * apex]);
  }
  const pts = [...side, ...side.slice(0, -1).reverse().map(([x, y]) => [2 * cx - x, y])];
  let d = "";
  for (let i = 1; i < pts.length; i++) {
    const [ax, ay] = pts[i - 1], [bx, by] = pts[i], mx = (ax + bx) / 2, my = (ay + by) / 2, len = Math.hypot(bx - ax, by - ay);
    d += `Q${(mx + ((by - ay) / len) * len * bulge).toFixed(2)} ${(my - ((bx - ax) / len) * len * bulge).toFixed(2)} ${bx.toFixed(2)} ${by.toFixed(2)}`;
  }
  return d;
}
/** the opening below a cusped arch, closed along `foot` */
export const doorway = (x0, x1, spring, apex, foot, lobes = 4, bulge = 0.42) => `M${x0} ${foot}L${x0} ${spring}${arc(x0, x1, spring, apex, lobes, bulge)}L${x1} ${foot}Z`;
export const doorwayHole = (x0, x1, spring, apex, foot, lobes = 4, bulge = 0.42) => {
  // the same outline walked backwards
  const cmds = [...doorway(x0, x1, spring, apex, foot, lobes, bulge).matchAll(/([MLQ])([^MLQZ]*)/g)].map((m) => [m[1], m[2].trim().split(/\s+/).map(Number)]);
  const ends = cmds.map(([, n]) => [n.at(-2), n.at(-1)]);
  let d = `M${ends.at(-1).join(" ")}`;
  for (let i = cmds.length - 1; i > 0; i--) d += cmds[i][0] === "Q" ? `Q${cmds[i][1][0]} ${cmds[i][1][1]} ${ends[i - 1].join(" ")}` : `L${ends[i - 1].join(" ")}`;
  return d + "Z";
};

// ---- pieces
export function shape(R, d, o = {}) {
  const u = R.u, lift = o.lift ?? 2;
  return R.draw(d, {
    m: S(u), steps: 20, bevel: (o.bevel ?? 3) * u, depth: o.depth ?? 1, profile: o.profile,
    fill: o.fill ?? (o.gold ? C.gold : marble()), metal: o.gold ? 1 : 0, gloss: o.gloss ?? (o.gold ? 0.4 : 0.22),
    rim: o.rim && { w: o.rim * u, metal: 1 }, shadow: lift ? { dx: lift * 0.45 * u, dy: lift * u, r: lift * 1.5 * u, a: o.dark ?? 0.34 } : null, alpha: o.alpha,
  });
}
export const gold = (R, d, o = {}) => shape(R, d, { gold: true, bevel: 1.6, lift: 1.2, ...o });
export const bead = (R, x, y, r, o = {}) => shape(R, circle(x, y, r), { gold: true, bevel: r, lift: 1, ...o });

/** carved lattice over a warm recess: rows of quatrefoil openings with diamonds between */
export function jali(R, x, y, w, h, cell = 30, o = {}) {
  shape(R, rect(x, y, w, h), { fill: o.back ?? ((a, b) => mix(hex("#b9976a"), hex("#7d6148"), clamp(fbm(a / 40, b / 40, 3, 7)))), bevel: 1, depth: 0, lift: 0, gloss: 0 });
  const nx = Math.max(1, Math.round(w / cell)), ny = Math.max(1, Math.round(h / cell)), cw = w / nx, ch = h / ny;
  let d = rect(x, y, w, h);
  const quad = (cx, cy, a, b) => `M${cx} ${cy - b}Q${cx - a * 0.16} ${cy - b * 0.55} ${cx - a * 0.52} ${cy - b * 0.52}Q${cx - a * 0.55} ${cy - b * 0.16} ${cx - a} ${cy}Q${cx - a * 0.55} ${cy + b * 0.16} ${cx - a * 0.52} ${cy + b * 0.52}Q${cx - a * 0.16} ${cy + b * 0.55} ${cx} ${cy + b}Q${cx + a * 0.16} ${cy + b * 0.55} ${cx + a * 0.52} ${cy + b * 0.52}Q${cx + a * 0.55} ${cy + b * 0.16} ${cx + a} ${cy}Q${cx + a * 0.55} ${cy - b * 0.16} ${cx + a * 0.52} ${cy - b * 0.52}Q${cx + a * 0.16} ${cy - b * 0.55} ${cx} ${cy - b}Z`;
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) d += quad(x + (i + 0.5) * cw, y + (j + 0.5) * ch, cw * 0.42, ch * 0.42);
  for (let j = 1; j < ny; j++) for (let i = 1; i < nx; i++) {
    const cx = x + i * cw, cy = y + j * ch, a = cw * 0.2, b = ch * 0.2;
    d += `M${cx} ${cy - b}L${cx - a} ${cy}L${cx} ${cy + b}L${cx + a} ${cy}Z`;
  }
  shape(R, d, { bevel: cell * 0.085, lift: 2.4, dark: 0.55, ...o.bar });
  for (let j = 1; j < ny; j++) for (let i = 1; i < nx; i++) {
    // a small gold boss where four openings meet, on every second crossing
    if ((i + j) % 2 === 0 && o.boss !== false) bead(R, x + (i - 0.5) * cw + cw * 0.5, y + (j - 0.5) * ch + ch * 0.5, cell * 0.02);
  }
}
/** raised frame with a gold inner line */
export function frameBox(R, x, y, w, h, t = 8) {
  shape(R, rect(x - t, y - t, w + 2 * t, h + 2 * t) + hole(x, y, w, h), { bevel: t * 0.45, lift: 3 });
  gold(R, rect(x - 2, y - 2, w + 4, h + 4) + hole(x, y, w, h), { bevel: 1 });
}
export function rosette(R, x, y, r, n = 12, o = {}) {
  shape(R, circle(x, y, r), { bevel: r * 0.18, lift: 2.5 });
  gold(R, circle(x, y, r * 0.93) + circle(x, y, r * 0.85, r * 0.85, true), { bevel: r * 0.04 });
  for (let i = 0; i < n; i++) shape(R, petal(x, y, (i * 360) / n + 180 / n, r * 0.8, r * 0.17), { bevel: r * 0.12, lift: 1 });
  for (let i = 0; i < n; i++) shape(R, petal(x, y, (i * 360) / n, r * 0.55, r * 0.13), { fill: o.inner ?? "#e9c9a0", bevel: r * 0.1, lift: 1 });
  bead(R, x, y, r * 0.17);
}
/** lotus seen from the side, standing on (x,y) */
export function lotus(R, x, y, s, col = C.rose) {
  const c = hex(col), tip = hex("#f6dcd2");
  const fill = (a, b) => mix(c, tip, clamp((y - b) / (s * 1.3) - 0.25));
  for (const [a, l, w] of [[-78, 0.95, 0.19], [78, 0.95, 0.19], [-48, 1.1, 0.22], [48, 1.1, 0.22], [-23, 1.2, 0.23], [23, 1.2, 0.23], [0, 1.3, 0.24]])
    shape(R, petal(x, y, a, s * l, s * w), { fill, bevel: s * 0.16, lift: 1.4 });
  for (const [a, l] of [[-58, 0.66], [58, 0.66], [-22, 0.6], [22, 0.6]]) shape(R, petal(x, y + s * 0.06, a, s * l, s * 0.2), { fill: "#edb9ab", bevel: s * 0.12, lift: 1.2 });
}
export function leaf(R, x, y, a, l, w, col = C.leaf) {
  shape(R, petal(x, y, a, l, w), { fill: col, bevel: w * 0.7, lift: 1.4 });
  const r = (a * PI) / 180;
  gold(R, petal(x, y, a, l * 0.8, Math.max(0.35, w * 0.07)), { bevel: 0.5, lift: 0 });
}
export function kalash(R, x, y, s) {
  // y = foot; s = height
  const P = (px, py) => `${x + px * s} ${y - py * s}`;
  for (const a of [-72, -44, -18, 18, 44, 72]) leaf(R, x, y - s * 0.6, a, s * 0.3, s * 0.07);
  shape(R, `M${P(-0.09, 0.68)}C${P(-0.14, 0.86)} ${P(-0.05, 0.93)} ${P(0, 1)}C${P(0.05, 0.93)} ${P(0.14, 0.86)} ${P(0.09, 0.68)}Z`, { fill: "#a9571f", bevel: s * 0.09 });
  gold(R, `M${P(-0.1, 0.58)}L${P(-0.19, 0.67)}L${P(0.19, 0.67)}L${P(0.1, 0.58)}Z`, { bevel: s * 0.03 });
  gold(R, `M${P(-0.11, 0.6)}C${P(-0.1, 0.52)} ${P(-0.34, 0.5)} ${P(-0.32, 0.3)}C${P(-0.3, 0.12)} ${P(-0.16, 0.09)} ${P(-0.12, 0.08)}L${P(-0.18, 0)}L${P(0.18, 0)}L${P(0.12, 0.08)}C${P(0.16, 0.09)} ${P(0.3, 0.12)} ${P(0.32, 0.3)}C${P(0.34, 0.5)} ${P(0.1, 0.52)} ${P(0.11, 0.6)}Z`, { bevel: s * 0.22, lift: 2 });
  shape(R, rect(x - s * 0.3, y - s * 0.36, s * 0.6, s * 0.075), { fill: C.maroon, bevel: s * 0.03, lift: 0.6 });
  for (let i = -3; i <= 3; i++) bead(R, x + i * s * 0.075, y - s * 0.322, s * 0.02);
}
export function lamp(R, x, y, s) {
  // y = foot; s = total height
  const P = (px, py) => `${x + px * s} ${y - py * s}`;
  gold(R, `M${P(-0.22, 0)}C${P(-0.2, 0.08)} ${P(-0.06, 0.06)} ${P(-0.04, 0.14)}L${P(0.04, 0.14)}C${P(0.06, 0.06)} ${P(0.2, 0.08)} ${P(0.22, 0)}Z`, { bevel: s * 0.05, lift: 2 });
  gold(R, rect(x - s * 0.032, y - s * 0.5, s * 0.064, s * 0.38), { bevel: s * 0.03 });
  for (const [h, w] of [[0.2, 0.065], [0.3, 0.05], [0.42, 0.085]]) gold(R, circle(x, y - s * h, s * w, s * 0.032), { bevel: s * 0.03 });
  gold(R, `M${P(-0.3, 0.62)}L${P(0.3, 0.62)}C${P(0.27, 0.52)} ${P(0.12, 0.47)} ${P(0, 0.47)}C${P(-0.12, 0.47)} ${P(-0.27, 0.52)} ${P(-0.3, 0.62)}Z`, { bevel: s * 0.08, lift: 2 });
  gold(R, circle(x, y - s * 0.62, s * 0.31, s * 0.028), { bevel: s * 0.02 });
  for (let i = -3; i <= 3; i++) bead(R, x + i * s * 0.075, y - s * 0.565 + Math.abs(i) * -s * 0.006, s * 0.018);
  const f = (w, h, col, b) => shape(R, `M${P(0, b)}C${P(-w, b + 0.02)} ${P(-w, b + 0.11)} ${P(0, b + h)}C${P(w, b + 0.11)} ${P(w, b + 0.02)} ${P(0, b)}Z`, { fill: col, bevel: s * 0.01, depth: 0.3, lift: 0, gloss: 0.6 });
  f(0.13, 0.34, "#ee8420", 0.63); f(0.085, 0.24, "#ffbd3d", 0.64); f(0.045, 0.14, "#fff3c4", 0.66);
}
