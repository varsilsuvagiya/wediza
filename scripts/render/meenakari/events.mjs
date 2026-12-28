// Event pictures in enamel and gold. Each is drawn in a box of 1 x 1 centred on x,y; s = box size in px.
import * as M from "./motifs.mjs";
import * as J from "./jewels.mjs";
import { hex, mix, ramp, clamp, T, S, Rot, chain, ap } from "./studio.mjs";
const PI = Math.PI;
const GAR = "#8a1734", EMR = "#0f5a42", RUBY = "#a3163a";
const marigoldPal = ramp([[0, "#a33c06"], [0.35, "#e0730c"], [0.7, "#f7a51b"], [1, "#ffd45c"]]);

function marigold(R, x, y, r) {
  const sh = { dx: 0, dy: r * 0.05, r: r * 0.08, a: 0.45 };
  const rows = [[15, 1, 0.23], [13, 0.8, 0.23], [11, 0.6, 0.24], [8, 0.4, 0.27], [5, 0.22, 0.34]];
  const lobe = (w) => `M0 0 C${w * 0.5} -0.1 ${w * 1.2} -0.55 ${w} -0.8 C${w * 0.9} -0.98 ${w * 0.45} -1.02 ${w * 0.22} -0.93 C${w * 0.1} -1.04 ${-w * 0.1} -1.04 ${-w * 0.22} -0.93 C${-w * 0.45} -1.02 ${-w * 0.9} -0.98 ${-w} -0.8 C${-w * 1.2} -0.55 ${-w * 0.5} -0.1 0 0 Z`;
  rows.forEach(([n, l, w], k) => {
    for (let i = 0; i < n; i++)
      R.draw(lobe(w), {
        m: chain(T(x, y), Rot((i * 360) / n + k * 13), S(r * l)), bevel: r * l * 0.12, depth: 0.9, fill: (u, v) => marigoldPal(clamp(-v * 0.95 + k * 0.05 - 0.02)), gloss: 0.12, rim: { w: Math.max(0.5, r * 0.014) }, shadow: sh
      });
  });
}

/** turmeric bowl */
function haldi(R, x, y, s) {
  const m = chain(T(x, y), S(s)), sh = { dx: 0, dy: s * 0.02, r: s * 0.03, a: 0.55 };
  for (const [px, a, l] of [[-0.3, -52, 0.34], [0.3, 52, 0.34], [-0.36, -88, 0.3], [0.36, 88, 0.3]])
    M.leaf(R, x + px * s * 0.7, y + 0.2 * s, l * s, a, { w: 0.24 });
  R.puff("M-0.3 0.0 C-0.24 -0.12 -0.12 -0.16 -0.02 -0.22 C0.04 -0.26 0.1 -0.16 0.16 -0.12 C0.24 -0.08 0.3 -0.05 0.31 0.0 C0.2 0.06 -0.2 0.06 -0.3 0.0 Z", {
    m, high: s * 0.09, fill: (u, v) => mix(hex("#ffd547"), hex("#d98a06"), clamp((v + 0.2) * 2.6)), gloss: 0.5, shadow: sh, rim: { w: s * 0.006 }, bump: (u, v) => Math.sin(u * 40 + v * 26) * s * 0.0025
  });
  R.puff("M-0.36 -0.01 C-0.35 0.2 -0.2 0.32 0 0.33 C0.2 0.32 0.35 0.2 0.36 -0.01 C0.2 0.055 -0.2 0.055 -0.36 -0.01 Z", { m, high: s * 0.13, metal: 1, shadow: sh, bump: (u) => Math.cos(clamp(u / 0.36, -1, 1) * 15) * s * 0.004 });
  R.draw(M.ribbon(M.curve([[-0.375, -0.012], [-0.2, 0.038], [0, 0.052], [0.2, 0.038], [0.375, -0.012]]), 0.042, 0.042), { m, bevel: s * 0.016, depth: 1.3, metal: 1, shadow: sh });
  for (let i = 0; i < 9; i++) {
    const q = (i / 8) * 2 - 1;
    R.draw(M.petal(0.32, 0.45, 0.3), {
      m: chain(m, T(q * 0.285, 0.205 - 0.03 * q * q), Rot(-q * 24), S(0.105)), bevel: s * 0.01, depth: 0.7, fill: i % 2 ? EMR : GAR, gloss: 0.8, rim: { w: Math.max(0.6, s * 0.0045) }
    });
  }
  R.draw("M-0.15 0.31 L0.15 0.31 L0.13 0.345 L0.21 0.4 L-0.21 0.4 L-0.13 0.345 Z", { m, bevel: s * 0.018, depth: 1.2, metal: 1, shadow: sh });
  marigold(R, x - s * 0.32, y + s * 0.31, s * 0.115);
  marigold(R, x + s * 0.33, y + s * 0.32, s * 0.1);
  marigold(R, x + s * 0.17, y + s * 0.385, s * 0.075);
}

/** hennaed hand with bangles */
function mehndi(R, x, y, s) {
  const m = chain(T(x, y), Rot(-6), S(s)), sh = { dx: 0, dy: s * 0.02, r: s * 0.03, a: 0.55 };
  const skin = (u, v) => mix(hex("#f3c79c"), hex("#c98553"), clamp((v + 0.45) * 0.9));
  const rim = { w: Math.max(0.9, s * 0.0075) };
  const H = "M-0.155 0.47 C-0.15 0.36 -0.19 0.25 -0.195 0.13 C-0.2 0.03 -0.205 -0.05 -0.215 -0.16 C-0.225 -0.235 -0.165 -0.245 -0.15 -0.17 L-0.125 -0.03 C-0.12 -0.12 -0.125 -0.23 -0.13 -0.325 C-0.13 -0.405 -0.062 -0.405 -0.056 -0.325 L-0.04 -0.06 C-0.035 -0.16 -0.028 -0.28 -0.022 -0.375 C-0.015 -0.45 0.052 -0.445 0.05 -0.37 L0.044 -0.06 C0.058 -0.14 0.075 -0.225 0.093 -0.305 C0.112 -0.375 0.172 -0.36 0.163 -0.285 C0.15 -0.17 0.135 -0.06 0.128 0.03 C0.165 -0.01 0.2 -0.05 0.245 -0.085 C0.3 -0.12 0.342 -0.07 0.302 -0.02 C0.245 0.05 0.2 0.13 0.165 0.22 C0.135 0.3 0.12 0.38 0.125 0.47 Z";
  R.puff(H, { m, high: s * 0.075, fill: skin, gloss: 0.25, rim, shadow: sh, steps: 20 });
  const hen = "#6b1d10";
  const L = (pts, w = 0.008) => R.draw(M.ribbon(M.curve(pts, 10), w, w), { m, bevel: 1, depth: 0.3, fill: hen });
  const dot = (a, b, r) => R.draw(M.circ(r), { m: chain(m, T(a, b)), bevel: 1, depth: 0.4, fill: hen });
  const px = -0.02, py = 0.13;
  for (let i = 0; i < 12; i++)
    R.draw(M.petal(0.3, 0.5, 0.3), { m: chain(m, T(px, py), Rot(i * 30), T(0, -0.035), S(0.062)), bevel: 1, depth: 0.4, fill: hen });
  const ring = (r, w = 0.0075) => {
    const p = [];
    for (let i = 0; i <= 40; i++)
      p.push([px + Math.cos((i / 40) * 2 * PI) * r, py + Math.sin((i / 40) * 2 * PI) * r]);
    R.draw(M.ribbon(p, w, w), { m, bevel: 1, depth: 0.3, fill: hen });
  };
  ring(0.032);
  ring(0.108);
  for (let i = 0; i < 18; i++)
    dot(px + Math.cos((i / 18) * 2 * PI) * 0.126, py + Math.sin((i / 18) * 2 * PI) * 0.126, 0.0075);
  dot(px, py, 0.014);
  const F = [
    [-0.19, -0.2, -0.165, 0.02, 0.028], [-0.095, -0.365, -0.083, -0.03, 0.034], [0.017, -0.41, 0.003, -0.05, 0.034], [0.13, -0.325, 0.085, -0.02, 0.033]
  ];
  for (const [ax, ay, bx, by, w] of F) {
    const dx = bx - ax, dy = by - ay, l = Math.hypot(dx, dy), nx = -dy / l, ny = dx / l;
    const P = (t, k) => [ax + dx * t + nx * k * w * 0.72, ay + dy * t + ny * k * w * 0.72];
    const cap = [];
    for (let i = 0; i <= 12; i++) {
      const q = PI + (i / 12) * PI;
      cap.push([
        ax + Math.cos(q) * w * 0.8 * nx * -1 - Math.sin(q) * w * -0.8 * (dx / l) * -1, ay + Math.cos(q) * w * 0.8 * ny * -1 - Math.sin(q) * w * -0.8 * (dy / l) * -1
      ]);
    }
    R.draw([["M", ...P(0.2, -1)], ...cap.map((c) => ["L", ...c]), ["L", ...P(0.2, 1)], ["Z"]], { m, bevel: 1.5, depth: 0.4, fill: hen });
    for (const t of [0.27, 0.33, 0.52, 0.58, 0.78])
      L([P(t, -1), P(t + 0.02, 0), P(t, 1)], 0.007);
    for (const t of [0.42, 0.68])
      for (const k of [-0.6, 0, 0.6])
        dot(...P(t, k), 0.0065);
  }
  L([[0.19, 0.06], [0.215, 0.08]], 0.007);
  L([[0.225, 0.0], [0.26, 0.03]], 0.007);
  dot(0.27, -0.045, 0.017);
  L([[-0.15, 0.3], [-0.08, 0.27], [-0.01, 0.31], [0.06, 0.27], [0.125, 0.3]], 0.009);
  for (let i = 0; i < 8; i++)
    dot(-0.13 + i * 0.034, 0.325, 0.007);
  const B = [[0.365, "#0f7a56"], [0.395, null], [0.425, RUBY], [0.455, null], [0.485, "#0f7a56"]];
  for (const [v, c] of B)
    R.draw(M.ribbon(M.curve([[-0.185, v - 0.012], [-0.09, v + 0.012], [0, v + 0.018], [0.08, v + 0.012], [0.155, v - 0.012]]), 0.027, 0.027), {
      m, bevel: s * 0.011, depth: 1.2, metal: c ? 0 : 1, fill: c || undefined, gloss: 1, shadow: { dx: 0, dy: s * 0.006, r: s * 0.01, a: 0.5 }
    });
  for (let i = 0; i < 9; i++)
    M.bead(R, ...ap(m, -0.165 + i * 0.038, 0.408 + 0.012 * Math.sin((i / 8) * PI)), s * 0.0095, J.PEARL);
}

/** two dandiya sticks */
function dandiya(R, x, y, s) {
  const sh = { dx: 0, dy: s * 0.025, r: s * 0.03, a: 0.55 };
  for (const f of [-1, 1]) {
    const a = [x - f * s * 0.34, y + s * 0.36, s * 0.036], b = [x + f * s * 0.3, y - s * 0.34, s * 0.031];
    const cols = [hex(RUBY), hex("#f3b230"), hex("#0f7a56"), hex("#f6ead2"), hex("#c23a72"), hex("#f3b230")];
    R.tube([a, b], {
      metal: 0, gloss: 0.8, flat: 0.95, shadow: sh, fill: (t) => {
        const k = t * 13, i = Math.floor(k), e = k - i;
        return e < 0.12 ? hex("#e3bd66") : cols[i % cols.length];
      }
    });
    for (const [t, r] of [[0, 1.5], [1, 1.45], [0.08, 1.22], [0.92, 1.2]]) {
      const px = a[0] + (b[0] - a[0]) * t, py = a[1] + (b[1] - a[1]) * t;
      M.bead(R, px, py, s * 0.034 * r, {});
    } // tassel
    const tx = a[0], ty = a[1] + s * 0.03;
    M.bead(R, tx, ty + s * 0.03, s * 0.02, J.PEARL);
    for (let i = -3; i <= 3; i++)
      R.draw(M.ribbon(M.curve([[tx + i * s * 0.004, ty + s * 0.05], [tx + i * s * 0.012, ty + s * 0.09], [tx + i * s * 0.014, ty + s * 0.135]]), s * 0.012, s * 0.009), { bevel: s * 0.005, depth: 1, fill: i % 2 ? RUBY : "#e58aa0", gloss: 0.3 });
    M.bead(R, tx, ty + s * 0.055, s * 0.024, {});
  }
  J.blossom(R, x - s * 0.005, y + s * 0.005, s * 0.12, 0, { pal: M.pink, n: 8 });
  R.gem(x - s * 0.005, y + s * 0.005, s * 0.026, s * 0.026, RUBY);
}

/** wedding canopy with the sacred fire */
function mandap(R, x, y, s) {
  const m = chain(T(x, y), S(s)), sh = { dx: 0, dy: s * 0.018, r: s * 0.026, a: 0.55 };
  for (const [px, w, t] of [[-0.24, 0.036, 0.8], [0.24, 0.036, 0.8], [-0.37, 0.055, 1], [0.37, 0.055, 1]]) {
    R.tube([[x + px * s, y - 0.16 * s, w * 0.5 * s], [x + px * s, y + 0.37 * s, w * 0.5 * s]], { metal: 1, shadow: sh, ring: (l) => Math.sin((l / s) * 95) * s * 0.0035 });
    for (const v of [-0.15, 0.12, 0.35])
      R.draw(`M${px - w * 0.8} ${v} L${px + w * 0.8} ${v} L${px + w * 0.8} ${v + 0.03} L${px - w * 0.8} ${v + 0.03} Z`, {
        m, bevel: s * 0.01, depth: 1.2, fill: v === 0.12 ? RUBY : undefined, metal: v === 0.12 ? 0 : 1, gloss: 0.8, shadow: sh
      });
    if (t === 1)
      for (let i = 0; i < 9; i++)
        marigold(R, x + (px + 0.012 * Math.sin(i * 1.7)) * s, y + (-0.1 + i * 0.052) * s, s * 0.026);
  }
  R.puff("M-0.44 -0.16 C-0.4 -0.27 -0.27 -0.3 -0.18 -0.35 C-0.1 -0.4 -0.05 -0.44 0 -0.46 C0.05 -0.44 0.1 -0.4 0.18 -0.35 C0.27 -0.3 0.4 -0.27 0.44 -0.16 Z", {
    m, high: s * 0.09, fill: (u, v) => mix(hex("#a3234a"), hex("#5c0f22"), clamp((v + 0.45) * 2.6)), gloss: 0.5, rim: { w: s * 0.009 }, shadow: sh, bump: (u, v) => Math.cos(Math.atan2(u, 0.62 + v) * 22) * s * 0.0045
  });
  const N = 9;
  for (let i = 0; i < N; i++) {
    const q = -0.4 + (0.8 * i) / (N - 1);
    R.draw(M.petal(0.46, 0.55, 0.5), {
      m: chain(m, T(q, -0.165), Rot(180), S(0.1)), bevel: s * 0.012, depth: 0.8, fill: i % 2 ? "#0f6a50" : "#d9a13a", gloss: 0.6, rim: { w: s * 0.005 }, shadow: sh
    });
    M.bead(R, x + q * s, y - 0.052 * s, s * 0.011, J.PEARL);
  }
  R.draw("M-0.46 -0.185 L0.46 -0.185 L0.45 -0.145 L-0.45 -0.145 Z", { m, bevel: s * 0.014, depth: 1.3, metal: 1, shadow: sh });
  M.bead(R, x, y - 0.475 * s, s * 0.026, {});
  R.draw(M.petal(0.34, 0.42), { m: chain(m, T(0, -0.485), S(0.07)), bevel: s * 0.01, depth: 1.2, metal: 1 });
  R.draw("M-0.46 0.37 L0.46 0.37 L0.49 0.42 L-0.49 0.42 Z", { m, bevel: s * 0.014, depth: 1.2, metal: 1, shadow: sh });
  for (const [a, l, w, c1, c2] of [
    [-16, 0.22, 0.36, "#ff9d1e", "#c9340c"], [15, 0.21, 0.36, "#ff9d1e", "#c9340c"], [-2, 0.31, 0.32, "#ffc233", "#e0560f"], [3, 0.2, 0.34, "#fff3b0", "#ffb52e"], [-1, 0.11, 0.36, "#ffffff", "#ffe27a"]
  ])
    R.draw(M.petal(w, 0.36, 0.12), {
      m: chain(m, T(0, 0.29), Rot(a), S(l)), bevel: s * 0.03, depth: 0.7, fill: (u, v) => mix(hex(c1), hex(c2), clamp(-v * 1.1)), gloss: 0.2
    });
  R.draw("M-0.15 0.27 L0.15 0.27 L0.1 0.375 L-0.1 0.375 Z", { m, bevel: s * 0.016, depth: 1, fill: "#8f3a1c", rim: { w: s * 0.012 }, gloss: 0.4, shadow: sh });
  for (let i = 0; i < 5; i++)
    M.bead(R, x + (-0.08 + i * 0.04) * s, y + 0.322 * s, s * 0.01, {});
}

/** burning lamp on a lotus: the fallback for any other event */
function diya(R, x, y, s) {
  const m = chain(T(x, y), S(s)), sh = { dx: 0, dy: s * 0.02, r: s * 0.03, a: 0.55 };
  M.lotus(R, x, y + 0.36 * s, s * 0.4);
  for (const [l, w, c1, c2] of [[0.4, 0.27, "#ffb52e", "#d8480e"], [0.27, 0.28, "#ffe27a", "#ffab22"], [0.14, 0.3, "#ffffff", "#fff0a8"]])
    R.draw(M.petal(w, 0.36, 0.1), {
      m: chain(m, T(0, 0.0), S(l)), bevel: s * 0.04, depth: 0.6, fill: (u, v) => mix(hex(c1), hex(c2), clamp(-v * 1.1)), gloss: 0.2
    });
  R.puff("M-0.27 -0.02 C-0.24 0.12 -0.1 0.17 0 0.17 C0.1 0.17 0.24 0.12 0.27 -0.02 C0.14 0.05 -0.14 0.05 -0.27 -0.02 Z", { m, high: s * 0.09, metal: 1, shadow: sh });
  for (let i = 0; i < 7; i++)
    M.bead(R, x + (-0.15 + i * 0.05) * s, y + (0.1 - 0.012 * Math.abs(i - 3)) * s, s * 0.011, J.PEARL);
}

/** dhol with ropes and two sticks */
function dhol(R, x, y, s) {
  const sh = { dx: 0, dy: s * 0.025, r: s * 0.03, a: 0.55 };
  const m = chain(T(x, y), Rot(-14), S(s));
  const wood = (u, v) => mix(hex("#b5283f"), hex("#5a0f1e"), clamp(Math.abs(v) * 2.6));
  for (const f of [-1, 1]) {
    const a = [x + f * s * 0.42, y - s * 0.36, s * 0.017], b = [x + f * s * 0.13, y - s * 0.02, s * 0.022];
    R.tube([a, b], { metal: 1, shadow: sh });
    M.bead(R, a[0], a[1], s * 0.034, {});
  }
  R.puff("M-0.33 -0.17 C-0.16 -0.25 0.16 -0.25 0.33 -0.17 L0.33 0.17 C0.16 0.25 -0.16 0.25 -0.33 0.17 Z", { m, high: s * 0.16, fill: wood, gloss: 0.8, rim: { w: s * 0.006 }, shadow: sh });
  for (let i = 0; i < 6; i++) {
    const u0 = -0.3 + i * 0.1, u1 = u0 + 0.1;
    const e = (u) => 0.18 + 0.058 * Math.cos((u / 0.33) * 1.45);
    for (const [a, b] of [[-1, 1], [1, -1]])
      R.draw(M.ribbon([[u0, a * e(u0)], [(u0 + u1) / 2, (a * e(u0) + b * e(u1)) / 2], [u1, b * e(u1)]], 0.013, 0.013), { m, bevel: s * 0.006, depth: 1.1, metal: 1, shadow: { dx: 0, dy: s * 0.006, r: s * 0.008, a: 0.5 } });
  }
  for (const f of [-1, 1]) {
    R.puff(`M${f * 0.3} -0.215 C${f * 0.4} -0.2 ${f * 0.425} -0.09 ${f * 0.425} 0 C${f * 0.425} 0.09 ${f * 0.4} 0.2 ${f * 0.3} 0.215 C${f * 0.335} 0.1 ${f * 0.335} -0.1 ${f * 0.3} -0.215 Z`, { m, high: s * 0.05, metal: 1, shadow: sh });
    for (let i = 0; i < 9; i++) {
      const q = (i / 8) * 2 - 1;
      M.bead(R, ...ap(m, f * (0.372 + 0.022 * (1 - q * q)), q * 0.155), s * 0.013, J.PEARL);
    }
  }
  R.draw(M.ribbon(M.curve([[-0.33, 0.17], [-0.22, 0.34], [0, 0.4], [0.22, 0.34], [0.33, 0.17]]), 0.035, 0.035), { m, bevel: s * 0.012, depth: 0.9, fill: "#0f6a50", gloss: 0.4, rim: { w: s * 0.005 }, shadow: sh });
  for (let i = 0; i < 7; i++) {
    const q = i / 6, t = 2 * q - 1;
    M.bead(R, ...ap(m, 0.24 * t, 0.402 - 0.12 * t * t), s * 0.012, J.PEARL);
  }
  J.blossom(R, ...ap(m, 0, 0), s * 0.085, 10, { pal: M.pink, n: 8 });
  for (const f of [-1, 1])
    for (let i = 0; i < 5; i++) {
      const [tx, ty] = ap(m, f * 0.36, 0.23);
      R.draw(M.ribbon(M.curve([[tx + (i - 2) * s * 0.006, ty], [tx + (i - 2) * s * 0.014, ty + s * 0.07], [tx + (i - 2) * s * 0.016, ty + s * 0.12]]), s * 0.012, s * 0.009), { bevel: s * 0.005, depth: 1, fill: i % 2 ? "#e0a52a" : RUBY, gloss: 0.3 });
    }
}

/** two garlands exchanged: rose and marigold with a lotus pendant */
function varmala(R, x, y, s) {
  const rosePal = ramp([[0, "#5c0a1c"], [0.4, "#a3163a"], [0.75, "#d94a6b"], [1, "#f6a9b4"]]);
  const rose = (px, py, r, pal) => {
    for (const [n, l] of [[8, 1], [7, 0.76], [6, 0.52], [4, 0.3]])
      for (let i = 0; i < n; i++)
        R.draw(M.petal(0.42, 0.6, 0.6), {
          m: chain(T(px, py), Rot((i * 360) / n + n * 17), S(r * l)), bevel: r * 0.14, depth: 0.8, fill: (u, v) => pal(clamp(-v)), gloss: 0.15, rim: { w: Math.max(0.4, r * 0.03) }, shadow: { dx: 0, dy: r * 0.08, r: r * 0.12, a: 0.45 }
        });
  };
  const loop = (cx, w, h, y0) => {
    const p = [];
    for (let i = 0; i <= 120; i++) {
      const t = i / 120, a = Math.PI * (1 - t);
      p.push([cx + Math.cos(a) * w * (1 - 0.12 * Math.sin(a)), y0 + Math.pow(Math.sin(a), 0.78) * h]);
    }
    return p;
  };
  const lay = (pts, r, fn) => {
    let acc = 1e9, k = 0;
    for (let i = 1; i < pts.length; i++) {
      const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
      const m = Math.max(1, Math.round(d));
      for (let j = 0; j < m; j++) {
        acc += d / m;
        if (acc >= r * 1.5) {
          const q = j / m;
          fn(pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * q, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * q, k++);
          acc = 0;
        }
      }
    }
  };
  lay(loop(x - s * 0.075, s * 0.27, s * 0.5, y - s * 0.36), s * 0.05, (px, py, k) => (k % 4 === 3 ? rose(px, py, s * 0.052, M.cream) : marigold(R, px, py, s * 0.05)));
  M.lotus(R, x - s * 0.075, y + s * 0.255, s * 0.12);
  lay(loop(x + s * 0.09, s * 0.27, s * 0.56, y - s * 0.36), s * 0.05, (px, py, k) => rose(px, py, s * 0.052, k % 4 === 3 ? M.cream : rosePal));
  for (const f of [-1, 1])
    M.leaf(R, x + s * 0.09, y + s * 0.24, s * 0.16, 180 + f * 48, { w: 0.26 });
  M.lotus(R, x + s * 0.09, y + s * 0.315, s * 0.13);
  M.bead(R, x + s * 0.09, y + s * 0.345, s * 0.018, {});
  M.bead(R, x + s * 0.09, y + s * 0.383, s * 0.022, J.PEARL);
  for (const [px, py] of [[-0.345, -0.37], [0.195, -0.37], [-0.18, -0.37], [0.36, -0.37]]) {
    M.bead(R, x + px * s, y + py * s, s * 0.026, {});
  }
}

export { haldi, mehndi, dandiya, mandap, diya, dhol, varmala, marigold };
