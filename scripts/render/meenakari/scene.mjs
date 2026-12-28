// The doorway with its open arch, and the peacocks, lamp and lotus that stand in front of it. u = px per css px.
import * as K from "./studio.mjs";
import * as M from "./motifs.mjs";
import * as J from "./jewels.mjs";
import * as C from "./compose.mjs";
import * as G from "./ganesh.mjs";
import { mor } from "./mor.mjs";
import * as X2 from "./crest.mjs";
import { Relief, hex, mix, fbm, clamp, T, S, Rot, chain, flatten } from "./studio.mjs";
const GROUND = ["#04282b", "#0f5f5e"];
const GAR = "#8a1734", EMR = "#0f5a42";

/** ground everywhere except the arch opening */
function wall(R, path, o) {
  const { w: W, h: H } = R;
  const outer = [["M", 0, 0], ["L", 0, H], ["L", W, H], ["L", W, 0], ["Z"]];
  const jl = C.jaal(o.P, o.Q);
  R.draw([...outer, ...path], {
    bevel: 1, depth: 0, gloss: 0.3, steps: 40, fill: (x, y) => {
      const n = fbm(x / (60 * o.u), y / (60 * o.u), 4), f = fbm(x / 5, y / 5, 2, 5);
      const v = 1.08 - 0.46 * Math.pow(Math.hypot((x - W / 2) / W, (y - H * 0.4) / H), 1.4);
      return mix(hex(GROUND[0]), hex(GROUND[1]), clamp(n * 0.7 + 0.22)).map((c) => c * v * (0.95 + 0.09 * f) * (1 + 0.4 * clamp(jl(x, y) * 0.5)));
    }
  });
  R.engrave(jl, { path: [...outer, ...path], gloss: 0.34 });
  if (!o.keep)
    R.occ = new Uint8Array(W * H);
}

const rectP = (x0, y0, x1, y1) => [["M", x0, y0], ["L", x1, y0], ["L", x1, y1], ["L", x0, y1], ["Z"]];

/** below this line only the hanging part of the belt is drawn, so the next section shows between the drops */
const cutBelow = (R, y) => {
  for (let i = Math.round(y) * R.w; i < R.w * R.h; i++) {
    R.a[i] = 0;
    R.sh[i] = 1;
    R.nx[i] = R.ny[i] = R.metal[i] = R.gl[i] = 0;
  }
};

/** kalash with lotus stems */
function kalash(R, x, y, s) {
  const sh = { dx: 0, dy: s * 0.03, r: s * 0.05, a: 0.55 };
  const m = chain(T(x, y), S(s));
  for (const [a, l] of [[-52, 0.62], [52, 0.62], [-28, 0.72], [28, 0.72], [0, 0.78]])
    M.leaf(R, x, y - s * 0.86, s * l, a, { w: 0.2 });
  R.puff("M-0.17 -0.78 C-0.26 -0.7 -0.5 -0.62 -0.5 -0.36 C-0.5 -0.14 -0.3 -0.04 -0.2 0 L0.2 0 C0.3 -0.04 0.5 -0.14 0.5 -0.36 C0.5 -0.62 0.26 -0.7 0.17 -0.78 Z", { m, high: s * 0.22, metal: 1, shadow: sh });
  R.draw("M-0.485 -0.44 C-0.3 -0.38 0.3 -0.38 0.485 -0.44 L0.49 -0.27 C0.3 -0.2 -0.3 -0.2 -0.49 -0.27 Z", { m, bevel: s * 0.03, depth: 0.6, fill: GAR, gloss: 0.8, rim: { w: Math.max(1, s * 0.016) } });
  for (let i = 0; i < 9; i++) {
    const t = i / 8, q = 2 * t - 1;
    M.bead(R, x + q * s * 0.43, y - s * (0.35 - 0.05 * (1 - q * q)), s * 0.022, J.PEARL);
  }
  R.draw("M-0.27 -0.88 C-0.1 -0.84 0.1 -0.84 0.27 -0.88 L0.24 -0.77 C0.1 -0.74 -0.1 -0.74 -0.24 -0.77 Z", { m, bevel: s * 0.04, depth: 1.2, metal: 1, shadow: sh });
  R.draw("M-0.24 -0.02 L0.24 -0.02 L0.29 0.07 L-0.29 0.07 Z", { m, bevel: s * 0.03, depth: 1.2, metal: 1, shadow: sh });
}

/** upright lotus plant, base centre x,y, height h, half width w */
function plant(R, x, y, h, w) {
  const st = (pts, a) => M.stem(R, pts, a, a * 0.55, { metal: 1 });
  const k = h / 300;
  for (const f of [-1, 1]) {
    st([[x, y], [x + f * w * 0.35, y - h * 0.22], [x + f * w * 0.62, y - h * 0.42], [x + f * w * 0.5, y - h * 0.58]], 5 * k);
    st([[x, y - h * 0.18], [x + f * w * 0.24, y - h * 0.5], [x + f * w * 0.42, y - h * 0.74], [x + f * w * 0.36, y - h * 0.84]], 4 * k);
    for (const [t, L, a] of [[0.12, 0.17, 62], [0.24, 0.19, 118], [0.36, 0.2, 24], [0.5, 0.16, 96], [0.66, 0.15, 48], [0.8, 0.12, 80]])
      M.leaf(R, x + f * w * (0.1 + 0.55 * Math.sin(t * 2.2)), y - h * t, h * L, f * a, { w: 0.25, veins: 6 });
  }
  st([[x, y], [x - w * 0.03, y - h * 0.4], [x + w * 0.02, y - h * 0.8]], 5 * k);
  for (const f of [-1, 1]) {
    M.lotus(R, x + f * w * 0.58, y - h * 0.55, h * 0.125, f * 14);
    M.bud(R, x + f * w * 0.36, y - h * 0.8, h * 0.14, f * 10);
  }
  for (const f of [-1, 1])
    M.leaf(R, x, y - h * 0.6, h * 0.17, f * 48, { w: 0.25 });
  M.lotus(R, x, y - h * 0.8, h * 0.17);
  M.bud(R, x, y - h * 0.32, h * 0.13, 0);
}

const border = (R, a, w, o = {}) => {
  const { w: W, h: H } = R;
  const p = `M${a} ${a} L${W - a} ${a} L${W - a} ${H - (o.b ?? a)} L${a} ${H - (o.b ?? a)} Z`;
  R.mould(p, [0, w], (s) => ({ h: Math.sin((s / w) * Math.PI) * w * 0.45, metal: 1 }), { shadow: { r: w * 0.7, a: 0.5, dy: w * 0.4 } });
};

/** capital that carries the arch: petals, pearl line, abacus. x = centre of the moulding */
function capital(R, x, y, w, u) {
  const sh = { dx: 0, dy: 2.5 * u, r: 3.5 * u, a: 0.55 };
  const n = 5;
  for (let i = 0; i < n; i++) {
    const q = (i / (n - 1)) * 2 - 1;
    R.draw(M.petal(0.34, 0.5, 0.25), {
      m: chain(T(x + q * w * 0.33, y - 1 * u), Rot(180 - q * 10), S(w * 0.3)), bevel: 2 * u, depth: 0.8, fill: (a, b) => M.pink(clamp(-b * 1.05)), gloss: 0.4, rim: { w: Math.max(1, 0.8 * u) }, shadow: sh
    });
  }
  R.draw(`M${x - w * 0.5} ${y - 9 * u} L${x + w * 0.5} ${y - 9 * u} L${x + w * 0.43} ${y + 1.5 * u} L${x - w * 0.43} ${y + 1.5 * u} Z`, { bevel: 3 * u, depth: 1.2, metal: 1, shadow: sh });
  R.draw(`M${x - w * 0.54} ${y - 13 * u} L${x + w * 0.54} ${y - 13 * u} L${x + w * 0.54} ${y - 8 * u} L${x - w * 0.54} ${y - 8 * u} Z`, { bevel: 2 * u, depth: 1.3, metal: 1, shadow: sh });
  const k = Math.round(w / (4.6 * u));
  for (let i = 0; i < k; i++)
    M.bead(R, x - w * 0.44 + ((i + 0.5) / k) * w * 0.88, y - 3.6 * u, 1.75 * u, J.PEARL);
}

/** Ganesh pendant on a pearl chain. */
function pendant(R, x, y0, r, chainLen) {
  const n = Math.max(1, Math.round(chainLen / (r * 0.15)));
  for (let i = 0; i < n; i++)
    M.bead(R, x, y0 + (i + 0.5) * (chainLen / n), r * (i % 4 === 3 ? 0.085 : 0.062), i % 4 === 3 ? {} : J.PEARL);
  const cy = y0 + chainLen + r * 1.22;
  G.disc(R, x, cy, r, { petals: 24 });
  G.ganesh(R, x, cy + r * 0.05, r * 0.478);
  return cy;
}

function opening(kind, W, H, u) {
  return kind === "mobile" ? { cx: W / 2, top: 84 * u, spring: 262 * u, hw: 148 * u, n: 4, o: { bulge: 0.36, shoulder: 0.85 } } : { cx: W / 2, top: 92 * u, spring: 430 * u, hw: 452 * u, n: 5, o: { bulge: 0.42, shoulder: 0.87 } };
}

/** peacocks and lotus pond in front of the frieze */
function figures(R, mob, cx, H, u) {
  if (mob) {
    X2.samai(R, cx, H - 88 * u, 106 * u, u);
    for (const f of [-1, 1])
      mor(R, chain(T(cx + f * 91 * u, H - 110 * u), S(-f * 96 * u, 96 * u)), 96 * u, { fringe: 23 });
    for (const f of [-1, 1]) {
      M.leaf(R, cx + f * 22 * u, H - 84 * u, 30 * u, f * 78, { w: 0.26, veins: 5 });
      M.lotus(R, cx + f * 27 * u, H - 82 * u, 15 * u, f * 6);
    }
    M.lotus(R, cx, H - 80 * u, 17 * u);
  }
  else {
    X2.samai(R, cx, H - 115 * u, 150 * u, 1.1 * u);
    for (const f of [-1, 1])
      mor(R, chain(T(cx + f * 318 * u, H - 148 * u), S(-f * 168 * u, 168 * u)), 168 * u, { fringe: 25 });
    for (const f of [-1, 1]) {
      for (const [x, r, a] of [[118, 52, 3], [58, 44, 2]])
        C.pad(R, cx + f * x * u, H - 116 * u, r * u, f * a);
      M.bud(R, cx + f * 132 * u, H - 120 * u, 44 * u, f * 20);
      M.lotus(R, cx + f * 94 * u, H - 116 * u, 36 * u, f * 7);
      M.lotus(R, cx + f * 40 * u, H - 112 * u, 25 * u, f * 4);
    }
    M.lotus(R, cx, H - 108 * u, 27 * u);
  }
}

/** part "door": the doorway, 1000 css px high so that it can hang from the top on every screen. part "figures": what stands in front, 844 or 1000 high */
function frame(kind, u, part) {
  const mob = kind === "mobile";
  const W = Math.round((mob ? 390 : 1440) * u), H = Math.round((mob && part !== "door" ? 844 : 1000) * u);
  const A = opening(kind, W, H, u);
  const { cx } = A;
  const path = M.archPath(cx, A.top, A.spring, A.hw, H + 40 * u, A.n, A.o);
  const R = new Relief(W, H);
  if (part === "figures") {
    figures(R, mob, cx, H, u);
    return R.shade({ alpha: true });
  }
  wall(R, path, { P: (mob ? 32 : 44) * u, Q: (mob ? 54 : 76) * u, u });
  const k = (mob ? 0.9 : 1.15) * u, jo = { P: (mob ? 32 : 44) * u, Q: (mob ? 54 : 76) * u, u, keep: 1 };
  for (const f of [1, -1])
    X2.mandala(R, f > 0 ? (mob ? 14 : 166) * u : W - (mob ? 14 : 166) * u, (mob ? 14 : 26) * u, (mob ? 113 : 222) * u, mob ? u : 1.45 * u, { arc: f > 0 ? [80, 190] : [170, 280] });
  wall(R, mob ? rectP(13 * u, 13 * u, W - 13 * u, H + 60 * u) : rectP(160 * u, 20 * u, W - 160 * u, H + 60 * u), jo);
  if (mob) {
    border(R, 5 * u, 3.6 * u, { b: -40 * u });
    border(R, 11 * u, 1.6 * u, { b: -40 * u });
  }
  C.arch(R, path, { k, open: true });
  const outer = flatten(path, K.I, 40)[0].filter((p) => p[1] < H);
  const m0 = 14 * u;
  if (mob) {
    for (const f of [1, -1]) {
      const X = (x) => (f > 0 ? x * u : W - x * u);
      J.blossom(R, X(137), 32 * u, 11.5 * u, 10);
      J.blossom(R, X(33), 158 * u, 12.5 * u, 24);
      X2.stoneLine(R, X(20.9), 292 * u, H - 92 * u, 0.72 * u);
    }
    X2.kalgi(R, cx, 84 * u, 56 * u, u);
    const reg = [
      ["M", m0, m0], ["L", W - m0, m0], ["L", W - m0, 292 * u], ["L", W - 40 * u, 292 * u], ...outer.slice().reverse().filter((p) => p[1] < 292 * u).map((p) => ["L", ...p]), ["L", 40 * u, 292 * u], ["L", m0, 292 * u], ["Z"]
    ];
    C.fill(R, reg, {
      seed: 4, max: 190, k: u / 2, min: 2.3 * u, angle: (x, y) => {
        const l = x < cx;
        const a = Math.atan2(y - 75 * u, (l ? x : W - x) - 65 * u) * 57.3;
        return (l ? 1 : -1) * (a + 40);
      }
    });
    for (const f of [-1, 1])
      capital(R, cx + f * (A.hw + 11 * k), A.spring + 8 * u, 52 * k / u * u * 1.02, u);
    const cu = M.archCusps(cx, A.top, A.spring, A.hw, A.n, A.o);
    const drop = [[4, 31, 50], [6, 24, 32]];
    for (const [i, s, st] of drop)
      for (const q of [0, 1]) {
        const [x, y] = cu[i + q];
        J.jhumka(R, x, y + 5 * u, s * u, { strand: st * u, a: i === 4 ? GAR : EMR, b: i === 4 ? EMR : GAR });
      }
    pendant(R, cx, 106 * u, 41 * u, 16 * u);
    cutBelow(R, H - 62 * u);
  }
  else {
    // spandrels
    for (const f of [1, -1]) {
      const X = (x) => (f > 0 ? x * u : W - x * u), A2 = (a) => (f > 0 ? a : 180 - a);
      J.scroll(R, X(446), 62 * u, 36 * u, A2(150), f, { flower: "blossom", fr: 27 * u, leaves: 7, w: 3.2 * u });
      J.scroll(R, X(546), 45 * u, 23 * u, A2(140), f, { flower: "pink", fr: 18 * u, leaves: 5, w: 2.4 * u });
      J.scroll(R, X(203), 298 * u, 34 * u, A2(40), f, { flower: "blossom", fr: 25 * u, leaves: 7, w: 3 * u });
      J.blossom(R, X(197), 372 * u, 21 * u, 14, { pal: M.pink });
    }
    X2.kalgi(R, cx, 101 * u, 69 * u, 1.25 * u);
    const px = 160 * u, pt = 20 * u, pb = H - 104 * u;
    const pan = `M${px} ${pt} L${W - px} ${pt} L${W - px} ${pb + 40 * u} L${px} ${pb + 40 * u} Z`;
    R.mould(pan, [-2.5 * u, 6 * u], (s) => {
      const r = s / u;
      return r < 2.6 ? C.gold(Math.sin(((r + 2.5) / 5.1) * Math.PI) * 2.6 * u) : r < 4.4 ? { h: 0, metal: 0, col: hex("#8a1734"), gloss: 0.6 } : C.gold(Math.sin(((r - 4.4) / 1.6) * Math.PI) * 0.9 * u);
    }, { shadow: { r: 5 * u, a: 0.5, dy: 3 * u } });
    for (const f of [1, -1]) {
      const X = (x) => (f > 0 ? x * u : W - x * u);
      const bx = 196;
      const ys = [452, 520, 588, 656, 724, 792, 860];
      const pts = ys.map((y, i) => [X(bx + (i % 2 ? 9 : -9)), y * u]);
      M.stem(R, [[X(196), 380 * u], ...pts, [X(196), 900 * u]], 3 * u, 3 * u, { metal: 1 });
      ys.forEach((y, i) => {
        J.blossom(R, X(bx + (i % 2 ? -4 : 4)), y * u, (i % 2 ? 19 : 16) * u, i * 25, i % 2 ? {} : { pal: M.pink });
      });
    }
    const colX = cx - A.hw - 34 * k;
    const low = pb;
    const inn = 8 * u;
    const reg = [
      ["M", px + inn, pt + inn], ["L", W - px - inn, pt + inn], ["L", W - px - inn, low], ["L", 2 * cx - colX, low], ...outer.slice().reverse().filter((p) => p[1] < low).map((p) => ["L", ...p]), ["L", colX, low], ["L", px + inn, low], ["Z"]
    ];
    C.fill(R, reg, {
      seed: 9, max: 420, k: u, min: 3.2 * u, angle: (x, y) => {
        const l = x < cx;
        const a = y > 420 * u ? (Math.sin(y / (34 * u)) > 0 ? -30 : -150) : Math.atan2(y - 110 * u, (l ? x : W - x) - 306 * u) * 57.3;
        return (l ? 1 : -1) * (a + 40);
      }
    });
    for (const f of [-1, 1])
      capital(R, cx + f * (A.hw + 11 * k), A.spring + 10 * u, 56 * k, 1.25 * u);
    const cu = M.archCusps(cx, A.top, A.spring, A.hw, A.n, A.o);
    for (const [i, s, st] of [[4, 54, 104], [6, 46, 74], [8, 38, 44]])
      for (const q of [0, 1]) {
        const [x, y] = cu[i + q];
        J.jhumka(R, x, y + 7 * u, s * u, { strand: st * u, a: i === 6 ? EMR : GAR, b: i === 6 ? GAR : EMR });
      }
    pendant(R, cx, 122 * u, 62 * u, 26 * u);
    cutBelow(R, H - 82 * u);
  }
  return R.shade({ alpha: true });
}

export { figures, frame, kalash, plant };
