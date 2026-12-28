// Pieces that were still missing in the concept: jharokha for the map, setting for colour stones, coins, pearl line. u = px per css px.
import * as C from "./compose.mjs";
import * as J from "./jewels.mjs";
import * as M from "./motifs.mjs";
import * as X2 from "./crest.mjs";
import { Relief, T, S, Rot, chain, hex, mix, clamp, smooth, flatten, sharp, I } from "./studio.mjs";

const PI = Math.PI;
const GAR = "#8a1734", EMR = "#0f5a42", RUBY = "#a3163a";
const wine = "#a3234a";
const rect = (x0, y0, x1, y1) => [["M", x0, y0], ["L", x1, y0], ["L", x1, y1], ["L", x0, y1], ["Z"]];

/** Window with a curved roof, two stone-set columns and a jewelled balcony. The arch opening is transparent (46,104)-(314,352). */
export async function jharokha(u) {
  const W = Math.round(360 * u), H = Math.round(444 * u), R = new Relief(W, H), cx = W / 2;
  const path = M.archPath(cx, 104 * u, 190 * u, 134 * u, 380 * u, 4, { bulge: 0.36, shoulder: 0.85 });
  const body = rect(20 * u, 84 * u, W - 20 * u, 366 * u), jl = C.jaal(24 * u, 41 * u);
  R.draw([...body.slice(0, 1), ["L", 20 * u, 366 * u], ["L", W - 20 * u, 366 * u], ["L", W - 20 * u, 84 * u], ["Z"], ...path], {
    bevel: 2 * u, depth: 0, gloss: 0.3, steps: 40, fill: (x, y) => mix(hex("#062f32"), hex("#0f5f5e"), clamp(0.55 - Math.abs(x - cx) / (W * 1.1) + 0.2 * clamp(jl(x, y) * 0.5)))
  });
  R.engrave(jl, { path: [...rect(20 * u, 84 * u, 20 * u, 366 * u), ...path], gloss: 0.3 });
  R.occ = new Uint8Array(W * H);
  R.mould(body, [-2.4 * u, 5.4 * u], (s) => {
    const r = s / u;
    return r < 2.6 ? C.gold(Math.sin(((r + 2.4) / 5) * PI) * 2.5 * u) : r < 4.2 ? { h: 0, metal: 0, col: hex(GAR), gloss: 0.6 } : C.gold(Math.sin(((r - 4.2) / 1.2) * PI) * 0.7 * u);
  }, { shadow: { r: 5 * u, a: 0.5, dy: 3 * u } });
  C.arch(R, path, { k: 0.52 * u, open: true, gap: 13 });
  for (const f of [-1, 1]) {
    X2.stoneLine(R, cx + f * 148.6 * u, 196 * u, 350 * u, 0.62 * u);
  }
  const outer = flatten(path, I, 40)[0].filter((p) => p[1] < 190 * u);
  C.fill(R, [["M", 28 * u, 94 * u], ["L", W - 28 * u, 94 * u], ["L", W - 28 * u, 190 * u], ...outer.slice().reverse().map((p) => ["L", ...p]), ["L", 28 * u, 190 * u], ["Z"]], {
    seed: 6, max: 90, k: u * 0.62, min: 2.4 * u, angle: (x, y) => { const l = x < cx; return (l ? 1 : -1) * (Math.atan2(y - 100 * u, (l ? x : W - x) - 62 * u) * 57.3 + 40); }
  });
  // roof: garnet enamel between two gold edges, a row of petals under the eaves
  const eave = (q) => 84 * u - 9 * u * Math.pow(1 - q * q, 1.4);
  for (let i = 0; i < 25; i++) {
    const q = ((i + 0.5) / 25) * 2 - 1;
    R.draw(M.petal(0.46, 0.55, 0.4), { m: chain(T(cx + q * 164 * u, eave(q) - 2 * u), Rot(180 - q * 8), S(15.5 * u)), bevel: 2.4 * u, depth: 0.8, fill: M.petalFill(0.46, i % 2 ? M.cream : M.pink, 0.06), gloss: 0.5, rim: { w: 0.8 * u }, shadow: { dx: 0, dy: 2 * u, r: 3 * u, a: 0.5 } });
  }
  const roof = `M${4 * u} ${86 * u} C${66 * u} ${80 * u} ${112 * u} ${46 * u} ${cx} ${40 * u} C${W - 112 * u} ${46 * u} ${W - 66 * u} ${80 * u} ${W - 4 * u} ${86 * u} C${W - 60 * u} ${88 * u} ${W - 120 * u} ${75 * u} ${cx} ${74 * u} C${120 * u} ${75 * u} ${60 * u} ${88 * u} ${4 * u} ${86 * u} Z`;
  R.draw(roof, { bevel: 7 * u, depth: 0.8, gloss: 0.7, steps: 30, fill: (x, y) => mix(hex("#5c0f22"), hex(wine), clamp(1.1 - y / (92 * u) + 0.18 * Math.sin(x / (5.2 * u)))), rim: { w: 2.4 * u }, shadow: { dx: 0, dy: 3 * u, r: 4 * u, a: 0.34 } });
  for (let i = 0; i < 29; i++) {
    const q = ((i + 0.5) / 29) * 2 - 1;
    M.bead(R, cx + q * 158 * u, (80.5 - 8.4 * Math.pow(1 - q * q, 1.35)) * u, 1.7 * u, J.PEARL);
  }
  for (const f of [-1, 1]) {
    R.draw("M0 0 C0.5 -0.3 0.9 -0.8 0.7 -1.4 C0.6 -0.95 0.2 -0.6 -0.5 -0.5 Z", { m: chain(T(cx + f * 169 * u, 86 * u), S(f * 11 * u, 11 * u)), bevel: 2 * u, depth: 1.2, metal: 1, shadow: { dx: 0, dy: 2 * u, r: 3 * u, a: 0.5 } });
    M.bead(R, cx + f * 176.4 * u, 69 * u, 2.4 * u, J.PEARL);
  }
  X2.kalgi(R, cx, 42 * u, 33 * u, 0.66 * u);
  // balcony: the jewelled belt with its own ends
  const w = 331.2, B = new Relief(Math.round(w * u), Math.round(90 * u));
  X2.belt(B, 2 * u, 0.92 * u, 90);
  const E = new Relief(W, H);
  for (const f of [-1, 1]) {
    const x = cx + f * 166 * u;
    E.draw(rect(x - 5.5 * u, 350 * u, x + 5.5 * u, 398 * u), { bevel: 4 * u, depth: 1.2, metal: 1, shadow: { dx: 0, dy: 2 * u, r: 3 * u, a: 0.55 } });
    for (const y of [356, 392]) M.bead(E, x, y * u, 5.6 * u, {});
    for (let i = 0; i < 4; i++) M.bead(E, x, (365 + i * 6.2) * u, 2.1 * u, J.PEARL);
    M.bead(E, x, 400.5 * u, 2.4 * u, J.PEARL);
    E.draw(M.petal(0.38, 0.66, 0.5), { m: chain(T(x, 402.5 * u), S(13 * u), T(0, 1)), bevel: 2.6 * u, depth: 0.9, fill: EMR, gloss: 0.9, rim: { w: 0.9 * u }, shadow: { dx: 0, dy: 1.6 * u, r: 2 * u, a: 0.4 } });
  }
  const png = (img) => img.png().toBuffer();
  const [a, b, c] = await Promise.all([png(R.shade({ alpha: true })), png(B.shade({ alpha: true })), png(E.shade({ alpha: true }))]);
  return sharp(await sharp(a).composite([{ input: b, left: Math.round((W - w * u) / 2), top: Math.round(350 * u) }, { input: c, left: 0, top: 0 }]).png().toBuffer());
}

/** Setting for one colour stone. The middle is see-through: the page puts the real colour behind it, light and shade are in the picture. */
export async function setting(u) {
  const s = Math.round(64 * u), R = new Relief(s, s), c = s / 2, hole = 17.6 * u;
  for (let i = 0; i < 14; i++) R.draw(M.petal(0.36, 0.56, 0.34), { m: chain(T(c, c), Rot((i * 360) / 14), T(0, -19 * u), S(11.5 * u)), bevel: 2.4 * u, depth: 0.8, fill: M.petalFill(0.36, i % 2 ? M.pink : M.cream, 0.06), gloss: 0.6, rim: { w: 0.8 * u }, shadow: { dx: 0, dy: 1.4 * u, r: 2 * u, a: 0.45 } });
  R.draw(M.circ(22.6 * u), { m: T(c, c), bevel: 2.6 * u, depth: 1.3, metal: 1, shadow: { dx: 0, dy: 1.6 * u, r: 2.4 * u, a: 0.55 } });
  for (let i = 0; i < 24; i++) M.bead(R, c + Math.cos((i / 24) * 2 * PI) * 20.2 * u, c + Math.sin((i / 24) * 2 * PI) * 20.2 * u, 1.25 * u, J.PEARL);
  const { data } = await R.shade({ alpha: true }).raw().toBuffer({ resolveWithObject: true });
  for (let y = 0; y < s; y++) for (let x = 0; x < s; x++) {
    const dx = (x + 0.5 - c) / hole, dy = (y + 0.5 - c) / hole, r = Math.hypot(dx, dy), k = 1 - smooth(1 - 0.7 / hole, 1 + 0.7 / hole, r);
    if (k <= 0) continue;
    // cabochon: dark towards the setting, a soft glow at the lower right, a small sharp highlight at the upper left
    const dark = clamp(0.58 * smooth(0.5, 1.02, r) * (0.75 - 0.25 * (dx + dy)) + 0.12 * smooth(-0.1, -1.1, dx + dy));
    const glow = 0.4 * smooth(0.75, 0.1, Math.hypot(dx - 0.34, dy - 0.42)) * (1 - smooth(0.8, 1, r));
    const spark = 0.9 * smooth(0.24, 0.1, Math.hypot((dx + 0.34) * 0.8 + (dy + 0.4) * 0.5, (dy + 0.4) * 1.5 - (dx + 0.34) * 0.85));
    const lite = clamp(glow + spark), a = lite + dark * (1 - lite), v = a ? (255 * lite) / a : 0, j = (y * s + x) * 4;
    const ba = data[j + 3] / 255 * (1 - k), oa = a * k + ba * (1 - a * k);
    for (let q = 0; q < 3; q++) data[j + q] = oa ? Math.round((v * a * k + data[j + q] * ba * (1 - a * k)) / oa) : 0;
    data[j + 3] = Math.round(oa * 255);
  }
  return sharp(data, { raw: { width: s, height: s, channels: 4 } });
}

/** Round coin for a number or an icon. face: "peacock", "garnet" or "gold" */
export function coin(u, face = "peacock") {
  const s = Math.round(84 * u), R = new Relief(s, s), c = s / 2;
  const n = 24, tint = { peacock: ["#06363a", "#117370", GAR], garnet: ["#5c0f22", "#a3234a", "#0d4a48"], gold: ["#c08f3c", "#f6e2b0", GAR] }[face];
  const sh = { dx: 0, dy: 1.6 * u, r: 2.4 * u, a: 0.45 };
  for (let i = 0; i < n; i++) R.draw(M.petal(0.42, 0.56, 0.36), { m: chain(T(c, c), Rot((i * 360) / n), T(0, -29.5 * u), S(9.6 * u)), bevel: 2.2 * u, depth: 0.8, fill: M.petalFill(0.42, i % 2 ? M.pink : M.cream, 0.06), gloss: 0.6, rim: { w: 0.8 * u }, shadow: sh });
  R.draw(M.circ(33.4 * u), { m: T(c, c), bevel: 2.6 * u, depth: 1.3, metal: 1, shadow: { dx: 0, dy: 2 * u, r: 3 * u, a: 0.55 } });
  R.draw(M.circ(30.6 * u), { m: T(c, c), bevel: 1 * u, depth: 0, fill: tint[2], gloss: 0.5 });
  for (let i = 0; i < 40; i++) M.bead(R, c + Math.cos((i / 40) * 2 * PI) * 28.4 * u, c + Math.sin((i / 40) * 2 * PI) * 28.4 * u, 1.75 * u, J.PEARL);
  if (face === "gold") R.puff(M.circ(26 * u), { m: T(c, c), high: 6 * u, metal: 1, gloss: 0.5, shadow: sh });
  else {
    const lines = (x, y) => { const dx = x - c, dy = y - c, r = Math.hypot(dx, dy) / u, a = Math.atan2(dy, dx); const p = Math.abs(Math.sin(a * 8)); return Math.exp(-Math.pow((r - 13 - 8.5 * p) / 0.8, 2)) * 0.9 + Math.exp(-Math.pow((r - 11) / 0.7, 2)) * 0.6; };
    R.draw(M.circ(26 * u), { m: T(c, c), bevel: 3 * u, depth: 0.5, gloss: 0.8, rim: { w: 1.5 * u }, fill: (x, y) => mix(hex(tint[1]), hex(tint[0]), clamp(Math.hypot(x, y) / (25 * u))) });
    R.engrave((x, y) => lines(x, y) * 0.8 * (u / 2), { path: M.circ(24 * u), m: T(c, c), gloss: 0.4, tint: (x, y) => 1 + 0.28 * lines(x, y) });
  }
  return R.shade({ alpha: true });
}

/** Vertical pearl string that repeats downwards. */
export function pearlLine(u) {
  const W = Math.round(24 * u), H = Math.round(66 * u), R = new Relief(W, H * 3);
  for (let i = 0; i < 36; i++) M.bead(R, W / 2, ((i + 0.5) / 12) * H, (i % 12 === 5 ? 3.3 : 2.7) * u, i % 12 === 5 ? {} : J.PEARL);
  return R.shade({ alpha: true }).extract({ left: 0, top: H, width: W, height: H });
}

/** Set stone that marks one moment on the pearl line. */
export function stone(u, col = RUBY) {
  const s = Math.round(56 * u), R = new Relief(s, s), c = s / 2;
  for (const [n, r0, L, pal, off] of [[12, 11, 15, M.pinkDeep, 15], [12, 9, 14, M.cream, 0]]) for (let i = 0; i < n; i++) R.draw(M.petal(0.34, 0.54, 0.3), { m: chain(T(c, c), Rot(off + (i * 360) / n), T(0, -r0 * u), S(L * u)), bevel: 2.6 * u, depth: 0.8, fill: M.petalFill(0.34, pal, 0.07), gloss: 0.5, rim: { w: 0.85 * u }, shadow: { dx: 0, dy: 1.6 * u, r: 2.4 * u, a: 0.45 } });
  R.gem(c, c, 8 * u, 8 * u, col);
  for (let i = 0; i < 16; i++) M.bead(R, c + Math.cos((i / 16) * 2 * PI) * 13 * u, c + Math.sin((i / 16) * 2 * PI) * 13 * u, 1.35 * u, J.PEARL);
  return R.shade({ alpha: true });
}
