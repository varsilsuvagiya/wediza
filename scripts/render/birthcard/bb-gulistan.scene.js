// Scene of bb-gulistan.mjs, looked at from the sky (z is up): hedges are dark cores covered with thousands of leaves, every rose is built from petals.
import { clamp, fbm, grid, many, mat, mix, noise, P, put, reseed, R, rr, shoot, smooth, T, tex } from "kit";

const { PI, sin, cos, sqrt, abs, hypot } = Math;
const light = { key: { at: [-130, 120, 150], size: 34, col: "#ffe9c6", i: 2.5 }, sky: { col: "#cfe2f2", i: 0.9 }, room: [0.42, 0.46, 0.44], span: 120, expo: 0.88 };
const Z = new T.Vector3(0, 0, 1), POOL = [50, 92];

const leafGeo = grid(2, 4, (u, v) => [(u - 0.5) * 0.62 * sin(PI * (0.08 + 0.86 * v)), v - 0.5, 0.16 * abs(u - 0.5) * 2 - 0.25 * (v - 0.5) ** 2]);
/** Leaves on a surface; spots: [{ p, n }] with n the way the surface faces. */
const leaves = (s, spots, size, tint) => { const m = mat("#fff", { roughness: 0.55, envMapIntensity: 0.6 }), k = new T.Color(); return many(s, leafGeo, m, spots.length, (i) => { const { p, n } = spots[i], q = new T.Quaternion().setFromUnitVectors(Z, n.clone().add(new T.Vector3(rr(-0.7, 0.7), rr(-0.7, 0.7), rr(-0.2, 0.5))).normalize()).multiply(new T.Quaternion().setFromAxisAngle(Z, rr(0, 6.3))); return { p, q, s: size * rr(0.7, 1.25), c: k.set(tint[Math.floor(R() * tint.length)]).clone() }; }); };
const GREENS = ["#255a3b", "#2f6a44", "#1f4d37", "#3c7a4b", "#1a4032", "#4b8a50"];
/** Spots on a clipped bar x0..x1, y0..y1 (card units), h high. */
const bar = (s, x0, y0, x1, y1, h, spots, dens = 11) => {
  put(s, new T.BoxGeometry(x1 - x0 - 0.5, y1 - y0 - 0.5, h), mat("#16362a", { roughness: 1 }), P((x0 + x1) / 2, (y0 + y1) / 2, h / 2 - 0.3));
  const n = (x1 - x0) * (y1 - y0) * dens; for (let i = 0; i < n; i++) spots.push({ p: P(rr(x0, x1), rr(y0, y1), h + rr(-0.4, 0.25)), n: new T.Vector3(0, 0, 1) });
  const per = 2 * (x1 - x0 + y1 - y0); for (let i = 0; i < per * h * 3; i++) { const e = Math.floor(R() * 4), t = R(), z = rr(0, h); spots.push(e < 2 ? { p: P(mix(x0, x1, t), e ? y1 : y0, z), n: new T.Vector3(0, e ? -1 : 1, 0.3) } : { p: P(e === 2 ? x0 : x1, mix(y0, y1, t), z), n: new T.Vector3(e === 2 ? -1 : 1, 0, 0.3) }); }
};
const frame = (s, x0, y0, x1, y1, w, h, spots) => { bar(s, x0, y0, x1, y0 + w, h, spots); bar(s, x0, y1 - w, x1, y1, h, spots); bar(s, x0, y0 + w, x0 + w, y1 - w, h, spots); bar(s, x1 - w, y0 + w, x1, y1 - w, h, spots); };
const ball = (s, x, y, z, r, spots) => { put(s, new T.SphereGeometry(r * 0.94, 40, 28), mat("#16362a", { roughness: 1 }), P(x, y, z)); const n = r * r * 62; for (let i = 0; i < n; i++) { const c = rr(-0.1, 1), a = rr(0, 6.3), q = sqrt(1 - c * c), d = new T.Vector3(cos(a) * q, sin(a) * q, c); spots.push({ p: P(x, y, z).addScaledVector(d, r), n: d }); } };

const petal = grid(6, 6, (u, v) => { const x = (u - 0.5) * 2, w = 0.62 * sin(PI * (0.12 + 0.62 * v)) ** 0.7; return [x * w, v, 0.34 * v * v + 0.3 * x * x * w - 0.14 * smooth(0.75, 1, v)]; });
/** Roses seen into the heart: list of [x, y, z, radius, colour]. */
const roses = (s, list) => {
  const all = [], k = new T.Color();
  for (const [x, y, z, r, c] of list) { const turn = R() * 6.3, tip = new T.Quaternion().setFromEuler(new T.Euler(rr(-0.35, 0.35), rr(-0.35, 0.35), 0)); let j = 0;
    for (const [n, len, lift, dark] of [[6, 1, 0.12, 0], [5, 0.84, 0.42, 0.06], [5, 0.66, 0.78, 0.14], [4, 0.48, 1.1, 0.26], [3, 0.32, 1.35, 0.42]]) for (let i = 0; i < n; i++, j++) { const a = turn + j * 2.39996 + (i / n) * 0.3, q = tip.clone().multiply(new T.Quaternion().setFromEuler(new T.Euler(lift + rr(-0.08, 0.08), 0, a, "ZXY"))); all.push({ p: P(x, y, z).add(new T.Vector3(0, 0, r * 0.1 * dark * 6)), q, s: r * len, c: k.set(c).lerp(new T.Color("#6d1233"), dark + rr(0, 0.07)).clone() }); } }
  many(s, petal, mat("#fff", { roughness: 0.6, envMapIntensity: 0.55 }), all.length, (i) => all[i]);
};
const PINKS = ["#f4b6c2", "#e88fa2", "#d9587c"];
const lawnMap = () => tex(1024, 1024, (g, w, h) => { const im = g.createImageData(w, h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const o = (y * w + x) * 4, band = Math.floor(x / 128) % 2 ? 1.05 : 0.95, n = 0.78 + 0.34 * noise(x * 0.35, y * 0.13) + 0.14 * noise(x * 0.02, y * 0.02), q = band * n * (0.94 + 0.12 * Math.random()); im.data.set([26 * q, 62 * q, 47 * q, 255], o); } g.putImageData(im, 0, 0); });
const lawn = (s, x0, y0, x1, y1, map, z = 0.05) => { const m = map.clone(); m.needsUpdate = true; m.wrapS = m.wrapT = T.RepeatWrapping; m.repeat.set((x1 - x0) / 84, (y1 - y0) / 84); put(s, new T.PlaneGeometry(x1 - x0, y1 - y0), mat("#fff", { map: m, roughness: 1, envMapIntensity: 0.3 }), P((x0 + x1) / 2, (y0 + y1) / 2, z)); };

export const garden = (W, N) => shoot(W, N, (s) => {
  reseed(77); const spots = [], flowers = [], low = [], map = lawnMap();
  // sandstone: laid slabs, each its own shade
  const stone = tex(1620, 3240, (g, w, h) => { const q = w / 100; g.fillStyle = "#8d7448"; g.fillRect(0, 0, w, h); for (let j = 0, y = 0; y < 200; j++, y += 2.5) for (let x = -(j % 2) * 2.1; x < 100; x += 4.2) { const l = 55 + 8 * R(); g.fillStyle = `hsl(${33 + 6 * R()},${27 + 9 * R()}%,${l}%)`; g.fillRect((x + 0.07) * q, (y + 0.07) * q, 4.06 * q, 2.36 * q); } g.globalAlpha = 0.16; for (let i = 0; i < 26000; i++) { g.fillStyle = R() < 0.5 ? "#6b532c" : "#fff2d2"; g.fillRect(R() * w, R() * h, 1 + 2 * R(), 1 + 2 * R()); } });
  put(s, new T.PlaneGeometry(100, 200), mat("#fff", { map: stone, roughness: 0.95, envMapIntensity: 0.4 }), P(50, 100, 0));
  // the two great lawns behind hedges, with a rose border along the edge of the card
  for (const [y0, y1] of [[5.6, 67], [138, 194.4]]) {
    lawn(s, 6, y0, 94, y1, map); frame(s, 5.6, y0, 94.4, y1, 2.7, 3.2, spots); for (const x of [7, 93]) for (const y of [y0 + 1.3, y1 - 1.3]) ball(s, x, y, 4, 2.7, spots);
    const soil = (x, y, a, b) => { put(s, new T.PlaneGeometry(a, b), mat("#33301f", { roughness: 1 }), P(x, y, 0.1)); for (let i = 0; i < a * b * 5; i++) low.push({ p: P(x + rr(-a / 2, a / 2), y + rr(-b / 2, b / 2), rr(0.5, 1.7)), n: new T.Vector3(0, 0, 1) }); };
    soil(3, (y0 + y1) / 2, 6.2, y1 - y0 + 8); soil(97, (y0 + y1) / 2, 6.2, y1 - y0 + 8); const top = y0 < 50; soil(50, top ? 3 : 197, 100, 6.2);
    for (let y = top ? 2 : y0 - 1; y <= (top ? y1 + 1 : 198); y += 3.35) for (const x of [2.2, 97.8]) flowers.push([x + rr(-0.5, 0.5), y + rr(-0.5, 0.5), 2 + rr(0, 0.6), rr(1.45, 1.95)]);
    for (let x = 5.6; x < 96; x += 3.35) flowers.push([x + rr(-0.4, 0.4), (top ? 2.2 : 197.8) + rr(-0.5, 0.5), 2 + rr(0, 0.6), rr(1.45, 1.95)]);
  }
  // pool: stone rim, deep water, a rose ring around it
  const [cx, cy] = POOL, rim = new T.Mesh(new T.TorusGeometry(19.4, 1.25, 20, 200), mat("#d8bd88", { roughness: 0.7 })); rim.position.copy(P(cx, cy, 0.9)); rim.scale.z = 0.9; rim.castShadow = rim.receiveShadow = true; s.add(rim);
  const water = grid(160, 60, (u, v) => { const a = u * 2 * PI, r = v * 18.4, w = 0.11 * sin(r * 2.3 - 1) * smooth(2, 9, r) + 0.16 * fbm(cos(a) * r * 0.35 + 5, sin(a) * r * 0.35 + 5); return [cos(a) * r, sin(a) * r, w]; });
  put(s, water, new T.MeshPhysicalMaterial({ color: "#1c5a5b", roughness: 0.08, metalness: 0.15, envMapIntensity: 1.3, clearcoat: 1, side: T.DoubleSide }), P(cx, cy, 0.3));
  put(s, new T.RingGeometry(20.3, 24.6, 120), mat("#33301f", { roughness: 1 }), P(cx, cy, 0.12));
  for (let i = 0; i < 2300; i++) { const a = rr(0, 6.3), r = rr(20.8, 24.4); low.push({ p: P(cx + cos(a) * r, cy + sin(a) * r, rr(0.5, 1.6)), n: new T.Vector3(0, 0, 1) }); }
  for (let i = 0; i < 44; i++) { const a = (i / 44) * 2 * PI, r = i % 2 ? 21.7 : 23.5; flowers.push([cx + cos(a) * r, cy + sin(a) * r, 2.1 + rr(0, 0.5), rr(1.4, 1.75)]); }
  // three round rose clumps where a fact may put its own bed
  for (const [x, y] of [[13.4, 92], [86.6, 92], [50, 126.3]]) { put(s, new T.CircleGeometry(8.3, 60), mat("#33301f", { roughness: 1 }), P(x, y, 0.14)); for (let i = 0; i < 60; i++) { const a = (i / 60) * 2 * PI; for (let k = 0; k < 10; k++) spots.push({ p: P(x + cos(a + rr(0, 0.1)) * rr(7.6, 8.8), y + sin(a + rr(0, 0.1)) * rr(7.6, 8.8), rr(0.6, 1.9)), n: new T.Vector3(cos(a) * 0.3, -sin(a) * 0.3, 1) }); } for (let i = 0; i < 700; i++) { const a = rr(0, 6.3), r = 7.6 * sqrt(R()); low.push({ p: P(x + cos(a) * r, y + sin(a) * r, rr(0.6, 1.8)), n: new T.Vector3(0, 0, 1) }); } for (let i = 0; i < 20; i++) { const a = i * 2.39996, r = 1.55 * sqrt(i + 0.2); flowers.push([x + cos(a) * r, y + sin(a) * r, 2.1 + 0.6 * (1 - r / 8), rr(1.35, 1.7)]); } }
  // clipped balls along the cross path
  for (const x of [31, 69]) for (const y of [71.2, 133.6]) ball(s, x, y, 2.6, 2.6, spots); for (const x of [5, 95]) for (const y of [74.5, 109.5, 121, 132.5]) ball(s, x, y, 2.4, y === 121 ? 3.2 : 2.3, spots); for (const x of [22.5, 77.5]) ball(s, x, 122, 3, 4, spots);
  leaves(s, spots, 1.15, GREENS); leaves(s, low, 1.35, ["#35704a", "#27573d", "#4a8753", "#1f4a3a"]);
  roses(s, flowers.map((f, i) => [...f, PINKS[(i * 7 + Math.floor(i / 5)) % 3]])); console.log("roses", flowers.length);
  // lotus and loose petals on the water
  const lotus = (x, y, k) => { for (const [x1, y1, r1, t] of [[x - 5.6 * k, y + 2.4 * k, 4.6 * k, 0.4], [x + 5 * k, y + 3.6 * k, 4 * k, 2.2], [x + 2 * k, y - 5.4 * k, 4.2 * k, 4.4]]) put(s, grid(50, 12, (u, v) => { const a = t + 0.16 + u * (2 * PI - 0.32), r = v * r1; return [cos(a) * r, sin(a) * r, 0.5 + 0.25 * v ** 4 + 0.05 * sin(a * 9) * v]; }, (u, v) => (v < 0.12 ? "#8dbb7a" : (u * 18) % 1 < 0.1 ? "#6fa56c" : "#3f8057")), mat("#fff", { vertexColors: true, roughness: 0.45 }), P(x1, y1, 0.2));
    const all = []; for (const [n, len, lift] of [[9, 1, 0.16], [9, 0.92, 0.42], [8, 0.78, 0.75], [6, 0.58, 1.1]]) for (let i = 0; i < n; i++) all.push({ p: P(x, y, 1), q: new T.Quaternion().setFromEuler(new T.Euler(lift, 0, ((i + lift) / n) * 2 * PI, "ZXY")), s: [5.6 * k * len * 0.5, 5.6 * k * len, 5.6 * k * len], c: new T.Color("#ffffff").lerp(new T.Color("#f7c3cf"), lift * 0.5) });
    const pad = petal.clone(), uv = pad.attributes.uv, co = []; for (let i = 0; i < uv.count; i++) { const c = new T.Color("#fff3ee").lerp(new T.Color("#d9587c"), 0.05 + 0.85 * smooth(0.35, 1, uv.getY(i)) + 0.25 * abs(uv.getX(i) - 0.5)); co.push(c.r, c.g, c.b); } pad.setAttribute("color", new T.Float32BufferAttribute(co, 3));
    many(s, pad, mat("#fff", { roughness: 0.5, vertexColors: true }), all.length, (i) => all[i]); many(s, new T.SphereGeometry(0.22 * k, 8, 6), mat("#e9b94c"), 40, (i) => { const a = i * 2.4, r = 0.2 * k * sqrt(i); return { p: P(x + cos(a) * r, y + sin(a) * r, 2 + 1.1 * k) }; }); };
  lotus(50, 91.5, 1.25);
  many(s, petal, mat("#fff", { roughness: 0.55 }), 34, (i) => { const a = i * 2.39996 + 1, r = 9.5 + 8 * R(); return { p: P(cx + cos(a) * r, cy + sin(a) * r, 0.75), rot: [rr(-0.2, 0.2), rr(-0.2, 0.2), rr(0, 6)], s: rr(1, 1.7), c: PINKS[i % 3] }; });
}, light);

export const bed = (W, N) => shoot(W, N, (s) => {
  reseed(9); const spots = []; lawn(s, 1.5, 1.5, 23.5, 18.5, lawnMap(), 0.2); put(s, new T.BoxGeometry(23, 18, 0.3), mat("#33301f"), P(12.5, 10, 0)); frame(s, 1, 1, 24, 19, 2, 2.2, spots);
  for (const x of [2, 23]) for (const y of [2, 18]) { ball(s, x, y, 2, 1.1, spots); } leaves(s, spots, 1.1, GREENS);
  roses(s, [2, 23].flatMap((x) => [2, 18].map((y, i) => [x, y, 3.6, 1.55, PINKS[i + 1]])));
}, { ...light, view: [-0.5, -0.5, 26, 21], alpha: true });
