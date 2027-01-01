/* One Indian peacock on a bough; his train runs down the right edge, along the foot and up the left edge of the card.
   Units: 1 = 1% of the card width, y down, light from the upper left. Everything is laid feather by feather: the far ones first, so
   each feather covers the root of the next, as on the bird. Train feathers are real ones in structure: shaft, loose barbs, eye. */
const W = DRAFT ? 1080 : 2160, S = W / 100, H = W * 2;
const cv = (w = W, h = H) => { const c = document.createElement("canvas"); c.width = w; c.height = h; return c; };
const C = cv(); C.id = "c"; document.body.append(C); let X = C.getContext("2d");
let seed = 5; const R = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296), rr = (a, b) => a + (b - a) * R();
const mix = (a, b, t) => a + (b - a) * t, cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), sm = (a, b, x) => { x = cl((x - a) / (b - a)); return x * x * (3 - 2 * x); };
const hx = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)), mc = (a, b, t) => a.map((v, i) => mix(v, b[i], t)), lum = (c, k) => c.map((v) => cl(v * k, 0, 255)), css = (c, a = 1) => `rgba(${c.map((v) => v | 0)},${a})`;
const ramp = (L, t) => { t = cl(t) * (L.length - 1); const i = Math.min(L.length - 2, t | 0); return mc(L[i], L[i + 1], t - i); };
const spline = (P, n = 400) => { const o = []; for (let i = 0; i < P.length - 1; i++) { const a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(P.length - 1, i + 2)]; for (let k = 0; k < n; k++) { const t = k / n; o.push(b.map((_, m) => 0.5 * (2 * b[m] + (c[m] - a[m]) * t + (2 * a[m] - 5 * b[m] + 4 * c[m] - d[m]) * t * t + (3 * b[m] - a[m] - 3 * c[m] + d[m]) * t * t * t))); } } o.push(P.at(-1)); return o; };
const line = (pts, w, col) => { X.beginPath(); pts.length === 3 ? (X.moveTo(...pts[0]), X.quadraticCurveTo(...pts[1], ...pts[2])) : pts.forEach((p) => X.lineTo(...p)); X.lineWidth = w; X.strokeStyle = col; X.stroke(); };
const shape = (pts, close = true) => { const q = spline(close ? [...pts, pts[0]] : pts, 12); X.beginPath(); q.forEach((p) => X.lineTo(p[0], p[1])); };

/* ---- paper: burnished wasli washed with straw pigment ---- */
{
  const w = 540, h = 1080, N = new Float32Array(w * h);
  for (const [c, a] of [[260, 1], [120, 0.7], [46, 0.35], [15, 0.14], [5, 0.07]]) { const gw = Math.ceil(w / c) + 2, g = Float32Array.from({ length: gw * (Math.ceil(h / c) + 2) }, () => R() - 0.5); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const u = i / c, v = j / c, p = u | 0, q = v | 0, e = sm(0, 1, u - p), f = sm(0, 1, v - q), o = q * gw + p; N[j * w + i] += a * mix(mix(g[o], g[o + 1], e), mix(g[o + gw], g[o + gw + 1], e), f); } }
  const d = new ImageData(w, h); for (let k = 0; k < w * h; k++) { const y = k / w / h, c = mc(mc(hx("#f3e6bd"), hx("#ecd498"), 0.45 + N[k] * 0.75 + 0.18 * Math.abs(y - 0.45)), hx("#f8eed0"), 0.35 * sm(0.5, 0, Math.hypot((k % w) / w - 0.44, (y - 0.5) * 1.3))); d.data.set([...c, 255], k * 4); }
  const t = cv(w, h); t.getContext("2d").putImageData(d, 0, 0); X.imageSmoothingQuality = "high"; X.drawImage(t, 0, 0, W, H);
  X.scale(S, S); X.lineCap = "round"; X.lineJoin = "round";
  for (let i = 0; i < 1500; i++) { const x = rr(0, 100), y = rr(0, 200), a = rr(0, 6.3), l = rr(0.4, 2.6); line([[x, y], [x + Math.cos(a) * l * 0.5 + rr(-0.3, 0.3), y + Math.sin(a) * l * 0.5], [x + Math.cos(a) * l, y + Math.sin(a) * l]], 0.05, R() < 0.5 ? "rgba(150,110,40,.13)" : "rgba(255,250,225,.3)"); }
}

/* ---- train ---- */
const raw = spline([[71, 46.6], [81, 53.4], [89, 66], [90.5, 90], [91, 130], [91.2, 164], [85, 184], [64, 191], [38, 190.5], [18, 184], [9.5, 168], [8, 145], [9.5, 125]]), path = [[...raw[0], 0]];
for (const p of raw) { const q = path.at(-1), l = Math.hypot(p[0] - q[0], p[1] - q[1]); if (l > 0.25) path.push([...p, q[2] + l]); }
const LEN = path.at(-1)[2], at = (s) => { let a = 0, b = path.length - 1; s = cl(s, 0, LEN - 0.01); while (b - a > 1) { const m = (a + b) >> 1; path[m][2] <= s ? (a = m) : (b = m); } const p = path[Math.max(0, a - 6)], q = path[Math.min(path.length - 1, b + 6)], l = Math.hypot(q[0] - p[0], q[1] - p[1]), f = (s - path[a][2]) / (path[b][2] - path[a][2]); return { x: mix(path[a][0], path[b][0], f), y: mix(path[a][1], path[b][1], f), tx: (q[0] - p[0]) / l, ty: (q[1] - p[1]) / l }; };
const half = (s) => mix(3.3, 8.8, sm(0, 62, s)) * mix(1, 1.1, sm(LEN - 60, LEN, s)), lane = (s, n) => { const p = at(s), o = Math.max(0, s - LEN), h = half(s) * n; return [p.x - p.ty * h + p.tx * o, p.y + p.tx * h + p.ty * o]; };
/** Roundness of the train: the side turned to the light is brighter. */
const round = (s, n) => { const p = at(s), nx = -p.ty * n * 0.95, ny = p.tx * n * 0.95, nz = Math.sqrt(Math.max(0.05, 1 - nx * nx - ny * ny)); return cl(0.3 + 0.95 * (nx * -0.52 + ny * -0.56 + nz * 0.64), 0.36, 1.22); };
const BARB = ["#15301c", "#22573a", "#4a7434", "#8a8a38", "#b98a3c", "#7c4c22"].map(hx), SHEEN = ["#1f7a5a", "#37a56b", "#9cc04a", "#e0c25a"].map(hx);
/** Loose barbs on both sides of a shaft that ends at arc length s in lane n. */
function plume(s, n, len, width, eye) {
  const N = Math.round(len * 5.2), hue = rr(-0.16, 0.2), K = round(s, n) * rr(0.88, 1.1);
  const P = []; for (let i = 0; i <= N; i++) P.push(lane(s - len * (1 - i / N), n));
  const T = P.slice(-Math.round(N * 0.6)); X.globalCompositeOperation = "source-atop"; for (const [w, a] of [[width * 2.5, 0.1], [width * 2, 0.13], [width * 1.4, 0.16]]) line(T.map(([x, y]) => [x + 0.45, y + 0.75]), w, `rgba(8,18,10,${a})`); X.globalCompositeOperation = "source-over";
  for (const sd of [-1, 1]) for (let i = 1; i <= N; i++) {
    const t = i / N, [x, y] = P[i], q = P[i - 1], a = Math.atan2(y - q[1], x - q[0]), l = width * (0.55 + 0.5 * Math.sin(Math.PI * Math.min(1, t * 0.85))) * rr(0.82, 1.15), g = a + sd * mix(0.95, 0.5, t) * rr(0.9, 1.1), ex = x + Math.cos(g) * l, ey = y + Math.sin(g) * l, mx = x + Math.cos(g + sd * 0.35) * l * 0.5, my = y + Math.sin(g + sd * 0.35) * l * 0.5;
    const li = 0.5 + 0.5 * Math.cos(g - 2.2), c = lum(ramp(BARB, t * 0.5 + 0.18 + hue + rr(-0.12, 0.12)), mix(0.62, 1.15, li) * K);
    line([[x, y], [mx, my], [ex, ey]], rr(0.16, 0.26), css(c, 0.93)); if (R() < 0.55) line([[mix(x, mx, 0.6), mix(y, my, 0.6)], [mx, my], [mix(mx, ex, 0.8), mix(my, ey, 0.8)]], 0.075, css(lum(ramp(SHEEN, li * 0.8 + rr(-0.2, 0.25)), 1.05 * K), 0.85));
  }
  line(P, 0.17, "#4c3a1a"); line(P.map(([x, y]) => [x - 0.04, y - 0.04]), 0.07, "#e2cf97");
  return P;
}
function ocellus(x, y, a, r, K) {
  X.save(); X.translate(x, y); X.rotate(a); X.scale(r, r);
  const tilt = Math.cos(a - 2.2) * 0.12;
  // ring of barb tips around the eye
  for (let i = 0; i < 74; i++) { const t = (i / 74) * 6.283 + rr(-0.03, 0.03), e = rr(1.1, 1.34) * (1 + 0.1 * Math.cos(t)); line([[Math.cos(t) * 0.6, Math.sin(t) * 0.52], [Math.cos(t) * e * 0.85, Math.sin(t) * e * 0.74], [Math.cos(t - 0.13 * Math.sign(Math.sin(t))) * e, Math.sin(t - 0.13 * Math.sign(Math.sin(t))) * e * 0.9]], 0.05, css(lum(ramp(BARB, rr(0.15, 0.75)), rr(0.8, 1.25)))); }
  const ov = (sx, sy, dx, c0, c1) => { const g = X.createLinearGradient(-sx, -sy, sx, sy); g.addColorStop(0, c0); g.addColorStop(1, c1); X.fillStyle = g; X.beginPath(); X.ellipse(dx, 0, sx, sy, 0, 0, 7); X.fill(); };
  ov(1.03, 0.87, 0, "#7f8f35", "#3f5a22"); ov(0.95, 0.79, 0.01, "#e6d27a", "#b39a45"); ov(0.89, 0.73, 0.02, "#6f8a35", "#39602b"); ov(0.83, 0.67, 0.03, "#c98a3e", "#85481c"); ov(0.56, 0.47, 0.1, "#3fc8c0", "#0c7f9c");
  // dark heart, its notch where the shaft comes in
  const h = (k) => { X.beginPath(); X.moveTo(-0.07 * k + 0.1, 0); X.bezierCurveTo(-0.34 * k + 0.1, -0.1 * k, -0.24 * k + 0.1, -0.36 * k, 0.06 * k + 0.1, -0.34 * k); X.bezierCurveTo(0.34 * k + 0.1, -0.3 * k, 0.4 * k + 0.1, -0.08 * k, 0.4 * k + 0.1, 0); X.bezierCurveTo(0.4 * k + 0.1, 0.08 * k, 0.34 * k + 0.1, 0.3 * k, 0.06 * k + 0.1, 0.34 * k); X.bezierCurveTo(-0.24 * k + 0.1, 0.36 * k, -0.34 * k + 0.1, 0.1 * k, -0.07 * k + 0.1, 0); };
  h(1); let g = X.createLinearGradient(-0.3, -0.35, 0.5, 0.35); g.addColorStop(0, "#2a3fae"); g.addColorStop(0.5, "#16206e"); g.addColorStop(1, "#0b0f3c"); X.fillStyle = g; X.fill();
  // barbs run through the whole eye
  X.save(); X.beginPath(); X.ellipse(0, 0, 1.03, 0.87, 0, 0, 7); X.clip();
  for (let i = 0; i < 90; i++) { const sd = i % 2 ? 1 : -1, x0 = mix(-1.25, 0.95, i / 90) + rr(-0.02, 0.02), d = rr(0.35, 0.5); line([[x0, 0], [x0 + d * 0.5, sd * 0.45], [x0 + d * 1.5, sd * 0.95]], rr(0.012, 0.03), R() < 0.5 ? "rgba(10,20,20,.3)" : "rgba(255,245,190,.26)"); }
  g = X.createLinearGradient(-0.5, -0.9, 0.4, 0.9); g.addColorStop(0, `rgba(255,255,220,${0.26 + tilt})`); g.addColorStop(0.45, "rgba(255,255,220,0)"); g.addColorStop(1, `rgba(5,15,20,${0.3 - tilt})`); X.fillStyle = g; X.fillRect(-1.2, -1, 2.4, 2); X.fillStyle = K < 1 ? `rgba(8,16,12,${(1 - K) * 0.85})` : `rgba(255,250,215,${(K - 1) * 0.6})`; X.fillRect(-1.2, -1, 2.4, 2); X.restore();
  X.restore();
}
/** Fish-tail feather: no eye, the barbs spread into a wide fork. They form the far edge of the train. */
function fishtail(s, n) { const P = plume(s, n, 17, 2.6), [x, y] = P.at(-1), q = P.at(-4), a = Math.atan2(y - q[1], x - q[0]);
  for (const sd of [-1, 1]) for (let i = 0; i < 46; i++) { const t = i / 46, bx = x - Math.cos(a) * (1 - t) * 5, by = y - Math.sin(a) * (1 - t) * 5, l = mix(3.4, 4.6, t) * rr(0.93, 1.05), g = a + sd * mix(0.75, 0.42, t); line([[bx, by], [bx + Math.cos(g - sd * 0.12) * l * 0.6, by + Math.sin(g - sd * 0.12) * l * 0.6], [bx + Math.cos(g + sd * 0.16) * l, by + Math.sin(g + sd * 0.16) * l]], rr(0.13, 0.22), css(lum(ramp(BARB, rr(0.2, 0.62)), rr(0.75, 1.25)), 0.95)); } }
function shadowOf(draw, dx, dy, blur, a) { const L = cv(W / 2, H / 2), g = L.getContext("2d"); g.scale(S / 2, S / 2); g.lineCap = "round"; draw(g); X.save(); X.setTransform(1, 0, 0, 1, 0, 0); X.filter = `blur(${blur * S}px)`; X.globalAlpha = a; X.drawImage(L, dx * S, dy * S, W, H); X.restore(); }
function train() {
  shadowOf((g) => { for (let s = 6; s < LEN; s += 1) { const p = at(s); g.beginPath(); g.ellipse(p.x, p.y, half(s), half(s), 0, 0, 7); g.fillStyle = "#5a3d12"; g.fill(); } }, 0.9, 1.5, 1.3, 0.4);
  // own layer, so that the shadow of one feather falls on the others but never on the paper
  const L = cv(), base = X; X = L.getContext("2d"); X.scale(S, S); X.lineCap = X.lineJoin = "round";
  // the dark inside of the train
  for (let s = LEN - 8; s > 0; s -= 1) { const p = at(s), h = half(s) * 0.72; line([[p.x + p.ty * h, p.y - p.tx * h], [p.x - p.ty * h, p.y + p.tx * h]], 1.5, css(mc(hx("#1a2c17"), hx("#33451d"), R()))); }
  for (let i = 0; i < 9; i++) fishtail(LEN + 9 - 11 * Math.pow(Math.abs(i / 4 - 1), 2) + rr(-1, 1), (i / 4 - 1) * 1.08);
  const F = []; let row = 0;
  for (let s = LEN + 3; s > 24; row++) { const k = s / LEN, r = mix(1.5, 3.25, Math.pow(k, 0.8)), m = Math.max(3, Math.round((half(s) * 2) / (r * 1.95))); for (let i = 0; i < m; i++) { const n = ((i + (row % 2 ? 0.75 : 0.25)) / m) * 2 - 1; F.push([s + rr(-2.2, 2.2) - 3.2 * n * n, n * 0.98 + rr(-0.05, 0.05), r * rr(0.9, 1.1)]); } s -= r * 2.55; }
  // eyeless feathers along both edges keep the outline full and loose
  for (let s = LEN - 4; s > 20; s -= 2.6) for (const e of [-1, 1]) plume(s + rr(-1, 1), e * rr(0.8, 0.96), 9, mix(1.7, 2.7, s / LEN));
  F.sort((a, b) => b[0] - a[0]);
  for (const [s, n, r] of F) { const P = plume(s, n, 6 + r * 3.2, r * 1.1), [x, y] = P.at(-1), q = P.at(-4); ocellus(x, y, Math.atan2(y - q[1], x - q[0]) + rr(-0.12, 0.12), r, round(s, n)); }
  base.save(); base.setTransform(1, 0, 0, 1, 0, 0); base.drawImage(L, 0, 0); base.restore(); X = base;
}

/* ---- bough ---- */
const BOUGH = [[104, 56.5, 2.9], [88, 59.5, 2.6], [72, 60.4, 2.2], [58, 61.2, 1.9], [46, 59.6, 1.35], [36, 60.4, 0.8], [29, 58.4, 0.35]];
function bough(P, n = 60) {
  const q = spline(P, n); shadowOf((g) => { for (const p of q) { g.beginPath(); g.arc(p[0], p[1], p[2], 0, 7); g.fillStyle = "#5a3d12"; g.fill(); } }, 0.9, 1.6, 1, 0.36);
  for (let v = 0; v <= 60; v++) { const b = v / 30 - 1, c = lum(mc(hx("#8b6a45"), hx("#54402b"), sm(-0.7, 0.9, b)), 1.12 - 0.45 * sm(0.1, 1, b)); line(q.map((p, i) => [p[0], p[1] + b * p[2] * (1 + 0.1 * Math.sin(i * 0.11) + 0.06 * Math.sin(i * 0.31))]), P[0][2] / 20, css(c)); }
  for (let i = 0; i < q.length * 2.4; i++) { const k = (R() * q.length) | 0, b = rr(-0.95, 0.95), L = Math.min(q.length - 1, k + (rr(6, 34) | 0)), s = []; for (let j = k; j <= L; j += 3) s.push([q[j][0], q[j][1] + b * q[j][2] * (1 + 0.1 * Math.sin(j * 0.11)) + 0.12 * Math.sin(j * 0.4 + k)]); if (s.length > 1) line(s.length === 3 ? [...s, s[2]] : s, rr(0.06, 0.2), b < -0.3 && R() < 0.6 ? "rgba(226,196,146,.5)" : "rgba(38,24,12,.5)"); }
}
/** Peepal-like leaf would carry a meaning, so this is a plain mango leaf: long, wavy, clear midrib. */
function leaf(x, y, a, l, w, c0) {
  const c = hx(c0), f = (t, v) => { const z = Math.sin(t * 2.4) * l * 0.06, h = w * Math.pow(Math.sin(Math.PI * Math.pow(t, 0.8)), 0.85) * v, px = t * l, py = z + h + Math.sin(t * 17) * 0.1 * v; return [x + px * Math.cos(a) - py * Math.sin(a), y + px * Math.sin(a) + py * Math.cos(a)]; };
  for (const v of [-1, 1]) for (let i = 0; i < 90; i++) { const t = i / 90, li = 0.5 + 0.5 * Math.cos(a + v * 1.2 - 2.3), k = mix(0.66, 1.25, li) * rr(0.92, 1.08) * (i % 11 === 0 ? 1.18 : 1); line([f(t, 0), f(Math.min(1, t + 0.05), v * 0.5), f(Math.min(1, t + 0.1), v)], l / 62, css(lum(c, k))); }
  line(Array.from({ length: 21 }, (_, i) => f(i / 20, 0)), 0.16, css(mc(c, [240, 226, 160], 0.55)));
}

/* ---- bird ---- */
// spine: x, y, half width on the front (throat, breast, belly) side, half width on the back side
const SP = spline([[46.6, 13.6, 2.5, 2.4], [48.2, 17.2, 2.5, 2.3], [50.4, 22.6, 2.4, 2.1], [51, 27, 3.2, 2.5], [52.3, 31.6, 4.8, 3.3], [55.6, 36.6, 6.4, 4.9], [61.6, 41, 7.3, 6.2], [69, 44.6, 6.3, 6.1], [76, 48.6, 4.2, 4.9], [82, 53, 2.2, 3.4]], 100);
const body = (t, v) => { const i = cl(t) * (SP.length - 1), k = Math.min(SP.length - 2, i | 0), p = mc(SP[k], SP[k + 1], i - k), a = SP[Math.max(0, k - 8)], b = SP[Math.min(SP.length - 1, k + 9)], l = Math.hypot(b[0] - a[0], b[1] - a[1]), tx = (b[0] - a[0]) / l, ty = (b[1] - a[1]) / l, r = v < 0 ? p[3] * v : p[2] * v; return { x: p[0] - ty * r, y: p[1] + tx * r, a: Math.atan2(ty, tx), r: v < 0 ? p[3] : p[2], nx: -ty * v, ny: tx * v }; };
const BLUE = ["#060f3a", "#0b2a86", "#1450c4", "#1f86dc", "#5fd0ea"].map(hx), TEAL = ["#03181c", "#06403f", "#0e6f63", "#2ba07a", "#9fdc8c"].map(hx), GOLD = ["#16210c", "#3b5a1f", "#7c8f2d", "#c8b24a", "#f0dd86"].map(hx);
const light = (nx, ny) => { const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)); return cl(nx * -0.52 + ny * -0.56 + nz * 0.64, -0.2, 1); };
/** A contour feather: rounded tip at the far end, pale shaft, darker rim underneath. */
function contour(x, y, a, l, w, c, edge, o = {}) {
  X.save(); X.translate(x, y); X.rotate(a); X.beginPath(); X.moveTo(-l * 0.5, 0); X.bezierCurveTo(-l * 0.3, -w * 0.62, l * 0.3, -w * 0.62, l * 0.5, 0); X.bezierCurveTo(l * 0.3, w * 0.62, -l * 0.3, w * 0.62, -l * 0.5, 0);
  const g = X.createLinearGradient(-l * 0.4, 0, l * 0.5, 0); g.addColorStop(0, css(lum(c, 0.55))); g.addColorStop(0.62, css(c)); g.addColorStop(0.86, css(o.tip || lum(c, 1.12))); g.addColorStop(1, css(edge)); X.fillStyle = g; X.fill();
  if (o.bars) { X.clip(); for (let i = -3; i < 5; i++) { const u = (i + 0.5 + o.ph) * l * 0.155; line([[u - w * 0.1, -w * 0.6], [u + l * 0.1 + rr(-0.06, 0.06), rr(-0.1, 0.1)], [u - w * 0.1, w * 0.6]], l * rr(0.055, 0.085), "rgba(28,22,18,.88)"); } }
  else for (let i = 0; i < 7; i++) { const u = mix(-0.2, 0.36, i / 6) * l, sd = i % 2 ? 1 : -1; line([[u, 0], [u + l * 0.1, sd * w * 0.2], [u + l * 0.16, sd * w * 0.36]], 0.045, css(lum(c, rr(0.6, 1.5)), 0.5)); }
  X.restore();
}
function blade(P, w, c, dark) { const q = spline(P, 24), n = q.length; for (let v = -10; v <= 10; v++) { const b = v / 10; line(q.map((p, i) => { const t = i / n, o = q[Math.min(n - 1, i + 1)], m = q[Math.max(0, i - 1)], l = Math.hypot(o[0] - m[0], o[1] - m[1]), h = w * b * Math.sqrt(Math.sin(Math.PI * Math.min(0.97, 0.12 + t * 0.88))); return [p[0] - (o[1] - m[1]) / l * h, p[1] + (o[0] - m[0]) / l * h]; }), w / 7, css(lum(mc(c, dark, sm(0, 1, b)), rr(0.92, 1.1)))); } line(q.map((p) => [p[0], p[1] - 0.05]), 0.1, css(mc(c, [245, 220, 180], 0.5))); }

function leg(x0, y0, x1, y1, k) {
  const SH = hx("#8d8070"), D = hx("#4a4038"), fy = y1;
  for (let v = -6; v <= 6; v++) line([[x0 + v * 0.12, y0], [(x0 + x1) / 2 + v * 0.105 - 0.25, (y0 + y1) / 2], [x1 + v * 0.105, y1]], 0.16, css(lum(mc(SH, D, sm(-0.8, 1, v / 6)), k)));
  for (let i = 0; i < 16; i++) { const t = (i + 0.5) / 16, x = mix(x0, x1, t) - Math.sin(Math.PI * t) * 0.12, y = mix(y0, y1, t); line([[x - 0.5, y - 0.1], [x - 0.1, y + 0.16], [x + 0.4, y + 0.02]], 0.06, "rgba(35,28,22,.6)"); }
  line([[x1 + 0.4, mix(y0, y1, 0.66)], [x1 + 1.1, mix(y0, y1, 0.68)], [x1 + 1.5, mix(y0, y1, 0.6)]], 0.3, css(lum(D, k * 1.3))); // spur
  for (const [dx, dy, l] of [[1.9, 1.5, 1], [-3.5, 0.5, 1], [-2.9, 1.5, 1.05], [-1.7, 2.1, 1]]) { const T = spline([[x1, fy - 0.2], [x1 + dx * 0.5, fy - 0.25 + dy * 0.1], [x1 + dx, fy + dy * 0.62], [x1 + dx * 1.1, fy + dy + 0.4]], 12); T.forEach((p, i) => { const t = i / T.length, r = mix(0.5, 0.26, t) * (1 + 0.16 * Math.sin(t * 20)), g = X.createRadialGradient(p[0] - 0.15, p[1] - 0.2, 0, p[0], p[1], r); g.addColorStop(0, css(lum(SH, 1.25 * k))); g.addColorStop(1, css(lum(D, k))); X.fillStyle = g; X.beginPath(); X.arc(p[0], p[1], r * l, 0, 7); X.fill(); });
    const e = T.at(-1); line([[e[0], e[1]], [e[0] + dx * 0.1, e[1] + 0.3], [e[0] + dx * 0.06, e[1] + 0.85]], 0.24, "#2c241e"); }
}
function bird() {
  shadowOf((g) => { for (let i = 0; i <= 120; i++) for (const v of [-0.6, 0, 0.6]) { const b = body(i / 120, v); g.beginPath(); g.arc(b.x, b.y, b.r * 0.45, 0, 7); g.fillStyle = "#5a3d12"; g.fill(); } }, 1, 1.5, 1.1, 0.34);
  X.lineCap = "round"; leg(66.6, 49.5, 67.8, 58.9, 0.72);
  // belly and flanks, breast, neck: small feathers from the tail end to the head
  const plot = (t, v) => { const b = body(t, v), L = light(b.nx, b.ny), k = cl(0.1 + L * 0.72 + rr(-0.1, 0.1)), w = sm(0.5, 0.66, t + v * 0.03), c = mc(ramp(BLUE, k), ramp(TEAL, k * 0.8), cl(w + (v < -0.3 ? 0.35 * sm(0.3, 0.5, t) : 0) + rr(-0.12, 0.12))), z = mix(0.85, 2.7, sm(0.12, 0.62, t)); contour(b.x, b.y, b.a + v * mix(0.14, 0.3, t) + rr(-0.1, 0.1), z * 1.5, z * 0.86, lum(c, v > 0.55 && t > 0.55 ? 0.7 : 1), lum(c, 0.45), { tip: mc(c, t < 0.5 ? [90, 205, 240] : [120, 215, 150], 0.14 + 0.34 * k * R()) }); };
  for (let t = 0.94; t > 0.004; t -= mix(0.006, 0.02, t)) { const m = Math.round(mix(13, 15, t)), o = R(); for (let i = 0; i < m; i++) { const u = ((i + o) / m) * 2 - 1; plot(t + rr(-0.006, 0.006), Math.sin(u * 1.5)); } }
  // thigh: loose buff-brown feathering
  for (let j = 11; j >= 0; j--) for (let i = 0; i < 9; i++) { const t = j / 11, q = (i + (j % 2) / 2) / 8.5 * 2 - 1, x = 61.3 + q * mix(3.2, 0.75, Math.sqrt(t)) + t * 0.2, y = 45 + t * 6.8 + (1 - q * q) * 0.5, c = lum(mc(hx("#b08c5c"), hx("#3a2f24"), cl(0.5 + q * 0.5 + rr(-0.15, 0.15))), rr(0.9, 1.1)); contour(x, y, 1.57 - q * 0.25, 1.9, 0.95, c, lum(c, 0.5)); }
  leg(61.5, 51.8, 60.2, 59.4, 1);
  // far flight feathers, then the chestnut primaries under the folded wing
  for (let i = 5; i >= 0; i--) blade([[64, 44.4 + i * 0.5], [72, 48.4 + i * 0.65], [80.5 - i * 1.15, 54.4 + i * 0.42]], 0.95, lum(hx("#b8662e"), 1.05 - i * 0.05), hx("#6a2f14"));
  for (let i = 4; i >= 0; i--) blade([[62, 42.5 + i * 0.5], [69.5, 45.6 + i * 0.66], [76.8 - i * 0.95, 50 + i * 0.66]], 1, hx("#245068"), hx("#0a1b2c"));
  // wing coverts: buff, barred black, in rows that overlap towards the tail
  for (let r = 8; r >= 0; r--) for (let i = 6; i >= 0; i--) { const u = r / 8, q = i / 6, x = 56.8 + u * 14.2 + q * -0.6, y = mix(35.4, 42.6, u) + q * mix(6.4, 5.6, u) * (0.55 + 0.45 * Math.sin(Math.PI * (0.18 + u * 0.6))), z = mix(1.9, 3.7, u); contour(x + rr(-0.15, 0.15), y, 0.5 + q * 0.06 + rr(-0.07, 0.07), z * 1.45, z * 0.92, lum(hx("#ecdcb8"), mix(1.02, 0.78, q)), hx("#6b5537"), { bars: 1, ph: rr(-0.3, 0.3) }); }
  // mantle and back: bronze-green scales with black rims, running into the train
  for (let s = 25, o = 0; s > 7; s -= 1.25, o = 0.5 - o) for (let i = 5; i >= 0; i--) { const n = ((i + o) / 5.4) * 2 - 1, [x, y] = lane(s + rr(-0.3, 0.3), n * 0.98), p = at(s), k = round(s, n), z = mix(1.9, 2.5, s / 25), c = lum(ramp(GOLD, 0.3 + rr(-0.1, 0.1)), k); contour(x, y, Math.atan2(p.ty, p.tx) + n * 0.15, z * 1.6, z * 0.8, mc(c, lum(hx("#2f9a62"), k), rr(0.1, 0.45)), hx("#0d160c"), { tip: lum(c, 1.3) }); }
  for (let t = 1; t > 0.47; t -= 0.019) { const m = 7, o = Math.round(t / 0.019) % 2 ? 0.5 : 0; for (let i = m; i >= 0; i--) { const v = -1.02 + ((i + o) / m) * mix(0.42, 0.95, sm(0.55, 0.95, t)), b = body(t, v), L = light(b.nx, b.ny), c = ramp(GOLD, 0.06 + L * 0.5 + rr(-0.1, 0.1)), z = mix(0.95, 1.9, sm(0.47, 0.9, t)); contour(b.x, b.y, b.a + v * 0.16 + rr(-0.07, 0.07), z * 1.5, z * mix(0.86, 0.72, t), mc(c, hx("#2f9a62"), rr(0.1, 0.4)), hx("#0d160c"), { tip: lum(c, 1.3) }); } }
  head();
}
function head() {
  // crest: bare shafts, each with a small fan at its end
  for (let i = 0; i < 24; i++) { const k = i % 2 ? i : 23 - i, a = mix(-1.98, -0.62, k / 23) + rr(-0.03, 0.03), l = mix(6.2, 7.4, Math.sin(Math.PI * k / 23)) * rr(0.95, 1.04), x0 = 46.5 + k * 0.045, y0 = 10.9 + k * 0.02, x = x0 + Math.cos(a) * l, y = y0 + Math.sin(a) * l, mx = (x0 + x) / 2 - 0.25, my = (y0 + y) / 2; line([[x0, y0], [mx, my], [x, y]], 0.1, "#1b2a4a");
    for (let j = 0; j < 16; j++) { const g = a + rr(-0.62, 0.62), L = rr(1.1, 1.6) * (1 - 0.25 * Math.abs(g - a)); line([[x - Math.cos(a) * 0.35, y - Math.sin(a) * 0.35], [x + Math.cos(a) * 0.3, y + Math.sin(a) * 0.3], [x + Math.cos(g) * L, y + Math.sin(g) * L]], rr(0.09, 0.17), css(lum(mc(hx("#1a53b8"), hx("#22a59a"), R()), rr(0.55, 1.35)))); } }
  // skull in short plush strokes
  for (let i = 0; i < 1500; i++) { const a = rr(0, 6.283), q = Math.sqrt(R()), x = 46.1 + Math.cos(a) * 3.0 * q, y = 13.4 + Math.sin(a) * 2.75 * q, nx = Math.cos(a) * q, ny = Math.sin(a) * q, c = ramp(BLUE, cl(0.14 + light(nx, ny) * 0.7 + rr(-0.12, 0.12))), d = mix(0.05, 1.05, cl((x - 43) / 6)) + (y - 13) * 0.06; line([[x, y], [x + Math.cos(d) * 0.4, y + Math.sin(d) * 0.4], [x + Math.cos(d) * 0.75, y + Math.sin(d) * 0.75]], rr(0.1, 0.2), css(c, 0.95)); }
  // bill: short, strong, arched
  X.save(); X.translate(44.3, 13.8); X.scale(0.8, 0.84); X.translate(-44.3, -13.8);
  shape([[44.1, 12.5], [42.4, 12.6], [40.8, 13.4], [40, 14.9], [41.2, 14.5], [43.6, 14.6]]); let g = X.createLinearGradient(41, 12.4, 42, 15); g.addColorStop(0, "#d8cfb8"); g.addColorStop(0.5, "#a09580"); g.addColorStop(1, "#5d5548"); X.fillStyle = g; X.fill(); line([[44, 12.5], [42, 12.6], [40.3, 14.1]], 0.1, "rgba(60,50,40,.55)");
  shape([[43.9, 14.5], [42, 14.55], [41.1, 14.75], [42, 15.25], [43.9, 15.4]]); X.fillStyle = "#857a67"; X.fill(); line([[44.2, 14.55], [42, 14.45], [40.9, 14.65]], 0.1, "#3a322a"); line([[42.9, 13.35], [43.2, 13.2], [43.5, 13.3]], 0.17, "#3f372d");
  X.restore();
  // bare white skin over and under the eye, and the dark stripe between
  const skin = (p) => { shape(p); g = X.createLinearGradient(44, 11, 47, 16); g.addColorStop(0, "#fffdf4"); g.addColorStop(1, "#d5d3c4"); X.fillStyle = g; X.fill(); };
  skin([[43.9, 12.4], [45, 11.55], [46.6, 11.5], [48.2, 12.5], [46.6, 12.15], [45, 12.45]]); skin([[44.1, 14.3], [45.4, 14.05], [47, 14.1], [48, 14.9], [47, 15.9], [45.4, 15.7], [44.4, 15.1]]);
  for (let i = 0; i < 60; i++) { const x = rr(44.7, 47.6), y = rr(14.3, 15.4); X.fillStyle = "rgba(110,115,120,.28)"; X.beginPath(); X.arc(x, y, 0.06, 0, 7); X.fill(); }
  for (let i = 0; i < 46; i++) { const t = R(); line([[43.9 + t * 4.4, mix(13.5, 13.9, t) + rr(-0.42, 0.42)], [44.3 + t * 4.4, mix(13.5, 13.95, t) + rr(-0.3, 0.3)], [44.9 + t * 4.3, mix(13.5, 14.1, t) + rr(-0.25, 0.25)]], 0.2, css(lum(hx("#0c1640"), rr(0.6, 1.2)))); }
  X.fillStyle = "#0b0a0c"; X.beginPath(); X.ellipse(45.8, 13.32, 0.74, 0.66, 0, 0, 7); X.fill(); g = X.createRadialGradient(45.9, 13.5, 0.1, 45.8, 13.3, 0.6); g.addColorStop(0, "#7a4a22"); g.addColorStop(1, "#2a160b"); X.fillStyle = g; X.beginPath(); X.ellipse(45.8, 13.32, 0.58, 0.54, 0, 0, 7); X.fill(); X.fillStyle = "#050404"; X.beginPath(); X.arc(45.78, 13.32, 0.34, 0, 7); X.fill(); X.fillStyle = "#fff"; X.beginPath(); X.arc(45.6, 13.12, 0.13, 0, 7); X.fill();
}

bough(BOUGH); bough([[50, 60, 1], [43, 63.5, 0.7], [37, 65.2, 0.4], [33, 65, 0.2]], 30);
for (const [x, y, a, l, w, c] of [[30, 58.6, 2.5, 9, 1.25, "#5c7d34"], [30.5, 58.8, 3.35, 10, 1.3, "#6f8f3c"], [35, 60, 2.35, 7, 1.15, "#4b6c2f"], [33.6, 65, 2.8, 9, 1.2, "#6b8a3a"], [36.5, 65, 3.5, 7, 1.05, "#527433"], [31, 58.4, 4.2, 7.5, 1.1, "#809a45"]]) leaf(x, y, a, l, w, c);
train(); bird();
X.setTransform(1, 0, 0, 1, 0, 0);
