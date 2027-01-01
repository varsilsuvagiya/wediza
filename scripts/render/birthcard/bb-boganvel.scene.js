// Scene of bb-boganvel.mjs: three papery bracts round tiny cream flowers, many times over, on branches that hang in front of the wall.
import { clamp, fbm, grid, many, mat, mix, noise, P, put, rr, shoot, smooth, T, tex, tube } from "kit";

const { PI, sin, cos, abs, exp } = Math;
const join = (list) => { // merges plain grids into one geometry
  const g = new T.BufferGeometry(), pos = [], uv = [], nor = [], idx = []; let o = 0;
  for (const q of list) { pos.push(...q.attributes.position.array); uv.push(...q.attributes.uv.array); nor.push(...q.attributes.normal.array); for (const i of q.index.array) idx.push(i + o); o += q.attributes.position.count; }
  g.setAttribute("position", new T.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new T.Float32BufferAttribute(uv, 2)); g.setAttribute("normal", new T.Float32BufferAttribute(nor, 3)); g.setIndex(idx); return g;
};
const veins = (base, edge, line, glow) => tex(256, 384, (g, w, h) => {
  const f = g.createLinearGradient(0, 0, 0, h); f.addColorStop(0, glow); f.addColorStop(0.25, base); f.addColorStop(1, edge); g.fillStyle = f; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 420; i++) { g.fillStyle = `rgba(255,255,255,${rr(0, 0.05)})`; g.beginPath(); g.ellipse(rr(0, w), rr(0, h), rr(3, 16), rr(3, 20), 0, 0, 7); g.fill(); }
  g.strokeStyle = line; g.lineCap = "round"; g.lineWidth = 4; g.beginPath(); g.moveTo(w / 2, 0); g.lineTo(w / 2, h * 0.97); g.stroke();
  for (let i = 0; i < 9; i++) for (const e of [-1, 1]) { const y = h * (0.03 + i * 0.095); g.lineWidth = 2.2; g.beginPath(); g.moveTo(w / 2, y); g.bezierCurveTo(w / 2 + e * 40, y + 12, w / 2 + e * 90, y + 30, w / 2 + e * 122, y + 70); g.stroke(); g.lineWidth = 1; for (let k = 1; k < 5; k++) { const x = w / 2 + e * k * 24, yy = y + k * 11; g.beginPath(); g.moveTo(x, yy); g.quadraticCurveTo(x + e * 6, yy + 14, x + e * rr(0, 18), yy + 30); g.stroke(); } }
});
// a leaf or bract along +y, one unit long, opening towards +z
const blade = (wide, full, cup, bend, wave, id, n = [12, 14]) => grid(...n, (u, v) => {
  const q = u * 2 - 1, w = wide * Math.pow(sin(PI * Math.pow(v * 0.985 + 0.012, full)), 0.72) * (1 - 0.5 * smooth(0.72, 1, v)), x = q * w;
  return [x, v * cos(bend * v * 0.5), cup * (x * x) / wide + bend * 0.45 * v * v + wave * ((noise(q * 2.4 + id, v * 3.4 + id * 3) - 0.5) * (0.4 + abs(q)) + 0.25 * sin(v * 17 + q * 3 + id) * abs(q) ** 2)];
});
export const wall = (W, N) => shoot(W, N, (s) => {
  // plaster: trowel sweeps, small pits, a little warmth
  const skin = tex(1080, 2160, (g, w, h) => {
    const im = g.createImageData(w, h), d = im.data;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const a = fbm(x / 210, y / 260), b = fbm(x / 60 + 20, y / 19 + a * 5), c = noise(x / 5 + y / 23, y / 5 - x / 31), p = smooth(0.66, 0.8, fbm(x / 26 + 40 + b, y / 22 + a * 3)) * 0.16, t = clamp(a * 0.5 + b * 0.4 + c * 0.05 - p + 0.06), o = (y * w + x) * 4; d[o] = d[o + 1] = d[o + 2] = t * 255; d[o + 3] = 255; }
    g.putImageData(im, 0, 0);
  }, { srgb: false });
  const wash = tex(540, 1080, (g, w, h) => { const im = g.createImageData(w, h), d = im.data; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const a = fbm(x / 130 + 3, y / 170), b = fbm(x / 34, y / 24 + 7), t = 0.965 + 0.05 * (a - 0.5) + 0.035 * (b - 0.5), o = (y * w + x) * 4; d[o] = 250 * t; d[o + 1] = 244 * t * (0.996 + 0.008 * a); d[o + 2] = 236 * t * (0.985 + 0.03 * a); d[o + 3] = 255; } g.putImageData(im, 0, 0); });
  const ground = put(s, new T.PlaneGeometry(100, 250), mat("#ffffff", { map: wash, bumpMap: skin, bumpScale: 5, roughness: 1, envMapIntensity: 0.5 }), P(50, 125)); ground.castShadow = false;

  const pink = veins("#e02c80", "#cf1766", "rgba(112,0,52,.62)", "#f08cb8"), green = veins("#4f7d4a", "#3f6b3d", "rgba(190,215,150,.5)", "#6b9458");
  const petal = mat("#ffffff", { map: pink, emissive: "#ffffff", emissiveMap: pink, emissiveIntensity: 0.15, roughness: 0.72, envMapIntensity: 0.5 }), leaf = mat("#ffffff", { map: green, roughness: 0.5, envMapIntensity: 0.7 }), cream = mat("#fff3cf", { roughness: 0.6, emissive: "#fff0c0", emissiveIntensity: 0.12 }), bark = mat("#7b5a44", { roughness: 0.95 });
  const Y = new T.Vector3(0, 1, 0), Z = new T.Vector3(0, 0, 1);
  const sprays = [0, 1, 2, 3, 4].map((k) => join([0, 1, 2].map((i) => blade(0.43 + 0.03 * i, 0.98, 0.5, 0.55, 0.26, k * 5 + i * 2.3).applyMatrix4(new T.Matrix4().makeRotationX(0.34 + 0.16 * ((k * 2 + i) % 3))).applyMatrix4(new T.Matrix4().makeRotationZ((i * 2 * PI) / 3 + 0.25 * sin(k * 3 + i))))));
  const star = join([0, 1, 2].flatMap((i) => { const a = (i * 2 * PI) / 3 + 0.5, r = 0.13, st = tube([new T.Vector3(cos(a) * 0.04, sin(a) * 0.04, 0.05), new T.Vector3(cos(a) * r, sin(a) * r, 0.24), new T.Vector3(cos(a) * r * 1.7, sin(a) * r * 1.7, 0.4)], 0.026, 6, 6), cup = grid(10, 2, (u, v) => { const b = u * 2 * PI, q = 0.1 * v * (0.75 + 0.25 * cos(b * 5)); return [cos(a) * r * 1.7 + cos(b) * q, sin(a) * r * 1.7 + sin(b) * q, 0.4 + 0.02 * v]; }); return [st, cup]; }));
  const leaves = [0, 1, 2].map((k) => blade(0.33, 0.8, 0.5, -0.5, 0.1, k * 7));
  const F = sprays.map(() => []), L = leaves.map(() => []), S = [];
  const flower = (p, dir, size, tone) => { const q = new T.Quaternion().setFromUnitVectors(Z, dir).multiply(new T.Quaternion().setFromAxisAngle(Z, rr(0, 6.3))), c = new T.Color().setHSL(0.925 + rr(-0.03, 0.015), 0.9, clamp(rr(0.55, 1) * tone)), k = (rr(0, 1) * 5) | 0; c.lerp(new T.Color("#ffffff"), rr(0.25, 0.6)); F[k].push({ p, q, s: size, c }); S.push({ p, q, s: size }); };
  const frond = (p, dir, size, tone = 1) => { const side = new T.Vector3().crossVectors(dir, new T.Vector3(rr(-0.5, 0.5), rr(-0.3, 0.6), 1)).normalize(), n = new T.Vector3().crossVectors(side, dir).normalize(); L[(rr(0, 1) * 3) | 0].push({ p, q: new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(side, dir.clone().normalize(), n)), s: size, c: new T.Color("#ffffff").multiplyScalar(tone * rr(0.75, 1.15)) }); };
  /** One hanging branch through pts [x, y, z]; lush(t) = how full, r = how wide the flowers stand off. */
  const branch = (pts, n, lush, r, thick = 0.6) => {
    const c = new T.CatmullRomCurve3(pts.map((q) => P(...q))); put(s, tube(pts.map((q) => P(...q)), (t) => thick * (1 - 0.75 * t), 120, 8), bark);
    for (let i = 0; i < n; i++) {
      const t = Math.pow(rr(0, 1), 0.9), p = c.getPoint(t), tan = c.getTangent(t), k = lush(t), a = rr(0, 2 * PI), off = r * k * Math.sqrt(rr(0.05, 1)), q = new T.Vector3(cos(a) * off, sin(a) * off * 0.8, rr(-0.2, 1) * r * 0.7 * k), dir = new T.Vector3(q.x * 0.09 + rr(-0.5, 0.5), q.y * 0.09 + rr(-0.55, 0.4), 1).normalize();
      if (rr(0, 1) < k) flower(p.clone().add(q).add(new T.Vector3(0, 0, 1.5)), dir, rr(5.8, 8.6) * mix(1, 0.72, t), rr(0.82, 1.1) * (q.z > 1.5 ? 1 : 0.66));
      if (i % 4 !== 3) { const d = tan.clone().multiplyScalar(0.7).add(new T.Vector3(rr(-1, 1), rr(-0.9, 0.6), rr(-0.1, 0.6))).normalize(); frond(p.clone().addScaledVector(q, 0.6), d, rr(5, 8.5) * mix(1, 0.75, t)); }
      if (i % 9 === 0) put(s, tube([p, p.clone().addScaledVector(q, 0.5).add(new T.Vector3(0, -0.4, 0)), p.clone().add(q)], 0.16, 12, 5), bark);
    }
  };
  branch([[112, -14, 8], [92, 4, 14], [74, 20, 17], [62, 42, 15], [58, 64, 11], [61, 82, 8]], 120, (t) => 0.98 - 0.55 * smooth(0.55, 1, t), 9);
  branch([[116, 2, 10], [98, 22, 17], [86, 46, 18], [82, 74, 14], [87, 100, 10], [84, 118, 7]], 150, (t) => 1 - 0.6 * smooth(0.6, 1, t), 9.5);
  branch([[110, 30, 12], [101, 60, 16], [97, 92, 13], [99, 124, 9], [95, 142, 7]], 84, (t) => 0.95 - 0.6 * smooth(0.5, 1, t), 7.5);
  branch([[100, -12, 6], [76, -2, 12], [54, 4, 13], [38, 13, 10], [29, 25, 7]], 74, (t) => 0.95 - 0.6 * smooth(0.5, 1, t), 7.5, 0.5);
  // more of the plant outside the picture: only its shadow reaches the wall
  for (let i = 0; i < 120; i++) { const p = P(rr(112, 168), rr(-60, 130), rr(50, 92)); frond(p, new T.Vector3(rr(-1, 0.4), rr(-1, 0.1), rr(-0.3, 0.3)).normalize(), rr(8, 12)); if (i % 3 === 0) flower(p.clone().add(new T.Vector3(3, -2, 0)), new T.Vector3(rr(-0.5, 0.5), rr(-0.5, 0.5), 1).normalize(), 7, 1); }
  // two bracts already on their way down
  const one = blade(0.46, 0.82, 0.6, 0.6, 0.2, 31); for (const [x, y, z, r, k] of [[95.5, 166, 4, 2.6, 4.6], [93, 193, 2.5, 4.2, 5]]) put(s, one, petal, P(x, y, z), [0.7, 0.4, r], k);
  sprays.forEach((g, i) => many(s, g, petal, F[i].length, (k) => F[i][k])); leaves.forEach((g, i) => many(s, g, leaf, L[i].length, (k) => L[i][k])); many(s, star, cream, S.length, (k) => S[k]);
}, { key: { at: [150, 165, 128], size: 13, col: "#ffeccd", i: 3.7 }, sky: { col: "#dfe6ff", i: 0.95 }, room: [0.62, 0.62, 0.66], env: 0.62, expo: 0.92, view: [0, 0, 100, 246], span: 160 });
