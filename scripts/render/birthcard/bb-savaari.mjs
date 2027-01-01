// Art of the birth card "Savaari": five animals in layered cut paper walk up a winding path. The elephant leads; its cloth is left plain for the parents' names.
//   node scripts/render/birthcard/bb-savaari.mjs [out file] [width]
import { paint } from "./bb-pagla.kit.mjs";

function draw(g, K, W) {
  const { rr, fbm, noise } = K, k = W / 100, { sin, cos, PI, hypot, atan2 } = Math;
  const C = { sun: "#f5d077", back: "#e0a833", cream: "#f6e7c1", ink: "#1f3a2d", rust: "#b8431f", green: "#2f6b4f", leaf: "#4f8a5c", gold: "#ebbb4b", clay: "#d26a33", night: "#16291f" };
  /** Smooth closed or open line through points. */
  const line = (p, closed) => { const q = new Path2D(), n = p.length, at = (i) => (closed ? p[(i + n) % n] : p[Math.max(0, Math.min(n - 1, i))]); q.moveTo(...p[0]); for (let i = 0; i < (closed ? n : n - 1); i++) { const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2), t = 1 / 6; q.bezierCurveTo(b[0] + (c[0] - a[0]) * t, b[1] + (c[1] - a[1]) * t, c[0] - (d[0] - b[0]) * t, c[1] - (d[1] - b[1]) * t, c[0], c[1]); } if (closed) q.closePath(); return q; };
  /** A strip that gets thinner: pts with widths w0 to w1. */
  const limb = (p, w0, w1, round = true) => { const pts = []; for (let i = 0; i < p.length - 1; i++) for (let s = 0; s < 8; s++) { const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)], t = s / 8, f = (j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t ** 3); pts.push([f(0), f(1)]); } pts.push(p[p.length - 1]); const L = [], R = []; pts.forEach((q, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], h = hypot(b[0] - a[0], b[1] - a[1]) || 1, w = (w0 + (w1 - w0) * i / (pts.length - 1)) / 2, nx = -(b[1] - a[1]) / h * w, ny = (b[0] - a[0]) / h * w; L.push([q[0] + nx, q[1] + ny]); R.unshift([q[0] - nx, q[1] - ny]); }); const o = new Path2D(), cap = (q, a, w) => (round ? [0.25, 0.5, 0.75].map((t) => [q[0] + cos(a + PI / 2 - t * PI) * w / 2, q[1] + sin(a + PI / 2 - t * PI) * w / 2]) : []), n = pts.length, ang = (u, v) => atan2(v[1] - u[1], v[0] - u[0]); [...L, ...cap(pts[n - 1], ang(pts[n - 2], pts[n - 1]), w1), ...R, ...cap(pts[0], ang(pts[1], pts[0]), w0)].forEach((q) => o.lineTo(...q)); o.closePath(); return o; };
  const oval = (x, y, a, b = a, r = 0) => { const q = new Path2D(); q.ellipse(x, y, a, b, r, 0, 7); return q; }, poly = (p) => { const q = new Path2D(); p.forEach((a) => q.lineTo(...a)); q.closePath(); return q; };
  /** One piece of paper: soft shadow below right, the sheet, a light cut edge. h = height over what is below. */
  const sheet = (q, c, h = 1) => {
    for (const [b, o, a] of [[1.5 * h, 1.2 * h, 0.2], [0.35 * h + 0.1, 0.35 * h, 0.3]]) { g.save(); g.shadowColor = `rgba(58,30,6,${a})`; g.shadowBlur = b * k * 1.6; g.shadowOffsetX = o * 0.75 * k; g.shadowOffsetY = o * k; g.fillStyle = c; g.fill(q); g.restore(); }
    g.save(); g.clip(q); g.lineWidth = 0.34; g.strokeStyle = "rgba(255,246,220,.34)"; g.translate(0.12, 0.14); g.stroke(q); g.translate(-0.26, -0.3); g.strokeStyle = "rgba(40,16,0,.2)"; g.stroke(q); g.restore();
  };
  const ink = (q, c) => { g.fillStyle = c; g.fill(q); }, rule = (q, c, w) => { g.strokeStyle = c; g.lineWidth = w; g.lineCap = "round"; g.stroke(q); };
  const at = (x, y, s, flip, f) => { g.save(); g.translate(x, y); g.scale(flip ? -s : s, s); f(); g.restore(); };
  const far = (c) => ({ "#b8431f": "#8f3116", "#1f3a2d": "#132419", "#2f6b4f": "#1f4d38" })[c];

  g.fillStyle = C.gold; g.fillRect(0, 0, 100, 200);
  sheet(oval(61, 30, 30), C.sun, 0.5);
  // sal trees, tone on tone
  const tree = (x, y, h, s, seed) => { K.seed(seed); const c = C.back; sheet(limb([[x, y], [x + s * 0.5, y - h * 0.5], [x, y - h]], 2.2 * s, 0.9 * s), c, 0.35); for (let i = 0; i < 15; i++) { const t = 0.36 + 0.66 * i / 15, side = i % 2 ? 1 : -1, l = (9.6 - 5 * t) * s * rr(0.85, 1.1), a = side > 0 ? -0.5 : PI + 0.5, bx = x + 0.2 * s, by = y - h * t; g.save(); g.translate(bx, by); g.rotate(a + rr(-0.14, 0.14)); const q = new Path2D(); q.moveTo(0, 0); q.bezierCurveTo(l * 0.3, -l * 0.36, l * 0.8, -l * 0.24, l, 0); q.bezierCurveTo(l * 0.8, l * 0.24, l * 0.3, l * 0.36, 0, 0); sheet(q, c, 0.3); rule(line([[l * 0.08, 0], [l * 0.9, 0]]), "rgba(246,231,193,.28)", 0.16); g.restore(); } };
  tree(7, 60, 48, 1, 3); tree(95, 118, 50, 0.95, 9); tree(94, 197, 46, 0.9, 5);
  // the path: three bands, each climbs the other way
  const A = (x) => 57.5 - 0.045 * x - 0.9 * sin(x * 0.07), B = (x) => 110.5 + 0.05 * x + 0.9 * sin(x * 0.065 + 1), D = (x) => 194.6 - 0.035 * x - 0.8 * sin(x * 0.07 + 2);
  const band = (f, d) => { const p = []; for (let x = -4; x <= 104; x += 2) p.push([x, f(x)]); for (let x = 104; x >= -4; x -= 2) p.push([x, f(x) + d(x)]); return poly(p); };
  const tuft = (x, y, s, c) => { for (const a of [-0.5, -0.22, 0.05, 0.3, 0.55]) { const h = (3.4 - Math.abs(a) * 2.4) * s; const q = new Path2D(); q.moveTo(x + a * 1.6 - 0.28 * s, y + 0.5); q.quadraticCurveTo(x + a * 2 * s, y - h * 0.5, x + a * 5 * s, y - h); q.quadraticCurveTo(x + a * 3 * s + 0.4 * s, y - h * 0.4, x + a * 1.6 + 0.34 * s, y + 0.5); q.closePath(); sheet(q, c, 0.25); } };
  const bloom = (x, y, h, c) => { rule(line([[x, y], [x + 0.5, y - h * 0.5], [x, y - h]]), C.ink, 0.36); for (let i = 0; i < 6; i++) { const a = i / 6 * 2 * PI; sheet(oval(x + cos(a) * 0.95, y - h + sin(a) * 0.95, 0.9, 0.55, a), c, 0.18); } sheet(oval(x, y - h, 0.6), C.sun, 0.18); };
  const ground = (f, deep, tufts, blooms) => { sheet(band(f, () => (deep ? 20 : 6.6)), C.green, 1.1); sheet(band((x) => f(x) + 1.5 + 0.5 * sin(x * 0.3), () => (deep ? 20 : 3.4)), C.leaf, 0.4); const q = []; for (let x = 2; x < 100; x += 3.4) q.push(x); for (const x of q) sheet(oval(x, f(x) + 3.5 + 0.5 * sin(x * 0.3), 0.46), C.cream, 0.15); for (const [x, s] of tufts) tuft(x, f(x) + 0.5, s, C.ink); for (const [x, h, c] of blooms) bloom(x, f(x) + 0.4, h, c); };

  const col = (x, w, h, c, nails) => { const q = new Path2D(); q.moveTo(x - w / 2, -h); q.bezierCurveTo(x - w * 0.56, -h * 0.5, x - w * 0.42, -3, x - w * 0.54, 0); q.lineTo(x + w * 0.56, 0); q.bezierCurveTo(x + w * 0.44, -3, x + w * 0.5, -h * 0.5, x + w / 2, -h); q.bezierCurveTo(x + w * 0.46, -h - w * 0.5, x - w * 0.46, -h - w * 0.5, x - w / 2, -h); q.closePath(); sheet(q, c, 0.5); if (nails) for (const d of [-0.26, 0.08, 0.4]) ink(oval(x + d * w, -0.55, 0.62, 0.72), C.cream); };
  const elephant = () => {
    const c = C.rust, dk = far(c); rule(line([[4.6, -25], [1.4, -19], [2.4, -12], [0.8, -8]]), dk, 0.9); sheet(limb([[0.8, -8.4], [0.2, -5.4]], 1.5, 0.5), C.ink, 0.3);
    col(20.5, 7.4, 15, dk); col(43.5, 7, 16, dk, false);
    sheet(line([[4, -22], [5.6, -30], [12, -35.4], [24, -36.4], [35, -35.4], [40, -38.6], [46.4, -39.4], [51.6, -35.6], [53.6, -29], [53, -22], [47, -18.6], [43, -14], [32, -11.4], [16, -11.6], [6.4, -14.4]], true), c, 1);
    sheet(limb([[51, -27], [55, -20], [60.4, -18.4], [64.4, -23], [63.4, -29.4], [60, -31]], 7.6, 2.3), c, 0.7); for (let i = 0; i < 6; i++) rule(line([[53 + i * 1.5, -22.4 + i * 0.75], [55 + i * 1.5, -25 + i * 0.95]]), "rgba(60,14,0,.34)", 0.26);
    col(11.4, 8.4, 17, c, true); col(37.4, 8, 18, c, true);
    sheet(limb([[50, -21.6], [54, -16.6], [59, -15.4]], 2, 0.5), C.cream, 0.5);
    // cloth with an embroidered edge: the middle stays plain
    sheet(line([[8.6, -37.2], [15, -38.3], [24, -38.4], [33, -37.6], [33.8, -28], [34, -16.4], [33.6, -14.4], [20, -13.6], [8, -14.4], [7.4, -17], [8, -28]], true), C.ink, 0.8);
    const edge = [[10, -35.8], [20, -37], [31.7, -36.2], [32.3, -26], [32.5, -16], [20, -15.1], [9, -15.8], [9.4, -26]]; sheet(line(edge, true), C.clay, 0.25);
    for (let i = 0; i < 12; i++) { const x = 9.8 + i * 2; ink(poly([[x, -14.8], [x + 0.75, -15.9], [x + 1.5, -14.8], [x + 0.75, -13.9]]), C.sun); }
    sheet(line([[11, -34.9], [20, -35.9], [30.8, -35.2], [31.2, -26], [31.4, -17.6], [20, -16.8], [10.1, -17.4], [10.5, -26]], true), C.cream, 0.3);
    for (let i = 0; i < 9; i++) { const x = 8.9 + i * 3.02; rule(line([[x, -14], [x, -12.6]]), C.ink, 0.3); sheet(oval(x, -12, 0.72), C.sun, 0.2); }
    sheet(limb([[35, -36.4], [34.6, -28], [34.2, -20]], 1.3, 1.2), C.sun, 0.3);
    // head: cap, ear, eye
    sheet(line([[40.4, -39.4], [46.4, -40.2], [51.6, -36.4], [53, -31], [50, -32.4], [46, -35.4], [41.6, -36.4]], true), C.ink, 0.4); for (const [x, y] of [[43.6, -38.3], [46.8, -37.9], [49.6, -35.8], [51.4, -33.3]]) sheet(oval(x, y, 0.72), C.sun, 0.15); sheet(oval(52.5, -29.6, 1, 1.3), C.sun, 0.25);
    sheet(line([[39, -34.6], [44, -34], [46.4, -28.6], [45.2, -21.6], [41.2, -17.2], [36.9, -19.6], [35.4, -26.4], [36.3, -32]], true), dk, 0.9); sheet(line([[39.6, -32.6], [43, -32], [44.8, -28], [43.8, -22.6], [41, -19.6], [38.2, -21.8], [37.1, -26.8], [37.8, -30.8]], true), C.clay, 0.25);
    ink(oval(49.4, -28.6, 1.25, 1), C.cream); ink(oval(49.6, -28.6, 0.72), C.night); rule(line([[48, -30], [49.6, -30.4], [51, -29.6]]), dk, 0.3);
  };
  const buck = () => {
    const c = C.ink; for (const p of [[[7, -13], [8.6, -8], [7.4, -4], [8, 0]], [[19, -13], [20.8, -7], [20, 0]]]) sheet(limb(p, 2.2, 0.9), far(c), 0.3);
    sheet(line([[1.6, -14.4], [3.4, -18.6], [10, -19], [16, -19.6], [19.4, -24.6], [21, -28.6], [24, -28.4], [28.6, -25.4], [28.2, -23.8], [24.6, -23.4], [22.6, -18], [20, -12.6], [13, -11.4], [5, -11.8]], true), c, 0.9);
    sheet(line([[3, -13], [8, -14.4], [15, -14], [20.4, -16.4], [21, -14], [19, -12], [13, -11.2], [5, -11.6]], true), C.cream, 0.25); sheet(line([[26, -25], [28.6, -25.2], [28.2, -23.8], [25.4, -23.5]], true), C.cream, 0.2); sheet(oval(24, -26.4, 1.2, 0.95), C.cream, 0.15); ink(oval(24.2, -26.4, 0.55), C.night);
    for (const p of [[[4.4, -14], [3, -8.4], [4.6, -4.4], [3.6, 0]], [[16.6, -13], [16.9, -7], [16, -3.4], [16.6, 0]]]) sheet(limb(p, 2.5, 1), c, 0.45);
    sheet(line([[19.6, -27.4], [16.6, -29.6], [15.2, -28.6], [17, -26.6]], true), c, 0.4);
    for (const d of [0, 1.8]) { const p = []; for (let i = 0; i <= 26; i++) { const t = i / 26; p.push([21 + d * (0.6 + t * 0.7) - t * 3.4 + 1.15 * sin(t * 15) * (1 - t * 0.7), -28.2 - t * 14.4]); } sheet(limb(p, 1.3, 0.3), C.rust, 0.35); }
    sheet(limb([[2, -17], [0.4, -13.6]], 1.4, 0.5), C.cream, 0.3); sheet(limb([[17.4, -21.6], [22.6, -18.4]], 1.2, 1.2), C.sun, 0.3); sheet(oval(21.7, -17.2, 0.8), C.rust, 0.25);
  };
  const shag = (p, amp, step) => { const o = [], n = p.length; for (let i = 0; i < n; i++) { const a = p[i], b = p[(i + 1) % n], h = hypot(b[0] - a[0], b[1] - a[1]), m = Math.max(1, Math.round(h / step)); for (let j = 0; j < m; j++) { const t = j / m, nx = (b[1] - a[1]) / h, ny = -(b[0] - a[0]) / h; o.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], [a[0] + (b[0] - a[0]) * (t + 0.55 / m) + nx * amp * rr(0.6, 1.2) - 0.3, a[1] + (b[1] - a[1]) * (t + 0.55 / m) + ny * amp * rr(0.6, 1.2) + 0.25]); } } return poly(o); };
  const bear = () => {
    K.seed(21); const c = C.ink, paw = (x, d) => { sheet(shag([[x - 3.2, -8.6], [x - 2, -12], [x + 1.6, -12.6], [x + 3.4, -9], [x + 2.7, -5], [x + 3.4, -0.6], [x - 2.4, -0.6], [x - 2.7, -5]], 0.45, 1.2), d, 0.5); for (const e of [0.6, 1.9, 3.2]) sheet(limb([[x + e, -0.9], [x + e + 1.1, -0.3]], 0.72, 0.3), C.cream, 0.15); };
    paw(12.4, far(c)); paw(27, far(c));
    sheet(shag([[2, -7], [0.8, -13], [3.4, -19.4], [9, -22.6], [16, -22.4], [21, -23.6], [26, -22], [27, -10], [20, -6.4], [9, -5.6]], 0.75, 1.5), c, 0.9);
    sheet(oval(24.4, -26, 2.5), c, 0.5); sheet(oval(24.5, -25.9, 1.3), C.rust, 0.2);
    sheet(shag([[20.6, -14], [20, -20], [23, -25], [28.4, -25.4], [32.6, -21.6], [33.6, -16.6], [29, -12.4], [24, -11.6]], 0.55, 1.3), c, 0.8); sheet(oval(30.2, -25.4, 2.3), c, 0.4); sheet(oval(30.3, -25.3, 1.2), C.rust, 0.2);
    sheet(line([[29.4, -19.6], [33, -20], [37.4, -17.4], [38, -15], [35.4, -13.6], [31, -13.6], [28.6, -16]], true), C.cream, 0.5); sheet(oval(37.2, -16.8, 1.5, 1.15, 0.3), C.night, 0.2); rule(line([[36.8, -15.4], [34.4, -14.5], [32, -15.6], [31.4, -16.6]]), C.ink, 0.3);
    ink(oval(30.5, -20.9, 1.15), C.cream); ink(oval(30.7, -20.9, 0.66), C.night); sheet(limb([[21, -14], [24, -9.4], [27.4, -9.8]], 1.6, 1), C.cream, 0.3);
    paw(6.4, c); paw(21.4, c);
  };
  const peacock = () => { // faces right, train to the left
    const c = C.green; for (const x of [0, 2.6]) { rule(line([[x + 1, -7], [x + 0.6, -3.4], [x + 1.2, 0]]), C.rust, 0.6); rule(line([[x - 0.6, 0], [x + 1.2, -0.1], [x + 3, 0.1]]), C.rust, 0.55); }
    sheet(line([[3, -14], [-6, -17.6], [-20, -15.6], [-34, -9], [-41, -3], [-40, -0.4], [-30, -0.6], [-16, -3.6], [-4, -6.4]], true), C.leaf, 0.9);
    const eye = (x, y, s, a) => { g.save(); g.translate(x, y); g.rotate(a); sheet(oval(0, 0, 2.5 * s, 1.9 * s), C.ink, 0.35); ink(oval(-0.1, 0, 2 * s, 1.45 * s), C.sun); ink(oval(-0.25, 0, 1.5 * s, 1.05 * s), C.rust); ink(oval(-0.5, 0, 0.9 * s, 0.68 * s), C.ink); g.restore(); };
    for (let r = 0; r < 4; r++) for (let i = 0; i < 7 - (r % 2); i++) { const t = (i + 0.5 + (r % 2) * 0.5) / 7, x = -5 - t * 32, top = -16.4 + 13.6 * t ** 1.35, bot = -6.4 + 5.2 * t, y = top + (bot - top) * (0.16 + r * 0.235); eye(x, y, 0.94 - 0.14 * Math.abs(r - 1.5) - (t > 0.9 ? 0.12 : 0), -0.3 + 0.1 * r); }
    sheet(line([[-7, -12], [-3, -16.6], [3, -17.4], [6.4, -14], [6, -8.6], [1, -6], [-4.4, -7.6]], true), c, 0.8); sheet(line([[-9.6, -10], [-4, -14], [2, -13.4], [1.4, -9.6], [-4, -8]], true), C.cream, 0.4); for (let i = 0; i < 5; i++) rule(line([[-7.6 + i * 1.9, -10 - i * 0.2], [-6.4 + i * 1.9, -12 - i * 0.12]]), C.ink, 0.34);
    sheet(limb([[3.4, -12], [6.4, -17], [6, -22], [8, -26]], 7, 3), c, 0.7); sheet(oval(8.6, -26.4, 2.5, 2.2), c, 0.5); sheet(poly([[10.6, -27.4], [14, -25.8], [10.6, -25]]), C.cream, 0.3); ink(oval(9.1, -26.8, 1.2, 0.8), C.cream); ink(oval(9.3, -26.8, 0.55), C.night);
    for (const a of [-0.5, -0.2, 0.1, 0.4]) { const x = 7.8 + sin(a) * 5.4, y = -28 - cos(a) * 4.6; rule(line([[7.8, -28.2], [x, y]]), C.ink, 0.26); sheet(oval(x, y, 0.72), C.rust, 0.2); }
  };
  const tortoise = () => {
    const c = C.clay; for (const x of [5, 18]) sheet(limb([[x, -4], [x + 0.6, 0]], 4, 3.4), c, 0.4); sheet(limb([[20, -5], [25, -7.6], [27.6, -8.4]], 3.4, 4.2), c, 0.5); ink(oval(28.2, -9, 0.55), C.night); rule(line([[28.4, -7], [29.6, -7.4]]), far(C.rust), 0.26); sheet(limb([[1, -3], [-1.6, -1.6]], 1.6, 0.4), c, 0.3);
    const dome = line([[-0.4, -3], [2, -10], [8, -14.6], [14.6, -14.4], [20.4, -9.6], [22.6, -3.4], [20, -2.2], [10, -1.8], [1.6, -2]], true); sheet(dome, C.ink, 0.8); g.save(); g.clip(dome); for (const [x, y, r] of [[5.6, -7.6, 4.2], [11.4, -9.2, 4.4], [17.2, -7.4, 4.1], [1.6, -3, 3], [8.4, -2.6, 3.2], [14.6, -2.6, 3.2], [20.6, -2.6, 3]]) { rule(oval(x, y, r * 0.86, r * 0.86), "rgba(246,231,193,.18)", 0.3); for (let i = 0; i < 9; i++) { const a = i / 9 * 2 * PI + 0.2; rule(line([[x + cos(a) * 0.8, y + sin(a) * 0.8], [x + cos(a) * r * 0.78, y + sin(a) * r * 0.78]]), C.sun, 0.42); } ink(oval(x, y, 1), C.sun); } g.restore();
    sheet(limb([[-0.8, -2.4], [10, -1.5], [22.8, -2.6]], 1.3, 1.3), C.leaf, 0.3);
  };
  at(3.2, A(14) + 1, 0.9, false, buck); at(33, A(60) + 1, 1, false, elephant);
  ground(A, false, [[1, 0.8], [32, 1], [66, 0.8], [97, 1.1]], [[29.5, 4.4, C.cream], [94, 5, C.cream]]);
  at(39.4, B(22) + 1, 0.94, true, bear); at(54.4, B(70) + 1, 0.96, true, peacock);
  ground(B, false, [[1.5, 1], [42, 0.9], [72, 0.7], [98, 1]], [[45, 4.2, C.cream], [4, 4.6, C.rust]]);
  at(6, D(20) + 1, 0.8, false, tortoise);
  ground(D, true, [[2, 1], [36, 0.8], [58, 1.1], [80, 0.9], [97, 1.2]], [[40, 4.6, C.rust], [55, 3.6, C.cream], [84, 5, C.cream], [88, 3.6, C.rust]]);
  // paper tooth over everything
  K.grain(g, 0.06, (x, y) => 1 + 0.07 * (fbm(x * 0.012, y * 0.012) - 0.5) + 0.07 * (noise(x * 0.35, y * 0.35) - 0.5));
}
await paint("", draw, { W: Number(process.argv[3] ?? 1080), out: process.argv[2] ?? "public/templates/birthcard/bb-savaari/scene.webp", quality: 76 });
