// Art of the birth card "Pagla": a hospital record card on a striped flannel blanket, two inked footprints, a steel paper clip.
//   node scripts/render/birthcard/bb-pagla.mjs [out folder]
import { mesh, paint } from "./bb-pagla.kit.mjs";
const dir = process.argv[2] ?? "public/templates/birthcard/bb-pagla";

function bg(g, K) {
  const { rr, fbm, noise, grain } = K, { sin, abs } = Math;
  // flannel blanket, seen at the edges only
  g.fillStyle = "#e9e3d6"; g.fillRect(0, 0, 100, 200);
  const st = [["#5f83b8", 3.2], ["#e9e3d6", 1], ["#5f83b8", 0.8], ["#e9e3d6", 5], ["#c9685c", 1.4], ["#e9e3d6", 5]];
  let y = -2; for (let i = 0; y < 200; i++) { const [c, h] = st[i % st.length]; g.fillStyle = c; for (let x = -1; x < 100; x += 0.5) g.fillRect(x, y + 0.3 * sin(x * 0.11) + rr(-0.05, 0.05), 0.55, h); y += h; }
  grain(g, 0.1, (px, py) => 0.9 + 0.1 * sin(px * 1.05) * sin(py * 1.05) + 0.16 * (fbm(px * 0.01, py * 0.01) - 0.5) + 0.16 * (noise(px * 0.3, py * 0.06) - 0.5));
  // the card
  const card = () => { g.beginPath(); g.roundRect(3.4, 3.6, 93.2, 192.6, 2.4); };
  for (const [b, o, a] of [[2.6, 1.5, 0.34], [0.7, 0.4, 0.4]]) { g.save(); g.filter = `blur(${b * 10.8}px)`; g.fillStyle = `rgba(52,38,26,${a})`; g.translate(o * 0.7, o); card(); g.fill(); g.restore(); }
  g.save(); card(); g.clip(); g.fillStyle = "#f4efdf"; g.fillRect(0, 0, 100, 200);
  for (let i = 0; i < 2600; i++) { g.strokeStyle = `rgba(${i % 3 ? "150,128,88" : "255,255,250"},${rr(0.05, 0.16)})`; g.lineWidth = rr(0.03, 0.09); const a = rr(0, 7), x = rr(0, 100), y = rr(0, 200), l = rr(0.5, 2.4); g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a) * l, y + sin(a) * l, x + Math.cos(a + 0.7) * l * 1.6, y + sin(a + 0.7) * l * 1.6); g.stroke(); }
  const e = g.createRadialGradient(44, 90, 50, 50, 100, 122); e.addColorStop(0, "rgba(190,160,105,0)"); e.addColorStop(1, "rgba(170,136,80,.30)"); g.fillStyle = e; g.fillRect(0, 0, 100, 200);
  // an old fold across the middle
  const f = g.createLinearGradient(0, 97, 0, 103); [[0, "rgba(120,95,50,0)"], [0.46, "rgba(120,95,50,.10)"], [0.5, "rgba(95,72,36,.26)"], [0.52, "rgba(255,255,245,.75)"], [0.62, "rgba(255,255,245,.25)"], [1, "rgba(255,255,245,0)"]].forEach((q) => f.addColorStop(...q)); g.fillStyle = f; g.fillRect(0, 97, 100, 6);
  // printed edge line and filing holes
  g.strokeStyle = "rgba(39,75,143,.62)"; g.lineWidth = 0.28; g.beginPath(); g.roundRect(5.6, 5.8, 88.8, 188.2, 1.2); g.stroke();
  grain(g, 0.045, (px, py) => 1 + 0.05 * (fbm(px * 0.02, py * 0.02) - 0.5));
  g.restore(); g.strokeStyle = "rgba(255,255,250,.9)"; g.lineWidth = 0.14; card(); g.stroke(); void abs;
}

/** Both prints, on a clear ground. 84 x 95 units. */
function feet(g, K, W) {
  const { fbm, noise } = K, k = W / 84, { PI, sin, cos, hypot, min, max } = Math, H = g.canvas.height;
  const mask = new OffscreenCanvas(W, H), m = mask.getContext("2d", { willReadFrequently: true }), put = [];
  const foot = (cx, cy, rot, flip) => {
    const o = { cx, cy, rot, flip, pads: [] }; put.push(o);
    m.save(); m.scale(k, k); m.translate(cx, cy); m.rotate(rot); m.scale(flip, 1); m.fillStyle = "#000";
    m.beginPath(); m.moveTo(-12.6, -19); m.bezierCurveTo(-8, -25.5, 8, -24, 13.4, -15.6); m.bezierCurveTo(17, -9.4, 13.6, -2, 11.6, 6); m.bezierCurveTo(9.8, 14, 11.6, 22, 11, 29); m.bezierCurveTo(10, 38.4, -7.6, 39.4, -9.4, 30); m.bezierCurveTo(-10.6, 23, -7, 14, -8.8, 4); m.bezierCurveTo(-10.4, -4, -17.4, -11, -12.6, -19); m.closePath(); m.fill();
    for (const [x, y, a, b, r] of [[-10.9, -30.4, 5, 6.5, -0.16], [-1.5, -32.4, 3.1, 4.3, 0], [5, -30.2, 2.8, 3.8, 0.16], [10.6, -26.4, 2.6, 3.3, 0.32], [15, -21, 2.4, 2.9, 0.5]]) { m.beginPath(); m.ellipse(x, y, a, b, r, 0, 7); m.fill(); }
    m.restore();
  };
  foot(24, 42, -0.11, 1); foot(60.5, 49, 0.1, -1);
  const soft = new OffscreenCanvas(W, H), s = soft.getContext("2d", { willReadFrequently: true }); s.filter = `blur(${1.15 * k}px)`; s.drawImage(mask, 0, 0);
  const a = m.getImageData(0, 0, W, H).data, b = s.getImageData(0, 0, W, H).data, im = new ImageData(W, H), d = im.data;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = (y * W + x) * 4; if (!b[i + 3]) continue; const X = x / k, Y = y / k, o = put[X < 42 ? 0 : 1];
    const c = cos(-o.rot), n = sin(-o.rot), dx = X - o.cx, dy = Y - o.cy, u = (dx * c - dy * n) * o.flip, v = dx * n + dy * c;
    const edge = b[i + 3] / 255 + (fbm(X * 1.7, Y * 1.7) - 0.5) * 0.3; let q = min(1, max(0, (edge - 0.4) * 7)); // worn edge
    // skin ridges: whorls on the pads and the ball, arcs over the heel
    let r; if (v < -23.5) { const t = [[-10.9, -30], [-1.5, -32], [5, -30], [10.6, -26.4], [15, -21]].reduce((z, [p, l]) => { const e = hypot(u - p, v - l); return e < z ? e : z; }, 99); r = t; } else r = v < 2 ? hypot((u + 4) * 0.8, v + 12) : v > 20 ? hypot(u * 0.7, v - 40) : v + 0.045 * u * u;
    const line = 0.5 + 0.5 * sin((r + 1.5 * fbm(u * 0.22 + 9, v * 0.22)) * 2 * PI / 0.78), press = 0.62 + 0.75 * (fbm(u * 0.14 + 3, v * 0.14 + 30) - 0.5) + 0.24 * (1 - b[i + 3] / 255);
    q *= min(1, max(0, 0.34 + press * 0.8 - line * line * (0.72 - 0.3 * press)));
    // three creases and the dry hollow of the arch
    for (const [p, l, s1] of [[-13.5, 0.2, 0.5], [-4, -0.16, 0.34], [13, 0.07, 0.4], [21, -0.05, 0.28]]) { const e = Math.abs(v - p - l * u - 1.3 * sin(u * 0.28 + p)) + 1.1 * (noise(u * 0.6, v * 0.6) - 0.3); if (e < s1) q *= 0.16 + 0.5 * e / s1; }
    q *= 1 - 0.62 * max(0, 1 - hypot((u + 7.5) / 5.4, (v - 9) / 11)); q *= 0.84 + 0.3 * noise(X * 9, Y * 9); if (noise(X * 5.2 + 40, Y * 5.2) > 0.9) q *= 0.3;
    const z = min(1, max(0, q)); d[i] = 32 - 10 * z; d[i + 1] = 68 - 18 * z; d[i + 2] = 140 - 18 * z; d[i + 3] = 250 * min(1, z * 1.12); void a;
  }
  g.setTransform(1, 0, 0, 1, 0, 0); g.putImageData(im, 0, 0);
}
/** Worn rubber: a mask for the stamped words, which are live text. */
function wear(g, K, W) { const im = g.createImageData(W, g.canvas.height); for (let y = 0; y < g.canvas.height; y++) for (let x = 0; x < W; x++) { const q = K.fbm(x * 0.045, y * 0.06) + 0.35 * K.noise(x * 0.4, y * 0.4); im.data[(y * W + x) * 4 + 3] = q > 0.93 ? 150 : q > 0.84 ? 215 : 255; } g.setTransform(1, 0, 0, 1, 0, 0); g.putImageData(im, 0, 0); }

const only = process.argv[3];
if (!only || only === "bg") await paint("", bg, { out: `${dir}/bg.webp`, quality: 74 });
if (!only || only === "feet") await paint("", feet, { W: 600, H: 690, out: `${dir}/feet.webp`, quality: 55 });
if (!only) await paint("", wear, { W: 240, H: 120, out: `${dir}/wear.webp`, quality: 60 });
if (!only || only === "clip") await mesh("bb-pagla", { W: 150, N: 48, out: `${dir}/clip.webp`, quality: 86 });
