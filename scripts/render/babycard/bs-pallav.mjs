// Art of the eCard "Pallav": a thicket of asopalav leaves in indigo and mauve; the quiet space cut out of it is a mother in profile.
//   node scripts/render/babycard/bs-pallav.mjs [scale=1.5] [out=public/templates/babycard/bs-pallav/scene.webp]
import { fileURLToPath } from "node:url";
import { draw } from "./bs-jasud.mjs";

function scene(E, scale) {
  const { hex, mix, ss, fbm, curve, mesh, ball, sheet, ground, trace, rnd } = E;
  ground((g) => { g.fillStyle = "#22304f"; g.fillRect(-20, -20, 140, 240); });
  // Long wavy leaf: base point, direction, length, half width, side bend, colour.
  const leaf = (x, y, z, ang, L, w, bend, c, sd, rise = 1) => mesh((u, v) => {
    const s = (u - 0.5) * 2, W = w * Math.pow(Math.sin(Math.PI * Math.pow(v, 0.7)), 0.9) * (1 - 0.22 * v) + 0.02, lx = v * L, ly = s * W + bend * v * v * L + 0.09 * w * Math.sin(v * 13 + sd) * s * s * Math.sign(s);
    const h = Math.abs(s) * W * 0.34 + rise * 3 * Math.sin(v * 2.6) - 2.4 * v * v + 0.15 * w * Math.sin(v * 13 + sd + s) * s * s;
    return [x + lx * Math.cos(ang) - ly * Math.sin(ang), y + lx * Math.sin(ang) + ly * Math.cos(ang), z + h];
  }, 26, 90, (u, v) => {
    const s = Math.abs(u - 0.5) * 2, m = ss(0.075, 0.02, s), ve = Math.pow(Math.abs(((v * 15 - s * 1.3 + 20) % 1) - 0.5) * 2, 10) * (1 - s * 0.6);
    return mix(mix(mix(c, [0.1, 0.13, 0.24], 0.25 * (1 - v)), [0.84, 0.84, 0.95], 0.1 * fbm(u * 6 + sd, v * 12)), [0.86, 0.85, 0.95], Math.max(m * 0.62, ve * 0.2));
  }, { spec: 0.17, gloss: 12, trans: 0.16 });
  const deep = ["#24365a", "#2b3f68", "#33406a"], mid = ["#3e5c8a", "#4a6a9a", "#5c5f92", "#6a6298"], top = ["#7a6c9d", "#8f80b2", "#6f8fbf", "#a897c4", "#4f73a8"];
  const put = (n, set, z, L, w) => { for (let i = 0; i < n; i++) { const a = rnd(0, 6.283), r = rnd(6, 78), x = 50 + Math.cos(a) * r * 0.8, y = 42 + Math.sin(a) * r * 0.95; if (y > 126 || y < -14) continue; const d = Math.atan2(y - 40, x - 50) + rnd(-0.55, 0.55); leaf(x - Math.cos(d) * 8, y - Math.sin(d) * 8, z + rnd(0, 1.6), d, rnd(...L), rnd(...w), rnd(-0.16, 0.16), mix(hex(set[(rnd() * set.length) | 0]), hex(set[0]), rnd(0, 0.5)), rnd(0, 9)); } };
  put(170, deep, 0.5, [22, 32], [2.6, 3.8]); put(130, mid, 3, [22, 34], [2.6, 3.9]); put(52, top, 5.6, [20, 30], [2.3, 3.5]);
  // The cut-out: head, neck and shoulders of plain paper, widening into the page that carries the words.
  const k = 0.47, c = Math.cos(-0.2), sn = Math.sin(-0.2), P = ([x, y]) => { const a = x - 40, b = y - 95; return [72 - (40 + a * c - b * sn) * k, 22 + (95 + a * sn + b * c) * k]; };
  const face = [[24, 1], [12.5, 11], [6.5, 22], [4.6, 32], [6, 39], [6, 43.5], [3.6, 48.5], [-0.4, 55], [-3.4, 59], [-2.4, 61.6], [2.4, 63.2], [3.4, 65.4], [0.9, 68.4], [1.5, 70.5], [4.6, 71.8], [2.4, 74], [3, 77], [6.4, 79.6], [5.6, 83.5], [6.4, 88.6], [10.6, 93], [17, 94], [27, 91], [35, 89.5]].map(P);
  const shape = curve([...face, [58.5, 72], [57.6, 79], [58.6, 86], [63, 92.5], [72, 97], [84, 101], [96, 105.5], [116, 113], [124, 240], [-24, 240], [-16, 114], [4, 107.5], [16, 101], [26, 95], [32.5, 88], [36.4, 80], [37.2, 73], [35.6, 67], [31, 64.6], [25, 65.4], [19.4, 62], [17.2, 55.6], [19, 49], [24.4, 45.4], [29.6, 44], [30.6, 37], [34.6, 28.4], [42.5, 21.6], [52, 18], [61.5, 19]], 14, true);
  const paper = (g) => { const q = g.createLinearGradient(0, 20, 0, 200); q.addColorStop(0, "#e3e8f3"); q.addColorStop(1, "#dce3f0"); g.fillStyle = q; };
  ground((g) => { trace(g, shape, true); paper(g); g.fill(); g.save(); g.clip(); for (let i = 0; i < 9000; i++) { g.fillStyle = rnd() < 0.5 ? "rgba(110,130,180,.05)" : "rgba(255,255,255,.18)"; g.fillRect(rnd(0, 100), rnd(15, 200), rnd(0.1, 0.6), rnd(0.08, 0.2)); } g.restore(); }, { z: 13.4 });
  // Hair pressed into the paper as fine lines, and an ear drop.
  const comb = [[[11, 13], [20, 30], [40, 47], [62, 57], [80, 62]], [[17, 5], [30, 24], [48, 40], [66, 50], [82, 56]], [[25, 0], [40, 18], [56, 33], [72, 44], [85, 51]], [[35, -3], [50, 11], [64, 25], [77, 37], [87, 46]]];
  sheet(13.5, (g) => { g.lineWidth = 0.28; comb.forEach((q) => { g.strokeStyle = "#a9b6d6"; trace(g, curve(q.map(P), 14)); g.stroke(); }); }, { cast: false });
  const [ex, ey] = P([34, 62]); ball(ex, ey, 14, 0.62, hex("#7a6c9d"), { spec: 0.5 }); ball(ex, ey + 1.9, 14, 0.95, hex("#d99aa5"), { spec: 0.5, gloss: 20 }, 12, 1.25);
  // Leaves and small blossom tucked in the knot of hair.
  [[2.9, 17, 2.9, "#4a6a9a"], [2.35, 16, 2.7, "#7a6c9d"], [3.5, 15, 2.6, "#8f80b2"], [1.75, 12, 2.2, "#3e5c8a"]].forEach(([a, L, w, col], i) => leaf(25, 55, 13.8 + i * 0.3, a, L, w, 0.1 - i * 0.06, hex(col), i * 2, 0.5));
  for (let i = 0; i < 26; i++) { const a = i * 2.4, r = Math.sqrt(i) * 0.95, x = 25 + r * Math.cos(a), y = 55 + r * Math.sin(a) * 0.9, z = 17.6 - r * 0.45; for (let p = 0; p < 4; p++) { const q = a + p * 1.571; ball(x + Math.cos(q) * 0.48, y + Math.sin(q) * 0.48, z, 0.46, mix(hex("#d98f9e"), hex("#f3c6cb"), rnd()), { trans: 0.3 }, 6); } ball(x, y, z + 0.4, 0.2, hex("#f6e3b4"), {}, 5); }
  return E.render(scale, { soft: 1.1, key: 1.08, amb: 0.56, cool: [0.94, 0.97, 1.05] });
}
if (process.argv[1] === fileURLToPath(import.meta.url)) await draw("bs-pallav", scene);
