// Scene pieces for the Minakari key visual.
import * as K from "./studio.mjs";
import * as M from "./motifs.mjs";
import * as J from "./jewels.mjs";
import { hex, mix, fbm, hash, smooth, clamp, T, S, Rot, chain, edt, coverage, flatten } from "./studio.mjs";

/** Engraved ogee trellis with a lotus sprig in every cell. */
const jaal = (P, Q) => (x, y) => {
  const k = (2 * Math.PI) / Q, c = Math.cos(k * y), sl = Math.sin(k * y) * k * P * 0.5;
  let g = 0;
  for (const s of [1, -1]) {
    const u = x - s * P * 0.5 * c;
    const d = Math.abs(((u % P) + P * 1.5) % P - P / 2) / Math.sqrt(1 + sl * sl);
    g = Math.max(g, Math.exp(-(d * d) / 5));
  }
  let h = g * 1.5;
  for (const [ox, oy] of [[0, 0], [0.5, 0.5]]) {
    const cx = ((x / P + ox) % 1 + 1) % 1 - 0.5, cy = ((y / Q + oy + 0.25) % 1 + 1) % 1 - 0.5;
    const X = cx * P, Y = cy * Q + P * 0.1, r = Math.hypot(X, Y), a = Math.atan2(X, -Y);
    if (Math.abs(a) < 1.9 && r < P * 0.3) {
      const lobe = Math.abs(Math.cos(a * 2.5));
      const R0 = P * (0.14 + 0.13 * lobe) * (1 - 0.12 * Math.abs(a));
      h += 1.1 * Math.exp(-Math.pow((r - R0) / 1.6, 2)) + 0.5 * smooth(P * 0.1, 0, r);
    }
  }
  return h;
};

/** ivory paper with faint fibres and a warm edge */
const paper = (x, y, d) => {
  const n = fbm(x / 70, y / 70, 5, 3), f = fbm(x / 2.6, y / 2.6, 2, 11), g = fbm(x / 14, y / 3.2, 3, 21);
  return mix(hex("#fdf6e7"), hex("#f2e2c4"), clamp(n * 0.55 + 0.5 * smooth(110, 0, d) - 0.05)).map((c) => c * (0.975 + 0.03 * f + 0.014 * g));
};

const gold = (h) => ({ h, metal: 1 });

/** Arch: panel, mouldings, enamel channel with pearls placed on the channel's own centre line. */
function arch(R, path, o = {}) {
  const k = o.k ?? 1;
  const { w: W, h: H } = R;
  if (!o.open)
    R.draw(path, { bevel: 2, depth: 0, gloss: 0.02, fill: o.fill || ((u, v, d, x, y) => paper(x, y, d / k)) });
  const ch = o.channel || "#7a1430";
  R.mould(path, [-34 * k, 12 * k], (s) => {
    const r = -s / k;
    if (r < -8.5)
      return gold(Math.sin(((r + 12) / 3.5) * Math.PI) * 1.5 * k);
    if (r < -3)
      return { h: 0, metal: 0, col: hex("#0f5a42"), gloss: 0.5 };
    if (r < 9) {
      const t = (r + 3) / 12;
      return gold(Math.sin(t * Math.PI) * 5.2 * k);
    }
    if (r < 24) {
      const t = (r - 9) / 15;
      return {
        h: Math.sin(t * Math.PI) * 1.2 * k, metal: 0, col: mix(hex(ch), hex("#a92a4c"), Math.sin(t * Math.PI) * 0.6), gloss: 0.6
      };
    }
    const t = (r - 24) / 10;
    return gold(Math.sin(t * Math.PI) * 3.6 * k);
  }, { shadow: { r: 13 * k, a: 0.6, dy: 9 * k } });
  const sdf = R.lastSdf;
  const placed = [];
  const step = (o.gap ?? 15) * k, target = -16.5 * k;
  const fl = flatten(path, K.I, 70)[0];
  for (let i = 1; i < fl.length; i++) {
    const a = fl[i - 1], b = fl[i], L = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (L < 0.01)
      continue;
    const seg = Math.max(1, Math.ceil(L / 2));
    for (let q = 0; q < seg; q++) {
      let x = a[0] + ((b[0] - a[0]) * q) / seg, y = a[1] + ((b[1] - a[1]) * q) / seg;
      const nx = (b[1] - a[1]) / L, ny = -(b[0] - a[0]) / L;
      let sgn = 1;
      const at = (X, Y) => {
        const xi = clamp(Math.round(X), 1, W - 2), yi = clamp(Math.round(Y), 1, H - 2);
        return sdf[yi * W + xi];
      };
      if (at(x + nx * 6, y + ny * 6) > at(x - nx * 6, y - ny * 6))
        sgn = -1;
      x += nx * sgn * -target;
      y += ny * sgn * -target;
      for (let it = 0; it < 14; it++) {
        const s = at(x, y) - target;
        const gx = (at(x + 2, y) - at(x - 2, y)) / 4, gy = (at(x, y + 2) - at(x, y - 2)) / 4;
        const g = Math.hypot(gx, gy) || 1;
        x -= (s * gx) / g * 0.7;
        y -= (s * gy) / g * 0.7;
        if (Math.abs(s) < 0.6)
          break;
      }
      if (Math.abs(at(x, y) - target) > 2 || y > H + 4 || x < 2 || x > W - 2 || y < 2)
        continue;
      if (placed.every((p) => Math.hypot(p[0] - x, p[1] - y) >= step))
        placed.push([x, y]);
    }
  }
  placed.forEach(([x, y]) => M.bead(R, x, y, 4.3 * k, J.PEARL));
  return placed;
}

/** Fill the free part of a region with leaves, buds, blossoms and gold grains, largest gap first. */
function fill(R, region, o = {}) {
  const c = coverage(flatten(region, K.I, 40), R.w, R.h, 0);
  const { x0, y0, w, h, cov } = c;
  const free = new Float32Array(w * h);
  const rng = (i) => hash(i, o.seed ?? 3, 17);
  const k = o.k ?? 1;
  let n = 0;
  for (let it = 0; it < (o.max ?? 120); it++) {
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) {
        const j = (y + y0) * R.w + x + x0;
        free[y * w + x] = x > 0 && y > 0 && x < w - 1 && y < h - 1 && cov[y * w + x] > 0.5 && !R.occ[j] ? 1 : 0;
      }
    const d = edt(free, w, h);
    let b = 0, bi = 0;
    for (let i = 0; i < d.length; i++) {
      const lim = d[i] * (0.94 + 0.06 * hash(i % w, (i / w) | 0, 5));
      if (lim > b) {
        b = lim;
        bi = i;
      }
    }
    if (b < (o.min ?? 4.2))
      break;
    const X = (bi % w) + x0, Y = ((bi / w) | 0) + y0;
    const ang = o.angle ? o.angle(X, Y) : rng(it) * 360;
    n++;
    if (b > 21 * k)
      J.blossom(R, X, Y, b * 0.92, ang, rng(it + 99) > 0.45 ? {} : { pal: M.pink });
    else if (b > 13.5 * k) {
      M.leaf(R, X + Math.sin((ang * Math.PI) / 180) * -b, Y + Math.cos((ang * Math.PI) / 180) * b, b * 2.05, ang, { w: 0.27, veins: 5 });
    }
    else if (b > 8 * k) {
      M.leaf(R, X + Math.sin((ang * Math.PI) / 180) * -b, Y + Math.cos((ang * Math.PI) / 180) * b, b * 2.1, ang, { w: 0.3, veins: 4 });
    }
    else {
      M.bead(R, X, Y, Math.min(3.1 * k, b * 0.55), {});
      const q9 = Math.max(4, Math.round(9 * k));
      for (let y = -q9; y <= q9; y++)
        for (let x = -q9; x <= q9; x++)
          if (x * x + y * y < q9 * q9) {
            const xx = X + x, yy = Y + y;
            if (xx >= 0 && yy >= 0 && xx < R.w && yy < R.h)
              R.occ[yy * R.w + xx] = 1;
          }
    }
  }
  return n;
}

/** lotus pad seen from the side */
function pad(R, x, y, r, rot = 0) {
  const d = "M0 0.05 C-0.3 0.34 -0.92 0.3 -1.02 0.02 C-1.08 -0.2 -0.66 -0.42 0 -0.42 C0.66 -0.42 1.08 -0.2 1.02 0.02 C0.92 0.3 0.3 0.34 0 0.05 Z";
  R.draw(d, {
    m: chain(T(x, y), Rot(rot), S(r)), bevel: r * 0.13, depth: 0.7, gloss: 0.35, rim: { w: Math.max(1, r * 0.022) }, shadow: { dx: 0, dy: r * 0.07, r: r * 0.09, a: 0.5 }, fill: (u, v) => {
      const a = Math.atan2(v - 0.05, u), rr = Math.hypot(u, v - 0.05);
      const ray = Math.abs(((a * 5.1) % 1 + 1) % 1 - 0.5) * 2;
      return M.green(clamp(0.3 + 0.34 * rr + 0.4 * smooth(0.88, 1, ray) * (1 - 0.4 * rr) - (v < -0.1 ? 0.08 : 0)));
    }
  });
}

export { jaal, arch, fill, pad, gold };
