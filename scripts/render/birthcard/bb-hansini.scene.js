// Scene of bb-hansini.mjs: every feather is a bent leaf with painted barbs; rows of them make two wings that close round a downy cygnet.
import { clamp, fbm, fur, grid, mat, mix, noise, P, put, reseed, rr, shoot, smooth, T, tex, tube } from "kit";

const { PI, sin, cos, abs, sqrt, pow } = Math;

/** Barbs of one feather, shaft in the middle; clear where the vane has split. */
const vane = (seed) => tex(512, 1536, (g, w, h) => {
  g.lineCap = "round"; const split = []; for (let i = 0; i < 3; i++) split.push([i % 2 ? 1 : -1, 0.12 + 0.8 * abs(sin(seed * 9 + i * 4.3)), 0.12 + 0.3 * abs(sin(seed * 3 + i * 7.1)), 0.006 + 0.012 * abs(sin(seed + i * 2.2))]);
  for (const sd of [-1, 1]) for (let i = 0; i < 620; i++) {
    const t = i / 620, y = h * (1.06 - t * 1.12), n = noise(i * 0.09, seed * 5 + sd), c = 232 + 20 * noise(i * 0.35, seed + sd * 3);
    let len = 1; for (const [s2, at, k, r] of split) if (s2 === sd) { const d = abs(t - at) / r; if (d < 1) len = Math.min(len, mix(1 - k, 1, d * d)); }
    g.strokeStyle = `rgb(${c},${c - 1},${c - 3})`; g.lineWidth = 3.1; g.beginPath(); g.moveTo(w / 2, y); g.quadraticCurveTo(w / 2 + sd * w * 0.25 * len, y - h * 0.03, w / 2 + sd * w * 0.52 * len * (0.985 + 0.03 * n), y - h * (0.075 + 0.012 * n) * len); g.stroke();
  }
  const f = g.createLinearGradient(0, h, 0, 0); f.addColorStop(0, "#f7efe6"); f.addColorStop(1, "#fffdfa"); g.strokeStyle = f; g.lineWidth = 9; g.beginPath(); g.moveTo(w / 2, h); g.lineTo(w / 2, h * 0.04); g.stroke();
});
const round = (v) => smooth(-0.05, 0.3, v) * (v > 0.62 ? sqrt(clamp(1 - pow((v - 0.62) / 0.385, 2.3))) : 1);
/** Flight feathers run to a narrow, slightly frayed tip. */
const flight = (v) => smooth(-0.05, 0.22, v) * (1 - 0.42 * smooth(0.35, 0.9, v)) * sqrt(clamp(1 - pow(clamp((v - 0.7) / 0.305), 1.7)));
function leaf(L, W, bend, curl, cup, seed, width = round) {
  return grid(26, 70, (u, v) => { const e = (u - 0.5) * 2, x = e * W * 0.5 * width(v), b = bend * v * v; return [x + b * L + e * 0, v * L * (1 - 0.12 * abs(bend) * v), curl * L * v * v - cup * W * e * e * (0.6 + 0.4 * v) + 0.5 * sin(e * 5 + v * 9 + seed) * abs(e) * 0.5 + W * 0.035 * (1 - clamp(abs(e) * 14)) * (1 - v)]; });
}

export const wings = (W, N) => shoot(W, N, (s) => {
  reseed(41); const maps = [1, 2, 3, 4].map(vane);
  const skin = (m, c) => mat(c, { map: m, alphaTest: 0.5, roughness: 0.62, bumpMap: m, bumpScale: 1.6, envMapIntensity: 0.7 });
  // rows from back to front: [feathers a side, length at the middle, at the edge, width, depth]. Outer feathers are longer and lean inwards, so the wings close like two hands.
  const rows = [[9, 88, 128, 19, -40, "#f7e6e1"], [8, 74, 108, 18.5, -27, "#fbf1ec"], [8, 60, 88, 18, -15, "#fffaf6"], [7, 62, 74, 21, 7, "#ffffff"], [7, 47, 56, 19, 18, "#ffffff"], [7, 31, 39, 17, 28, "#ffffff"]];
  for (const sd of [-1, 1]) rows.forEach(([n, l0, l1, w, z, tint], r) => { for (let i = 0; i < n; i++) {
    const t = (i + (r % 2) * 0.5) / (n - 0.5), a = (((r > 2 ? 5 : 13) - (r > 2 ? 14 : 23) * t) * PI) / 180, l = mix(l0, l1, t ** 1.2) * rr(0.97, 1.03), k = (i + r * 2 + (sd > 0 ? 1 : 0)) % 4;
    const g = leaf(l, w * rr(0.95, 1.06), sd * mix(r > 2 ? 0.03 : 0.08, -0.14, t), 0.16 - 0.015 * r, 0.2, i + r * 7, r < 3 ? flight : round);
    put(s, g, skin(maps[k], tint), P(50 + sd * (r > 2 ? 2 + 54 * t : 1 + 54 * t), 212, z - t * 5 + i * 0.7), [-0.06, sd * (0.35 - 0.6 * t), -sd * a + rr(-0.04, 0.04)]);
  } });
  // the cygnet
  const down = mat("#fff", { roughness: 1, envMapIntensity: 0.75 }), shade = (q) => ["#d8cfc4", "#e9e2d8", "#c9beb2"][Math.floor(q * 2.99)], M = (p, rot, k) => new T.Matrix4().compose(p, new T.Quaternion().setFromEuler(new T.Euler(...rot)), new T.Vector3(...k));
  const ball = (p, k, rot, n, len, lie) => { const g = new T.SphereGeometry(1, 64, 48).scale(...k); put(s, g, mat("#cfc5b9", { roughness: 1 }), p, rot); fur(s, g, down, n, len, { lie, width: 0.1, color: shade, matrix: M(p, rot, [1, 1, 1]) }); };
  const X = 51, Y = 117, Z = -6;
  ball(P(X + 3, Y + 27, Z - 6), [15, 17, 11], [0, 0, 0.1], 52000, 2.3, 0.6);
  ball(P(X + 0.8, Y + 11, Z - 1), [6.6, 9, 6.2], [0, 0, 0.14], 24000, 1.7, 0.7);
  ball(P(X, Y, Z + 1), [7.6, 7, 7.1], [0, 0, 0.1], 32000, 1.35, 0.5);
  const horn = mat("#5b4a4a", { roughness: 0.38, envMapIntensity: 1 }), face = [0.1, -0.75, 0];
  const beak = grid(40, 40, (u, v) => { const a = u * 2 * PI, r = (1 - v * 0.45) * sqrt(clamp(1 - pow(v, 5))); return [cos(a) * 2.25 * r, sin(a) * (1.75 - 1.05 * smooth(0, 0.7, v)) * r - 0.35 * v, v * 6.6]; });
  put(s, beak, horn, P(X - 4.3, Y + 1.3, Z + 5.2), face);
  put(s, new T.SphereGeometry(1.5, 32, 24), mat("#7a5350", { roughness: 0.5 }), P(X - 4, Y - 0.2, Z + 5.4), face, [1.1, 0.75, 1]);
  const eye = new T.MeshPhysicalMaterial({ color: "#120d0c", roughness: 0.08, clearcoat: 1, envMapIntensity: 1.6 });
  put(s, new T.SphereGeometry(1.02, 32, 24), eye, P(X + 0.9, Y - 0.6, Z + 8.3));
}, { view: [0, 84, 100, 116], alpha: true, key: { at: [-110, 170, 120], size: 30, col: "#fff0dc", i: 1.55 }, sky: { col: "#dbe6f4", i: 0.62 }, room: [0.3, 0.33, 0.38], panels: [[30, 30, -20, 26, 16, [1, 0.97, 0.92], 6], [14, 30, 26, 4, 16, [1, 0.84, 0.8], 2.4]] });

export const pearls = (W, N) => shoot(W, N, (s) => {
  const n = 31, pearl = new T.MeshPhysicalMaterial({ color: "#fbf3ee", roughness: 0.2, metalness: 0.1, sheen: 1, sheenColor: new T.Color("#f4c9c4"), sheenRoughness: 0.4, clearcoat: 1, clearcoatRoughness: 0.12, envMapIntensity: 1.15, iridescence: 0.5, iridescenceIOR: 1.5 });
  const at = (t) => P(18 + 64 * t, 4.2 + 7 * (1 - (2 * t - 1) ** 2), 2);
  for (let i = 0; i < n; i++) { const t = i / (n - 1), r = 0.62 + 0.72 * sin(PI * t) ** 0.8; put(s, new T.SphereGeometry(r, 40, 30), pearl, at(t)); }
  put(s, tube([0, 0.25, 0.5, 0.75, 1].map(at), 0.12, 120, 6), mat("#b98d86"));
}, { view: [14, 0, 72, 15], alpha: true, key: { at: [-90, 150, 150], size: 20, col: "#fff4e6", i: 1.5 }, sky: { col: "#dfe6f2", i: 0.75 }, room: [0.3, 0.24, 0.25], panels: [[16, 16, -18, 24, 18, [1, 0.97, 0.94], 9], [10, 30, 28, 0, 14, [1, 0.8, 0.78], 2.2], [50, 12, 0, -28, 10, [0.9, 0.95, 1], 0.9]] });
