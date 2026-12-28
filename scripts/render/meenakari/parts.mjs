// Section pieces: seamless enamel tile, pearl rail, arcade hem, necklace, pendant portrait frame, date armlet, countdown drop, divider, medallion, closing scene. u = px per css px.
import * as K from "./studio.mjs";
import * as M from "./motifs.mjs";
import * as J from "./jewels.mjs";
import * as C from "./compose.mjs";
import * as G from "./ganesh.mjs";
import * as X2 from "./crest.mjs";
import { Relief, hex, mix, hash, smooth, clamp, T, S, Rot, chain, flatten, sharp } from "./studio.mjs";
const PI = Math.PI;
const GROUND = { peacock: ["#073c3e", "#0c5150"], garnet: ["#6d1229", "#84193a"], ivory: ["#fbf3e2", "#fdf7ea"] };
const GAR = "#8a1734", EMR = "#0f5a42", RUBY = "#a3163a";

const field = (g, u, k = 1) => {
  const [a, b] = GROUND[g].map(hex);
  const jl = C.jaal(32 * u, 54 * u);
  return (x, y) => mix(a, b, clamp(jl(x, y) * 0.5)).map((c) => c * (0.985 + 0.03 * hash(Math.round(x), Math.round(y), 3)) * k);
};

/** seamless tile: 4 x 2 cells of the lattice */
function tile(u, g) {
  const W = 32 * 4 * u, H = 54 * 2 * u, R = new Relief(W, H), jl = C.jaal(32 * u, 54 * u);
  R.ground(field(g, u));
  R.engrave((x, y) => jl(x, y) * (g === "ivory" ? 0.2 : 0.62), { gloss: g === "ivory" ? 0.05 : 0.3 });
  return R.shade();
}

/** the ivory tile with its plain colour taken out: laid over #fbf3e2 it is the same tile again, over another background it tints that one */
async function lattice(u) {
  const { data, info } = await sharp(await tile(u, "ivory").webp({ quality: 80 }).toBuffer()).raw().toBuffer({ resolveWithObject: true });
  const base = hex(GROUND.ivory[0]).map((v) => v * 255), out = Buffer.alloc(info.width * info.height * 4);
  for (let i = 0; i < info.width * info.height; i++) {
    const c = base.map((_, k) => data[i * info.channels + k]), a = Math.max(1 / 255, ...c.map((v, k) => (v > base[k] ? (v - base[k]) / (255 - base[k]) : (base[k] - v) / base[k])));
    out.set([...c.map((v, k) => Math.round(clamp((v - base[k] * (1 - a)) / a / 255) * 255)), Math.round(a * 255)], i * 4);
  }
  return sharp(out, { raw: { width: info.width, height: info.height, channels: 4 } });
}

/** straight gold and pearl rail that starts an enamel section */
function rail(u, W0, o = {}) {
  const W = Math.round(W0 * u), h = 20, R = new Relief(W, Math.round((h + 12) * u));
  const rc = (a, b) => [["M", -20, a * u], ["L", W + 20, a * u], ["L", W + 20, b * u], ["L", -20, b * u], ["Z"]];
  const sh = { dx: 0, dy: 3 * u, r: 4 * u, a: 0.55 };
  R.draw(rc(0, h), { bevel: 3 * u, depth: 1.1, metal: 1, shadow: sh });
  R.draw(rc(5, 15), { bevel: 1.5 * u, depth: 0, fill: o.fill || "#0d4a48", gloss: 0.5 });
  const st = W0 / Math.round(W0 / 9.75);
  for (let i = 0; i < W0 / st; i++)
    M.bead(R, (i + 0.5) * st * u, 10 * u, 3.3 * u, J.PEARL);
  return R.shade({ alpha: true });
}

/** arcade hem that ends an enamel section: cusps point down, a drop hangs from each */
function hem(u, W0, g, n = 6) {
  const W = Math.round(W0 * u);
  const H = Math.round(74 * u);
  const R = new Relief(W, H);
  const w = (W0 / n) * u;
  const yc = 30 * u;
  const ya = 9 * u;
  const p = [["M", -30, -30], ["L", W + 30, -30], ["L", W + 30, yc], ["L", W, yc]];
  for (let i = n; i > 0; i--) {
    const a = i * w, m = a - w / 2, b = a - w;
    const q = (f) => m + f * (w / 2);
    p.push(["C", q(0.98), yc - 10 * u, q(0.78), yc - 13 * u, q(0.62), yc - 11 * u], ["C", q(0.6), yc - 17 * u, q(0.36), yc - 19 * u, q(0.24), ya + 4.5 * u], ["C", q(0.14), ya + 3.5 * u, q(0.05), ya + 2 * u, m, ya], ["C", q(-0.05), ya + 2 * u, q(-0.14), ya + 3.5 * u, q(-0.24), ya + 4.5 * u], ["C", q(-0.36), yc - 19 * u, q(-0.6), yc - 17 * u, q(-0.62), yc - 11 * u], ["C", q(-0.78), yc - 13 * u, q(-0.98), yc - 10 * u, b, yc]);
  }
  p.push(["L", -30, yc], ["Z"]);
  R.draw(p, {
    bevel: 1, depth: 0, fill: field(g, u), gloss: 0.3, steps: 24, shadow: { dx: 0, dy: 6 * u, r: 8 * u, a: 0.45 }
  });
  R.mould(p, [-3.2 * u, 5.4 * u], (s) => {
    const r = s / u;
    return r < 2.4 ? C.gold(Math.sin(((r + 3.2) / 5.6) * PI) * 2.6 * u) : r < 4.2 ? { h: 0, metal: 0, col: hex(g === "garnet" ? "#0f5a56" : "#8a1734"), gloss: 0.6 } : C.gold(Math.sin(((r - 4.2) / 1.2) * PI) * 0.7 * u);
  }, { shadow: { r: 4 * u, a: 0.5, dy: 3 * u } });
  for (let i = 0; i <= n; i++) {
    const x = i * w;
    M.bead(R, x, yc + 4.5 * u, 2.4 * u, {});
    M.bead(R, x, yc + 9.6 * u, 3.1 * u, J.PEARL);
    R.draw(M.petal(0.36, 0.66, 0.5), {
      m: chain(T(x, yc + 11.5 * u), Rot(180), T(0, -1), Rot(180), S(1, 1)).length ? chain(T(x, yc + 12 * u), S(16 * u), T(0, 1)) : 0, bevel: 3 * u, depth: 0.9, fill: i % 2 ? EMR : RUBY, gloss: 0.9, rim: { w: 1.1 * u }, shadow: { dx: 0, dy: 2 * u, r: 3 * u, a: 0.4 }
    });
    M.bead(R, x, yc + 31 * u, 2.6 * u, J.PEARL);
  }
  return R.shade({ alpha: true });
}

const cat = (x0, x1, sag, n = 80, y0 = 0) => {
  const p = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n, q = 2 * t - 1;
    p.push([x0 + (x1 - x0) * t, y0 + sag * (1 - Math.pow(Math.abs(q), 2.15))]);
  }
  return p;
};

const string = (R, pts, r, alt = 0) => {
  let acc = 1e9, k = 0;
  let prev = pts[0];
  for (const p0 of pts) {
    const L = Math.hypot(p0[0] - prev[0], p0[1] - prev[1]), m = Math.max(1, Math.ceil(L));
    for (let j = 1; j <= m; j++) {
      const x = prev[0] + ((p0[0] - prev[0]) * j) / m, y = prev[1] + ((p0[1] - prev[1]) * j) / m;
      acc += L / m;
      if (acc >= r * 2.02) {
        if (alt && k % alt === alt - 1)
          M.bead(R, x, y, r * 1.12, {});
        else
          M.bead(R, x, y, r * 0.98, J.PEARL);
        acc = 0;
        k++;
      }
    }
    prev = p0;
  }
};

/** necklace that hangs from the hero's frieze into the page */
function haar(u, W0 = 390) {
  const W = W0 * u, H = Math.round(212 * u), R = new Relief(W, H), cx = W / 2;
  const a = 26 * u;
  string(R, cat(a, W - a, 58 * u), 2.7 * u, 0);
  string(R, cat(a - 10 * u, W - a + 10 * u, 80 * u), 3.3 * u, 9);
  const pts = cat(a - 20 * u, W - a + 20 * u, 104 * u, 160);
  string(R, pts, 3.9 * u, 0);
  const nD = 14;
  for (let i = 1; i < nD; i++) {
    const p = pts[Math.round((i / nD) * 160)];
    if (Math.abs(p[0] - cx) < 34 * u)
      continue;
    const s = 11 * u;
    M.bead(R, p[0], p[1] + 6.5 * u, 2 * u, {});
    R.draw(M.petal(0.38, 0.66, 0.5), {
      m: chain(T(p[0], p[1] + 7.5 * u), S(s * 1.25), T(0, 1)), bevel: 2.4 * u, depth: 0.9, fill: i % 2 ? EMR : RUBY, gloss: 0.9, rim: { w: 1 * u }, shadow: { dx: 0, dy: 2 * u, r: 3 * u, a: 0.4 }
    });
    M.bead(R, p[0], p[1] + 7.5 * u + s * 1.42, 2.1 * u, J.PEARL);
  }
  const y = 104 * u;
  J.jhumka(R, cx, y + 14 * u, 40 * u, { strand: 6 * u, a: GAR, b: EMR });
  M.lotus(R, cx, y + 22 * u, 34 * u);
  for (const f of [-1, 1])
    M.bud(R, cx + f * 27 * u, y + 14 * u, 20 * u, f * 62);
  R.gem(cx, y + 27 * u, 5.4 * u, 6.8 * u, RUBY);
  for (const f of [-1, 1]) {
    M.bead(R, cx + f * 9.5 * u, y + 27.5 * u, 2.2 * u, J.PEARL);
    M.bead(R, cx + f * 15 * u, y + 25 * u, 1.8 * u, {});
  }
  return R.shade({ alpha: true });
}

/** portrait frame shaped like a pendant. w,h = clear opening. Opening is transparent unless fill is given. */
function pendantPath(cx, top, w, h) {
  const hw = w / 2, spring = top + h * 0.34, low = top + h * 0.84, bot = top + h;
  const up = M.archPath(cx, top, spring, hw, low, 3, { bulge: 0.36, shoulder: 0.84 });
  const body = up.slice(0, -2);
  const q = (f) => cx + f * hw;
  const d = bot - low;
  body.push(["L", q(1), low], ["C", q(1), low + d * 0.42, q(0.8), low + d * 0.52, q(0.66), low + d * 0.46], ["C", q(0.6), low + d * 0.86, q(0.34), low + d * 0.92, q(0.22), low + d * 0.8], ["C", q(0.14), low + d * 0.9, q(0.05), low + d * 0.96, cx, bot], ["C", q(-0.05), low + d * 0.96, q(-0.14), low + d * 0.9, q(-0.22), low + d * 0.8], ["C", q(-0.34), low + d * 0.92, q(-0.6), low + d * 0.86, q(-0.66), low + d * 0.46], ["C", q(-0.8), low + d * 0.52, q(-1), low + d * 0.42, q(-1), low], ["Z"]);
  return body;
}

function portrait(u, w = 150, h = 190, o = {}) {
  const pad = 22;
  const W = Math.round((w + pad * 2) * u);
  const H = Math.round((h + 40 + 48) * u);
  const R = new Relief(W, H);
  const cx = W / 2;
  const top = 38 * u;
  const p = pendantPath(cx, top, w * u, h * u);
  if (o.letter) {
    const [c1, c2] = o.cols || ["#5c0f22", "#a3234a"];
    const jl = C.jaal(24 * u, 40 * u);
    R.draw(p, {
      bevel: 2, depth: 0, gloss: 0.45, steps: 30, fill: (x, y) => {
        const q = Math.hypot((x - cx) / (w * u * 0.62), (y - top - h * u * 0.5) / (h * u * 0.6));
        return mix(hex(c2), hex(c1), clamp(q * 1.05)).map((c) => c * (1 + 0.16 * clamp(jl(x, y) * 0.5)));
      }
    });
    R.engrave((x, y) => jl(x, y) * 0.5, { path: p, gloss: 0.3 });
    for (const [a, l] of [[-46, 60], [46, 60], [-24, 74], [24, 74]])
      M.leaf(R, cx, top + h * u * 0.9, l * u, a, { w: 0.2 });
    M.lotus(R, cx, top + h * u * 0.88, 46 * u);
    for (const f of [-1, 1])
      M.bud(R, cx + f * 33 * u, top + h * u * 0.86, 38 * u, f * 20);
  }
  C.arch(R, p, { k: 0.5 * u, open: true, gap: 13 });
  if (o.crest === "kalgi")
    X2.kalgi(R, cx, top - 2 * u, 27 * u, 0.62 * u);
  else {
    M.lotus(R, cx, top - 1 * u, 21 * u);
    for (const f of [-1, 1])
      M.bud(R, cx + f * 20 * u, top - 4 * u, 13 * u, f * 56);
    R.gem(cx, top + 5 * u, 3.4 * u, 4.2 * u, RUBY);
  }
  for (const [dx, s, y] of [[0, 1, 0], [-0.36, 0.76, -0.045], [0.36, 0.76, -0.045]]) {
    const x = cx + dx * w * u, yy = top + h * u * (1 + y) + 16 * u;
    M.bead(R, x, yy, 2.4 * u * s, {});
    M.bead(R, x, yy + 5 * u * s, 3 * u * s, J.PEARL);
    R.draw(M.petal(0.38, 0.66, 0.5), {
      m: chain(T(x, yy + 7.6 * u * s), S(15 * u * s), T(0, 1)), bevel: 3 * u, depth: 0.9, fill: dx ? EMR : RUBY, gloss: 0.9, rim: { w: 1 * u }, shadow: { dx: 0, dy: 2 * u, r: 3 * u, a: 0.4 }
    });
    M.bead(R, x, yy + 25.4 * u * s, 2.3 * u * s, J.PEARL);
  }
  return R.shade({ alpha: true });
}

/** round-cornered cusped plate used by the armlet */
const plate = (cx, cy, a, b, k = 0.24) => {
  const r = Math.min(a, b) * k;
  return [
    ["M", cx - a + r, cy - b], ["L", cx + a - r, cy - b], ["C", cx + a - r, cy - b + r * 0.75, cx + a - r * 0.75, cy - b + r, cx + a, cy - b + r], ["L", cx + a, cy + b - r], ["C", cx + a - r * 0.75, cy + b - r, cx + a - r, cy + b - r * 0.75, cx + a - r, cy + b], ["L", cx - a + r, cy + b], ["C", cx - a + r, cy + b - r * 0.75, cx - a + r * 0.75, cy + b - r, cx - a, cy + b - r], ["L", cx - a, cy - b + r], ["C", cx - a + r * 0.75, cy - b + r, cx - a + r, cy - b + r * 0.75, cx - a + r, cy - b], ["Z"]
  ];
};

const rimmed = (R, p, u, c1, c2, o = {}) => {
  const jl = C.jaal(16 * u, 27 * u);
  R.draw(p, {
    bevel: 2, depth: 0, gloss: 0.4, steps: 24, fill: (x, y, d) => mix(hex(c1), hex(c2), smooth(0, 26 * u, d)).map((c) => c * (o.plain ? 1 : 1 + 0.1 * clamp(jl(x, y) * 0.5))), shadow: { dx: 0, dy: 6 * u, r: 9 * u, a: 0.6 }
  });
  R.mould(p, [-4 * u, 7.4 * u], (s) => {
    const r = s / u;
    return r < 1.4 ? C.gold(Math.sin(((r + 4) / 5.4) * PI) * 2.7 * u) : r < 5.6 ? { h: 0, metal: 0, col: hex(o.ch || "#7a1430"), gloss: 0.6 } : C.gold(Math.sin(((r - 5.6) / 1.8) * PI) * 0.9 * u);
  }, { shadow: { r: 4 * u, a: 0.5, dy: 3 * u } });
  const sd = R.lastSdf, W = R.w, H = R.h;
  const at = (x, y) => sd[clamp(Math.round(y), 0, H - 1) * W + clamp(Math.round(x), 0, W - 1)];
  const put = [];
  for (const [x0, y0] of flatten(p, K.I, 60)[0].flatMap((q, i, A) => {
    const n = A[(i + 1) % A.length];
    const L = Math.hypot(n[0] - q[0], n[1] - q[1]);
    const m = Math.max(1, Math.ceil(L / (2 * u)));
    return Array.from({ length: m }, (_, j) => [q[0] + ((n[0] - q[0]) * j) / m, q[1] + ((n[1] - q[1]) * j) / m]);
  })) {
    let x = x0, y = y0;
    for (let i = 0; i < 12; i++) {
      const s = at(x, y) - 3.5 * u;
      const gx = (at(x + 2, y) - at(x - 2, y)) / 4;
      const gy = (at(x, y + 2) - at(x, y - 2)) / 4;
      const g = Math.hypot(gx, gy) || 1;
      x -= ((s * gx) / g) * 0.7;
      y -= ((s * gy) / g) * 0.7;
    }
    if (put.every((q) => Math.hypot(q[0] - x, q[1] - y) > 5 * u))
      put.push([x, y]);
  }
  for (const [x, y] of put)
    M.bead(R, x, y, 1.6 * u, J.PEARL);
};

/** armlet (bajuband) that carries the date: day | number | month and year */
function armlet(u, W0 = 390) {
  const W = W0 * u, H = Math.round(176 * u), R = new Relief(W, H), cx = W / 2, cy = 84 * u;
  for (const f of [-1, 1]) {
    string(R, [[cx + f * 172 * u, cy - 9 * u], [cx + f * 200 * u, cy - 9 * u]], 3 * u);
    string(R, [[cx + f * 172 * u, cy + 9 * u], [cx + f * 200 * u, cy + 9 * u]], 3 * u);
    string(R, [[cx + f * 58 * u, cy], [cx + f * 80 * u, cy]], 3 * u);
    rimmed(R, plate(cx + f * 122 * u, cy, 50 * u, 33 * u, 0.36), u, "#06363a", "#0f6462");
  }
  rimmed(R, plate(cx, cy, 62 * u, 62 * u, 0.3), u, "#f0dcb4", "#fff8e8", { ch: "#0d4a48", plain: 1 });
  M.lotus(R, cx, cy - 58 * u, 24 * u);
  for (const f of [-1, 1])
    M.bud(R, cx + f * 22 * u, cy - 61 * u, 15 * u, f * 58);
  R.gem(cx, cy - 51 * u, 3.6 * u, 4.4 * u, RUBY);
  for (const [dx, s] of [[0, 1], [-30, 0.8], [30, 0.8]]) {
    const x = cx + dx * u, y = cy + 69 * u;
    M.bead(R, x, y, 2 * u, {});
    M.bead(R, x, y + 5 * u * s, 2.9 * u * s, J.PEARL);
    R.draw(M.petal(0.38, 0.66, 0.5), {
      m: chain(T(x, y + 7.2 * u * s), S(13 * u * s), T(0, 1)), bevel: 2.6 * u, depth: 0.9, fill: dx ? EMR : RUBY, gloss: 0.9, rim: { w: 1 * u }
    });
  }
  return R.shade({ alpha: true });
}

/** enamel drop for one countdown number, hung on pearls of length len */
function drop(u, len = 26, col = 0) {
  const w = 74, h = 96, W = (w + 14) * u, H = Math.round((h + len + 26) * u), R = new Relief(W, H), cx = W / 2;
  string(R, [[cx, 0], [cx, len * u]], 2.5 * u, 5);
  const y = (len + 3) * u;
  const p = [
    ["M", cx, y], ["C", cx + 4 * u, y + 12 * u, cx + 15 * u, y + 16 * u, cx + 24 * u, y + 25 * u], ["C", cx + 36 * u, y + 37 * u, cx + 37 * u, y + 52 * u, cx + 36 * u, y + 60 * u], ["C", cx + 34 * u, y + 82 * u, cx + 17 * u, y + 95 * u, cx, y + 95 * u], ["C", cx - 17 * u, y + 95 * u, cx - 34 * u, y + 82 * u, cx - 36 * u, y + 60 * u], ["C", cx - 37 * u, y + 52 * u, cx - 36 * u, y + 37 * u, cx - 24 * u, y + 25 * u], ["C", cx - 15 * u, y + 16 * u, cx - 4 * u, y + 12 * u, cx, y], ["Z"]
  ];
  rimmed(R, p, u, "#f0dcb4", "#fff8e8", { ch: col ? "#8a1734" : "#0d4a48", plain: 1 });
  M.bead(R, cx, y - 1 * u, 3.4 * u, {});
  M.bead(R, cx, y + 102 * u, 2.4 * u, {});
  M.bead(R, cx, y + 108 * u, 3.3 * u, J.PEARL);
  return R.shade({ alpha: true });
}

/** small divider: lotus with two gold tendrils and pearls */
function divider(u) {
  const W = 190 * u, H = 34 * u, R = new Relief(W, H), cx = W / 2, y = 25 * u;
  for (const f of [-1, 1]) {
    R.draw(M.ribbon(M.curve([
      [cx + f * 18 * u, y - 3 * u], [cx + f * 34 * u, y - 9 * u], [cx + f * 52 * u, y - 3 * u], [cx + f * 70 * u, y - 7 * u], [cx + f * 90 * u, y - 5 * u]
    ]), 1.9 * u, 0.7 * u), { bevel: 1.2 * u, depth: 1.2, metal: 1, shadow: { dx: 0, dy: 1 * u, r: 1.4 * u, a: 0.4 } });
    M.leaf(R, cx + f * 30 * u, y - 8 * u, 12 * u, f * 60, { w: 0.28, veins: 4 });
    M.leaf(R, cx + f * 46 * u, y - 5 * u, 10 * u, f * 125, { w: 0.28, veins: 4 });
    M.bud(R, cx + f * 60 * u, y - 4 * u, 11 * u, f * 66);
    for (let i = 0; i < 3; i++)
      M.bead(R, cx + f * (79 + i * 5) * u, y - 5.8 * u + i * 0.4 * u, (1.8 - i * 0.35) * u, J.PEARL);
  }
  M.lotus(R, cx, y, 19 * u);
  return R.shade({ alpha: true });
}

/** pearl swag that carries the countdown drops, or (wide) the desktop row of events */
function swag(u, W0, sag, r = 2.7, gems = 0) {
  const W = W0 * u, H = Math.round((sag + 40) * u), R = new Relief(W, H);
  const pts = cat(4 * u, W - 4 * u, sag * u, 200, 8 * u);
  string(R, pts, r * u, 9);
  if (gems)
    string(R, cat(4 * u, W - 4 * u, (sag - 16) * u, 200, 4 * u), r * 0.8 * u, 0);
  for (const x of [8 * u, W - 8 * u]) {
    J.blossom(R, x + (x < W / 2 ? 4 : -4) * u, 9 * u, 9 * u, 0, { pal: M.pink });
  }
  return R.shade({ alpha: true });
}

function medallion(u, r = 62) {
  const s = Math.round(r * 2.62 * u), R = new Relief(s, s);
  G.disc(R, s / 2, s / 2, r * u, { petals: 28 });
  G.ganesh(R, s / 2, s / 2 + r * u * 0.05, r * u * 0.478);
  return R.shade({ alpha: true });
}

export { swag, tile, lattice, rail, hem, haar, portrait, armlet, drop, divider, medallion };
