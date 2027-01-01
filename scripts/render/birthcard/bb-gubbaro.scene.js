// Scene of bb-gubbaro.mjs: the balloon, its cane basket, a sandbag and the blanket bundle, each on a clear ground.
import { clamp, fbm, grid, mat, mix, noise, P, put, rr, shoot, smooth, T, tex, tube } from "kit";

const { PI, sin, cos, abs, sqrt } = Math;
const light = { key: { at: [-130, 150, 170], size: 40, col: "#fff0d2", i: 2.7 }, sky: { col: "#cfe4ff", i: 1.0 }, room: [0.5, 0.56, 0.62] };
const GORES = 20;
export const balloon = (W, N) => shoot(W, N, (s) => {
  const c = new T.CatmullRomCurve3([[0.5, 0], [20, 1.3], [38, 8], [49.5, 21], [53, 38], [51, 55], [42.5, 73], [29, 89], [16, 100], [13.5, 104]].map(([r, y]) => new T.Vector3(r, y, 0)), false, "centripetal");
  const map = tex(4096, 2048, (g, w, h) => {
    const gw = w / GORES, A = "#c93a1e", B = "#fff4dc", Y = "#f0b23e";
    for (let i = 0; i < GORES; i++) { g.fillStyle = [A, B, A, Y][i % 4]; g.fillRect(i * gw, 0, gw + 1, h); }
    const y0 = h * 0.285, y1 = h * 0.79;
    g.fillStyle = B; g.fillRect(0, y0, w, y1 - y0);
    // belt edges: scallops of the stripes, then two thin lines
    for (let i = 0; i < GORES * 2; i++) { const x = (i + 0.5) * gw / 2; g.fillStyle = "#17324d"; g.beginPath(); g.ellipse(x, y0, gw / 4, 34, 0, 0, PI); g.fill(); g.beginPath(); g.ellipse(x, y1, gw / 4, 34, 0, PI, 2 * PI); g.fill(); }
    for (const y of [y0 - 14, y1 + 4]) { g.fillStyle = "#17324d"; g.fillRect(0, y, w, 14); }
    for (const y of [y0 + 50, y1 - 56]) { g.fillStyle = Y; g.fillRect(0, y, w, 7); }
    for (let i = 0; i < GORES; i++) { g.fillStyle = "rgba(70,30,20,.34)"; g.fillRect(i * gw - 2, 0, 4, h); g.fillStyle = "rgba(255,255,255,.25)"; g.fillRect(i * gw + 2, 0, 3, h); }
    for (let i = 1; i < 15; i++) { g.fillStyle = "rgba(70,30,20,.10)"; g.fillRect(0, (i / 15) * h, w, 2); }
  });
  const o = grid(480, 220, (u, v) => {
    const a = -2 * PI * u - PI / 2 + PI / GORES, q = c.getPoint(v), b = abs(sin(u * GORES * PI)), fold = smooth(0.72, 1, v) * 0.035 + smooth(0.12, 0, v) * 0.03;
    const r = q.x * (0.965 + 0.04 * sqrt(b) + fold * sin(u * GORES * PI * 4 + v * 5) * (0.5 + noise(u * 30, v * 9))) + 0.35 * fbm(u * 60, v * 22) ;
    return [cos(a) * r, -q.y, -sin(a) * r];
  });
  put(s, o, new T.MeshPhysicalMaterial({ map, roughness: 0.5, sheen: 0.5, sheenRoughness: 0.5, side: T.DoubleSide, envMapIntensity: 0.55 }), P(50, 3, 0).add(new T.Vector3(0, 0, 0)), [-0.13, 0, 0]);
  // skirt
  put(s, grid(160, 12, (u, v) => { const a = u * 2 * PI, r = mix(13, 11.5, v) + 0.5 * sin(u * 2 * PI * 20) * v; return [cos(a) * r, -v * 7, sin(a) * r]; }), mat("#17324d", { roughness: 0.6 }), P(50, 105.5, -13), [-0.13, 0, 0]);
}, { ...light, view: [-4, 0, 108, 118], alpha: true });

export const basket = (W, N) => shoot(W, N, (s) => {
  const L = 34, H = 22; // rounded square basket seen from a little below
  const raw = (a, n = 5) => [Math.sign(cos(a)) * abs(cos(a)) ** (2 / n), Math.sign(sin(a)) * abs(sin(a)) ** (2 / n)], even = [0]; // equal steps along the edge
  for (let i = 1; i <= 4000; i++) { const [x0, z0] = raw(((i - 1) / 4000) * 2 * PI), [x1, z1] = raw((i / 4000) * 2 * PI); even.push(even[i - 1] + Math.hypot(x1 - x0, z1 - z0)); }
  const angle = (t) => { const q = (((t % 1) + 1) % 1) * even[4000]; let lo = 0, hi = 4000; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (even[m] < q) lo = m; else hi = m; } return ((lo + (q - even[lo]) / (even[hi] - even[lo] || 1)) / 4000) * 2 * PI; };
  const ring = (t, y, out = 0) => { const a = angle(t), n = 5, k = mix(1, 0.86, clamp(-y / H)); const x = Math.sign(cos(a)) * abs(cos(a)) ** (2 / n), z = Math.sign(sin(a)) * abs(sin(a)) ** (2 / n); return [x * (L / 2 + out) * k, y, z * (L / 2 + out) * k]; };
  const cane = mat("#d9a04a", { roughness: 0.5, envMapIntensity: 0.7 }), dark = mat("#b97a2e", { roughness: 0.55 }), leather = mat("#8c2f1c", { roughness: 0.45 });
  const rows = 17, posts = 56;
  for (let j = 0; j < rows; j++) { const y = -2.6 - (j / (rows - 1)) * (H - 4); const pts = []; for (let i = 0; i < 224; i++) { const t = i / 224; pts.push(new T.Vector3(...ring(t, y, 0.55 * sin(t * posts * PI + j * PI)))); } const g = new T.TubeGeometry(new T.CatmullRomCurve3(pts, true), 672, 0.62, 7, true); put(s, g, j === 5 || j === 11 ? dark : cane, P(50, 120, 0), [-0.1, 0, 0]); }
  for (let i = 0; i < posts; i++) { const t = (i + 0.5) / posts; put(s, tube([0, 0.5, 1].map((v) => new T.Vector3(...ring(t, -1 - v * (H - 2)))), 0.42, 12, 6), dark, P(50, 120, 0), [-0.1, 0, 0]); }
  for (const [y, r] of [[0, 1.55], [-H, 1.2]]) { const pts = []; for (let i = 0; i < 120; i++) pts.push(new T.Vector3(...ring(i / 120, y, 0.5))); put(s, new T.TubeGeometry(new T.CatmullRomCurve3(pts, true), 400, r, 14, true), y ? dark : leather, P(50, 120, 0), [-0.1, 0, 0]); }
  put(s, new T.BoxGeometry(L * 0.9, H - 2, L * 0.9), mat("#6b431b"), P(50, 120 + H / 2, 0), [-0.1, 0, 0], [0.95, 1, 0.95]);
}, { ...light, view: [30, 115, 40, 30], alpha: true });

export const bag = (W, N) => shoot(W, N, (s) => {
  const cloth = tex(256, 256, (g) => { g.fillStyle = "#888"; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 64; i++) { g.fillStyle = i % 2 ? "#9a9a9a" : "#767676"; g.fillRect(0, i * 4, 256, 3); } for (let i = 0; i < 64; i++) { g.fillStyle = `rgba(${i % 2 ? "170,170,170" : "90,90,90"},.35)`; g.fillRect(i * 4, 0, 3, 256); } }, { srgb: false, rep: [5, 4] });
  const g = grid(200, 120, (u, v) => { const a = u * 2 * PI, neck = smooth(0.14, 0.24, v), sq = (x) => Math.sign(x) * abs(x) ** 0.72; let r = v < 0.16 ? mix(4.9, 2.1, smooth(0, 0.15, v)) : mix(2.1, 11, sqrt(clamp(1 - (1 - clamp((v - 0.16) / 0.3)) ** 2))); if (v > 0.8) r *= sqrt(clamp(1 - ((v - 0.8) / 0.205) ** 2.6)); r *= 1 + (1 - neck * 0.93) * 0.16 * sin(a * 11 + 1) + 0.02 * sin(a * 5 + v * 6) + 0.05 * (1 - smooth(0.2, 0.5, v)) * neck * sin(a * 13); return [sq(cos(a)) * r * 1.02, -v * 23, sq(sin(a)) * r * 0.62]; });
  put(s, g, mat("#f5e3bd", { bumpMap: cloth, bumpScale: 1.1, roughness: 0.9, envMapIntensity: 0.5 }), P(50, 12, 0), [-0.06, 0, 0]);
  const pts = []; for (let i = 0; i < 90; i++) { const t = i / 89, a = t * 2 * PI * 3.5; pts.push(new T.Vector3(cos(a) * 2.4, -3.1 - t * 1.6, sin(a) * 1.7)); } put(s, tube(pts, 0.34, 400, 8), mat("#c93a1e", { roughness: 0.6 }), P(50, 12, 0));
}, { ...light, view: [37, 10, 26, 27], alpha: true });

/** A sleeping bundle: a rolled blanket with a folded hood edge and a knitted cap with a bobble. No face. */
export const bundle = (W, N) => shoot(W, N, (s) => {
  const knit = tex(256, 256, (g) => { g.fillStyle = "#777"; g.fillRect(0, 0, 256, 256); for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) for (const k of [-1, 1]) { g.save(); g.translate(x * 16 + 8 + k * 3.6, y * 16 + 8); g.rotate(k * -0.5); const f = g.createRadialGradient(0, 0, 0, 0, 0, 9); f.addColorStop(0, "#fff"); f.addColorStop(1, "#444"); g.fillStyle = f; g.beginPath(); g.ellipse(0, 0, 3.6, 9, 0, 0, 7); g.fill(); g.restore(); } }, { srgb: false, rep: [9, 6] });
  const wool = (c) => mat(c, { bumpMap: knit, bumpScale: 5, roughness: 0.95, envMapIntensity: 0.5 });
  const puff = (w, h, d, amp, k) => grid(120, 90, (u, v) => { const a = u * 2 * PI, b = v * PI, n = 1 + amp * (fbm(u * 8 + k, v * 7) - 0.5); return [cos(a) * sin(b) * w * n, cos(b) * h * n, sin(a) * sin(b) * d * n]; });
  put(s, puff(16.5, 12, 9, 0.12, 1), wool("#8fb9d6"), P(50, 28, -2));
  // rolled edges of the blanket, one over the other
  const roll = (x0, y0, x1, y1, h, r, c, z) => put(s, tube([0, 0.25, 0.5, 0.75, 1].map((t) => P(mix(x0, x1, t), mix(y0, y1, t) - h * sin(t * PI), z + 3 * sin(t * PI))), (t) => r * (0.75 + 0.25 * sin(t * PI)) * (1 + 0.1 * noise(t * 9, x0)), 120, 24), wool(c));
  roll(34.5, 28, 65, 29, 9.5, 3.1, "#fff4dc", 4); roll(33.5, 30, 66, 30, 4.4, 3.4, "#f0b23e", 8);
  put(s, grid(160, 70, (u, v) => { const a = u * 2 * PI, b = v * PI * 0.5, r = 1 + 0.02 * sin(a * 24); return [cos(a) * sin(b) * 8.6 * r, cos(b) * 9.6, sin(a) * sin(b) * 8 * r]; }), wool("#c93a1e"), P(50, 18.6, 4), [0.1, 0, -0.14]);
  put(s, new T.TorusGeometry(8.3, 1.7, 16, 80), wool("#fff4dc"), P(50, 18.8, 4), [PI / 2 + 0.1, 0.14, 0], [1, 0.94, 1]);
  const pom = P(51.4, 8.2, 4); for (let i = 0; i < 420; i++) { const z = 1 - (2 * (i + 0.5)) / 420, a = i * 2.39996, r = sqrt(1 - z * z), d = new T.Vector3(cos(a) * r, sin(a) * r, z), l = rr(2.6, 3.1); put(s, tube([pom, pom.clone().addScaledVector(d, l / 2), pom.clone().addScaledVector(d, l)], 0.17, 4, 4), i === 0 ? (s.pomMat = mat("#fff8ea")) : s.pomMat); }
}, { ...light, view: [30, 0, 40, 30], alpha: true });
