// Art of the birth card "Yuvraj": a proclamation engraved in three inks. Two renders of a 3D crown (tone, mask) become swelling lines.
//   node scripts/render/birthcard/bb-yuvraj.mjs [crown|frame]
import sharp from "sharp";
import { mesh, paint } from "./bb-gubbaro.kit.mjs";

const art = "public/templates/birthcard/bb-yuvraj/", tmp = "test-results/birthcard/c/art/", only = process.argv[2];
if (!only || only === "crown") {
  await mesh("bb-yuvraj", "tone", { W: 2160, N: 40, out: `${tmp}yuvraj-tone.webp`, quality: 95 }); await mesh("bb-yuvraj", "mask", { W: 2160, N: 12, out: `${tmp}yuvraj-mask.webp`, quality: 95 });
  const read = async (f, blur) => { let i = sharp(f).ensureAlpha(); if (blur) i = i.blur(blur); return i.raw().toBuffer({ resolveWithObject: true }); };
  const { data: t, info } = await read(`${tmp}yuvraj-tone.webp`), { data: m } = await read(`${tmp}yuvraj-mask.webp`), { data: soft } = await read(`${tmp}yuvraj-tone.webp`, 9);
  const { width: W, height: H } = info, o = Buffer.alloc(W * H * 4), u = 21.6, cl = (x) => Math.min(1, Math.max(0, x));
  const line = (phase, pitch, d) => { const f = Math.abs((((phase / pitch) % 1) + 1) % 1 - 0.5) * pitch * u; return cl(d * pitch * u * 0.5 - f + 0.5); }; // f in px from the middle of the line
  for (let y = 9; y < H - 9; y++) for (let x = 9; x < W - 9; x++) {
    const i = (y * W + x) * 4, a = t[i + 3] / 255; if (a < 0.02) continue;
    const gold = m[i] / 255 > 0.5, l = t[i] / 255, s = soft[i] / 255, X = x / u, Y = y / u, d = cl(1.12 - l * 1.3);
    let k = gold ? line(Y * 0.97 + X * 0.1 + s * 1.1, 0.5, 0.1 + d * 0.95) : line(Y * 0.9 + 2.8 * s + 0.9 * Math.sin(X * 0.16 + 0.6), 0.52, 0.16 + d * 0.9);
    if (d > 0.36) k = Math.max(k, line(X * 0.8 - Y * 0.6 + s * 1.5, 0.5, (d - 0.36) * 1.3));
    const g = (p, b) => Math.hypot(p[i + 4 * b] - p[i - 4 * b], p[i + 4 * b * W] - p[i - 4 * b * W]) / 255, al = Math.hypot(t[i + 11] - t[i - 5], t[i + 8 * W + 3] - t[i - 8 * W + 3]) / 255;
    k = Math.max(k, cl(al * 1.6), cl(g(m, 2) * 1.5), cl(g(t, 2) * 4.2 - 0.42));
    const c = gold ? [138, 92, 22] : [140, 47, 57]; o[i] = c[0]; o[i + 1] = c[1]; o[i + 2] = c[2]; o[i + 3] = Math.round(255 * cl(k) * a);
  }
  const r = await sharp(o, { raw: { width: W, height: H, channels: 4 } }).resize(840).webp({ quality: 60, alphaQuality: 62, effort: 6 }).toFile(`${art}crown.webp`); console.log("crown", r.width, r.height, r.size >> 10, "KB");
}
await paint("bb-yuvraj", "frame", (g, K) => {
  const PI = Math.PI, { cos, sin } = Math, navy = "#1f3b5c", gold = "#a87420", red = "#8c2f39"; g.lineCap = g.lineJoin = "round";
  g.fillStyle = "#f4e9d2"; g.fillRect(0, 0, 100, 200);
  for (let i = 0; i < 70; i++) K.glow(g, K.rr(0, 100), K.rr(0, 200), K.rr(12, 36), K.R() > 0.5 ? "255,250,232" : "222,196,148", 0.1);
  // fine guilloche ground inside the frame
  g.lineWidth = 0.07; for (let i = 0; i < 44; i++) { g.strokeStyle = "rgba(168,116,32,.17)"; g.beginPath(); for (let y = 13; y <= 187; y += 0.8) { const x = 50 + (i - 21.5) * 1.72 + 3.2 * sin(y * 0.11 + i * 0.42) * cos(y * 0.031 + i * 0.13); if (y === 13) g.moveTo(x, y); else g.lineTo(x, y); } g.stroke(); }
  const rect = (i, w, c) => { g.strokeStyle = c; g.lineWidth = w; g.strokeRect(i, i, 100 - 2 * i, 200 - 2 * i); };
  rect(3, 0.9, navy); rect(4.3, 0.2, navy); rect(12.4, 0.2, navy); rect(13.3, 0.55, gold);
  // mango leaf: outline, midrib and hatching that swells on the shaded half
  const leaf = (x, y, a, L, B, c) => { g.save(); g.translate(x, y); g.rotate(a); g.strokeStyle = c; const w = (t) => B * sin(PI * t ** 0.72) * (1 - 0.18 * t), e = (k) => { g.beginPath(); g.moveTo(0, 0); for (let t = 0; t <= 1.001; t += 0.04) g.lineTo(t * L, k * w(t)); g.lineTo(L * 1.07, 0); }; g.fillStyle = "#f4e9d2"; e(1); g.fill(); e(-1); g.fill(); g.lineWidth = 0.2; e(1); g.stroke(); e(-1); g.stroke(); g.lineWidth = 0.17; g.beginPath(); g.moveTo(0, 0); g.lineTo(L * 1.03, 0); g.stroke();
    for (let t = 0.06; t < 0.95; t += 0.055) for (const k of [1, -1]) { const q = w(Math.min(1, t + 0.12)); g.lineWidth = k > 0 ? 0.2 : 0.09; g.beginPath(); g.moveTo(t * L, 0); g.quadraticCurveTo((t + 0.05) * L, k * q * 0.5, (t + 0.12) * L, k * q * (k > 0 ? 0.94 : 0.8)); g.stroke(); if (k > 0) { g.beginPath(); g.moveTo((t + 0.03) * L, 0); g.lineTo((t + 0.1) * L, q * 0.62); g.stroke(); } } g.restore(); };
  const bud = (x, y, a, r) => { g.save(); g.translate(x, y); g.rotate(a); for (const q of [-0.62, 0.62, 0]) { g.save(); g.rotate(q); g.fillStyle = "#f4e9d2"; g.strokeStyle = red; g.lineWidth = 0.2; g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(r * 0.75, -r * 0.45, r * 0.5, -r * 1.2, 0, -r * 1.6); g.bezierCurveTo(-r * 0.5, -r * 1.2, -r * 0.75, -r * 0.45, 0, 0); g.fill(); g.stroke(); g.lineWidth = 0.1; for (let i = -3; i <= 3; i++) { g.beginPath(); g.moveTo(0, -r * 0.1); g.quadraticCurveTo(i * r * 0.13, -r * 0.7, i * r * 0.05, -r * (1.35 - 0.05 * i * i)); g.stroke(); } g.restore(); } g.restore(); };
  const run = (len, n, place) => { for (let i = 0; i < n; i++) place((i + 0.5) * (len / n) - len / 2); };
  // leaves run from the middle of each side to the corners; a lotus bud sits between every two pairs
  for (const sx of [0, 1]) { g.save(); g.translate(sx ? 91.65 : 8.35, 100); if (sx) g.scale(-1, 1); g.strokeStyle = navy; g.lineWidth = 0.25; g.beginPath(); g.moveTo(0, -82); g.lineTo(0, 82); g.stroke(); run(160, 30, (p) => { if (Math.abs(p) < 4) return; const a = p < 0 ? -0.72 : 0.72; leaf(0, p, a, 4.5, 1.25, navy); leaf(0, p, PI - a, 4.5, 1.25, navy); }); run(160, 30, (p) => { if (Math.abs(p) > 7 && Math.round(Math.abs(p) / 5.333) % 2) bud(0, p + (p < 0 ? 0.2 : -0.2), p < 0 ? 0 : PI, 1.75); }); g.restore(); }
  for (const sy of [0, 1]) { g.save(); g.translate(50, sy ? 191.65 : 8.35); if (sy) g.scale(1, -1); g.strokeStyle = navy; g.lineWidth = 0.25; g.beginPath(); g.moveTo(-34, 0); g.lineTo(34, 0); g.stroke(); run(66, 12, (p) => { if (Math.abs(p) < 4) return; for (const k of [1, -1]) leaf(p, 0, p < 0 ? PI + k * 0.85 : k * 0.85, 4.5, 1.25, navy); }); run(66, 12, (p) => { if (Math.abs(p) > 7 && Math.round(Math.abs(p) / 5.5) % 2) bud(p, 0, p < 0 ? -PI / 2 : PI / 2, 1.75); }); g.restore(); }
  // open lotus on the corners and in the middle of the sides
  const lotus = (x, y, r) => { g.save(); g.translate(x, y); g.fillStyle = "#f4e9d2"; g.beginPath(); g.arc(0, 0, r * 1.04, 0, 7); g.fill(); for (const [n, L, B, c, o] of [[12, 1, 0.24, navy, 0], [12, 0.78, 0.2, red, 0.5], [8, 0.52, 0.18, gold, 0]]) for (let i = 0; i < n; i++) { g.save(); g.rotate(((i + o) / n) * 2 * PI); leaf(r * 0.12, 0, 0, r * L * 0.83, r * B * 0.7, c); g.restore(); } g.fillStyle = "#f4e9d2"; g.strokeStyle = gold; g.lineWidth = 0.25; g.beginPath(); g.arc(0, 0, r * 0.2, 0, 7); g.fill(); g.stroke(); g.fillStyle = gold; for (let i = 0; i < 7; i++) { g.beginPath(); g.arc(i ? cos(i) * r * 0.11 : 0, i ? sin(i) * r * 0.11 : 0, r * 0.03, 0, 7); g.fill(); } g.restore(); };
  for (const x of [8.35, 91.65]) { for (const y of [8.35, 191.65]) { g.fillStyle = "#f4e9d2"; g.fillRect(x - 5, y - 5, 10, 10); g.strokeStyle = navy; g.lineWidth = 0.45; g.strokeRect(x - 5.35, y - 5.35, 10.7, 10.7); lotus(x, y, 4.7); } lotus(x, 100, 4.6); }
  for (const y of [8.35, 191.65]) lotus(50, y, 4.6);
  K.grain(g, 0.035);
}, { quality: 62 });
