// Art of the birth card "Padmak": a branch of wild Himalayan cherry in ink and pink wash on rice paper, and a red seal with a cut-out blossom.
// The branch is made of brush dabs along a path: bristles run dry, the flying white shows the paper. Petals are single wet strokes, charged with colour at the tip.
//   node scripts/render/birthcard/bb-padmak.mjs [quick <folder>] [bg|petals|seal]
import { dest, only, paint, quick } from "./bb-akshar.kit.mjs";
const K = "bb-padmak";

function draw(g, K, part) {
  const { rr, seed, fbm, noise, pixels } = K, { PI, sin, cos, atan2, hypot, min, max, pow } = Math;
  if (part === "seal") { // carved stone pressed in cinnabar paste: 100 x 100
    g.fillStyle = "#b02a3c"; g.beginPath(); g.moveTo(5, 8); g.quadraticCurveTo(50, 2, 94, 6); g.quadraticCurveTo(98, 50, 95, 95); g.quadraticCurveTo(50, 98, 7, 94); g.quadraticCurveTo(3, 50, 5, 8); g.fill(); g.globalCompositeOperation = "destination-out"; g.lineWidth = 2.6; g.strokeRect(11.5, 12, 77, 76);
    for (let i = 0; i < 5; i++) { g.save(); g.translate(50, 51); g.rotate(i * PI * 0.4 - PI / 2); g.beginPath(); g.moveTo(6, 0); g.bezierCurveTo(12, -15, 26, -15, 31, -4.5); g.lineTo(27.5, 0); g.lineTo(31, 4.5); g.bezierCurveTo(26, 15, 12, 15, 6, 0); g.fill(); g.restore(); }
    g.globalCompositeOperation = "source-over"; g.strokeStyle = "#b02a3c"; g.lineWidth = 1.5; for (let i = 0; i < 10; i++) { const a = i * PI * 0.2 - PI / 2, l = i % 2 ? 10 : 15; g.beginPath(); g.moveTo(50 + cos(a) * 3, 51 + sin(a) * 3); g.lineTo(50 + cos(a) * l, 51 + sin(a) * l); g.stroke(); g.fillStyle = "#b02a3c"; g.beginPath(); g.arc(50 + cos(a) * l, 51 + sin(a) * l, 1.7, 0, 7); g.fill(); }
    pixels(g, (x, y, d, o) => { const w = fbm(x * 0.09, y * 0.09) + 0.4 * noise(x * 0.7, y * 0.7); d[o + 3] *= w > 1.02 ? 0.25 : w > 0.92 ? 0.75 : 1; d[o] = min(255, d[o] * (0.94 + 0.12 * noise(x * 0.3, y * 0.3))); }); return;
  }
  const cv = g.canvas, S = cv.width / 100;
  const loose = part === "petals"; // only the petals down the left side; the card leaves them out when words stand there
  if (!loose) { g.fillStyle = "#edf0ea"; g.fillRect(0, 0, 100, 200); }
  // far hills in the thinnest ink, and mist over their feet
  seed(3); if (!loose) for (const [y0, a, h, s] of [[116, 0.075, 22, 2], [138, 0.1, 17, 7]]) { const q = g.createLinearGradient(0, y0 - h, 0, y0 + 30); q.addColorStop(0, `rgba(110,123,116,${a * 2.2})`); q.addColorStop(0.35, `rgba(110,123,116,${a})`); q.addColorStop(1, "rgba(110,123,116,0)"); g.fillStyle = q; g.beginPath(); g.moveTo(0, 200); for (let x = 0; x <= 100; x += 0.5) g.lineTo(x, y0 - h * pow(fbm(x * 0.028 + s, s), 1.3) * 1.6 + 1.2 * noise(x * 0.35, s)); g.lineTo(100, 200); g.fill(); }
  const tints = []; // where flowers sit, for the soft blush behind them

  /** A loaded brush along pts [x, y, width, wetness]: many bristles, each leaves ink until it runs dry. */
  const stroke = (pts, dark = 1) => {
    const P = []; for (let i = 0; i < pts.length - 1; i++) { const [a, b, c, d] = [pts[max(0, i - 1)], pts[i], pts[i + 1], pts[min(pts.length - 1, i + 2)]], n = Math.ceil(hypot(c[0] - b[0], c[1] - b[1]) / 0.16); for (let j = 0; j < n; j++) { const t = j / n, q = (k) => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t * t * t); P.push([q(0), q(1), max(0.06, q(2)), q(3)]); } }
    const k0 = rr(0, 99), bristles = 34; g.lineCap = "round";
    for (let b = 0; b < bristles; b++) { const v = (b / (bristles - 1)) * 2 - 1 + rr(-0.03, 0.03), tone = 0.55 + 0.45 * noise(b * 0.6 + k0, 1) + 0.22 * v; let on = null;
      for (let i = 0; i < P.length; i++) { const [x, y, w, wet] = P[i], [x2, y2] = P[min(P.length - 1, i + 3)], [x1, y1] = P[max(0, i - 3)], a = atan2(y2 - y1, x2 - x1) + PI / 2, knot = 1 + 0.34 * (noise(i * 0.022 + k0, 3) - 0.4) + 0.2 * (noise(i * 0.1 + k0, v * 1.5 + 5) - 0.5), o = v * w * 0.5 * knot, px = x + cos(a) * o, py = y + sin(a) * o;
        const dry = noise(i * 0.016 + b * 7.7 + k0, b * 0.9) * 0.7 + noise(i * 0.12, b * 3.1 + k0) * 0.3, ink = dry < wet; if (ink && on) { g.strokeStyle = `rgba(${34 + 40 * (1 - tone)},${34 + 42 * (1 - tone)},${38 + 42 * (1 - tone)},${min(1, (0.5 + 0.5 * tone) * dark)})`; g.lineWidth = max(0.07, (w * 1.55) / bristles) + 0.05; g.beginPath(); g.moveTo(...on); g.lineTo(px, py); g.stroke(); } on = ink ? [px, py] : null; } }
  };
  /** One petal: a round wet dab, pale at the heart, its tip notched and charged with pink. */
  const petal = (x, y, a, l, w, t) => {
    g.save(); g.translate(x, y); g.rotate(a); const p = new Path2D(), n = rr(0.04, 0.12) * l; p.moveTo(l * 0.07, 0); p.bezierCurveTo(l * 0.28, -w * 0.72, l * 0.8, -w * 0.78, l * rr(0.97, 1.03), -w * 0.2); p.quadraticCurveTo(l * 0.97, -w * 0.06, l - n, rr(-0.03, 0.03) * l); p.quadraticCurveTo(l * 0.97, w * 0.07, l * rr(0.97, 1.03), w * 0.2); p.bezierCurveTo(l * 0.8, w * 0.78, l * 0.28, w * 0.72, l * 0.07, 0);
    g.fillStyle = "rgba(250,238,240,.9)"; g.fill(p); const q = g.createRadialGradient(0, 0, 0, 0, 0, l * 1.05); q.addColorStop(0, `rgba(214,120,146,${0.34 * t})`); q.addColorStop(0.2, `rgba(244,196,207,${0.32 * t})`); q.addColorStop(0.62, `rgba(241,178,194,${0.5 * t})`); q.addColorStop(1, `rgba(214,104,136,${0.9 * t})`); g.fillStyle = q; g.fill(p);
    g.save(); g.clip(p); const e = rr(-0.6, 0.6), s = g.createRadialGradient(l * 0.8, e * w, 0, l * 0.8, e * w, l * 0.5); s.addColorStop(0, `rgba(200,80,116,${0.4 * t})`); s.addColorStop(1, "rgba(200,80,116,0)"); g.fillStyle = s; g.fillRect(-l, -l, 3 * l, 2 * l); g.strokeStyle = "rgba(255,248,248,.5)"; g.lineWidth = 0.1; for (let i = -2; i <= 2; i++) { g.beginPath(); g.moveTo(l * 0.16, 0); g.quadraticCurveTo(l * 0.55, i * w * 0.13, l * 0.9, i * w * 0.16); g.stroke(); } g.strokeStyle = `rgba(185,71,102,${0.55 * t})`; g.lineWidth = 0.17; g.stroke(p); g.restore(); g.restore();
  };
  const fall = (x, y, r) => { g.save(); g.translate(x, y); g.scale(1, 0.72); petal(-r / 2, 0, rr(0, 6), r, r * 0.8, 0.95); g.restore(); };
  const flower = (x, y, r, turn, tilt, t = 1) => {
    tints.push([x, y, r]); g.save(); g.translate(x, y); g.rotate(tilt); g.scale(1, rr(0.72, 1)); g.rotate(turn);
    for (const i of [0, 2, 4, 1, 3]) petal(0, 0, i * PI * 0.4 + rr(-0.1, 0.1), r * rr(0.92, 1.08), r * rr(0.84, 0.98), t * rr(0.75, 1.05));
    const c = g.createRadialGradient(0, 0, 0, 0, 0, r * 0.3); c.addColorStop(0, "rgba(160,40,74,.85)"); c.addColorStop(1, "rgba(185,71,102,0)"); g.fillStyle = c; g.fillRect(-r, -r, 2 * r, 2 * r);
    for (let i = 0; i < 17; i++) { const a = i * 0.37 + rr(-0.12, 0.12), l = r * rr(0.34, 0.66); g.strokeStyle = "rgba(120,36,62,.8)"; g.lineWidth = 0.13; g.beginPath(); g.moveTo(cos(a) * r * 0.06, sin(a) * r * 0.06); g.quadraticCurveTo(cos(a + 0.12) * l * 0.6, sin(a + 0.12) * l * 0.6, cos(a) * l, sin(a) * l); g.stroke(); g.fillStyle = i % 3 ? "#43202c" : "#c99a3e"; g.beginPath(); g.ellipse(cos(a) * l, sin(a) * l, 0.34, 0.24, a, 0, 7); g.fill(); } g.restore();
  };
  const bud = (x, y, a, r) => { // on its thin red stalk
    g.strokeStyle = "rgba(122,58,62,.95)"; g.lineWidth = 0.32; g.lineCap = "round"; g.beginPath(); g.moveTo(x, y); const ex = x + cos(a) * r * 2.3, ey = y + sin(a) * r * 2.3 + r * 0.5; g.quadraticCurveTo(x + cos(a) * r, y + sin(a) * r - r * 0.4, ex, ey); g.stroke(); const b = atan2(ey - y, ex - x) * 0.5 + 0.75; petal(ex, ey, b - 0.24, r * 1.25, r * 0.85, 1.25); petal(ex, ey, b + 0.2, r * 1.3, r * 0.8, 1.4); g.fillStyle = "#7a3a3e"; g.beginPath(); g.ellipse(ex, ey, r * 0.34, r * 0.24, b, 0, 7); g.fill(); };
  const leafling = (x, y, a, l) => { g.save(); g.translate(x, y); g.rotate(a); const q = g.createLinearGradient(0, 0, l, 0); q.addColorStop(0, "rgba(128,84,64,.9)"); q.addColorStop(1, "rgba(150,112,82,.62)"); g.fillStyle = q; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(l * 0.45, -l * 0.3, l, 0); g.quadraticCurveTo(l * 0.45, l * 0.22, 0, 0); g.fill(); g.strokeStyle = "rgba(70,40,34,.7)"; g.lineWidth = 0.13; g.beginPath(); g.moveTo(0, 0); g.lineTo(l * 0.9, 0); g.stroke(); g.restore(); };

  if (loose) { seed(21); g.translate(0, -106); for (const [x, y, r] of [[24.5, 120, 2.8], [13, 132, 2.3], [5.5, 110, 2.2], [20, 155, 2.4], [4.6, 171, 2.6], [15, 181, 2]]) fall(x, y, r); return; }
  g.save(); g.translate(0, -11);
  // the branch comes in at the upper right, falls across the card and lifts its tip at the left
  seed(77);
  const main = [[106, 27, 8.4, 0.86], [95, 35, 7.6, 0.8], [87, 46, 6.8, 0.7], [81, 55, 6.4, 0.78], [73, 64, 5.4, 0.62], [69, 75, 4.9, 0.74], [61, 86, 4, 0.64], [52, 93, 3.1, 0.7], [44, 103, 2.3, 0.66], [36, 109, 1.5, 0.72], [30, 117, 0.7, 0.8]];
  stroke([[81, 56, 2.9, 0.9], [72, 50, 2.2, 0.72], [66, 41, 1.7, 0.74], [59, 34, 1.2, 0.7], [56, 25, 0.5, 0.85]], 0.95);
  stroke([[66, 42, 1.1, 0.9], [71, 33, 0.8, 0.8], [71, 24, 0.35, 0.9]], 0.9);
  stroke([[70, 73, 2.6, 0.9], [80, 82, 1.9, 0.7], [86, 92, 1.4, 0.72], [95, 98, 0.9, 0.7], [99, 106, 0.35, 0.9]], 0.95);
  stroke([[86, 91, 1, 0.9], [85, 101, 0.7, 0.8], [88, 109, 0.3, 0.9]], 0.9);
  stroke([[53, 92, 1.7, 0.9], [48, 84, 1.2, 0.74], [41, 80, 0.9, 0.74], [37, 72, 0.35, 0.9]], 0.95);
  stroke([[46, 101, 1.2, 0.9], [51, 110, 0.9, 0.75], [51, 119, 0.4, 0.9]], 0.9);
  stroke(main);
  for (const [x, y, r] of [[88, 45, 1.3], [75, 62, 1.1], [68, 77, 1], [57, 89, 0.8]]) { g.fillStyle = "rgba(30,30,34,.85)"; g.beginPath(); g.ellipse(x, y, r * 1.2, r * 0.7, rr(0, 3), 0, 7); g.fill(); } // moss dots
  const all = [[90, 31, 7.6, 1], [80, 43, 8.6, 1], [92, 53, 6.4, 0.8], [67, 54, 6.6, 0.85], [60, 33, 6.6, 1], [71, 24.5, 4.8, 0.9], [76, 71, 7.8, 1], [62, 76, 6, 0.8], [88, 84, 6.8, 1], [97, 97, 6, 0.95], [55, 94, 7.4, 1], [41, 80, 5.6, 0.95], [44, 105, 6, 0.9], [86.5, 103, 5, 0.9], [34, 111, 4.8, 1]];
  const blush = () => { for (const [x, y, r] of all) { const q = g.createRadialGradient(x, y, 0, x, y, r * 2.3); q.addColorStop(0, "rgba(244,196,207,.4)"); q.addColorStop(1, "rgba(244,196,207,0)"); g.fillStyle = q; g.fillRect(x - 20, y - 20, 40, 40); } }; g.globalCompositeOperation = "multiply"; blush(); g.globalCompositeOperation = "source-over";
  for (const [x, y, a, l] of [[86, 36, -2.3, 6], [73, 52, -2.6, 5.5], [57, 27, -1.9, 5], [83, 66, 0.2, 6], [93, 92, -0.5, 5], [48, 84, -2.4, 5], [38, 105, -2.6, 4.6], [52, 101, 0.6, 5], [30.5, 117, 2, 4]]) leafling(x, y, a, l);
  for (const [x, y, a, r] of [[56, 25, -2.1, 2.1], [56.5, 27, -2.9, 1.8], [66, 42, 2.7, 2.1], [99, 62, 0.8, 1.9], [37, 72, -2, 2], [37.5, 74, -3, 1.7], [51, 118, 1.2, 2.1], [51, 117, 2.3, 1.8], [30, 117, 1.5, 2], [31, 116, 2.5, 1.8], [88, 109, 1.1, 1.9], [80, 82, 1.7, 2]]) bud(x, y, a, r);
  // paler flowers behind, still wet, so that the blossom comes in clusters
  for (const [x, y, r] of [[97, 40, 6], [86, 37.5, 5.6], [73, 46, 5.6], [70, 60, 5], [83.5, 64, 5.6], [54, 37, 4.4], [66.5, 29, 4], [93, 77, 5], [95.5, 89, 5], [60, 101, 5.2], [49, 88, 4.6], [36, 84, 3.8], [39, 98.5, 4.4], [81, 97, 4]]) flower(x, y, r, rr(0, 7), rr(-1, 1), 0.5);
  for (const [x, y, r, t] of all) flower(x, y, r, rr(0, 7), rr(-1, 1), t);
  // petals on the wind
  for (const [x, y, r] of [[45, 124, 2.2], [67, 122, 2.5], [93, 124, 2.5]]) fall(x, y, r);
  g.restore();
  // rice paper: long fibres, soft absorption
  seed(9); for (let i = 0; i < 420; i++) { const x = rr(0, 100), y = rr(0, 200), a = rr(0, 7), l = rr(1, 5); g.strokeStyle = i % 2 ? `rgba(255,255,252,${rr(0.1, 0.32)})` : `rgba(140,150,140,${rr(0.04, 0.12)})`; g.lineWidth = rr(0.05, 0.11); g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + cos(a) * l, y + sin(a) * l, x + cos(a + 0.9) * l * 1.5, y + sin(a + 0.9) * l * 1.5); g.stroke(); }
  pixels(g, (x, y, d, o) => { const q = 1 + 0.03 * (fbm(x * 0.5, y * 0.5) - 0.5) + 0.025 * (noise(x * 5, y * 5) - 0.5); for (let i = 0; i < 3; i++) d[o + i] = min(255, d[o + i] * q); }); void S;
}
if (!only || only === "bg") await paint(draw, { W: quick ? 540 : 1080, arg: "bg", out: dest(K, "bg"), quality: 74 });
if (!only || only === "petals") await paint(draw, { W: 324, H: 918, unit: 1080, arg: "petals", out: dest(K, "petals"), quality: 82 });
if (!only || only === "seal") await paint(draw, { W: 220, H: 220, arg: "seal", out: dest(K, "seal"), quality: 84 });
