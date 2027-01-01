// Scene of bb-komal.mjs. Each torn sheet = a tinted top and, peeping out from under it, the white cotton core with loose fibres.
import { clamp, fbm, grid, many, mat, mix, noise, P, put, rr, shoot, smooth, T, tex } from "kit";

const { PI, sin, cos, abs, sqrt } = Math;
export const paper = (W, N) => shoot(W, N, (s) => {
  // cotton pulp: soft lumps, short fibres
  const pulp = tex(1024, 2048, (g, w, h) => {
    const im = g.createImageData(w, h), d = im.data; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const t = 255 * (0.42 * fbm(x / 15, y / 15) + 0.4 * fbm(x / 46 + 9, y / 46) + 0.14 * noise(x / 3, y / 3)), o = (y * w + x) * 4; d[o] = d[o + 1] = d[o + 2] = t; d[o + 3] = 255; } g.putImageData(im, 0, 0);
    for (let i = 0; i < 2600; i++) { const x = rr(0, w), y = rr(0, h), a = rr(0, 6.3), l = rr(8, 30); g.strokeStyle = `rgba(${rr(0, 1) > 0.4 ? "255,255,255" : "40,40,40"},${rr(0.06, 0.2)})`; g.lineWidth = rr(0.8, 1.8); g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + cos(a) * l * 0.5 + rr(-6, 6), y + sin(a) * l * 0.5 + rr(-6, 6), x + cos(a) * l, y + sin(a) * l); g.stroke(); }
  }, { srgb: false, rep: [1, 1] });
  const sheet = (c, o = {}) => mat(c, { bumpMap: pulp, bumpScale: 3.2, roughness: 1, envMapIntensity: 0.55, ...o });
  // the bud, drawn as a height picture and pressed up from the back of the sheet
  const bw = 400, bh = 800, art = document.createElement("canvas"); art.width = bw; art.height = bh; const g = art.getContext("2d");
  const petal = (x, y, r, w, l, level, soft = 7) => { g.save(); g.translate(x, y); g.rotate(r); g.filter = `blur(${soft}px)`; const f = g.createLinearGradient(-w, 0, w, 0); f.addColorStop(0, `rgba(${level},${level},${level},1)`); f.addColorStop(0.55, `rgba(${level * 0.72},${level * 0.72},${level * 0.72},1)`); f.addColorStop(1, `rgba(${level * 0.5},${level * 0.5},${level * 0.5},1)`); g.fillStyle = f; g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(-w * 1.25, -l * 0.25, -w, -l * 0.8, 0, -l); g.bezierCurveTo(w, -l * 0.8, w * 1.25, -l * 0.25, 0, 0); g.fill(); g.restore(); };
  g.fillStyle = "#000"; g.fillRect(0, 0, bw, bh);
  g.filter = "blur(3px)"; g.strokeStyle = "#8c8c8c"; g.lineWidth = 11; g.lineCap = "round"; g.beginPath(); g.moveTo(176, 800); g.bezierCurveTo(168, 640, 236, 520, 214, 330); g.stroke();
  for (const [x, y, r, l] of [[196, 560, -0.95, 190], [205, 500, 0.92, 176]]) { petal(x, y, r, 42, l, 150, 4); g.save(); g.translate(x, y); g.rotate(r); g.filter = "blur(2px)"; g.strokeStyle = "#1c1c1c"; g.lineWidth = 4; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -l * 0.9); for (let i = 1; i < 6; i++) { const yy = -l * (0.1 + i * 0.13); g.moveTo(0, yy); g.quadraticCurveTo(-12, yy - 14, -27, yy - 20); g.moveTo(0, yy); g.quadraticCurveTo(12, yy - 14, 27, yy - 20); } g.lineWidth = 2.4; g.stroke(); g.restore(); }
  petal(214, 336, -0.34, 54, 215, 150); petal(214, 336, 0.36, 54, 215, 130); petal(214, 338, -0.06, 66, 244, 235, 5); petal(216, 338, 0.2, 40, 208, 175, 4);
  for (const r of [-0.8, 0.82, -0.25, 0.3]) petal(214, 348, r, 15, 88, 220, 3);
  const px = g.getImageData(0, 0, bw, bh).data, bud = (x, y) => { const a = clamp((x - 62) / 34) * (bw - 2), b = clamp((y - 24) / 68) * (bh - 2), i = a | 0, j = b | 0, u = a - i, v = b - j, q = (m, n) => px[(n * bw + m) * 4] / 255; return mix(mix(q(i, j), q(i + 1, j), u), mix(q(i, j + 1), q(i + 1, j + 1), u), v); };
  put(s, grid(540, 620, (u, v) => { const x = u * 104 - 2, y = v * 124 - 2; return [x - 50, 100 - y, 1.5 * bud(x, y) + 0.5 * noise(x / 40, y / 40)]; }), sheet("#faf1ea"));

  const fibre = [], tear = (y0, amp, seed, tint, z, core) => {
    const lie = (x) => y0 + amp * sin(x / 31 + seed * 2.1) + amp * 0.55 * sin(x / 15.5 + seed * 4.7), edge = (x) => lie(x) + 5 * (fbm(x / 12 + seed * 9, seed) - 0.5) + 1.3 * (noise(x / 1.6 + seed * 31, 2) - 0.5) + 0.55 * (noise(x / 0.45 + seed * 17, 5) - 0.5);
    const lip = (x) => 0.5 + 1.7 * smooth(0.2, 0.9, noise(x / 9 + seed * 13, 8)) * (0.75 + 0.45 * noise(x / 1.3 + seed * 7, 3)) + 0.4 * noise(x / 0.4 + seed, 1);
    const roll = (x, y) => 0.9 * sin(x / 27 + seed * 3) * cos(y / 21 + seed) + 0.5 * noise(x / 13 + seed, y / 13);
    const body = (off, c, zz, thick) => { const g = grid(1100, 70, (u, v) => { const x = -3 + u * 106, d = v ** 2.6 * 120, y = edge(x) + off(x) + d, r = clamp(d / 0.9); return [x - 50, 100 - y, zz + roll(x, y) * smooth(2, 13, y - lie(x)) + thick * sqrt(1 - (1 - r) ** 2) - 0.1 * (1 - r)]; }), p = g.attributes.position, uv = g.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, (p.getX(i) + 50) / 100 + seed * 0.13, (p.getY(i) + 100) / 200 + seed * 0.21); return put(s, g, c); };
    body(() => 0, sheet("#fffaf4", { bumpScale: 5 }), z, 0.75); body(lip, sheet(tint), z + 0.55, 0.45);
    for (let i = 0; i < 1500; i++) { const x = rr(-1, 101), a = PI / 2 + rr(-1.25, 1.25); fibre.push({ p: P(x, edge(x) + rr(0, 0.9), z + rr(0.3, 0.9)), rot: [rr(-0.5, 0.5), 0, a - PI / 2], s: [1, rr(0.35, 1.25), 1] }); }
  };
  tear(93, 3.4, 1, "#e6bdb1", 3); tear(101, 3.2, 2.3, "#ecd6ca", 7.4); tear(128, 3.4, 3.7, "#ecc8be", 11.8); tear(155, 3.2, 5.2, "#f6eae2", 16.2); tear(194, 2.6, 7.9, "#dba798", 20.6);
  many(s, grid(1, 4, (u, v) => [(u - 0.5) * 0.06 + 0.12 * sin(v * 2.4), v, 0.25 * v * v]), mat("#fff8f0", { roughness: 1 }), fibre.length, (i) => fibre[i]);
}, { key: { at: [-165, -62, 105], size: 24, col: "#fff0e4", i: 2.9 }, sky: { col: "#fff3ee", i: 1.05 }, room: [0.66, 0.62, 0.6], env: 0.7, expo: 0.93 });
