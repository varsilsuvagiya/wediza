// Art of the baby shower card "Dhaba": a hand-painted enamel board in truck-art style under a string of bulbs.
//   node scripts/render/babycard/bs-dhaba.mjs [scale=16] [out=public/templates/babycard/bs-dhaba/board.webp]
// Canvas 2D: every petal and leaf is one loaded brush stroke; then a pixel pass adds paint ridges, chips, lamp light and gloss. Units: cqw, y goes down.
import { mkdir } from "node:fs/promises";
import { dirname } from "node:path";
import { chromium } from "playwright-core";
import sharp from "sharp";

function draw(K) {
  const W = 100 * K, H = 200 * K, mk = () => { const c = document.createElement("canvas"); c.width = W; c.height = H; const g = c.getContext("2d", { willReadFrequently: true }); g.scale(K, K); g.lineCap = "round"; g.lineJoin = "round"; return [c, g]; };
  let sd = 7; const R = () => (sd = (sd * 16807) % 2147483647) / 2147483647, J = (a) => (R() - 0.5) * a;
  const C = { black: "#14110f", ivory: "#f6ead2", yel: "#f2b632", lem: "#ffd968", red: "#b3261f", deep: "#6d1013", teal: "#1f8f84", dteal: "#0d4f4c", grn: "#3f7d2c", dgrn: "#173f1b", pink: "#e8788a", orange: "#e4702a" };
  const [, g] = mk();
  const rr = (x, y, w, h, r, c) => { g.beginPath(); g.roundRect(x, y, w, h, r); g.fillStyle = c; g.fill(); };
  // One stroke: a petal from (x,y), dark at the base, light at the tip, with bristle lines and a comma of white along one side.
  const petal = (x, y, L, w, a, dark, mid, light, hi = 0.75) => {
    g.save(); g.translate(x, y); g.rotate(a + J(0.06)); const b = J(w * 0.2);
    const path = () => { g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(L * 0.25, -w * 0.75, L * 0.8, -w * 0.72 + b, L, b); g.bezierCurveTo(L * 0.82, w * 0.72 + b, L * 0.25, w * 0.75, 0, 0); };
    path(); const q = g.createLinearGradient(0, 0, L, 0); q.addColorStop(0, dark); q.addColorStop(0.55, mid); q.addColorStop(1, light); g.fillStyle = q; g.fill(); g.save(); path(); g.clip();
    for (let i = 0; i < 9; i++) { const o = (i / 8 - 0.5) * w * 1.1; g.strokeStyle = i % 2 ? light : dark; g.globalAlpha = 0.16 + R() * 0.2; g.lineWidth = w * 0.05; g.beginPath(); g.moveTo(L * (0.1 + R() * 0.3), o * 0.35); g.quadraticCurveTo(L * 0.6, o, L * (0.85 + R() * 0.15), o * 0.5 + b); g.stroke(); }
    g.restore(); g.globalAlpha = hi; g.strokeStyle = "#fff6e2"; g.lineWidth = w * 0.085; g.beginPath(); g.moveTo(L * 0.42, -w * 0.33); g.quadraticCurveTo(L * 0.75, -w * 0.42 + b, L * 0.92, -w * 0.06 + b); g.stroke(); g.restore();
  };
  const leaf = (x, y, L, w, a) => { petal(x, y, L, w, a, C.dgrn, C.grn, "#a8c548", 0); g.save(); g.translate(x, y); g.rotate(a); g.strokeStyle = C.lem; g.globalAlpha = 0.9; g.lineWidth = 0.22; g.beginPath(); g.moveTo(L * 0.08, 0); g.quadraticCurveTo(L * 0.5, w * 0.08, L * 0.86, 0); for (const t of [0.3, 0.5, 0.68]) for (const s of [-1, 1]) { g.moveTo(L * t, 0); g.quadraticCurveTo(L * (t + 0.08), s * w * 0.12, L * (t + 0.15), s * w * 0.3 * (1.1 - t * 0.5)); } g.stroke(); g.restore(); };
  const dot = (x, y, r, c) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.fillStyle = c; g.fill(); };
  const flower = (x, y, r, [d, m, l]) => {
    for (const [n, k, w, o] of [[11, 1, 0.5, 0], [9, 0.76, 0.46, 0.3], [7, 0.52, 0.38, 0.1]]) { dot(x, y, r * k * 0.62, d); for (let i = 0; i < n; i++) { const a = o + (i * 6.2832) / n; petal(x + Math.cos(a) * r * k * 0.14, y + Math.sin(a) * r * k * 0.14, r * k * 0.88, r * w * 0.86, a, d, m, l); } }
    dot(x, y, r * 0.2, C.deep); for (let i = 0; i < 9; i++) dot(x + Math.cos(i * 0.698) * r * 0.19, y + Math.sin(i * 0.698) * r * 0.19, r * 0.05, C.lem); dot(x, y, r * 0.12, C.yel); dot(x - r * 0.03, y - r * 0.03, r * 0.05, "#fff3c8");
  };
  // Comma stroke: a tapering curl, the sign painter's filler.
  const comma = (x, y, L, a, bend, c, w = 1) => { g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = c; for (let i = 0; i <= 60; i++) { const t = i / 60, u = Math.sign(bend) * (0.5 + t * 2.3), r = L * 0.42; g.beginPath(); g.arc(Math.sin(u * 1.1) * r * Math.sign(bend) * (1 - t * 0.25) + L * 0.3 * t, (1 - Math.cos(u)) * r * Math.sign(bend) * 0.8, w * (1 - t) ** 0.8 + 0.07, 0, 7); g.fill(); } g.restore(); };

  // Board and its borders
  const bx = 2.6, by = 22.5, bw = 94.8, bh = 173.5;
  rr(bx, by, bw, bh, 4.5, C.ivory); rr(bx + 1, by + 1, bw - 2, bh - 2, 3.7, C.red); rr(bx + 6, by + 6, bw - 12, bh - 12, 2, C.yel); rr(bx + 6.5, by + 6.5, bw - 13, bh - 13, 1.7, C.dteal); rr(bx + 9.1, by + 9.1, bw - 18.2, bh - 18.2, 1, C.black);
  const side = (n, len, x, y, a, fn) => { for (let i = 0; i < n; i++) { g.save(); g.translate(x, y); g.rotate(a); g.translate(((i + 0.5) * len) / n, 0); fn(i, len / n); g.restore(); } };
  const sides = (ins, nx, ny, fn) => { const x0 = bx + ins, y0 = by + ins, w = bw - 2 * ins, h = bh - 2 * ins; side(nx, w, x0, y0, 0, fn); side(ny, h, x0 + w, y0, Math.PI / 2, fn); side(nx, w, x0 + w, y0 + h, Math.PI, fn); side(ny, h, x0, y0 + h, -Math.PI / 2, fn); };
  sides(3.5, 11, 21, (i, s) => { // red band: yellow lozenges with a teal heart, white dots between
    g.fillStyle = C.yel; g.beginPath(); g.moveTo(-s * 0.36, J(0.1)); g.lineTo(0, -1.75 + J(0.1)); g.lineTo(s * 0.36, J(0.1)); g.lineTo(0, 1.75 + J(0.1)); g.fill(); g.fillStyle = C.orange; g.beginPath(); g.moveTo(-s * 0.36, 0); g.lineTo(0, 1.75); g.lineTo(s * 0.36, 0); g.fill(); g.fillStyle = C.dteal; g.beginPath(); g.moveTo(-s * 0.2, 0); g.lineTo(0, -0.95); g.lineTo(s * 0.2, 0); g.lineTo(0, 0.95); g.fill(); dot(0, 0, 0.36, C.ivory);
    g.strokeStyle = C.lem; g.lineWidth = 0.18; g.beginPath(); g.moveTo(-s * 0.31, -0.1); g.lineTo(0, -1.5); g.stroke(); if (i) { dot(-s * 0.5, -1.2, 0.42, C.ivory); dot(-s * 0.5, 1.2, 0.42, C.ivory); dot(-s * 0.5, 0, 0.3, C.pink); } });
  sides(7.6, 20, 38, (_, s) => { g.fillStyle = C.ivory; g.beginPath(); g.arc(0, 1.4, s * 0.49, 0, Math.PI); g.fill(); g.fillStyle = C.teal; g.beginPath(); g.arc(0, 1.35, s * 0.4, 0, Math.PI); g.fill(); g.fillStyle = C.teal; g.fillRect(-s * 0.5, -0.95, s, 2.3); dot(0, 0.2, 0.55, C.lem); dot(0, 1.9, 0.42, C.red); });
  for (const [x, y] of [[bx + 3.5, by + 3.5], [bx + bw - 3.5, by + 3.5], [bx + 3.5, by + bh - 3.5], [bx + bw - 3.5, by + bh - 3.5]]) { dot(x, y, 2.5, C.dteal); for (let i = 0; i < 8; i++) petal(x, y, 2.2, 1.3, i * 0.785, C.orange, C.yel, C.lem, 0); dot(x, y, 0.75, C.red); }

  // Sunburst with a kettle
  const sx = 50, sy = 62; g.save(); g.beginPath(); g.rect(bx + 9.4, by + 9.4, bw - 18.8, sy - by - 9.4); g.clip();
  for (let i = 0; i < 22; i++) { const a = Math.PI + (i * Math.PI) / 22, b = a + Math.PI / 22, r = i % 2 ? 25.5 : 27.5; const q = g.createRadialGradient(sx, sy, 8, sx, sy, r); const [c0, c1] = i % 2 ? [C.yel, C.lem] : [C.deep, C.red]; q.addColorStop(0, c0); q.addColorStop(1, c1); g.fillStyle = q; g.beginPath(); g.moveTo(sx, sy); g.arc(sx, sy, r, a, b); g.fill(); dot(sx + Math.cos((a + b) / 2) * (r + 1.5), sy + Math.sin((a + b) / 2) * (r + 1.5), i % 2 ? 0.5 : 0.75, i % 2 ? C.ivory : C.teal); }
  g.restore(); g.beginPath(); g.arc(sx, sy, 18.6, Math.PI, 0); g.fillStyle = C.ivory; g.fill(); g.beginPath(); g.arc(sx, sy, 17.8, Math.PI, 0); let q = g.createLinearGradient(0, sy - 18, 0, sy); q.addColorStop(0, C.dteal); q.addColorStop(1, C.teal); g.fillStyle = q; g.fill();
  { // kettle
    const line = (c, w, f) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); f(); g.stroke(); };
    line(C.deep, 1.5, () => { g.arc(50, 50.5, 7.4, Math.PI * 1.08, Math.PI * 1.92); }); line(C.orange, 0.8, () => { g.arc(50, 50.3, 7.4, Math.PI * 1.1, Math.PI * 1.9); });
    g.fillStyle = C.yel; g.beginPath(); g.moveTo(57, 56.6); g.bezierCurveTo(61.5, 56, 61, 51.4, 64.6, 49.6); g.lineTo(66, 50.9); g.bezierCurveTo(64.5, 53.5, 64, 59.5, 57.4, 60.2); g.fill();
    q = g.createRadialGradient(46.6, 53.5, 1, 50, 56, 10.5); q.addColorStop(0, "#fff0b4"); q.addColorStop(0.35, C.lem); q.addColorStop(0.75, C.yel); q.addColorStop(1, "#b8651b"); g.fillStyle = q; g.beginPath(); g.moveTo(41.2, 61.2); g.bezierCurveTo(37.6, 53.5, 44, 49.2, 50, 49.2); g.bezierCurveTo(56, 49.2, 62.4, 53.5, 58.8, 61.2); g.quadraticCurveTo(50, 62.6, 41.2, 61.2); g.fill();
    g.fillStyle = C.red; g.beginPath(); g.ellipse(50, 49.5, 5, 1.35, 0, 0, 7); g.fill(); g.fillStyle = C.orange; g.beginPath(); g.ellipse(50, 48.9, 4.2, 1.3, 0, 0, 7); g.fill(); dot(50, 47.3, 1, C.red); dot(49.7, 47, 0.35, C.ivory);
    for (let i = -3; i <= 3; i++) { const x = 50 + i * 2.5, y = 58.6 - i * i * 0.05; dot(x, y, 0.85, i % 2 ? C.red : C.teal); dot(x, y, 0.32, C.ivory); } flower(50, 54.2, 2.9, [C.deep, C.red, C.pink]); line("#fffbe8", 0.5, () => { g.moveTo(42.6, 56.5); g.quadraticCurveTo(42.6, 52.6, 45.8, 51); });
    for (const [x, k] of [[66.8, 1], [64.9, -1]]) line(C.ivory, 0.42, () => { g.moveTo(x, 48.6); g.bezierCurveTo(x + 1.6 * k, 47.3, x - 1.6 * k, 46.2, x + 0.4 * k, 44.6); });
  }
  // Ribbon for the ceremony
  const RB = 62.5, RH = 13.5; for (const s of [-1, 1]) { g.save(); g.translate(50, 0); g.scale(s, 1); g.fillStyle = C.deep; g.beginPath(); g.moveTo(28, RB + 4); g.lineTo(37.4, RB + 4); g.lineTo(34.4, RB + 4 + RH / 2); g.lineTo(37.4, RB + 4 + RH); g.lineTo(28, RB + 4 + RH); g.fill(); g.fillStyle = "#3b070b"; g.beginPath(); g.moveTo(32.4, RB + RH); g.lineTo(28, RB + RH); g.lineTo(28, RB + RH + 4); g.fill(); g.strokeStyle = C.yel; g.lineWidth = 0.35; g.beginPath(); g.moveTo(33, RB + 5.2); g.lineTo(35.4, RB + 5.2); g.lineTo(32.9, RB + 4 + RH / 2); g.lineTo(35.4, RB + 2.8 + RH); g.lineTo(30, RB + 2.8 + RH); g.stroke(); g.restore(); }
  q = g.createLinearGradient(0, RB, 0, RB + RH); q.addColorStop(0, "#cf3a2c"); q.addColorStop(0.5, C.red); q.addColorStop(1, "#8d1a1a"); rr(17.6, RB, 64.8, RH, 0.6, q); g.strokeStyle = C.yel; g.lineWidth = 0.4; g.strokeRect(18.9, RB + 1.2, 62.2, RH - 2.4);
  // Flowers beside the sun and in the lower corners
  const red = [C.deep, "#c9281f", "#f4795c"], yel = ["#9c3f12", C.orange, C.lem], wht = ["#b0485c", "#f0a9b0", "#fff4e4"], tl = [C.dteal, C.teal, "#a5dccf"];
  for (const s of [1, -1]) { g.save(); if (s < 0) { g.translate(100, 0); g.scale(-1, 1); }
    for (const [x, y, L, w, a] of [[18, 42, 9, 4, -1.9], [20, 42, 9.5, 4, -0.9], [18, 46, 10, 4, 1.9], [22, 46, 8, 3.6, 0.9]]) leaf(x, y, L, w, a);
    flower(19.3, 43.6, 6, s > 0 ? red : red); flower(24.6, 36.6, 3, yel); flower(16.6, 54.6, 3.1, wht);
    comma(29.5, 34, 6, -0.15, -2, C.lem, 0.55); comma(22.3, 57, 5, 0.5, 1.6, C.lem, 0.5); dot(28.2, 39.6, 0.55, C.ivory); dot(24.8, 51.3, 0.55, C.ivory); dot(26.3, 53.4, 0.4, C.teal);
    for (const [x, y, L, w, a] of [[22, 176, 13, 5, -1.75], [24, 178, 13.5, 5, -0.75], [26, 181, 14, 4.8, 0.02], [18, 172, 11, 4.4, -2.0], [30, 183, 9, 3.6, 0.25]]) leaf(x, y, L, w, a);
    flower(21.2, 176.6, 8.2, s > 0 ? red : red); flower(32.2, 181.5, 4.6, yel); flower(16.6, 163.2, 3.9, wht); flower(40.2, 183.4, 2.7, tl);
    for (const [x, y] of [[20.4, 157], [22.6, 158.6], [44.4, 181]]) dot(x, y, 0.5, C.ivory);
    g.restore(); }
  flower(50, 184.6, 3.2, red);

  // Pixel pass
  const src = g.getImageData(0, 0, W, H), A = src.data; const [out, o] = mk();
  // wall of dark planks behind
  const wall = o.createImageData(W, H), B = wall.data; const h2 = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
  const n2 = (x, y) => { const i = Math.floor(x), j = Math.floor(y); let f = x - i, k = y - j; f = f * f * (3 - 2 * f); k = k * k * (3 - 2 * k); return (h2(i, j) * (1 - f) + h2(i + 1, j) * f) * (1 - k) + (h2(i, j + 1) * (1 - f) + h2(i + 1, j + 1) * f) * k; };
  const fb = (x, y) => 0.55 * n2(x, y) + 0.3 * n2(x * 2.1 + 9, y * 2.1) + 0.15 * n2(x * 4.3, y * 4.3 + 5);
  const lum = (i) => (A[i] * 0.3 + A[i + 1] * 0.59 + A[i + 2] * 0.11) * (A[i + 3] / 255);
  for (let Y = 0; Y < H; Y++) for (let X = 0; X < W; X++) {
    const i = (Y * W + X) * 4, x = X / K, y = Y / K, light = 0.66 + 0.75 * Math.exp(-((y - 12) ** 2) / 1500);
    let r, gg, b;
    if (A[i + 3] > 127) {
      const e = Math.min(x - bx, y - by, bx + bw - x, by + bh - y), t = fb(x * 1.6, y * 1.6), fine = n2(x * 9, y * 9);
      const chip = e < 2.6 * Math.max(0, fb(x * 0.55 + 3, y * 0.55) * 2.6 - 1.25) + (t > 0.83 ? 0.5 : 0);
      r = A[i]; gg = A[i + 1]; b = A[i + 2];
      const wear = 0.9 + 0.17 * fb(x * 0.35, y * 0.35) + 0.05 * (fine - 0.5); r *= wear; gg *= wear; b *= wear;
      if (chip) { r = 58 + 46 * fine; gg = 30 + 20 * fine; b = 20 + 10 * fine; }
      const q2 = Math.round(K * 0.09), ri = X > q2 && Y > q2 && !chip ? (lum(i) - lum(i - (q2 * W + q2) * 4)) * 0.16 : 0; // ridge of the paint
      const bev = e < 0.9 ? (x - bx < 0.9 || y - by < 0.9 ? 1.12 : 0.72) : 1;
      const gloss = 20 * Math.exp(-((y - 30 - x * 0.16) ** 2) / 60) + 9 * Math.exp(-((y - 118 + x * 0.55) ** 2) / 90);
      r = (r * bev + ri) * light * 1.03 + gloss; gg = (gg * bev + ri) * light * 0.97 + gloss * 0.82; b = (b * bev + ri) * light * 0.88 + gloss * 0.55;
    } else {
      const pl = Math.floor(x / 12.5), sx2 = x / 12.5 - pl, gr = fb(x * 1.9 + pl * 7, y * 0.11 + pl * 3) * 0.7 + 0.3 * n2(x * 8 + pl, y * 0.4), seam = sx2 < 0.03 || sx2 > 0.985 ? 0.25 : 1;
      const sh = 1 - 0.62 * Math.max(0, 1 - Math.max(0, Math.max(bx - x, x - bx - bw, by - y, y - by - bh - 1.5)) / 4); const k = (0.45 + 0.9 * gr) * seam * sh * (0.62 + 1.1 * Math.exp(-((y - 12) ** 2) / 420)); r = 66 * k; gg = 41 * k; b = 27 * k;
    }
    B[i] = r; B[i + 1] = gg; B[i + 2] = b; B[i + 3] = 255;
  }
  o.putImageData(wall, 0, 0);
  // Screws of the board, chains, and the string of bulbs
  const chain = (x) => { for (let y = -1; y < 24; y += 2.1) { o.lineWidth = 0.42; o.strokeStyle = "#8a7a62"; o.beginPath(); o.ellipse(x, y, (y / 2.1) & 1 ? 0.35 : 0.8, 1.35, 0, 0, 7); o.stroke(); o.lineWidth = 0.15; o.strokeStyle = "#e7cf9a"; o.beginPath(); o.ellipse(x - 0.1, y, (y / 2.1) & 1 ? 0.3 : 0.75, 1.3, 0, 2.6, 4.6); o.stroke(); } };
  chain(16); chain(84);
  const cy = (x) => { const t = ((x + 4) % 54) / 54; return 4.2 + 6.2 * Math.sin(t * Math.PI); };
  o.strokeStyle = "#0a0807"; o.lineWidth = 0.55; o.beginPath(); for (let x = -4; x <= 104; x += 0.5) o.lineTo(x, cy(x)); o.stroke(); o.strokeStyle = "rgba(255,200,120,.35)"; o.lineWidth = 0.14; o.beginPath(); for (let x = -4; x <= 104; x += 0.5) o.lineTo(x, cy(x) + 0.16); o.stroke();
  const glow = (x, y, r, a) => { const f = o.createRadialGradient(x, y, 0, x, y, r); f.addColorStop(0, `rgba(255,196,104,${a})`); f.addColorStop(0.25, `rgba(255,170,76,${a * 0.42})`); f.addColorStop(0.6, `rgba(255,140,50,${a * 0.1})`); f.addColorStop(1, "rgba(255,130,40,0)"); o.fillStyle = f; o.fillRect(x - r, y - r, 2 * r, 2 * r); };
  for (let k = 0; k < 10; k++) { const x = 4.5 + k * 10.1, y = cy(x), by2 = y + 5.9; o.globalCompositeOperation = "source-over"; o.fillStyle = "#1c1613"; o.beginPath(); o.roundRect(x - 1.05, y - 0.2, 2.1, 2.9, 0.4); o.fill(); o.fillStyle = "#a8803c"; o.beginPath(); o.roundRect(x - 0.95, y + 2.4, 1.9, 1.1, 0.25); o.fill(); o.fillStyle = "#ecc879"; o.fillRect(x - 0.7, y + 2.5, 0.35, 0.9);
    const f = o.createRadialGradient(x, by2, 0.2, x, by2, 2.7); f.addColorStop(0, "#fffdf0"); f.addColorStop(0.45, "#ffe9ab"); f.addColorStop(0.85, "#f7b04a"); f.addColorStop(1, "#c8741f"); o.fillStyle = f; o.beginPath(); o.moveTo(x - 0.85, y + 3.4); o.bezierCurveTo(x - 1, y + 4.4, x - 2.5, y + 4.6, x - 2.5, by2 + 0.4); o.arc(x, by2 + 0.4, 2.5, Math.PI, 0, true); o.bezierCurveTo(x + 2.5, y + 4.6, x + 1, y + 4.4, x + 0.85, y + 3.4); o.fill();
    o.globalCompositeOperation = "lighter"; glow(x, by2, 13, 0.55); glow(x, by2, 4.5, 0.6); }
  return out.toDataURL("image/png");
}

const [K = 16, OUT = "public/templates/babycard/bs-dhaba/board.webp"] = process.argv.slice(2);
const browser = await chromium.launch({ channel: "chrome" });
try {
  const page = await browser.newPage(); page.on("pageerror", (e) => console.log("error", e.message));
  const data = await page.evaluate(draw, Number(K)); await mkdir(dirname(OUT), { recursive: true });
  const img = sharp(Buffer.from(data.split(",")[1], "base64")).removeAlpha().resize(OUT.endsWith(".png") ? 540 : 1080);
  const info = await (OUT.endsWith(".png") ? img.png() : img.webp({ quality: 84, effort: 6, smartSubsample: true })).toFile(OUT);
  console.log(OUT, info.width, info.height, Math.round(info.size / 1024) + " KB");
} finally { await browser.close(); }
