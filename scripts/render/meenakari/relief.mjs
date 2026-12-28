// Small relief renderer: vector outlines -> per-shape bevel (distance transform) -> normals -> gold / enamel shading.
import sharp from "sharp";

const clamp = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x);

const lerp = (a, b, t) => a + (b - a) * t;

const smooth = (a, b, x) => {
  const t = clamp((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};

const hex = (h) => [parseInt(h.slice(1, 3), 16) / 255, parseInt(h.slice(3, 5), 16) / 255, parseInt(h.slice(5, 7), 16) / 255];

const mix = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];

const ramp = (stops) => {
  const s = stops.map(([t, c]) => [t, typeof c === "string" ? hex(c) : c]);
  return (t) => {
    t = clamp(t);
    for (let i = 1; i < s.length; i++)
      if (t <= s[i][0])
        return mix(s[i - 1][1], s[i][1], (t - s[i - 1][0]) / (s[i][0] - s[i - 1][0] || 1));
    return s[s.length - 1][1];
  };
};

// ---- noise
const hash = (x, y, s = 0) => {
  let h = (x * 374761393 + y * 668265263 + s * 1274126177) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
};

const vnoise = (x, y, s = 0) => {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const xf = x - xi;
  const yf = y - yi;
  const u = xf * xf * (3 - 2 * xf);
  const v = yf * yf * (3 - 2 * yf);
  return lerp(lerp(hash(xi, yi, s), hash(xi + 1, yi, s), u), lerp(hash(xi, yi + 1, s), hash(xi + 1, yi + 1, s), u), v);
};

const fbm = (x, y, o = 4, s = 0) => {
  let a = 0.5, f = 1, r = 0, n = 0;
  for (let i = 0; i < o; i++) {
    r += a * vnoise(x * f, y * f, s + i);
    n += a;
    a *= 0.5;
    f *= 2.03;
  }
  return r / n;
};

// ---- paths: arrays of commands [M x y] [L x y] [C ...] [Q ...] [Z]
const I = [1, 0, 0, 1, 0, 0];

const mul = (m, n) => [
  m[0] * n[0] + m[2] * n[1], m[1] * n[0] + m[3] * n[1], m[0] * n[2] + m[2] * n[3], m[1] * n[2] + m[3] * n[3], m[0] * n[4] + m[2] * n[5] + m[4], m[1] * n[4] + m[3] * n[5] + m[5]
];

const T = (x, y) => [1, 0, 0, 1, x, y];

const S = (a, b = a) => [a, 0, 0, b, 0, 0];

const Rot = (d) => {
  const r = (d * Math.PI) / 180;
  return [Math.cos(r), Math.sin(r), -Math.sin(r), Math.cos(r), 0, 0];
};

const chain = (...ms) => ms.reduce((a, b) => mul(a, b), I);

const ap = (m, x, y) => [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]];

const inv = (m) => {
  const d = m[0] * m[3] - m[1] * m[2];
  return [m[3] / d, -m[1] / d, -m[2] / d, m[0] / d, (m[2] * m[5] - m[3] * m[4]) / d, (m[1] * m[4] - m[0] * m[5]) / d];
};

/** "M0 0 C..." -> commands */
function parse(d) {
  const out = [];
  const re = /([MLCQZHV])([^MLCQZHV]*)/gi;
  let m, cx = 0, cy = 0;
  while ((m = re.exec(d))) {
    const c = m[1].toUpperCase(), rel = m[1] !== c && c !== "Z";
    const n = (m[2].match(/-?\d*\.?\d+(?:e-?\d+)?/g) || []).map(Number);
    if (c === "Z") {
      out.push(["Z"]);
      continue;
    }
    const k = { M: 2, L: 2, C: 6, Q: 4, H: 1, V: 1 }[c];
    for (let i = 0; i < n.length; i += k) {
      let a = n.slice(i, i + k);
      if (c === "H")
        a = [a[0] + (rel ? cx : 0), cy];
      else if (c === "V")
        a = [cx, a[0] + (rel ? cy : 0)];
      else if (rel)
        a = a.map((v, j) => v + (j % 2 ? cy : cx));
      out.push([c === "H" || c === "V" ? "L" : c === "M" && i ? "L" : c, ...a]);
      cx = a[a.length - 2];
      cy = a[a.length - 1];
    }
  }
  return out;
}

function flatten(cmds, m = I, steps = 18) {
  const subs = [];
  let cur = null, x = 0, y = 0;
  const push = (px, py) => cur.push(ap(m, px, py));
  for (const c of cmds) {
    if (c[0] === "M") {
      cur = [];
      subs.push(cur);
      x = c[1];
      y = c[2];
      push(x, y);
    }
    else if (c[0] === "L") {
      x = c[1];
      y = c[2];
      push(x, y);
    }
    else if (c[0] === "C") {
      const [, a, b, d, e, f, g] = c;
      for (let i = 1; i <= steps; i++) {
        const t = i / steps, u = 1 - t;
        push(u * u * u * x + 3 * u * u * t * a + 3 * u * t * t * d + t * t * t * f, u * u * u * y + 3 * u * u * t * b + 3 * u * t * t * e + t * t * t * g);
      }
      x = f;
      y = g;
    }
    else if (c[0] === "Q") {
      const [, a, b, f, g] = c;
      for (let i = 1; i <= steps; i++) {
        const t = i / steps, u = 1 - t;
        push(u * u * x + 2 * u * t * a + t * t * f, u * u * y + 2 * u * t * b + t * t * g);
      }
      x = f;
      y = g;
    }
  }
  return subs;
}

// ---- raster: coverage with 4 sub-scanlines, non-zero winding
function coverage(subs, W, H, pad = 2) {
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (const s of subs)
    for (const [x, y] of s) {
      x0 = Math.min(x0, x);
      y0 = Math.min(y0, y);
      x1 = Math.max(x1, x);
      y1 = Math.max(y1, y);
    }
  x0 = Math.max(0, Math.floor(x0) - pad);
  y0 = Math.max(0, Math.floor(y0) - pad);
  x1 = Math.min(W, Math.ceil(x1) + pad);
  y1 = Math.min(H, Math.ceil(y1) + pad);
  const w = x1 - x0, h = y1 - y0;
  if (w <= 0 || h <= 0)
    return null;
  const cov = new Float32Array(w * h);
  const SUB = 4;
  const edges = [];
  for (const s of subs)
    for (let i = 0; i < s.length; i++) {
      const a = s[i], b = s[(i + 1) % s.length];
      if (a[1] !== b[1])
        edges.push(a[1] < b[1] ? [a[0], a[1], b[0], b[1], 1] : [b[0], b[1], a[0], a[1], -1]);
    }
  edges.sort((p, q) => p[1] - q[1]);
  let ei = 0;
  let act = [];
  for (let sy = 0; sy < h * SUB; sy++) {
    const yy = y0 + (sy + 0.5) / SUB;
    while (ei < edges.length && edges[ei][1] <= yy)
      act.push(edges[ei++]);
    act = act.filter((e) => e[3] > yy);
    const xs = act.map((e) => [e[0] + ((yy - e[1]) / (e[3] - e[1])) * (e[2] - e[0]), e[4]]).sort((p, q) => p[0] - q[0]);
    let wind = 0;
    const row = Math.floor(sy / SUB) * w;
    for (let i = 0; i < xs.length - 1; i++) {
      wind += xs[i][1];
      if (!wind)
        continue;
      const a = clamp(xs[i][0] - x0, 0, w), b = clamp(xs[i + 1][0] - x0, 0, w);
      if (b <= a)
        continue;
      const ia = Math.floor(a), ib = Math.min(w - 1, Math.floor(b));
      if (ia === ib)
        cov[row + ia] += (b - a) / SUB;
      else {
        cov[row + ia] += (ia + 1 - a) / SUB;
        for (let x = ia + 1; x < ib; x++)
          cov[row + x] += 1 / SUB;
        if (ib < w)
          cov[row + ib] += (b - ib) / SUB;
      }
    }
  }
  for (let i = 0; i < cov.length; i++)
    cov[i] = clamp(cov[i]);
  return { cov, x0, y0, w, h };
}

/** distance (px) from every inside pixel to the outside (sub-pixel edges from coverage) */
function edt(cov, w, h, inside = true) {
  const INF = 1e12, f = new Float64Array(w * h);
  for (let i = 0; i < f.length; i++) {
    const c = inside ? cov[i] : 1 - cov[i];
    f[i] = c <= 0.001 ? 0 : c < 0.999 ? c * c : INF;
  }
  const n = Math.max(w, h), v = new Int32Array(n), z = new Float64Array(n + 1), g = new Float64Array(n);
  const pass = (len, off, st) => {
    let k = 0;
    v[0] = 0;
    z[0] = -INF;
    z[1] = INF;
    for (let q = 1; q < len; q++) {
      const fq = f[off + q * st];
      let s = (fq + q * q - (f[off + v[k] * st] + v[k] * v[k])) / (2 * q - 2 * v[k]);
      while (s <= z[k]) {
        k--;
        s = (fq + q * q - (f[off + v[k] * st] + v[k] * v[k])) / (2 * q - 2 * v[k]);
      }
      k++;
      v[k] = q;
      z[k] = s;
      z[k + 1] = INF;
    }
    k = 0;
    for (let q = 0; q < len; q++) {
      while (z[k + 1] < q)
        k++;
      g[q] = (q - v[k]) * (q - v[k]) + f[off + v[k] * st];
    }
    for (let q = 0; q < len; q++)
      f[off + q * st] = g[q];
  };
  for (let x = 0; x < w; x++)
    pass(h, x, w);
  for (let y = 0; y < h; y++)
    pass(w, y * w, 1);
  const d = new Float32Array(w * h);
  for (let i = 0; i < d.length; i++)
    d[i] = Math.sqrt(Math.min(f[i], 1e8));
  return d;
}

function blur(a, w, h, r) {
  if (r < 0.5)
    return a;
  const out = Float32Array.from(a), t = new Float32Array(a.length);
  const R = Math.max(1, Math.round(r / 1.7));
  for (let k = 0; k < 3; k++) {
    for (let y = 0; y < h; y++) {
      let s = 0;
      for (let x = -R; x <= R; x++)
        s += out[y * w + clamp(x, 0, w - 1)];
      for (let x = 0; x < w; x++) {
        t[y * w + x] = s / (2 * R + 1);
        s += out[y * w + Math.min(w - 1, x + R + 1)] - out[y * w + Math.max(0, x - R)];
      }
    }
    for (let x = 0; x < w; x++) {
      let s = 0;
      for (let y = -R; y <= R; y++)
        s += t[clamp(y, 0, h - 1) * w + x];
      for (let y = 0; y < h; y++) {
        out[y * w + x] = s / (2 * R + 1);
        s += t[Math.min(h - 1, y + R + 1) * w + x] - t[Math.max(0, y - R) * w + x];
      }
    }
  }
  return out;
}
const goldRamp = ramp([[0, "#2a1604"], [0.16, "#5e3a0e"], [0.34, "#9a6a22"], [0.52, "#c99a43"], [0.68, "#e6c678"], [0.84, "#f9e8b4"], [1, "#fffdf0"]]);
const L1 = [-0.42, -0.62, 0.66], L2 = [0.55, 0.5, 0.45];

class Relief {
  constructor(w, h) {
    this.w = w;
    this.h = h;
    const n = w * h;
    this.col = new Float32Array(n * 3);
    this.nx = new Float32Array(n);
    this.ny = new Float32Array(n);
    this.metal = new Float32Array(n);
    this.sh = new Float32Array(n).fill(1);
    this.gl = new Float32Array(n);
    this.a = new Float32Array(n);
  }
  put(j, c, f, nx, ny, met, glo) {
    const a0 = this.a[j], a1 = c + a0 * (1 - c), t = c / (a1 || 1);
    for (let k = 0; k < 3; k++)
      this.col[j * 3 + k] = lerp(this.col[j * 3 + k], f[k], t);
    this.nx[j] = lerp(this.nx[j], nx, t);
    this.ny[j] = lerp(this.ny[j], ny, t);
    this.metal[j] = lerp(this.metal[j], met, t);
    this.gl[j] = lerp(this.gl[j], glo, t);
    this.sh[j] = lerp(this.sh[j], 1, c);
    this.a[j] = a1;
    if (this.occ && c > 0.25)
      this.occ[j] = 1;
  }
  ground(fn) {
    for (let y = 0; y < this.h; y++)
      for (let x = 0; x < this.w; x++) {
        const i = y * this.w + x, c = fn(x, y);
        this.col[i * 3] = c[0];
        this.col[i * 3 + 1] = c[1];
        this.col[i * 3 + 2] = c[2];
        this.a[i] = 1;
      }
    return this;
  }
  /** o: { m, bevel, depth, profile, fill, metal, rim:{w,col,metal,depth}, bump(u,v)->height, gloss, shadow:{dx,dy,r,a}, alpha } */
  draw(path, o = {}) {
    const cmds = typeof path === "string" ? parse(path) : path;
    const m = o.m || I;
    const r = coverage(flatten(cmds, m, o.steps || 18), this.w, this.h);
    if (!r)
      return this;
    const { cov, x0, y0, w, h } = r;
    const W = this.w, Hh = this.h;
    if (o.shadow) {
      const { dx = 2, dy = 5, r: br = 6, a = 0.5 } = o.shadow;
      const pad = Math.ceil(br * 3) + Math.ceil(Math.max(Math.abs(dx), Math.abs(dy)));
      const sw = w + pad * 2, sh = h + pad * 2;
      const s = new Float32Array(sw * sh);
      for (let y = 0; y < h; y++)
        for (let x = 0; x < w; x++)
          s[(y + pad) * sw + x + pad] = cov[y * w + x];
      const b = blur(s, sw, sh, br);
      for (let y = 0; y < sh; y++) {
        const Y = y + y0 - pad + Math.round(dy);
        if (Y < 0 || Y >= Hh)
          continue;
        for (let x = 0; x < sw; x++) {
          const X = x + x0 - pad + Math.round(dx);
          if (X < 0 || X >= W)
            continue;
          const k = b[y * sw + x] * a;
          if (k > 0.002)
            this.sh[Y * W + X] *= 1 - k;
        }
      }
    }
    const d = edt(cov, w, h);
    const bev = o.bevel ?? 8, dep = o.depth ?? 1, im = inv(m);
    const hgt = new Float32Array(w * h);
    const rim = o.rim;
    const prof = o.profile === "soft" ? (t) => t * t * (3 - 2 * t) : o.profile === "flat" ? (t) => (t < 1 ? t : 1) : (t) => Math.sqrt(Math.max(0, 1 - (1 - t) * (1 - t)));
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) {
        const i = y * w + x;
        if (cov[i] <= 0)
          continue;
        const dd = d[i];
        let hh;
        if (rim && dd < rim.w)
          hh = Math.sin((dd / rim.w) * Math.PI) * rim.w * 0.5 * (rim.depth ?? 1);
        else {
          const t = clamp((dd - (rim ? rim.w : 0)) / bev);
          hh = prof(t) * bev * 0.6 * dep;
          if (o.bump) {
            const [u, v] = ap(im, x + x0 + 0.5, y + y0 + 0.5);
            hh += o.bump(u, v, dd) * smooth(0, 3, dd);
          }
        }
        hgt[i] = hh;
      }
    const at = (x, y) => hgt[clamp(y, 0, h - 1) * w + clamp(x, 0, w - 1)];
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) {
        const i = y * w + x;
        let c = cov[i] * (o.alpha ?? 1);
        if (c <= 0)
          continue;
        const X = x + x0, Y = y + y0, j = Y * W + X;
        const dd = d[i];
        let gx = (at(x + 1, y) - at(x - 1, y)) * 0.5, gy = (at(x, y + 1) - at(x, y - 1)) * 0.5;
        const inRim = rim && dd < rim.w;
        let f, met, glo;
        if (inRim) {
          f = rim.col ? hex(rim.col) : [0.8, 0.6, 0.3];
          met = rim.metal ?? 1;
          glo = 0.4;
        }
        else {
          const [u, v] = ap(im, X + 0.5, Y + 0.5);
          f = typeof o.fill === "function" ? o.fill(u, v, dd, X, Y) : typeof o.fill === "string" ? hex(o.fill) : o.fill || [0.8, 0.6, 0.3];
          met = typeof o.metal === "function" ? o.metal(u, v, dd) : o.metal ?? 0;
          glo = o.gloss ?? 0.15;
        }
        this.put(j, c, f, -gx, -gy, met, glo);
      }
    return this;
  }
  /** Mouldings that follow an outline: fn(s) for the signed distance s (inside > 0) returns null or {h, metal, col, a}. */
  mould(path, range, fn, o = {}) {
    const cmds = typeof path === "string" ? parse(path) : path;
    const full = coverage(flatten(cmds, o.m || I, 40), this.w, this.h, 0);
    const W = this.w, H = this.h;
    const cov = new Float32Array(W * H);
    for (let y = 0; y < full.h; y++)
      for (let x = 0; x < full.w; x++)
        cov[(y + full.y0) * W + x + full.x0] = full.cov[y * full.w + x];
    const din = edt(cov, W, H, true), dout = edt(cov, W, H, false);
    const s = new Float32Array(W * H);
    for (let i = 0; i < s.length; i++)
      s[i] = din[i] > dout[i] ? din[i] : -dout[i];
    if (o.shadow) {
      const { r: br = 10, a = 0.5, dy = 6, dx = 0 } = o.shadow;
      const mk = new Float32Array(W * H);
      for (let i = 0; i < mk.length; i++)
        mk[i] = s[i] > range[0] && s[i] < range[1] ? 1 : 0;
      const b = blur(mk, W, H, br);
      for (let y = 0; y < H; y++)
        for (let x = 0; x < W; x++) {
          const Y = y - Math.round(dy), X = x - Math.round(dx);
          if (Y < 0 || X < 0 || Y >= H || X >= W)
            continue;
          this.sh[y * W + x] *= 1 - b[Y * W + X] * a;
        }
    }
    for (let y = 1; y < H - 1; y++)
      for (let x = 1; x < W - 1; x++) {
        const i = y * W + x, v = s[i];
        if (v < range[0] - 1 || v > range[1] + 1)
          continue;
        const p = fn(v);
        if (!p)
          continue;
        const e = 0.75;
        const dh = ((fn(v + e)?.h ?? p.h) - (fn(v - e)?.h ?? p.h)) / (2 * e);
        const gx = (s[i + 1] - s[i - 1]) * 0.5, gy = (s[i + W] - s[i - W]) * 0.5;
        const c = (p.a ?? 1) * smooth(range[0] - 0.7, range[0] + 0.7, v) * (1 - smooth(range[1] - 0.7, range[1] + 0.7, v));
        if (c <= 0)
          continue;
        const f = p.col || [0.8, 0.6, 0.3];
        this.put(i, c, f, -dh * gx, -dh * gy, p.metal ?? 1, p.gloss ?? 0.3);
      }
    this.lastSdf = s;
    return this;
  }
  shade(o = {}) {
    const { w, h } = this, out = Buffer.alloc(w * h * 4);
    const amb = o.ambient ?? 0.62, dif = o.diffuse ?? 0.62;
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) {
        const i = y * w + x;
        let nx = this.nx[i], ny = this.ny[i];
        const g = this.metal[i] > 0.02 ? 0.05 : 0.02;
        nx += (hash(x, y, 7) - 0.5) * g;
        ny += (hash(x, y, 9) - 0.5) * g;
        const l = 1 / Math.sqrt(nx * nx + ny * ny + 1);
        const X = nx * l, Y = ny * l, Z = l;
        const d1 = Math.max(0, X * L1[0] + Y * L1[1] + Z * L1[2]);
        const d2 = Math.max(0, X * L2[0] + Y * L2[1] + Z * L2[2]);
        const hz = L1[2] + 1, hl = 1 / Math.hypot(L1[0], L1[1], hz);
        const sp = Math.max(0, (X * L1[0] + Y * L1[1] + Z * hz) * hl);
        const sh = this.sh[i];
        const k = amb + dif * d1 * 1.12 - 0.02;
        const s1 = Math.pow(sp, 26) * this.gl[i] * 0.9;
        const c = [0, 0, 0];
        for (let q = 0; q < 3; q++)
          c[q] = this.col[i * 3 + q] * k * sh + s1 * sh;
        const me = this.metal[i];
        if (me > 0.01) {
          const env = 0.5 + 0.5 * Math.sin(3.1 * (Y * 1.25 - X * 0.55) + 0.4);
          const t = 0.1 + 0.5 * Math.pow(d1, 1.3) + 0.3 * env * (0.35 + 0.65 * Z) * 0.7 + 0.42 * Math.pow(sp, 34) + 0.12 * d2;
          const gc = goldRamp(t * (0.55 + 0.45 * sh));
          for (let q = 0; q < 3; q++)
            c[q] = lerp(c[q], gc[q] * (0.7 + 0.3 * sh), me);
        }
        for (let q = 0; q < 3; q++)
          out[i * 4 + q] = Math.round(clamp(c[q]) * 255);
        out[i * 4 + 3] = Math.round(clamp(o.alpha ? this.a[i] : 1) * 255);
      }
    return sharp(out, { raw: { width: w, height: h, channels: 4 } });
  }
}

export { coverage, edt, blur, Relief, clamp, lerp, smooth, hex, mix, ramp, fbm, vnoise, hash, parse, flatten, T, S, Rot, chain, ap, inv, I, sharp };
