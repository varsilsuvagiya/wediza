// Art of the birth card "Parikatha": old paper with a painted vine on two sides, and the picture in the square.
//   node scripts/render/birthcard/bb-parikatha.mjs [page|square] [quick]
import { paint } from "./bb-satrangi.kit.mjs";

/** Brushes of the miniature painter, sent to the page as text. Every shape is filled, shaded with fine strokes and closed with an ink line. */
function brushes(g, K) {
  const { PI, sin, cos } = Math, INK = "#3a1d12", B = {};
  const poly = (pts) => { g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); };
  const shade = (c, k) => { const v = c[0] === "#" ? [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)) : c.match(/\d+/g).map(Number); return `rgb(${v.map((a) => Math.round(k > 0 ? a + (255 - a) * k : a * (1 + k))).join()})`; };
  B.at = (x, y, a, k, f) => { g.save(); g.translate(x, y); g.rotate(a); if (Array.isArray(k)) g.scale(...k); else g.scale(k, k); f(); g.restore(); };
  B.leaf = (x, y, a, l, w, c, bend = 0.15) => B.at(x, y, a, l, () => {
    const q = w / l, L = [], R = []; for (let i = 0; i <= 24; i++) { const t = i / 24, r = q * sin(PI * t ** 0.72) * (1 - 0.15 * t), yy = bend * sin(PI * t); L.push([t, yy - r]); R.push([t, yy + r]); }
    const f = g.createLinearGradient(0, -q, 0, q); f.addColorStop(0, shade(c, 0.28)); f.addColorStop(0.5, c); f.addColorStop(1, shade(c, -0.35)); g.fillStyle = f; poly([...L, ...R.reverse()]); g.closePath(); g.fill();
    g.save(); g.clip(); g.strokeStyle = shade(c, 0.5); g.globalAlpha = 0.55; g.lineWidth = 0.018; for (let t = 0.1; t < 0.95; t += 0.085) for (const d of [-1, 1]) { g.beginPath(); g.moveTo(t, bend * sin(PI * t)); g.lineTo(t + 0.13, bend * sin(PI * t) + d * q * 0.9); g.stroke(); } g.restore();
    g.strokeStyle = INK; g.lineWidth = 0.1 / l; poly([...L, ...R]); g.closePath(); g.stroke(); g.beginPath(); for (let i = 0; i <= 20; i++) { const t = i / 22; g.lineTo(t, bend * sin(PI * t)); } g.lineWidth = 0.08 / l; g.stroke();
  });
  B.flower = (x, y, r, c, heart = "#d9a441", turn = 0, n = 6) => B.at(x, y, turn, r, () => {
    for (const [k, col, o] of [[1, c, 0], [0.66, shade(c, 0.32), 0.5]]) for (let i = 0; i < n; i++) { g.save(); g.rotate(((i + o) / n) * 2 * PI); const f = g.createRadialGradient(0, 0, 0, 0.5 * k, 0, 0.62 * k); f.addColorStop(0, shade(col, -0.38)); f.addColorStop(0.6, col); f.addColorStop(1, shade(col, 0.45)); g.fillStyle = f; g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(0.3 * k, -0.55 * k, 0.95 * k, -0.5 * k, k, -0.04); g.bezierCurveTo(0.95 * k, 0.5 * k, 0.3 * k, 0.55 * k, 0, 0); g.fill(); g.strokeStyle = INK; g.lineWidth = 0.1 / r; g.stroke(); g.strokeStyle = shade(col, -0.4); g.globalAlpha = 0.6; g.lineWidth = 0.05 / r; for (const d of [-0.16, 0, 0.16]) { g.beginPath(); g.moveTo(0.2 * k, d * 0.4); g.lineTo(0.72 * k, d * 1.6 * k); g.stroke(); } g.restore(); }
    B.gold(0, 0, 0.24, heart);
  });
  /** A raised drop of gold leaf. */
  B.gold = (x, y, r) => { const f = g.createRadialGradient(x - r * 0.35, y - r * 0.4, 0, x, y, r); f.addColorStop(0, "#fff4c6"); f.addColorStop(0.35, "#e9bd55"); f.addColorStop(0.8, "#b57c22"); f.addColorStop(1, "#7c4d12"); g.fillStyle = f; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
  B.stem = (pts, w0, w1, c) => { const n = pts.length; for (const [col, k, dx] of [[INK, 1.0, 0], [c, 0.72, 0], [shade(c, 0.4), 0.22, -0.16]]) { g.fillStyle = col; const A = [], Z = []; pts.forEach(([x, y], i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], t = Math.atan2(b[1] - a[1], b[0] - a[0]), r = (w0 + ((w1 - w0) * i) / n) * k * 0.5, o = dx * w0; A.push([x - sin(t) * (r + o), y + cos(t) * (r + o)]); Z.unshift([x + sin(t) * (r - o), y - cos(t) * (r - o)]); }); poly([...A, ...Z]); g.closePath(); g.fill(); } };
  /** Closed body from [x, y] points, smoothed; fur strokes follow angle(x, y). */
  B.body = (pts, c, { fur = 0, lie = 0, line = 0.16, light = [-0.3, -0.5] } = {}) => {
    const n = pts.length, path = () => { g.beginPath(); for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n], m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]; if (!i) { const z = pts[n - 1]; g.moveTo((z[0] + p[0]) / 2, (z[1] + p[1]) / 2); } g.quadraticCurveTo(p[0], p[1], m[0], m[1]); } g.closePath(); };
    const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, r = Math.max(x1 - x0, y1 - y0);
    const f = g.createRadialGradient(cx + light[0] * r * 0.5, cy + light[1] * r * 0.5, 0, cx, cy, r * 0.72); f.addColorStop(0, shade(c, 0.34)); f.addColorStop(0.55, c); f.addColorStop(1, shade(c, -0.36)); g.fillStyle = f; path(); g.fill();
    if (fur) { g.save(); path(); g.clip(); g.lineWidth = 0.05; for (let i = 0; i < fur; i++) { const x = K.rr(x0, x1), y = K.rr(y0, y1), a = lie + K.rr(-0.4, 0.4), l = K.rr(0.25, 0.6); g.strokeStyle = shade(c, K.rr(-0.45, 0.5)); g.globalAlpha = 0.5; g.beginPath(); g.moveTo(x, y); g.lineTo(x + cos(a) * l, y + sin(a) * l); g.stroke(); } g.restore(); }
    g.strokeStyle = INK; g.lineWidth = line; path(); g.stroke();
  };
  B.eye = (x, y, r) => { g.fillStyle = "#1d0f0a"; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.fillStyle = "#fff"; g.beginPath(); g.arc(x - r * 0.3, y - r * 0.35, r * 0.34, 0, 7); g.fill(); };
  B.INK = INK; B.shade = shade; return B;
}
const sub = (fn) => ({ toString: () => `(function(g,K){ const B=(${brushes.toString()})(g,K); return (${fn.toString()})(g,K,B); })` });

await paint("bb-parikatha", "page", sub((g, K, B) => {
  const { PI, sin, cos, abs } = Math, GREEN = "#2f5d50", RED = "#9c2b33", LEAF = ["#2f5d50", "#45785f", "#6d8d52"], OCHRE = "#c98a35", ROSE = "#c65a52";
  g.fillStyle = "#f5e8cc"; g.fillRect(0, 0, 100, 200);
  // age: fibres, tide marks, darker edges
  K.seed(11); for (let i = 0; i < 2600; i++) { const x = K.rr(0, 100), y = K.rr(0, 200), a = K.rr(-0.5, 0.5), l = K.rr(0.5, 2.6); g.strokeStyle = K.R() < 0.5 ? "rgba(140,98,48,.10)" : "rgba(255,250,232,.30)"; g.lineWidth = K.rr(0.04, 0.1); g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + l / 2, y + a, x + l, y + K.rr(-0.4, 0.4)); g.stroke(); }
  const edge = (x0, y0, x1, y1) => { const f = g.createLinearGradient(x0, y0, x1, y1); f.addColorStop(0, "rgba(150,98,42,.38)"); f.addColorStop(0.3, "rgba(178,128,64,.12)"); f.addColorStop(1, "rgba(178,128,64,0)"); g.fillStyle = f; g.fillRect(0, 0, 100, 200); };
  edge(0, 0, 12, 0); edge(100, 0, 90, 0); edge(0, 0, 0, 11); edge(0, 200, 0, 188);
  // the vine: a wave along the left side, round the corner and along the foot, with a scroll in every bend
  const side = (along, flip, n, step, start, amp) => { // along(t, off) => card point; t runs with the vine
    const main = []; for (let t = start - 2; t <= start + n * step + 1; t += 0.5) main.push(along(t, amp * sin(((t - start) / step) * PI)));
    const scrolls = [];
    for (let i = 0; i < n; i++) { const t0 = start + (i + 0.5) * step, sd = i % 2 ? 1 : -1, pts = [], turns = 1.28, r0 = step * 0.44; // spiral into the open bend
      for (let k = 0; k <= 60; k++) { const q = k / 60, r = r0 * (1 - q * 0.86), a = -PI * 0.92 + q * turns * 2 * PI; pts.push(along(t0 + cos(a) * r, sd * (amp * 0.1) + sd * sin(a) * r * 0.86)); } scrolls.push([pts, i, along(t0, sd * amp * 0.1), sd]); }
    for (const [pts] of scrolls) B.stem(pts, 0.5, 0.2, GREEN);
    B.stem(main, 0.95, 0.75, GREEN);
    for (const [pts, i, c, sd] of scrolls) { for (const [k, l] of [[7, 3.1], [18, 2.8], [29, 2.4], [40, 1.8]]) { const a = pts[k], b = pts[k + 1], t = Math.atan2(b[1] - a[1], b[0] - a[0]); B.leaf(a[0], a[1], t - flip * sd * 0.95, l, l * 0.3, LEAF[(i + k) % 3]); } const s = i % 4; B.at(c[0], c[1], 0, 1, () => B.flower(0, 0, s === 2 ? 1.9 : 2.15, [RED, OCHRE, ROSE, "#4f7fa0"][s], "", i, s === 1 ? 8 : 6)); }
    for (let i = 0; i <= n; i++) { const t = start + i * step; for (const o of [-1, 1]) { const q = along(t + 1.2, o * (amp + 1.5)); B.gold(q[0], q[1], 0.42); const q2 = along(t - 1, o * (amp + 2.3)); B.gold(q2[0], q2[1], 0.26); } }
  };
  side((t, o) => [7.2 + o, t], 1, 15, 11.6, 8, 2.4);
  side((t, o) => [t, 191.4 + o], -1, 4, 11.7, 14.5, 2.4);
  for (const [a, l] of [[-2.5, 4.4], [-0.5, 4.2], [0.9, 3.8], [2.4, 4], [-1.5, 4]]) B.leaf(8, 191.5, a, l, l * 0.3, LEAF[Math.round(l * 10) % 3]); B.flower(8, 191.5, 3, RED, "", 0.3, 8);
  // turf under the animals
  for (let x = 63; x < 96; x += 0.45) { const h = K.rr(0.5, 1.9) * (1 - ((x - 79) / 19) ** 4 * 0.7); g.strokeStyle = LEAF[Math.floor(K.R() * 3)]; g.lineWidth = 0.17; g.beginPath(); g.moveTo(x, 196.5); g.quadraticCurveTo(x, 196.5 - h * 0.6, x + K.rr(-0.7, 0.7), 196.5 - h); g.stroke(); } B.stem(Array.from({ length: 30 }, (_, i) => [62.5 + i * 1.15, 196.6 + 0.15 * sin(i)]), 0.5, 0.4, GREEN); for (const [x, c] of [[64.5, ROSE], [78.5, OCHRE], [95, RED]]) { B.stem([[x, 196.4], [x - 0.2, 194.5], [x, 192.8]], 0.3, 0.2, GREEN); B.leaf(x, 195, -0.6, 1.7, 0.5, LEAF[2]); B.flower(x, 192.4, 1.15, c, "", x, 6); }
  // animals: a hare and a tortoise at the foot, a squirrel and two small birds on the vine
  const hare = () => { B.body([[-0.2, 0], [-3.6, 0.1], [-4.4, -2.2], [-3.4, -4.6], [-0.9, -5], [0.9, -6.4], [1.7, -7.6], [3.3, -7.7], [4.5, -6.5], [4.1, -5.5], [2.8, -5], [2.4, -3], [2.8, -0.4], [3.4, 0.1], [1.6, 0.2]], "#c9a27a", { fur: 420, lie: 2.6 }); B.body([[1.5, -7.2], [0.1, -9.8], [0.4, -11.4], [1.5, -10.8], [2.5, -7.8]], "#c9a27a"); B.body([[2.5, -7.5], [2, -10.6], [2.8, -11.9], [3.6, -10.8], [3.4, -7.6]], "#d9b894"); B.body([[-2.8, 0.1], [-3.2, -2], [-1.6, -3.2], [0.3, -2.2], [0.8, 0]], "#b98f66", { fur: 120, lie: 2 }); B.body([[-4.1, -0.6], [-5.5, -1], [-5.3, -2.4], [-4, -2.2]], "#f6ead6"); B.eye(3.2, -6.7, 0.3); };
  const squirrel = () => { B.body([[-1.6, 0.2], [-4.6, -0.4], [-6.4, -3.6], [-5.4, -7.2], [-3, -7.8], [-2.6, -5.8], [-4, -4.4], [-3, -2.4], [-1.2, -2]], "#a8552f", { fur: 400, lie: -1.4 }); B.body([[-1.8, 0.2], [-2.2, -2.6], [-0.6, -4.4], [0.6, -6], [2.2, -6], [3.1, -4.8], [1.9, -4], [1.7, -2], [1.6, 0.2]], "#b9663a", { fur: 200, lie: 1.8 }); B.body([[0.6, -5.8], [0.5, -7], [1.3, -6.1]], "#b9663a"); B.eye(1.9, -5.1, 0.25); B.gold(2.9, -3, 0.55); };
  const bird = (c, wing) => { B.body([[-5, 1.6], [-2.6, -0.2], [-1, -1.9], [1.2, -3.2], [2.7, -2.7], [3, -1.4], [2, 0.4], [0, 1.2], [-2.4, 1.1]], c); B.body([[-3.6, 0.9], [-1.6, -1.3], [0.7, -1.1], [0.4, 0.3], [-1.6, 0.8]], wing); g.fillStyle = "#3a1d12"; g.beginPath(); g.moveTo(2.8, -2.4); g.lineTo(4.1, -1.9); g.lineTo(2.9, -1.6); g.fill(); B.eye(1.9, -2.1, 0.24); };
  const tortoise = () => { for (const x of [-2.6, 1.8]) B.body([[x - 0.9, 0.2], [x - 0.7, -1.6], [x + 0.8, -1.6], [x + 1, 0.2]], "#7d8a4e"); B.body([[3, -1.4], [4.2, -2.9], [5.8, -2.8], [5.9, -1.6], [4.4, -0.9]], "#8f9b58"); B.body([[-4.2, -0.9], [-3.6, -3.2], [-0.4, -4.9], [2.8, -3.4], [3.8, -0.9]], "#a8742f"); g.strokeStyle = B.INK; g.lineWidth = 0.13; for (const x of [-1.7, 0.9]) { g.beginPath(); g.moveTo(x, -4.1); g.lineTo(x * 1.25, -1); g.stroke(); } g.beginPath(); g.moveTo(-3.6, -2.4); g.lineTo(3.1, -2.4); g.stroke(); B.eye(5.1, -2.2, 0.22); };
  const clear = (x, y, rx, ry) => { const f = g.createRadialGradient(0, 0, 0, 0, 0, 1); f.addColorStop(0.72, "rgba(243,229,199,1)"); f.addColorStop(1, "rgba(243,229,199,0)"); B.at(x, y, 0, [rx, ry], () => { g.fillStyle = f; g.fillRect(-1, -1, 2, 2); }); };
  const scene = (x, y, k, rx, ry, f) => { B.at(x, y, 0, k > 0 ? k : [k, -k], f); };
  scene(72, 196, 1.05, 9.5, 8, hare); scene(88, 196, 0.95, 8, 6, tortoise);
  B.at(9.2, 67.5, 0, 0.95, squirrel); B.at(7.4, 116, 0, [-0.95, 0.95], () => bird(ROSEB(), "#2f5d50")); B.at(6.8, 30.8, 0, 0.85, () => bird("#4f7fa0", "#c98a35"));
  function ROSEB() { return "#b8433f"; }
  K.grain(g, 0.05, (x, y) => 0.965 + 0.05 * K.fbm(x / 130, y / 130));
}), { quality: 74 });

await paint("bb-parikatha", "square", sub((g, K, B) => {
  const { PI, sin, cos } = Math, GREEN = "#2f5d50", RED = "#9c2b33"; K.seed(5);
  const bar = (i, c) => { g.fillStyle = c; g.fillRect(i, i, 40 - 2 * i, 40 - 2 * i); };
  const goldbar = (i, w) => { const f = g.createLinearGradient(0, 0, 40, 40); ["#a8701d", "#f3d583", "#c8902f", "#fbe6a4", "#a46c1b", "#e9c466"].forEach((c, k) => f.addColorStop(k / 5, c)); g.fillStyle = f; g.fillRect(i, i, 40 - 2 * i, 40 - 2 * i); g.strokeStyle = B.INK; g.lineWidth = 0.1; g.strokeRect(i, i, 40 - 2 * i, 40 - 2 * i); g.strokeRect(i + w, i + w, 40 - 2 * (i + w), 40 - 2 * (i + w)); };
  goldbar(0, 0.8); bar(0.8, RED);
  for (let e = 0; e < 4; e++) { g.save(); g.translate(20, 20); g.rotate((e * PI) / 2); for (let i = 0; i < 12; i++) { const x = -18.4 + (i + 0.5) * 3.07; B.flower(x, -17.9, 0.72, "#f0d9a8", "", 0, 5); B.leaf(x + 0.9, -17.9, -0.7, 1.15, 0.34, "#7fa37a"); B.leaf(x + 0.9, -17.9, 0.7, 1.15, 0.34, "#7fa37a"); } g.restore(); }
  goldbar(3.4, 0.7); g.save(); g.beginPath(); g.rect(4.1, 4.1, 31.8, 31.8); g.clip();
  const s = g.createLinearGradient(0, 4, 0, 36); s.addColorStop(0, "#173d3c"); s.addColorStop(0.6, "#2b6156"); s.addColorStop(1, "#6f9a78"); g.fillStyle = s; g.fillRect(4, 4, 32, 32);
  for (let i = 0; i < 1500; i++) { const x = K.rr(4, 36), y = K.rr(4, 36); g.strokeStyle = K.R() < 0.5 ? "rgba(190,225,190,.09)" : "rgba(8,32,32,.14)"; g.lineWidth = 0.08; g.beginPath(); g.moveTo(x, y); g.lineTo(x + K.rr(0.5, 1.8), y); g.stroke(); }
  // moon with a ring of gold rays
  const mx = 24.2, my = 14; K.glow(g, mx, my, 17, "255,232,168", 0.55); for (let i = 0; i < 40; i++) { const a = (i / 40) * 2 * PI, r = i % 2 ? 8.5 : 7.9; B.gold(mx + cos(a) * r, my + sin(a) * r, i % 2 ? 0.17 : 0.28); }
  const m = g.createRadialGradient(mx - 2, my - 2.4, 0, mx, my, 6.8); m.addColorStop(0, "#fffaf0"); m.addColorStop(0.7, "#f8e8bf"); m.addColorStop(1, "#dcb872"); g.fillStyle = m; g.beginPath(); g.arc(mx, my, 6.7, 0, 7); g.fill(); g.strokeStyle = B.INK; g.lineWidth = 0.12; g.stroke();
  for (const [x, y, r] of [[22, 11.5, 1.2], [26.6, 15.6, 1.6], [23, 17.2, 0.8], [27.4, 11.4, 0.7]]) { g.fillStyle = "rgba(200,160,90,.24)"; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
  for (const [x, y, r] of [[7.5, 8, 0.34], [11.5, 6.4, 0.22], [14.2, 10.5, 0.3], [8.6, 14.6, 0.24], [34, 7, 0.3], [33.6, 21, 0.24], [12, 18, 0.22], [6.4, 20, 0.28]]) { B.gold(x, y, r); for (let k = 0; k < 4; k++) { const a = (k * PI) / 2; g.strokeStyle = "#f0cf7c"; g.lineWidth = 0.1; g.beginPath(); g.moveTo(x + cos(a) * r * 1.5, y + sin(a) * r * 1.5); g.lineTo(x + cos(a) * r * 2.9, y + sin(a) * r * 2.9); g.stroke(); } }
  // rounded hills at the foot
  for (const [y, c, k] of [[30.5, "#3f7560", 0], [33, "#2c5a4b", 2]]) { g.fillStyle = c; g.beginPath(); g.moveTo(3, 37); for (let x = 3; x <= 37; x += 0.4) g.lineTo(x, y + 1.3 * sin(x * 0.33 + k) ); g.lineTo(37, 37); g.fill(); g.strokeStyle = B.INK; g.lineWidth = 0.1; g.stroke(); for (let x = 4.5; x < 36; x += 1.9) { const yy = y + 1.3 * sin(x * 0.33 + k) + 0.8; for (const d of [-0.5, 0, 0.5]) { g.strokeStyle = "#a9c48a"; g.lineWidth = 0.1; g.beginPath(); g.moveTo(x, yy + 0.6); g.lineTo(x + d, yy - 0.5); g.stroke(); } } }
  // branch with leaves and blossom, the bird on it, and a nest with one egg
  const br = []; for (let t = 0; t <= 1; t += 0.02) br.push([3 + 31 * t, 30 - 6.2 * t + 2.6 * sin(t * 3.4)]); B.stem(br, 1.5, 0.45, "#7a4a2a");
  const twig = (x, y, a, l) => { const p = []; for (let t = 0; t <= 1; t += 0.05) p.push([x + cos(a + t * 0.7) * l * t, y + sin(a + t * 0.7) * l * t]); B.stem(p, 0.45, 0.16, "#7a4a2a"); return p.at(-1); };
  for (const [i, a, l] of [[7, -1.9, 7.5], [33, 0.5, 5], [43, -1.5, 4.6], [17, 0.9, 4]]) { const [x, y] = br[i], e = twig(x, y, a, l); for (const [k, o] of [[0.35, 0.9], [0.6, -0.9], [0.85, 0.8]]) B.leaf(x + (e[0] - x) * k, y + (e[1] - y) * k, a + 0.3 + o, 2.9, 0.85, k > 0.5 ? "#7da05c" : "#5c8a58"); B.flower(e[0], e[1], 1.5, i === 33 || i === 7 ? "#d9736a" : "#f0d9b0", "", i, 5); }
  for (let i = 3; i < 48; i += 5) { const [x, y] = br[i]; B.leaf(x, y, i % 2 ? 0.7 : -0.9, 2.6, 0.75, i % 3 ? "#6d9657" : "#4b7c55"); }
  B.at(16.6, 25.2, 0, 1.28, () => { g.strokeStyle = B.INK; g.lineWidth = 0.18; for (const x of [0.1, 0.9]) { g.beginPath(); g.moveTo(x, 1); g.lineTo(x + 0.1, 2.7); g.stroke(); } B.body([[-6.4, 3.4], [-2.8, -0.2], [-1.2, -2.2], [1, -3.9], [2.7, -3.6], [3.2, -2.2], [2.5, 0.1], [0.4, 1.5], [-2.4, 1.5]], "#c23f3a", { fur: 160, lie: 2.7 }); B.body([[1.4, -1.6], [2.9, -1.4], [2.3, 0.1], [0.5, 1.3], [-0.5, 1.1]], "#f3dcae", { line: 0.02 }); B.body([[-4.9, 2.1], [-1.9, -1.3], [0.6, -1.5], [0.5, 0.2], [-1.6, 1]], "#2c6d74", { fur: 60, lie: 2.7 }); g.strokeStyle = "#f0cf7c"; g.lineWidth = 0.13; for (const k of [0.25, 0.5, 0.75]) { g.beginPath(); g.moveTo(-4.4 + k * 1.2, 1.8 - k * 0.4); g.quadraticCurveTo(-1.8, -0.6 + k, 0.2, -1 + k * 1.1); g.stroke(); } g.fillStyle = "#e9b04a"; g.beginPath(); g.moveTo(3, -3.1); g.lineTo(4.7, -3.2); g.lineTo(3.1, -2.1); g.fill(); g.strokeStyle = B.INK; g.lineWidth = 0.12; g.stroke(); B.eye(2, -2.9, 0.34); });
  g.restore(); K.grain(g, 0.045, (x, y) => 0.97 + 0.045 * K.fbm(x / 60, y / 60));
}), { w: 40, h: 40, k: 21, quality: 82 });
