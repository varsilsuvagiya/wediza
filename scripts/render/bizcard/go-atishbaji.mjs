// Art of the grand opening card "Atishbaji": gold line fireworks over a low skyline on ink violet.
//   node scripts/render/bizcard/go-atishbaji.mjs [width=1080] [0] [out]
import { argv, paint } from "./go-shutter.kit.mjs";

function draw(g, K) {
  const { R, rr } = K, PI = Math.PI;
  let f = g.createLinearGradient(0, 0, 0, 200); for (const [o, c] of [[0, "#120a24"], [0.45, "#1c0f36"], [0.78, "#341a50"], [0.9, "#54284f"], [1, "#2a1434"]]) f.addColorStop(o, c); g.fillStyle = f; g.fillRect(0, 0, 100, 200);
  K.glow(g, 68, 34, 70, "150,84,190", 0.34); K.glow(g, 60, 178, 60, "240,140,90", 0.2);
  // smoke the shells leave behind
  for (let i = 0; i < 90; i++) { const a = R() * 6.28, r = 12 + R() * 34; K.glow(g, 67 + Math.cos(a) * r, 36 + Math.sin(a) * r, rr(5, 15), "168,120,196", 0.045); }
  for (let i = 0; i < 70; i++) { g.fillStyle = `rgba(255,236,214,${rr(0.15, 0.6)})`; g.beginPath(); g.arc(rr(0, 100), rr(0, 150), rr(0.07, 0.17), 0, 7); g.fill(); }
  g.lineCap = "round";
  const G = [[255, 241, 200], [247, 208, 122], [222, 164, 74], [176, 112, 58]];
  const col = (t, a) => { const i = Math.min(2, Math.floor(t * 3)), u = t * 3 - i, p = G[i], q = G[i + 1]; return `rgba(${p.map((v, k) => Math.round(v + (q[k] - v) * u)).join(",")},${a})`; };
  /** One shell: rays spread over a ball, slow down, and bend under gravity. */
  const shell = (x, y, r, n, { drop = 0.16, w = 0.2, from = 0.1, tip = "dot", fade = 0.35, tint } = {}) => {
    for (let i = 0; i < n; i++) {
      const z = 1 - (2 * (i + 0.5)) / n, h = Math.sqrt(1 - z * z), a = i * 2.39996 + rr(-0.05, 0.05), dx = Math.cos(a) * h, dy = Math.sin(a) * h, len = r * rr(0.9, 1.06), dim = 0.45 + 0.55 * h, M = 26;
      const at = (t) => { const q = (1 - Math.exp(-2.3 * t)) / 0.9; return [x + dx * len * q, y + dy * len * q + drop * r * t * t]; };
      for (let k = 0; k < M; k++) { const t0 = from + ((1 - from) * k) / M, t1 = from + ((1 - from) * (k + 0.9)) / M; if (tip === "willow" && t0 > 0.5 && R() < (t0 - 0.5) * 1.3) continue; const [x0, y0] = at(t0), [x1, y1] = at(t1); g.strokeStyle = tint ? `rgba(${tint},${dim * (1 - fade * t0)})` : col(1 - t0 * 0.9, dim * (0.35 + 0.65 * t0)); g.lineWidth = w * (0.5 + 0.9 * t0) * (tip === "willow" ? 1.3 - t0 : 1); g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); }
      const [ex, ey] = at(1.03);
      if (tip === "dot") { g.fillStyle = `rgba(255,244,214,${dim})`; g.beginPath(); g.arc(ex, ey, w * 1.5, 0, 7); g.fill(); K.glow(g, ex, ey, w * 9, "255,196,110", 0.5 * dim); }
      if (tip === "star") for (let k = 0; k < 6; k++) { const b = (k / 6) * 2 * PI + i, l = r * 0.055 * rr(0.7, 1.3); g.strokeStyle = `rgba(255,232,178,${dim})`; g.lineWidth = w * 0.7; g.beginPath(); g.moveTo(ex + Math.cos(b) * l * 0.3, ey + Math.sin(b) * l * 0.3); g.lineTo(ex + Math.cos(b) * l, ey + Math.sin(b) * l); g.stroke(); }
    }
    K.glow(g, x, y, r * 0.5, "255,214,150", 0.5); K.glow(g, x, y, r * 0.12, "255,250,230", 0.9);
  };
  const trail = (x0, y0, x1, y1, bend) => { for (let k = 0; k < 60; k++) { const t = k / 60, q = (u) => [x0 + (x1 - x0) * u + bend * Math.sin(u * PI), y0 + (y1 - y0) * u], [a, b] = q(t), [c, d] = q(t + 0.011); g.strokeStyle = `rgba(245,196,112,${0.06 + 0.5 * t * t})`; g.lineWidth = 0.1 + 0.14 * t; g.beginPath(); g.moveTo(a, b); g.lineTo(c, d); g.stroke(); } };
  trail(83, 176, 67, 36, 5); trail(95, 176, 95, 14, 1.2);
  shell(17, 22, 16, 74, { drop: 0.3, tip: "willow", w: 0.17 });
  shell(20, 60, 11, 54, { drop: 0.1, w: 0.15, tint: "243,150,140" });
  shell(67, 34, 36, 180, { drop: 0.14, w: 0.24 });
  shell(67, 34, 17, 46, { drop: 0.1, w: 0.16, tip: "star", from: 0.35, tint: "246,170,150" });
  shell(95, 12, 10, 34, { drop: 0.1, w: 0.13, tip: "star" });
  // falling sparks
  for (let i = 0; i < 150; i++) { const a = R() * 6.28, r = rr(30, 44), x = 67 + Math.cos(a) * r, y = 38 + Math.sin(a) * r * 1.05, l = rr(0.3, 1.5); g.strokeStyle = `rgba(250,208,130,${rr(0.15, 0.65)})`; g.lineWidth = rr(0.08, 0.18); g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * 0.1, y + l); g.stroke(); }

  // the city: back rows as haze, front row drawn in gold line with lit windows
  const row = (y, hmin, hmax, fill, line, win) => { let x = -2; while (x < 102) { const w = rr(5, 11), h = rr(hmin, hmax), t = y - h; g.fillStyle = fill; g.fillRect(x, t, w, 210 - t); if (line) { g.strokeStyle = line; g.lineWidth = 0.16; g.strokeRect(x, t, w, 60); const k = R(); g.beginPath(); if (k < 0.3) { g.moveTo(x + w * 0.5, t); g.lineTo(x + w * 0.5, t - rr(2, 5)); } else if (k < 0.55) { g.rect(x + w * 0.25, t - 1.8, w * 0.42, 1.8); } else if (k < 0.75) { g.arc(x + w / 2, t, w * 0.22, PI, 0); } g.stroke(); }
    if (win) for (let a = x + 1; a < x + w - 1; a += 1.5) for (let b = t + 1.6; b < 203; b += 2.1) if (R() < 0.42) { g.fillStyle = R() < 0.8 ? `rgba(255,205,124,${rr(0.35, 0.95)})` : "rgba(246,160,150,.7)"; g.fillRect(a, b, 0.7, 1); } x += w + (R() < 0.3 ? rr(0.3, 1.4) : 0); } };
  row(184, 4, 15, "rgba(74,38,84,.75)"); row(188, 2, 13, "#2c1642", "rgba(232,176,98,.34)"); row(193, 1, 9, "#170b28", "rgba(246,200,120,.85)", true);
  K.bloom(g, 9, 0.42, 0.6); K.grain(g, 0.05);
}
const { W, out } = argv(1080); await paint("go-atishbaji", draw, { W, out, quality: 84 });
