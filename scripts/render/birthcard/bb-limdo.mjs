// Art of the birth card "Limdo": a toran of neem sprays and neem flowers on a cotton thread, pencil and watercolour on tinted paper.
//   node scripts/render/birthcard/bb-limdo.mjs [quick <folder>] [bg|leaf]
import { dest, only, paint, quick } from "./bb-akshar.kit.mjs";
const K = "bb-limdo";

function draw(g, K, arg) {
  const { rr, R, seed, fbm, noise, grain, pixels } = K, { PI, sin, cos, atan2, hypot, max, min } = Math;
  const P = Path2D, paper = () => {
    g.fillStyle = "#eef2e3"; g.fillRect(0, 0, 100, 200);
    for (const [x, y, r, c] of [[20, 20, 90, "rgba(220,229,200,.75)"], [86, 48, 70, "rgba(214,226,196,.55)"], [60, 190, 90, "rgba(246,246,232,.9)"]]) { const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, c); q.addColorStop(1, c.replace(/[\d.]+\)$/, "0)")); g.fillStyle = q; g.fillRect(0, 0, 100, 200); }
  };
  const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t), css = (c, a) => `rgba(${c.map((v) => v | 0)},${a})`;
  // greens: young (yellow), full, deep (blue)
  const young = [156, 172, 74], full = [95, 125, 58], deep = [58, 96, 62];

  /** One leaflet from (x, y) along angle a: sickle shaped, toothed, painted wet in two washes, then drawn over in pencil. */
  const leaflet = (x, y, a, L, bend, tone, pale) => {
    const w = L * rr(0.115, 0.145), N = 26, up = [], dn = [], mid = [];
    for (let i = 0; i <= N; i++) { const t = i / N, c = bend * L * t * t, px = L * t, belly = Math.pow(sin(PI * Math.pow(t, 0.72)), 0.9);
      const tooth = t > 0.1 && t < 0.95 ? (i % 2 ? 0.24 : -0.1) * L * 0.05 : 0; mid.push([px, c]); up.push([px + tooth * 0.9, c - (w * 1.12 * belly + tooth)]); dn.push([px + tooth * 0.9, c + (w * 0.86 * belly + tooth)]); }
    const p = new P(); p.moveTo(...mid[0]); up.forEach((q) => p.lineTo(...q)); p.lineTo(L * 1.07, bend * L * 1.16); dn.reverse().forEach((q) => p.lineTo(...q)); p.closePath(); dn.reverse();
    const rib = new P(); rib.moveTo(0, 0); mid.forEach((q) => rib.lineTo(...q));
    const half = new P(); half.moveTo(0, 0); mid.forEach((q) => half.lineTo(...q)); dn.slice().reverse().forEach((q) => half.lineTo(q[0], q[1] + w)); half.closePath();
    g.save(); g.translate(x, y); g.rotate(a);
    const c1 = mix(tone < 0.5 ? mix(young, full, tone * 2) : mix(full, deep, tone * 2 - 1), [238, 242, 227], pale), c2 = mix(tone < 0.5 ? full : deep, [238, 242, 227], pale);
    if (!pale) { g.fillStyle = "rgba(226,234,204,.8)"; g.fill(p); } // body colour: the leaf below only glimmers through
    g.globalCompositeOperation = "multiply";
    const q = g.createLinearGradient(0, 0, L, 0), s = rr(0.25, 0.7); q.addColorStop(0, css(c2, 0.9)); q.addColorStop(s, css(c1, 0.74)); q.addColorStop(1, css(mix(c1, [196, 176, 92], 0.35), 0.86)); g.fillStyle = q; g.fill(p);
    g.save(); g.clip(p);
    const h = g.createLinearGradient(0, 0, L, 0); h.addColorStop(0, css(c2, 0.4)); h.addColorStop(rr(0.5, 0.8), css(c2, 0.34)); h.addColorStop(1, css(c2, 0.06)); g.fillStyle = h; g.fill(half);
    for (let i = 0; i < 3; i++) { const bx = rr(0, L), by = rr(-w, w) + bend * bx * bx / L, r = rr(0.1, 0.28) * L, b = g.createRadialGradient(bx, by, 0, bx, by, r); b.addColorStop(0, css(i ? c2 : mix(c1, [205, 190, 90], 0.5), 0.34)); b.addColorStop(0.8, css(c2, 0.14)); b.addColorStop(1, css(c2, 0)); g.fillStyle = b; g.fillRect(-1, -L, L * 1.3, 2 * L); }
    g.strokeStyle = css(mix(c2, [20, 40, 30], 0.3), 0.55); g.lineWidth = 0.34; g.stroke(p);
    g.globalCompositeOperation = "source-over"; g.strokeStyle = css(mix([226, 232, 178], [238, 242, 227], pale), 0.72); g.lineWidth = 0.17; g.stroke(rib);
    g.lineWidth = 0.07; g.globalAlpha = 0.62; for (let i = 2; i < N - 2; i += 2) { for (const e of [up, dn]) { g.beginPath(); g.moveTo(...mid[i]); g.quadraticCurveTo((mid[i][0] + e[i + 2][0]) / 2 + 0.1, (mid[i][1] * 0.6 + e[i + 2][1] * 0.4), e[i + 2][0], e[i + 2][1]); g.stroke(); } } g.globalAlpha = 1;
    g.restore();
    // pencil, a hair away from the paint
    g.globalCompositeOperation = "multiply"; g.translate(rr(-0.1, 0.1), rr(-0.1, 0.1)); g.lineWidth = 0.1; g.setLineDash([rr(4, 9), rr(0.3, 0.8), rr(2, 5), rr(0.2, 1)]); g.strokeStyle = `rgba(52,58,46,${0.62 * (1 - pale)})`; g.stroke(p); g.setLineDash([]); g.restore();
  };
  /** A neem leaf: leaflets in near pairs on a thin stalk that hangs from (x, y). */
  const spray = (x, y, L, lean, sway, tone, pale, n = 6) => {
    const at = (t) => [x + lean * L * t + sway * L * t * t, y + L * t], big = L * 0.3; g.save(); g.globalCompositeOperation = "multiply"; g.lineCap = "round";
    for (const [w, c] of [[0.5, css(mix([122, 120, 62], [238, 242, 227], pale), 0.9)], [0.13, `rgba(60,62,40,${0.5 * (1 - pale)})`]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); for (let i = 0; i <= 20; i++) g[i ? "lineTo" : "moveTo"](...at(i / 20)); g.stroke(); } g.restore();
    const list = []; for (let i = 0; i < n; i++) for (const s of [-1, 1]) { const t = 0.2 + 0.72 * (i + (s > 0 ? 0.34 : 0) + rr(-0.08, 0.08)) / n; list.push([t, s]); }
    for (const [t, s] of list) { const [px, py] = at(t), [qx, qy] = at(t + 0.02), d = atan2(qy - py, qx - px), l = big * (0.72 + 0.5 * sin(PI * min(1, t + 0.06))) * rr(0.9, 1.1); leaflet(px, py, d - s * rr(0.72, 0.98) * (1.1 - 0.35 * t), l, s * rr(0.1, 0.24), min(1, max(0, tone + rr(-0.3, 0.3) - t * 0.3)), pale); }
    const [ex, ey] = at(1), [dx, dy] = at(0.97); leaflet(ex, ey, atan2(ey - dy, ex - dx) + rr(-0.1, 0.1), big * 0.95, rr(-0.14, 0.14), max(0, tone - 0.35), pale);
  };
  /** Star-like neem flower, white gouache with a yellow tube. */
  const flower = (x, y, r, a) => {
    g.save(); g.translate(x, y); g.rotate(a); g.scale(1, rr(0.74, 1));
    for (let i = 0; i < 5; i++) { g.save(); g.rotate(i * PI * 0.4 + rr(-0.1, 0.1)); const p = new P(); p.moveTo(0, 0); p.bezierCurveTo(r * 0.3, -r * 0.34, r * 0.86, -r * 0.34, r, -r * 0.02); p.bezierCurveTo(r * 0.86, r * 0.28, r * 0.3, r * 0.24, 0, 0); g.shadowColor = "rgba(40,60,36,.5)"; g.shadowBlur = 4; g.shadowOffsetY = 1.5; g.fillStyle = "#fdfdf6"; g.fill(p); g.shadowColor = "transparent"; const q = g.createLinearGradient(0, 0, r, 0); q.addColorStop(0, "rgba(176,188,120,.75)"); q.addColorStop(0.55, "rgba(214,220,190,.25)"); q.addColorStop(1, "rgba(255,255,250,0)"); g.fillStyle = q; g.fill(p); g.strokeStyle = "rgba(70,76,58,.6)"; g.lineWidth = 0.075; g.stroke(p); g.restore(); }
    g.fillStyle = "#f3ecc0"; g.strokeStyle = "rgba(110,90,40,.75)"; g.lineWidth = 0.08; g.beginPath(); g.arc(0, 0, r * 0.2, 0, 7); g.fill(); g.stroke(); g.fillStyle = "#b9882f"; for (let i = 0; i < 5; i++) { g.beginPath(); g.arc(cos(i * 1.257) * r * 0.13, sin(i * 1.257) * r * 0.13, r * 0.05, 0, 7); g.fill(); } g.restore();
  };
  /** A loose hanging cluster of flowers and buds. */
  const panicle = (x, y, L, lean) => {
    const pts = []; g.strokeStyle = "rgba(134,142,84,.95)"; g.lineWidth = 0.22; g.lineCap = "round";
    for (let i = 0; i < 9; i++) { const t = 0.12 + 0.86 * i / 9, s = i % 2 ? 1 : -1, px = x + lean * L * t, py = y + L * t, l = L * (0.3 - 0.16 * t), ex = px + s * l, ey = py + l * 0.75; g.beginPath(); g.moveTo(x + lean * L * max(0, t - 0.15), y + L * max(0, t - 0.15)); g.lineTo(px, py); g.quadraticCurveTo(px + s * l * 0.6, py + l * 0.1, ex, ey); g.stroke(); pts.push([ex, ey], [px + s * l * 0.5, py + l * 0.55 + 0.8]); }
    for (const [px, py] of pts) if (R() < 0.72) flower(px, py, rr(1.5, 2.1), rr(0, 6)); else { g.save(); g.translate(px, py); g.rotate(rr(0.6, 2.4)); g.fillStyle = "#f8f8ea"; g.strokeStyle = "rgba(70,76,58,.6)"; g.lineWidth = 0.08; g.beginPath(); g.ellipse(0, 0, 0.95, 0.46, 0, 0, 7); g.fill(); g.stroke(); g.restore(); }
  };
  const wash = () => { // pigment settles in the paper: granulation and soft pools
    pixels(g, (x, y, d, o) => { const s = max(0, 1 - (d[o] + d[o + 1] + d[o + 2]) / 700), q = 1 + s * (0.42 * (fbm(x * 0.9, y * 0.9) - 0.5) + 0.3 * (noise(x * 5, y * 5) - 0.5)) + 0.03 * (noise(x * 3.4, y * 3.4) - 0.5); for (let k = 0; k < 3; k++) d[o + k] = min(255, d[o + k] * q); });
  };
  if (arg === "leaf") { seed(91); leaflet(3, 9, 0.12, 26, 0.16, 0.5, 0); flower(44, 10, 4.4, 0.5); return; }

  paper(); seed(4127);
  const th = (x) => 13.5 - 0.028 * x + 7.2 * sin(PI * min(1, max(0, (x - 3) / 94))) + 0.5 * sin(x * 0.21); // the thread
  // pale sprays behind, as if still wet
  for (const [x, L, lean, sway, t] of [[17, 40, 0.14, -0.1, 0.6], [36, 33, -0.1, 0.1, 0.5], [57, 43, 0.1, 0.08, 0.7], [76, 36, -0.12, 0.06, 0.5], [93, 42, 0.02, -0.14, 0.6]]) spray(x, th(x), L, lean, sway, t, 0.62, 6);
  // drawn thread: two twisted strands with a soft shadow
  const thread = () => { g.lineCap = "round"; for (const [w, c, o] of [[0.8, "rgba(74,70,40,.22)", 0.7], [0.85, "#a88545", 0], [0.3, "rgba(247,236,205,.9)", -0.12]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); for (let x = -2; x <= 102; x += 1) g[x > -2 ? "lineTo" : "moveTo"](x, th(x) + o); g.stroke(); } g.lineWidth = 0.13; g.strokeStyle = "rgba(92,66,26,.75)"; for (let x = -2; x < 102; x += 0.85) { g.beginPath(); g.moveTo(x, th(x) + 0.42); g.lineTo(x + 0.6, th(x) - 0.42); g.stroke(); } };
  thread();
  const knot = (x) => { const y = th(x); for (let i = -2; i <= 2; i++) { g.strokeStyle = i % 2 ? "#e9dcb8" : "#c9a868"; g.lineWidth = 0.52; g.beginPath(); g.moveTo(x - 1.5, y + 0.6 + i * 0.42); g.quadraticCurveTo(x, y + 1.3 + i * 0.42, x + 1.5, y + 0.4 + i * 0.42); g.stroke(); } g.strokeStyle = "rgba(70,50,20,.6)"; g.lineWidth = 0.1; g.beginPath(); g.ellipse(x, y + 0.7, 1.7, 1.5, 0, 0, 7); g.stroke(); g.strokeStyle = "#d8c393"; g.lineWidth = 0.34; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(x, y - 0.6); g.bezierCurveTo(x + s * 1.2, y - 3.4, x + s * 3, y - 3, x + s * 2.6, y - 1); g.stroke(); } };
  const bunch = (x, a) => { const y = th(x); for (const q of a) spray(x + q[5], y, q[0], q[1], q[2], q[3], 0, q[4]); };
  bunch(8, [[32, -0.16, 0.05, 0.75, 6, -0.6], [37, 0.08, 0.06, 0.5, 7, 0.4]]);
  bunch(27, [[29, 0.24, -0.06, 0.7, 6, 0.6], [34, -0.16, 0.08, 0.35, 6, -0.4]]);
  bunch(48, [[29, -0.24, 0.1, 0.75, 6, -0.7], [26, 0.3, -0.1, 0.6, 5, 0.7], [35, 0.03, 0.02, 0.45, 7, 0]]);
  bunch(70, [[31, 0.2, -0.04, 0.6, 6, 0.5], [37, -0.13, 0.1, 0.4, 6, -0.5]]);
  bunch(92, [[35, 0.12, -0.03, 0.75, 6, 0.5], [45, -0.09, -0.02, 0.5, 8, -0.4]]);
  wash();
  panicle(17.5, th(17.5), 24, 0.05); panicle(38, th(38), 19, -0.08); panicle(60, th(60), 25, 0.04); panicle(81, th(81), 20, -0.05);
  for (const x of [8, 27, 48, 70, 92]) knot(x);
  grain(g, 0.02); void hypot;
}
if (!only || only === "bg") await paint(draw, { W: quick ? 540 : 1080, out: dest(K, "bg"), quality: 74 });
if (!only || only === "leaf") await paint(draw, { W: 540, H: 220, unit: 1000, arg: "leaf", out: dest(K, "leaf"), quality: 80 });
