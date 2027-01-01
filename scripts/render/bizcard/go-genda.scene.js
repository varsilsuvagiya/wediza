// Scene of go-genda.mjs: a carved door behind a thick garland, and the things for the ceremony on the step.
import { brass, fbm, grid, many, marigolds, mat, noise, put, R, reseed, rr, shoot, T, tex, tube, turned } from "kit";

const { PI, sin, cos, sqrt } = Math, FLOOR = -66;
/** Door as a height picture (grey) and the same carving as shade in the wood colour. 100 x 168 units. */
function carve(g, W, colour) {
  const k = W / 100, v = (x) => `rgb(${x},${x},${x})`; g.save(); g.scale(k, k); reseed(17);
  if (colour) { g.fillStyle = "#5a2d17"; g.fillRect(0, 0, 100, 170); for (let i = 0; i < 5200; i++) { g.strokeStyle = `rgba(${i % 2 ? "30,11,4" : "148,84,44"},${rr(0.03, 0.13)})`; g.lineWidth = rr(0.05, 0.35); const x = rr(0, 100), y = rr(-30, 170), l = rr(12, 70); g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x + rr(-0.5, 0.5), y + l * 0.3, x + rr(-0.9, 0.9), y + l * 0.7, x + rr(-0.5, 0.5), y + l); g.stroke(); } } else { g.fillStyle = v(120); g.fillRect(0, 0, 100, 170); }
  // in colour the same strokes are laid as shade on the lower right and light on the upper left
  const ink = (f, hi) => { if (!colour) { g.fillStyle = g.strokeStyle = v(hi); f(); return; } g.save(); g.translate(0.28, 0.36); g.fillStyle = g.strokeStyle = "rgba(18,5,1,.62)"; f(); g.restore(); g.save(); g.translate(-0.12, -0.14); g.fillStyle = g.strokeStyle = "rgba(214,138,82,.5)"; f(); g.restore(); g.fillStyle = g.strokeStyle = hi > 120 ? "#74401f" : "#43200f"; f(); };
  const bar = (x, y, w, h, hi) => ink(() => g.fillRect(x, y, w, h), hi);
  const flower = (x, y, r, n = 8) => { ink(() => { for (let i = 0; i < n; i++) { const a = (i / n) * 2 * PI; g.beginPath(); g.ellipse(x + cos(a) * r * 0.6, y + sin(a) * r * 0.6, r * 0.42, r * 0.24, a, 0, 7); g.fill(); } }, 205); ink(() => { g.beginPath(); g.arc(x, y, r * 0.24, 0, 7); g.fill(); }, 245); };
  const vine = (x0, y0, len, up) => { const P = (t) => [t * len, 1.9 * sin((t * len) / 9 * PI)], put = ([a, b]) => (up ? [x0 + b, y0 + a] : [x0 + a, y0 + b]); ink(() => { g.lineWidth = 0.55; g.beginPath(); for (let i = 0; i <= 200; i++) g.lineTo(...put(P(i / 200))); g.stroke(); }, 185); for (let a = 2.2; a < len; a += 4.5) { const q = P(a / len), d = q[1] > 0 ? -1 : 1, [x, y] = put([a, q[1] + d * 1.5]); ink(() => { g.beginPath(); g.ellipse(x, y, 1.75, 0.8, (up ? PI / 2 : 0) + d * 0.7 * (up ? -1 : 1), 0, 7); g.fill(); }, 200); } };
  // outer frame with vine, inner mouldings, two plain fields, a carved rail between them
  bar(0, 0, 100, 2, 150); for (const x of [0, 98]) bar(x, 0, 2, 170, 150); vine(4.6, 3, 166, true); vine(95.4, 3, 166, true); vine(8, 5, 84, false); for (const [x, y] of [[4.9, 5], [95.1, 5]]) flower(x, y, 2.9);
  for (const [a, b, c, d] of [[8.4, 9.6, 83.2, 78], [8.4, 124, 83.2, 41]]) { for (const [o, w, hi] of [[0, 1.1, 215], [2, 0.5, 190]]) { bar(a + o, b + o, c - 2 * o, w, hi); bar(a + o, b + d - o - w, c - 2 * o, w, hi); bar(a + o, b + o, w, d - 2 * o, hi); bar(a + c - o - w, b + o, w, d - 2 * o, hi); } for (let x = a + 4; x < a + c - 3; x += 2) for (const y of [b + 3.6, b + d - 3.6]) ink(() => { g.beginPath(); g.arc(x, y, 0.5, 0, 7); g.fill(); }, 215); for (let y = b + 5.6; y < b + d - 4; y += 2) for (const x of [a + 3.6, a + c - 3.6]) ink(() => { g.beginPath(); g.arc(x, y, 0.5, 0, 7); g.fill(); }, 215); }
  for (let x = 14; x < 92; x += 12) { flower(x, 106, 5.2, 10); if (x < 84) flower(x + 6, 97.5, 2); if (x < 84) flower(x + 6, 114.5, 2); }
  g.restore();
}
export const draw = (W, N) => shoot(W, N, (s) => {
  const size = 2048, map = tex(size, Math.round(size * 1.7), (g, w) => carve(g, w, true)), bump = tex(size, Math.round(size * 1.7), (g, w) => carve(g, w, false), { srgb: false });
  put(s, new T.PlaneGeometry(100, 170), mat("#ffffff", { map, bumpMap: bump, bumpScale: 5, roughness: 0.5, envMapIntensity: 0.5 }), new T.Vector3(0, 100 - 83.5 + 0.5, 0));
  // stone step
  const stone = tex(1024, 1024, (g, w, h) => { g.fillStyle = "#b9a48a"; g.fillRect(0, 0, w, h); const im = g.getImageData(0, 0, w, h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const q = 0.8 + 0.34 * fbm(x * 0.012, y * 0.02) + 0.08 * (R() - 0.5), o = (y * w + x) * 4; for (let c = 0; c < 3; c++) im.data[o + c] *= q; } g.putImageData(im, 0, 0); });
  put(s, new T.PlaneGeometry(170, 130), mat("#ffffff", { map: stone, bumpMap: stone, bumpScale: 1.2, roughness: 0.75, envMapIntensity: 0.4 }), new T.Vector3(0, FLOOR, 60), [-PI / 2, 0, 0]);
  put(s, new T.BoxGeometry(120, 3, 5), mat("#4a2512", { roughness: 0.6 }), new T.Vector3(0, FLOOR + 1.5, 1.5));

  // garland: a rope of flowers three deep, and a fall at each side
  const O = ["#c94a04", "#ff9a1f"], Y = ["#e08c06", "#ffd23c"], list = []; reseed(5);
  const strand = (at, n, thick, r, turnCol) => { for (let i = 0; i < n; i++) { const t = (i + 0.5) / n, p = at(t), q = at(Math.min(1, t + 0.01)).sub(at(Math.max(0, t - 0.01))).normalize(), side = new T.Vector3(-q.y, q.x, 0), zed = new T.Vector3(0, 0, 1), f = Math.floor(t * turnCol) % 3 === 1 ? Y : O; for (const a of [-1.25, -0.42, 0.42, 1.25]) { const b = a + rr(-0.16, 0.16) + (i % 2) * 0.35 - 0.17, d = side.clone().multiplyScalar(sin(b)).add(zed.clone().multiplyScalar(cos(b))); list.push({ p: p.clone().addScaledVector(d, thick).addScaledVector(q, rr(-0.5, 0.5)), r: r * rr(0.9, 1.1), c: f, dir: d.clone().addScaledVector(q, rr(-0.25, 0.25)) }); } } };
  const swag = (t) => { const x = (t - 0.5) * 2; return new T.Vector3(x * 51, -1 - 21 * (1 - x * x) - 0.6 * sin(t * 9), 5.6 + 1.2 * sin(t * PI)); };
  strand(swag, 34, 2.9, 3.4, 11);
  for (const d of [-1, 1]) { strand((t) => new T.Vector3(d * (44.5 + 0.7 * sin(t * 7)), 4 - t * 42, 5), 13, 2, 2.8, 6); for (let k = 0; k < 7; k++) { const a = (k / 7) * 2 * PI; list.push({ p: new T.Vector3(d * 44.5 + cos(a) * 2.2, -40.5, 5 + sin(a) * 2.2), r: 3.5, c: Y, dir: new T.Vector3(cos(a), -0.5, 0.5 + sin(a)) }); } }
  // loose heads and petals on the step
  for (const [x, z, r] of [[-5, 9, 4], [-12, 7, 3.4], [44, 14, 3.8], [-47, 7, 4.2]]) list.push({ p: new T.Vector3(x, FLOOR + 1, z), r, c: x < -40 ? O : Y, dir: new T.Vector3(rr(-0.3, 0.3), 1, 0.5) });
  const T0 = new T.Vector3(21, FLOOR, 37); list.push({ p: T0.clone().add(new T.Vector3(14, 2.4, -5)), r: 4, c: O, dir: new T.Vector3(0.2, 1, 0.5) }, { p: T0.clone().add(new T.Vector3(9.5, 2.4, -11)), r: 3.7, c: Y, dir: new T.Vector3(-0.1, 1, 0.5) });
  marigolds(s, list);
  many(s, grid(6, 6, (u, v) => { const x = (u - 0.5) * 2; return [x * 0.5 * sin(PI * (v * 0.9 + 0.06)), 0.25 * x * x + 0.3 * v * v, v]; }), mat("#ffffff", { roughness: 0.7 }), 40, (i) => ({ p: new T.Vector3(i % 3 ? rr(0, 48) : rr(-48, 0), FLOOR + 0.25, i % 3 ? rr(8, 70) : i % 2 ? rr(7, 12) : rr(64, 72)), rot: [rr(-0.3, 0.3), rr(0, 7), rr(-0.3, 0.3)], s: rr(1.5, 2.5), c: R() > 0.5 ? "#f08a14" : "#ffc62e" }));
  // brass knobs that carry the garland
  for (const d of [-1, 1]) put(s, new T.SphereGeometry(3, 32, 24), brass(), new T.Vector3(d * 48, 5, 7));

  // thali
  const br = brass({ color: "#e2a747" }); put(s, turned([[0, 0.5], [17, 0.6], [19, 1], [20.4, 2.6], [21.8, 3], [22, 2.6], [20.8, 1.9], [19.4, 0.2], [17, 0], [0, 0]], 160), br, T0);
  for (const r of [15.6, 13.9]) put(s, new T.TorusGeometry(r, 0.16, 8, 140), br, T0.clone().add(new T.Vector3(0, 0.66, 0)), [PI / 2, 0, 0]);
  // bowl of kumkum and a pinch of rice
  const bowl = T0.clone().add(new T.Vector3(-11, 0.6, -7)); put(s, turned([[0, 0.3], [2.6, 0.3], [4.3, 2], [5, 4.6], [5.4, 4.8], [5.3, 4.2], [4.6, 1.8], [2.8, 0], [0, 0]], 90), br, bowl);
  put(s, grid(60, 30, (u, v) => { const a = u * 2 * PI, r = v * 4.9; return [cos(a) * r, 4 + 2.6 * (1 - v) * (1 - 0.4 * v) + 0.3 * noise(cos(a) * r * 2 + 9, sin(a) * r * 2 + 9), sin(a) * r]; }), mat("#c20f24", { roughness: 1, envMapIntensity: 0.3 }), bowl);
  many(s, new T.SphereGeometry(1, 8, 6).scale(0.24, 0.22, 0.66), mat("#fbf3df", { roughness: 0.5 }), 190, () => { const a = R() * 7, r = sqrt(R()) * 3.6; return { p: T0.clone().add(new T.Vector3(-1 + cos(a) * r, 0.9 + (1 - r / 3.6) * 1.3, -12 + sin(a) * r * 0.9)), rot: [0, R() * 7, 0], s: rr(0.8, 1.1) }; });
  // scissors, half open, blades to the left
  const sc = new T.Group(); sc.position.copy(T0).add(new T.Vector3(1, 1.5, 4)); sc.rotation.set(0, 0.16, 0.0); sc.scale.setScalar(1.16); s.add(sc);
  const steel = brass({ color: "#ffdf9c", roughness: 0.2 }); for (const d of [-1, 1]) { const g = new T.Group(); g.rotation.y = d * 0.2; g.position.y = d * 0.28 + 0.3; sc.add(g);
    const sh = new T.Shape(); sh.moveTo(1.6, d * 1.5); sh.lineTo(-4, d * 1.75); sh.quadraticCurveTo(-14, d * 1.5, -20, d * 0.1); sh.lineTo(-19.6, -d * 0.1); sh.lineTo(1.6, -d * 0.55); put(g, new T.ExtrudeGeometry(sh, { depth: 0.4, bevelEnabled: true, bevelSize: 0.16, bevelThickness: 0.18, bevelSegments: 2 }), steel, null, [PI / 2, 0, 0]);
    put(g, tube([new T.Vector3(0, 0, 0), new T.Vector3(4, 0.1, -d * 0.9), new T.Vector3(8, 0.2, -d * 2.2)], (t) => 1.05 - 0.25 * t, 30, 12), steel); put(g, new T.TorusGeometry(3.5, 0.78, 18, 70), steel, new T.Vector3(11.2, 0.3, -d * 3.5), [PI / 2, 0, 0], [1.22, 1, 1]); }
  put(sc, new T.CylinderGeometry(1, 1, 1.5, 24), br, new T.Vector3(0, 0.5, 0));
}, { eye: [50, 52, 330], key: { at: [-120, 150, 170], size: 30, col: "#ffe6bf", i: 2.5 }, sky: { col: "#e9e2da", i: 0.8 }, room: [0.36, 0.3, 0.25], env: 0.9, expo: 0.98,
  panels: [[24, 30, -24, 22, 22, [1, 0.95, 0.88], 8], [10, 40, 30, -4, 18, [1, 0.84, 0.74], 2.6], [80, 26, 0, 34, -30, [1, 0.84, 0.62], 1.5], [60, 14, 0, -32, 12, [0.12, 0.06, 0.04], 1]],
  paint: (g) => { const f = g.createLinearGradient(0, 0, 0, 170); f.addColorStop(0, "rgba(20,6,2,.45)"); f.addColorStop(0.25, "rgba(20,6,2,.12)"); f.addColorStop(1, "rgba(20,6,2,0)"); g.fillStyle = f; g.fillRect(0, 0, 100, 168); } });
