// Ganesh medallion: a gold repousse face with crown, drawn from scratch. Trunk turns to his left (viewer's right).
import * as K from "./sculpt.mjs";
import * as M from "./motifs.mjs";
import { T, S, Rot, chain, hex, mix, smooth, clamp, ap } from "./sculpt.mjs";

const mir = (d) => {
  const c = K.parse(d);
  return c.map((q) => (q[0] === "Z" ? q : [q[0], ...q.slice(1).map((v, i) => (i % 2 ? v : -v))]));
};
const EAR = "M-0.48 -0.42 C-0.66 -0.74 -1.06 -0.82 -1.28 -0.58 C-1.5 -0.32 -1.42 0.08 -1.2 0.34 C-1.12 0.46 -1.03 0.54 -0.96 0.46 C-0.93 0.58 -0.8 0.6 -0.76 0.46 C-0.71 0.54 -0.6 0.5 -0.58 0.36 C-0.5 0.26 -0.46 0.06 -0.5 -0.08 Z";
const EAR_IN = "M-0.6 -0.36 C-0.74 -0.6 -1.02 -0.66 -1.18 -0.48 C-1.34 -0.28 -1.28 0.02 -1.12 0.22 C-1.04 0.33 -0.97 0.33 -0.92 0.26 C-0.86 0.35 -0.77 0.33 -0.74 0.24 C-0.68 0.28 -0.62 0.24 -0.61 0.14 C-0.57 0.02 -0.57 -0.14 -0.6 -0.36 Z";
const HEAD = "M0 -0.72 C0.22 -0.86 0.52 -0.76 0.59 -0.46 C0.65 -0.24 0.64 -0.02 0.56 0.15 C0.49 0.31 0.37 0.39 0.28 0.5 C0.2 0.6 0.1 0.64 0 0.64 C-0.1 0.64 -0.2 0.6 -0.28 0.5 C-0.37 0.39 -0.49 0.31 -0.56 0.15 C-0.64 -0.02 -0.65 -0.24 -0.59 -0.46 C-0.52 -0.76 -0.22 -0.86 0 -0.72 Z";

function ganesh(R, x, y, s) {
  const m = chain(T(x, y), S(s));
  const sh = (k = 1) => ({ dx: 0, dy: s * 0.035 * k, r: s * 0.045 * k, a: 0.6 });
  const rim = Math.max(1, s * 0.018);
  const at = (a, b) => ap(m, a, b);
  const bd = (a, b, r, q) => M.bead(R, ...at(a, b), s * r, q);
  // ears
  for (const f of [0, 1]) {
    const E = f ? mir(EAR) : EAR, N = f ? mir(EAR_IN) : EAR_IN;
    const sx = f ? -1 : 1;
    R.puff(E, {
      m, high: s * 0.16, metal: 1, shadow: sh(1.2), bump: (u, v) => {
        const a = Math.atan2(v + 0.12, u * sx + 0.42);
        return Math.sin(a * 26) * s * 0.0035;
      }
    });
    R.puff(N, {
      m, high: s * 0.05, metal: 0, gloss: 0.45, rim: { w: rim * 1.5 }, fill: (u, v) => {
        const X = u * sx, r = Math.hypot(X + 0.5, v + 0.1);
        const a = Math.atan2(v + 0.12, X + 0.42);
        const b = Math.sin(a * 30) * 0.5 + 0.5;
        return mix(hex("#7a1531"), hex("#c33a5c"), clamp(r * 0.9 - 0.12)).map((q) => q * (0.8 + 0.28 * b));
      }, bump: (u, v) => Math.sin(Math.atan2(v + 0.12, u * sx + 0.42) * 30) * s * 0.0045
    });
    // ear drop
    const ex = f ? 0.98 : -0.98;
    R.draw(M.circ(0.05), { m: chain(m, T(ex, 0.52)), bevel: s * 0.03, depth: 1.2, metal: 1, shadow: sh(0.6) });
    R.gem(...at(ex, 0.62), s * 0.036, s * 0.044, "#0f6a4b");
    bd(ex, 0.72, 0.026, { metal: 0, fill: "#fff4e0", gloss: 1 });
  }
  // crown, behind the head band
  const plaque = (cx, cy, l, w, rot, col) => {
    const mm = chain(m, T(cx, cy), Rot(rot), S(l));
    R.draw(M.petal(w, 0.4, 0.24), {
      m: mm, bevel: s * l * w * 0.55, depth: 1, metal: 1, shadow: sh(), bump: (u, v) => Math.sin(Math.hypot(u, v + 0.42) * 44) * s * 0.004
    });
    R.draw(M.petal(w * 0.62, 0.4, 0.24), {
      m: chain(mm, T(0, -0.1), S(0.76)), bevel: s * l * w * 0.3, depth: 0.7, fill: col, gloss: 0.5, rim: { w: rim }
    });
  };
  plaque(-0.5, -0.5, 0.52, 0.3, -30, "#0f5a42");
  plaque(0.5, -0.5, 0.52, 0.3, 30, "#0f5a42");
  plaque(-0.27, -0.56, 0.78, 0.27, -14, "#8a1734");
  plaque(0.27, -0.56, 0.78, 0.27, 14, "#8a1734");
  plaque(0, -0.56, 1.02, 0.27, 0, "#0f5a42");
  M.lotus(R, ...at(0, -0.84), s * 0.17, 0, { rim: Math.max(0.6, s * 0.006) });
  R.gem(...at(0, -1.12), s * 0.05, s * 0.062, "#a3163a");
  R.gem(...at(-0.335, -0.86), s * 0.04, s * 0.05, "#0f7a56", { rot: -14 });
  R.gem(...at(0.335, -0.86), s * 0.04, s * 0.05, "#0f7a56", { rot: 14 });
  R.gem(...at(-0.615, -0.69), s * 0.032, s * 0.04, "#a3163a", { rot: -30 });
  R.gem(...at(0.615, -0.69), s * 0.032, s * 0.04, "#a3163a", { rot: 30 });
  R.draw(M.circ(0.06), { m: chain(m, T(0, -1.6)), bevel: s * 0.05, depth: 1.3, metal: 1, shadow: sh(0.6) });
  R.draw(M.petal(0.34, 0.42), { m: chain(m, T(0, -1.63), S(0.17)), bevel: s * 0.03, depth: 1.2, metal: 1, shadow: sh(0.6) });
  // head
  R.puff(HEAD, {
    m, high: s * 0.34, metal: 1, shadow: sh(1.4), bump: (u, v) => {
      let h = 0;
      for (const c of [-0.3, 0.3])
        h += Math.exp(-((u - c) * (u - c) + (v + 0.42) * (v + 0.42)) / 0.05) * 0.035;
      for (const c of [-0.37, 0.37])
        h += Math.exp(-((u - c) * (u - c) + (v - 0.17) * (v - 0.17)) / 0.022) * 0.03;
      for (const c of [-0.33, 0.33])
        h -= Math.exp(-((u - c) * (u - c) / 0.026 + (v + 0.05) * (v + 0.05) / 0.008)) * 0.035;
      return h * s;
    }
  });
  // tusks
  const TU = "M-0.17 0.36 C-0.2 0.52 -0.34 0.7 -0.56 0.72 C-0.52 0.62 -0.44 0.52 -0.39 0.34 Z";
  R.puff(TU, {
    m, high: s * 0.07, fill: (u, v) => mix(hex("#fff8e6"), hex("#e2c691"), clamp((v - 0.3) * 0.5)), gloss: 0.7, shadow: sh(), rim: { w: rim * 0.7 }
  });
  R.puff(mir("M-0.17 0.36 C-0.2 0.48 -0.28 0.58 -0.38 0.61 C-0.42 0.58 -0.41 0.46 -0.39 0.34 Z"), { m, high: s * 0.07, fill: "#f6e7c4", gloss: 0.7, shadow: sh(), rim: { w: rim * 0.7 } });
  // trunk
  const ax = M.curve([
    [0, -0.3], [0, -0.02], [0, 0.3], [-0.03, 0.62], [-0.07, 0.92], [0.02, 1.2], [0.25, 1.32], [0.46, 1.2], [0.49, 0.98], [0.37, 0.87], [0.27, 0.95]
  ], 12);
  const rad = K.ramp([
    [0, [0.13, 0, 0]], [0.12, [0.19, 0, 0]], [0.3, [0.235, 0, 0]], [0.5, [0.2, 0, 0]], [0.7, [0.155, 0, 0]], [0.86, [0.115, 0, 0]], [1, [0.075, 0, 0]]
  ]);
  const tp = ax.map(([a, b], i) => [...at(a, b), s * rad(i / (ax.length - 1))[0]]);
  R.tube(tp, {
    over: true, metal: 1, flat: 0.82, shadow: sh(1.3), fade: (t) => smooth(0.02, 0.2, t), ring: (l, t, q) => {
      const p = l / (s * 0.085);
      const g = Math.pow(Math.abs(Math.sin(p * Math.PI)), 0.5);
      return g * s * 0.016 * smooth(0.22, 0.34, t) * (1 - 0.5 * q * q);
    }
  });
  // tilak
  R.draw("M-0.17 -0.36 C-0.16 -0.16 -0.08 -0.09 0 -0.09 C0.08 -0.09 0.16 -0.16 0.17 -0.36 L0.115 -0.36 C0.105 -0.21 0.06 -0.15 0 -0.15 C-0.06 -0.15 -0.105 -0.21 -0.115 -0.36 Z", { m, bevel: s * 0.02, depth: 0.8, fill: "#fff3da", gloss: 0.5, rim: { w: rim * 0.6 } });
  R.draw(M.petal(0.2, 0.36), {
    m: chain(m, T(0, -0.17), S(0.26)), bevel: s * 0.03, depth: 0.9, fill: "#a3163a", gloss: 0.8, rim: { w: rim * 0.7 }
  });
  // eyes
  for (const f of [-1, 1]) {
    const e = chain(m, T(0.335 * f, -0.02), Rot(9 * f), S(f, 1));
    R.draw("M-0.15 0.012 C-0.08 -0.08 0.05 -0.095 0.16 -0.02 C0.06 0.055 -0.07 0.06 -0.15 0.012 Z", { m: e, bevel: s * 0.03, depth: 0.6, fill: "#fff8ea", gloss: 0.9, rim: { w: rim * 0.9 } });
    R.draw(M.circ(0.044), { m: chain(e, T(0.0, -0.016)), bevel: s * 0.02, depth: 0.7, fill: "#2a120a", gloss: 1.2 });
    M.bead(R, ...ap(e, -0.014, -0.03), s * 0.01, { metal: 0, fill: "#ffffff" });
    R.draw(M.ribbon(M.curve([[-0.17, 0.0], [-0.07, -0.1], [0.06, -0.115], [0.2, -0.03]]), 0.016, 0.03), { m: e, bevel: s * 0.012, depth: 1, fill: "#5a2408" });
    R.draw(M.ribbon(M.curve([[-0.15, -0.13], [-0.03, -0.205], [0.1, -0.205], [0.23, -0.12]]), 0.02, 0.045), { m: e, bevel: s * 0.018, depth: 1.3, metal: 1, shadow: { dx: 0, dy: 1, r: 1.5, a: 0.5 } });
  }
  // head band with pearls and stones
  R.draw("M-0.64 -0.38 C-0.4 -0.49 -0.2 -0.53 0 -0.53 C0.2 -0.53 0.4 -0.49 0.64 -0.38 L0.67 -0.55 C0.42 -0.67 0.2 -0.71 0 -0.71 C-0.2 -0.71 -0.42 -0.67 -0.67 -0.55 Z", { m, bevel: s * 0.05, depth: 1, metal: 1, shadow: sh() });
  for (let i = 0; i <= 26; i++) {
    const t = i / 26, u = -0.62 + 1.24 * t, k = 1 - Math.pow((u / 0.64), 2);
    bd(u, -0.385 - 0.145 * k, 0.0155, { metal: 0, fill: "#fff4e0", gloss: 1 });
    bd(u * 1.04, -0.555 - 0.155 * k, 0.0125, {});
  }
  for (const [u, c] of [[-0.46, "#a3163a"], [-0.24, "#0f7a56"], [0, "#a3163a"], [0.24, "#0f7a56"], [0.46, "#a3163a"]]) {
    const k = 1 - Math.pow(u / 0.64, 2);
    R.gem(...at(u, -0.47 - 0.15 * k), s * (u ? 0.034 : 0.046), s * (u ? 0.034 : 0.046), c, { rot: u * 40 });
  }
  // modak held by the trunk
  R.puff("M0 -0.13 C0.03 -0.07 0.12 -0.04 0.12 0.05 C0.12 0.1 0.06 0.12 0 0.12 C-0.06 0.12 -0.12 0.1 -0.12 0.05 C-0.12 -0.04 -0.03 -0.07 0 -0.13 Z", {
    m: chain(m, T(0.24, 1.02)), high: s * 0.09, fill: (u, v) => mix(hex("#fffaf0"), hex("#eccf9f"), clamp(v * 3 + 0.3)), gloss: 0.5, shadow: sh(0.8), rim: { w: rim * 0.6 }, bump: (u, v) => Math.sin(Math.atan2(u, v + 0.16) * 16) * s * 0.006
  });
}

/** Disc behind the figure: engraved rays under maroon enamel, pearls, gold rings, petal halo. r = outer radius of the ring. */
function disc(R, x, y, r, o = {}) {
  const c1 = hex(o.c1 || "#4d0d1e"), c2 = hex(o.c2 || "#96213f");
  const n = o.petals ?? 32;
  const sh = { dx: 0, dy: r * 0.03, r: r * 0.035, a: 0.55 };
  for (let i = 0; i < n; i++) {
    const a = (i / n) * 360;
    R.draw(M.petal(0.29, 0.44, 0.2), {
      m: chain(T(x, y), Rot(a), T(0, -r * 0.94), S(r * 0.3)), bevel: r * 0.05, depth: 0.7, fill: (u, v) => M.pink(clamp(-v * 0.95 + 0.05)), gloss: 0.25, rim: { w: Math.max(0.8, r * 0.007) }, shadow: sh
    });
  }
  for (let i = 0; i < n; i++) {
    const a = ((i + 0.5) / n) * 360;
    R.draw(M.petal(0.22, 0.44, 0.2), {
      m: chain(T(x, y), Rot(a), T(0, -r * 0.93), S(r * 0.19)), bevel: r * 0.035, depth: 0.8, fill: (u, v) => M.green(clamp(-v * 0.8 + 0.12)), gloss: 0.3, rim: { w: Math.max(0.8, r * 0.006) }, shadow: sh
    });
  }
  R.draw(M.circ(r), { m: T(x, y), bevel: r * 0.03, depth: 1.2, metal: 1, shadow: sh });
  R.draw(M.circ(r * 0.945), { m: T(x, y), bevel: 2, depth: 0, fill: "#3a0a17" });
  const k = Math.round((Math.PI * 2 * r * 0.915) / (r * 0.052));
  for (let i = 0; i < k; i++) {
    const a = (i / k) * Math.PI * 2;
    M.bead(R, x + Math.cos(a) * r * 0.913, y + Math.sin(a) * r * 0.913, r * 0.019, { metal: 0, fill: "#fff3df", gloss: 1 });
  }
  R.draw(M.circ(r * 0.882), { m: T(x, y), bevel: r * 0.022, depth: 1.3, metal: 1, shadow: { dx: 0, dy: 2, r: 3, a: 0.5 } });
  R.draw(M.circ(r * 0.845), {
    m: T(x, y), bevel: 2, depth: 0, gloss: 0.25, fill: (u, v) => {
      const d = Math.hypot(u, v) / (r * 0.845), a = Math.atan2(v, u);
      const w = Math.sin(a * 48) * 0.5 + 0.5;
      return mix(c2, c1, clamp(Math.pow(d, 1.3))).map((q) => q * (0.86 + 0.22 * w * (1 - 0.4 * d)));
    }
  });
  R.engrave((X, Y) => {
    const d = Math.hypot(X - x, Y - y), a = Math.atan2(Y - y, X - x);
    return Math.sin(a * 48) * Math.min(1.1, d * 0.012) + 0.25 * Math.sin(d * 0.45 + Math.sin(a * 24) * 1.6);
  }, { path: M.circ(r * 0.84), m: T(x, y), gloss: 0.3 });
}

export { ganesh, disc, mir };
