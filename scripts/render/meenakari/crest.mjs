// Signature pieces: corner mandala, peacock-feather crest, standing lamp, stone line, jewelled belt with drops, flame.
import * as K from "./studio.mjs";
import * as M from "./motifs.mjs";
import * as J from "./jewels.mjs";
import * as CR from "./creatures.mjs";
import { hex, mix, ramp, smooth, clamp, T, S, Rot, chain } from "./studio.mjs";
const PI = Math.PI;
const RUBY = "#a3163a", GAR = "#8a1734";
const teal = ramp([[0, "#083f4a"], [0.45, "#137f86"], [0.8, "#4fb7b0"], [1, "#a8e0d2"]]);
const wine = ramp([[0, "#5c0f22"], [0.5, "#a3234a"], [0.85, "#d8587c"], [1, "#f3b3bd"]]);

/** mandala: rings of enamel petals, stones and pearls. arc = angles to draw (0 = up, clockwise) */
function mandala(R, cx, cy, r, u, o = {}) {
  const [a0, a1] = o.arc || [-1, 361];
  const on = (a) => {
    const q = ((a % 360) + 360) % 360;
    return q >= a0 && q <= a1;
  };
  const sh = { dx: 0, dy: 1.8 * u, r: 2.6 * u, a: 0.5 };
  const rw = Math.max(1, 0.95 * u);
  const ring = (n, r0, L, w, fill, off = 0, q = {}) => {
    for (let i = 0; i < n; i++) {
      const a = off + (i * 360) / n;
      if (on(a))
        R.draw(M.petal(w, q.b ?? 0.5, q.t ?? 0.22), {
          m: chain(T(cx, cy), Rot(a), T(0, -r0 * r), S(L * r)), bevel: L * r * w * 0.7, depth: 0.75, fill: M.petalFill(w, fill, 0.08), gloss: 0.55, rim: { w: rw * (q.rim ?? 1) }, shadow: sh
        });
    }
  };
  const disc = (q, col, rim = 1.6) => R.draw(M.circ(q * r), {
    m: T(cx, cy), bevel: 2 * u, depth: 0.25, fill: col, gloss: 0.6, rim: { w: rim * u }, shadow: { dx: 0, dy: 2.4 * u, r: 3.6 * u, a: 0.55 }
  });
  const beads = (q, size, gold) => {
    const n = Math.round((2 * PI * q * r) / (size * 2.25));
    for (let i = 0; i < n; i++) {
      const a = (i * 360) / n;
      if (on(a))
        M.bead(R, cx + Math.sin((a * PI) / 180) * q * r, cy - Math.cos((a * PI) / 180) * q * r, size, gold ? {} : J.PEARL);
    }
  };
  ring(36, 0.8, 0.2, 0.44, wine, 5);
  ring(36, 0.8, 0.165, 0.4, M.cream);
  disc(0.83, GAR);
  beads(0.79, 1.9 * u);
  disc(0.745, "#07474b", 1.3);
  ring(24, 0.42, 0.31, 0.3, teal, 7.5);
  ring(24, 0.42, 0.265, 0.33, M.cream);
  for (let i = 0; i < 24; i++)
    if (on(i * 15))
      R.draw(M.petal(0.4, 0.55, 0.3), {
        m: chain(T(cx, cy), Rot(i * 15), T(0, -0.5 * r), S(0.115 * r)), bevel: 0.03 * r, depth: 1, fill: RUBY, gloss: 1, rim: { w: Math.max(0.8, 0.7 * u) }
      });
  disc(0.47, GAR);
  beads(0.43, 1.7 * u);
  disc(0.385, "#07474b", 1.2);
  ring(16, 0.15, 0.215, 0.42, wine, 11.25);
  ring(16, 0.14, 0.17, 0.4, M.pink);
  disc(0.17, "#0b5a56", 1.3);
  ring(10, 0.03, 0.115, 0.42, M.cream);
  R.gem(cx, cy, 0.05 * r, 0.05 * r, RUBY);
  if (o.tips !== 0)
    for (let i = 0; i < 36; i++)
      if (on(5 + i * 10))
        M.bead(R, cx + Math.sin(((5 + i * 10) * PI) / 180) * 1.025 * r, cy - Math.cos(((5 + i * 10) * PI) / 180) * 1.025 * r, 1.7 * u, J.PEARL);
}

/** kalgi: peacock feathers standing on a brooch. y = centre of the brooch, h = length of the middle feather */
function kalgi(R, x, y, h, u) {
  const f = (a, L, w) => CR.plume(R, chain(T(x, y), Rot(a), S(L)), L, { w });
  for (const g of [-1, 1]) {
    f(g * 80, h * 0.72, 0.25);
    f(g * 41, h * 0.93, 0.26);
  }
  f(0, h * 1.06, 0.27);
  for (const g of [-1, 1])
    for (const [a, l] of [[20, 0.86], [61, 0.72]]) {
      const th = (g * a * PI) / 180, L = h * l;
      R.draw(M.ribbon([[x, y], [x + Math.sin(th) * L, y - Math.cos(th) * L]], 1.6 * u, 1 * u), { bevel: u, depth: 1.2, metal: 1, shadow: { dx: 0, dy: 1.2 * u, r: 1.6 * u, a: 0.5 } });
      M.bead(R, x + Math.sin(th) * L, y - Math.cos(th) * L, 3.1 * u, J.PEARL);
      M.bead(R, x + Math.sin(th) * (L - 6 * u), y - Math.cos(th) * (L - 6 * u), 1.9 * u, {});
    }
  for (let i = 0; i < 13; i++) {
    const a = -96 + i * 16;
    R.draw(M.petal(0.36, 0.5, 0.25), {
      m: chain(T(x, y), Rot(a), S(h * 0.32)), bevel: h * 0.05, depth: 0.8, fill: M.petalFill(0.36, i % 2 ? wine : M.cream, 0.08), gloss: 0.5, rim: { w: Math.max(1, 0.9 * u) }, shadow: { dx: 0, dy: 1.4 * u, r: 2 * u, a: 0.5 }
    });
  }
  R.draw(M.circ(h * 0.2), { m: T(x, y), bevel: h * 0.05, depth: 1.2, metal: 1, shadow: { dx: 0, dy: 2 * u, r: 3 * u, a: 0.55 } });
  const n = 14;
  for (let i = 0; i < n; i++)
    M.bead(R, x + Math.cos((i / n) * 2 * PI) * h * 0.165, y + Math.sin((i / n) * 2 * PI) * h * 0.165, h * 0.028, J.PEARL);
  R.gem(x, y, h * 0.115, h * 0.125, RUBY);
}

/** standing brass lamp. y = floor line, H = height up to the tip of the flame (flame is a separate layer) */
function samai(R, x, y, H, u) {
  const sh = { dx: 0, dy: H * 0.012, r: H * 0.02, a: 0.55 }, m = chain(T(x, y), S(H));
  const P = (d, hi, q = {}) => R.puff(d, { m, high: H * hi, metal: 1, shadow: sh, ...q });
  const E = (d, fill, q = {}) => R.draw(d, { m, bevel: H * 0.008, depth: 0.7, fill, gloss: 0.9, rim: { w: Math.max(0.8, 0.8 * u) }, ...q });
  const row = (yy, hw, n, r) => {
    for (let i = 0; i < n; i++) {
      const q = n > 1 ? (2 * i) / (n - 1) - 1 : 0;
      M.bead(R, x + q * hw * H, y + (yy + 0.006 * (1 - q * q)) * H, r * H, J.PEARL);
    }
  };
  P("M-0.185 0 C-0.19 -0.03 -0.16 -0.045 -0.13 -0.05 L0.13 -0.05 C0.16 -0.045 0.19 -0.03 0.185 0 C0.1 0.02 -0.1 0.02 -0.185 0 Z", 0.03);
  row(-0.018, 0.15, 13, 0.0085);
  P("M-0.13 -0.045 C-0.135 -0.075 -0.11 -0.085 -0.09 -0.09 L0.09 -0.09 C0.11 -0.085 0.135 -0.075 0.13 -0.045 C0.07 -0.032 -0.07 -0.032 -0.13 -0.045 Z", 0.03);
  E("M-0.118 -0.052 C-0.05 -0.04 0.05 -0.04 0.118 -0.052 L0.108 -0.076 C0.05 -0.066 -0.05 -0.066 -0.108 -0.076 Z", GAR);
  P("M-0.088 -0.086 C-0.085 -0.14 -0.03 -0.15 -0.02 -0.21 L0.02 -0.21 C0.03 -0.15 0.085 -0.14 0.088 -0.086 C0.04 -0.076 -0.04 -0.076 -0.088 -0.086 Z", 0.035);
  P("M-0.017 -0.2 L-0.013 -0.72 L0.013 -0.72 L0.017 -0.2 Z", 0.012);
  const knop = (yy, w, h, c) => {
    P(`M${-w} ${yy} C${-w} ${yy - h * 0.8} ${-w * 0.4} ${yy - h} 0 ${yy - h} C${w * 0.4} ${yy - h} ${w} ${yy - h * 0.8} ${w} ${yy} C${w} ${yy + h * 0.8} ${w * 0.4} ${yy + h} 0 ${yy + h} C${-w * 0.4} ${yy + h} ${-w} ${yy + h * 0.8} ${-w} ${yy} Z`, w * 0.7);
    if (c)
      E(`M${-w * 0.96} ${yy - h * 0.22} C${-w * 0.4} ${yy + h * 0.06} ${w * 0.4} ${yy + h * 0.06} ${w * 0.96} ${yy - h * 0.22} L${w * 0.96} ${yy + h * 0.26} C${w * 0.4} ${yy + h * 0.56} ${-w * 0.4} ${yy + h * 0.56} ${-w * 0.96} ${yy + h * 0.26} Z`, c, { rim: { w: Math.max(0.7, 0.6 * u) } });
  };
  knop(-0.225, 0.034, 0.014);
  knop(-0.3, 0.046, 0.034, "#0f5a56");
  knop(-0.36, 0.026, 0.01);
  knop(-0.47, 0.03, 0.012);
  knop(-0.525, 0.04, 0.03, RUBY);
  knop(-0.578, 0.024, 0.01);
  knop(-0.665, 0.03, 0.012);
  for (let i = 0; i < 9; i++) {
    const q = (i - 4) / 4;
    R.draw(M.petal(0.4, 0.5, 0.3), {
      m: chain(m, T(q * 0.135, -0.765 + 0.012 * (1 - q * q)), Rot(180 - q * 42), S(0.085 - 0.012 * q * q)), bevel: H * 0.01, depth: 0.8, fill: M.petalFill(0.4, i % 2 ? wine : M.pink, 0.08), gloss: 0.5, rim: { w: Math.max(0.8, 0.8 * u) }, shadow: sh
    });
  }
  P("M-0.09 -0.742 C-0.17 -0.75 -0.225 -0.772 -0.245 -0.812 C-0.12 -0.8 0.12 -0.8 0.245 -0.812 C0.225 -0.772 0.17 -0.75 0.09 -0.742 C0.03 -0.737 -0.03 -0.737 -0.09 -0.742 Z", 0.035);
  R.draw("M-0.25 -0.806 C-0.12 -0.788 0.12 -0.788 0.25 -0.806 C0.256 -0.814 0.25 -0.822 0.24 -0.822 C0.12 -0.834 -0.12 -0.834 -0.24 -0.822 C-0.25 -0.822 -0.256 -0.814 -0.25 -0.806 Z", { m, bevel: H * 0.008, depth: 1.2, metal: 1, shadow: sh });
  row(-0.803, 0.225, 21, 0.0078);
  R.draw("M-0.2 -0.818 C-0.1 -0.812 0.1 -0.812 0.2 -0.818 C0.1 -0.827 -0.1 -0.827 -0.2 -0.818 Z", { m, bevel: 2, depth: 0.2, fill: "#7a4712", gloss: 0.7 });
  for (const q of [-0.2, 0, 0.2])
    R.draw(M.petal(0.42, 0.45, 0.35), { m: chain(m, T(q, -0.8 + (q ? 0 : 0.012)), S(0.05)), bevel: H * 0.008, depth: 1.1, metal: 1, shadow: sh });
}

/** vertical line of set stones */
function stoneLine(R, x, y0, y1, u) {
  const st = 31 * u, n = Math.round((y1 - y0) / st), k = (y1 - y0) / n;
  for (let i = 0; i < n; i++) {
    const y = y0 + (i + 0.5) * k;
    R.draw("M0 -1 C0.42 -0.62 0.62 -0.3 0.62 0 C0.62 0.3 0.42 0.62 0 1 C-0.42 0.62 -0.62 0.3 -0.62 0 C-0.62 -0.3 -0.42 -0.62 0 -1 Z", {
      m: chain(T(x, y), S(6.4 * u, 8.6 * u)), bevel: 2.4 * u, depth: 1.1, fill: (a, b) => mix(hex("#0a5a44"), hex("#35b58a"), clamp(0.5 - b * 0.55 - a * 0.25)), gloss: 1.1, rim: { w: 1.1 * u }, shadow: { dx: 0, dy: 1.4 * u, r: 2 * u, a: 0.5 }
    });
    const Y = y + k / 2;
    if (i < n - 1) {
      R.gem(x, Y, 2.7 * u, 2.7 * u, RUBY);
      for (const f of [-1, 1])
        M.bead(R, x, Y + f * 5 * u, 1.5 * u, J.PEARL);
    }
  }
}

/** jewelled belt: pearl rail, garnet band with set-stone links, enamel scallops with drops. P = link pitch in u. Total height 88u. */
function belt(R, y, u, P = 90, o = {}) {
  const W = R.w, cx = W / 2;
  const rc = (a, b) => [["M", -40, y + a * u], ["L", W + 40, y + a * u], ["L", W + 40, y + b * u], ["L", -40, y + b * u], ["Z"]];
  const sh = { dx: 0, dy: 3 * u, r: 4 * u, a: 0.55 };
  const c1 = o.c1 || "#6d1229", c2 = o.c2 || "#97203f", sc = o.scallop || ["#07474b", "#137f86"];
  const st = (P / 2) * u;
  const N = Math.ceil(W / st / 2) + 1;
  for (let i = -N; i <= N; i++) {
    const x = cx + (i + 0.5) * st, w = st / 2;
    if (x < -st || x > W + st)
      continue;
    const by = y + 47 * u;
    M.bead(R, x, by + 30 * u, 2.2 * u, {});
    M.bead(R, x, by + 35.4 * u, 3 * u, J.PEARL);
    R.draw(`M${-w} -6 L${w} -6 L${w} 0 C${w * 0.98} ${13 * u} ${w * 0.4} ${17 * u} 0 ${28 * u} C${-w * 0.4} ${17 * u} ${-w * 0.98} ${13 * u} ${-w} 0 Z`, {
      m: T(x, by), bevel: 3 * u, depth: 0.6, fill: (a, b) => mix(hex(sc[1]), hex(sc[0]), clamp(b / (22 * u))), gloss: 0.7, rim: { w: 1.7 * u }, shadow: { dx: 0, dy: 3 * u, r: 4 * u, a: 0.5 }
    });
    R.draw(M.petal(0.42, 0.6, 0.4), {
      m: chain(T(x, by + 21 * u), S(12.5 * u)), bevel: 2.4 * u, depth: 1, fill: i % 2 ? RUBY : "#fff1dc", gloss: 1, rim: { w: 0.9 * u }
    });
  }
  R.draw(rc(-2, 14), { bevel: 3 * u, depth: 1.1, metal: 1, shadow: { dx: 0, dy: -3 * u, r: 6 * u, a: 0.5 } });
  R.draw(rc(2.6, 9.6), { bevel: 1.5 * u, depth: 0, fill: "#0d4a48", gloss: 0.5 });
  const pb = (P / 12) * u;
  for (let i = -N * 7; i <= N * 7; i++) {
    const x = cx + i * pb;
    if (x > -9 && x < W + 9)
      M.bead(R, x, y + 6.1 * u, 2.9 * u, J.PEARL);
  }
  R.draw(rc(12, 46), {
    bevel: 2 * u, depth: 0.4, fill: (a, b, d, x, yy) => mix(hex(c1), hex(c2), clamp(0.5 + 0.45 * Math.sin((yy - y) / (34 * u) * PI))), gloss: 0.5, rim: { w: 1.6 * u }
  });
  R.engrave((X, Y) => 0.5 * Math.sin(X * (0.9 / u)) * Math.sin(Y * (0.9 / u)), { path: rc(14, 44), gloss: 0.3 });
  R.draw(rc(44, 50), { bevel: 2.6 * u, depth: 1.2, metal: 1, shadow: sh });
  const my = y + 29 * u;
  for (let i = -N; i <= N; i++) {
    const x = cx + i * P * u;
    if (x > -P * u && x < W + P * u) {
      for (const f of [-1, 1]) {
        R.draw("M-1 0 C-0.6 -0.5 -0.3 -0.62 0 -0.62 C0.3 -0.62 0.6 -0.5 1 0 C0.6 0.5 0.3 0.62 0 0.62 C-0.3 0.62 -0.6 0.5 -1 0 Z", {
          m: chain(T(x + f * 25.5 * u, my), S(8.4 * u, 7.4 * u)), bevel: 2.4 * u, depth: 1.1, fill: (a, b) => mix(hex("#0a5a44"), hex("#35b58a"), clamp(0.5 - b * 0.7 - a * 0.2)), gloss: 1.1, rim: { w: 1.1 * u }, shadow: { dx: 0, dy: 1.4 * u, r: 2 * u, a: 0.5 }
        });
      }
      for (let k = 0; k < 10; k++)
        R.draw(M.petal(0.4, 0.56, 0.4), {
          m: chain(T(x, my), Rot(k * 36), S(14 * u)), bevel: 2.4 * u, depth: 0.7, fill: M.petalFill(0.4, M.cream, 0.06), gloss: 0.6, rim: { w: 0.9 * u }, shadow: { dx: 0, dy: 1.4 * u, r: 2 * u, a: 0.45 }
        });
      R.gem(x, my, 5.4 * u, 5.4 * u, RUBY);
    }
    const X = x + (P / 2) * u;
    if (X > -20 * u && X < W + 20 * u) {
      R.draw("M0 -1 L1 0 L0 1 L-1 0 Z", {
        m: chain(T(X, my), S(8.6 * u, 10.5 * u)), bevel: 2.4 * u, depth: 0.8, fill: "#137f86", gloss: 0.9, rim: { w: 1.3 * u }, shadow: { dx: 0, dy: 1.4 * u, r: 2 * u, a: 0.5 }
      });
      M.bead(R, X, my, 2.6 * u, J.PEARL);
    }
  }
}

/** soft flame, own layer so that it can move */
function flame(u, h = 34) {
  const W = Math.round(26 * u), H = Math.round((h + 8) * u), o = Buffer.alloc(W * H * 4);
  const cx = W / 2;
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      let r = 0, g = 0, b = 0, a = 0;
      for (const [sx, sy] of [[0.25, 0.25], [0.75, 0.25], [0.25, 0.75], [0.75, 0.75]]) {
        const t = 1 - (y + sy - 4 * u) / (h * u);
        const px = (x + sx - cx) / (h * u);
        if (t < 0 || t > 1)
          continue;
        const w = 0.2 * Math.pow(Math.sin(PI * Math.pow(t, 0.55)), 0.9) * (1 - 0.35 * t);
        const d = Math.abs(px) / (w + 1e-4);
        const e = smooth(1, 0.72, d);
        if (e <= 0)
          continue;
        const core = smooth(0.62, 0.02, d) * smooth(0.72, 0.16, t) * 0.92;
        const blue = smooth(0.16, 0, t) * 0.5;
        const c = mix(mix(hex("#e2610f"), hex("#ffbe36"), clamp(1.3 - d * 1.15 - t * 0.12)), hex("#fffbe6"), core);
        r += (c[0] * (1 - blue) + 0.35 * blue) * e;
        g += (c[1] * (1 - blue) + 0.45 * blue) * e;
        b += (c[2] * (1 - blue) + 0.8 * blue) * e;
        a += e;
      }
      const i = (y * W + x) * 4;
      if (a > 0) {
        o[i] = clamp(r / a) * 255;
        o[i + 1] = clamp(g / a) * 255;
        o[i + 2] = clamp(b / a) * 255;
        o[i + 3] = (a / 4) * 250;
      }
    }
  return K.sharp(o, { raw: { width: W, height: H, channels: 4 } });
}

export { mandala, kalgi, samai, stoneLine, belt, flame };
