// Scene of bb-rui.mjs. Wool and cotton are real strands: short curved ribbons laid at random over soft lumps.
import { clamp, fbm, grid, many, mat, mix, noise, P, put, R, reseed, rr, shoot, T, tex, tube } from "kit";
const { PI, sin, cos, sqrt, abs } = Math;

/** An uneven ellipsoid. c: middle, r: half axes, a: turn in the picture plane. */
const lump = (c, r, a = 0, amp = 0.06, f = 0.35) => ({ c, r, a, amp, f });
const Q = new T.Vector3();
function surf(l, u, v, grow = 0) { // unit direction (u, v) -> point
  const z = 2 * v - 1, s = sqrt(1 - z * z), a = u * 2 * PI, d = [s * cos(a), s * sin(a), z], n = 1 + l.amp * (fbm(d[0] * 3 * l.f * 4 + l.c.x, d[1] * 3 * l.f * 4 + d[2] * 5 + l.c.y) - 0.5) * 2;
  const x = d[0] * (l.r[0] * n + grow), y = d[1] * (l.r[1] * n + grow), w = d[2] * (l.r[2] * n + grow); return Q.set(x * cos(l.a) - y * sin(l.a) + l.c.x, x * sin(l.a) + y * cos(l.a) + l.c.y, w + l.c.z);
}
const inside = (l, p, k) => { const x = p.x - l.c.x, y = p.y - l.c.y, z = p.z - l.c.z, c = cos(l.a), s = sin(l.a); return ((x * c + y * s) / l.r[0]) ** 2 + ((y * c - x * s) / l.r[1]) ** 2 + (z / l.r[2]) ** 2 < k; };
/** Lumps with strands. colour(p): base colour; len, thick in cqw; lift: how far ends stand off. */
function wool(s, lumps, { per, len, thick, lift, colour, spread = 0.12, rough = 1, core = 0.97, soft = 0 }) {
  const m = mat("#ffffff", { vertexColors: true, roughness: rough, envMapIntensity: 0.5, emissive: "#eef3fb", emissiveIntensity: soft }), all = [], k = new T.Color(), z = new T.Vector3(0, 0, 1);
  for (const l of lumps) { const L = { ...l, r: l.r.map((q) => q * core) }; put(s, grid(90, 60, (u, v) => surf(L, u, v).toArray(), (u, v) => colour(surf(L, u, v), l)), m);
    const n = Math.round(per * (l.r[0] * l.r[1] + l.r[0] * l.r[2] + l.r[1] * l.r[2]) * 2.4);
    for (let i = 0; i < n; i++) { const u = R(), v = mix(0.3, 1, R()), p = surf(l, u, v).clone(); if (lumps.some((o) => o !== l && inside(o, p, 0.9))) continue;
      const nn = surf(l, u, v, 1).clone().sub(p); if (nn.z < -0.3) continue; nn.normalize(); const q = new T.Quaternion().setFromUnitVectors(z, nn).multiply(new T.Quaternion().setFromAxisAngle(z, R() * 2 * PI)).multiply(new T.Quaternion().setFromEuler(new T.Euler(0, rr(-1, 1) * lift, 0)));
      k.set(colour(p, l)); const t = 1 + rr(-spread, spread); all.push({ p: p.addScaledVector(nn, rr(-0.03, 0.1) * len * 0.3), q, s: [len * rr(0.5, 1.3), len * rr(-1, 1), thick * 1], c: new T.Color(k.r * t, k.g * t, k.b * t) }); } }
  const g = grid(7, 1, (u, v) => { const x = u - 0.5; return [x, (0.25 - x * x) * 0.9 + (v - 0.5) * 0.045 * (1 - abs(x) * 1.2), (0.25 - x * x) * 1.2]; });
  const o = many(s, g, mat("#ffffff", { roughness: rough, envMapIntensity: 0.45, emissive: "#f4f7fc", emissiveIntensity: soft * 1.7 }), all.length, (i) => all[i]); if (soft) o.castShadow = false; return all.length;
}

const scene = (W, N) => shoot(W, N, (s) => {
  // table: pale painted wood
  const top = tex(1080, 2160, (g, w, h) => { const im = g.createImageData(w, h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const b = Math.floor((x + 180) / 360), q = 0.965 + 0.05 * (fbm(x * 0.05 + b * 40, y * 0.0022 + b * 9) - 0.5) + 0.035 * (noise(x * 0.32, y * 0.006 + b) - 0.5) + 0.012 * (R() - 0.5), e = abs(((x + 180) % 360) - 1.5) < 1.6 ? 0.9 : abs(((x + 180) % 360) - 5) < 2 ? 1.02 : 1, o = (y * w + x) * 4; im.data[o] = 226 * q * e; im.data[o + 1] = 238 * q * e; im.data[o + 2] = 250 * q * e; im.data[o + 3] = 255; } g.putImageData(im, 0, 0); });
  put(s, new T.PlaneGeometry(100, 200), mat("#ffffff", { map: top, roughness: 0.9, envMapIntensity: 0.25 }), new T.Vector3(0, 0, 0));
  // cotton: a back cloud, the bed, a wide front cloud for the party, a small one apart
  reseed(11); const C = (x, y, z, a, b, c, t = 0) => lump(P(x, y, z), [a, b, c], t, 0.09, 0.3);
  const clouds = [C(-1, 105, 1, 8, 5.4, 5), C(6.5, 102, 1, 7, 6, 6), C(13.5, 106, 1, 6.6, 4.6, 5), C(7, 107.5, 1, 9, 4, 5)];
  for (const [n, y0, y1, r0, r1, z] of [[11, 133, 139, 8, 12, 1], [9, 146, 153, 10, 15, 2], [7, 160, 164, 12, 15, 4], [4, 177, 181, 25, 29, 4], [4, 197, 202, 26, 30, 4]]) for (let i = 0; i < n; i++) { const r = rr(r0, r1); clouds.push(C((i + 0.5) / n * 108 - 4 + rr(-2, 2), rr(y0, y1), z + rr(-1, 1), r, r * rr(0.72, 0.9), 8.5 + rr(0, 2), rr(-0.3, 0.3))); }
  const white = (p) => { const q = 0.5 + 0.08 * clamp(p.z / 13); return new T.Color(q * 0.98, q * 0.99, q); };
  const a = wool(s, clouds, { per: 4, len: 2.6, thick: 0.6, lift: 0.3, colour: white, spread: 0.02, soft: 0.42 });
  // loose wisps at the edges
  // the bear, on its side, cheek on its paw
  reseed(4); const B = (x, y, z, r, t = 0, amp = 0.05) => lump(P(x, y, z), r, t, amp, 0.3);
  const head = B(35, 128.5, 20, [14.6, 13.2, 11], 0.16, 0.03), body = B(61, 139, 15, [20, 14.6, 11.5], -0.24), muz = B(31.6, 134, 29, [6.8, 5.5, 4.6], 0.1, 0.03), ears = [B(23.6, 117.8, 18, [5.4, 5.3, 3.4], 0.4, 0.04), B(46.4, 116.4, 17, [5.4, 5.3, 3.4], -0.3, 0.04)];
  const limbs = [B(50, 142.5, 24, [10.6, 4.9, 4.8], 0.2), B(41.4, 145, 25.4, [5, 4.6, 4.6], 0), B(75, 145, 19, [10, 8.8, 8.5], -0.3), B(67, 152.6, 20, [7.8, 4.8, 5], 0.1), B(61, 153.6, 21, [4.6, 5.2, 5.2], 0.1), B(78, 155.4, 13, [8, 4.6, 5], 0.05), B(79.6, 132.6, 14, [3.4, 3.4, 3.4], 0)];
  const inner = ears.map((e, i) => lump(e.c.clone().add(new T.Vector3(i ? -0.3 : 0.5, -0.8, 1.7)), [3.3, 3.2, 2.5], e.a, 0.03));
  const brown = (p, l) => { const q = l === body || l === head ? 1 : 1.03, n = 0.93 + 0.2 * (noise(p.x * 0.6, p.y * 0.6) - 0.5); return new T.Color("#c07f49").multiplyScalar(q * n); };
  const b = wool(s, [head, body, ...ears, ...limbs], { per: 52, len: 1.35, thick: 1, lift: 0.34, colour: brown, spread: 0.2, core: 0.985 });
  const c = wool(s, [muz, ...inner], { per: 70, len: 1.1, thick: 1, lift: 0.3, colour: () => new T.Color("#e3bd92"), spread: 0.1, core: 0.985 });
  // stitched face: thread that follows the wool
  const thread = mat("#33231b", { roughness: 0.75 }), on = (l, x, y, up = 0.25) => { const dx = x - 50 - l.c.x, dy = 100 - y - l.c.y, k = cos(l.a), q = sin(l.a), u = (dx * k + dy * q) / l.r[0], v = (dy * k - dx * q) / l.r[1]; return new T.Vector3(x - 50, 100 - y, l.c.z + l.r[2] * sqrt(Math.max(0.02, 1 - u * u - v * v)) + up); };
  const sew = (l, pts, r = 0.34) => put(s, tube(pts.map(([x, y]) => on(l, x, y)), r, 60, 8), thread);
  for (const [x, y, t] of [[26.2, 126.6, 0.26], [40, 124.2, 0.0]]) { sew(head, [-3.2, -1.8, 0, 1.8, 3.2].map((d) => [x + d * cos(t) , y + (1 - (d / 3.2) ** 2) * 1.7 - d * sin(t)]), 0.38); for (const d of [-2.3, 0, 2.3]) sew(head, [[x + d * 0.9, y + (1 - (d / 3.2) ** 2) * 1.7 - d * sin(t)], [x + d * 1.15, y + (1 - (d / 3.2) ** 2) * 1.7 - d * sin(t) + 0.8], [x + d * 1.3, y + (1 - (d / 3.2) ** 2) * 1.7 - d * sin(t) + 1.5]], 0.2); }
  for (let i = -6; i <= 6; i++) { const h = 1.15 * (1 - abs(i) / 9.5); sew(muz, [[30.6 + i * 0.34, 131.2 - h * 0.75], [30.6 + i * 0.3, 131.4], [30.6 + i * 0.2, 131.2 + h * 1.5]], 0.27); }
  sew(muz, [[30.7, 133], [30.8, 134], [30.9, 135.2]], 0.24); sew(muz, [[27.7, 135.1], [28.8, 136.2], [30, 136.1], [30.9, 135.2], [32, 136], [33.3, 135.8], [34.2, 134.5]], 0.24);
  for (const [x, y] of [[59.4, 151.6], [60.8, 151], [62.2, 151.4]]) sew(limbs[4], [[x, y], [x - 0.1, y + 1], [x - 0.2, y + 2]], 0.24);
  for (const [x, y] of [[38.6, 144], [38.4, 145.5], [38.8, 147]]) sew(limbs[1], [[x - 0.4, y], [x + 0.6, y], [x + 1.5, y]], 0.24);
  console.log("strands", a, b, c);
}, { key: { at: [-130, 120, 170], size: 34, col: "#fff2e0", i: 2.05 }, sky: { col: "#e6eefb", i: 1.15 }, room: [0.5, 0.52, 0.55], env: 0.55, expo: 1.06 });

const star = (W, N) => shoot(W, N, (s) => {
  const wood = tex(1024, 1024, (g, w, h) => { const im = g.createImageData(w, h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const r = 0.5 + 0.5 * sin((y * 0.045 + 7 * fbm(x * 0.003, y * 0.008)) * 1.6), q = 0.9 + 0.11 * r + 0.1 * (noise(x * 0.02, y * 0.5) - 0.5), o = (y * w + x) * 4; im.data[o] = 240 * q; im.data[o + 1] = 212 * q; im.data[o + 2] = 170 * q; im.data[o + 3] = 255; } g.putImageData(im, 0, 0); });
  const sh = new T.Shape(), n = 5, O = 43, I = 27.5, pt = (i) => { const a = PI / 2 + (i / n) * PI, r = i % 2 ? I : O; return new T.Vector2(cos(a) * r, sin(a) * r - 3); };
  for (let i = 0; i < 2 * n; i++) { const a = pt(i), b = pt((i + 1) % 10), c = pt((i + 9) % 10), k = i % 2 ? 0.16 : 0.34, p = a.clone().lerp(c, k), q = a.clone().lerp(b, k); if (i) sh.lineTo(p.x, p.y); else sh.moveTo(p.x, p.y); sh.quadraticCurveTo(a.x, a.y, q.x, q.y); } sh.closePath();
  const hole = new T.Path(); hole.absarc(0, 29, 2.6, 0, 2 * PI); sh.holes.push(hole);
  const geo = new T.ExtrudeGeometry(sh, { depth: 4, bevelEnabled: true, bevelSize: 1.1, bevelThickness: 1.1, bevelSegments: 5, curveSegments: 24 }); wood.wrapS = wood.wrapT = T.RepeatWrapping; wood.repeat.set(0.011, 0.011); wood.offset.set(0.5, 0.5);
  put(s, geo, mat("#ffffff", { map: wood, roughness: 0.62, envMapIntensity: 0.5 }), new T.Vector3(0, 0, 2));
  const twine = mat("#8fa6b4", { roughness: 0.95 }); for (const d of [-1, 1]) put(s, tube([new T.Vector3(0, 27, 1), new T.Vector3(d * 1.4, 31, 9), new T.Vector3(d * 2.6, 38, 7), new T.Vector3(d * 2, 47, 4), new T.Vector3(d * 0.6 - 1, 60, 4)], (t) => 0.95 + 0.14 * sin(t * 150), 300, 10), twine);
  put(s, new T.PlaneGeometry(200, 200), new T.ShadowMaterial({ opacity: 0.55, color: "#41525e" }), new T.Vector3(0, 0, 0));
}, { ratio: 1, alpha: 0.24, key: { at: [-130, 120, 170], size: 34, col: "#fff2e0", i: 2.05 }, sky: { col: "#e6eefb", i: 1.15 }, room: [0.5, 0.52, 0.55], env: 0.55 });
export const draw = (W, N, part) => (part === "star" ? star(W, N) : scene(W, N));
