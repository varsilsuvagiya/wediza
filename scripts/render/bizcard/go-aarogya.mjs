// Art of the grand opening card "Aarogya": a hospital porch at dawn, a tulsi planter before it; the horizon is a resting pulse.
//   node scripts/render/bizcard/go-aarogya.mjs [width=1080] [out]
import { paint } from "./go-mithai.kit.mjs";

function draw(g, K) {
  const { sin, cos, max, min } = Math; let sd = 21; const R = () => (sd = (sd * 16807) % 2147483647) / 2147483647, rr = (a, b) => a + (b - a) * R();
  const lin = (x0, y0, x1, y1, st) => { const q = g.createLinearGradient(x0, y0, x1, y1); st.forEach(([t, c]) => q.addColorStop(t, c)); return q; }, rad = (x, y, r, st) => { const q = g.createRadialGradient(x, y, 0, x, y, r); st.forEach(([t, c]) => q.addColorStop(t, c)); return q; };
  const poly = (p, c) => { g.beginPath(); p.forEach((a) => g.lineTo(...a)); g.closePath(); g.fillStyle = c; g.fill(); }, rect = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); }; const soft = (b, f) => { g.save(); g.filter = `blur(${b * K}px)`; f(); g.restore(); };
  const HY = 121;
  // Dawn sky, the sun just up on the left
  rect(0, 0, 100, 200, lin(0, 0, 0, HY, [[0, "#b9d8ea"], [0.34, "#d5e6ec"], [0.62, "#f7ead9"], [0.84, "#ffd9b6"], [1, "#ffc39a"]]));
  g.fillStyle = rad(33, 104, 62, [[0, "rgba(255,246,222,.95)"], [0.3, "rgba(255,228,188,.55)"], [1, "rgba(255,214,170,0)"]]); g.fillRect(-40, 50, 140, 80);
  soft(1.1, () => { for (let i = 0; i < 26; i++) { const y = rr(84, 112), x = rr(-10, 90); g.globalAlpha = rr(0.15, 0.4); g.fillStyle = R() > 0.5 ? "#fff4e2" : "#f6bfa4"; g.beginPath(); g.ellipse(x, y, rr(8, 24), rr(0.3, 1), 0, 0, 7); g.fill(); } });
  g.fillStyle = lin(0, 97, 0, 108, [[0, "#fffef4"], [1, "#ffe6bd"]]); g.beginPath(); g.arc(33, 102.5, 4.6, 0, 7); g.fill();
  // Far land in blue haze, then the lawn
  const land = (y0, a, f, p, c) => { g.beginPath(); g.moveTo(0, 200); for (let x = 0; x <= 100; x++) g.lineTo(x, y0 - a * (0.5 + 0.5 * sin(x * f + p)) * (x < 42 ? 0.15 + 0.85 * max(0, (x - 30) / 12) * (x > 30) : 1)); g.lineTo(100, 200); g.fillStyle = c; g.fill(); };
  land(HY, 5, 0.11, 1, "#b3c9cf"); land(HY + 0.4, 3, 0.19, 0, "#93b3ba");
  rect(0, HY, 100, 79, lin(0, HY, 0, 165, [[0, "#a9c4ab"], [0.3, "#86ae8d"], [1, "#55876a"]]));
  soft(0.5, () => { for (let i = 0; i < 160; i++) { const y = HY + 1 + 44 * R() ** 1.5; g.globalAlpha = 0.16; g.fillStyle = R() > 0.5 ? "#d9ead0" : "#3f7558"; g.beginPath(); g.ellipse(rr(0, 100), y, rr(3, 12), rr(0.1, 0.5), 0, 0, 7); g.fill(); } });
  soft(2.4, () => { g.globalAlpha = 0.55; g.fillStyle = "#ffe6c6"; g.beginPath(); g.ellipse(26, 130, 11, 9, 0, 0, 7); g.fill(); });

  // Hospital: three quiet floors behind, a broad porch in front
  const wall = lin(44, 0, 100, 0, [[0, "#f7ede0"], [0.5, "#e7e6e4"], [1, "#c9d6de"]]);
  rect(61, 88, 45, 64, wall); rect(61, 88, 1.2, 64, "#fffaf0"); rect(59.6, 86.6, 46, 1.9, "#fbf3e6"); rect(59.6, 88.5, 46, 0.5, "rgba(50,80,100,.28)");
  for (let r = 0; r < 2; r++) for (let c = 0; c < 4; c++) { const x = 65.5 + c * 9.6, y = 91.5 + r * 7.6, lit = (r * 4 + c * 3) % 5 === 1; rect(x, y, 7, 5, lit ? lin(0, y, 0, y + 5, [[0, "#ffe7b4"], [1, "#ffcf8c"]]) : lin(x, y, x + 7, y + 5, [[0, "#9dc0d2"], [0.5, "#c7dbe2"], [0.52, "#86aec3"], [1, "#6d99b2"]])); rect(x + 3.35, y, 0.3, 5, "#f7f0e6"); rect(x - 0.3, y + 5, 7.6, 0.5, "#fffaf0"); rect(x, y, 7, 0.45, "rgba(30,60,80,.3)"); }
  // inside of the porch: glass doors with warm light
  rect(46, 110, 60, 43, lin(0, 110, 0, 153, [[0, "#b9aea3"], [0.3, "#d8cbb8"], [1, "#c8bba9"]])); rect(55.5, 117, 46, 36, lin(0, 117, 0, 153, [[0, "#ffe9bd"], [0.6, "#ffd79c"], [1, "#f3bf85"]]));
  soft(0.45, () => { rect(60, 139, 13, 7, "#c98f63"); rect(60, 138, 13, 1.3, "#fff2d6"); for (const x of [80, 86, 92]) { rect(x, 142, 4.6, 5, "#5f97a5"); rect(x, 138.5, 4.6, 4, "#7fb2bd"); } g.fillStyle = "#5d8b5c"; for (let i = 0; i < 9; i++) { g.beginPath(); g.ellipse(76.3 + 2.6 * cos(i * 2.4) * (i / 9), 136 + 3.4 * sin(i * 2.4) * (i / 9), 1.4, 2.4, i, 0, 7); g.fill(); } rect(75, 140, 2.8, 6.5, "#f6efe2"); });
  for (const x of [55.5, 66.7, 78, 89.4, 100]) rect(x, 117, 0.7, 36, "#54707c"); rect(55.5, 117, 46, 0.7, "#54707c"); rect(55.5, 124, 46, 0.35, "#54707c"); for (const x of [76.6, 79.6]) rect(x, 133, 0.45, 7, "#eef3f2"); g.globalAlpha = 0.25; poly([[57, 153], [66, 117.7], [70, 117.7], [61, 153]], "#fff"); poly([[80, 153], [89, 117.7], [91, 117.7], [82, 153]], "#fff"); g.globalAlpha = 1;
  // slab, its soft shadow, columns
  poly([[40, 105], [106, 101.5], [106, 110.5], [40, 111]], lin(40, 0, 100, 0, [[0, "#fff6e6"], [0.4, "#f2ede4"], [1, "#d3dde2"]])); poly([[40, 111], [106, 110.5], [106, 112.6], [46, 112.6]], "#a79d96"); rect(40, 110.2, 66, 0.8, "#3b8291"); poly([[40, 105], [106, 101.5], [106, 102.2], [40, 105.6]], "#fffdf6");
  const col = (x, w, b) => { rect(x, 111, w, b - 111, lin(x, 0, x + w, 0, [[0, "#fff8ea"], [0.3, "#fbf0df"], [0.75, "#cfc9c3"], [1, "#b3b6ba"]])); rect(x, 111, w, 2.4, "rgba(70,60,60,.25)"); rect(x - 0.5, b - 1.4, w + 1, 1.4, "#e8ddd0"); }; col(45.6, 3.1, 156); col(70.4, 3.1, 156); col(95.4, 3.1, 156);
  // steps and ramp
  for (let i = 0; i < 4; i++) { const y = 153 + i * 3.1, x = 42.6 - i * 2.6; rect(x, y, 70, 1.25, lin(x, 0, 100, 0, [[0, "#fff6e8"], [1, "#dfe3e3"]])); rect(x, y + 1.25, 70, 1.85, lin(x, 0, 100, 0, [[0, "#d7c6b4"], [1, "#a9b6bd"]])); }
  g.strokeStyle = "#47707d"; g.lineWidth = 0.5; g.beginPath(); g.moveTo(66, 162); g.lineTo(66, 149.5); g.lineTo(74, 142.5); g.moveTo(62, 166); g.lineTo(62, 153); g.lineTo(66, 149.5); g.stroke();
  // Terrace: pale stone for the small print
  rect(0, 165.4, 100, 35, lin(0, 165.4, 0, 200, [[0, "#f6e9d8"], [0.5, "#f8efe2"], [1, "#f1e6d8"]])); rect(0, 165.4, 100, 0.5, "#fffaf0"); g.strokeStyle = "rgba(150,120,95,.18)"; g.lineWidth = 0.16; for (const y of [171.5, 180.5, 193]) { g.beginPath(); g.moveTo(0, y); g.lineTo(100, y); g.stroke(); } for (let i = -6; i < 14; i++) { g.beginPath(); g.moveTo(50 + (i - 4) * 9, 165.6); g.lineTo(50 + (i - 4) * 19, 200); g.stroke(); }
  soft(1.3, () => { g.globalAlpha = 0.4; poly([[12, 167.5], [33, 167.5], [60, 172.5], [34, 173.5]], "#7c6f78"); });

  // The pulse: level, one beat, level again along the whole horizon until it meets the porch
  const beat = [[-2, HY], [33.5, HY], [35.2, HY - 1.6], [36.9, HY], [38.4, HY + 1.5], [40.3, HY - 11.5], [42.3, HY + 5.2], [43.8, HY], [45.6, HY]]; const run = () => { g.beginPath(); beat.forEach((p) => g.lineTo(...p)); }; g.lineJoin = "round"; g.lineCap = "round";
  soft(0.7, () => { g.strokeStyle = "rgba(255,255,255,.9)"; g.lineWidth = 1.7; run(); g.stroke(); });
  g.strokeStyle = "#1f6f86"; g.lineWidth = 0.75; run(); g.stroke();
  // Tulsi planter: a stepped pedestal with a niche and a deep lip
  const P = (x0, x1, y0, y1, hi = "#ffe9cf", lo = "#a98d84") => { rect(x0, y0, x1 - x0, y1 - y0, lin(x0, 0, x1, 0, [[0, hi], [0.35, "#f1cfae"], [0.62, "#cfa68d"], [1, lo]])); rect(x0, y0, x1 - x0, 0.45, "#fff7e6"); rect(x0, y1 - 0.5, x1 - x0, 0.5, "rgba(95,60,60,.35)"); };
  P(6, 38, 163.5, 168.6); P(8.6, 35.4, 159.6, 163.5); P(12, 32, 142.6, 159.6); P(10.2, 33.8, 140, 142.6); P(8.6, 35.4, 135.6, 140); P(10.4, 33.6, 133.8, 135.6);
  g.fillStyle = "#8c5a4a"; g.beginPath(); g.moveTo(17.6, 157.4); g.lineTo(17.6, 150.4); g.bezierCurveTo(17.6, 147.2, 20.4, 147.2, 22, 145.2); g.bezierCurveTo(23.6, 147.2, 26.4, 147.2, 26.4, 150.4); g.lineTo(26.4, 157.4); g.fill(); g.fillStyle = rad(22, 156, 6.5, [[0, "rgba(255,214,130,1)"], [0.4, "rgba(240,160,90,.7)"], [1, "rgba(140,90,74,0)"]]); g.fillRect(17.6, 149, 8.8, 8.4);
  g.fillStyle = "#6b3b30"; g.beginPath(); g.ellipse(22, 156.5, 2.1, 0.95, 0, 0, 7); g.fill(); g.fillStyle = "#fff6cf"; g.beginPath(); g.moveTo(22, 152.4); g.quadraticCurveTo(23.1, 154.8, 22, 155.9); g.quadraticCurveTo(20.9, 154.8, 22, 152.4); g.fill(); g.strokeStyle = "#fff3dd"; g.lineWidth = 0.45; g.beginPath(); g.moveTo(17.6, 157.4); g.lineTo(17.6, 150.4); g.bezierCurveTo(17.6, 147.2, 20.4, 147.2, 22, 145.2); g.bezierCurveTo(23.6, 147.2, 26.4, 147.2, 26.4, 150.4); g.lineTo(26.4, 157.4); g.stroke();
  g.fillStyle = "#3e8591"; for (let i = 0; i < 9; i++) { const x = 10.9 + i * 2.78; g.beginPath(); g.moveTo(x - 0.9, 137.9); g.lineTo(x, 136.7); g.lineTo(x + 0.9, 137.9); g.lineTo(x, 139.1); g.fill(); }
  g.fillStyle = "#5b4036"; g.beginPath(); g.ellipse(22, 134.2, 10.6, 1.2, 0, 0, 7); g.fill();
  // The plant: stems first, then leaves from the back to the front, lit from the left by the sun behind it
  const tips = []; const stem = (x, y, a, L, w, d) => { const x1 = x + cos(a) * L, y1 = y + sin(a) * L; g.strokeStyle = d > 1 ? "#6a4a4a" : "#6d7a46"; g.lineWidth = w; g.lineCap = "round"; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + cos(a) * L * 0.5 + rr(-0.6, 0.6), y + sin(a) * L * 0.5, x1, y1); g.stroke(); for (let i = 1; i <= 4; i++) tips.push([x + (x1 - x) * i / 4, y + (y1 - y) * i / 4, a]); if (d > 0) for (let i = 0; i < 3; i++) stem(x + (x1 - x) * (0.45 + i * 0.25), y + (y1 - y) * (0.45 + i * 0.25), a + (i % 2 ? 1 : -1) * rr(0.35, 0.75), L * rr(0.5, 0.68), w * 0.6, d - 1); else tips.push([x1, y1, a, 1]); };
  for (const [x, a] of [[20.5, -1.95], [21.5, -1.68], [22.5, -1.42], [23.5, -1.15], [22, -1.56]]) stem(x, 134, a, rr(9.5, 12), 0.75, 2);
  const leaf = (x, y, a, L, c, v) => { g.save(); g.translate(x, y); g.rotate(a); const W = L * 0.34; g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(L * 0.2, -W * 1.2, L * 0.72, -W, L, 0); g.bezierCurveTo(L * 0.72, W, L * 0.2, W * 1.2, 0, 0); g.fillStyle = c; g.fill(); g.strokeStyle = v; g.lineWidth = 0.1; g.beginPath(); g.moveTo(0, 0); g.lineTo(L * 0.9, 0); for (const t of [0.3, 0.5, 0.68]) for (const k of [-1, 1]) { g.moveTo(L * t, 0); g.lineTo(L * (t + 0.14), k * W * 0.55); } g.stroke(); g.restore(); };
  const mixc = (a, b, t) => `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * t)).join()})`; const all = []; for (const [x, y, a] of tips) for (let i = 0; i < 5; i++) all.push([x + rr(-0.7, 0.7), y + rr(-0.7, 0.7), a + rr(-1.5, 1.5), rr(1.9, 3.2), R()]);
  all.sort((p, q) => p[4] - q[4]); for (const [x, y, a, L, z] of all) { const lit = min(1, max(0, 0.5 + (22 - x) * 0.035 + (126 - y) * 0.018)) * (0.35 + 0.65 * z); leaf(x, y, a, L, mixc([38, 82, 62], [158, 188, 96], lit), mixc([30, 66, 52], [222, 230, 160], lit)); }
  for (const t of tips.filter((q) => q[3] && q[1] < 117)) { const [x, y, a] = t; for (let i = 0; i < 9; i++) { const d = i * 0.48; g.fillStyle = i % 2 ? "#a5729a" : "#d2a3bd"; for (const k of [-1, 1]) { g.beginPath(); g.ellipse(x + cos(a) * d - sin(a) * k * 0.3 * (1 - i / 12), y + sin(a) * d + cos(a) * k * 0.3 * (1 - i / 12), 0.28, 0.2, a, 0, 7); g.fill(); } } }

  // paper grain
  for (let i = 0; i < 70000; i++) { g.fillStyle = R() > 0.5 ? "rgba(255,255,255,.07)" : "rgba(70,60,80,.045)"; g.fillRect(R() * 100, R() * 200, rr(0.08, 0.3), 0.12); }
}
await paint("go-aarogya", draw, { quality: 84 });
