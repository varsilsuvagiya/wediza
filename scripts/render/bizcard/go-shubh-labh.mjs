// Art of the grand opening card "Shubh Labh": a painted Gujarati shop door with a fresh toran, kumkum steps and a rangoli. Gouache look.
//   node scripts/render/bizcard/go-shubh-labh.mjs [width=1080] [0] [out]
import { argv, paint } from "./go-shutter.kit.mjs";

function draw(g, K) {
  const PI = Math.PI, { rr, R, fbm } = K;
  const rect = (x, y, w, h, c) => { g.fillStyle = c; g.beginPath(); const j = () => rr(-0.12, 0.12); g.moveTo(x + j(), y + j()); g.lineTo(x + w / 2, y + j()); g.lineTo(x + w + j(), y + j()); g.lineTo(x + w + j(), y + h / 2); g.lineTo(x + w + j(), y + h + j()); g.lineTo(x + j(), y + h + j()); g.closePath(); g.fill(); };
  const poly = (p, c) => { g.fillStyle = c; g.beginPath(); p.forEach(([x, y]) => g.lineTo(x, y)); g.closePath(); g.fill(); };
  /** Dry-brush strokes over an area, along x or y. */
  const brush = (x, y, w, h, cols, n, up, a = 0.2) => { g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.lineCap = "round"; for (let i = 0; i < n; i++) { const u = x + R() * w, v = y + R() * h, l = rr(3, 13), t = rr(0.2, 1.5); g.strokeStyle = cols[i % cols.length]; g.globalAlpha = a * rr(0.3, 1); g.lineWidth = t; g.beginPath(); g.moveTo(u, v); if (up) g.quadraticCurveTo(u + rr(-0.5, 0.5), v + l / 2, u + rr(-0.6, 0.6), v + l); else g.quadraticCurveTo(u + l / 2, v + rr(-0.5, 0.5), u + l, v + rr(-0.6, 0.6)); g.stroke(); } g.restore(); };

  // lime-washed wall, old plaster under it
  rect(-1, -1, 102, 171, "#9cc7ae"); brush(0, 0, 100, 170, ["#b9dbc2", "#86b59c", "#a9d0b4", "#cfe5cd"], 1500, false, 0.28);
  for (const [x, y, w, h] of [[2, 128, 9, 15], [90, 60, 8, 12], [93, 140, 9, 13], [0, 20, 5, 9]]) { g.fillStyle = "#d9b88d"; g.beginPath(); for (let i = 0; i < 26; i++) { const a = (i / 26) * 2 * PI, q = 0.65 + 0.6 * fbm(i * 0.9 + x, y); g.lineTo(x + Math.cos(a) * w * 0.5 * q, y + Math.sin(a) * h * 0.5 * q); } g.fill(); g.strokeStyle = "rgba(70,110,92,.45)"; g.lineWidth = 0.25; g.stroke(); }
  rect(-1, 146, 102, 30, "#b64a34"); brush(0, 146, 100, 29, ["#cf6a4c", "#943523", "#c25a40"], 260, false, 0.35); rect(-1, 145, 102, 1.1, "#f3e3c0");

  // the sign above the door: a painted board with a rounded head
  const board = (o, c) => { g.fillStyle = c; g.beginPath(); g.moveTo(7 - o, 41 + o); g.lineTo(7 - o, 15); g.quadraticCurveTo(7 - o, 9 - o, 14, 9 - o); g.lineTo(30, 9 - o); g.quadraticCurveTo(50, -1.5 - o, 70, 9 - o); g.lineTo(86, 9 - o); g.quadraticCurveTo(93 + o, 9 - o, 93 + o, 15); g.lineTo(93 + o, 41 + o); g.closePath(); g.fill(); };
  g.save(); g.translate(1.1, 1.6); board(1.6, "rgba(38,66,58,.35)"); g.restore(); board(1.6, "#8c2317"); board(0.5, "#f0b23c"); board(0, "#fbf0d5"); brush(8, 11, 84, 30, ["#fff8e6", "#f1dfb6"], 170, false, 0.3);

  // door case: outer frame, painted flowers on it, carved inner frame
  rect(13, 45, 76, 117, "rgba(38,66,58,.35)"); rect(11.5, 43.5, 77, 118, "#7c1f16"); brush(11.5, 43.5, 77, 118, ["#96301f", "#611309"], 420, true, 0.35);
  rect(13, 45, 74, 117, "#d8402a"); rect(19.6, 56, 60.8, 106, "#5e150d");
  const flower = (x, y, s, c = "#fbeecb") => { for (let i = 0; i < 6; i++) { const a = (i / 6) * 2 * PI; g.fillStyle = c; g.beginPath(); g.ellipse(x + Math.cos(a) * s * 0.58, y + Math.sin(a) * s * 0.58, s * 0.46, s * 0.27, a, 0, 7); g.fill(); } g.fillStyle = "#f0a51f"; g.beginPath(); g.arc(x, y, s * 0.26, 0, 7); g.fill(); };
  const sprig = (x, y, d) => { g.strokeStyle = "#f4c552"; g.lineWidth = 0.3; g.beginPath(); g.moveTo(x, y - 3); g.quadraticCurveTo(x + d * 2, y, x, y + 3); g.stroke(); for (const [a, b, t] of [[0.9 * d, -1.4, 0.7], [1.1 * d, 1.3, -0.7], [-0.9 * d, 0, 0.3]]) { g.fillStyle = "#2f7a5b"; g.beginPath(); g.ellipse(x + a, y + b, 1.15, 0.5, t, 0, 7); g.fill(); } };
  for (let y = 62; y < 160; y += 11.6) for (const x of [16.3, 83.7]) { flower(x, y, 2.1); sprig(x, y + 5.8, x < 50 ? 1 : -1); }
  for (const x of [13.9, 18.9, 81.1, 86.1]) { g.fillStyle = "#f4c552"; for (let y = 47; y < 161; y += 1.7) { g.beginPath(); g.arc(x, y, 0.33, 0, 7); g.fill(); } }
  for (let x = 24; x < 78; x += 8.7) flower(x + 0.2, 50, 2);
  // doorway: light inside, an arch cut in the wood, the two leaves folded back
  const arch = (o) => { g.beginPath(); g.moveTo(22 - o, 162); g.lineTo(22 - o, 70); const n = 7, x0 = 22 - o, w = 56 + 2 * o; for (let i = 0; i < n; i++) { const t = (i + 1) / n, m = (i + 0.5) / n, y = (u) => 70 - o - 9 * Math.sin(u * PI) ** 0.8; g.quadraticCurveTo(x0 + w * m, y(m) - 4.6, x0 + w * t, y(t)); } g.lineTo(78 + o, 162); g.closePath(); };
  arch(1); g.fillStyle = "#f4c552"; g.fill(); arch(0.45); g.fillStyle = "#7c1f16"; g.fill(); g.save(); arch(0); g.clip(); let f = g.createLinearGradient(0, 56, 0, 162); f.addColorStop(0, "#f7e2b0"); f.addColorStop(0.3, "#fff3d6"); f.addColorStop(1, "#fff6e0"); g.fillStyle = f; g.fillRect(20, 50, 60, 112); brush(20, 50, 60, 112, ["#fffaf0", "#fbe7bd"], 260, true, 0.25);
  for (const d of [1, -1]) { const X = (x) => (d > 0 ? x : 100 - x), q = [[21, 50], [25.4, 55], [25.4, 158.4], [21, 162]]; poly(q.map(([x, y]) => [X(x), y]), d > 0 ? "#1f6a58" : "#2a7d67"); for (const [a, b] of [[72, 94], [98, 124], [128, 152]]) { poly([[22.3, a], [24.7, a + 0.8], [24.7, b - 0.8], [22.3, b]].map(([x, y]) => [X(x), y]), "#164c40"); poly([[22.8, a + 1.5], [24.3, a + 2], [24.3, b - 2], [22.8, b - 1.5]].map(([x, y]) => [X(x), y]), "#3a9178"); } g.fillStyle = "#f4c552"; for (const y of [96, 126]) for (const x of [22.9, 24.3]) { g.beginPath(); g.arc(X(x), y, 0.55, 0, 7); g.fill(); } }
  // the case throws its shade into the opening
  f = g.createLinearGradient(22, 0, 31, 0); f.addColorStop(0, "rgba(60,20,8,.5)"); f.addColorStop(1, "rgba(60,20,8,0)"); g.fillStyle = f; g.fillRect(20, 50, 16, 112); g.restore();

  // threshold, two steps, the floor
  rect(8, 160, 84, 6.4, "#e9cf9b"); brush(8, 160, 84, 6.4, ["#fbe9bf", "#cba769"], 90, false, 0.4); rect(8, 165.6, 84, 2, "#9a6a3c"); rect(3, 167.6, 94, 5.6, "#dcbc86"); brush(3, 167.6, 94, 5.6, ["#f0d9a6", "#bd935a"], 90, false, 0.4); rect(3, 172.6, 94, 1.9, "#8a5b33");
  rect(-1, 174.5, 102, 27, "#c9764f"); brush(0, 174.5, 100, 26, ["#dd9068", "#b05c3a", "#d08259"], 420, false, 0.35); f = g.createLinearGradient(0, 174, 0, 181); f.addColorStop(0, "rgba(80,26,12,.5)"); f.addColorStop(1, "rgba(80,26,12,0)"); g.fillStyle = f; g.fillRect(0, 174.5, 100, 8);
  // rangoli, lying on the floor
  g.save(); g.translate(50, 188); g.scale(1, 0.4); const petals = (n, r, l, w, c, o = 0) => { for (let i = 0; i < n; i++) { const a = ((i + o) / n) * 2 * PI; g.save(); g.rotate(a); g.fillStyle = c; g.beginPath(); g.moveTo(r, 0); g.quadraticCurveTo(r + l * 0.45, w, r + l, 0); g.quadraticCurveTo(r + l * 0.45, -w, r, 0); g.fill(); g.restore(); } };
  petals(16, 15, 9, 4.6, "#fbf0d5"); petals(16, 15.5, 7, 3, "#d61f4f"); petals(16, 17, 5, 2.6, "#f6b21f", 0.5); g.strokeStyle = "#fbf0d5"; g.lineWidth = 0.9; g.beginPath(); g.arc(0, 0, 14.6, 0, 7); g.stroke(); petals(12, 5.5, 8.5, 3.6, "#2b8a6c"); petals(12, 6, 7, 2, "#fbf0d5", 0.5); g.fillStyle = "#f6b21f"; g.beginPath(); g.arc(0, 0, 5.6, 0, 7); g.fill(); g.fillStyle = "#d61f4f"; g.beginPath(); g.arc(0, 0, 3.1, 0, 7); g.fill(); for (let i = 0; i < 32; i++) { const a = (i / 32) * 2 * PI; g.fillStyle = "#fbf0d5"; g.beginPath(); g.arc(Math.cos(a) * 26.4, Math.sin(a) * 26.4, 0.9, 0, 7); g.fill(); } g.restore();
  // kumkum steps going in
  const foot = (x, y, s, d, a) => { g.save(); g.translate(x, y); g.rotate(a); g.scale(d * s, s * 0.62); g.fillStyle = "#b3122c"; g.beginPath(); g.moveTo(-0.2, 3.4); g.bezierCurveTo(-1.7, 3.3, -1.3, 1, -1.1, 0.2); g.bezierCurveTo(-0.9, -0.6, -1.7, -1.2, -1.6, -2.1); g.bezierCurveTo(-1.4, -3.3, 1.5, -3.3, 1.7, -2); g.bezierCurveTo(1.8, -0.8, 1, 0.3, 1.05, 1.3); g.bezierCurveTo(1.1, 2.6, 0.9, 3.5, -0.2, 3.4); g.fill(); [[-1.35, -3.9, 0.66], [-0.45, -4.35, 0.5], [0.35, -4.3, 0.44], [1.05, -4, 0.4], [1.65, -3.4, 0.36]].forEach(([u, v, r]) => { g.beginPath(); g.arc(u, v, r, 0, 7); g.fill(); }); g.restore(); };
  foot(44.6, 180.4, 1.05, 1, -0.06); foot(55.6, 177.9, 1.03, -1, 0.06); foot(45.2, 171, 0.86, 1, -0.05); foot(54.6, 170.2, 0.85, -1, 0.05); foot(45.8, 163.9, 0.78, 1, -0.04); foot(54, 163.1, 0.77, -1, 0.04);

  // toran: mango leaves and marigold on a red thread, its shade on the wood first
  const P = (t) => [9 + 82 * t, 44.2 + 3.4 * Math.sin((t * 3 % 1) * PI)];
  const leaf = (x, y, l, a, c, sh) => { g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = sh ?? c; g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(-2.3, l * 0.3, -1.9, l * 0.72, 0, l); g.bezierCurveTo(1.9, l * 0.72, 2.3, l * 0.3, 0, 0); g.fill(); if (!sh) { g.fillStyle = "rgba(190,220,120,.38)"; g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(-2.3, l * 0.3, -1.9, l * 0.72, 0, l); g.closePath(); g.fill(); g.strokeStyle = "#d8e59a"; g.lineWidth = 0.22; g.beginPath(); g.moveTo(0, 0.4); g.lineTo(0, l * 0.94); g.stroke(); } g.restore(); };
  const genda = (x, y, r, c, sh) => { if (sh) { g.fillStyle = sh; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); return; } for (const [q, n, k] of [[1, 15, 0], [0.76, 12, 1], [0.5, 9, 2], [0.24, 6, 3]]) for (let i = 0; i < n; i++) { const a = ((i + k * 0.4) / n) * 2 * PI; g.fillStyle = c[(i + k) % 2 ? k % c.length : (k + 1) % c.length]; g.beginPath(); g.ellipse(x + Math.cos(a) * r * q * 0.78, y + Math.sin(a) * r * q * 0.78, r * 0.3, r * 0.22, a, 0, 7); g.fill(); } g.fillStyle = "rgba(255,240,170,.35)"; g.beginPath(); g.arc(x - r * 0.3, y - r * 0.35, r * 0.32, 0, 7); g.fill(); };
  const O = ["#e0620f", "#f58a1a", "#ffab2e", "#c94c08"], Yl = ["#eea514", "#fcc92e", "#ffe066", "#d98a08"];
  for (const sh of ["rgba(50,8,2,.34)", null]) { g.save(); if (sh) g.translate(1.5, 2.2); K.seed(31);
    for (let i = 0; i < 22; i++) { const t = (i + 0.5) / 22, [x, y] = P(t); leaf(x, y + 0.6, 10.5 + 1.5 * Math.sin(i * 2.3), rr(-0.12, 0.12), ["#2f7d46", "#256b3c", "#3c8f4c"][i % 3], sh); }
    if (!sh) { g.strokeStyle = "#a5121f"; g.lineWidth = 0.5; g.beginPath(); for (let i = 0; i <= 90; i++) g.lineTo(...P(i / 90)); g.stroke(); }
    for (let i = 0; i <= 30; i++) { const [x, y] = P(i / 30); genda(x, y, 1.75, i % 2 ? O : Yl, sh); }
    for (const t of [0, 1 / 3, 2 / 3, 1]) { const [x, y] = P(t); const n = t % 1 ? 4 : 7; for (let i = 1; i <= n; i++) genda(x, y + i * 3, i === n ? 2.3 : 1.7, i % 2 ? Yl : O, sh); }
    g.restore(); }
  // paper tooth and brush drag over everything
  K.grain(g, 0.07, (x, y) => 0.95 + 0.1 * K.fbm(x * 0.016, y * 0.05) + 0.03 * K.noise(x * 0.35, y * 0.35));
}
const { W, out } = argv(1080); await paint("go-shubh-labh", draw, { W, out, quality: 76 });
