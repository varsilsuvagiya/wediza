// Art of the birth card "Udaan": a printed ticket with a perforated stub on teal board, a postmark without words, and a tin aeroplane (bb-udaan.scene.js).
//   node scripts/render/birthcard/bb-udaan.mjs [out folder] [all|ticket|mark|plane]
import { mesh, paint } from "./bb-pagla.kit.mjs";
const dir = process.argv[2] ?? "public/templates/birthcard/bb-udaan", only = process.argv[3] ?? "all";

function ticket(g, K, W) {
  const { rr, fbm, noise } = K, k = W / 100, { sin, cos, PI } = Math, PERF = 142, L = 4.6, R = 95.4, T = 5, B = 195, HEAD = 31;
  g.fillStyle = "#3c7a89"; g.fillRect(0, 0, 100, 200); const v = g.createLinearGradient(0, 0, 100, 200); v.addColorStop(0, "rgba(140,200,210,.28)"); v.addColorStop(1, "rgba(5,35,48,.34)"); g.fillStyle = v; g.fillRect(0, 0, 100, 200);
  const shape = () => { const q = new Path2D(), r = 2.6, n = 3; q.moveTo(L + r, T); q.lineTo(R - r, T); q.arc(R - r, T + r, r, -PI / 2, 0); q.lineTo(R, PERF - n); q.arc(R, PERF, n, -PI / 2, PI / 2, true); q.lineTo(R, B - r); q.arc(R - r, B - r, r, 0, PI / 2); q.lineTo(L + r, B); q.arc(L + r, B - r, r, PI / 2, PI); q.lineTo(L, PERF + n); q.arc(L, PERF, n, PI / 2, -PI / 2, true); q.lineTo(L, T + r); q.arc(L + r, T + r, r, PI, 1.5 * PI); q.closePath(); return q; }, sh = shape();
  for (const [b, o, a] of [[2.6, 1.9, 0.36], [0.6, 0.45, 0.42]]) { g.save(); g.filter = `blur(${b * k}px)`; g.translate(o * 0.7, o); g.fillStyle = `rgba(6,28,38,${a})`; g.fill(sh); g.restore(); }
  g.save(); g.clip(sh); g.fillStyle = "#f6f1e4"; g.fillRect(0, 0, 100, 200);
  // safety pattern: fine waves that open into a rose behind the title
  g.lineWidth = 0.075; for (let i = 0; i < 74; i++) { g.strokeStyle = i % 2 ? "rgba(60,122,137,.30)" : "rgba(200,64,28,.17)"; g.beginPath(); for (let x = 0; x <= 100; x += 0.5) { const y = HEAD + i * 2.28 + 1.5 * sin(x * 0.16 + i * 0.5) + 0.9 * sin(x * 0.37 - i * 0.33); g.lineTo(x, y); } g.stroke(); }
  // header block, slightly uneven ink
  g.fillStyle = "#c03a17"; g.fillRect(0, 0, 100, HEAD); g.fillStyle = "#1d2a35"; g.fillRect(0, HEAD, 100, 0.8);
  g.save(); g.beginPath(); g.rect(0, 0, 100, HEAD); g.clip(); g.strokeStyle = "rgba(255,225,190,.13)"; g.lineWidth = 0.16; for (let r = 4; r < 90; r += 1.9) { g.beginPath(); g.arc(96, 34, r, 0, 7); g.stroke(); } g.restore();
  // perforation: small round holes that show the board, torn fibres between them
  for (let x = L + 5.2; x < R - 4; x += 2.05) { g.fillStyle = "#2b6271"; g.beginPath(); g.arc(x, PERF, 0.52, 0, 7); g.fill(); g.strokeStyle = "rgba(20,40,50,.5)"; g.lineWidth = 0.14; g.beginPath(); g.arc(x, PERF, 0.52, PI, 1.8 * PI); g.stroke(); g.strokeStyle = "rgba(255,255,255,.9)"; g.beginPath(); g.arc(x, PERF, 0.58, 0.1, 0.9 * PI); g.stroke(); }
  const f = g.createLinearGradient(0, PERF - 4, 0, PERF + 4); [[0, "rgba(80,60,30,0)"], [0.48, "rgba(80,60,30,.13)"], [0.52, "rgba(255,255,255,.35)"], [1, "rgba(255,255,255,0)"]].forEach((q) => f.addColorStop(...q)); g.fillStyle = f; g.fillRect(0, PERF - 4, 100, 8);
  g.restore(); g.strokeStyle = "rgba(255,255,255,.65)"; g.lineWidth = 0.14; g.stroke(sh);
  K.grain(g, 0.05, (x, y) => 1 + 0.07 * (fbm(x * 0.014, y * 0.014) - 0.5) + (y < HEAD * 10.8 ? 0.1 * (noise(x * 0.25, y * 0.25) - 0.5) : 0)); void rr; void cos;
}
/** Postmark: two rings, a small aeroplane, wavy lines. 100 x 60, clear ground. */
function mark(g, K, W) {
  const { noise } = K, { sin, cos, PI } = Math, c = "#2c6675"; g.strokeStyle = g.fillStyle = c; g.lineCap = "round";
  for (const [r, w] of [[27, 1.7], [23.4, 0.7], [13.6, 0.7]]) { g.lineWidth = w; g.beginPath(); g.arc(30, 30, r, 0, 7); g.stroke(); }
  for (let i = 0; i < 24; i++) { const a = i / 24 * 2 * PI; if (i % 2) { g.beginPath(); g.arc(30 + cos(a) * 18.5, 30 + sin(a) * 18.5, 0.85, 0, 7); g.fill(); } else { g.lineWidth = 0.9; g.beginPath(); g.moveTo(30 + cos(a) * 16.4, 30 + sin(a) * 16.4); g.lineTo(30 + cos(a) * 20.6, 30 + sin(a) * 20.6); g.stroke(); } }
  g.save(); g.translate(30, 30); g.rotate(PI / 4); g.beginPath(); g.moveTo(0, -10); g.quadraticCurveTo(1.7, -8.4, 1.7, -4); g.lineTo(9.6, 1.6); g.lineTo(9.6, 3.6); g.lineTo(1.7, 1.4); g.lineTo(1.2, 6.4); g.lineTo(3.8, 8.6); g.lineTo(3.8, 10); g.lineTo(0, 9); g.lineTo(-3.8, 10); g.lineTo(-3.8, 8.6); g.lineTo(-1.2, 6.4); g.lineTo(-1.7, 1.4); g.lineTo(-9.6, 3.6); g.lineTo(-9.6, 1.6); g.lineTo(-1.7, -4); g.quadraticCurveTo(-1.7, -8.4, 0, -10); g.fill(); g.restore();
  g.lineWidth = 1.2; for (let i = 0; i < 6; i++) { g.beginPath(); for (let x = 59; x < 98; x += 0.5) g.lineTo(x - Math.abs(i - 2.5) * 0.8, 15 + i * 6 + 1.6 * sin(x * 0.42)); g.stroke(); }
  const im = g.getImageData(0, 0, W, g.canvas.height), d = im.data; for (let y = 0; y < g.canvas.height; y++) for (let x = 0; x < W; x++) { const q = K.fbm(x * 0.03, y * 0.03) + 0.5 * noise(x * 0.45, y * 0.45); d[(y * W + x) * 4 + 3] *= q > 1.02 ? 0.12 : q > 0.88 ? 0.55 : 0.86; } g.putImageData(im, 0, 0);
}
if (only === "all" || only === "ticket") await paint("", ticket, { out: `${dir}/ticket.webp`, quality: 70 });
if (only === "all" || only === "mark") await paint("", mark, { W: 380, H: 228, out: `${dir}/mark.webp`, quality: 70 });
if (only === "all" || only === "plane") await mesh("bb-udaan", { W: 620, N: 64, quality: 84, out: `${dir}/plane.webp` });
