// Art of the grand opening card "Nagada": two kettle drums as a three-ink poster, vermilion, indigo and marigold.
//   node scripts/render/bizcard/go-nagada.mjs [width=1080] [0] [out]
import { argv, paint } from "./go-shutter.kit.mjs";

function draw(g, K) {
  const PI = Math.PI, V = "#d93a1e", V2 = "#b92713", I = "#1a2560", I2 = "#101845", C = "#f8e6c0", Y = "#f4a91f", Y2 = "#c97a10";
  g.fillStyle = V; g.fillRect(0, 0, 100, 200);
  // the beat: wedges that burst from the skin
  const O = [47, 90]; for (let i = 0; i < 26; i++) { const a = ((i + 0.5) / 26) * 2 * PI, d = 0.052 + 0.02 * (i % 3); g.fillStyle = i % 2 ? V2 : "#e5502c"; g.beginPath(); g.moveTo(...O); g.lineTo(O[0] + Math.cos(a - d) * 190, O[1] + Math.sin(a - d) * 190); g.lineTo(O[0] + Math.cos(a + d) * 190, O[1] + Math.sin(a + d) * 190); g.fill(); }
  const el = (x, y, a, b, t = 0, s = 0, e = 2 * PI) => { g.beginPath(); g.ellipse(x, y, a, b, t, s, e); };
  const dots = (test, step, size, c) => { g.fillStyle = c; for (let y = 0; y < 200; y += step) for (let x = ((y / step) % 2) * step * 0.5; x < 100; x += step) { const s = size(x, y); if (s > 0.02 && test(x, y)) { g.beginPath(); g.arc(x, y, s * step * 0.5, 0, 7); g.fill(); } } };

  /** x, y: middle of the skin. A bowl under it with rope lacing, all in flat inks; shade in halftone dots. */
  const drum = (x, y, rx, ry, h, body, body2) => {
    const bowl = () => { g.beginPath(); g.moveTo(x - rx, y); g.bezierCurveTo(x - rx * 1.0, y + h * 0.55, x - rx * 0.62, y + h * 0.94, x - rx * 0.34, y + h); g.quadraticCurveTo(x, y + h * 1.045, x + rx * 0.34, y + h); g.bezierCurveTo(x + rx * 0.62, y + h * 0.94, x + rx, y + h * 0.55, x + rx, y); g.closePath(); };
    bowl(); g.fillStyle = body; g.fill(); g.save(); bowl(); g.clip();
    dots(() => true, 1.25, (u, v) => { const k = (u - x) / rx, q = Math.max(0, k * 0.9 - 0.02) + Math.max(0, -k - 0.72) + Math.max(0, (v - y) / h - 0.62) * 0.9; return Math.min(1.25, q * 1.35); }, body2);
    // light along the left shoulder
    g.fillStyle = "rgba(255,255,255,.16)"; g.beginPath(); g.moveTo(x - rx * 0.86, y + ry * 0.3); g.bezierCurveTo(x - rx * 0.84, y + h * 0.5, x - rx * 0.56, y + h * 0.84, x - rx * 0.4, y + h * 0.95); g.bezierCurveTo(x - rx * 0.62, y + h * 0.8, x - rx * 0.78, y + h * 0.5, x - rx * 0.76, y + ry * 0.4); g.fill();
    // lacing: a zigzag of rope from the hoop to the foot ring
    const n = 11, top = (i) => { const a = PI - (i / n) * PI; return [x + Math.cos(a) * rx * 0.985, y + Math.sin(a) * ry * 1.1 + 2.6]; }, low = (i) => { const a = PI - (i / n) * PI; return [x + Math.cos(a) * rx * 0.42, y + h * 0.86 + Math.sin(a) * ry * 0.3]; };
    for (const [c, w, o] of [[I2, 1.7, 0.45], [Y, 1.05, 0], ["#ffd989", 0.32, -0.22]]) { g.strokeStyle = c; g.lineWidth = w; g.lineJoin = "round"; g.beginPath(); for (let i = 0; i <= n; i++) { const [a, b] = top(i), [p, q] = low(Math.min(n, i + 0.5)); g.lineTo(a + o, b); g.quadraticCurveTo((a * 1.08 + p * 0.92) / 2 + (a - x) * 0.13 + o, (b + q) / 2, p + o, q); if (i < n) { const [c1, d1] = top(i + 1); g.quadraticCurveTo((c1 * 1.08 + p * 0.92) / 2 + (c1 - x) * 0.13 + o, (d1 + q) / 2, c1 + o, d1); } } g.stroke(); }
    for (const [dy, w, c] of [[h * 0.865, 3.1, I2], [h * 0.86, 2.3, C], [h * 0.86, 0.7, V]]) { g.strokeStyle = c; g.lineWidth = w; el(x, y + dy, rx * 0.455, ry * 0.3, 0, 0, PI); g.stroke(); }
    g.restore();
    // hoop: dark line, gold braid, skin
    el(x, y + 2.3, rx + 1.9, ry + 1.9); g.fillStyle = I2; g.fill(); el(x, y + 1.1, rx + 1.7, ry + 1.7); g.fillStyle = Y2; g.fill(); el(x, y, rx + 1.7, ry + 1.7); g.fillStyle = Y; g.fill();
    for (let i = 0; i < 84; i++) { const a = (i / 84) * 2 * PI, u = x + Math.cos(a) * (rx + 0.3), v = y + Math.sin(a) * (ry + 0.3), t = a + 0.9; g.strokeStyle = i % 2 ? V2 : "#ffe2a0"; g.lineWidth = 0.55; g.beginPath(); g.moveTo(u - Math.cos(t) * 1.15, v - Math.sin(t) * 0.9); g.lineTo(u + Math.cos(t) * 1.15, v + Math.sin(t) * 0.9); g.stroke(); }
    el(x, y, rx - 1.4, ry - 1.3); g.fillStyle = I2; g.fill(); el(x, y + 0.3, rx - 2, ry - 1.9); g.fillStyle = C; g.fill();
    g.save(); el(x, y + 0.3, rx - 2, ry - 1.9); g.clip(); dots(() => true, 1.1, (u, v) => { const k = Math.hypot((u - x) / rx, (v - y) / ry); return Math.max(0, (k - 0.8) * 3.4 + ((u - x) / rx) * 0.3) * 0.8; }, "#ecb978"); el(x, y + 0.3, rx - 5.2, ry - 4.2); g.strokeStyle = "rgba(201,122,16,.55)"; g.lineWidth = 0.35; g.stroke(); g.restore();
  };
  const ground = 152; g.fillStyle = I; g.beginPath(); g.moveTo(0, ground - 3); g.quadraticCurveTo(50, ground - 11, 100, ground - 3); g.lineTo(100, 200); g.lineTo(0, 200); g.fill();
  drum(95, 66, 27, 15, 62, V2, "#7d170a"); // the smaller one behind, its bowl in the red of the poster
  g.fillStyle = I2; el(50, 151, 31, 5); g.fill();
  drum(45, 90, 40, 23.5, 62, I, I2);

  // sticks: turned wood, rag-wound heads; lines show the blow
  const stick = (x0, y0, x1, y1, r) => { const a = Math.atan2(y1 - y0, x1 - x0), L = Math.hypot(x1 - x0, y1 - y0); g.save(); g.translate(x1, y1); g.rotate(a); const body = (o) => { g.beginPath(); g.moveTo(-L, -1.1 - o); g.lineTo(-r, -0.85 - o); g.lineTo(-r, 0.85 + o); g.lineTo(-L, 1.1 + o); g.fill(); }; g.fillStyle = I2; body(0.55); g.fillStyle = "#e7a24a"; body(0); g.fillStyle = "#8c4512"; g.beginPath(); g.moveTo(-L, 0.35); g.lineTo(-r, 0.25); g.lineTo(-r, 0.9); g.lineTo(-L, 1.1); g.fill(); for (let i = 0; i < 3; i++) { g.fillStyle = [V, C, V][i]; g.fillRect(-L * 0.42 + i * 1.5, -1.05, 1.1, 2.1); }
    g.fillStyle = I2; el(0, 0, r * 1.3 + 0.5, r + 0.5); g.fill(); g.fillStyle = C; el(0, 0, r * 1.3, r); g.fill(); g.save(); el(0, 0, r * 1.3, r); g.clip(); for (let i = -4; i < 5; i++) { g.strokeStyle = i % 2 ? V : I; g.lineWidth = 0.5; g.beginPath(); g.moveTo(i * r * 0.4 - 1.4, -r); g.lineTo(i * r * 0.4 + 1.4, r); g.stroke(); } g.restore(); g.restore();
    g.strokeStyle = C; g.lineWidth = 0.75; g.lineCap = "round"; for (const d of [-1.15, -0.6, 0.6, 1.15]) { const q = a + PI + d; g.beginPath(); g.moveTo(x1 + Math.cos(q) * (r + 2.4), y1 + Math.sin(q) * (r + 2.4)); g.lineTo(x1 + Math.cos(q) * (r + 6), y1 + Math.sin(q) * (r + 6)); g.stroke(); } g.lineCap = "butt"; };
  stick(-6, 41, 20, 73, 3); stick(106, 33, 63, 70.5, 3);
  // folk border along the ground
  for (let x = -2; x < 104; x += 5) { const y = ground - 3 - 8 * (1 - ((x - 50) / 50) ** 2) * 0.5; if (x > 15 && x < 76) continue; g.fillStyle = Y; g.beginPath(); g.moveTo(x - 2.5, y + 5.4); g.lineTo(x, y + 1.8); g.lineTo(x + 2.5, y + 5.4); g.fill(); g.fillStyle = V; g.beginPath(); g.arc(x, y + 7.4, 0.8, 0, 7); g.fill(); }
  // ink that did not quite cover
  K.seed(5); K.grain(g, 0.06, (x, y) => { const n = K.fbm(x * 0.055, y * 0.055), q = K.noise(x * 0.5, y * 0.5); return 0.965 + 0.06 * n + (q > 0.93 && n > 0.5 ? 0.1 : 0); });
}
const { W, out } = argv(1080); await paint("go-nagada", draw, { W, out, quality: 80 });
