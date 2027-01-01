// Kalam: a kalamkari cloth drawn with a "bamboo pen". Rerun: node scripts/render/ecard/ec-kalam.mjs [width=1080] [out.webp]
// Dye and ink are two canvases; the last pass soaks both into a woven cotton ground, pixel by pixel.
import { writeFileSync } from "node:fs";
import { chromium } from "playwright-core";

const W = Number(process.argv[2] ?? 1080);
const out = process.argv[3] ?? "public/templates/ecard/ec-kalam/card.webp";

const scene = async ({ W }) => {
  const S = 2, CW = W * S, CH = CW * 2, k = CW / 1000; // the drawing uses 1000 x 2000 units
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const rr = (a, b) => a + (b - a) * rnd();
  const mk = (w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; return c.getContext("2d", { willReadFrequently: true }); };
  const dye = mk(CW, CH), ink = mk(CW, CH);
  const C = { ink: "#2b1710", sepia: "#8b5a30", madder: "#93321f", deep: "#6a2318", ochre: "#c48a34", pale: "#dcb878", indigo: "#40566a" };
  const TAU = Math.PI * 2;

  // ---- pen and dye -------------------------------------------------------------------------------------------
  const spline = (p, closed = false, n = 9) => {
    if (p.length < 3) n = 14;
    const o = [], L = p.length, at = (i) => (closed ? p[(i + L) % L] : p[Math.max(0, Math.min(L - 1, i))]);
    for (let i = 0; i < (closed ? L : L - 1); i++) {
      const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
      for (let j = 0; j < n; j++) {
        const t = j / n, t2 = t * t, t3 = t2 * t;
        o.push([0, 1].map((q) => 0.5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t2 + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t3)));
      }
    }
    if (!closed) o.push(p[L - 1]);
    return o;
  };
  let vs = 1, vx = 0, vy = 0; // view: the halo is drawn round (590, 448), then set smaller and higher on the cloth
  const trace = (c, p) => { c.beginPath(); p.forEach(([x, y], i) => c[i ? "lineTo" : "moveTo"]((x * vs + vx) * k, (y * vs + vy) * k)); };
  /** One pen stroke: the width swells and thins with the pressure of the hand, the line wavers a little. */
  const pen = (p, w = 2, { taper = 0.5, color = C.ink, wob = 0.5, alpha = 1, ctx = ink, closed = false } = {}) => {
    const q = closed ? [...p, p[0]] : p, n = q.length, l = [], r = [], ph = rr(0, 9), f = rr(0.12, 0.3);
    for (let i = 0; i < n; i++) {
      const a = q[Math.max(0, i - 1)], b = q[Math.min(n - 1, i + 1)];
      let dx = b[0] - a[0], dy = b[1] - a[1]; const d = Math.hypot(dx, dy) || 1; dx /= d; dy /= d;
      const t = i / (n - 1), end = closed ? 1 : 1 - taper + taper * Math.pow(Math.sin(Math.PI * Math.min(1, 0.06 + t * 0.94)), 0.55);
      const h = (w / 2) * end * (0.86 + 0.24 * Math.sin(i * f + ph) + rr(-0.07, 0.07)), o = wob * Math.sin(i * f * 0.7 + ph * 2);
      l.push([q[i][0] - dy * (h + o), q[i][1] + dx * (h + o)]); r.push([q[i][0] + dy * (h - o), q[i][1] - dx * (h - o)]);
    }
    ctx.globalAlpha = alpha; ctx.fillStyle = color; trace(ctx, [...l, ...r.reverse()]); ctx.fill(); ctx.globalAlpha = 1;
  };
  const dot = (x, y, r, color = C.ink, ctx = ink) => {
    ctx.fillStyle = color; ctx.beginPath();
    for (let i = 0; i < 9; i++) { const a = (i / 9) * TAU, q = r * rr(0.86, 1.12); ctx.lineTo(((x + Math.cos(a) * q) * vs + vx) * k, ((y + Math.sin(a) * q) * vs + vy) * k); }
    ctx.fill();
  };
  const clear = (p) => [dye, ink].forEach((c) => { c.globalCompositeOperation = "destination-out"; c.fillStyle = "#000"; trace(c, p); c.fill(); c.globalCompositeOperation = "source-over"; });
  /** Dye inside a shape: brushed a hair off the line, and darker where the wet edge dried. */
  const wash = (p, color, { alpha = 0.9, edge = 0.4, off = 1.6 } = {}) => {
    dye.save(); dye.translate(rr(-off, off) * k, rr(-off, off) * k); trace(dye, p); dye.closePath();
    dye.globalAlpha = alpha; dye.fillStyle = color; dye.fill();
    dye.clip(); dye.strokeStyle = color; dye.globalCompositeOperation = "multiply";
    for (const [w, a] of [[9, 0.25], [4, 0.35]]) { dye.globalAlpha = edge * a * 2; dye.lineWidth = w * k; dye.stroke(); }
    dye.restore();
  };
  /** Maps local points (x along, y across) to the cloth. */
  const put = (x, y, a, s = 1) => { const c = Math.cos(a) * s, n = Math.sin(a) * s; return (p) => p.map(([u, v]) => [x + u * c - v * n, y + u * n + v * c]); };

  // ---- motifs ------------------------------------------------------------------------------------------------
  const petalShape = (L, B, tip = 0.14, n = 11) => {
    const side = []; for (let i = 0; i <= n; i++) { const t = i / n; side.push([L * t, B * Math.pow(Math.sin(Math.PI * Math.pow(t, 0.72 + tip)), 0.8) * (1 - 0.12 * t) + (i === 0 ? B * 0.3 : 0)]); }
    return [...side.slice(0, -1), [L * 1.05, 0], ...side.slice(0, -1).reverse().map(([x, y]) => [x, -y])];
  };
  const petal = (x, y, a, L, B, fill, { lines = 5, inner = null, w = 2.1, tipDot = false } = {}) => {
    const m = put(x, y, a), o = spline(m(petalShape(L, B)), true, 4);
    clear(o); wash(o, fill);
    if (inner) { const q = spline(put(x, y, a)(petalShape(L * 0.74, B * 0.58)), true, 4); wash(q, inner, { alpha: 0.95 }); pen(q, w * 0.55, { closed: true }); }
    for (let i = 0; i < lines; i++) { // fine hatching that fans out of the base
      const v = (i - (lines - 1) / 2) / Math.max(1, (lines - 1) / 2), e = (inner ? 0.62 : 0.72) - Math.abs(v) * 0.2 + rr(-0.05, 0.05);
      pen(spline(m([[L * 0.05, v * B * 0.22], [L * e * 0.55, v * B * 0.62], [L * e, v * B * 0.56]]), false, 6), w * 0.5, { taper: 0.9, wob: 0.2 });
    }
    pen(o, w, { closed: true }); if (tipDot) { const [d] = m([[L * 1.13, 0]]); dot(d[0], d[1], 3.1); }
  };
  /** Serrated leaf with a turned-over half: one side dyed and hatched, the other veined only. */
  const leaf = (x, y, a, L, B, bend, c1, c2) => {
    const n = 12, sp = [], up = [], dn = []; const m = put(x, y, a);
    for (let i = 0; i <= n; i++) {
      const t = i / n, cx = L * t, cy = bend * L * t * t, h = B * Math.pow(Math.sin(Math.PI * Math.pow(t, 0.7)), 0.9);
      sp.push([cx, cy]); up.push([cx, cy - h]); dn.push([cx, cy + h]);
      if (i && i < n) { up.push([cx + L * 0.035, cy - h * 0.86]); dn.push([cx + L * 0.035, cy + h * 0.86]); }
    }
    const A = m([...up, ...[...sp].reverse()]), D = m([...dn, ...[...sp].reverse()]), all = m([...up, ...[...dn].reverse()]);
    clear(all); wash(A, c1); wash(D, c2, { alpha: 0.85 });
    for (let i = 1; i < n * 2 - 1; i++) {
      const t = i / (n * 2), h = B * Math.pow(Math.sin(Math.PI * Math.pow(t, 0.7)), 0.9), cy = bend * L * t * t;
      for (const s of i % 2 ? [-1] : [-1, 1]) pen(spline(m([[L * t, cy], [L * (t + 0.05), cy + s * h * 0.45 + bend * 4], [L * (t + 0.085), cy + s * h * 0.8]]), false, 4), 1.1, { taper: 0.9, wob: 0.15 });
    }
    pen(m(up), 2.1, { taper: 0.4 }); pen(m(dn), 2.1, { taper: 0.4 }); pen(spline(m(sp), false, 3), 2.8, { taper: 0.7 });
  };
  const rosette = (x, y, R, a0, c1, c2, core = C.ochre) => {
    for (let i = 0; i < 9; i++) petal(x, y, a0 + (i / 9) * TAU, R * rr(0.95, 1.05), R * 0.33, c1, { lines: 5, w: 1.9 });
    for (let i = 0; i < 9; i++) petal(x, y, a0 + ((i + 0.5) / 9) * TAU, R * 0.66, R * 0.22, c2, { lines: 3, w: 1.6 });
    disc(x, y, R * 0.27, core);
    for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; dot(x + Math.cos(a) * R * 0.18, y + Math.sin(a) * R * 0.18, R * 0.024); }
    dot(x, y, R * 0.07);
  };
  const circle = (x, y, r, n = 64) => Array.from({ length: n }, (_, i) => [x + Math.cos((i / n) * TAU) * r, y + Math.sin((i / n) * TAU) * r]);
  const disc = (x, y, r, color, w = 1.8) => { const p = circle(x, y, r, 34); clear(p); wash(p, color); pen(p, w, { closed: true, wob: 0.3 }); };
  /** Flower seen from the side: a cup of petals above a hatched calyx. */
  const cup = (x, y, a, R, c1, c2, n = 7) => {
    const order = Array.from({ length: n }, (_, i) => i).sort((p, q) => Math.abs(q - (n - 1) / 2) - Math.abs(p - (n - 1) / 2));
    for (const i of order) { const v = (i - (n - 1) / 2) / ((n - 1) / 2); petal(x, y, a + v * 1.15, R * (1.05 - 0.18 * Math.abs(v)), R * 0.26, i % 2 ? c2 : c1, { lines: 5, w: 1.9 }); }
    for (const v of [-0.62, 0.62, 0]) petal(x, y, a + v, R * 0.46, R * 0.17, C.sepia, { lines: 3, w: 1.7 });
  };
  const bud = (x, y, a, R, c) => { petal(x, y, a, R, R * 0.34, c, { lines: 5, tipDot: true }); for (const v of [-0.5, 0.5]) petal(x, y, a + v, R * 0.5, R * 0.14, C.sepia, { lines: 2, w: 1.6 }); };
  const ribbon = (p, w0, w1, color) => {
    const l = [], r = [], n = p.length;
    p.forEach((q, i) => { const a = p[Math.max(0, i - 1)], b = p[Math.min(n - 1, i + 1)], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, h = (w0 + (w1 - w0) * (i / n)) / 2; l.push([q[0] - ((b[1] - a[1]) / d) * h, q[1] + ((b[0] - a[0]) / d) * h]); r.push([q[0] + ((b[1] - a[1]) / d) * h, q[1] - ((b[0] - a[0]) / d) * h]); });
    const o = [...l, ...[...r].reverse()]; clear(o); wash(o, color, { edge: 0.7 });
    for (let i = 2; i < n - 2; i += 2) pen([l[i], [l[i][0] * 0.55 + r[i + 1][0] * 0.45, l[i][1] * 0.55 + r[i + 1][1] * 0.45]], 1.1, { taper: 0.9, wob: 0 });
    pen(l, 2.4, { taper: 0.2 }); pen(r, 2.0, { taper: 0.2 });
  };

  // ---- 1. the hand-inked lattice: an ogee net over the whole cloth, strong above, a whisper behind the words ---
  const fade = (x, y) => { const t = Math.max(0, Math.min(1, (y - 620) / 190)), r = Math.max(0, Math.min(1, (x - 690) / 200)); return 0.62 * (1 - t) + t * (0.1 + 0.34 * r); };
  const lx = 84, ly = 112;
  for (let j = -1; j < 2000 / ly + 1; j++) for (let i = -1; i < 1000 / lx + 1; i++) {
    const x = (i + (j % 2 ? 0.5 : 0)) * lx, y = j * ly, al = fade(x, y);
    for (const s of [-1, 1]) for (const o of [-2.6, 2.6]) pen(spline([[x + s * 3 + o, y + 15], [x + s * 5 + o, y + 30], [x + s * lx * 0.25 + o, y + ly / 2], [x + s * (lx / 2 - 5) + o, y + ly - 30], [x + s * (lx / 2 - 3) + o, y + ly - 15]], false, 5), 1.5, { alpha: al, color: C.sepia, taper: 0.5, wob: 0.6 });
    for (let q = 0; q < 4; q++) { const a = (q / 4) * TAU + Math.PI / 4; pen(spline([[x, y], [x + Math.cos(a - 0.4) * 9, y + Math.sin(a - 0.4) * 9], [x + Math.cos(a) * 15, y + Math.sin(a) * 15], [x + Math.cos(a + 0.4) * 9, y + Math.sin(a + 0.4) * 9], [x, y]], false, 4), 1.4, { alpha: al, color: C.madder }); }
    // a sprig in each opening
    const sx = x, sy = y + ly * 0.62; if (al > 0.2) { for (const a of [-2.2, -1.57, -0.94]) { const e = [sx + Math.cos(a) * 15, sy + Math.sin(a) * 17]; pen([[sx, sy + 8], [sx + Math.cos(a) * 8, sy + Math.sin(a) * 7], e], 1.3, { alpha: al, color: C.sepia }); ink.globalAlpha = al; dot(e[0], e[1], 2.6, C.madder); ink.globalAlpha = 1; } }
  }

  // ---- 2. the earth: scale mounds, each with its own pen pattern ----------------------------------------------
  const mound = (x, y, R, color, kind) => {
    const p = []; for (let i = 0; i <= 26; i++) { const a = Math.PI + (i / 26) * Math.PI; p.push([x + Math.cos(a) * R, y + Math.sin(a) * R * 1.05]); }
    const o = [...p, [x + R, y + 200], [x - R, y + 200]]; clear(o); wash(o, color);
    const arc = (r) => Array.from({ length: 25 }, (_, i) => { const a = Math.PI + (i / 24) * Math.PI; return [x + Math.cos(a) * r, y + Math.sin(a) * r * 1.05]; });
    pen(p, 2.6, { taper: 0.1 }); pen(arc(R - 7), 1.3, { taper: 0.1 });
    for (let i = 1; i < 24; i++) { const a = Math.PI + (i / 24) * Math.PI; dot(x + Math.cos(a) * (R - 14), y + Math.sin(a) * (R - 14) * 1.05, 1.9); }
    pen(arc(R - 21), 1.3, { taper: 0.1 });
    if (kind === 0) for (let i = -6; i < 7; i++) for (const s of [-1, 1]) { const q = []; for (let j = 0; j < 14; j++) { const u = i * 13 + s * j * 7, v = -j * 10 + 30; if (Math.hypot(u, v / 1.05) < R - 24) q.push([x + u, y + v]); } if (q.length > 1) pen(q, 1.1, { taper: 0.1, wob: 0.3 }); }
    else if (kind === 1) for (let r = R - 32; r > 8; r -= 10) pen(arc(r), 1.2, { taper: 0.3 });
    else for (let i = 1; i < 12; i++) { const a = Math.PI + (i / 12) * Math.PI; pen([[x + Math.cos(a) * 12, y + Math.sin(a) * 12], [x + Math.cos(a) * (R - 30), y + Math.sin(a) * (R - 30)]], 1.4, { taper: 0.8 }); }
  };

  // ---- 3. the stem of the great flower, with its leaves ------------------------------------------------------
  const X = 590, Y = 448, R0 = 246; // the photo sits in this circle
  const stem = spline([[700, 690], [762, 850], [868, 1010], [912, 1190], [868, 1375], [846, 1510], [880, 1650], [872, 1790], [800, 1940]], false, 12);
  const side = (pts) => ribbon(spline(pts, false, 9), 10, 5, C.sepia);
  side([[893, 1290], [862, 1230], [826, 1200], [806, 1150]]);
  side([[850, 1480], [905, 1440], [950, 1380], [958, 1320]]);
  side([[856, 1560], [814, 1530], [794, 1475], [796, 1425]]);
  side([[880, 1680], [930, 1640], [962, 1590], [966, 1540]]);
  ribbon(stem, 17, 27, C.sepia);
  leaf(786, 880, -0.5, 190, 44, 0.16, C.indigo, C.pale);
  leaf(900, 1100, -1.0, 150, 36, 0.3, C.ochre, C.indigo);
  leaf(893, 1310, 0.95, 140, 34, -0.3, C.madder, C.pale);
  leaf(850, 1420, 2.35, 120, 29, -0.3, C.indigo, C.pale);
  leaf(852, 1590, 2.6, 120, 29, -0.3, C.ochre, C.madder);
  leaf(884, 1700, 0.35, 150, 38, -0.35, C.indigo, C.pale);
  leaf(872, 1745, 2.95, 128, 30, 0.2, C.indigo, C.pale);
  leaf(858, 1810, -0.55, 170, 40, 0.3, C.ochre, C.indigo);
  cup(806, 1150, -1.9, 76, C.madder, C.ochre);
  rosette(950, 1330, 74, 0.2, C.ochre, C.madder, C.pale);
  bud(796, 1425, -1.7, 76, C.madder);
  cup(966, 1545, -1.75, 82, C.ochre, C.madder);
  for (const [x, y, R, c, t] of [[930, 1950, 110, C.ochre, 1], [60, 1962, 92, C.sepia, 1], [640, 1958, 96, C.indigo, 2], [330, 1972, 84, C.ochre, 2], [785, 1965, 104, C.madder, 0], [195, 1985, 100, C.madder, 0], [480, 1988, 104, C.sepia, 0], [985, 2020, 90, C.indigo, 2], [30, 2040, 90, C.indigo, 2], [640, 2045, 88, C.ochre, 1], [335, 2050, 82, C.pale, 1]]) mound(x, y + 42, R, c, t);

  // ---- 4. the halo: rings of petals from the outside in ------------------------------------------------------
  vs = 0.84; vx = 610 - X * vs; vy = 336 - Y * vs;
  const ring = (n, r, f, off = 0) => { for (let i = 0; i < n; i++) { const a = ((i + off) / n) * TAU - Math.PI / 2; f(X + Math.cos(a) * r, Y + Math.sin(a) * r, a, i); } };
  ring(26, 392, (x, y, a) => petal(x, y, a, 96, 30, C.sepia, { lines: 5, tipDot: true }), 0.5);
  ring(26, 388, (x, y, a, i) => petal(x, y, a, 78, 38, i % 2 ? C.ochre : C.madder, { lines: 7, inner: i % 2 ? C.madder : C.pale }));
  disc(X, Y, 404, C.pale, 2.6);
  ring(104, 396, (x, y) => dot(x, y, 2.6));
  pen(circle(X, Y, 387, 120), 1.6, { closed: true });
  ring(40, 322, (x, y, a, i) => petal(x, y, a, 60, 23, i % 2 ? C.sepia : C.madder, { lines: 5 }));
  ring(40, 322, (x, y, a) => petal(x, y, a, 44, 17, C.pale, { lines: 3, w: 1.6 }), 0.5);
  disc(X, Y, 328, C.ochre, 2.4); pen(circle(X, Y, 321, 120), 1.4, { closed: true });
  // lattice ring, same hand as the ground
  const N = 60; for (let i = 0; i < N; i++) for (const s of [-1, 1]) { const q = []; for (let j = 0; j <= 6; j++) { const a = ((i + (s * j) / 3.2) / N) * TAU, r = 282 + j * 6.2; q.push([X + Math.cos(a) * r, Y + Math.sin(a) * r]); } pen(q, 1.5, { taper: 0.1, wob: 0.3 }); }
  disc(X, Y, 283, C.deep, 2.4);
  for (let i = 0; i < 56; i++) { const a = (i / 56) * TAU, x = X + Math.cos(a) * 269, y = Y + Math.sin(a) * 269; clear(circle(x, y, 7.6, 14)); wash(circle(x, y, 7.6, 14), C.pale, { alpha: 0.35, off: 0 }); dot(x, y, 2.3); }
  disc(X, Y, 256, C.pale, 2.6); disc(X, Y, R0 + 2, C.deep, 2.6);
  // pale resist drawing on the madder disc: it shows when the couple gives no photo
  const wax = { color: "#d9b27c", taper: 0.5 };
  pen(circle(X, Y, 236, 90), 1.5, { ...wax, closed: true });
  for (let layer = 0; layer < 2; layer++) ring(24, 168, (x, y, a) => { const m = put(x, y, a), L = layer ? 46 : 62, B = layer ? 14 : 20; pen(spline(m(petalShape(L, B)), true, 4), layer ? 1.2 : 1.8, { ...wax, closed: true }); if (layer) pen(m([[6, 0], [34, 0]]), 1.3, wax); });
  ring(24, 226, (x, y) => dot(x, y, 2.8, wax.color), 0.5);
  for (const r of [166, 158]) pen(circle(X, Y, r, 80), r > 160 ? 2 : 1.1, { ...wax, closed: true });

  // ---- 5. soak into cotton -----------------------------------------------------------------------------------
  const H = W * 2, small = (c) => { const s = mk(W, H); s.imageSmoothingQuality = "high"; s.drawImage(c.canvas, 0, 0, W, H); c.canvas.width = 1; return s.getImageData(0, 0, W, H).data; };
  const D = small(dye), I = small(ink), res = mk(W, H), im = res.createImageData(W, H), o = im.data;
  const noiseGrid = (n) => { const g = new Float32Array((n + 2) * (2 * n + 3)).map(() => rnd()); return (x, y) => { const u = (x / W) * n, v = (y / W) * n, i = u | 0, j = v | 0, a = u - i, b = v - j, sa = a * a * (3 - 2 * a), sb = b * b * (3 - 2 * b), q = j * (n + 2) + i; return (g[q] * (1 - sa) + g[q + 1] * sa) * (1 - sb) + (g[q + n + 2] * (1 - sa) + g[q + n + 3] * sa) * sb; }; };
  const n1 = noiseGrid(5), n2 = noiseGrid(24), n3 = noiseGrid(150);
  const warp = new Float32Array(W).map(() => rr(-1, 1)), weft = new Float32Array(H).map(() => rr(-1, 1));
  const base = [238, 222, 190], f = W / 1080;
  for (let y = 0, i = 0; y < H; y++) for (let x = 0; x < W; x++, i += 4) {
    const a = n1(x, y), b = n2(x, y), c = n3(x, y);
    const th = Math.sin((x / f) * 2.1) * Math.sin((y / f) * 2.1), slub = warp[x] * (0.4 + b) + weft[y] * (0.5 + a);
    const edge = Math.min(x, W - x, y, H - y) / W, v = 1 - 0.09 * Math.exp(-edge * 14);
    const cloth = (0.985 + 0.045 * (a - 0.5) + 0.03 * (b - 0.5) + 0.018 * th + 0.014 * slub + 0.02 * (c - 0.5)) * v;
    const da = (D[i + 3] / 255) * (0.74 + 0.3 * b + 0.16 * (c - 0.5) + 0.07 * th + 0.05 * slub), ia = (I[i + 3] / 255) * (0.86 + 0.2 * (c - 0.5) + 0.06 * th);
    for (let q = 0; q < 3; q++) {
      let p = base[q] * cloth * (q === 2 ? 1 - 0.05 * a : 1);
      p *= 1 - da + (da * D[i + q]) / 226;
      p = p * (1 - ia) + ia * I[i + q] * 1.05;
      o[i + q] = p;
    }
    o[i + 3] = 255;
  }
  res.putImageData(im, 0, 0);
  return res.canvas.toDataURL("image/webp", 0.74);
};

const browser = await chromium.launch({ channel: "chrome" });
try {
  const page = await browser.newPage();
  const url = await page.evaluate(scene, { W });
  const buf = Buffer.from(url.split(",")[1], "base64");
  writeFileSync(out, buf);
  console.log(out, Math.round(buf.length / 1024) + " KB");
} finally {
  await browser.close();
}
