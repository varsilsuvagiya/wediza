// Scene of bb-meghdhanush.mjs. Fronts of the arches lie in the picture plane, so that the lettering of card.tsx (same radii) stays on the wood.
import { fbm, mat, noise, put, R, reseed, shoot, T, tex } from "kit";
const { PI, sin, cos } = Math;

/** Paint worn thin over straight-grained wood, 100 x 100 units. */
const painted = (hex, seed) => { const c = new T.Color(hex).convertLinearToSRGB(), make = (bump) => tex(1400, 1400, (g, w, h) => { reseed(seed); const im = g.createImageData(w, h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const u = x / w * 100, v = y / h * 100, m = v + 5 * fbm(u * 0.018 + seed, v * 0.05) + 1.2 * noise(u * 0.06, v * 0.4 + seed), ring = 0.5 + 0.5 * sin(m * 3.6 + 5 * noise(v * 0.16, seed) + 2 * noise(u * 0.02, v * 0.3)), pore = noise(u * 0.5 + seed, v * 9), vein = Math.pow(ring, 5), o = (y * w + x) * 4;
  if (bump) { const q = 200 - 42 * vein - (pore > 0.74 ? 60 * (pore - 0.74) * 4 : 0); im.data[o] = im.data[o + 1] = im.data[o + 2] = q; } else { const q = 1.02 - 0.085 * vein * (0.4 + 1.2 * noise(v * 0.3, seed + 4)) - (pore > 0.74 ? 0.12 * (pore - 0.74) * 4 : 0) + 0.05 * (fbm(u * 0.08, v * 0.5) - 0.5) + 0.015 * (R() - 0.5), t = 0.13 * vein; const wood = [214, 178, 130]; [c.r, c.g, c.b].forEach((k, i) => { im.data[o + i] = Math.min(255, (k * 255 * (1 - t) + wood[i] * t) * q); }); }
  im.data[o + 3] = 255; } g.putImageData(im, 0, 0); }, { srgb: !bump }); const map = make(false), bumpMap = make(true); for (const q of [map, bumpMap]) { q.wrapS = q.wrapT = T.RepeatWrapping; q.repeat.set(0.01, 0.01); q.offset.set(0.5, 0.5); } return mat("#ffffff", { map, bumpMap, bumpScale: 0.9, roughness: 0.52, envMapIntensity: 0.6 }); };
const CY = -42, LEG = 8, FLOOR = CY - LEG; // card y = 142, table at y = 150
const arch = (s, ro, ri, m, depth, z) => { const sh = new T.Shape(), b = 0.75, o = ro - b, i = ri + b; sh.moveTo(-o, -LEG + b); sh.lineTo(-o, 0); sh.absarc(0, 0, o, PI, 0, true); sh.lineTo(o, -LEG + b); sh.lineTo(i, -LEG + b); sh.lineTo(i, 0); sh.absarc(0, 0, i, 0, PI, false); sh.lineTo(-i, -LEG + b); sh.closePath();
  put(s, new T.ExtrudeGeometry(sh, { depth: depth - 2 * b, bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelSegments: 5, curveSegments: 90 }), m, new T.Vector3(0, CY, z - depth + b)); };

const arches = (W, N) => shoot(W, N, (s) => {
  // seamless table and wall
  const sheet = new T.PlaneGeometry(1, 1, 1, 60), pos = [], idx = []; sheet.dispose(); const g = new T.BufferGeometry(); for (let i = 0; i <= 60; i++) { const t = i / 60; let y, z; if (t < 0.5) { z = 260 - t * 2 * 320; y = FLOOR; } else { const a = (t - 0.5) * 2 * PI / 2; z = -60 - 60 * sin(a); y = FLOOR + 60 * (1 - cos(a)); } if (i === 60) y = 400; pos.push(-300, y, z, 300, y, z); if (i) { const q = i * 2; idx.push(q - 2, q - 1, q, q - 1, q + 1, q); } } g.setAttribute("position", new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  put(s, g, mat("#f3ebde", { roughness: 0.95, envMapIntensity: 0.35 }));
  [[46, 40.1, "#3f6b89"], [39.8, 33.9, "#9a4c1a"], [33.6, 27.7, "#93b8a4"], [27.4, 21.5, "#e6bf72"], [21.2, 15.3, "#33414b"]].forEach(([a, b, c], i) => arch(s, a, b, painted(c, 5 + i * 13), 15, i * 1.6));
}, { eye: [50, 92, 420], key: { at: [-130, 170, 190], size: 34, col: "#fff3e2", i: 2.05 }, sky: { col: "#eef1fa", i: 1.05 }, room: [0.5, 0.48, 0.46], env: 0.55, expo: 1.0 });

const sun = (W, N) => shoot(W, N, (s) => { // 100 wide = 31 cqw of the card
  const F = -34, r0 = 27, r1 = 46, sh = new T.Shape(), n = 9; sh.moveTo(-33, 0); for (let i = 0; i < n; i++) { const a = PI - (i / n) * PI, b = PI - ((i + 1) / n) * PI, m = (a + b) / 2, w = PI / n; const pt = (r, t) => [cos(t) * r, sin(t) * r]; if (i) sh.lineTo(...pt(33, a));  sh.lineTo(...pt(r1 * 0.96, m + w * 0.11)); sh.quadraticCurveTo(...pt(r1 * 1.02, m), ...pt(r1 * 0.96, m - w * 0.11)); } sh.lineTo(33, 0); sh.closePath();
  put(s, new T.ExtrudeGeometry(sh, { depth: 9, bevelEnabled: true, bevelSize: 1.1, bevelThickness: 1.1, bevelSegments: 4 }), painted("#d98a3c", 31), new T.Vector3(0, F + 1, -6));
  const d = new T.Shape(); d.absarc(0, 0, r0, 0, PI, false); d.closePath(); put(s, new T.ExtrudeGeometry(d, { depth: 10, bevelEnabled: true, bevelSize: 1.6, bevelThickness: 1.6, bevelSegments: 6, curveSegments: 80 }), painted("#eec277", 47), new T.Vector3(0, F + 1.6, 1));
  const sh2 = new T.ShadowMaterial({ opacity: 0.5, color: "#5a4022" }); put(s, new T.PlaneGeometry(300, 200), sh2, new T.Vector3(0, F, 0), [-PI / 2, 0, 0]);
}, { ratio: 0.8, alpha: 0.2, eye: [50, 48 + 60 - 40, 900], key: { at: [-130, 170, 190], size: 34, col: "#fff0d8", i: 2.15 }, sky: { col: "#eef1f7", i: 1 }, room: [0.5, 0.47, 0.43], env: 0.55 });
export const draw = (W, N, part) => (part === "sun" ? sun(W, N) : arches(W, N));
