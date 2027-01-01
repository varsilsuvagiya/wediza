// Art of the birth card "Dori": beige linen and one blue thread in running stitch. It draws two booties, then becomes the line under the title; the needle still holds it.
//   node scripts/render/birthcard/bb-dori.mjs [out file] [width]
import { paint } from "./bb-pagla.kit.mjs";

function draw(g, K, W) {
  const { rr, fbm, noise } = K, k = W / 100, { sin, cos, PI, hypot, atan2, floor, max, min } = Math, H = 2 * W;
  // linen: plain weave, every yarn a little thicker or thinner
  const im = g.createImageData(W, H), d = im.data, pitch = 6.2 * W / 1080, A = [], B = []; for (let i = 0; i < 900; i++) { A.push(rr(-1, 1)); B.push(rr(-1, 1)); }
  const warp = (x, y) => x / pitch + 0.3 * fbm(x * 0.006, y * 0.004), weft = (x, y) => y / pitch + 0.3 * fbm(x * 0.004 + 9, y * 0.006);
  const high = (x, y) => { const u = warp(x, y), v = weft(x, y), i = floor(u), j = floor(v), a = sin((u - i) * PI), b = sin((v - j) * PI), o = (i + j) & 1, ta = 1 + 0.22 * A[i + 3], tb = 1 + 0.22 * B[j + 3]; return o ? max(a * ta * (0.55 + 0.45 * b), b * tb * 0.5) : max(b * tb * (0.55 + 0.45 * a), a * ta * 0.5); };
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const h = high(x, y), s = (h - high(x + 1.3, y + 1.5)) * 0.5, u = floor(warp(x, y)), v = floor(weft(x, y)), slub = 0.018 * A[u + 3] + 0.022 * B[v + 3] + 0.05 * (noise(x * 0.012, v * 0.9) - 0.5), q = 0.9 + 0.1 * h + 0.17 * s + slub + 0.05 * (fbm(x * 0.0035, y * 0.0035) - 0.5) + 0.03 * (1 - (x + y) / (W + H)), o = (y * W + x) * 4; d[o] = 240 * q; d[o + 1] = 230 * q; d[o + 2] = 214 * q; d[o + 3] = 255; }
  g.setTransform(1, 0, 0, 1, 0, 0); g.putImageData(im, 0, 0); g.setTransform(k, 0, 0, k, 0, 0);

  // the way of the thread
  const spline = (p) => { const o = []; for (let i = 0; i < p.length - 1; i++) { const a = p[max(0, i - 1)], b = p[i], c = p[i + 1], e = p[min(p.length - 1, i + 2)]; for (let s = 0; s < 24; s++) { const t = s / 24, f = (j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - e[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + e[j]) * t ** 3); o.push([f(0), f(1)]); } } o.push(p[p.length - 1]); return o; };
  const shoe = (x, y, s, r) => [ // bow, cuff, over the top, instep, toe, sole, heel, back to the cuff
    [12.6, 6.6], [16.5, 2.4], [20.6, 1.6], [20.4, 5.4], [16, 6.9], [12.6, 6.7], [15.6, 9.6], [19.4, 12.6], [20.4, 9.4], [16.4, 7.4], [12.4, 6.6], [6, 7.3], [0.9, 6.4], [-0.5, 2.6], [0.4, -1.4], [6.6, -2.6], [13, -1.6], [13.7, 2], [13, 7], [15, 11.6], [21, 13.2], [27.4, 15.4], [30, 20], [27.6, 24.2], [20, 25.2], [10, 25], [2.4, 24.8], [-0.7, 21], [0.6, 14.6], [0.9, 7.4],
  ].map(([a, b]) => [x + s * (a * cos(r) - b * sin(r)), y + s * (a * sin(r) + b * cos(r))]);
  const way = [[-3, 13], [14, 19], [34, 13], [56, 11.5], [75, 17], [78, 25.5], ...shoe(55.5, 30, 1.16, 0.06), [46, 41], [37, 40], ...shoe(16.5, 39, 1.16, -0.05), [10.6, 52], [5.4, 64], [3.6, 82], [5, 96.4], [11, 102], [24, 102.6], [45, 102.2], [66, 102.7], [82, 101.6]];
  const path = spline(way), at = [0]; for (let i = 1; i < path.length; i++) at.push(at[i - 1] + hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1]));
  const P = (s) => { let lo = 0, hi = at.length - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (at[m] > s) hi = m; else lo = m; } const t = (s - at[lo]) / (at[hi] - at[lo] || 1); return [path[lo][0] + (path[hi][0] - path[lo][0]) * t, path[lo][1] + (path[hi][1] - path[lo][1]) * t]; };
  const T = 0.94; // thickness
  const line = (pts) => { g.beginPath(); pts.forEach((q) => g.lineTo(...q)); };
  /** One visible length of twisted thread from s to e. */
  const stitch = (pos, s, e, dip = true) => {
    const n = max(8, Math.ceil((e - s) / 0.16)), pts = Array.from({ length: n + 1 }, (_, i) => pos(s + (e - s) * i / n)); g.lineCap = "round"; g.lineJoin = "round";
    if (dip) for (const q of [pts[0], pts[n]]) { g.fillStyle = "rgba(92,72,46,.5)"; g.beginPath(); g.ellipse(q[0], q[1], T * 0.66, T * 0.56, 0, 0, 7); g.fill(); }
    g.save(); g.filter = `blur(${0.3 * k}px)`; g.translate(0.34, 0.48); g.strokeStyle = "rgba(70,52,30,.46)"; g.lineWidth = T; line(pts); g.stroke(); g.restore();
    g.strokeStyle = "#1c4a82"; g.lineWidth = T; line(pts); g.stroke(); g.strokeStyle = "#2a62a6"; g.lineWidth = T * 0.74; g.save(); g.translate(-0.06, -0.08); line(pts); g.stroke(); g.restore();
    for (let q = s + 0.1; q < e - 0.05; q += 0.36) { const a = pos(q), b = pos(min(e, q + 0.05)), t = atan2(b[1] - a[1], b[0] - a[0]) + 0.62, c = cos(t) * T * 0.44, z = sin(t) * T * 0.44; g.lineWidth = 0.13; g.strokeStyle = "rgba(12,38,76,.62)"; g.beginPath(); g.moveTo(a[0] - c, a[1] - z); g.lineTo(a[0] + c, a[1] + z); g.stroke(); g.lineWidth = 0.1; g.strokeStyle = "rgba(150,190,236,.62)"; g.beginPath(); g.moveTo(a[0] - c * 0.8 + 0.1, a[1] - z * 0.8 - 0.1); g.lineTo(a[0] + c * 0.35 + 0.1, a[1] + z * 0.35 - 0.1); g.stroke(); }
    if (dip) for (const [q, o] of [[pts[0], pts[2]], [pts[n], pts[n - 2]]]) { const f = g.createRadialGradient(q[0], q[1], 0, q[0], q[1], T * 0.8); f.addColorStop(0, "rgba(14,34,66,.6)"); f.addColorStop(1, "rgba(14,34,66,0)"); g.fillStyle = f; g.beginPath(); g.arc((q[0] + o[0]) / 2, (q[1] + o[1]) / 2, T * 0.5, 0, 7); g.fill(); }
    for (let i = 0; i < (e - s) * 1.6; i++) { const q = pos(rr(s, e)), a = rr(0, 7); g.strokeStyle = "rgba(60,112,176,.5)"; g.lineWidth = 0.05; g.beginPath(); g.moveTo(...q); g.quadraticCurveTo(q[0] + cos(a) * 0.5, q[1] + sin(a) * 0.5, q[0] + cos(a + 0.7) * 0.9, q[1] + sin(a + 0.7) * 0.9); g.stroke(); }
  };
  const end = at[at.length - 1]; for (let s = 0; s < end - 2; ) { const [x, y] = P(s), tight = y > 27 && y < 69 && x > 17, l = tight ? rr(1.5, 1.7) : rr(2.3, 2.6); stitch(P, s, min(end, s + l)); s += l + (tight ? 1.12 : rr(1.6, 1.8)); }
  // the loose end runs to the needle
  const loose = spline([P(end - 0.6), [87, 101.4], [91, 104], [88.6, 108.4], [82.4, 109.4], [78.4, 113.4], [80.5, 117.6]]), La = [0]; for (let i = 1; i < loose.length; i++) La.push(La[i - 1] + hypot(loose[i][0] - loose[i - 1][0], loose[i][1] - loose[i - 1][1]));
  const Q = (s) => { let i = 1; while (i < La.length - 1 && La[i] < s) i++; const t = (s - La[i - 1]) / (La[i] - La[i - 1] || 1); return [loose[i - 1][0] + (loose[i][0] - loose[i - 1][0]) * t, loose[i - 1][1] + (loose[i][1] - loose[i - 1][1]) * t]; };
  const needle = () => { g.save(); g.translate(80.2, 117.2); g.rotate(0.5); g.scale(0.82, 1.55); const shape = () => { g.beginPath(); g.moveTo(-1.4, 0); g.quadraticCurveTo(-1.2, -0.68, 0.4, -0.66); g.lineTo(3, -0.5); g.lineTo(17, -0.34); g.lineTo(22.6, 0); g.lineTo(17, 0.34); g.lineTo(3, 0.5); g.lineTo(0.4, 0.66); g.quadraticCurveTo(-1.2, 0.68, -1.4, 0); g.closePath(); };
    g.save(); g.filter = `blur(${0.35 * k}px)`; g.translate(0.7, 0.55); g.fillStyle = "rgba(70,52,30,.5)"; shape(); g.fill(); g.restore(); const q = g.createLinearGradient(0, -0.66, 0, 0.66); [[0, "#59636c"], [0.26, "#eef3f6"], [0.44, "#93a0aa"], [0.72, "#3f4a54"], [1, "#6d7882"]].forEach((c) => q.addColorStop(...c)); g.fillStyle = q; shape(); g.fill(); g.strokeStyle = "rgba(38,48,58,.75)"; g.lineWidth = 0.1; shape(); g.stroke(); g.fillStyle = "#4a3f30"; g.beginPath(); g.ellipse(0.7, 0, 1.15, 0.26, 0, 0, 7); g.fill(); g.restore(); };
  needle(); const len = La[La.length - 1]; stitch(Q, 0, len, false); stitch((s) => { const u = s / 3; return [80.5 + 0.2 * sin(u * 3) - u * 1.5, 117.6 + u * 2.2]; }, 0, 3, false);
}
await paint("", draw, { W: Number(process.argv[3] ?? 1080), out: process.argv[2] ?? "public/templates/birthcard/bb-dori/linen.webp", quality: 58 });
