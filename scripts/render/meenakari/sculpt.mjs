// Extends the relief renderer: inflated (balloon) forms, tubes with rings, engraving under enamel, cabochon stones.
import * as K from "./relief.mjs";
import * as M from "./motifs.mjs";
import { coverage, edt, blur, Relief, parse, flatten, inv, ap, clamp, lerp, smooth, hex, I } from "./relief.mjs";
const P = Relief.prototype;

/** Solve lap(u) = -1 inside the mask on a small grid; sqrt(u) looks like a pressed (repousse) metal form. */
function inflateField(cov, w, h) {
  const k = Math.max(1, Math.max(w, h) / 150), W = Math.ceil(w / k) + 2, H = Math.ceil(h / k) + 2;
  const m = new Uint8Array(W * H), u = new Float32Array(W * H);
  for (let y = 1; y < H - 1; y++)
    for (let x = 1; x < W - 1; x++) {
      const X = Math.min(w - 1, Math.floor((x - 0.5) * k)), Y = Math.min(h - 1, Math.floor((y - 0.5) * k));
      m[y * W + x] = cov[Y * w + X] > 0.5 ? 1 : 0;
    }
  const om = 1.93;
  for (let it = 0; it < 420; it++)
    for (let y = 1; y < H - 1; y++)
      for (let x = 1; x < W - 1; x++) {
        const i = y * W + x;
        if (!m[i])
          continue;
        const n = (u[i - 1] + u[i + 1] + u[i - W] + u[i + W] + 1) / 4;
        u[i] += om * (n - u[i]);
      }
  let mx = 0;
  for (const q of u)
    if (q > mx)
      mx = q;
  const s = new Float32Array(W * H);
  for (let i = 0; i < s.length; i++)
    s[i] = Math.sqrt(Math.max(0, u[i]) / (mx || 1));
  const out = new Float32Array(w * h);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const fx = x / k + 1 - 0.0, fy = y / k + 1 - 0.0;
      const xi = Math.min(W - 2, Math.floor(fx)), yi = Math.min(H - 2, Math.floor(fy)), a = fx - xi, b = fy - yi;
      out[y * w + x] = lerp(lerp(s[yi * W + xi], s[yi * W + xi + 1], a), lerp(s[(yi + 1) * W + xi], s[(yi + 1) * W + xi + 1], a), b);
    }
  return blur(out, w, h, k * 1.1);
}

/** Inflated form. o: m, high (px), fill(u,v), metal, gloss, rim, bump(u,v), shadow, alpha, tilt:[gx,gy] */
P.puff = function (path, o = {}) {
  const cmds = typeof path === "string" ? parse(path) : path;
  const m = o.m || I;
  const r = coverage(flatten(cmds, m, o.steps || 26), this.w, this.h, 3);
  if (!r)
    return this;
  const { cov, x0, y0, w, h } = r, W = this.w;
  if (o.shadow)
    this.cast(cov, x0, y0, w, h, o.shadow);
  const f = inflateField(cov, w, h), d = edt(cov, w, h), im = inv(m), hi = o.high ?? 10, rim = o.rim;
  const hg = new Float32Array(w * h);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const i = y * w + x;
      let v = f[i] * hi;
      if (rim && d[i] < rim.w)
        v = Math.sin((d[i] / rim.w) * Math.PI) * rim.w * 0.55 * (rim.depth ?? 1);
      else if (o.bump) {
        const [u, q] = ap(im, x + x0 + 0.5, y + y0 + 0.5);
        v += o.bump(u, q, d[i], f[i]) * smooth(0, 4, d[i]);
      }
      hg[i] = v;
    }
  const at = (x, y) => hg[clamp(y, 0, h - 1) * w + clamp(x, 0, w - 1)];
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const i = y * w + x;
      let c = cov[i];
      if (c <= 0)
        continue;
      const X = x + x0, Y = y + y0, [u, v] = ap(im, X + 0.5, Y + 0.5);
      if (o.alpha)
        c *= typeof o.alpha === "function" ? o.alpha(u, v) : o.alpha;
      if (c <= 0)
        continue;
      const inR = rim && d[i] < rim.w;
      let gx = (at(x + 1, y) - at(x - 1, y)) * 0.5, gy = (at(x, y + 1) - at(x, y - 1)) * 0.5;
      const g = Math.hypot(gx, gy);
      if (g > 2.4) {
        gx *= 2.4 / g;
        gy *= 2.4 / g;
      }
      const col = inR ? (rim.col ? hex(rim.col) : [0.8, 0.6, 0.3]) : typeof o.fill === "function" ? o.fill(u, v, d[i], f[i]) : typeof o.fill === "string" ? hex(o.fill) : [0.8, 0.6, 0.3];
      this.put(Y * W + X, c, col, -gx, -gy, inR ? rim.metal ?? 1 : typeof o.metal === "function" ? o.metal(u, v, d[i]) : o.metal ?? 0, inR ? 0.4 : o.gloss ?? 0.2);
    }
  return this;
};
P.cast = function (cov, x0, y0, w, h, { dx = 0, dy = 5, r = 6, a = 0.5 }) {
  const pad = Math.ceil(r * 3) + Math.ceil(Math.max(Math.abs(dx), Math.abs(dy)));
  const sw = w + pad * 2;
  const sh = h + pad * 2;
  const s = new Float32Array(sw * sh);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++)
      s[(y + pad) * sw + x + pad] = cov[y * w + x];
  const b = blur(s, sw, sh, r);
  for (let y = 0; y < sh; y++) {
    const Y = y + y0 - pad + Math.round(dy);
    if (Y < 0 || Y >= this.h)
      continue;
    for (let x = 0; x < sw; x++) {
      const X = x + x0 - pad + Math.round(dx);
      if (X < 0 || X >= this.w)
        continue;
      const k = b[y * sw + x] * a;
      if (k > 0.002)
        this.sh[Y * this.w + X] *= 1 - k;
    }
  }
};

/** Round tube along pts [[x,y,r],...] (already in pixels). o: ring(t,s)->height factor, fill(t,q), metal, fade(t)->alpha, flat, shadow */
P.tube = function (pts, o = {}) {
  const n = pts.length;
  const len = [0];
  for (let i = 1; i < n; i++)
    len.push(len[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const total = len[n - 1];
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (const [x, y, r] of pts) {
    x0 = Math.min(x0, x - r);
    y0 = Math.min(y0, y - r);
    x1 = Math.max(x1, x + r);
    y1 = Math.max(y1, y + r);
  }
  x0 = Math.max(0, Math.floor(x0) - 2);
  y0 = Math.max(0, Math.floor(y0) - 2);
  x1 = Math.min(this.w, Math.ceil(x1) + 2);
  y1 = Math.min(this.h, Math.ceil(y1) + 2);
  const w = x1 - x0, h = y1 - y0;
  if (w <= 0 || h <= 0)
    return this;
  const cov = new Float32Array(w * h);
  const Tt = new Float32Array(w * h);
  const Q = new Float32Array(w * h);
  const Dx = new Float32Array(w * h);
  const Dy = new Float32Array(w * h);
  const Rr = new Float32Array(w * h).fill(1);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const px = x + x0 + 0.5, py = y + y0 + 0.5;
      let best = 1e9, bt = 0, bx = 0, by = 0, br = 1;
      for (let i = 1; i < n; i++) {
        const a = pts[i - 1], b = pts[i], vx = b[0] - a[0], vy = b[1] - a[1], L = vx * vx + vy * vy || 1;
        const t = clamp(((px - a[0]) * vx + (py - a[1]) * vy) / L);
        const r = a[2] + (b[2] - a[2]) * t;
        const dx = px - a[0] - vx * t;
        const dy = py - a[1] - vy * t;
        const q = Math.hypot(dx, dy) / r;
        const later = o.over ? q - (i / n) * 0.0001 : q;
        if (o.over ? (q < 1 ? true : later < best) : later < best) {
          if (o.over && q >= 1 && best < 1)
            continue;
          best = o.over && q < 1 ? q : later;
          bt = (len[i - 1] + (len[i] - len[i - 1]) * t) / total;
          bx = dx;
          by = dy;
          br = r;
        }
      }
      const i = y * w + x;
      cov[i] = clamp((1 - best) * br + 0.5);
      Tt[i] = bt;
      Q[i] = best;
      Dx[i] = bx;
      Dy[i] = by;
      Rr[i] = br;
    }
  if (o.shadow)
    this.cast(cov, x0, y0, w, h, o.shadow);
  const fl = o.flat ?? 0.9;
  const hg = new Float32Array(w * h);
  for (let i = 0; i < hg.length; i++)
    if (o.ring)
      hg[i] = o.ring(Tt[i] * total, Tt[i], Q[i]);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const i = y * w + x;
      let c = cov[i];
      if (c <= 0)
        continue;
      if (o.fade)
        c *= o.fade(Tt[i]);
      if (c <= 0)
        continue;
      const q = Math.min(0.985, Q[i]), z = Math.sqrt(1 - q * q);
      let nx = (Dx[i] / Rr[i] / z) * fl, ny = (Dy[i] / Rr[i] / z) * fl;
      const g = Math.hypot(nx, ny);
      if (g > 2.6) {
        nx *= 2.6 / g;
        ny *= 2.6 / g;
      }
      if (o.ring) {
        const at = (X, Y) => hg[clamp(Y, 0, h - 1) * w + clamp(X, 0, w - 1)];
        if (x > 0 && y > 0 && x < w - 1 && y < h - 1 && Math.abs(at(x + 1, y) - at(x - 1, y)) < 3 && Math.abs(at(x, y + 1) - at(x, y - 1)) < 3) {
          nx -= (at(x + 1, y) - at(x - 1, y)) * 0.5;
          ny -= (at(x, y + 1) - at(x, y - 1)) * 0.5;
        }
      }
      const f = typeof o.fill === "function" ? o.fill(Tt[i], Q[i]) : typeof o.fill === "string" ? hex(o.fill) : [0.8, 0.6, 0.3];
      this.put((y + y0) * this.w + x + x0, c, f, nx, ny, o.metal ?? 1, o.gloss ?? 0.3);
    }
  return this;
};

/** Engrave the current surface: fn(x,y)->height in px, inside an optional mask path. */
P.engrave = function (fn, o = {}) {
  let mask = null;
  if (o.path)
    mask = coverage(flatten(typeof o.path === "string" ? parse(o.path) : o.path, o.m || I, 30), this.w, this.h);
  const x0 = mask ? mask.x0 : 0;
  const y0 = mask ? mask.y0 : 0;
  const w = mask ? mask.w : this.w;
  const h = mask ? mask.h : this.h;
  const e = 0.8;
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const c = mask ? mask.cov[y * w + x] : 1;
      if (c <= 0)
        continue;
      const X = x + x0, Y = y + y0, j = Y * this.w + X;
      const k = c * (1 - (o.onlyEnamel ? this.metal[j] : 0));
      if (k <= 0)
        continue;
      const gx = (fn(X + e, Y) - fn(X - e, Y)) / (2 * e), gy = (fn(X, Y + e) - fn(X, Y - e)) / (2 * e);
      this.nx[j] -= gx * k;
      this.ny[j] -= gy * k;
      if (o.gloss)
        this.gl[j] = Math.max(this.gl[j], o.gloss * k);
      if (o.tint) {
        const t = o.tint(X, Y);
        for (let q = 0; q < 3; q++)
          this.col[j * 3 + q] *= lerp(1, t, k);
      }
    }
  return this;
};

/** Cabochon stone in a gold collet. */
P.gem = function (x, y, rx, ry, col, o = {}) {
  const { T, S, Rot, chain } = K;
  const m = chain(T(x, y), Rot(o.rot || 0), S(rx, ry));
  const sh = { dx: 0, dy: Math.max(1, ry * 0.25), r: Math.max(1, ry * 0.35), a: 0.55 };
  const base = hex(col);
  const shape = o.shape || M.circ(1);
  this.draw(shape, { m: chain(m, S(1.34)), bevel: Math.max(1.4, rx * 0.3), depth: 1.3, metal: 1, shadow: sh });
  this.puff(shape, {
    m, high: rx * 0.62, gloss: 1.1, fill: (u, v) => {
      const r = Math.hypot(u, v);
      const lit = smooth(1, 0.1, Math.hypot(u - 0.25, v - 0.42));
      const k = 0.55 + 0.75 * lit - 0.15 * smooth(0.7, 1, r);
      return base.map((q) => clamp(q * k + 0.1 * lit * lit));
    }
  });
  const hx = x - rx * 0.32, hy = y - ry * 0.38;
  this.draw(M.circ(1), { m: chain(T(hx, hy), Rot(-35), S(rx * 0.26, ry * 0.15)), bevel: 1, depth: 0, fill: "#ffffff", alpha: 0.75 });
  return this;
};

export * from "./relief.mjs";
