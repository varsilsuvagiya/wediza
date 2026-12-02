// Renders Sage & Silk material artwork to public/templates/sage (procedural, deterministic, no WebGL).
// Usage: node scripts/render/render-sage.mjs [asset ...]
// Assets: silk (ivory folds, desktop + portrait), silk-sage, linen (tile), paper (tile), ribbon (satin band with alpha).
import { createRequire } from "module";
import { mkdirSync } from "fs";
import { join, resolve } from "path";

const require = createRequire(import.meta.url);
const sharp = require("sharp");
const root = resolve(new URL(".", import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1"), "../..");
const out = join(root, "public/templates/sage");
mkdirSync(out, { recursive: true });

// ── deterministic noise ──────────────────────────────────────────────
function rng(seed) {
  let s = seed >>> 0;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
}
function valueNoise(seed, size = 256) {
  const r = rng(seed);
  const t = new Float32Array(size * size).map(() => r());
  const at = (x, y) => t[((y & (size - 1)) * size) + (x & (size - 1))];
  const sm = (v) => v * v * (3 - 2 * v);
  return (x, y) => {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = sm(x - xi), fy = sm(y - yi);
    const a = at(xi, yi), b = at(xi + 1, yi), c = at(xi, yi + 1), d = at(xi + 1, yi + 1);
    return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
  };
}
const n1 = valueNoise(11), n2 = valueNoise(23), n3 = valueNoise(37), n4 = valueNoise(51);
const fbm = (n, x, y, oct = 4) => {
  let v = 0, a = 0.5, f = 1;
  for (let i = 0; i < oct; i++) { v += a * n(x * f, y * f); f *= 2; a *= 0.5; }
  return v;
};
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const clamp = (v, lo = 0, hi = 255) => (v < lo ? lo : v > hi ? hi : v);

// ── silk: soft diagonal folds lit from the upper left, faint satin sheen and weave ──
function silk(w, h, { shadow, base, light, sheen = 0.18, seed = 0 }) {
  const S = hex(shadow), B = hex(base), L = hex(light);
  const buf = Buffer.alloc(w * h * 3);
  const scale = 1 / Math.max(w, h);
  // fold height field (broad, irregular, mostly diagonal)
  const height = (x, y) => {
    const u = x * scale, v = y * scale;
    const warp = fbm(n1, u * 1.2 + seed, v * 1.2, 2) * 2.4; // low-frequency only: silk drapes, never crumples
    const d = u * 0.82 + v * 0.57; // main drape direction
    const a = Math.sin(d * 12 + warp * 1.8) * 0.9;
    const b = Math.sin(d * 5.2 + warp * 1.1 + seed) * 1.2;
    const c = Math.sin((u * 0.3 - v * 0.95) * 4.2 + warp * 1.1 + 0.7) * 0.35;
    return a + b + c;
  };
  const lx = -0.55, ly = -0.65, lz = 0.52; // light direction
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const e = 1.5;
      const dx = (height(x + e, y) - height(x - e, y)) / (2 * e);
      const dy = (height(x, y + e) - height(x, y - e)) / (2 * e);
      const k = Math.max(w, h) * 0.05;
      let nx = -dx * k, ny = -dy * k, nz = 1;
      const len = Math.hypot(nx, ny, nz); nx /= len; ny /= len; nz /= len;
      const diff = nx * lx + ny * ly + nz * lz; // ~0.2..1
      const t = clamp((diff - 0.25) / 0.7, 0, 1);
      let c = t < 0.62 ? mix(S, B, t / 0.62) : mix(B, L, (t - 0.62) / 0.38);
      // anisotropic sheen along the fold crests
      const crest = Math.pow(clamp(diff - 0.72, 0, 1) / 0.28, 3) * sheen * 255;
      // gentle vignette from window light (upper left brighter)
      const vg = 1 - 0.05 * ((x / w) * 0.6 + (y / h) * 0.8);
      // weave: very fine horizontal/vertical threads
      const weave = (n3(x * 0.9, y * 0.12) - 0.5) * 3 + (n4(x * 0.12, y * 0.9) - 0.5) * 2;
      const i = (y * w + x) * 3;
      buf[i] = clamp(c[0] * vg + crest + weave);
      buf[i + 1] = clamp(c[1] * vg + crest + weave);
      buf[i + 2] = clamp(c[2] * vg + crest * 0.95 + weave);
    }
  }
  return sharp(buf, { raw: { width: w, height: h, channels: 3 } });
}

// ── linen: slub weave tile (seamless via wrapped noise) ──
function linen(size) {
  const base = hex("#EAE5D9");
  const buf = Buffer.alloc(size * size * 3);
  const r = rng(7);
  const rows = Array.from({ length: size }, () => (r() - 0.5) * 9);
  const cols = Array.from({ length: size }, () => (r() - 0.5) * 7);
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const slub = (n3((x % size) * 0.05, y * 0.6) - 0.5) * 8;
    const v = rows[y] * 0.6 + cols[x] * 0.5 + slub + ((x + y) % 2 ? 1.5 : -1.5);
    const i = (y * size + x) * 3;
    buf[i] = clamp(base[0] + v); buf[i + 1] = clamp(base[1] + v); buf[i + 2] = clamp(base[2] + v * 0.9);
  }
  return sharp(buf, { raw: { width: size, height: size, channels: 3 } });
}

// ── handmade paper: cloudy pulp, scattered fibres and flecks ──
function paper(size) {
  const base = hex("#F6F2E7");
  const f = new Float32Array(size * size);
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    // tileable cloud: average noise at wrapped offsets
    const u = x / size, v = y / size;
    const cl = fbm(n1, u * 8, v * 8) * (1 - u) * (1 - v) + fbm(n1, (u - 1) * 8 + 64, v * 8) * u * (1 - v)
      + fbm(n1, u * 8, (v - 1) * 8 + 64) * (1 - u) * v + fbm(n1, (u - 1) * 8 + 64, (v - 1) * 8 + 64) * u * v;
    f[y * size + x] = (cl - 0.5) * 10 + (n2(x * 0.7, y * 0.7) - 0.5) * 3;
  }
  const r = rng(99);
  for (let k = 0; k < 260; k++) { // fibres: short curved strokes
    let x = r() * size, y = r() * size, a = r() * Math.PI * 2;
    const len = 6 + r() * 26, dark = r() < 0.5 ? -7 : 5;
    for (let s = 0; s < len; s++) {
      a += (r() - 0.5) * 0.35; x += Math.cos(a); y += Math.sin(a);
      const xi = ((Math.round(x) % size) + size) % size, yi = ((Math.round(y) % size) + size) % size;
      f[yi * size + xi] += dark;
    }
  }
  for (let k = 0; k < 40; k++) { // flecks
    const xi = Math.floor(r() * size), yi = Math.floor(r() * size);
    f[yi * size + xi] -= 14;
  }
  const buf = Buffer.alloc(size * size * 3);
  for (let i = 0; i < size * size; i++) {
    buf[i * 3] = clamp(base[0] + f[i]); buf[i * 3 + 1] = clamp(base[1] + f[i]); buf[i * 3 + 2] = clamp(base[2] + f[i] * 0.9);
  }
  return sharp(buf, { raw: { width: size, height: size, channels: 3 } });
}

// ── ribbon: satin sage band with a soft lengthwise sheen and woven selvedges (RGBA) ──
function ribbon(w, h) {
  const S = hex("#7E9280"), B = hex("#A7B5A0"), L = hex("#C9D3C3");
  const buf = Buffer.alloc(w * h * 4);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const v = y / (h - 1); // across the band
    const ripple = Math.sin(x / w * Math.PI * 3 + fbm(n1, x * 0.004, 1) * 3) * 0.12;
    const prof = Math.cos((v - 0.5 + ripple * 0.25) * Math.PI); // 0 at edges, 1 centre
    const sheen = Math.pow(clamp(1 - Math.abs(v - 0.38 - ripple * 0.3) * 4.5, 0, 1), 2);
    let c = mix(S, B, clamp(prof * 1.1, 0, 1));
    c = mix(c, L, sheen * 0.55);
    const edge = v < 0.06 || v > 0.94 ? -10 : 0;
    const thread = (n3(x * 1.2, y * 0.08) - 0.5) * 6;
    const a = clamp(Math.min(v, 1 - v) * h * 1.6, 0, 1); // anti-aliased edges
    const i = (y * w + x) * 4;
    buf[i] = clamp(c[0] + edge + thread); buf[i + 1] = clamp(c[1] + edge + thread); buf[i + 2] = clamp(c[2] + edge + thread);
    buf[i + 3] = Math.round(a * 255);
  }
  return sharp(buf, { raw: { width: w, height: h, channels: 4 } });
}

const IVORY = { shadow: "#DDD5C3", base: "#F3EFE4", light: "#FFFEFA" };
const SAGE = { shadow: "#5E7260", base: "#8C9C88", light: "#B9C5B3", sheen: 0.12 };
const ASSETS = {
  silk: async () => {
    await silk(1920, 1200, IVORY).webp({ quality: 74 }).toFile(join(out, "silk.webp"));
    await silk(900, 1400, { ...IVORY, seed: 4 }).webp({ quality: 72 }).toFile(join(out, "silk-m.webp"));
  },
  "silk-sage": async () => {
    await silk(1920, 1200, { ...SAGE, seed: 9 }).webp({ quality: 72 }).toFile(join(out, "silk-sage.webp"));
    await silk(900, 1400, { ...SAGE, seed: 13 }).webp({ quality: 70 }).toFile(join(out, "silk-sage-m.webp"));
  },
  linen: () => linen(384).webp({ quality: 78 }).toFile(join(out, "linen.webp")),
  paper: () => paper(512).webp({ quality: 80 }).toFile(join(out, "paper.webp")),
  ribbon: () => ribbon(1600, 64).webp({ quality: 82, alphaQuality: 90 }).toFile(join(out, "ribbon.webp")),
};
const pick = process.argv.slice(2);
for (const [k, fn] of Object.entries(ASSETS)) {
  if (pick.length && !pick.includes(k)) continue;
  const t = Date.now();
  await fn();
  console.log(`${k} ✓ ${Date.now() - t}ms`);
}
