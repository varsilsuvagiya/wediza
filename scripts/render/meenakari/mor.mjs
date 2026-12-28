// Peacock whose raised train closes into a paisley (mor-ambi). Neck faces right; unit = height.
import * as M from "./motifs.mjs";
import * as C from "./creatures.mjs";
import { T, S, Rot, chain, hex, mix, ramp, smooth, clamp, ap } from "./studio.mjs";
const PEARL = { metal: 0, fill: "#fff4e2", gloss: 1.1 };
// outline of the train: starts at the back of the bird, sweeps out, up and over, curls to a point
const RIB = [
  [0.1, 0.02], [-0.2, 0.1], [-0.52, 0.0], [-0.78, -0.26], [-0.86, -0.62], [-0.74, -0.98], [-0.46, -1.23], [-0.1, -1.3], [0.2, -1.2], [0.36, -0.98], [0.33, -0.76], [0.17, -0.66]
];
const INN = [
  [0.06, -0.12], [-0.16, -0.08], [-0.4, -0.16], [-0.55, -0.34], [-0.6, -0.6], [-0.52, -0.84], [-0.33, -1.0], [-0.08, -1.05], [0.1, -0.98], [0.19, -0.85], [0.17, -0.74], [0.17, -0.66]
];

function mor(R, m, s, o = {}) {
  const at = (u, v) => ap(m, u, v);
  const rim = Math.max(1, s * 0.01);
  const sh = { dx: 0, dy: s * 0.02, r: s * 0.028, a: 0.55 };
  const out = M.curve(RIB, 22), inn = M.curve(INN, 22), n = Math.min(out.length, inn.length);
  const poly = (a, b) => [["M", ...a[0]], ...a.slice(1).map((p) => ["L", ...p]), ...b.slice().reverse().map((p) => ["L", ...p]), ["Z"]];
  const lerpC = (k) => out.map((p, i) => {
    const q = inn[Math.min(n - 1, i)];
    return [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k];
  });
  // feathers: outer fringe of plumes standing on the outline, overlapping like tiles
  const fr = o.fringe ?? 25;
  for (const lay of [0, 1])
    for (let i = 0; i < fr; i++) {
      const t = (i + (lay ? 0.5 : 0)) / fr;
      const k = Math.round(t * (out.length - 1) * 0.9) + 4;
      if (k >= out.length - 2)
        continue;
      const mid = lerpC(lay ? 0.62 : 0.5);
      const p = mid[k], a = mid[k - 1], b = mid[Math.min(mid.length - 1, k + 1)];
      const nx = b[1] - a[1], ny = -(b[0] - a[0]), l = Math.hypot(nx, ny) || 1;
      const th = (Math.atan2(-nx / l, ny / l) * 180) / Math.PI;
      const g = 0.62 + 0.38 * Math.sin(Math.PI * clamp(0.1 + 0.8 * t));
      const L = (lay ? 0.3 : 0.37) * g;
      C.plume(R, chain(m, T(p[0], p[1]), Rot(th + 180 + 14), S(L)), s * L, { w: 0.36 });
    }
  // enamel band inside the fringe with a pearl line and a gold edge
  const b1 = lerpC(0.46), b2 = lerpC(1.0);
  R.draw(poly(b1, b2), {
    m, bevel: s * 0.04, depth: 0.8, fill: (u, v) => mix(hex("#6d1228"), hex("#a3234a"), clamp(0.5 + 0.5 * Math.sin(u * 9 + v * 7))), gloss: 0.6, rim: { w: rim * 1.5 }, shadow: sh
  });
  const line = lerpC(0.72);
  let acc = 0;
  for (let i = 8; i < line.length - 5; i++) {
    const p = line[i], q = line[i - 1];
    acc += Math.hypot(p[0] - q[0], p[1] - q[1]);
    const t = i / line.length;
    const r = 0.018 * (0.55 + 0.6 * Math.sin(Math.PI * t));
    if (acc > r * 2.5) {
      M.bead(R, ...at(...p), s * r, PEARL);
      acc = 0;
    }
  }
  // heart of the paisley: lotus on emerald
  const heart = [...b2.slice(6), [0.17, -0.6], [0.14, -0.34]];
  R.draw([["M", ...heart[0]], ...heart.slice(1).map((p) => ["L", ...p]), ["Z"]], {
    m, bevel: s * 0.05, depth: 0.6, fill: (u, v) => mix(hex("#0f5a42"), hex("#0a3a2b"), clamp(-v)), gloss: 0.5, rim: { w: rim }
  });
  M.lotus(R, ...at(-0.23, -0.4), s * 0.23, (m[0] < 0 ? 1 : -1) * 6, { rim: Math.max(0.6, s * 0.005) });
  M.bud(R, ...at(-0.2, -0.68), s * 0.17, (m[0] < 0 ? -1 : 1) * 8);
  // body and neck
  const nk = ramp([[0, "#0a2a57"], [0.3, "#0d4f8c"], [0.6, "#107f98"], [1, "#0f6d58"]]);
  R.puff("M-0.14 -0.1 C-0.02 -0.2 0.16 -0.26 0.25 -0.4 C0.33 -0.52 0.29 -0.7 0.3 -0.82 C0.32 -0.97 0.42 -1.05 0.52 -1.035 C0.6 -1.02 0.65 -0.96 0.635 -0.9 C0.585 -0.895 0.53 -0.9 0.5 -0.85 C0.465 -0.78 0.49 -0.66 0.51 -0.54 C0.545 -0.33 0.49 -0.09 0.29 0.03 C0.1 0.13 -0.08 0.06 -0.14 -0.1 Z", {
    m, high: s * 0.125, gloss: 0.75, rim: { w: rim * 1.1 }, shadow: sh, fill: (u, v) => {
      const t = clamp((v + 1.03) / 1.12);
      const n = 21;
      const y = v * n;
      const r = Math.floor(y);
      const x = u * n + (r % 2 ? 0.5 : 0);
      const fx = (((x % 1) + 1) % 1) - 0.5;
      const fy = y - r;
      const e = Math.abs(Math.hypot(fx, fy * 0.95) - 0.47);
      return mix(nk(t), hex("#e9cd86"), smooth(0.075, 0.02, e) * smooth(0.36, 0.55, t) * 0.85);
    }
  });
  const WF = "M0 0 C0.1 -0.08 0.17 -0.3 0.165 -0.6 C0.16 -0.84 0.09 -0.97 0 -1 C-0.09 -0.97 -0.16 -0.84 -0.165 -0.6 C-0.17 -0.3 -0.1 -0.08 0 0 Z";
  const feather = (px, py, a, L, w, c1, c2) => R.draw(WF, {
    m: chain(m, T(px, py), Rot(a), S(L * w, L)), bevel: s * L * 0.07, depth: 0.8, gloss: 0.5, rim: { w: rim * 0.75 }, shadow: { dx: 0, dy: s * 0.007, r: s * 0.011, a: 0.55 }, fill: (u, v) => {
      const q = clamp(-v), b = Math.sin((q - Math.abs(u) * 0.8) * 64) * 0.5 + 0.5;
      return mix(c1, c2, q * q).map((k) => k * (0.86 + 0.18 * b));
    }
  });
  for (let i = 0; i < 8; i++) {
    const t = i / 7;
    feather(0.3 - 0.02 * t, -0.17 - 0.075 * t, -101 + 25 * t, 0.5 - 0.13 * t, 0.95, hex("#0a4636"), hex(i % 2 ? "#58b58a" : "#8fd6b0"));
  }
  for (let i = 0; i < 7; i++) {
    const t = i / 6;
    feather(0.315 - 0.01 * t, -0.18 - 0.075 * t, -99 + 22 * t, 0.3 - 0.07 * t, 1.15, hex("#7a1531"), hex(i % 2 ? "#e48aa2" : "#f7c6c6"));
  }
  for (let i = 0; i < 5; i++) {
    const t = i / 4;
    feather(0.33, -0.19 - 0.065 * t, -97 + 20 * t, 0.15 - 0.03 * t, 1.5, hex("#0b3f78"), hex("#3f9fc4"));
  }
  for (let i = 0; i < 6; i++) {
    const t = i / 5;
    M.bead(R, ...at(0.345 - 0.012 * Math.sin(t * 3.14), -0.17 - 0.105 * t), s * 0.0125, {});
  }
  R.draw("M0.628 -0.985 C0.685 -0.98 0.745 -0.93 0.765 -0.87 C0.71 -0.893 0.665 -0.895 0.628 -0.905 Z", { m, bevel: s * 0.018, depth: 1.1, metal: 1, shadow: sh });
  R.draw("M0.5 -0.965 C0.525 -0.995 0.565 -0.995 0.6 -0.965 C0.57 -0.945 0.53 -0.942 0.5 -0.965 Z", { m, bevel: s * 0.01, depth: 0.6, fill: "#fff8ea", rim: { w: Math.max(0.6, rim * 0.5) } });
  M.bead(R, ...at(0.552, -0.967), s * 0.0135, { metal: 0, fill: "#120a10", gloss: 1.2 });
  for (let i = 0; i < 7; i++) {
    const mm = chain(m, T(0.47, -1.02), Rot(-42 + i * 13));
    const l = 0.15 + 0.03 * Math.sin((i / 6) * Math.PI);
    R.draw(M.ribbon([[0, 0], [0, -l]], 0.011, 0.007), { m: mm, bevel: 1, depth: 1.2, metal: 1 });
    R.draw(M.petal(0.36, 0.55, 0.4), {
      m: chain(mm, T(0, -l + 0.02), S(0.075)), bevel: s * 0.01, depth: 1, fill: i % 2 ? "#107f98" : "#a3163a", gloss: 0.9, rim: { w: Math.max(0.6, rim * 0.6) }
    });
  }
  for (const [y0, k, q] of [[-0.6, 0.0125, 0], [-0.555, 0.016, 0.006], [-0.5, 0.02, 0.016]]) {
    const N = 9;
    for (let i = 0; i < N; i++) {
      const t = i / (N - 1);
      M.bead(R, ...at(0.302 - q + (0.198 + 2 * q) * t, y0 + 0.035 * Math.sin(t * Math.PI) + 0.012 * t), s * k, PEARL);
    }
  }
  R.gem(...at(0.405, -0.435), s * 0.02, s * 0.026, "#a3163a");
}

export { mor };
