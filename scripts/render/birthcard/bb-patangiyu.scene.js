// Scene of bb-patangiyu.mjs: six drawn butterflies (plain tiger, jezebel, crimson rose, grass yellow, and two plain papers), folded and placed by script over a paper flower bed.
import { clamp, grid, many, mat, mix, noise, P, put, rr, shoot, smooth, T, tex, tube } from "kit";

const { PI, sin, cos, pow } = Math, INK = "#1d3b34";
const S = 512; // wing picture: hinge on the left edge, x 0…1.04, y 0.86…-0.86
const X = (x) => (x / 1.04) * S, Y = (y) => ((0.86 - y) / 1.72) * S * 1.6;
const fore = (g) => { g.beginPath(); g.moveTo(X(0), Y(0.1)); g.bezierCurveTo(X(0.2), Y(0.5), X(0.6), Y(0.86), X(0.93), Y(0.8)); g.bezierCurveTo(X(1.04), Y(0.76), X(0.98), Y(0.6), X(0.9), Y(0.45)); g.bezierCurveTo(X(0.84), Y(0.3), X(0.84), Y(0.18), X(0.72), Y(0.08)); g.bezierCurveTo(X(0.5), Y(-0.04), X(0.2), Y(-0.04), X(0), Y(0)); g.closePath(); };
const hind = (g, tail) => { g.beginPath(); g.moveTo(X(0), Y(0.06)); g.bezierCurveTo(X(0.3), Y(0.1), X(0.62), Y(0.1), X(0.72), Y(-0.1)); g.bezierCurveTo(X(0.8), Y(-0.28), X(0.66), Y(-0.46), X(0.54), Y(-0.56)); if (tail) { g.bezierCurveTo(X(0.5), Y(-0.66), X(0.54), Y(-0.78), X(0.5), Y(-0.83)); g.bezierCurveTo(X(0.42), Y(-0.84), X(0.42), Y(-0.7), X(0.37), Y(-0.62)); } g.bezierCurveTo(X(0.26), Y(-0.68), X(0.1), Y(-0.5), X(0), Y(-0.2)); g.closePath(); };
const dot = (g, x, y, r, c, q = 1) => { g.fillStyle = c; g.beginPath(); g.ellipse(X(x), Y(y), r * S, r * S * q, 0, 0, 7); g.fill(); };
const ribs = (g, list, c, w) => { g.strokeStyle = c; g.lineWidth = w; g.lineCap = "round"; for (const [a, b, x, y] of list) { g.beginPath(); g.moveTo(X(a), Y(b)); g.quadraticCurveTo(X((a + x) / 2 + 0.02), Y((b + y) / 2 + 0.05), X(x), Y(y)); g.stroke(); } };
const FR = [[0, 0.06, 0.9, 0.78], [0.3, 0.3, 0.98, 0.66], [0.35, 0.28, 0.92, 0.48], [0.3, 0.2, 0.85, 0.3], [0.12, 0.06, 0.76, 0.12]], HR = [[0, 0, 0.74, -0.12], [0.2, 0, 0.72, -0.3], [0.2, -0.05, 0.58, -0.5], [0.1, -0.08, 0.38, -0.6], [0.02, -0.08, 0.16, -0.48]];
const wing = (f) => tex(S, Math.round(S * 1.6), (g, w, h) => {
  g.clearRect(0, 0, w, h);
  const part = (path, paint) => { g.save(); path(g); g.clip(); paint(); g.restore(); g.save(); path(g); g.strokeStyle = "rgba(255,255,255,.55)"; g.lineWidth = 3; g.stroke(); g.restore(); };
  f(g, part);
});
const fill = (g, c) => { g.fillStyle = c; g.fillRect(0, 0, S, S * 1.6); }, edge = (g, path, c, w) => { path(g); g.strokeStyle = c; g.lineWidth = w; g.stroke(); };
const kinds = [
  // plain tiger: orange, dark tip with white spots
  (g, part) => { part((c) => hind(c), () => { fill(g, "#e39a3f"); edge(g, hind, INK, 40); ribs(g, HR, "rgba(29,59,52,.5)", 4); for (const [x, y] of [[0.69, -0.14], [0.68, -0.28], [0.58, -0.43], [0.46, -0.55], [0.3, -0.59]]) dot(g, x, y, 0.014, "#fff"); dot(g, 0.36, -0.16, 0.03, INK); });
    part(fore, () => { fill(g, "#e0963a"); ribs(g, FR, "rgba(29,59,52,.45)", 4); g.fillStyle = INK; g.beginPath(); g.moveTo(X(0.44), Y(0.86)); g.quadraticCurveTo(X(0.66), Y(0.56), X(0.9), Y(0.34)); g.lineTo(X(1.04), Y(0.9)); g.fill(); edge(g, fore, INK, 30); for (const [x, y, r] of [[0.64, 0.7, 0.036], [0.72, 0.62, 0.04], [0.8, 0.52, 0.03], [0.88, 0.72, 0.018], [0.91, 0.6, 0.016]]) dot(g, x, y, r, "#fff", 0.8); }); },
  // jezebel: white with dark veins, yellow hind wing with rose spots
  (g, part) => { part((c) => hind(c), () => { fill(g, "#f4cf62"); edge(g, hind, INK, 30); ribs(g, HR, INK, 6); for (const [x, y] of [[0.63, -0.1], [0.62, -0.24], [0.53, -0.38], [0.41, -0.48], [0.27, -0.5]]) dot(g, x, y, 0.042, "#b23e69", 1.1); });
    part(fore, () => { fill(g, "#fdfdf8"); ribs(g, FR, INK, 8); edge(g, fore, INK, 34); }); },
  // crimson rose: dark with white bars and rose spots, tailed
  (g, part) => { part((c) => hind(c, true), () => { fill(g, "#21463c"); ribs(g, HR, "rgba(255,255,255,.16)", 4); for (const [x, y] of [[0.24, -0.12], [0.34, -0.16], [0.43, -0.13]]) dot(g, x, y, 0.045, "#fff", 1.5); for (const [x, y] of [[0.62, -0.14], [0.62, -0.28], [0.54, -0.41], [0.42, -0.5], [0.27, -0.5]]) dot(g, x, y, 0.036, "#d65a86"); });
    part(fore, () => { fill(g, "#21463c"); ribs(g, FR, "rgba(255,255,255,.3)", 5); for (let i = 0; i < 4; i++) { g.save(); g.translate(X(0.42 + i * 0.1), Y(0.3 + i * 0.1)); g.rotate(-0.7); g.fillStyle = "rgba(255,255,255,.86)"; g.beginPath(); g.ellipse(0, 0, 34, 10, 0, 0, 7); g.fill(); g.restore(); } }); },
  // grass yellow
  (g, part) => { part((c) => hind(c), () => { fill(g, "#f6d772"); ribs(g, HR, "rgba(150,110,20,.28)", 3); }); part(fore, () => { fill(g, "#f8de80"); ribs(g, FR, "rgba(150,110,20,.28)", 3); g.fillStyle = INK; g.beginPath(); g.moveTo(X(0.6), Y(0.9)); g.quadraticCurveTo(X(0.84), Y(0.6), X(0.74), Y(0)); g.lineTo(X(1.04), Y(0.1)); g.lineTo(X(1.04), Y(0.9)); g.fill(); }); },
  // rose paper and white paper, only creased
  (g, part) => { part((c) => hind(c), () => { fill(g, "#c25a80"); ribs(g, HR, "rgba(255,255,255,.4)", 3); }); part(fore, () => { fill(g, "#b23e69"); ribs(g, FR, "rgba(255,255,255,.4)", 3); for (const [x, y] of [[0.84, 0.68], [0.86, 0.55], [0.8, 0.42], [0.75, 0.3]]) dot(g, x, y, 0.02, "#f7d9e2"); }); },
  (g, part) => { part((c) => hind(c), () => { fill(g, "#ffffff"); ribs(g, HR, "rgba(33,70,60,.18)", 3); }); part(fore, () => { fill(g, "#ffffff"); ribs(g, FR, "rgba(33,70,60,.18)", 3); dot(g, 0.62, 0.42, 0.03, "#b23e69"); }); },
];
const blade = (wide, full, cup, bend, n = [8, 10]) => grid(...n, (u, v) => { const q = u * 2 - 1, x = q * wide * pow(sin(PI * pow(v * 0.985 + 0.012, full)), 0.7); return [x, v * cos(bend * v * 0.6), (cup * x * x) / wide + bend * 0.5 * v * v]; });

export const garden = (W, N) => shoot(W, N, (s) => {
  const paper = tex(1024, 2048, (g, w, h) => { const im = g.createImageData(w, h), d = im.data; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const t = 0.975 + 0.035 * noise(x / 3, y / 3) + 0.02 * noise(x / 90, y / 120), k = smooth(0.25, 1, y / h), o = (y * w + x) * 4; d[o] = mix(229, 205, k) * t; d[o + 1] = mix(244, 231, k) * t; d[o + 2] = mix(234, 214, k) * t; d[o + 3] = 255; } g.putImageData(im, 0, 0); });
  put(s, new T.PlaneGeometry(100, 200), mat("#ffffff", { map: paper, roughness: 1, envMapIntensity: 0.5 })).castShadow = false;

  // butterflies
  const half = [1, -1].map((e) => { const g = grid(10, 12, (u, v) => { const x = u * 1.04, y = 0.86 - v * 1.72; return [e * x, y, 0.16 * x * x + 0.05 * y * y]; }); g.attributes.uv.array.forEach((q, i, a) => { if (i % 2) a[i] = 1 - q; }); return g; });
  const body = tube([new T.Vector3(0, -0.36, 0.02), new T.Vector3(0, 0, 0.05), new T.Vector3(0, 0.3, 0.03)], (t) => 0.018 + 0.03 * sin(PI * clamp(t * 0.9 + 0.1)), 12, 8), horn = [1, -1].map((e) => tube([new T.Vector3(0, 0.27, 0.04), new T.Vector3(e * 0.1, 0.48, 0.1), new T.Vector3(e * 0.2, 0.6, 0.1)], 0.008, 8, 5));
  const path = new T.CatmullRomCurve3([[4, 197], [24, 185], [58, 179], [85, 166], [94, 142], [84, 118], [58, 102], [28, 93], [9, 74], [8, 46], [24, 23], [54, 13], [82, 7], [104, -4]].map(([x, y]) => P(x, y, 0)), false, "centripetal");
  const B = kinds.map(() => []), put2 = (x, y, z, size, kind, head, fold, tilt) => B[kind].push({ p: P(x, y, z), size, head, fold, tilt });
  const pick = () => { const r = rr(0, 1); return r < 0.24 ? 0 : r < 0.43 ? 1 : r < 0.58 ? 2 : r < 0.72 ? 3 : r < 0.9 ? 4 : 5; };
  const taken = [];
  for (let i = 0, k = 0; i < 9000 && k < 300; i++) {
    const t = pow(rr(0, 1), 0.92), c = path.getPointAt(t), d = path.getTangentAt(t), wide = mix(7.5, 6.6, t) + 1.6 * sin(t * 9), a = (rr(-1, 1) + rr(-1, 1)) * 0.5, size = mix(1.7, 5.6, smooth(0, 0.8, t)) * (1 - 0.35 * Math.abs(a)) * rr(0.62, 1.12), x = c.x + 50 - d.y * a * wide * 1.35, y = 100 - c.y - d.x * a * wide * 1.35;
    // keep the two curves free for the words
    if ((x + size > 31 && y + size > 25 && y - size < 86) || (x - size < 74 - 22 * smooth(122, 108, y) && y + size > 107 && y - size < 173)) continue;
    if (taken.some(([u, v, r]) => (u - x) ** 2 + (v - y) ** 2 < ((r + size) * 0.66) ** 2)) continue;
    taken.push([x, y, size]); k++; put2(x, y, rr(0.9, 2.2) + size * 0.42, size, pick(), Math.atan2(-d.x, d.y) + rr(-0.75, 0.75), rr(0.15, 1.05), [rr(-0.35, 0.35), rr(-0.4, 0.4)]);
  }
  kinds.forEach((f, i) => {
    const m = mat("#ffffff", { map: wing(f), alphaTest: 0.5, roughness: 0.82, envMapIntensity: 0.6 }), dark = mat(INK, { roughness: 0.7 }), L = B[i];
    const base = L.map((b) => ({ p: b.p, q: new T.Quaternion().setFromEuler(new T.Euler(b.tilt[0], b.tilt[1], 0)).multiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 0, 1), b.head)), s: b.size }));
    half.forEach((g, e) => many(s, g, m, L.length, (k) => ({ ...base[k], q: base[k].q.clone().multiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 1, 0), (e ? 1 : -1) * L[k].fold)) })));
    for (const g of [body, ...horn]) many(s, g, dark, L.length, (k) => base[k]);
  });

  // the garden: cut paper leaves and flowers in rows, the front row lowest
  const leaf = [blade(0.2, 0.8, 0.9, 0.35), blade(0.3, 0.75, 0.7, 0.5), blade(0.11, 0.6, 1, 0.3)], petal = [blade(0.2, 1.3, 1.1, 0.5), blade(0.3, 1.2, 0.8, 0.6), blade(0.13, 1.1, 1.6, 0.35)], LF = leaf.map(() => []), PF = petal.map(() => []), C = [], Z = new T.Vector3(0, 0, 1);
  const Q = (a, lift, tilt = [0, 0]) => new T.Quaternion().setFromEuler(new T.Euler(tilt[0], tilt[1], 0)).multiply(new T.Quaternion().setFromAxisAngle(Z, a)).multiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(1, 0, 0), lift));
  const greens = ["#4f8a66", "#3c7556", "#6fa77f", "#2c5d48", "#8cbd93"], top = (x) => 183 + 7 * noise(x / 13, 4) - 5 * smooth(55, 0, x);
  for (let i = 0; i < 260; i++) { const x = rr(-4, 104), z = rr(0.5, 9), y = top(x) + 2 + z * 1.6 + rr(0, 7), k = (rr(0, 1) * 3) | 0; LF[k].push({ p: P(x, y + 6, z), q: Q(rr(-0.75, 0.75), rr(0, 0.35)), s: rr(8, 15), c: new T.Color(greens[(rr(0, 1) * 5) | 0]).multiplyScalar(mix(0.8, 1.06, z / 9)) }); }
  const bloom = (x, y, z, r, kind, c, c2, heart) => { const tilt = [rr(-0.45, 0.1), rr(-0.35, 0.35)], rings = [[[10, 1, 0.3], [8, 0.72, 0.65]], [[6, 1, 0.3], [5, 0.72, 0.72], [4, 0.45, 1.05]], [[18, 1, 0.16], [14, 0.78, 0.5]]][kind]; rings.forEach(([n, q, lift], j) => { const a0 = rr(0, 6); for (let i = 0; i < n; i++) PF[kind].push({ p: P(x, y, z + j * 0.35), q: Q(a0 + (i / n) * 2 * PI, lift + rr(-0.06, 0.06), tilt), s: r * q, c: new T.Color(j ? c2 : c).multiplyScalar(rr(0.94, 1.04)) }); }); C.push({ p: P(x, y, z + 0.8), s: r * (kind === 1 ? 0.14 : 0.24), c: heart }); };
  const beds = [["#b23e69", "#c9648a", "#f3c65c"], ["#ffffff", "#fbf7ee", "#e0963a"], ["#e0963a", "#ecb05e", "#8a4a1c"], ["#f6d772", "#f9e39a", "#c2741d"], ["#dd8fab", "#eab2c6", "#fff2cf"]], spots = [];
  for (let i = 0; i < 4000 && spots.length < 46; i++) { const x = rr(-2, 102), z = rr(6, 13), r = rr(3.1, 5.6), y = top(x) + 1 + (z - 6) * 1.5 + rr(-1, 6); if (spots.some(([a, b, q]) => (a - x) ** 2 + (b - y) ** 2 < ((q + r) * 0.72) ** 2)) continue; spots.push([x, y, r]); bloom(x, y, z, r, (rr(0, 1) * 3) | 0, ...beds[(rr(0, 1) * 5) | 0]); }
  leaf.forEach((g, i) => many(s, g, mat("#ffffff", { roughness: 0.85 }), LF[i].length, (k) => LF[i][k])); petal.forEach((g, i) => many(s, g, mat("#ffffff", { roughness: 0.85 }), PF[i].length, (k) => PF[i][k]));
  many(s, new T.SphereGeometry(1, 20, 12), mat("#ffffff", { roughness: 0.9 }), C.length, (k) => ({ ...C[k], s: [C[k].s, C[k].s, C[k].s * 0.6] }));
}, { key: { at: [-120, 150, 150], size: 26, col: "#fff2dc", i: 2.5 }, sky: { col: "#eaf3ff", i: 1.35 }, room: [0.6, 0.64, 0.6], env: 0.65, expo: 0.94 });
