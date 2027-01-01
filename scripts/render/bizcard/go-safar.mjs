// Art of the grand opening card "Safar": a filling station at dusk, lit under its canopy, and the road running on to the horizon.
//   node scripts/render/bizcard/go-safar.mjs [width=1080] [out]
// One-point perspective: X(x, s), Y(y, s) put a point of the front plane (s = 1) further away (s < 1).
import { paint } from "./go-mithai.kit.mjs";

async function draw(g, K, cv) {
  const { sin } = Math; let sd = 5; const R = () => (sd = (sd * 16807) % 2147483647) / 2147483647, rr = (a, b) => a + (b - a) * R();
  const VX = 45, HY = 108, X = (x, s) => VX + (x - VX) * s, Y = (y, s) => HY + (y - HY) * s;
  const lin = (x0, y0, x1, y1, st) => { const q = g.createLinearGradient(x0, y0, x1, y1); st.forEach(([t, c]) => q.addColorStop(t, c)); return q; }, rad = (x, y, r, st) => { const q = g.createRadialGradient(x, y, 0, x, y, r); st.forEach(([t, c]) => q.addColorStop(t, c)); return q; };
  const poly = (p, c) => { g.beginPath(); p.forEach((a) => g.lineTo(...a)); g.closePath(); g.fillStyle = c; g.fill(); }, rect = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
  const glow = (x, y, r, c, a, sy = 1) => { g.save(); g.translate(x, y); g.scale(1, sy); g.globalCompositeOperation = "screen"; g.fillStyle = rad(0, 0, r, [[0, `rgba(${c},${a})`], [0.35, `rgba(${c},${a * 0.38})`], [1, `rgba(${c},0)`]]); g.fillRect(-r, -r, 2 * r, 2 * r); g.restore(); };

  // Sky
  rect(0, 0, 100, 200, lin(0, 0, 0, HY, [[0, "#072c3b"], [0.3, "#0f4b5a"], [0.55, "#3b7b7b"], [0.72, "#b98d67"], [0.86, "#f09150"], [1, "#ffc983"]]));
  for (let i = 0; i < 70; i++) { const y = rr(0, 1) ** 0.6 * 46 + 52, x = rr(-20, 100), w = rr(14, 60), h = rr(0.25, 1.1); g.globalAlpha = rr(0.05, 0.22); g.fillStyle = lin(x, 0, x + w, 0, [[0, "rgba(255,170,105,0)"], [0.5, y > 74 ? "#ffd9a0" : "#e88a5a"], [1, "rgba(255,170,105,0)"]]); g.beginPath(); g.ellipse(x + w / 2, y, w / 2, h, 0, 0, 7); g.fill(); } g.globalAlpha = 1;
  for (let i = 0; i < 60; i++) { g.fillStyle = `rgba(235,245,255,${rr(0.15, 0.7)})`; g.beginPath(); g.arc(R() * 100, rr(0, 1) ** 1.6 * 46, rr(0.06, 0.16), 0, 7); g.fill(); }
  glow(VX, HY - 1, 60, "255,150,70", 0.75, 0.6); g.fillStyle = lin(0, 100, 0, 108, [[0, "#fff1c4"], [1, "#ffb35c"]]); g.beginPath(); g.arc(VX, HY - 1.2, 4.6, 0, 7); g.fill(); glow(VX, HY - 1.5, 17, "255,225,160", 0.8);
  // Far hills
  const hill = (b, a, f, c) => { g.beginPath(); g.moveTo(0, HY + 1); for (let x = 0; x <= 100; x++) g.lineTo(x, b - a * (0.5 + 0.5 * sin(x * f + b)) - a * 0.4 * sin(x * f * 2.7 + 2)); g.lineTo(100, HY + 1); g.fillStyle = c; g.fill(); }; hill(106.5, 3.6, 0.085, "#a8664f"); hill(107.4, 2.2, 0.13, "#6f4a4a"); hill(108, 0.9, 0.3, "#33363d");

  // Ground and road
  rect(0, HY, 100, 92, lin(0, HY, 0, 200, [[0, "#54463f"], [0.12, "#2f3438"], [0.4, "#1b262c"], [1, "#0c151b"]]));
  const road = (a, b, c) => poly([[X(a, 0.001), HY], [X(b, 0.001), HY], [X(b, 5), Y(131, 5)], [X(a, 5), Y(131, 5)]], c);
  road(14, 76, lin(0, HY, 0, 160, [[0, "#c9825a"], [0.1, "#5b4c49"], [0.35, "#2b3238"], [1, "#131c22"]])); road(14, 15.2, "rgba(255,226,180,.85)"); road(74.8, 76, "rgba(255,226,180,.85)");
  for (let s = 0.03; s < 4; s *= 1.42) { const t = s * 1.19; poly([[X(44.3, s), Y(131, s)], [X(45.7, s), Y(131, s)], [X(45.7, t), Y(131, t)], [X(44.3, t), Y(131, t)]], "#ffe6b4"); }
  // kilometres of roadside poles and trees
  for (let s = 0.07; s < 0.5; s *= 1.3) for (const x of [-2, 96]) { const q = X(x, s), y = Y(131, s); rect(q - 0.12 * s * 3, Y(64, s), 0.24 * s * 3, y - Y(64, s), "#2a2a30"); rect(q - 2.2 * s * 1.6, Y(68, s), 4.4 * s * 1.6, 0.2 * s * 2, "#2a2a30"); }
  for (let i = 0; i < 60; i++) { const s = rr(0.05, 0.3), x = R() > 0.5 ? rr(-90, -8) : rr(104, 220), q = X(x, s), y = Y(131, s), r = rr(8, 15) * s; g.fillStyle = `rgba(${24 + 30 * (0.3 - s) * 3},${34 + 12 * (0.3 - s) * 3},40,1)`; for (let k = 0; k < 7; k++) { g.beginPath(); g.ellipse(q + rr(-r, r) * 0.8, y - r * rr(0.5, 1.7), r * rr(0.35, 0.6), r * rr(0.3, 0.5), 0, 0, 7); g.fill(); } rect(q - 0.1, y - r, 0.2, r, "#1c2026"); }
  // light of passing cars, long exposure
  g.globalCompositeOperation = "screen"; for (let i = 0; i < 9; i++) for (const [x, c] of [[30 + i * 0.9, "255,70,40"], [56 + i * 0.9, "255,225,170"]]) { g.strokeStyle = lin(0, HY, 0, 131, [[0, `rgba(${c},.9)`], [1, `rgba(${c},0)`]]); g.lineWidth = 0.16; g.beginPath(); g.moveTo(X(x, 0.01), HY + 0.1); g.lineTo(X(x, 0.95), Y(125 + (i % 3) * 2, 0.95)); g.stroke(); } g.globalCompositeOperation = "source-over";

  // Canopy: front edge at s = 1, back edge at s = .52
  const F = { l: 3, r: 97, t: 30.5, b: 57 }, back = 0.52, cream = "#fdf3df";
  const floor = [[X(F.l, 1.25), Y(131, 1.25)], [X(F.r, 1.25), Y(131, 1.25)], [X(F.r, back), Y(131, back)], [X(F.l, back), Y(131, back)]];
  g.save(); g.globalCompositeOperation = "screen"; g.filter = `blur(${1.6 * K}px)`; poly(floor, lin(0, 118, 0, 137, [[0, "rgba(190,200,180,.55)"], [0.75, "rgba(150,170,165,.62)"], [1, "rgba(150,170,165,0)"]])); g.restore();
  // pump islands and columns, far to near
  const pump = (x, s) => {
    const w = 10.5 * s, h = 25 * s, cx = X(x, s), by = Y(129.4, s), l = cx - w / 2, t = by - h, away = x < VX ? 1 : -1, sw = 2.6 * s * away; // side seen from the middle
    poly([[cx + (w / 2) * away, t], [cx + (w / 2) * away + sw, t + 0.5 * s], [cx + (w / 2) * away + sw, by - 0.9 * s], [cx + (w / 2) * away, by]], "#0a3c41");
    rect(l, t, w, h, lin(l, 0, l + w, 0, [[0, "#178084"], [0.5, "#1f9a98"], [1, "#136a70"]])); rect(l, t, w, h, lin(0, t, 0, by, [[0, "rgba(255,255,240,.35)"], [0.4, "rgba(255,255,240,0)"], [1, "rgba(0,20,25,.5)"]]));
    g.fillStyle = "#f58a3c"; g.fillRect(l, t + h * 0.085, w, h * 0.05); g.fillStyle = "#06262b"; g.beginPath(); g.roundRect(l + w * 0.14, t + h * 0.2, w * 0.72, h * 0.25, 0.4 * s); g.fill(); g.fillStyle = "#bff3e6"; for (let k = 0; k < 3; k++) for (let m = 0; m < 4 - (k > 1); m++) g.fillRect(l + w * (0.24 + m * 0.135), t + h * (0.235 + k * 0.068), w * 0.085, h * 0.036);
    for (const a of [0.1, 0.72]) { g.fillStyle = "#082d32"; g.beginPath(); g.roundRect(l + w * a, t + h * 0.53, w * 0.18, h * 0.2, 0.3 * s); g.fill(); g.strokeStyle = "#f58a3c"; g.lineWidth = 0.62 * s; g.beginPath(); g.moveTo(l + w * (a + 0.09), t + h * 0.56); g.lineTo(l + w * (a + 0.09), t + h * 0.67); g.stroke(); g.strokeStyle = "#0b1417"; g.lineWidth = 0.5 * s; g.beginPath(); g.moveTo(l + w * (a + 0.09), t + h * 0.68); g.bezierCurveTo(l + w * (a + 0.02), t + h * 1.02, l + w * (a < 0.5 ? -0.28 : 1.3), t + h * 0.98, l + w * (a < 0.5 ? -0.08 : 1.08), t + h * 0.42); g.stroke(); }
    rect(l, t, 0.22 * s, h, "rgba(255,255,255,.5)");
  };
  const column = (x, s) => { const w = 3.1 * s, cx = X(x, s); rect(cx - w / 2, Y(57, s), w, Y(131, s) - Y(57, s), lin(cx - w / 2, 0, cx + w / 2, 0, [[0, "#cfc4ae"], [0.35, "#fff8e6"], [1, "#a59c8c"]])); rect(cx - w / 2, Y(112, s), w, 3 * s, "#f58a3c"); };
  const island = (x, s0, s1) => { const y = 131, h = 1.7; poly([[X(x - 9, s1), Y(y - h, s1)], [X(x + 9, s1), Y(y - h, s1)], [X(x + 9, s0), Y(y - h, s0)], [X(x - 9, s0), Y(y - h, s0)]], "#a9a89c"); rect(X(x - 9, s0), Y(y - h, s0), 18 * s0, h * s0, "#dedaca"); for (let i = 0; i < 6; i += 2) rect(X(x - 9 + i * 3, s0), Y(y - h, s0), 3 * s0, h * s0, "#e9772c"); };
  const scene = () => { for (const x of [14, 83]) { island(x, 0.66, 0.54); column(x, 0.6); pump(x + (x < 50 ? -4 : 4), 0.62); pump(x + (x < 50 ? 6 : -6), 0.62); island(x, 0.98, 0.78); column(x, 0.86); pump(x + (x < 50 ? 9.5 : -9.5) * 0.62, 0.95); } };
  // shop behind the left pumps, lit window
  const sh = 0.5; rect(X(-40, sh), Y(84, sh), 52 * sh, Y(131, sh) - Y(84, sh), "#3b4a4c"); rect(X(-38, sh), Y(94, sh), 47 * sh, Y(127, sh) - Y(94, sh), lin(0, 101, 0, 118, [[0, "#ffe9b5"], [1, "#f5b565"]])); for (let i = 0; i < 9; i++) rect(X(-38 + i * 5.6, sh), Y(94, sh), 0.28, Y(127, sh) - Y(94, sh), "#4b4238"); for (let i = 0; i < 40; i++) rect(X(rr(-37, 8), sh), Y([106, 114, 122][i % 3], sh), rr(0.3, 0.8), -rr(0.8, 2), ["#c8643a", "#2f7f7c", "#8e5a3c", "#e3a24a"][i % 4]);
  // underside with light panels
  poly([[F.l, F.b], [F.r, F.b], [X(F.r, back), Y(F.b, back)], [X(F.l, back), Y(F.b, back)]], lin(0, Y(F.b, back), 0, F.b, [[0, "#c9c3b0"], [1, "#8f948c"]]));
  for (let s = 0.97; s > 0.53; s *= 0.955) { g.strokeStyle = "rgba(60,75,75,.35)"; g.lineWidth = 0.12; g.beginPath(); g.moveTo(X(F.l, s), Y(F.b, s)); g.lineTo(X(F.r, s), Y(F.b, s)); g.stroke(); }
  const panels = []; for (const s of [0.93, 0.78, 0.655, 0.555]) for (const x of [16, 35, 55, 74, 90]) { const a = s * 1.03, b = s * 0.96, w = 4.6; panels.push([X(x, s), Y(F.b, s), s]); poly([[X(x - w, a), Y(F.b, a)], [X(x + w, a), Y(F.b, a)], [X(x + w, b), Y(F.b, b)], [X(x - w, b), Y(F.b, b)]], "#fffdf0"); }
  scene();
  for (const [x, y, s] of panels) glow(x, y, 13 * s, "255,247,215", 0.55, 0.55);
  for (const x of [14, 83]) glow(X(x, 0.9), 118, 24, "255,240,205", 0.28, 0.8);
  // mirror of it all in the damp forecourt
  const snap = document.createElement("canvas"); snap.width = cv.width; snap.height = cv.height; snap.getContext("2d").drawImage(cv, 0, 0);
  const mir = document.createElement("canvas"); mir.width = cv.width; mir.height = Math.round(70 * K); const m = mir.getContext("2d"); m.filter = `blur(${0.9 * K}px)`; m.translate(0, mir.height); m.scale(1, -1); m.drawImage(snap, 0, 61 * K, cv.width, 70 * K, 0, 0, cv.width, 70 * K); m.setTransform(1, 0, 0, 1, 0, 0); m.filter = "none"; m.globalCompositeOperation = "destination-in"; const fade = m.createLinearGradient(0, 0, 0, 12 * K); fade.addColorStop(0, "rgba(0,0,0,0)"); fade.addColorStop(1, "#000"); m.fillStyle = fade; m.fillRect(0, 0, mir.width, mir.height);
  g.save(); g.globalCompositeOperation = "screen"; g.globalAlpha = 0.5; g.drawImage(mir, 0, 131, 100, 70); g.restore();
  for (let i = 0; i < 900; i++) { const y = 131 + 69 * R(), w = rr(2, 16) * (0.3 + (y - 131) / 60); g.fillStyle = `rgba(${R() > 0.5 ? "255,205,150" : "4,12,16"},${rr(0.02, 0.09)})`; g.fillRect(rr(-5, 100), y, w, rr(0.06, 0.25)); }
  rect(0, 131, 100, 69, lin(0, 131, 0, 200, [[0, "rgba(8,16,20,0)"], [1, "rgba(6,13,18,.75)"]]));

  // Fascia: a lit cream box with a bevel, a shadow line and a cool rim from the sky
  glow(50, 57, 62, "255,232,180", 0.35, 0.28); g.save(); g.shadowColor = "rgba(0,0,0,.55)"; g.shadowBlur = 2.5 * K; rect(F.l, F.t, F.r - F.l, F.b - F.t, cream); g.restore();
  rect(F.l, F.t, F.r - F.l, F.b - F.t, lin(0, F.t, 0, F.b, [[0, "#e7dfcb"], [0.12, "#fbf1dc"], [0.6, "#fff9ea"], [1, "#ffeec6"]])); rect(F.l, F.t, F.r - F.l, F.b - F.t, lin(F.l, 0, F.r, 0, [[0, "rgba(20,70,80,.16)"], [0.3, "rgba(255,255,255,0)"], [0.75, "rgba(255,255,255,0)"], [1, "rgba(20,70,80,.2)"]]));
  rect(F.l, F.b - 2.1, F.r - F.l, 2.1, "#ee7a2c"); rect(F.l, F.b - 3.2, F.r - F.l, 0.7, "#0f6b70"); rect(F.l, F.t, F.r - F.l, 0.55, "#fffdf3"); rect(F.l, F.b - 0.35, F.r - F.l, 0.35, "#fff0cd");
  rect(F.l, F.t - 1.1, F.r - F.l, 1.1, "#173f47"); for (let i = 1; i < 6; i++) rect(F.l + i * 15.667, F.t + 0.55, 0.1, F.b - F.t - 3.8, "rgba(90,80,60,.28)");

  // Highway sign on two posts, close to the eye
  const S = { x: 6.5, y: 137, w: 87, h: 55.5 }; for (const x of [22, 74]) { rect(x, S.y, 3.4, 70, lin(x, 0, x + 3.4, 0, [[0, "#39454a"], [0.35, "#93a1a3"], [1, "#2a3337"]])); }
  g.save(); g.shadowColor = "rgba(0,0,0,.75)"; g.shadowBlur = 4 * K; g.shadowOffsetY = 1.2 * K; g.beginPath(); g.roundRect(S.x, S.y, S.w, S.h, 3); g.fillStyle = "#0b4a45"; g.fill(); g.restore();
  g.save(); g.beginPath(); g.roundRect(S.x, S.y, S.w, S.h, 3); g.clip(); rect(S.x, S.y, S.w, S.h, lin(0, S.y, 0, S.y + S.h, [[0, "#12665e"], [0.3, "#0d544e"], [1, "#093d3b"]]));
  for (let y = 0; y < 190; y++) for (let x = 0; x < 200; x++) if ((x + y) % 2) { g.fillStyle = "rgba(190,255,235,.022)"; g.fillRect(S.x + x * 0.45, S.y + y * 0.3, 0.45, 0.3); } // reflective cells
  glow(50, S.y - 3, 60, "255,214,150", 0.28, 0.45); g.restore();
  g.strokeStyle = "#eef6ee"; g.lineWidth = 0.7; g.beginPath(); g.roundRect(S.x + 1.5, S.y + 1.5, S.w - 3, S.h - 3, 2); g.stroke(); for (const x of [23.7, 75.7]) for (const y of [S.y + 3.4]) { g.fillStyle = "#c9d6d2"; g.beginPath(); g.arc(x, y, 0.55, 0, 7); g.fill(); }
  // film grain
  for (let i = 0; i < 60000; i++) { g.fillStyle = R() > 0.5 ? "rgba(255,240,220,.05)" : "rgba(0,10,15,.06)"; g.fillRect(R() * 100, R() * 200, 0.14, 0.14); }
}
await paint("go-safar", draw, { quality: 84 });
