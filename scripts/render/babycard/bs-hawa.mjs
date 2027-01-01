// Art of the eCard "Hawa": a sheer dupatta caught by the breeze draws one long curve; petals follow it.
//   node scripts/render/babycard/bs-hawa.mjs [scale=1.5] [out=public/templates/babycard/bs-hawa/scene.webp]
import { fileURLToPath } from "node:url";
import { draw } from "./bs-jasud.mjs";

function scene(E, scale) {
  const { hex, mix, ss, curve, mesh, ground, rnd, clamp } = E;
  ground((g) => {
    const q = g.createLinearGradient(0, 0, 60, 200); q.addColorStop(0, "#f3e9f1"); q.addColorStop(0.45, "#f2eef3"); q.addColorStop(1, "#ece6ee"); g.fillStyle = q; g.fillRect(-20, -20, 140, 240);
    for (let i = 0; i < 9000; i++) { g.fillStyle = rnd() < 0.5 ? "rgba(140,100,150,.035)" : "rgba(255,255,255,.1)"; g.fillRect(rnd(-20, 120), rnd(-20, 220), rnd(0.1, 0.6), rnd(0.08, 0.2)); }
  });
  // Centre line of the cloth [x, y, z, half width]; it enters top right, swings left, and leaves low on the right.
  const mid = curve([[118, -8, 16, 15], [98, 6, 17, 15], [76, 19, 18, 15.5], [52, 27, 19, 15], [30, 37, 17, 13], [17, 52, 15, 11], [17, 68, 15, 10.5], [32, 80, 17, 12], [54, 84, 20, 14], [76, 85, 19, 16], [98, 93, 16, 18], [122, 108, 14, 20]], 60), n = mid.length - 1;
  const at = (v) => { const t = v * n, i = Math.min(n - 1, Math.floor(t)), f = t - i; return mid[i].map((x, j) => x + (mid[i + 1][j] - x) * f); };
  const cloth = (off, amp, al) => mesh((u, v) => {
    const p = at(v), a = at(clamp(v - 0.012)), b = at(clamp(v + 0.012)), l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l, s = (u - 0.5) * 2, W = p[3];
    const q = s * (1 + 0.1 * Math.sin(v * 17 + off)) + 0.13 * Math.sin(v * 23 + s * 2 + off), fo = Math.sin(s * 7.5 + 4 * Math.sin(v * 5 + off) + v * 6) * 2.3 + Math.sin(s * 15 + v * 11 + off * 2) * 0.9 + Math.sin(s * 3 - v * 21) * 1.5;
    return [p[0] + nx * q * W + (b[0] - a[0]) / l * Math.sin(s * 3 + off) * 1.4, p[1] + ny * q * W + (b[1] - a[1]) / l * Math.sin(s * 3 + off) * 1.4, p[2] + fo * amp + s * 4 * Math.sin(v * 6 + off) + off];
  }, 150, 900, null, { alpha: al, shade: 0.3, spec: 0.28, gloss: 10, trans: 0.3, fuzz: 1.1, tex: band() });
  // Woven ground: fine threads, small sprigs, and a zari border on both edges.
  function band() { const w = 512, h = 8192, c = new OffscreenCanvas(w, h), g = c.getContext("2d", { willReadFrequently: true }); const q = g.createLinearGradient(0, 0, 0, h); [[0, "168,112,166"], [0.28, "206,128,172"], [0.52, "226,140,172"], [0.72, "160,128,184"], [1, "112,120,172"]].forEach(([t, c]) => q.addColorStop(t, `rgba(${c},.74)`)); g.fillStyle = q; g.fillRect(0, 0, w, h);
    g.fillStyle = "rgba(255,255,255,.14)"; for (let y = 0; y < h; y += 4) g.fillRect(0, y, w, 1); for (let x = 0; x < w; x += 4) g.fillRect(x, 0, 1, h);
    const gold = (a) => `rgba(255,226,170,${a})`; for (const m of [0, 1]) { g.save(); if (m) { g.translate(w, 0); g.scale(-1, 1); } g.fillStyle = gold(0.95); g.fillRect(3, 0, 5, h); g.fillRect(34, 0, 3, h); for (let y = 0; y < h; y += 30) { g.beginPath(); g.ellipse(21, y + 15, 8, 11, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(46, y, 3.4, 6, 0, 0, 7); g.fill(); } g.restore(); }
    for (let j = 0; j < h / 128; j++) for (let i = 0; i < 4; i++) { const x = 104 + i * 101 + (j % 2) * 50 - 25, y = j * 128 + 64; for (let p = 0; p < 5; p++) { g.save(); g.translate(x, y); g.rotate((p / 5) * 6.283); g.fillStyle = "rgba(255,246,236,.95)"; g.beginPath(); g.ellipse(0, -9, 3.6, 7, 0, 0, 7); g.fill(); g.restore(); } g.fillStyle = gold(1); g.beginPath(); g.arc(x, y, 3.2, 0, 7); g.fill(); }
    return c; }
  cloth(0, 1, 1);
  // Petals carried along under the curve.
  const petal = (x, y, z, r, a, tilt, c, sd) => mesh((u, v) => { const s = (u - 0.5) * 2, w = r * 0.62 * Math.pow(Math.sin(Math.PI * Math.pow(v, 0.75) * 0.93 + 0.03), 0.8), lx = (v - 0.5) * r * 2, ly = s * w, h = (s * s * 0.5 + (v - 0.5) ** 2 * 1.5) * r * 0.8 + 0.12 * r * Math.sin(s * 5 + sd) * v, yy = ly * Math.cos(tilt) - h * Math.sin(tilt) * 0.6; return [x + lx * Math.cos(a) - yy * Math.sin(a), y + lx * Math.sin(a) + yy * Math.cos(a), z + h * Math.cos(tilt) + ly * Math.sin(tilt)]; }, 26, 30, (u, v) => mix(mix(hex(c), [1, 0.93, 0.92], ss(0.5, 0, v) * 0.75), hex("#b04a78"), 0.25 * Math.pow(0.5 + 0.5 * Math.cos((u - 0.5) * 40), 5) * v), { trans: 0.35, spec: 0.1, gloss: 12 });
  const cs = ["#e08aa6", "#d87f9c", "#eba9bb", "#c98fc0", "#f0bcc8"];
  [[91, 37, 2.2], [40, 99, 2.7], [27, 95, 1.9], [55, 104, 2.1], [14, 88, 1.5], [70, 109, 2.8], [86, 116, 2.2], [93, 128, 1.5], [9, 24, 1.8], [22, 14, 2.4], [38, 8, 1.6], [6, 40, 1.3], [78, 41, 1.3], [7, 104, 1.1]].forEach(([x, y, r], i) => petal(x, y, 4 + rnd(0, 5), r, rnd(-0.9, 0.7), rnd(-0.9, 0.9), cs[i % 5], i));
  return E.render(scale, { soft: 1.5, key: 1.02, amb: 0.6, cool: [1, 0.96, 1.05], light: [-0.45, -0.55, 0.8] });
}
if (process.argv[1] === fileURLToPath(import.meta.url)) await draw("bs-hawa", scene);
