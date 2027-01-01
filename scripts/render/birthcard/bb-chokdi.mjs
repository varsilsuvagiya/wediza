// Art of the birth card "Chokdi": woven gingham, a scalloped cotton patch, embroidered ducks, a red button and a tile of satin stitch for the letters.
//   node scripts/render/birthcard/bb-chokdi.mjs [gingham|patch|ducks|button|stitch] [quick]
import { paint } from "./bb-gubbaro.kit.mjs";

await paint("bb-chokdi", "gingham", (g, K) => {
  // a tile of 4 x 4 checks: plain weave seen thread by thread: every crossing shows either the warp or the weft
  const W = g.canvas.width, H = g.canvas.height, im = g.createImageData(W, H), d = im.data, C = 10, n = 8, blue = [92, 148, 206], white = [250, 251, 252];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const X = (x / W) * 40, Y = (y / W) * 40, u = X, v = Y, t = C / n / 2;
    const a = Math.floor(u / t), b = Math.floor(v / t), over = (a + b) % 2 === 0, warp = Math.floor(u / C) % 2 === 0, weft = Math.floor(v / C) % 2 === 0, c = (over ? warp : weft) ? blue : white;
    const fu = (u / t) % 1, fv = (v / t) % 1, k = over ? fu : fv, l = over ? fv : fu, round = 0.8 + 0.25 * Math.sin(Math.PI * k) - 0.12 * Math.abs(l - 0.5), h = K.noise(a * 1.7 + (over ? 0 : 40), b * 1.3) * 0.09;
    const q = round + h - 0.02, o = (y * W + x) * 4; d[o] = c[0] * q; d[o + 1] = c[1] * q; d[o + 2] = c[2] * q; d[o + 3] = 255;
  }
  g.putImageData(im, 0, 0);
}, { w: 40, h: 40, k: 10.8, quality: 66 });

await paint("bb-chokdi", "patch", (g, K) => {
  const w = 92, h = 172, { PI, cos, sin } = Math; g.lineCap = "round"; K.seed(5);
  // scalloped outline: half circles round a rectangle
  const x0 = 6, y0 = 6, x1 = w - 6, y1 = h - 6, nx = 10, ny = 20, line = [];
  const side = (ax, ay, bx, by, n, turn) => { const dx = (bx - ax) / n, dy = (by - ay) / n, r = Math.hypot(dx, dy) / 2, a = Math.atan2(dy, dx); for (let i = 0; i < n; i++) { const cx = ax + dx * (i + 0.5), cy = ay + dy * (i + 0.5); for (let k = 0; k <= 16; k++) { const t = a + PI + turn * (k / 16) * PI; line.push([cx + cos(t) * r, cy + sin(t) * r * 1, cos(t), sin(t)]); } } };
  side(x0, y0, x1, y0, nx, 1); side(x1, y0, x1, y1, ny, 1); side(x1, y1, x0, y1, nx, 1); side(x0, y1, x0, y0, ny, 1);
  const out = () => { g.beginPath(); line.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); };
  g.save(); g.shadowColor = "rgba(16,38,74,.5)"; g.shadowBlur = 16; g.shadowOffsetX = 5; g.shadowOffsetY = 12; out(); g.fillStyle = "#fff"; g.fill(); g.restore();
  g.save(); out(); g.clip(); g.fillStyle = "#fdfcf8"; g.fillRect(0, 0, w, h);
  for (let y = 0; y < h; y += 0.34) { g.fillStyle = `rgba(110,128,160,${K.rr(0.02, 0.085)})`; g.fillRect(0, y, w, 0.15); } for (let x = 0; x < w; x += 0.34) { g.fillStyle = `rgba(110,128,160,${K.rr(0.01, 0.07)})`; g.fillRect(x, 0, 0.15, h); }
  for (let i = 0; i < 26; i++) K.glow(g, K.rr(0, w), K.rr(0, h), K.rr(10, 26), K.R() > 0.5 ? "255,255,255" : "170,186,212", 0.14);
  // the edge is quilted down: soft roll between two stitch lines
  g.filter = `blur(${K.R() * 0 + 7}px)`; out(); g.lineWidth = 1.6; g.strokeStyle = "rgba(70,96,140,.38)"; g.stroke(); g.filter = "none"; g.restore();
  // blanket stitch in red over the scallops
  let acc = 0; for (let i = 1; i < line.length; i++) { const [px, py] = line[i - 1], [x, y, nxx, nyy] = line[i]; acc += Math.hypot(x - px, y - py); if (acc < 1.28) continue; acc = 0; for (const [c, l, o] of [["rgba(60,10,16,.35)", 0.5, 0.16], ["#b32a2e", 0.5, 0], ["#e46a62", 0.16, -0.08]]) { g.strokeStyle = c; g.lineWidth = l; g.beginPath(); g.moveTo(x + nxx * 0.1 + o, y + nyy * 0.1 + o); g.lineTo(x - nxx * 2.1 + o, y - nyy * 2.1 + o); g.stroke(); } }
  for (const [c, l, o] of [["rgba(60,10,16,.3)", 0.6, 0.14], ["#b32a2e", 0.56, 0], ["#e46a62", 0.16, -0.1]]) { g.save(); g.translate(o, o); out(); g.strokeStyle = c; g.lineWidth = l; g.lineJoin = "round"; g.stroke(); g.restore(); }
  // running stitch inside
  const m = 10.6, run = (ax, ay, bx, by) => { const L = Math.hypot(bx - ax, by - ay), n = Math.round(L / 2.9), ux = (bx - ax) / L, uy = (by - ay) / L; for (let i = 0; i < n; i++) { const p = ((i + 0.22) * L) / n, q = ((i + 0.78) * L) / n, j = K.rr(-0.1, 0.1); for (const [c, l, o] of [["rgba(20,40,80,.28)", 0.55, 0.17], ["#2c5c98", 0.5, 0], ["#7fb0e2", 0.15, -0.1]]) { g.strokeStyle = c; g.lineWidth = l; g.beginPath(); g.moveTo(ax + ux * p + o - uy * j, ay + uy * p + o + ux * j); g.lineTo(ax + ux * q + o, ay + uy * q + o); g.stroke(); } } };
  run(m, m, w - m, m); run(w - m, m, w - m, h - m); run(w - m, h - m, m, h - m); run(m, h - m, m, m);
}, { w: 92, h: 172, k: 10.8, quality: 78 });

await paint("bb-chokdi", "ducks", (g, K) => {
  const { PI, cos, sin } = Math; g.lineCap = "round"; K.seed(9);
  const mix = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t)), rgb = (c, a = 1) => `rgba(${c},${a})`;
  /** Satin stitch: threads laid side by side over a shape, each round, the edge a little raised. */
  const satin = (shape, col, angle, box, len = 99) => {
    g.save(); g.shadowColor = "rgba(20,36,70,.42)"; g.shadowBlur = 5; g.shadowOffsetX = 1.5; g.shadowOffsetY = 3; g.beginPath(); shape(g); g.fillStyle = rgb(col); g.fill(); g.restore();
    g.save(); g.beginPath(); shape(g); g.clip(); const [cx, cy, r] = box; g.translate(cx, cy); g.rotate(angle);
    for (let y = -r; y < r; y += 0.235) for (let x = -r - K.R() * len; x < r; x += len) { const t = K.rr(-0.16, 0.16), c = mix(col, t > 0 ? [255, 255, 255] : [20, 20, 40], Math.abs(t)); for (const [o, l, q] of [[0.075, 0.25, mix(c, [16, 22, 50], 0.34)], [0, 0.19, c], [-0.045, 0.06, mix(c, [255, 255, 255], 0.5)]]) { g.strokeStyle = rgb(q); g.lineWidth = l; g.beginPath(); g.moveTo(x + 0.06, y + o); g.lineTo(x + len - 0.06, y + o + K.rr(-0.05, 0.05)); g.stroke(); } }
    g.restore();
  };
  const thread = (pts, col, w = 0.5, dash) => { for (const [o, l, c] of [[0.14, w * 1.1, [60, 70, 100]], [0, w, col], [-w * 0.2, w * 0.3, mix(col, [255, 255, 255], 0.5)]]) { g.strokeStyle = rgb(c, o > 0.1 ? 0.35 : 1); g.lineWidth = l; g.setLineDash(dash ?? []); g.beginPath(); pts(g, o); g.stroke(); } g.setLineDash([]); };
  const duck = (x, y, k, body, wing) => {
    g.save(); g.translate(x, y); g.scale(k, k);
    for (const a of [-0.6, 1.6]) { thread((q) => { q.moveTo(a, 4.4); q.lineTo(a + 0.2, 6.6); }, [214, 110, 40], 0.5); thread((q) => { q.moveTo(a - 0.3, 6.8); q.lineTo(a + 1.5, 6.8); }, [214, 110, 40], 0.5); }
    satin((q) => { q.moveTo(3.4, -3.6); q.bezierCurveTo(5.6, -0.6, 6.4, 4.8, 0.6, 5); q.bezierCurveTo(-4.6, 5.2, -6.4, 2, -8, -1.8); q.bezierCurveTo(-5.4, -0.8, -4, -1.3, -1.6, -1.4); q.bezierCurveTo(0.6, -1.5, 1, -2.6, 0.9, -4.4); q.closePath(); }, body, -0.5, [-0.6, 0.6, 10], 3.4);
    satin((q) => q.ellipse(3.1, -5.6, 2.75, 2.6, 0, 0, 2 * PI), body, 0.7, [3.1, -5.6, 3.4]);
    satin((q) => { q.moveTo(5.4, -6.4); q.quadraticCurveTo(8.2, -6, 8.7, -4.9); q.quadraticCurveTo(7, -4.1, 5.3, -4.6); q.closePath(); }, [226, 122, 42], 0.15, [7, -5.3, 2.4]);
    satin((q) => { q.moveTo(1.6, 0.1); q.bezierCurveTo(1.8, 3.4, -2.4, 4, -5.2, 1); q.bezierCurveTo(-3, 1, -1.4, -1, 1.6, 0.1); q.closePath(); }, wing, 0.5, [-1.6, 1.2, 5]);
    g.fillStyle = "#1e3557"; g.beginPath(); g.arc(3.9, -6.2, 0.42, 0, 7); g.fill(); g.fillStyle = "#fff"; g.beginPath(); g.arc(4.03, -6.34, 0.13, 0, 7); g.fill(); g.restore();
  };
  const tuft = (x, y, k) => { for (const [a, l] of [[-0.55, 2.2], [-0.2, 3.1], [0.16, 3.4], [0.5, 2.3]]) thread((q) => { q.moveTo(x, y); q.quadraticCurveTo(x + sin(a) * l * 0.4 * k, y - l * 0.6 * k, x + sin(a) * l * k, y - cos(a) * l * k); }, [84, 140, 96], 0.42); };
  const flower = (x, y, c) => { thread((q) => { q.moveTo(x, 17.3); q.lineTo(x, y); }, [84, 140, 96], 0.42); for (let i = 0; i < 5; i++) { const a = (i / 5) * 2 * PI - PI / 2; satin((q) => q.ellipse(x + cos(a) * 0.95, y + sin(a) * 0.95, 0.85, 0.6, a, 0, 2 * PI), c, a, [x + cos(a), y + sin(a), 1.2]); } g.fillStyle = "#f2bd4a"; g.beginPath(); g.arc(x, y, 0.55, 0, 7); g.fill(); };
  const yellow = [242, 186, 66], gold = [222, 150, 38];
  tuft(3, 17.4, 1); flower(5.6, 12.6, [197, 54, 54]); tuft(64.5, 17.4, 1.1); flower(61.8, 13.2, [111, 163, 216]); flower(66, 11.4, [197, 54, 54]); tuft(41, 17.4, 0.6);
  duck(50.5, 10.3, 1.02, [111, 163, 216], [44, 92, 152]); duck(35, 13.5, 0.56, yellow, gold); duck(25, 13.5, 0.56, yellow, gold); duck(14.8, 13.5, 0.56, yellow, gold);
  thread((q) => { q.moveTo(1, 18); q.bezierCurveTo(20, 17.3, 40, 18.6, 68, 17.8); }, [84, 140, 96], 0.45, [1.9, 1]);
}, { w: 69, h: 20, k: 12, quality: 84 });

await paint("bb-chokdi", "button", (g) => {
  const c = 7, R = 5.6, { PI, cos, sin } = Math; g.lineCap = "round"; g.save(); g.shadowColor = "rgba(14,30,60,.55)"; g.shadowBlur = 12; g.shadowOffsetX = 4; g.shadowOffsetY = 9; g.fillStyle = "#b02a30"; g.beginPath(); g.arc(c, c, R, 0, 7); g.fill(); g.restore();
  const f = g.createLinearGradient(c - R, c - R, c + R, c + R); f.addColorStop(0, "#f07a70"); f.addColorStop(0.4, "#cf3b3b"); f.addColorStop(1, "#8f1b25"); g.fillStyle = f; g.beginPath(); g.arc(c, c, R, 0, 7); g.fill();
  const q = g.createLinearGradient(c - R, c - R, c + R, c + R); q.addColorStop(0, "#a3222b"); q.addColorStop(0.6, "#d04343"); q.addColorStop(1, "#ec756b"); g.fillStyle = q; g.beginPath(); g.arc(c, c, R * 0.74, 0, 7); g.fill(); g.fillStyle = "#c93a3b"; g.beginPath(); g.arc(c, c, R * 0.69, 0, 7); g.fill();
  for (let i = 0; i < 4; i++) { const a = PI / 4 + (i * PI) / 2, x = c + cos(a) * 1.55, y = c + sin(a) * 1.55; g.fillStyle = "#5d0f18"; g.beginPath(); g.arc(x, y, 0.72, 0, 7); g.fill(); }
  for (const k of [0, 1]) for (const o of [-0.3, 0, 0.3]) { const a = PI / 4 + (k * PI) / 2, x = cos(a) * 1.55, y = sin(a) * 1.55, dx = -sin(a) * o, dy = cos(a) * o; for (const [l, t, e] of [[0.42, "rgba(60,8,16,.5)", 0.14], [0.36, "#f3ead8", 0], [0.1, "#fff", -0.06]]) { g.strokeStyle = t; g.lineWidth = l; g.beginPath(); g.moveTo(c - x + dx + e, c - y + dy + e); g.lineTo(c + x + dx + e, c + y + dy + e); g.stroke(); } }
  g.strokeStyle = "rgba(255,255,255,.55)"; g.lineWidth = 0.35; g.beginPath(); g.arc(c, c, R * 0.88, PI * 1.05, PI * 1.45); g.stroke();
}, { w: 15, h: 16, k: 16, quality: 84 });

// red satin stitch, used as the fill of the live letters
await paint("bb-chokdi", "stitch", (g, K) => {
  g.fillStyle = "#b3262b"; g.fillRect(0, 0, 24, 24); K.seed(3); g.lineCap = "round";
  for (const dx of [-24, 0, 24]) { K.seed(3); for (let i = -40; i < 120; i++) { const y = i * 0.3 + K.rr(-0.04, 0.04), t = K.R(), c = [`rgb(${200 + t * 26},${42 + t * 26},${44 + t * 20})`, `rgba(255,${150 + t * 50},140,.5)`]; void y; const yy = (((i % 80) + 80) % 80) * 0.3; for (const oy of [-24, 0]) { const Y = yy + oy; g.strokeStyle = "rgba(96,10,20,.6)"; g.lineWidth = 0.1; g.beginPath(); g.moveTo(dx, Y + 0.14); g.lineTo(dx + 24, Y + 24.14); g.stroke(); g.strokeStyle = c[0]; g.lineWidth = 0.18; g.beginPath(); g.moveTo(dx, Y); g.lineTo(dx + 24, Y + 24); g.stroke(); g.strokeStyle = c[1]; g.lineWidth = 0.05; g.beginPath(); g.moveTo(dx, Y - 0.05); g.lineTo(dx + 24, Y + 23.95); g.stroke(); } } }
}, { w: 24, h: 24, k: 12, quality: 74 });
