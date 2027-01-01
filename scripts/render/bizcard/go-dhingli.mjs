// Art of the grand opening card "Dhingli": paper clothes with fold-over tabs, cut out and laid on a cutting mat; the big kurta carries the text.
//   node scripts/render/bizcard/go-dhingli.mjs [width=1080] [out]
import { paint } from "./go-mithai.kit.mjs";

function draw(g, K) {
  const { sin, cos, PI } = Math; let sd = 9; const R = () => (sd = (sd * 16807) % 2147483647) / 2147483647, rr = (a, b) => a + (b - a) * R();
  const lin = (x0, y0, x1, y1, st) => { const q = g.createLinearGradient(x0, y0, x1, y1); st.forEach(([t, c]) => q.addColorStop(t, c)); return q; };
  const rect = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
  // Cutting mat: green, ruled every centimetre, bevel lines, old knife marks
  rect(0, 0, 100, 200, lin(0, 0, 100, 200, [[0, "#2f8579"], [0.5, "#25776d"], [1, "#1a6159"]]));
  for (let i = 0; i < 90000; i++) { g.fillStyle = R() > 0.5 ? "rgba(255,255,255,.035)" : "rgba(0,30,30,.06)"; g.fillRect(R() * 100, R() * 200, 0.16, 0.16); }
  for (let i = 0; i <= 40; i++) { g.strokeStyle = `rgba(214,240,214,${i % 5 ? 0.13 : 0.36})`; g.lineWidth = i % 5 ? 0.1 : 0.17; g.beginPath(); g.moveTo(i * 2.5, 0); g.lineTo(i * 2.5, 200); g.stroke(); } for (let i = 0; i <= 80; i++) { g.strokeStyle = `rgba(214,240,214,${i % 5 ? 0.13 : 0.36})`; g.lineWidth = i % 5 ? 0.1 : 0.17; g.beginPath(); g.moveTo(0, i * 2.5); g.lineTo(100, i * 2.5); g.stroke(); }
  g.strokeStyle = "rgba(214,240,214,.3)"; g.lineWidth = 0.17; for (const a of [PI / 4, PI / 3]) { g.beginPath(); g.moveTo(0, 200); g.lineTo(cos(a) * 300, 200 - sin(a) * 300); g.stroke(); } for (let i = 0; i < 26; i++) { const x = R() * 100, y = R() * 200, a = rr(-0.4, 0.4) + (R() > 0.5 ? 1.57 : 0), l = rr(4, 20); g.strokeStyle = `rgba(8,50,46,${rr(0.15, 0.4)})`; g.lineWidth = 0.1; g.beginPath(); g.moveTo(x, y); g.lineTo(x + cos(a) * l, y + sin(a) * l); g.stroke(); }

  // A cut piece: white paper edge with its tabs, a shadow that lifts, then the coloured garment and its dashed cut line.
  const piece = (x, y, a, outline, tabs, art) => {
    g.save(); g.translate(x, y); g.rotate(a); const out = new Path2D(outline), all = new Path2D(); all.addPath(out); const T = tabs.map(([tx, ty, ta, w, h]) => { const p = new Path2D(); p.addPath(new Path2D(`M${-w / 2} 1 L${-w / 2} ${-h * 0.62} Q${-w / 2} ${-h} ${-w / 2 + w * 0.28} ${-h} L${w / 2 - w * 0.28} ${-h} Q${w / 2} ${-h} ${w / 2} ${-h * 0.62} L${w / 2} 1 Z`), new DOMMatrix().translate(tx, ty).rotate((ta * 180) / PI)); all.addPath(p); return p; });
    g.lineJoin = "round"; const body = (c) => { g.fillStyle = g.strokeStyle = c; g.lineWidth = 2.1; g.stroke(all); g.fill(all); };
    g.save(); g.shadowColor = "rgba(2,28,28,.5)"; g.shadowBlur = 3.2 * K; g.shadowOffsetX = 0.9 * K; g.shadowOffsetY = 1.5 * K; body("#fffdf6"); g.restore(); g.save(); g.shadowColor = "rgba(2,28,28,.55)"; g.shadowBlur = 0.5 * K; g.shadowOffsetX = 0.22 * K; g.shadowOffsetY = 0.35 * K; body("#fffdf6"); g.restore();
    g.setLineDash([1.3, 0.9]); g.lineCap = "butt"; g.strokeStyle = "#3c4c52"; g.lineWidth = 1.75; g.stroke(all); g.setLineDash([]); g.strokeStyle = g.fillStyle = "#fffdf6"; g.lineWidth = 1.35; g.stroke(all); g.fill(all); // the dashed line to cut along
    tabs.forEach(([tx, ty, ta, w, h], i) => { g.save(); g.translate(tx, ty); g.rotate(ta); g.fillStyle = lin(0, -h, 0, 0, [[0, "#ffffff"], [0.75, "#f1ece0"], [1, "#d8d1c2"]]); g.fill(new Path2D(`M${-w / 2} 1 L${-w / 2} ${-h * 0.62} Q${-w / 2} ${-h} ${-w / 2 + w * 0.28} ${-h} L${w / 2 - w * 0.28} ${-h} Q${w / 2} ${-h} ${w / 2} ${-h * 0.62} L${w / 2} 1 Z`)); g.setLineDash([0.9, 0.7]); g.strokeStyle = "rgba(90,80,70,.75)"; g.lineWidth = 0.18; g.beginPath(); g.moveTo(-w / 2, -0.35); g.lineTo(w / 2, -0.35); g.stroke(); g.restore(); void T[i]; });
    g.save(); g.clip(out); art(); g.restore(); g.setLineDash([]); g.strokeStyle = "rgba(60,40,40,.28)"; g.lineWidth = 0.16; g.stroke(out); // printed edge
    // paper light: a little curl
    g.setLineDash([]); g.save(); g.clip(all); g.globalCompositeOperation = "soft-light"; g.fillStyle = lin(-30, -40, 40, 60, [[0, "rgba(255,255,255,.5)"], [0.5, "rgba(255,255,255,0)"], [1, "rgba(0,0,0,.3)"]]); g.fillRect(-80, -100, 160, 220); g.restore(); g.restore();
  };
  const print = (x0, y0, x1, y1, step, fn) => { let r = 0; for (let y = y0; y < y1; y += step, r++) for (let x = x0 + (r % 2 ? step / 2 : 0); x < x1; x += step) fn(x, y, r); };
  const dot = (x, y, r, c) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }, flower = (x, y, r, c, m) => { for (let i = 0; i < 5; i++) dot(x + cos(i * 1.2566) * r, y + sin(i * 1.2566) * r, r * 0.72, c); dot(x, y, r * 0.55, m); };
  const line = (d, c, w, dash = []) => { g.setLineDash(dash); g.strokeStyle = c; g.lineWidth = w; g.stroke(new Path2D(d)); g.setLineDash([]); };

  for (let i = 0; i < 22; i++) { const left = R() > 0.5, x = left ? rr(2, 12) : rr(88, 98), y = rr(46, 160); g.save(); g.translate(x, y); g.rotate(R() * 6); g.shadowColor = "rgba(2,28,28,.5)"; g.shadowBlur = 0.5 * K; g.shadowOffsetY = 0.25 * K; g.fillStyle = ["#fffdf6", "#ffd24d", "#f98439", "#e0526a", "#8fc4e8"][i % 5]; g.beginPath(); g.moveTo(0, 0); g.lineTo(rr(1, 3), rr(-0.4, 0.4)); g.lineTo(rr(0.2, 1.6), rr(0.6, 1.8)); g.fill(); g.restore(); }
  // Frock, top left
  piece(23, 29, -0.1, "M-6 -17 Q-5 -12 0 -11.4 Q5 -12 6 -17 L9.5 -17 Q9.3 -11 11 -7.6 L8.4 -2 L17.5 17 Q9 20.5 0 20.5 Q-9 20.5 -17.5 17 L-8.4 -2 L-11 -7.6 Q-9.3 -11 -9.5 -17 Z", [[-7.8, -18, 0, 3.6, 5], [7.8, -18, 0, 3.6, 5], [-15.2, 7.6, -1.12, 4.6, 4.6], [15.2, 7.6, 1.12, 4.6, 4.6]], () => {
    rect(-20, -20, 40, 42, lin(-18, 0, 18, 0, [[0, "#ff9f4f"], [0.5, "#f98439"], [1, "#e26a2c"]])); print(-20, -20, 20, 22, 3.9, (x, y) => flower(x, y, 0.52, "#fff3d8", "#d6334d")); rect(-20, -3.6, 40, 2.8, "#c92f4e"); rect(-20, -3.6, 40, 0.3, "#ff8f9c");
    g.fillStyle = "#c92f4e"; g.beginPath(); for (let i = -18; i < 19; i += 3) g.arc(i, 18.2 - Math.abs(i) * 0.05, 1.7, 0, PI); g.fill(); line("M-6 -17 Q-5 -11.6 0 -11 Q5 -11.6 6 -17", "#fff3d8", 1.1); for (const [a, b] of [[-5, -12], [0, 0], [5, 12]]) line(`M${a} -0.6 L${b} 21`, "rgba(140,40,20,.3)", 0.35); flower(0, -2.2, 1.15, "#ffd96b", "#fff3d8"); });
  // Cap, top right
  piece(77, 20.5, 0.13, "M-13 4.6 Q-13.6 -9.5 0 -9.8 Q12.6 -9.6 12.4 3.2 Q18.5 3.6 19.6 7.2 Q11 5.6 3 6.4 Q-6 7.4 -13 4.6 Z", [[-10.6, 6, 3.5, 4, 4.4], [2.6, 7.2, 3.14, 4.4, 4.4]], () => {
    rect(-20, -12, 42, 22, "#2f63a8"); for (const [c, d] of [["#ffd24d", "M-5 -12 Q-9 0 -6.5 8 L4 8 Q5 -2 1 -12 Z"]]) { g.fillStyle = c; g.fill(new Path2D(d)); } line("M-5 -10 Q-8.6 0 -6.5 7", "#1f4a86", 0.3, [0.8, 0.6]); line("M1 -10 Q5 -2 4 7", "#1f4a86", 0.3, [0.8, 0.6]); g.fillStyle = "#d6334d"; g.fill(new Path2D("M12.4 2.2 Q18.5 3.2 19.9 7.6 Q11 5.6 3 6.6 L2.4 3.6 Q8 2.4 12.4 2.2 Z")); dot(0, -9.8, 1.5, "#d6334d"); });
  // Shorts, bottom right
  piece(78, 177, -0.12, "M-12 -12 L12 -12 L16.5 10.5 L2.6 13 L0 0.5 L-2.6 13 L-16.5 10.5 Z", [[-8, -13, 0, 4.4, 4.8], [8, -13, 0, 4.4, 4.8]], () => {
    rect(-20, -14, 40, 30, "#f3bf3f"); for (let i = -20; i < 20; i += 2.6) rect(i, -14, 0.7, 30, "#e8a423"); rect(-20, -12, 40, 3.2, "#2f8579"); rect(-2.2, -12.4, 4.4, 4, "#fff3d8"); dot(0, -10.4, 0.8, "#d6334d"); line("M0 -8.8 L0 1", "#a8690f", 0.35); line("M-11 -8 Q-9 -2 -14.6 -1", "#a8690f", 0.35, [0.8, 0.5]); line("M11 -8 Q9 -2 14.6 -1", "#a8690f", 0.35, [0.8, 0.5]); g.fillStyle = "#2f8579"; g.fill(new Path2D("M-18 8.6 L-2.6 11.2 L-2.6 14 L-18 12 Z M18 8.6 L2.6 11.2 L2.6 14 L18 12 Z")); });
  // Little socks, bottom left
  for (const [x, y, a] of [[15, 180, -0.25], [29, 183, 0.12]]) piece(x, y, a, "M-4 -9.5 L4 -9.5 L4 1 Q9.8 2.4 9.4 6.4 Q9 8.6 5.4 8.4 L0 8.2 Q-4.4 8 -4 3.6 Z", [[0, -10.4, 0, 4, 4]], () => { rect(-6, -11, 18, 22, "#f7f0df"); for (let i = 0; i < 9; i += 2) rect(-6, -6 + i * 1.5, 18, 1.5, "#e0526a"); rect(-6, -10, 12, 2.6, "#2f63a8"); g.fillStyle = "#2f63a8"; g.fill(new Path2D("M5.2 1 L12 2 L12 9 L6.4 9 Q4.6 5 5.2 1 Z")); });

  // The kurta: long plain front for the words, printed yoke, cuffs and hem
  const KU = "M-9 -62 Q-7 -56.6 0 -56 Q7 -56.6 9 -62 L21 -60.5 Q26 -59.4 29 -55 L43.5 -27 L33.5 -20.5 L30.5 -26 L33.6 60 Q17 62.4 0 62.4 Q-17 62.4 -33.6 60 L-30.5 -26 L-33.5 -20.5 L-43.5 -27 L-29 -55 Q-26 -59.4 -21 -60.5 Z";
  piece(50, 106, 0.0, KU, [[-15, -62.3, -0.1, 7, 6], [15, -62.3, 0.1, 7, 6], [-32.6, 18, -PI / 2 - 0.03, 8, 5], [32.6, 18, PI / 2 + 0.03, 8, 5]], () => {
    rect(-50, -66, 100, 132, "#fff6e1"); for (let i = 0; i < 9000; i++) { g.fillStyle = "rgba(190,150,90,.07)"; g.fillRect(rr(-45, 45), rr(-64, 64), 0.5, 0.08); }
    const band = (d, w) => { line(d, "#c92f4e", w); line(d, "#ffd24d", w * 0.16, [0.02, 1.7]); };
    g.fillStyle = "#c92f4e"; g.fill(new Path2D("M-45 -26 L-41.6 -29.9 L-31.4 -23.3 L-33.4 -19 Z M45 -26 L41.6 -29.9 L31.4 -23.3 L33.4 -19 Z")); line("M-41.4 -28.2 L-32.4 -22.8", "#ffd24d", 0.4, [0.9, 0.7]); line("M41.4 -28.2 L32.4 -22.8", "#ffd24d", 0.4, [0.9, 0.7]);
    band("M-9.6 -62.4 Q-7.4 -55.6 0 -55 Q7.4 -55.6 9.6 -62.4", 2.6);
    rect(-2.6, -55.4, 5.2, 11.4, "#c92f4e"); line("M-1.9 -54 L-1.9 -44.8 L1.9 -44.8 L1.9 -54", "#ffd24d", 0.25, [0.7, 0.5]); for (let i = 0; i < 3; i++) dot(0, -52 + i * 3, 0.72, "#fff6e1");
    line("M-30.5 -26 Q-27.5 -44 -25 -57.6", "rgba(150,110,60,.45)", 0.25, [1.1, 0.8]); line("M30.5 -26 Q27.5 -44 25 -57.6", "rgba(150,110,60,.45)", 0.25, [1.1, 0.8]);
    rect(-40, 52.6, 80, 12, "#2f63a8"); rect(-40, 52.6, 80, 0.7, "#ffd24d"); for (let i = -32; i < 34; i += 4) { flower(i, 56.8, 0.72, "#fff6e1", "#ffd24d"); dot(i + 2, 56.8, 0.35, "#ffb0b8"); } });

  // two crayons
  const crayon = (x, y, a, L, c, d) => { g.save(); g.translate(x, y); g.rotate(a); g.save(); g.shadowColor = "rgba(2,28,28,.6)"; g.shadowBlur = 1.4 * K; g.shadowOffsetY = 0.8 * K; g.shadowOffsetX = 0.4 * K; g.fillStyle = c; g.beginPath(); g.roundRect(0, -1.7, L, 3.4, 0.4); g.fill(); g.restore(); g.fillStyle = lin(0, -1.7, 0, 1.7, [[0, d], [0.3, "#fff"], [0.42, c], [1, d]]); g.globalAlpha = 0.85; g.fillRect(0, -1.7, L, 3.4); g.globalAlpha = 1; g.fillStyle = lin(0, -1.7, 0, 1.7, [[0, c], [0.35, "#ffe9e0"], [0.5, c], [1, d]]); g.beginPath(); g.moveTo(L, -1.35); g.lineTo(L + 3.4, -0.45); g.quadraticCurveTo(L + 3.9, 0, L + 3.4, 0.45); g.lineTo(L, 1.35); g.fill(); g.fillStyle = "rgba(30,20,20,.4)"; for (const q of [2, 2.8, L - 2.8, L - 2]) g.fillRect(q, -1.7, 0.28, 3.4); g.restore(); };
  crayon(43.5, 27.5, -0.5, 14, "#d6334d", "#8f1a33"); crayon(44, 192.5, -0.14, 14, "#2f63a8", "#1a3a6b");
}
await paint("go-dhingli", draw, { quality: 84 });
