// Art of the grand opening card "Ghau": ears of wheat cut like an engraving, gold foil on near-black paper.
//   node scripts/render/bizcard/go-ghau.mjs [width=1080] [out]
import { paint } from "./go-mithai.kit.mjs";

function draw(g) {
  const { sin, cos, PI, atan2, hypot, max, min } = Math; let sd = 11; const R = () => (sd = (sd * 16807) % 2147483647) / 2147483647, J = (a) => (R() - 0.5) * a;
  g.lineCap = "round"; g.lineJoin = "round";
  // paper: almost black, warmer low down
  let q = g.createRadialGradient(64, 120, 5, 60, 110, 150); q.addColorStop(0, "#1d1712"); q.addColorStop(0.55, "#14110e"); q.addColorStop(1, "#0c0a09"); g.fillStyle = q; g.fillRect(0, 0, 100, 200);
  for (let i = 0; i < 26000; i++) { g.fillStyle = `rgba(${R() > 0.5 ? "255,225,180" : "0,0,0"},${R() * 0.05})`; g.fillRect(R() * 100, R() * 200, 0.1 + R() * 0.5, 0.08); }
  // foil: bright and dull bands across the whole sheet, as light would catch it. k lifts one line above its neighbours.
  const RAMP = [[120, 78, 26], [196, 142, 58], [255, 220, 140], [214, 160, 70], [146, 98, 36], [226, 176, 88], [255, 228, 158], [204, 150, 62], [134, 90, 32], [236, 190, 104]];
  const foil = (x, y, k = 0, a = 1) => { const t = ((x * 0.55 - y + 400) / 17 + 0.5 * sin(x * 0.2 + y * 0.07)) % 10, i = Math.floor(t), f = t - i, p = RAMP[i], n = RAMP[(i + 1) % 10]; return `rgba(${p.map((v, j) => Math.round(min(255, max(0, v + (n[j] - v) * f + k * 70)))).join()},${a})`; };
  const line = (pts, w0, w1 = w0, k = 0, al = 1) => { for (let i = 1; i < pts.length; i++) { g.strokeStyle = foil(...pts[i], k, al); g.lineWidth = w0 + (w1 - w0) * (i / pts.length); g.beginPath(); g.moveTo(...pts[i - 1]); g.lineTo(...pts[i]); g.stroke(); } };
  const bez = (a, b, c, d, n = 60) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n, u = 1 - t; return [0, 1].map((k) => u ** 3 * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t ** 3 * d[k]); });
  // One grain in its husk, pointing along a. Shaded with contour lines that swell on the dark side.
  const grain = (x, y, a, L, W, lit) => {
    g.save(); g.translate(x, y); g.rotate(a); const shape = (k = 1) => { g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(L * 0.16, -W * 0.95 * k, L * 0.66, -W * 0.92 * k, L, 0); g.bezierCurveTo(L * 0.66, W * 0.92 * k, L * 0.16, W * 0.95 * k, 0, 0); };
    shape(); g.globalAlpha = 1; g.fillStyle = "#15110d"; g.fill(); g.save(); shape(); g.clip();
    for (let i = -7; i <= 7; i++) { const o = i / 7.2, dark = (o * lit + 1) / 2; if (dark > 0.6 && i % 2) continue; g.strokeStyle = foil(x + i * 0.3, y, 0.9 - 1.9 * dark); g.lineWidth = 0.06 + 0.15 * (1 - dark) ** 1.4; g.beginPath(); g.moveTo(L * 0.02, 0); g.bezierCurveTo(L * 0.18, W * 0.95 * o, L * 0.66, W * 0.92 * o, L * 0.985, 0); g.stroke(); }
    g.strokeStyle = foil(x, y, 0.5); for (let i = 0; i < 9; i++) { const t = 0.12 + i * 0.05; g.lineWidth = 0.07; g.beginPath(); g.moveTo(L * t, -lit * W * 0.75); g.quadraticCurveTo(L * (t + 0.07), -lit * W * 0.4, L * (t + 0.045), -lit * W * (0.12 + i * 0.03)); g.stroke(); }
    g.restore(); g.strokeStyle = foil(x, y, 0.35); g.lineWidth = 0.2; shape(); g.stroke(); g.lineWidth = 0.11; g.beginPath(); g.moveTo(L * 0.1, 0); g.quadraticCurveTo(L * 0.5, -lit * W * 0.12, L * 0.97, 0); g.stroke(); g.restore();
  };
  // An ear: stalk along a curve, grains in two rows with a third in front, awns fanning up.
  const ear = (root, c1, c2, tip, { len = 46, size = 1, n = 11, awn = 30, alpha = 1 }) => {
    const P = bez(root, c1, c2, tip, 240), at = []; let acc = 0; for (let i = P.length - 1; i > 0; i--) { at.push([acc, P[i], atan2(P[i - 1][1] - P[i][1], P[i - 1][0] - P[i][0]) + PI]); acc += hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); }
    const pos = (d) => { let k = 0; while (k < at.length - 1 && at[k][0] < d) k++; return at[k]; };
    const st = P.slice(0, 241 - at.findIndex((a) => a[0] > len - 2)); for (const o of [-0.38, -0.05, 0.36]) line(st.map(([x, y], i) => { const b = st[min(st.length - 1, i + 1)], c = st[max(0, i - 1)], h = atan2(b[1] - c[1], b[0] - c[0]); return [x - sin(h) * o * size, y + cos(h) * o * size]; }), 0.17, 0.12, o < 0 ? 0.5 : -0.4, alpha);
    const G = []; for (let i = 0; i < n; i++) for (const s of [-1, 1]) { const d = len - (i + (s > 0 ? 0.5 : 0)) * (len - 4) / n, [, [x, y], h] = pos(d), k = size * (0.72 + 0.4 * sin(PI * min(1, (i + 2.2) / (n + 1.4)))); G.push([x, y, h, s, k, i]); }
    // awns first, behind the grains
    for (const [x, y, h, s, k, i] of G) for (let m = 0; m < 2; m++) { const a = h + s * (0.5 - 0.022 * i) * (0.72 + 0.2 * m), x0 = x + cos(a) * 7 * k, y0 = y + sin(a) * 7 * k, L = awn * size * (0.75 + 0.3 * R()), b = h + s * (0.16 + 0.12 * m + J(0.05)); line(bez([x0, y0], [x0 + cos(a) * L * 0.25, y0 + sin(a) * L * 0.25], [x0 + cos(b) * L * 0.6, y0 + sin(b) * L * 0.6], [x0 + cos(b - s * 0.05) * L, y0 + sin(b - s * 0.05) * L], 26), 0.17, 0.05, m ? -0.2 : 0.35, alpha * (m ? 0.6 : 0.95)); }
    for (const [x, y, h, s, k] of G) { grain(x - sin(h) * s * 0.5 * k, y + cos(h) * s * 0.5 * k, h + s * 0.52, 7.6 * k, 2.5 * k, s); }
    for (let i = 0; i < n - 1; i++) { const d = len - (i + 0.35) * (len - 4) / n, [, [x, y], h] = pos(d), k = size * (0.62 + 0.3 * sin(PI * min(1, (i + 2) / n))); grain(x, y, h + (i % 2 ? 0.1 : -0.1), 6.6 * k, 2.2 * k, i % 2 ? 1 : -1); }
    const [, [x, y], h] = pos(1.2); grain(x - cos(h) * 2, y - sin(h) * 2, h, 7 * size, 2 * size, 1); for (let m = -2; m < 3; m++) line(bez([x + cos(h) * 4 * size, y + sin(h) * 4 * size], [x + cos(h + m * 0.02) * 12, y + sin(h + m * 0.02) * 12], [x + cos(h + m * 0.06) * 20, y + sin(h + m * 0.06) * 20], [x + cos(h + m * 0.08) * awn * size, y + sin(h + m * 0.08) * awn * size], 24), 0.17, 0.05, 0.3, alpha);
  };
  // A long dry leaf, ruled along its length.
  const leaf = (a, b, c, d, w) => { const P = bez(a, b, c, d, 90); const side = (o) => P.map(([x, y], i) => { const n = P[min(90, i + 1)], m = P[max(0, i - 1)], h = atan2(n[1] - m[1], n[0] - m[0]), t = i / 90, k = w * sin(PI * t ** 0.7) * o; return [x - sin(h) * k, y + cos(h) * k]; }); const A = side(-1), B = side(1); g.globalAlpha = 1; g.fillStyle = "#14100d"; g.beginPath(); A.forEach((p) => g.lineTo(...p)); B.reverse().forEach((p) => g.lineTo(...p)); g.fill(); for (let i = -6; i <= 6; i++) { if (i > 1 && i % 2) continue; line(side(i / 6), i === -6 || i === 6 || !i ? 0.19 : 0.05 + 0.07 * (6 - i) / 12, 0.06, i < 0 ? 0.3 : -0.2); } };
  leaf([80, 206], [83, 182], [66, 172], [49, 186], 1.7);
  ear([99, 210], [99, 150], [99, 110], [89, 66], { len: 44, size: 0.92, n: 11, awn: 30, alpha: 0.9 });
  ear([73, 212], [75, 196], [73, 180], [64, 164], { len: 27, size: 0.62, n: 9, awn: 18, alpha: 0.85 });
  leaf([84, 206], [82, 165], [90, 140], [104, 132], 2.1);
  ear([83, 210], [84, 140], [85, 90], [72, 34], { len: 60, size: 1.24, n: 13, awn: 36 });
}
await paint("go-ghau", draw, { quality: 82 });
