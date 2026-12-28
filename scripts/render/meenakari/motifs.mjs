// Original motifs, all drawn from formulas: lotus, bud, leaves, vine, paisley, multifoil arch.
import * as K from "./relief.mjs";
import { T, S, Rot, chain, hex, ramp, smooth, clamp } from "./relief.mjs";

/** pointed petal, base at 0,0, tip at 0,-1, half width w; ogee tip */
const petal = (w, belly = 0.45, tip = 0.16) => `M0 0 C${w * 0.62} ${-0.04} ${w * 1.08} ${-belly * 0.62} ${w} ${-belly} C${w * 0.93} ${-belly - 0.26} ${w * tip} ${-0.84} 0 -1 C${-w * tip} ${-0.84} ${-w * 0.93} ${-belly - 0.26} ${-w} ${-belly} C${-w * 1.08} ${-belly * 0.62} ${-w * 0.62} ${-0.04} 0 0 Z`;

const petalFill = (w, r, streak = 0.1, n = 11) => (u, v) => {
  const t = clamp(-v), a = Math.abs(u) / w;
  const c = r(clamp(t * 0.92 + a * a * 0.16));
  const s = Math.sin((u / w) * n * (1.25 - 0.5 * t) * 2) * 0.5 + 0.5;
  const k = 1 - streak * s * smooth(0.02, 0.35, t) * (1 - smooth(0.9, 1, t));
  return [c[0] * k, c[1] * k * 0.995, c[2] * k];
};
const pink = ramp([[0, "#fff6ea"], [0.3, "#fbdcd6"], [0.58, "#f0a4ae"], [0.82, "#d8587c"], [1, "#a82455"]]);
const pinkDeep = ramp([[0, "#f7d9cf"], [0.3, "#eeaab0"], [0.6, "#d86a88"], [1, "#8d1d4b"]]);
const cream = ramp([[0, "#fffdf4"], [0.45, "#fdf0d8"], [0.8, "#f3d3b0"], [1, "#dd9f86"]]);
const green = ramp([[0, "#0c3a2a"], [0.4, "#17573d"], [0.75, "#2f7d55"], [1, "#6aa676"]]);

/** Side-view lotus in full bloom, centre of the base at 0,0, radius r. */
function lotus(R, x, y, r, rot = 0, o = {}) {
  const pal = o.pal || pink, back = o.back || pinkDeep, rim = o.rim ?? Math.max(0.9, r * 0.013);
  const M = (a, l, ox = 0, oy = 0) => chain(T(x, y), Rot(rot), S(r), T(ox, oy), Rot(a), S(l));
  const sh = { dx: r * 0.01, dy: r * 0.03, r: r * 0.05, a: 0.42 };
  const P = (a, l, w, p, b, ox, oy) => R.draw(petal(w, b), {
    m: M(a, l, ox, oy), bevel: r * w * l * 0.75, depth: 0.55, profile: "round", fill: petalFill(w, p), rim: { w: rim }, gloss: 0.12, shadow: sh, bump: (u) => -Math.exp(-(u * u) / (0.02 * w)) * r * 0.012
  });
  // calyx leaves
  for (const a of [-112, 112, -96, 96])
    R.draw(petal(0.17, 0.4), {
      m: M(a, 0.78), bevel: r * 0.09, depth: 0.7, fill: (u, v) => green(clamp(-v * 0.9 + 0.1)), rim: { w: rim }, shadow: sh
    });
  for (const a of [-84, 84, -68, 68])
    P(a, a % 84 ? 0.98 : 0.94, 0.2, back, 0.5);
  for (const a of [-50, -30, -10, 10, 30, 50])
    P(a, 1.0, 0.2, back, 0.5);
  for (const a of [-76, 76])
    P(a, 0.82, 0.22, pal, 0.5);
  for (const a of [-58, 58, -40, 40, -20, 20, 0])
    P(a, 0.9, 0.215, pal, 0.5);
  for (const a of [-48, 48, -28, 28])
    P(a, 0.7, 0.24, pal, 0.5);
  for (const a of [-13, 13])
    P(a, 0.66, 0.24, pal, 0.5);
  P(0, 0.52, 0.27, pal, 0.5);
  return R;
}

function bud(R, x, y, r, rot = 0, o = {}) {
  const pal = o.pal || pink;
  const rim = Math.max(0.8, r * 0.02);
  const M = (a, l) => chain(T(x, y), Rot(rot), S(r), Rot(a), S(l));
  const sh = { dx: 1, dy: r * 0.04, r: r * 0.07, a: 0.4 };
  for (const [a, l, w] of [[-15, 0.93, 0.2], [15, 0.93, 0.2], [0, 1, 0.23], [-8, 0.8, 0.18], [8, 0.8, 0.18]])
    R.draw(petal(w, 0.42), { m: M(a, l), bevel: r * w * 0.8, depth: 0.7, fill: petalFill(w, pal), rim: { w: rim }, shadow: sh });
  for (const a of [-30, 30, 0])
    R.draw(petal(0.13, 0.4), {
      m: M(a, a ? 0.5 : 0.42), bevel: r * 0.07, depth: 0.8, fill: (u, v) => green(clamp(-v + 0.05)), rim: { w: rim }, shadow: sh
    });
  return R;
}

/** pointed leaf with a mid rib and side veins */
function leaf(R, x, y, l, rot, o = {}) {
  const w = o.w ?? 0.24, pal = o.pal || green;
  const veins = o.veins ?? 9;
  return R.draw(petal(w, o.belly ?? 0.42, 0.2), {
    m: chain(T(x, y), Rot(rot), S(l * (o.flip ? -1 : 1), l)), bevel: l * w * 0.8, depth: 0.75, gloss: 0.25, fill: (u, v) => {
      const t = clamp(-v), a = Math.abs(u) / w;
      const s = Math.abs((((t * veins - a * 2.2) % 1) + 1) % 1 - 0.5) * 2;
      const c = pal(clamp(0.28 + t * 0.35 + (u > 0 ? 0.13 : -0.05) - 0.16 * smooth(0.75, 1, s) + 0.35 * smooth(0.06, 0, a)));
      return c;
    }, bump: (u) => -Math.exp(-(u * u) / (0.0022)) * l * 0.02, rim: { w: o.rim ?? Math.max(0.8, l * 0.018) }, shadow: { dx: 1, dy: l * 0.04, r: l * 0.05, a: 0.45 }
  });
}

/** tapered stem along a list of points (Catmull-Rom), as a filled ribbon */
function curve(pts, n = 14) {
  const out = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
    for (let k = 0; k < n; k++) {
      const t = k / n, t2 = t * t, t3 = t2 * t;
      out.push([0, 1].map((q) => 0.5 * (2 * p1[q] + (p2[q] - p0[q]) * t + (2 * p0[q] - 5 * p1[q] + 4 * p2[q] - p3[q]) * t2 + (3 * p1[q] - p0[q] - 3 * p2[q] + p3[q]) * t3)));
    }
  }
  out.push(pts[pts.length - 1]);
  return out;
}

function ribbon(c, w0, w1) {
  const L = [], Rr = [];
  for (let i = 0; i < c.length; i++) {
    const a = c[Math.max(0, i - 1)], b = c[Math.min(c.length - 1, i + 1)];
    const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1;
    const w = (w0 + (w1 - w0) * (i / (c.length - 1))) / 2;
    L.push([c[i][0] - (dy / l) * w, c[i][1] + (dx / l) * w]);
    Rr.push([c[i][0] + (dy / l) * w, c[i][1] - (dx / l) * w]);
  }
  const p = [...L, ...Rr.reverse()];
  return [["M", ...p[0]], ...p.slice(1).map((q) => ["L", ...q]), ["Z"]];
}

function stem(R, pts, w0, w1, o = {}) {
  const c = curve(pts);
  R.draw(ribbon(c, w0, w1), {
    bevel: Math.max(1.4, w0 * 0.5), depth: o.depth ?? 1.1, fill: o.fill || (() => hex("#1f6245")), metal: o.metal ?? 0, gloss: 0.3, shadow: { dx: 1, dy: w0 * 0.6, r: w0 * 0.8, a: 0.45 }
  });
  return c;
}

/** spiral tendril in gold */
function tendril(R, x, y, r, rot, dir = 1, w = 2.4) {
  const p = [];
  for (let i = 0; i <= 26; i++) {
    const t = i / 26, a = t * Math.PI * 2.9, q = r * Math.pow(1 - t, 1.25);
    p.push([r - Math.cos(a) * q * 1 - (r - q) * 0.0, dir * Math.sin(a) * q * 0.95]);
  }
  const m = chain(T(x, y), Rot(rot));
  const c = p.map(([a, b]) => K.ap(m, a, b));
  R.draw(ribbon(c, w, w * 0.45), { bevel: w * 0.6, depth: 1.4, metal: 1, shadow: { dx: 1, dy: 2, r: 2.5, a: 0.5 } });
  const e = c[c.length - 1];
  bead(R, e[0], e[1], w * 1.05);
}

const circ = (r) => {
  const k = 0.5523 * r;
  return `M0 ${-r} C${k} ${-r} ${r} ${-k} ${r} 0 C${r} ${k} ${k} ${r} 0 ${r} C${-k} ${r} ${-r} ${k} ${-r} 0 C${-r} ${-k} ${-k} ${-r} 0 ${-r} Z`;
};

function bead(R, x, y, r, o = {}) {
  return R.draw(circ(r), {
    m: T(x, y), bevel: r, depth: 1.5, metal: o.metal ?? 1, fill: o.fill || "#ffffff", gloss: o.gloss ?? 0.6, shadow: { dx: r * 0.1, dy: r * 0.45, r: r * 0.5, a: 0.5 }
  });
}

/** Multifoil (cusped) arch from left spring to right spring. cx centre, top apex y, spring y, half width hw, n foils a side */
function archPath(cx, top, spring, hw, bottom, n = 4, o = {}) {
  const rise = spring - top;
  const base = (t) => {
    const a = t * Math.PI * 0.5;
    return [cx - hw * Math.pow(Math.cos(a), 0.9), spring - rise * 0.8 * Math.sin(a) - rise * 0.2 * Math.pow(t, 3.2)];
  };
  const cuts = [];
  for (let i = 0; i <= n; i++)
    cuts.push(base(Math.pow(i / n, 0.93) * (o.shoulder ?? 0.86)));
  const left = [["M", cx - hw, bottom], ["L", ...cuts[0]]];
  const segs = [];
  const bulge = o.bulge ?? 0.46;
  for (let i = 0; i < n; i++) {
    const a = cuts[i], b = cuts[i + 1];
    const dx = b[0] - a[0], dy = b[1] - a[1];
    const nx = dy, ny = -dx;
    const q = bulge;
    segs.push([a[0] + dx * 0.08 + nx * q, a[1] + dy * 0.08 + ny * q, b[0] - dx * 0.08 + nx * q, b[1] - dy * 0.08 + ny * q, b[0], b[1]]);
  }
  const last = cuts[n];
  segs.push([
    last[0] + (cx - last[0]) * 0.1, last[1] - (last[1] - top) * 0.62, cx - (cx - last[0]) * 0.16, top + (last[1] - top) * 0.42, cx, top
  ]);
  for (const s of segs)
    left.push(["C", ...s]);
  // mirrored right side
  const pts = [cuts[0], ...segs.map((s) => [s[4], s[5]])];
  const mir = (x) => 2 * cx - x;
  const right = [];
  for (let i = segs.length - 1; i >= 0; i--) {
    const s = segs[i], from = pts[i];
    right.push(["C", mir(s[2]), s[3], mir(s[0]), s[1], mir(from[0]), from[1]]);
  }
  return [...left, ...right, ["L", mir(cx - hw), bottom], ["Z"]];
}

const archCusps = (cx, top, spring, hw, n = 4, o = {}) => {
  const rise = spring - top;
  const out = [];
  for (let i = 0; i <= n; i++) {
    const t = Math.pow(i / n, 0.93) * (o.shoulder ?? 0.86), a = t * Math.PI * 0.5;
    const x = cx - hw * Math.pow(Math.cos(a), 0.9);
    const y = spring - rise * 0.8 * Math.sin(a) - rise * 0.2 * Math.pow(t, 3.2);
    out.push([x, y], [2 * cx - x, y]);
  }
  return out;
};

export { archCusps, petal, petalFill, lotus, bud, leaf, stem, curve, ribbon, tendril, bead, circ, archPath, pink, pinkDeep, cream, green };
