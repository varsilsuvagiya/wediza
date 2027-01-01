// Scene of bb-vihar.mjs. The balloons are meshes with painted cloth; sky and cracked salt are worked out pixel by pixel in true perspective, with a faint wet reflection.
import { clamp, fbm, grid, mat, mix, noise, P, put, reseed, rr, shoot, smooth, T, tex, tube } from "kit";

const { PI, sin, cos, abs, sqrt, hypot, floor, exp } = Math;
const H = 143; // horizon
const C = { wine: "#8e2745", rose: "#b23d58", saffron: "#e8962b", cream: "#fff1dd", plum: "#5a2e45", teal: "#2f7f83", indigo: "#33478a", coral: "#e2674a", pink: "#e58fa0", mustard: "#f2c04c" };

/** Cloth patterns; each draws one gore, x 0..1, y 0 (crown) .. 1. */
const cloth = (kind, a, b, c, n) => tex(2048, 1024, (g, w, h) => {
  const gw = w / n; g.fillStyle = a; g.fillRect(0, 0, w, h);
  for (let i = 0; i < n; i++) { g.save(); g.beginPath(); g.rect(i * gw, 0, gw + 1, h); g.clip(); g.translate(i * gw, 0);
    if (kind === "stripe") { g.fillStyle = [a, b, a, c][i % 4]; g.fillRect(0, 0, gw + 1, h); }
    if (kind === "zigzag") for (let k = -1; k < 12; k++) { g.fillStyle = k % 2 ? b : k % 4 ? c : a; g.beginPath(); const y = (k * h) / 11, d = h * 0.07, up = i % 2 ? 1 : 0; g.moveTo(0, y + (up ? d : 0)); g.lineTo(gw + 1, y + (up ? 0 : d)); g.lineTo(gw + 1, y + h / 11 + (up ? 0 : d)); g.lineTo(0, y + h / 11 + (up ? d : 0)); g.fill(); }
    if (kind === "dots") { for (let r = 0; r < 15; r++) for (const x of r % 2 ? [0, 1] : [0.5]) { const y = ((r + 0.5) / 15) * h, big = r % 5 === 2; g.fillStyle = b; g.beginPath(); g.ellipse(x * gw, y, big ? 21 : 12, big ? 19 : 11, 0, 0, 7); g.fill(); g.fillStyle = a; g.beginPath(); g.ellipse(x * gw, y, big ? 11 : 4.5, big ? 10 : 4, 0, 0, 7); g.fill(); if (big) { g.fillStyle = c; g.beginPath(); g.ellipse(x * gw, y, 5, 4.6, 0, 0, 7); g.fill(); } } }
    if (kind === "diamond") for (let r = 0; r < 7; r++) { const y = ((r + 0.5) / 7) * h, q = h / 14; for (const [k, col] of [[1, b], [0.68, a], [0.4, c]]) { g.fillStyle = col; g.beginPath(); g.moveTo(gw / 2, y - q * k); g.lineTo(gw / 2 + (gw / 2) * k, y); g.lineTo(gw / 2, y + q * k); g.lineTo(gw / 2 - (gw / 2) * k, y); g.fill(); } }
    if (kind === "bands") for (const [y0, y1, col] of [[0, 0.1, c], [0.22, 0.27, b], [0.33, 0.6, b], [0.66, 0.71, b], [0.86, 1, c]]) { g.fillStyle = col; g.fillRect(0, y0 * h, gw + 1, (y1 - y0) * h); if (y1 - y0 > 0.2) { g.fillStyle = a; for (const [px, k] of [[0.5, 1]]) for (let p = 0; p < 8; p++) { const t = (p * PI) / 4; g.beginPath(); g.ellipse(px * gw + cos(t) * 22 * k, h * 0.465 + sin(t) * 42, 9, 22, t + PI / 2, 0, 7); g.fill(); } g.fillStyle = c; g.beginPath(); g.ellipse(gw / 2, h * 0.465, 11, 16, 0, 0, 7); g.fill(); } }
    g.restore(); g.fillStyle = "rgba(60,20,30,.3)"; g.fillRect(i * gw - 1.5, 0, 3, h); }
});
const SHAPE = new T.CatmullRomCurve3([[0.01, 0], [0.36, 0.03], [0.72, 0.16], [0.95, 0.4], [1, 0.72], [0.93, 1.08], [0.74, 1.46], [0.48, 1.8], [0.27, 2.04], [0.22, 2.12]].map(([r, y]) => new T.Vector3(r, y, 0)), false, "centripetal");

// x, y of the crown, radius, pattern, colours, gores, how much haze
const FLEET = [
  [80, 8, 13, "zigzag", C.cream, C.rose, C.saffron, 16, 0], [83, 66, 8.5, "bands", C.saffron, C.wine, C.cream, 14, 0.05], [74, 106, 6.2, "dots", C.wine, C.cream, C.mustard, 14, 0.12],
  [12, 118, 3.6, "stripe", C.teal, C.cream, C.mustard, 16, 0.24], [44, 118.5, 3.2, "diamond", C.plum, C.pink, C.mustard, 12, 0.26], [29.5, 120.5, 2.9, "stripe", C.coral, C.cream, C.coral, 12, 0.3],
  [55, 126.5, 2.2, "dots", C.indigo, C.cream, C.cream, 12, 0.36], [5.5, 129, 1.9, "bands", C.rose, C.cream, C.saffron, 12, 0.42], [93, 128, 1.9, "zigzag", C.mustard, C.wine, C.cream, 12, 0.44],
  [21.5, 131, 1.6, "stripe", C.wine, C.saffron, C.cream, 12, 0.5], [41, 131.5, 1.4, "stripe", C.coral, C.cream, C.coral, 12, 0.56], [50.5, 134, 1.1, "stripe", C.teal, C.cream, C.teal, 12, 0.6],
];

export const rann = (W, N) => {
  const haze = new T.Color("#fbd9bd");
  const sky = shoot(W, N, (s) => {
    FLEET.forEach(([x, y, r, kind, a, b, c, n, k], id) => {
      const g = new T.Group(); g.position.copy(P(x, y, 0)); g.rotation.set(-0.16, id * 1.3, 0); s.add(g);
      const dye = (m) => { m.color.lerp(new T.Color("#000"), k); m.emissive = haze.clone().multiplyScalar(k * 0.95); return m; };
      const body = grid(240, 90, (u, v) => { const t = -2 * PI * u, q = SHAPE.getPoint(v), e = abs(sin(u * n * PI)), m = q.x * (0.955 + 0.05 * sqrt(e)) * r; return [cos(t) * m, -q.y * r, -sin(t) * m]; });
      put(g, body, dye(new T.MeshPhysicalMaterial({ color: "#fff", map: cloth(kind, a, b, c, n), roughness: 0.55, sheen: 0.4, side: T.DoubleSide, envMapIntensity: 0.6 })), new T.Vector3());
      put(g, grid(60, 4, (u, v) => { const t = u * 2 * PI; return [cos(t) * 0.215 * r, -(2.1 + 0.14 * v) * r, sin(t) * 0.215 * r]; }), dye(mat(C.plum)), new T.Vector3());
      const wicker = dye(mat("#9a5f2c", { roughness: 0.8 })), q = 0.17 * r;
      put(g, new T.BoxGeometry(q * 2, 0.27 * r, q * 2), wicker, new T.Vector3(0, -2.67 * r, 0)); put(g, new T.BoxGeometry(q * 2.2, 0.06 * r, q * 2.2), dye(mat(C.wine)), new T.Vector3(0, -2.53 * r, 0));
      for (const [i, j] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) put(g, tube([new T.Vector3(i * 0.15 * r, -2.2 * r, j * 0.15 * r), new T.Vector3(i * q, -2.36 * r, j * q), new T.Vector3(i * q, -2.54 * r, j * q)], 0.012 * r, 8, 5), wicker, new T.Vector3());
    });
  }, { alpha: true, raw: true, key: { at: [-150, 60, 130], size: 40, col: "#ffdcae", i: 2.5 }, sky: { col: "#e9cfe0", i: 1.15 }, room: [0.6, 0.5, 0.5] });

  const cv = document.createElement("canvas"), G = W * 2; cv.width = W; cv.height = G; const g = cv.getContext("2d", { willReadFrequently: true }), im = g.createImageData(W, G), d = im.data, u = 100 / W;
  const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)), lerp = (a, b, t) => a.map((x, i) => mix(x, b[i], t));
  const stops = [[0, hex("#eda79d")], [0.35, hex("#f5bda2")], [0.7, hex("#fad0ae")], [0.92, hex("#fde0c2")], [1, hex("#fde6cf")]], ramp = (t) => { for (let i = 1; i < stops.length; i++) if (t <= stops[i][0]) return lerp(stops[i - 1][1], stops[i][1], (t - stops[i - 1][0]) / (stops[i][0] - stops[i - 1][0])); return stops.at(-1)[1]; };
  const SX = 31, SY = 131, hash = (i, j, k) => { const q = sin(i * 127.1 + j * 311.7 + k * 74.7) * 43758.5453; return q - floor(q); };
  const ridge = (x, y) => { // distance to the nearest edge between cells
    const i0 = floor(x), j0 = floor(y); let a = 9, b = 9; for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const r = hypot(i0 + i + hash(i0 + i, j0 + j, 1) * 0.9 - x, j0 + j + hash(i0 + i, j0 + j, 2) * 0.9 - y); if (r < a) { b = a; a = r; } else if (r < b) b = r; } return b - a; };
  const height = (x, z) => { const wx = x + 0.5 * noise(x * 0.9, z * 0.9), wz = z + 0.5 * noise(x * 0.9 + 9, z * 0.9 + 4), e = ridge(wx, wz), e2 = ridge(wx * 2.7 + 5, wz * 2.7); return exp(-e * e * 130) * (0.55 + 0.6 * noise(x * 3, z * 3)) + 0.22 * exp(-e2 * e2 * 60) + 0.1 * fbm(x * 9, z * 9); };
  for (let py = 0; py < G; py++) { const y = (py + 0.5) * u; for (let px = 0; px < W; px++) {
    const x = (px + 0.5) * u, o = (py * W + px) * 4; let c;
    if (y < H) { c = ramp(y / H); const cl = smooth(0.48, 0.8, fbm(x * 0.022 + 3, y * 0.14)) * smooth(8, 50, y) * 0.32; c = lerp(c, [255, 232, 214], cl);
      const r = hypot(x - SX, y - SY); c = lerp(c, [255, 240, 214], 0.75 * exp(-r * r / 420)); c = lerp(c, [255, 250, 236], smooth(7.15, 6.9, r) * 0.9 * smooth(SY + 11, SY - 2, y)); }
    else { const t = y - H, D = 26 / (t + 0.02), X = (x - 50) * D * 0.075, Z = D * 3.9, fade = smooth(0.4, 14, t), q = height(X, Z), ez = height(X, Z + 0.03 + D * 0.004), ex = height(X - 0.03 - D * 0.002, Z);
      const far = [252, 226, 206], near = [254, 246, 239], sh = [214, 170, 172]; c = lerp(far, near, smooth(0, 26, t));
      const lit = clamp((ez - q) * -1.6 - (ex - q) * 1.1, -1, 1) * fade; c = lit > 0 ? lerp(c, [255, 252, 244], lit * 0.95) : lerp(c, sh, -lit * 0.8 * (1 - 0.55 * smooth(5, 18, t))); c = lerp(c, sh, clamp(q - 0.12) * 0.1 * fade + 0.1 * smooth(0.45, 0.8, noise(X * 0.3, Z * 0.3)) * fade);
      c = lerp(c, [255, 244, 222], 0.6 * exp(-((x - SX) ** 2) / (70 + t * 14)) * exp(-t / 26)); }
    // hazy seam between salt and sky
    c = lerp(c, [254, 231, 210], 0.75 * exp(-((y - H) ** 2) / 3.2));
    const n = (hash(px, py, 3) - 0.5) * 2.4; d[o] = c[0] + n; d[o + 1] = c[1] + n; d[o + 2] = c[2] + n; d[o + 3] = 255; } }
  g.putImageData(im, 0, 0);
  // wet salt mirrors the balloons, weaker and blurred towards the viewer
  const m = document.createElement("canvas"); m.width = W; m.height = G; const r = m.getContext("2d"); r.filter = `blur(${W / 360}px)`; r.translate(0, (2 * H * W) / 100); r.scale(1, -1); r.drawImage(sky, 0, 0); r.setTransform(1, 0, 0, 1, 0, 0); r.filter = "none"; r.globalCompositeOperation = "destination-in"; const f = r.createLinearGradient(0, (H * W) / 100, 0, 2 * W); f.addColorStop(0, "rgba(0,0,0,.42)"); f.addColorStop(0.26, "rgba(0,0,0,.16)"); f.addColorStop(0.5, "rgba(0,0,0,.02)"); f.addColorStop(1, "rgba(0,0,0,0)"); r.fillStyle = f; r.fillRect(0, (H * W) / 100, W, G); r.clearRect(0, 0, W, (H * W) / 100); g.drawImage(m, 0, 0);
  g.drawImage(sky, 0, 0);
  return cv.toDataURL("image/png");
};
