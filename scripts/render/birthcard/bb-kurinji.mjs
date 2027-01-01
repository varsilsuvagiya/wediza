// Art of the birth card "Kurinji": the blue hill flower of the Nilgiris in loose wet watercolour, and one bee.
// Every wash is about fifteen see-through copies of a shape whose edge wanders; a last step moves pigment to the edges and into the paper grain.
//   node scripts/render/birthcard/bb-kurinji.mjs [K=14, pixels per cqw] [out]
import { paint } from "./bb-jhumar.kit.mjs";
await paint("bb-kurinji", (g, K) => {
  const W = 100 * K, H = 200 * K; let sd = 20261; const R = () => (sd = (sd * 48271) % 2147483647) / 2147483647, rr = (a, b) => a + (b - a) * R(), N = () => (R() + R() + R() + R() - 2) * 0.9;
  g.fillStyle = "#fff"; g.fillRect(0, 0, 100, 200); g.globalCompositeOperation = "multiply";
  const wander = (p, k, v) => { for (let n = 0; n < k; n++) { const q = []; for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]), s = v * (a[2] ?? 1); q.push(a, [(a[0] + b[0]) / 2 + N() * l * s, (a[1] + b[1]) / 2 + N() * l * s, (a[2] ?? 1) * rr(0.6, 1.3)]); } p = q; } return p; };
  const round = (p) => { for (let n = 0; n < 2; n++) p = p.flatMap((a, i) => { const b = p[(i + 1) % p.length], m = (t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] ?? 1]; return [m(0.25), m(0.75)]; }); return p; };
  /** lifts the paint under a shape, so that what comes next is read on its own */
  const lift = (pts, a) => { g.globalCompositeOperation = "source-over"; g.globalAlpha = a; g.fillStyle = "#fdfdff"; shape(round(pts)); g.fill(); g.globalAlpha = 1; g.globalCompositeOperation = "multiply"; };
  const shape = (p) => { g.beginPath(); p.forEach((q, i) => (i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]))); g.closePath(); };
  /** wash(points, colours, strength, looseness): wet paint, the colour runs from the first to the last colour. */
  const wash = (pts, cols, a = 1, v = 0.34, n = 14) => { pts = round(pts); const base = wander(pts, 1, v * 1.5), xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]), t = rr(0, 6.3), cx = (Math.min(...xs) + Math.max(...xs)) / 2, cy = (Math.min(...ys) + Math.max(...ys)) / 2, r = Math.max(Math.max(...xs) - cx, Math.max(...ys) - cy);
    for (let i = 0; i < n; i++) { const c = g.createLinearGradient(cx + r * Math.cos(t), cy + r * Math.sin(t), cx - r * Math.cos(t), cy - r * Math.sin(t)); cols.forEach((h, j) => c.addColorStop(cols.length > 1 ? j / (cols.length - 1) : 0, h)); g.globalAlpha = Math.min(1, a * rr(0.07, 0.13)); g.fillStyle = c; shape(wander(base, 3, v * rr(0.6, 1.25))); g.fill(); } g.globalAlpha = 1; };
  const at = (x, y, a, s) => (p) => p.map(([u, v, w]) => [x + s * (u * Math.cos(a) - v * Math.sin(a)), y + s * (u * Math.sin(a) + v * Math.cos(a)), w]);
  const BL = ["#6c7fc4", "#7f92d6", "#5f75c6", "#93a5e0", "#a295d8", "#5468b8", "#8b9ddb"], pick = (a) => a[(R() * a.length) | 0];
  const line = (pts, w0, w1, col, a = 0.8) => { g.strokeStyle = col; for (let i = 1; i < pts.length; i++) { g.globalAlpha = a * rr(0.75, 1); g.lineWidth = (w0 + ((w1 - w0) * i) / pts.length) * rr(0.8, 1.2); g.beginPath(); g.moveTo(...pts[i - 1]); g.lineTo(...pts[i]); g.stroke(); } g.globalAlpha = 1; };
  const bez = (a, b, c, d, n = 40) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n, m = 1 - t; return [0, 1].map((k) => m ** 3 * a[k] + 3 * m * m * t * b[k] + 3 * m * t * t * c[k] + t ** 3 * d[k]); });
  // one bell: narrow tube, five round lobes around an open mouth; u runs from the stalk to the mouth
  const bell = (x, y, a, s, k = 1) => { const T = at(x, y, a, s), f = rr(0.75, 1.15), c = [pick(BL), pick(BL), pick(BL)];
    const tube = T([[0, -0.07, 0.3], [0.3, -0.12, 0.4], [0.58, -0.3, 0.5], [0.8, -0.42, 0.5], [0.8, 0.42, 0.5], [0.58, 0.3, 0.5], [0.3, 0.12, 0.4], [0, 0.07, 0.3]]), lobes = [0, 4, 1, 3, 2].map((i) => { const w = (i - 2) * 0.66, e = Math.sin(w) * 0.5, q = 0.66 + 0.2 * Math.cos(w * 1.3) * f; return at(...T([[q, e]])[0].slice(0, 2), a + w * 0.75, s * rr(1, 1.2)); });
    const lobe = [[-0.16, -0.1, 0.4], [0.05, -0.24, 0.6], [0.27, -0.17, 0.7], [0.33, 0.01, 0.7], [0.27, 0.18, 0.7], [0.05, 0.24, 0.6], [-0.16, 0.1, 0.4]];
    if (k > 0.5) { lift(tube, 0.72); for (const L of lobes) lift(L(lobe), 0.72); }
    wash(tube, [c[0], "#b9c6ee"], 0.62 * k, 0.16, 12);
    for (const L of lobes) { wash(L(lobe), [pick(BL), pick(BL), R() < 0.5 ? "#d5dcf6" : "#aebbea"], 0.6 * k, 0.22, 12); if (k > 0.7) for (const v of [-0.09, 0, 0.09]) line(L([[-0.1, v * 0.4], [0.04, v * 0.8], [0.16, v * 1.2]]), 0.1, 0.04, "#3c4b9b", 0.32); }
    wash(T([[0.66, -0.13], [0.84, -0.17], [0.95, 0], [0.84, 0.17], [0.66, 0.13]]), ["#37448c", "#6a69b8"], 0.75 * k, 0.24, 11);
    if (k > 0.7) for (const v of [-0.06, 0.06]) { const [px, py] = T([[1.0, v * 1.6]])[0]; g.globalCompositeOperation = "source-over"; g.strokeStyle = "#f4f1e6"; g.lineWidth = 0.14; g.globalAlpha = 0.9; g.beginPath(); g.moveTo(...T([[0.82, v * 0.7]])[0].slice(0, 2)); g.lineTo(px, py); g.stroke(); g.fillStyle = "#f3e2a8"; g.beginPath(); g.ellipse(px, py, 0.042 * s, 0.026 * s, a, 0, 7); g.fill(); g.globalCompositeOperation = "multiply"; g.globalAlpha = 1; } };
  const GR = ["#5f7f5a", "#7c9a63", "#4b6b58", "#8aa57a", "#56766a"];
  const leaf = (x, y, a, s, k = 1, w = 0.24) => { const T = at(x, y, a, s), b = rr(-0.12, 0.12); const LF = T([[0, 0, 0.2], [0.2, -w * 0.75 + b * 0.3, 0.6], [0.5, -w + b, 0.7], [0.8, -w * 0.5 + b, 0.5], [1.05, b * 1.3, 0.2], [0.8, w * 0.5 + b, 0.5], [0.5, w + b, 0.7], [0.2, w * 0.75 + b * 0.3, 0.6]]); if (k > 0.5) lift(LF, 0.5); wash(LF, [pick(GR), pick(GR), R() < 0.4 ? "#9aa9d6" : "#b4c8a0"], k * 0.68, 0.2, 13);
    if (k > 0.6) { line(T([[0, 0], [0.3, b * 0.4], [0.6, b * 0.9], [1, b * 1.2]]), 0.2, 0.07, "#36513f", 0.5); for (let i = 1; i < 6; i++) for (const d of [-1, 1]) line(T([[i * 0.15, b * i * 0.17], [i * 0.15 + 0.13, b * i * 0.17 + d * w * 0.7 * Math.sin(i * 0.52)]]), 0.11, 0.05, "#36513f", 0.3); } };
  // a flowering spike: whorls of bells up the last part of a stem, small and closed towards the tip
  const spike = (p, len, s, k = 1) => { const n = p.length - 1, tip = p[n], a = Math.atan2(tip[1] - p[n - 4][1], tip[0] - p[n - 4][0]), on = (d) => { if (d < 0) return [tip[0] - d * Math.cos(a), tip[1] - d * Math.sin(a), a]; let i = n, l = 0, h = 0; for (; i > 0; i--) { h = Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); if (l + h >= d) break; l += h; } const e = (d - l) / h, b = p[i], c = p[i - 1]; return [b[0] + (c[0] - b[0]) * e, b[1] + (c[1] - b[1]) * e, Math.atan2(b[1] - c[1], b[0] - c[0])]; };
    const mid = on(len * 0.4); wash(Array.from({ length: 10 }, (_, j) => { const t = j * 0.628, u = len * 0.62 * rr(0.8, 1.15) * Math.cos(t), v = s * 1.5 * rr(0.7, 1.25) * Math.sin(t); return [mid[0] + u * Math.cos(a) - v * Math.sin(a), mid[1] + u * Math.sin(a) + v * Math.cos(a)]; }), [pick(BL), "#dfe6f8"], 0.15 * k, 0.5, 12);
    line(Array.from({ length: 12 }, (_, i) => on(len * (0.2 - i * 0.05)).slice(0, 2)), 0.9, 0.4, "#6b8a5e", 0.9 * k);
    for (let i = 0; i < 9; i++) { const q = on(-len * 0.34 + i * len * 0.035), d = (i % 2 ? 1 : -1) * (0.25 + i * 0.07), T = at(q[0], q[1], q[2] + d, s * (0.34 + i * 0.03)); wash(T([[0, -0.1], [0.55, -0.24], [1.05, 0], [0.55, 0.24], [0, 0.1]]), [pick(BL), "#8fa88c"], 0.95 * k, 0.16, 10); }
    const m = Math.round(len / (s * 0.52)); for (let i = 0; i < m; i++) { const t = i / (m - 1), q = on(len * (0.95 - t * 1.0)), z = s * (1.06 - t * 0.42); for (const d of [-1, 1]) { leaf(q[0], q[1], q[2] + d * 1.75, z * 0.55, 0.7 * k, 0.2); bell(q[0], q[1], q[2] + d * (1.28 - t * 0.5) * rr(0.9, 1.1), z * rr(0.95, 1.1), k); } if (i % 2 === 0 || t < 0.6) bell(q[0], q[1], q[2] + rr(-0.5, 0.5), z * 0.72, k); } };

  g.save(); g.translate(-7, 15);
  // far washes: the same hill, out of focus
  for (const [x, y, r, c] of [[10, 150, 26, "#dfe4f5"], [30, 178, 32, "#dbe3ea"], [6, 110, 17, "#e4e7f6"], [38, 138, 18, "#e6e8f7"], [20, 192, 30, "#d7e3d8"], [58, 192, 20, "#e2e9ec"]]) for (let i = 0; i < 3; i++) wash(Array.from({ length: 9 }, (_, j) => { const a = (j / 9) * 6.283, q = r * rr(0.65, 1.15); return [x + q * Math.cos(a), y + q * Math.sin(a) * 1.05]; }), [c, "#eef0fa"], 0.75, 0.5, 10);
  g.filter = `blur(${K * 0.5}px)`; for (const [x, y, a, s] of [[4, 96, -1.3, 8], [47, 158, -1.1, 8], [33, 102, -1.4, 7]]) spike(bez([x - 2, y + 30], [x - 2, y + 20], [x, y + 10], [x, y]), 17, s * 0.8, 0.3); g.filter = "none";

  // stems, then leaves, then heads from back to front
  const S = [[[7, 204], [4, 150], [8, 100], [17, 66]], [[16, 204], [19, 165], [25, 125], [31, 88]], [[2, 204], [0, 170], [-2, 140], [7, 117]], [[24, 204], [30, 180], [39, 155], [46, 130]], [[12, 204], [14, 180], [14, 160], [22, 142]], [[30, 204], [33, 195], [34, 184], [37, 176]], [[10, 204], [6, 190], [4, 180], [6, 168]]], P = S.map((s) => bez(...s));
  P.forEach((p, i) => { const e = (d) => p.filter((_, j) => j % 4 === 0).map(([x, y], j, q) => [x + d * (0.62 - (0.27 * j) / q.length), y, 0.5]); wash([...e(-1), ...e(1).reverse()], [pick(GR), "#9fb58a", pick(GR)], 0.95, 0.07, 11); const n = p.length - 1; for (const t of i < 2 ? [0.3, 0.46, 0.62, 0.78] : [0.3, 0.55, 0.78]) { const q = p[(t * n) | 0], b = p[((t * n) | 0) + 1], a = Math.atan2(b[1] - q[1], b[0] - q[0]); for (const d of [-1, 1]) leaf(q[0], q[1], a + d * rr(0.7, 1.15), rr(11, 16), rr(0.75, 1), 0.2); } });
  const sz = [9.2, 10.6, 9.6, 10.8, 12.2, 10.4, 11.5];
  [0, 2, 1, 3, 6, 4, 5].forEach((i) => { const p = P[i], n = p.length - 1, a = Math.atan2(p[n][1] - p[n - 3][1], p[n][0] - p[n - 3][0]); spike(p, [23, 25, 20, 21, 22, 15, 19][i], sz[i] * 0.72); });

  g.restore();
  // one bee, coming in from the right
  { const T = at(37, 77, 2.75, 1); const el = (x, y, a, b, r = 0) => Array.from({ length: 10 }, (_, j) => { const t = (j / 10) * 6.283, u = a * Math.cos(t), v = b * Math.sin(t); return [x + u * Math.cos(r) - v * Math.sin(r), y + u * Math.sin(r) + v * Math.cos(r)]; });
    wash(T(el(-0.9, 2.0, 2.4, 0.95, 2.1)), ["#b9c4dc", "#dfe5f2"], 0.8, 0.14, 9); wash(T(el(-2.3, 1.6, 1.7, 0.7, 2.5)), ["#b9c4dc", "#dfe5f2"], 0.8, 0.14, 9); for (const p of [[[0, 0.6], [-1, 2.2], [-2, 3.8]], [[0, 0.6], [-0.4, 2.4], [-1.2, 3.9]]]) line(T(p), 0.09, 0.05, "#3a4152", 0.7);
    wash(T(el(-2.5, -0.2, 2.1, 1.15)), ["#e2a93a", "#c98420"], 1.3, 0.1, 11); wash(T(el(0.1, 0, 1.35, 1.2)), ["#c58a2e", "#8a5a22"], 1.3, 0.24, 11); wash(T(el(1.75, -0.1, 0.72, 0.74)), ["#3b2f2a"], 1.5, 0.1, 11);
    for (const x of [-1.5, -2.5, -3.5]) wash(T(el(x, -0.2, 0.27, 1.05 - Math.abs(x + 2.3) * 0.22)), ["#35291f"], 1.7, 0.1, 10); for (const p of [[[2.2, 0.1], [2.9, 0.7], [3.2, 0.5]], [[2.2, -0.2], [3, 0], [3.4, -0.3]], [[-0.3, -1], [-0.9, -1.9], [-1.4, -2]], [[0.4, -1], [0.3, -1.9], [-0.1, -2.3]], [[-1.2, -1], [-2, -1.8], [-2.6, -1.9]]]) line(T(p), 0.16, 0.1, "#33291f", 0.9); }
  // brush splashes
  for (let i = 0; i < 46; i++) { const x = rr(-2, 66), y = rr(58, 196), r = 0.12 + 0.6 * R() ** 4; if (x > 40 && y < 196) continue; wash([[x - r, y], [x, y - r], [x + r, y], [x, y + r]], [R() < 0.75 ? pick(BL) : pick(GR)], rr(0.3, 0.9), 0.2, 6); }

  // pigment settles: darker where a wash ends, grainy in the valleys of the paper
  const src = g.getImageData(0, 0, W, H), d = src.data, c2 = document.createElement("canvas"); c2.width = W; c2.height = H; const h = c2.getContext("2d"); h.filter = `blur(${K * 0.28}px)`; h.drawImage(g.canvas, 0, 0); const b = h.getImageData(0, 0, W, H).data;
  const grid = (n, m) => { const a = Float32Array.from({ length: (n + 2) * (m + 2) }, R); return (u, v) => { const x = u * n, y = v * m, i = x | 0, j = y | 0, f = x - i, e = y - j, q = (p, r) => a[r * (n + 2) + p]; return (q(i, j) * (1 - f) + q(i + 1, j) * f) * (1 - e) + (q(i, j + 1) * (1 - f) + q(i + 1, j + 1) * f) * e; }; };
  const A = grid(330, 660), B = grid(120, 240), C = grid(14, 28), ground = [251, 250, 246];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = (y * W + x) * 4, u = x / W, v = y / H, gr = A(u, v) * 0.6 + B(u, v) * 0.4 - 0.5, bloom = C(u, v) - 0.5; for (let k = 0; k < 3; k++) { const o = -Math.log(Math.max(d[i + k], 6) / 255), m = -Math.log(Math.max(b[i + k], 6) / 255), e = Math.max(-0.12, Math.min(0.5, o - m)); const q = o * (1 + 0.75 * gr + 0.3 * bloom) + e * 0.95; d[i + k] = ground[k] * Math.exp(-Math.max(q, 0)) * (1 + gr * 0.022); } }
  g.putImageData(src, 0, 0);
}, { k: 14, quality: 82, name: "scene" });
