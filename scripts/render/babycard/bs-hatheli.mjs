// Art of the eCard "Hatheli": two hennaed palms held out like a bowl, seen from above, with one pair of knitted booties in them.
//   node scripts/render/babycard/bs-hatheli.mjs [scale=1.5] [out=public/templates/babycard/bs-hatheli/scene.webp]
import { fileURLToPath } from "node:url";
import { draw } from "./bs-jasud.mjs";

function scene(E, scale) {
  const { hex, mix, ss, fbm, curve, mesh, ball, tube, ground, trace, rnd, clamp } = E;
  ground((g) => {
    const q = g.createRadialGradient(50, 120, 10, 50, 110, 150); q.addColorStop(0, "#dbe7e2"); q.addColorStop(1, "#cfded9"); g.fillStyle = q; g.fillRect(-20, -20, 140, 240);
    for (let y = -20; y < 220; y += 0.5) { g.fillStyle = `rgba(${rnd() < 0.5 ? "60,110,105" : "255,255,255"},${rnd(0.02, 0.07)})`; g.fillRect(-20, y, 140, 0.24); } for (let x = -20; x < 120; x += 0.5) { g.fillStyle = `rgba(${rnd() < 0.5 ? "60,110,105" : "255,255,255"},${rnd(0.02, 0.06)})`; g.fillRect(x, -20, 0.24, 240); }
  });
  // One right-side-up left hand (thumb at the left). Units are cqw from the middle of the wrist, fingers up. Each part: points [x, y, radius, height].
  const fingers = [
    [[-10.6, -34, 4.4, 2], [-12.6, -47, 4.0, 4], [-13.4, -57, 3.7, 6.5], [-13.0, -65.5, 3.2, 9]],
    [[-3.4, -36, 4.5, 2], [-4.0, -51, 4.1, 4], [-4.2, -62, 3.8, 6.5], [-3.6, -71.5, 3.25, 9.5]],
    [[4.2, -35, 4.3, 2], [4.5, -49, 3.9, 4], [4.7, -59.5, 3.6, 6.5], [5.2, -68, 3.1, 9.5]],
    [[11.0, -31, 3.9, 2.4], [12.2, -42, 3.4, 4.6], [12.8, -50, 3.1, 7], [13.0, -56.6, 2.7, 9.5]],
  ];
  const thumb = [[-8, -10, 8.6, 0], [-15.4, -20, 6.2, 2.4], [-20.4, -31, 4.6, 5], [-22.2, -40, 4.1, 7], [-21.6, -47, 3.4, 8.4]];
  const palm = [[[0, 40, 9.6, -1], [0, 8, 9.2, -1], [0, 0, 9.8, -1]], [[-5, -8, 11, -2], [-6.4, -28, 9.6, -2.4]], [[5.4, -8, 10.4, -2], [6.8, -25, 9.2, -1.6]], [[0, -14, 12, -5], [0, -29, 10.5, -3]]];
  const smax = (a, b, k) => { const h = Math.max(0, k - Math.abs(a - b)) / k; return Math.max(a, b) + h * h * k * 0.25; };
  const dense = (pts) => curve(pts, 8), F = fingers.map((f) => dense(f.map(([x, y, r, z]) => [x, y * 1.02, r * 0.93, z]))), TH = dense(thumb), PL = palm.map(dense);
  const part = (pts, x, y) => { let d = 99, h = -99; for (let i = 0; i < pts.length - 1; i++) { const [ax, ay, ar, az] = pts[i], [bx, by, br, bz] = pts[i + 1], dx = bx - ax, dy = by - ay, t = clamp(((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy)), r = ar + (br - ar) * t, D = Math.hypot(x - ax - dx * t, y - ay - dy * t); if (D - r < d) { d = D - r; const q = D / r; h = az + (bz - az) * t + (q < 1 ? r * 0.86 * Math.sqrt(1 - q * q) : -(D - r) * 2); } } return [d, h]; };
  const hand = (x, y) => {
    let fd = 99, fh = -99; for (const f of F) { const [d, h] = part(f, x, y); fd = -smax(-fd, -d, 0.7); fh = smax(fh, h, 1); }
    let pd = 99, ph = -99; for (const f of PL) { const [d, h] = part(f, x, y); pd = -smax(-pd, -d, 4); ph = smax(ph, h, 7); }
    const [td, th] = part(TH, x, y); pd = -smax(-pd, -td, 5); ph = smax(ph, th, 5);
    const d = -smax(-pd, -fd, 3.4); let h = smax(ph, fh, 3.2);
    h += 2.3 * Math.exp(-((x + 10) ** 2 / 46 + (y + 14) ** 2 / 90)) + 1.7 * Math.exp(-((x - 10) ** 2 / 30 + (y + 12) ** 2 / 150)) - 2.2 * Math.exp(-(x * x / 50 + (y + 21) ** 2 / 90)); // mounds and the hollow
    return [d, h];
  };
  const HX = [-30, 20], HY = [-78, 42], S = 24, HENNA = "#6f2712";
  const paint = () => { const c = new OffscreenCanvas(50 * S, 120 * S), g = c.getContext("2d", { willReadFrequently: true }); g.scale(S, S); g.translate(30, 78); g.lineCap = g.lineJoin = "round";
    // Skin, warmer at the tips and the heel of the hand.
    const im = new OffscreenCanvas(250, 600), q = im.getContext("2d"), D = q.createImageData(250, 600); for (let j = 0; j < 600; j++) for (let i = 0; i < 250; i++) { const x = HX[0] + (i + 0.5) / 5, y = HY[0] + (j + 0.5) / 5; let t = 0.55 * fbm(x * 0.25 + 9, y * 0.25) ; for (const f of [...fingers, thumb]) { const e = f.at(-1); t += 0.5 * Math.exp(-((x - e[0]) ** 2 + (y - e[1]) ** 2) / 22); } t += 0.35 * Math.exp(-((x + 10) ** 2 + (y + 12) ** 2) / 60); const k = mix(hex("#d9a377"), hex("#cc7f5f"), clamp(t)); D.data.set([...k.map((v) => v * 255), 255], (j * 250 + i) * 4); } q.putImageData(D, 0, 0); g.imageSmoothingQuality = "high"; g.drawImage(im, HX[0], HY[0], 50, 120);
    const ln = (pts, w, col) => { g.strokeStyle = col; g.lineWidth = w; trace(g, curve(pts, 14)); g.stroke(); };
    // Creases of the palm and the finger joints.
    for (const [w, a] of [[0.8, 0.12], [0.3, 0.3]]) { const col = `rgba(140,62,40,${a})`; ln([[-13, -27], [-8, -25], [-2, -19], [1, -10], [0, -3]], w, col); ln([[-14.6, -27.6], [-7, -28], [2, -24], [10, -17]], w, col); ln([[14, -28], [7, -29.5], [0, -32.6], [-5, -36.4]], w, col); for (const f of fingers) for (const p of [f[1], f[2]]) ln([[p[0] - p[2] * 0.9, p[1] + 0.2], [p[0], p[1] + 0.6], [p[0] + p[2] * 0.9, p[1] + 0.2]], w, col); }
    g.strokeStyle = g.fillStyle = HENNA; const dot = (x, y, r) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
    const pet = (x, y, a, L, w, fill) => { g.save(); g.translate(x, y); g.rotate(a); g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(L * 0.3, -w, L * 0.75, -w * 0.9, L, 0); g.bezierCurveTo(L * 0.75, w * 0.9, L * 0.3, w, 0, 0); g.lineWidth = 0.24; if (fill) g.fill(); else g.stroke(); g.restore(); };
    // Fingers: filled tips, then bands of dots, lattice and leaves down to the palm.
    for (const f of [...fingers, thumb.slice(1)]) { const p = curve(f, 20), L = p.length - 1, e = p[L]; g.save(); g.beginPath(); p.slice(Math.round(L * 0.905)).forEach((q) => { g.moveTo(q[0] + 5, q[1]); g.arc(q[0], q[1], q[2] + 1.4, 0, 7); }); g.fill(); g.restore();
      for (const [t, w] of [[0.815, 0.34], [0.79, 0.2], [0.6, 0.34], [0.43, 0.34], [0.41, 0.2], [0.24, 0.3]]) { const q = p[Math.round(L * t)], q2 = p[Math.min(L, Math.round(L * t) + 2)], a = Math.atan2(q2[1] - q[1], q2[0] - q[0]) + 1.571, r = q[2] * 1.05; g.lineWidth = w; g.beginPath(); g.moveTo(q[0] - Math.cos(a) * r, q[1] - Math.sin(a) * r); g.quadraticCurveTo(q[0] + Math.cos(a - 1.571) * 0.8, q[1] + Math.sin(a - 1.571) * 0.8, q[0] + Math.cos(a) * r, q[1] + Math.sin(a) * r); g.stroke(); }
      for (let i = -3; i <= 3; i++) { const q = p[Math.round(L * 0.76)]; dot(q[0] + i * q[2] * 0.3, q[1] - 0.5 + i * i * 0.05, 0.3); }
      const a0 = Math.atan2(e[1] - p[0][1], e[0] - p[0][0]); for (const t of [0.64, 0.66]) { const q = p[Math.round(L * t)]; for (let k = -2; k <= 2; k++) pet(q[0], q[1], a0 + k * 0.5, 2.3, 0.55, k % 2 === 0); }
      const q = p[Math.round(L * 0.51)]; for (let i = -2; i <= 2; i++) for (const m of [-1, 1]) { g.lineWidth = 0.2; g.beginPath(); g.moveTo(q[0] + i * 1.5 - 1.4, q[1] - m * 1.9); g.lineTo(q[0] + i * 1.5 + 1.4, q[1] + m * 1.9); g.stroke(); }
      const m = p[Math.round(L * 0.33)]; for (let k = 0; k < 6; k++) pet(m[0], m[1], k * 1.047 + 0.52, 1.9, 0.6, true); dot(m[0], m[1], 0.35); }
    // Palm: a full-blown round flower with leaves, and a lace cuff over the wrist.
    const cx = -3, cy = -20; for (let k = 0; k < 8; k++) pet(cx, cy, k * 0.785, 3, 0.9, true); g.lineWidth = 0.3; for (const r of [3.5, 7.4]) { g.beginPath(); g.arc(cx, cy, r, 0, 7); g.stroke(); } for (let k = 0; k < 16; k++) { const a = k * 0.3927; pet(cx + Math.cos(a) * 3.7, cy + Math.sin(a) * 3.7, a, 3.4, 0.72, k % 2 === 0); dot(cx + Math.cos(a) * 8.2, cy + Math.sin(a) * 8.2, 0.3); } for (let k = 0; k < 12; k++) pet(cx + Math.cos(k * 0.5236) * 8.9, cy + Math.sin(k * 0.5236) * 8.9, k * 0.5236, 2.7, 0.9, k % 2 === 0);
    for (const s of [[[-15, -12], [-16, -20], [-18.4, -27]], [[8, -12], [12, -17], [12.6, -26]]]) { const v = curve(s, 20); g.lineWidth = 0.28; trace(g, v); g.stroke(); for (let i = 4; i < v.length; i += 6) { const a = Math.atan2(v[i][1] - v[i - 2][1], v[i][0] - v[i - 2][0]); pet(v[i][0], v[i][1], a + 0.8, 2.1, 0.6, true); pet(v[i][0], v[i][1], a - 0.8, 2.1, 0.6, true); } }
    for (const [y, w] of [[-4, 0.4], [-3, 0.2], [2.4, 0.4], [3.4, 0.2]]) ln([[-13, y - 0.6], [0, y + 0.8], [13, y - 0.6]], w, HENNA); for (let i = -7; i <= 7; i++) { pet(i * 1.5, -0.4 + 0.6 - i * i * 0.012, -1.571, 2.1, 0.55, i % 2 === 0); dot(i * 1.5 + 0.75, 1.3, 0.24); pet(i * 1.5, 4, 1.571, 2, 0.6, true); }
    // Cut the sheet to the hand.
    const A = g.getImageData(0, 0, c.width, c.height), st = 4, gw = 50 * S / st + 2, gh = 120 * S / st + 2, fld = new Float32Array(gw * gh); for (let j = 0; j < gh; j++) for (let i = 0; i < gw; i++) fld[j * gw + i] = hand(HX[0] + (i * st) / S, HY[0] + (j * st) / S)[0];
    for (let j = 0; j < c.height; j++) for (let i = 0; i < c.width; i++) { const u = i / st, v = j / st, a = u | 0, b = v | 0, fx = u - a, fy = v - b, o = b * gw + a, d = (fld[o] * (1 - fx) + fld[o + 1] * fx) * (1 - fy) + (fld[o + gw] * (1 - fx) + fld[o + gw + 1] * fx) * fy, k = (j * c.width + i) * 4; A.data[k + 3] = clamp(0.5 - d * S * 0.5) * 255; const e = 1 - 0.3 * ss(-0.5, 0, d); A.data[k] *= e; A.data[k + 1] *= e * (0.9 + 0.1 * e); A.data[k + 2] *= e * (0.9 + 0.1 * e); }
    g.putImageData(A, 0, 0); return c; };
  const GW = 251, GH = 601; let relief = Float32Array.from({ length: GW * GH }, (_, i) => Math.max(-4, hand(HX[0] + (i % GW) / 5, HY[0] + ((i / GW) | 0) / 5)[1])); // smoothed, so the joints do not show facets
  for (let n = 0; n < 7; n++) { const b = relief.slice(); for (let i = GW + 1; i < relief.length - GW - 1; i++) b[i] = relief[i] * 0.36 + (relief[i - 1] + relief[i + 1] + relief[i - GW] + relief[i + GW]) * 0.16; relief = b; }
  const skin = paint(), tilt = 0.06, WY = 177.5;
  for (const m of [1, -1]) { const X = (x, y) => { const c = Math.cos(tilt), s = Math.sin(tilt), a = x * c - y * s * 1, b = x * s + y * c; return [50 + m * (-17.5 + a), WY + b]; }; mesh((u, v) => { const x = HX[0] + u * 50, y = HY[0] + v * 120, h = relief[Math.round(v * 600) * GW + Math.round(u * 250)], [a, b] = X(x, y); return [a, b, 7 + h]; }, 250, 600, null, { tex: skin, spec: 0.12, gloss: 14, trans: 0.1, fuzz: 0.35 });
    // Bangles and the sleeve.
    const gold = hex("#d4a04a"), teal = hex("#2f6f73"); [[9.5, gold, 0.75], [11.4, hex("#b5542f"), 0.62], [13, teal, 0.62], [14.9, gold, 0.75]].forEach(([y, c, r]) => { const pts = Array.from({ length: 13 }, (_, i) => { const t = -1.45 + (i / 12) * 2.9, [a, b] = X(Math.sin(t) * 10.8, y + 1.8 * Math.cos(t)); return [a, b, 7 + 9.4 * Math.cos(t)]; }); tube(pts, (v) => r * (1 + 0.14 * Math.cos(v * 190)), () => c, { spec: 0.8, gloss: 22 }, 14, 30); });
    mesh((u, v) => { const s = (u - 0.5) * 2, t = s * 1.5, r = 13 + v * 2 + 0.5 * Math.sin(t * 9 + v * 2), [a, b] = X(Math.sin(t) * r, 18.5 + v * 20 + 2 * Math.cos(t)); return [a, b, 5 + r * 0.9 * Math.cos(t)]; }, 140, 60, (u, v) => (v < 0.2 && v > 0.03 ? mix(gold, hex("#a8702a"), 0.5 + 0.5 * Math.cos(u * 260) * Math.cos(v * 95)) : mix(teal, hex("#235559"), 0.4 * fbm(u * 60, v * 6))), { spec: 0.15, gloss: 12 }); }
  // Booties: a knitted foot, a ribbed cuff round the opening, a cord tied in a bow.
  const wool = hex("#f7e6cd"), rust = hex("#c4673f");
  const K = 1.36, bootie = (bx, by, rot, m) => { const Z = 15, R = (x, y, z) => { const c = Math.cos(rot), s = Math.sin(rot); return [bx + m * (x * c - y * s) * K, by + (x * s + y * c) * K, Z + z * K]; };
    mesh((u, v) => { const a = u * 6.2832, b = v * 3.1416, cb = Math.cos(b), sb = Math.pow(Math.sin(b), 0.74), y = -11.5 * cb, t = (1 - cb) / 2, w = (6.4 - 1.1 * ss(0.3, 0.75, t) + 0.3 * t) * sb, hh = (5.6 + 2.2 * ss(0.35, 0.9, t)) * sb, k = Math.pow(Math.abs(Math.sin(v * 84)), 0.7) * 0.34 * (0.6 + 0.4 * Math.abs(Math.sin(a * 21 + Math.floor(v * 26.7) * 1.57))); return R(Math.cos(a) * (w + k) + 0.9 * (1 - t) , y, Math.sin(a) * (hh + k)); }, 380, 300, (u, v) => { const t = (1 - Math.cos(v * 3.1416)) / 2, st = Math.pow(Math.abs(Math.sin(v * 84)), 0.5); return mix(mix(wool, rust, ss(0.01, 0, Math.abs(t - 0.14) - 0.1)), [0.5, 0.33, 0.22], 0.3 * (1 - st)); }, { fuzz: 0.5, closed: 1 });
    for (let j = 0; j < 3; j++) { const n = 64, pts = Array.from({ length: n + 1 }, (_, i) => { const a = (i / n) * 6.2832; return R(Math.cos(a) * (4.5 + j * 0.5), 5.2 + Math.sin(a) * (4.7 + j * 0.5), 11.2 - j * 1.5); }); tube(pts, (v) => (1.08 + 0.1 * Math.cos(v * 6.2832 * 24)) * K, (u, v) => mix(j === 1 ? rust : wool, [0.5, 0.33, 0.22], 0.18 * (0.5 - 0.5 * Math.cos(v * 6.2832 * 24))), { fuzz: 0.5 }, 14, 6); }
    mesh((u, v) => { const a = u * 6.2832; v = 0.02 + 0.98 * v; return R(Math.cos(a) * 4.6 * v, 5.2 + Math.sin(a) * 4.8 * v, 9.8 - 1.3 * (1 - v)); }, 40, 10, (u, v) => mix(hex("#5d3e2c"), hex("#b08a6a"), v * v), { closed: 1 });
    ball(...R(0, 5.2, 8.35), 0.2, hex("#5d3e2c"), {}); const bow = hex("#2f6f73"), y0 = -0.9; for (const s of [-1, 1]) { tube([R(0, y0, 11), R(s * 2, y0 - 1.7, 12.4), R(s * 4.3, y0 - 1.5, 11.8), R(s * 4, y0 + 0.4, 11.4), R(s * 1.7, y0 + 0.3, 11.9), R(0, y0, 11.4)], () => 0.5, () => bow, { spec: 0.1, fuzz: 0.4 }, 10, 14); tube([R(0, y0, 11.2), R(s * 1.2, y0 - 2, 10.6), R(s * 2.4, y0 - 4.3, 9.2)], () => 0.46, () => bow, { fuzz: 0.4 }, 10, 12); } ball(...R(0, y0, 11.7), 0.95, bow, { fuzz: 0.4 }); };
  bootie(39.8, 149, 0.2, 1); bootie(60.2, 149, 0.2, -1);
  return E.render(scale, { soft: 1.1, key: 1.02, amb: 0.52 });
}
if (process.argv[1] === fileURLToPath(import.meta.url)) await draw("bs-hatheli", scene);
