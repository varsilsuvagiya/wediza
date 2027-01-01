// Scene of bb-kumkum.mjs: powder = a density picture turned into grains, colour and relief on a lime floor; brass strip and rice are meshes.
import { clamp, fbm, grid, many, mat, mix, noise, P, put, rr, shoot, smooth, T, tex } from "kit";

const { PI, sin, cos, sqrt } = Math, K = 18, GW = 100 * K, GH = 200 * K;
const canvas = () => { const c = document.createElement("canvas"); c.width = GW; c.height = GH; const g = c.getContext("2d", { willReadFrequently: true }); g.scale(K, K); return g; };
/** A small bare foot, heel at the bottom, 1 long; side 1 = right foot. */
const sole = (g, x, y, r, len, side, a) => {
  g.save(); g.translate(x, y); g.rotate(r); g.scale(len * side, -len); g.fillStyle = `rgba(255,255,255,${a})`;
  g.beginPath(); g.moveTo(-0.03, -0.5); g.bezierCurveTo(-0.17, -0.5, -0.17, -0.3, -0.125, -0.17); g.bezierCurveTo(-0.085, -0.06, -0.15, 0.03, -0.205, 0.11); g.bezierCurveTo(-0.27, 0.22, -0.18, 0.315, -0.05, 0.295); g.bezierCurveTo(0.08, 0.28, 0.235, 0.235, 0.235, 0.1); g.bezierCurveTo(0.235, -0.03, 0.16, -0.12, 0.14, -0.27); g.bezierCurveTo(0.125, -0.42, 0.08, -0.5, -0.03, -0.5); g.fill();
  for (const [u, v, p, q, t] of [[-0.165, 0.41, 0.076, 0.093, 0.1], [-0.033, 0.425, 0.05, 0.064, 0], [0.063, 0.396, 0.046, 0.058, -0.1], [0.147, 0.345, 0.042, 0.053, -0.2], [0.216, 0.272, 0.037, 0.047, -0.35]]) { g.beginPath(); g.ellipse(u, v, p, q, t, 0, 7); g.fill(); }
  g.restore();
};
export const floor = (W, N) => shoot(W, N, (s) => {
  const ink = canvas(); ink.fillStyle = "#000"; ink.fillRect(0, 0, 100, 200);
  // both feet wait outside, then walk in
  const steps = [[16.5, 189, 0.02, -1], [30, 188.4, 0.06, 1], [15, 157.5, -0.02, -1], [29.5, 146.5, 0.16, 1], [18.5, 134.5, 0.05, -1], [33, 123.5, 0.18, 1], [20.5, 112, 0, -1], [33.5, 101.5, 0.08, 1]];
  ink.filter = `blur(${0.3 * K}px)`; steps.forEach(([x, y, r, e], i) => sole(ink, x, y, r, 18.4, e, 1 - 0.045 * i));
  const D = ink.getImageData(0, 0, GW, GH).data, halo = canvas(); halo.filter = `blur(${1.1 * K}px)`; halo.fillStyle = "#000"; halo.fillRect(0, 0, 100, 200); steps.forEach(([x, y, r, e]) => sole(halo, x + 0.5, y + 0.3, r, 18.4, e, 1)); const HL = halo.getImageData(0, 0, GW, GH).data;
  // a thin turmeric line of loops drawn with two fingers along the strip
  const line = canvas(); line.fillStyle = "#000"; line.fillRect(0, 0, 100, 200); line.filter = `blur(${0.12 * K}px)`; line.strokeStyle = "#fff"; line.lineWidth = 0.46; line.lineCap = "round"; line.beginPath();
  for (let i = 0; i <= 500; i++) { const t = (i / 500) * 18 * 2 * PI - 1, x = -3 + (i / 500) * 106 + 1.9 * sin(t), y = 166.4 - 1.35 * cos(t); if (i) line.lineTo(x, y); else line.moveTo(x, y); } line.stroke();
  line.fillStyle = "#fff"; for (let i = 0; i < 19; i++) { line.beginPath(); line.arc(-0.9 + i * 5.89, 168.2, 0.36, 0, 7); line.fill(); }
  const LN = line.getImageData(0, 0, GW, GH).data;
  const col = canvas(), bum = canvas(), ci = col.createImageData(GW, GH), bi = bum.createImageData(GW, GH), c = ci.data, b = bi.data, red = [[176, 20, 26], [150, 14, 20], [203, 44, 38]];
  let sd = 5; const R = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) {
    const o = (y * GW + x) * 4, X = x / K, Y = y / K, d = D[o] / 255, h = HL[o] / 255, big = fbm(X * 0.55 + 4, Y * 0.55), mid = fbm(X * 3.1, Y * 3.1), q = R(), clump = noise(X * 7.5, Y * 7.5);
    // thick in the middle of the sole, thin and broken towards its rim; loose grains lie around it
    const e = d * (0.5 + 0.95 * big) + (mid - 0.5) * 0.5 * smooth(0, 0.5, d), full = smooth(0.3, 0.66, e), loose = q < 0.34 * h * h + 0.014 * smooth(0, 0.3, h) && clump > 0.42 ? 0.85 : 0;
    const a = clamp(Math.max(full * (0.66 + 0.55 * big) * (clump < 0.3 && e < 0.8 ? 0.72 : 1), loose)), t = smooth(0.35, 0.75, LN[o] / 255 + (clump - 0.5) * 0.35) * (q < 0.08 ? 0.5 : 1);
    const out = smooth(173, 173.2, Y), stone = 0.962 + 0.05 * fbm(X / 11, Y / 11) + 0.022 * noise(X * 1.7, Y * 1.7) + 0.02 * (q - 0.5);
    const joint = out ? 0 : 1 - smooth(0.05, 0.16, Math.min(Math.abs(X - 43.6), Math.abs(Y - 86.5))), pitch = out ? 0.93 + 0.12 * fbm(X * 1.5, Y * 1.5) : 1, day = mix(0.95, 1.03, smooth(34, 12, Math.abs(X - 30 - (173 - Y) * 0.2 + 3 * big)) * smooth(40, 150, Y));
    const g0 = [mix(252, 226, out), mix(239, 184, out), mix(222, 134, out)].map((k) => k * stone * pitch * day * (1 - 0.13 * joint)), w = 0.74 + 0.3 * mid + 0.22 * clump, p = q < 0.1 ? [196, 44, 34] : [154, 10, 17], y2 = [214, 146, 24];
    for (let k = 0; k < 3; k++) c[o + k] = mix(mix(g0[k], y2[k] * (0.85 + 0.3 * clump), t), p[k] * w, a); c[o + 3] = 255;
    b[o] = b[o + 1] = b[o + 2] = 80 + a * (26 + 46 * mid + 44 * clump) + t * 50 - 40 * joint + (out ? 26 : 5) * noise(X * 2.4, Y * 2.4); b[o + 3] = 255;
  }
  col.putImageData(ci, 0, 0); bum.putImageData(bi, 0, 0);
  const T2 = (g, srgb) => { const t = new T.CanvasTexture(g.canvas); if (srgb) t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; };
  put(s, new T.PlaneGeometry(100, 200), mat("#ffffff", { map: T2(col, true), bumpMap: T2(bum), bumpScale: 2.2, roughness: 0.9, envMapIntensity: 0.6 })).castShadow = false;
  // brass strip: rounded bar with a groove and a beaded line
  const prof = [[0, 0], [0.25, 1.1], [0.7, 1.5], [1.4, 1.6], [1.6, 1.28], [1.85, 1.28], [2.05, 1.6], [2.9, 2.15], [3.9, 2.35], [4.9, 2.15], [5.75, 1.6], [5.95, 1.28], [6.2, 1.28], [6.4, 1.6], [7.1, 1.5], [7.55, 1.1], [7.8, 0]], bar = grid(300, prof.length * 8 - 8, (u, v) => { const i = Math.min(prof.length - 2, Math.floor(v * (prof.length - 1))), f = v * (prof.length - 1) - i, [a, h] = prof[i], [a2, h2] = prof[i + 1], x = -2 + u * 104; return [x - 50, 100 - (170 + mix(a, a2, f) * 0.86), mix(h, h2, f) + 0.05 * noise(x / 5, v * 4)]; });
  const wear = tex(2048, 256, (g, w, h) => { g.fillStyle = "#8a8a8a"; g.fillRect(0, 0, w, h); for (let i = 0; i < 1500; i++) { g.strokeStyle = `rgba(${rr(0, 1) > 0.5 ? "255,255,255" : "20,20,20"},${rr(0.05, 0.22)})`; g.lineWidth = rr(0.5, 1.6); const x = rr(0, w), y = rr(0, h); g.beginPath(); g.moveTo(x, y); g.lineTo(x + rr(-90, 90), y + rr(-5, 5)); g.stroke(); } }, { srgb: false });
  const metal = mat("#e0a94a", { metalness: 1, roughness: 0.36, roughnessMap: wear, bumpMap: wear, bumpScale: 0.5, envMapIntensity: 1.25 }); put(s, bar, metal);
  many(s, new T.SphereGeometry(0.62, 20, 14), metal, 46, (i) => ({ p: P(1 + i * 2.2, 173.36, 2.3), s: [1, 1, 0.62] }));
  // rice: slim, slightly bent grains
  const grain = grid(12, 16, (u, v) => { const a = -u * 2 * PI, r = 0.27 * Math.pow(sin(PI * (0.03 + 0.94 * v)), 0.6); return [cos(a) * r + 0.12 * (v - 0.5) ** 2 * 4, (v - 0.5) * 2, sin(a) * r * 0.85]; }), rice = [];
  const far = (x, y) => steps.every(([a, d]) => Math.abs(x - a) > 6.5 || Math.abs(y - d) > 11);
  const heap = (x0, y0, n, r) => { for (let i = 0; i < n; i++) { const a = rr(0, 6.3), q = r * sqrt(rr(0, 1)) * rr(0.5, 1.5); rice.push([x0 + cos(a) * q * 1.4, y0 + sin(a) * q]); } };
  heap(58, 189, 42, 5); heap(84, 190, 18, 5); for (let i = 0; i < 26; i++) { const x = rr(2, 42), y = rr(94, 162); if (far(x, y)) rice.push([x, y]); } for (let i = 0; i < 24; i++) { const x = rr(42, 99), y = rr(180, 199); rice.push([x, y]); }
  many(s, grain, mat("#fffaf0", { roughness: 0.38, emissive: "#fff3dc", emissiveIntensity: 0.1, envMapIntensity: 0.9 }), rice.length, (i) => ({ p: P(rice[i][0], rice[i][1], 0.3), rot: [rr(-0.12, 0.12), 0, rr(0, 6.3)], s: rr(1.05, 1.35) }));
}, { key: { at: [-150, 105, 74], size: 14, col: "#fff0d8", i: 2.7 }, sky: { col: "#fff4ea", i: 1.1 }, room: [0.62, 0.58, 0.54], panels: [[60, 26, -10, 26, 30, [1, 0.94, 0.82], 5], [40, 12, 20, -20, 30, [1, 0.86, 0.66], 2.6], [80, 10, 0, 2, 40, [0.3, 0.2, 0.12], 1]], env: 0.8, expo: 0.9 });
