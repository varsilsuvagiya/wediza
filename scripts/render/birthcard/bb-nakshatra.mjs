// Art of the birth card "Nakshatra": an engraved star chart with six animals. Invented sky, nothing astronomical is claimed.
//   node scripts/render/birthcard/bb-nakshatra.mjs [sky|chart] [quick]
import { paint } from "./bb-gubbaro.kit.mjs";

const draw = (g, K) => {
  const PI = Math.PI, { cos, sin } = Math, gold = "#c9a24b", pale = "#f3e7c6", blue = "#7f93c4", CX = 47, CY = 47; g.lineCap = g.lineJoin = "round";
  K.seed(33);
  if (g.canvas.height > g.canvas.width * 1.5) {
  const f = g.createLinearGradient(0, 0, 30, 200); f.addColorStop(0, "#101f3f"); f.addColorStop(0.5, "#0e1a33"); f.addColorStop(1, "#0a1327"); g.fillStyle = f; g.fillRect(0, 0, 100, 200);
  g.globalCompositeOperation = "lighter";
  for (let i = 0; i < 260; i++) { const t = K.R() * 1.3 - 0.15, w = (K.R() + K.R() + K.R() - 1.5) * 26; K.glow(g, 104 - t * 110 + w * 0.8, t * 190 + w * 0.5, K.rr(6, 20), K.R() > 0.3 ? "52,76,138" : "110,92,130", 0.05); }
  for (let i = 0; i < 1500; i++) { const a = K.R(); g.fillStyle = `rgba(${a > 0.8 ? "243,231,198" : "170,186,228"},${0.1 + 0.55 * K.R() ** 3})`; g.beginPath(); g.arc(K.rr(0, 100), K.rr(0, 200), 0.05 + 0.13 * K.R() ** 2, 0, 7); g.fill(); }
  g.globalCompositeOperation = "source-over"; K.grain(g, 0.05); return; }
  g.save(); g.translate(CX, CY);
  const disc = g.createRadialGradient(0, 0, 6, 0, 0, 45); disc.addColorStop(0, "rgba(32,52,98,.95)"); disc.addColorStop(0.55, "rgba(27,44,82,.9)"); disc.addColorStop(1, "rgba(18,32,64,.9)"); g.fillStyle = disc; g.beginPath(); g.arc(0, 0, 45, 0, 7); g.fill();
  const ring = (r, w, c, a = 1) => { g.globalAlpha = a; g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.arc(0, 0, r, 0, 7); g.stroke(); g.globalAlpha = 1; };
  // scale ring: fine and coarse ticks, a band of diamonds
  ring(46.4, 0.5, gold); ring(45.4, 0.16, gold); ring(42.6, 0.16, gold); ring(41.9, 0.34, gold);
  for (let i = 0; i < 216; i++) { const a = (i / 216) * 2 * PI, big = i % 18 === 0, mid = i % 6 === 0; g.strokeStyle = gold; g.lineWidth = big ? 0.34 : 0.13; g.beginPath(); g.moveTo(cos(a) * 45.4, sin(a) * 45.4); const r = big ? 42.6 : mid ? 43.6 : 44.4; g.lineTo(cos(a) * r, sin(a) * r); g.stroke(); }
  for (let i = 0; i < 24; i++) { const a = ((i + 0.5) / 24) * 2 * PI; g.save(); g.rotate(a); g.translate(43.35, 0); g.fillStyle = pale; g.beginPath(); g.moveTo(-0.55, 0); g.lineTo(0, 0.38); g.lineTo(0.55, 0); g.lineTo(0, -0.38); g.fill(); g.restore(); }
  // inner sky: circles off the middle, as on an old star map
  g.save(); g.beginPath(); g.arc(0, 0, 41.9, 0, 7); g.clip();
  for (const r of [34, 27.4]) ring(r, 0.12, blue, 0.65);
  g.strokeStyle = gold; g.globalAlpha = 0.75; g.lineWidth = 0.18; g.setLineDash([0.9, 0.7]); g.beginPath(); g.arc(5.6, -4.6, 34.4, 0, 7); g.stroke(); g.setLineDash([]); g.globalAlpha = 0.35; g.strokeStyle = blue; g.lineWidth = 0.13; g.beginPath(); g.arc(-7, 6, 33, 0, 7); g.stroke();
  for (let i = 0; i < 12; i++) { const a = (i / 12) * 2 * PI + 0.13; g.beginPath(); g.moveTo(cos(a) * 27.4, sin(a) * 27.4); g.lineTo(cos(a) * 42, sin(a) * 42); g.stroke(); } g.globalAlpha = 1; g.restore();
  const star = (x, y, r, c = pale) => { K.glow(g, x, y, r * 3.6, "190,205,255", 0.35); g.fillStyle = c; g.beginPath(); for (let i = 0; i < 16; i++) { const q = [1, 0.3, 0.5, 0.3][i % 4] * r, a = (i / 16) * 2 * PI - PI / 2; g.lineTo(x + cos(a) * q, y + sin(a) * q); } g.fill(); };
  // each animal: closed outline, inner lines, and the stars that carry it
  const curve = (p, close) => { const n = p.length, at = (i) => p[close ? (i + n) % n : Math.min(n - 1, Math.max(0, i))]; g.moveTo(...p[0]); for (let i = 0; i < (close ? n : n - 1); i++) { const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2), k = 0.17; g.bezierCurveTo(b[0] + (c[0] - a[0]) * k, b[1] + (c[1] - a[1]) * k, c[0] - (d[0] - b[0]) * k, c[1] - (d[1] - b[1]) * k, c[0], c[1]); } };
  const beasts = [
    { at: -90, k: 0.92, out: [[-7.6, -0.4], [-6.2, -3.4], [-2.4, -4.2], [1.4, -4.0], [3.2, -5.6], [5.6, -5.8], [7.4, -4.2], [7.9, -1.4], [8.1, 1.6], [9.0, 3.6], [10.2, 3.2], [10.3, 4.2], [8.6, 5.0], [7.0, 3.4], [6.2, 0.9], [5.4, 0.6], [4.6, 2.0], [4.5, 6.4], [2.3, 6.4], [2.1, 2.6], [-2.2, 2.7], [-2.5, 6.4], [-4.7, 6.4], [-5.1, 2.2], [-6.5, 0.9]], lines: [[[3.3, -4.6], [1.5, -2.9], [1.9, -0.2], [3.9, 0.4], [4.6, -2], [4, -4.2]], [[-7.4, -0.8], [-8.4, 1.2], [-8.2, 3]], [[6.3, 0.6], [7.6, 1.6], [8.6, 1.2]]], eye: [5.9, -2.8], stars: [[-6.2, -3.4, 1.2], [-2.4, -4.2, 0.9], [3.2, -5.6, 1.5], [7.4, -4.2, 1], [8.1, 1.6, 0.8], [10.2, 3.6, 1], [2.1, 2.6, 0.8], [3.4, 6.4, 0.9], [-2.2, 2.7, 0.8], [-3.6, 6.4, 0.9]], join: [0, 1, 2, 3, 4, 5, -1, 2, 6, 7, -1, 6, 8, 9, -1, 8, 0] },
    { at: -30, k: 0.94, out: [[-6.8, 3.2], [-6.2, -0.2], [-3.2, -2.3], [0.6, -2], [2.7, -3.4], [2.6, -5.2], [0.4, -8.4], [0.9, -9.5], [3.2, -7.6], [4.1, -5.9], [3.9, -8.9], [4.9, -9.9], [5.9, -7.2], [5.7, -5.2], [7.3, -3.9], [7.6, -2.5], [6, -1.7], [4.6, -0.6], [4.4, 2.2], [6.2, 4.9], [3.6, 5.2], [1.4, 2.4], [-1, 2.9], [0.2, 5.2], [-5.4, 5.2]], lines: [[[-5.9, 3.6], [-4.4, 0.8], [-1.8, 1.2], [-1, 2.9]]], eye: [5.4, -3.8], stars: [[0.7, -9.1, 1], [4.8, -9.5, 1.1], [4.6, -5.1, 1.4], [7.5, -3, 0.8], [0.6, -2, 0.8], [-6.2, -0.2, 1.2], [-5.4, 5.2, 0.9], [4.4, 2.2, 0.8], [5.4, 5, 1]], join: [0, 2, 1, -1, 2, 3, -1, 2, 4, 5, 6, -1, 4, 7, 8] },
    { at: 30, k: 0.95, out: [[8.6, 0.3], [6.4, -2.4], [2.6, -3.9], [-1.8, -3], [-5, -0.7], [-8.6, -3.7], [-7.5, 0], [-8.9, 3.6], [-5, 1], [-1.6, 3], [2.4, 3.6], [6.3, 2.4]], lines: [[[4.6, -2.8], [3.6, 0], [4.4, 2.7]], [[2, -3.9], [0.4, -6], [-1.8, -5.6], [-1.2, -3.3]], [[1.4, 3.3], [0, 5.2], [-1.4, 4.6], [-0.6, 3.3]], [[2.2, -1.9], [1.3, -0.7], [2.2, 0.4], [1.3, 1.5], [2, 2.4]], [[-0.1, -2.2], [-0.9, -1], [0, 0.2], [-0.9, 1.3], [-0.2, 2.1]], [[-2.4, -1.5], [-3, -0.4], [-2.3, 0.6], [-2.9, 1.3]]], eye: [6.2, -0.8], stars: [[8.6, 0.3, 1.2], [2.6, -3.9, 1], [-1.8, -5.5, 0.8], [-5, 0.1, 1.5], [-8.6, -3.7, 1], [-8.9, 3.6, 1], [2.4, 3.6, 0.9]], join: [0, 1, 3, 4, -1, 1, 2, -1, 3, 5, -1, 3, 6, 0] },
    { at: 90, k: 0.95, out: [[-8.2, 2.6], [-7.2, -0.9], [-3.6, -3.9], [0.4, -4.1], [3.9, -1.9], [5.3, 0.6], [7.3, -1.5], [9.3, -1.2], [9.9, 0.4], [8.6, 1.7], [6.2, 2.5], [5, 3], [5.6, 4.8], [3.4, 4.9], [2.3, 3.3], [-3.4, 3.4], [-3.9, 4.9], [-6.1, 4.8], [-5.9, 3.2]], lines: [[[-7.4, 2.4], [-1, 2.9], [5, 2.5]], [[-3.6, -3.7], [-4.6, -0.6], [-3.2, 2.5]], [[0.4, -3.9], [1.6, -0.9], [0.4, 2.7]], [[-4.5, -0.7], [1.5, -0.9]], [[-7, -0.5], [-4.6, -0.6]], [[1.6, -0.9], [4, -1.2]]], eye: [8.4, -0.2], stars: [[9.9, 0.4, 1.1], [5.2, 1.2, 0.9], [0.4, -4.1, 1.5], [-4.6, -3, 0.8], [-8.2, 2.6, 1.1], [4.4, 4.9, 0.8], [-5, 4.9, 0.9], [-4.6, -0.6, 0.7], [1.6, -0.9, 0.7]], join: [0, 1, 8, 7, 4, -1, 8, 2, 3, 7, -1, 1, 5, -1, 4, 6] },
    { at: 150, k: 0.94, out: [[7.6, 5.4], [3.8, 4.8], [0.2, 2.6], [-2.4, 2.4], [-4.6, 0.6], [-5, -2.2], [-4.2, -4.8], [-4.6, -6.6], [-6.8, -5.9], [-5.2, -7.9], [-3.2, -7.8], [-2.3, -6], [-2.5, -3], [-0.8, -1.2], [2, -0.3], [5.2, 1.8]], lines: [[[-4.1, -7.8], [-5.2, -9.9]], [[-3.8, -7.9], [-3.9, -10.2]], [[-3.4, -7.8], [-2.5, -10]], [[-2, 2.5], [-1.6, 4.4], [-2.6, 6.4]], [[-0.4, 2.8], [0.2, 4.4], [-0.5, 6.4]], [[-3.6, 0.6], [-0.8, 0.9], [1.8, 2.4]], [[0.6, 0.4], [3.6, 2.2], [6.8, 4.8]], [[1.4, 1.8], [3.8, 3.4], [7, 5.2]]], eye: [-4.2, -6.5], stars: [[-5.2, -9.9, 0.7], [-3.9, -10.3, 0.9], [-2.4, -10.1, 0.7], [-3.9, -6.6, 1.3], [-4.8, -2.2, 0.8], [-2.4, 2.4, 1], [2, -0.3, 0.9], [5.2, 1.8, 0.8], [7.6, 5.4, 1.4], [3.8, 4.8, 0.7], [-2.6, 6.4, 0.7]], join: [0, 3, 1, -1, 2, 3, 4, 5, 6, 7, 8, 9, 5, 10] },
    { at: 210, k: 0.94, out: [[-6.6, -0.2], [-5.4, -2.4], [-1.2, -2.5], [1.6, -2.8], [3, -4.6], [3.1, -6.4], [4.5, -7.3], [6.2, -6.4], [7.3, -5.3], [6.6, -4.4], [5.3, -4.3], [4.6, -2], [3.9, 0.3], [4, 3], [4.4, 6.6], [3.2, 6.6], [2.5, 3], [1.9, 1], [-2.6, 1.1], [-3.6, 3.2], [-3.1, 6.6], [-4.3, 6.6], [-5.1, 3], [-5.4, 1]], lines: [[[4, -7.2], [3, -8.9], [1.2, -9.2], [1.4, -10.6]], [[3, -8.9], [3.4, -10.4]], [[4.8, -7.2], [5.6, -8.9], [7.4, -9.2], [7.2, -10.6]], [[5.6, -8.9], [5.2, -10.4]], [[3.3, -6.5], [1.7, -6.5]], [[-6.4, -0.9], [-7.5, -0.2]]], eye: [5, -5.9], stars: [[1.4, -10.6, 0.9], [7.2, -10.6, 0.9], [4.4, -7.2, 1.3], [7.3, -5.2, 0.8], [1.6, -2.8, 0.9], [-5.4, -2.4, 1.3], [3.9, 0.3, 0.8], [3.8, 6.6, 1], [-4.2, 2, 0.7], [-3.7, 6.6, 0.9]], join: [0, 2, 1, -1, 3, 2, 4, 5, 8, 9, -1, 4, 6, 7] },
  ];
  for (const b of beasts) {
    const a = (b.at * PI) / 180; g.save(); g.translate(cos(a) * 34.6, sin(a) * 34.6); g.scale(b.k, b.k);
    g.beginPath(); curve(b.out, true); const q = g.createLinearGradient(-6, -8, 6, 8); q.addColorStop(0, "rgba(127,147,196,.34)"); q.addColorStop(1, "rgba(127,147,196,.10)"); g.fillStyle = q; g.fill();
    // engraved hatching in the lower half of the body
    g.save(); g.clip(); g.strokeStyle = "rgba(170,188,232,.30)"; g.lineWidth = 0.09; for (let i = -24; i < 24; i++) { g.beginPath(); g.moveTo(i * 0.62 - 6, 12); g.lineTo(i * 0.62 + 6, 0.5 + 0.8 * sin(i)); g.stroke(); } g.restore();
    g.strokeStyle = "rgba(201,162,75,.95)"; g.lineWidth = 0.2; g.beginPath(); curve(b.out, true); g.stroke(); g.lineWidth = 0.15; for (const l of b.lines) { g.beginPath(); curve(l, false); g.stroke(); }
    g.fillStyle = gold; g.beginPath(); g.arc(...b.eye, 0.28, 0, 7); g.fill();
    g.strokeStyle = "rgba(243,231,198,.85)"; g.lineWidth = 0.2; g.setLineDash([0.02, 0.62]); g.beginPath(); let up = true; for (const j of b.join) { if (j < 0) { up = true; continue; } const [x, y] = b.stars[j]; if (up) g.moveTo(x, y); else g.lineTo(x, y); up = false; } g.stroke(); g.setLineDash([]);
    for (const [x, y, r] of b.stars) star(x, y, r * 0.85); g.restore();
  }
  // loose stars between them
  for (let i = 0; i < 46; i++) { const a = K.R() * 2 * PI, r = K.rr(27, 41); g.fillStyle = `rgba(243,231,198,${K.rr(0.3, 0.9)})`; g.beginPath(); g.arc(cos(a) * r, sin(a) * r, K.rr(0.08, 0.24), 0, 7); g.fill(); }
  // clear middle for the name or the photo
  const mid = g.createRadialGradient(0, 0, 0, 0, 0, 25.4); mid.addColorStop(0, "#22386b"); mid.addColorStop(1, "#15264c"); g.fillStyle = mid; g.beginPath(); g.arc(0, 0, 25.4, 0, 7); g.fill(); ring(25.4, 0.42, gold); ring(24.5, 0.14, gold);
  for (let i = 0; i < 48; i++) { const a = (i / 48) * 2 * PI; g.save(); g.rotate(a); g.fillStyle = gold; g.beginPath(); if (i % 4) g.arc(26.5, 0, 0.17, 0, 7); else { g.moveTo(25.7, 0); g.lineTo(26.4, 0.34); g.lineTo(28.4, 0); g.lineTo(26.4, -0.34); } g.fill(); g.restore(); }
  g.restore();
};
await paint("bb-nakshatra", "sky", draw, { quality: 70 });
await paint("bb-nakshatra", "chart", draw, { w: 94, h: 94, quality: 84 });
