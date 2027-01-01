// Scene of go-pagdi.mjs. Every turn of the cloth is a pleated band on a tilted ring; turns lean left and right by turns and cross at the front.
import { brass, clamp, fbm, grid, many, mat, mix, noise, put, rr, shoot, silk, smooth, sweep, T, tex, tube, turned } from "kit";

const { PI, sin, cos, pow, abs, sqrt } = Math, C = new T.Vector3(3, 54, 0), SHELF = 9;
/** Leheriya: waves of dyed stripes, rose, ivory and saffron. */
const leheriya = (rep) => tex(1024, 1024, (g, w, h) => {
  g.fillStyle = "#b31947"; g.fillRect(0, 0, w, h); const S = 8, cols = ["#f6e7cb", null, "#ef9a2b", null, "#f6e7cb", null, "#7d0f35", null];
  for (let k = -S; k < S * 2; k++) { const c = cols[(k + S) % S]; if (!c) continue; g.fillStyle = c; g.beginPath(); const y = (x) => k * (h / S) + (x / w) * h + 26 * sin((x / w) * 4 * PI), t = c === "#f6e7cb" ? 34 : 52; for (let x = 0; x <= w; x += 16) g.lineTo(x, y(x) + rr(-2, 2)); for (let x = w; x >= 0; x -= 16) g.lineTo(x, y(x) + t + rr(-2, 2)); g.fill(); }
  for (let i = 0; i < 6000; i++) { g.fillStyle = `rgba(${i % 2 ? "255,240,220" : "60,0,20"},.05)`; g.fillRect(rr(0, w), rr(0, h), rr(8, 60), 1.3); }
}, { rep });
const weave = tex(64, 64, (c) => { c.fillStyle = "#808080"; c.fillRect(0, 0, 64, 64); for (let i = 0; i < 16; i++) for (let j = 0; j < 16; j++) { const v = (i + j) % 2 ? 148 : 108; c.fillStyle = `rgb(${v},${v},${v})`; c.fillRect(i * 4, j * 4, 3.5, 3.5); } }, { srgb: false, rep: [60, 60] });
const cloth = (rep, o = {}) => silk("#ffffff", { map: leheriya(rep), roughness: 0.55, metalness: 0, sheen: 0.5, sheenColor: new T.Color("#ffd9c0"), bumpMap: weave, bumpScale: 0.3, envMapIntensity: 0.55, ...o });

export const draw = (W, N) => shoot(W, N, (s) => {
  // wall and the front of the chest under it: bottle green; a walnut top between them
  put(s, grid(30, 30, (u, v) => [(u - 0.5) * 300, 2 + v * 130, -62]), mat("#1f4a3b", { roughness: 1, envMapIntensity: 0.25 }));
  const wood = tex(2048, 512, (g, w, h) => { g.fillStyle = "#4d2a17"; g.fillRect(0, 0, w, h); for (let i = 0; i < 1400; i++) { g.strokeStyle = `rgba(${i % 2 ? "28,12,5" : "150,92,52"},${rr(0.05, 0.28)})`; g.lineWidth = rr(0.5, 3); const y = rr(0, h); g.beginPath(); g.moveTo(rr(-200, w), y); g.bezierCurveTo(rr(0, w), y + rr(-9, 9), rr(0, w), y + rr(-9, 9), rr(0, w + 200), y + rr(-6, 6)); g.stroke(); } });
  put(s, new T.BoxGeometry(190, 4.4, 92), mat("#ffffff", { map: wood, roughness: 0.38, envMapIntensity: 0.6 }), new T.Vector3(0, SHELF - 2.2, -20));
  put(s, new T.PlaneGeometry(200, 130), mat("#173a2f", { roughness: 0.95, envMapIntensity: 0.25 }), new T.Vector3(0, -62, 18)); put(s, tube([new T.Vector3(-95, SHELF - 6, 19), new T.Vector3(0, SHELF - 6, 19), new T.Vector3(95, SHELF - 6, 19)], 0.35, 8), brass());
  // stand
  put(s, turned([[0, 30], [9, 30], [10, 28], [5, 25.5], [3, 22], [2.6, 15], [4, 12.5], [4.3, 11], [2.8, 9.4], [3.4, 6], [9, 3.4], [14, 2.2], [15, 1], [15, 0], [0, 0]]), mat("#ffffff", { map: wood, roughness: 0.3, envMapIntensity: 0.9 }), new T.Vector3(C.x, SHELF, 0));

  // crown, then the turns from below upwards
  const crown = grid(150, 50, (u, v) => { const a = u * 2 * PI, k = v * PI * 0.5, r = cos(k), q = 1 + 0.035 * sin(a * 22 + 3 * sin(v * 5)) * r; return [C.x + sin(a) * 25.5 * r * q, C.y + 6 + 17.5 * sin(k), cos(a) * 24 * r * q]; }); put(s, crown, cloth([3, 1]));
  const n = 13; for (let i = 0; i < n; i++) { const t = i / (n - 1), lean = (i % 2 ? 1 : -1) * mix(5.5, 8, t), y = mix(-14, 9.5, t), R = 22 + 8 * sin(PI * clamp(t * 0.78 + 0.16)) + i * 0.1, pts = []; for (let k = 0; k < 40; k++) { const a = (k / 40) * 2 * PI; pts.push(new T.Vector3(C.x + sin(a) * R * (1 + 0.012 * sin(a * 3 + i)), C.y + y + lean * sin(a) + 2.2 * cos(a) - 1.4 * cos(a * 2), cos(a) * R * 0.94)); }
    const wd = mix(5.6, 4.9, t), ph = rr(0, 6); put(s, sweep(pts, (a, v) => { const w = cos(a), pl = 0.34 * sin(w * 9 + ph + 1.3 * sin(v * 2 * PI * 2 + ph)) + 0.16 * sin(w * 21 + ph * 2 + v * 12); return [-(sin(a) * 2.7 * sqrt(abs(1 - 0.25 * w * w)) + (sin(a) > 0 ? pl : 0)), w * wd * (1 + 0.05 * sin(v * 2 * PI * 3 + ph))]; }, { closed: true, n: 260, m: 84 }), cloth([1, 7])); }
  // fan of pleats behind the crown
  const fan = grid(180, 30, (u, v) => { const a = mix(-0.62, 0.5, u) + 0.16, r = mix(4, 31, v) * (1 - 0.1 * pow(abs(u - 0.5) * 2, 3)), z = (abs(((u * 15) % 1) - 0.5) - 0.25) * 9 * v; return [C.x + 9 + sin(a) * r, C.y + 15 + cos(a) * r, -9 + z - 4 * v]; }); put(s, fan, cloth([2.2, 1]));
  const hem = []; for (let k = 0; k <= 180; k++) { const u = k / 180, a = mix(-0.62, 0.5, u) + 0.16, r = 31 * (1 - 0.1 * pow(abs(u - 0.5) * 2, 3)); hem.push(new T.Vector3(C.x + 9 + sin(a) * r, C.y + 15 + cos(a) * r, -13 + (abs(((u * 15) % 1) - 0.5) - 0.25) * 9)); } put(s, tube(hem, 0.55, 720, 8), brass({ color: "#e9b650" }));
  // the tail: out from behind, over the edge of the chest and down
  const tail = grid(130, 340, (u, v) => { const t = v, x = (u - 0.5) * 2, len = t * 172, y0 = C.y - 2 - len, open = smooth(0, 0.34, t), wd = mix(4.5, 12.5, open) + 1.5 * sin(t * 5), cx = mix(C.x - 21, -33.5, smooth(0, 0.3, t)) + 1.8 * sin(t * 6 + 1), f = sin(x * 7.5 + 1.1 * sin(t * 5) + 2 * fbm(u * 2, t * 3)), z = mix(-12, 33, smooth(0.05, 0.23, t)) - 3 * smooth(0.3, 0.6, t); return [cx + x * wd, y0, z + 2.3 * f * open + 0.9 * sin(x * 17 + t * 9) * open + 0.6 * noise(u * 9, t * 22)]; }); put(s, tail, cloth([1, 5]));

  // brooch
  const gold = brass({ color: "#f0bb55", roughness: 0.2 }), pearl = new T.MeshPhysicalMaterial({ color: "#f5ede0", roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.1, envMapIntensity: 0.9 }), green = new T.MeshPhysicalMaterial({ color: "#0c7a4d", roughness: 0.05, clearcoat: 1, envMapIntensity: 1.6, emissive: "#03321f" }), red = new T.MeshPhysicalMaterial({ color: "#b0102a", roughness: 0.08, clearcoat: 1, envMapIntensity: 1.5 });
  const b = new T.Group(); b.position.set(C.x, C.y + 3, 34.2); b.rotation.x = -0.12; s.add(b); const ball = new T.SphereGeometry(1, 28, 20);
  put(b, new T.CylinderGeometry(5.2, 5.6, 1.1, 64), gold, null, [PI / 2, 0, 0]); many(b, ball, pearl, 18, (i) => ({ p: new T.Vector3(cos((i / 18) * 2 * PI) * 4.75, sin((i / 18) * 2 * PI) * 4.75, 0.9), s: 0.68 }));
  put(b, ball, green, new T.Vector3(0, 0, 1), [0, 0, 0], [2.5, 3, 1.4]); many(b, ball, red, 8, (i) => { const a = ((i + 0.5) / 8) * 2 * PI; return { p: new T.Vector3(cos(a) * 3.4, sin(a) * 3.6, 0.95), s: [0.5, 0.5, 0.4] }; });
  // plume over it: a bent gold leaf with stones
  const leaf = grid(24, 60, (u, v) => { const x = (u - 0.5) * 2, w = 3.5 * pow(sin(PI * pow(v * 0.97 + 0.02, 0.8)), 0.9), bend = 3.4 * pow(v, 2.4); return [x * w * (1 - 0.35 * v) + bend, 4.6 + v * 17.5 - 1.6 * pow(v, 5), 0.6 + 1.2 * (1 - x * x) + 2.4 * v * v]; }); put(b, leaf, gold);
  for (let i = 0; i < 6; i++) { const v = 0.16 + i * 0.13; put(b, ball, i % 2 ? red : green, new T.Vector3(3.4 * pow(v, 2.4), 4.6 + v * 17.5, 2.2 + 2.4 * v * v), [0, 0, 0], [1.15 - i * 0.12, 1.3 - i * 0.13, 0.7]); }
  for (const d of [-1, 1]) many(b, ball, gold, 9, (i) => { const v = i / 8; return { p: new T.Vector3(d * (2 + 4.6 * sin(v * 2.6)), 4 + v * 9, 0.6), s: 0.62 - v * 0.2 }; });
  put(b, ball, pearl, new T.Vector3(5, 20.2, 3.4), [0, 0, 0], [0.9, 1.25, 0.9]); put(b, ball, pearl, new T.Vector3(0, -7.1, 1), [0, 0, 0], [1.2, 1.6, 1.2]);
  // pearl strings from the brooch round both sides
  for (const [sag, m] of [[4.6, 30], [8.4, 34]]) many(s, ball, pearl, m * 2, (i) => { const d = i < m ? 1 : -1, t = ((i % m) + 1.6) / m, a = d * t * 1.5; return { p: new T.Vector3(C.x + sin(a) * 33.2, C.y + 3 + 8 * t - sag * sin(t * PI) * 1.25, cos(a) * 32.6 + 0.9), s: 0.66 }; });
}, { eye: [50, 66, 420], key: { at: [-130, 120, 170], size: 34, col: "#ffe8c8", i: 2.5 }, sky: { col: "#d6e6dc", i: 0.75 }, room: [0.34, 0.33, 0.3], env: 0.85, expo: 1.0,
  paint: (g) => { let f = g.createRadialGradient(42, 36, 20, 50, 46, 84); f.addColorStop(0, "rgba(255,226,170,.10)"); f.addColorStop(0.5, "rgba(0,0,0,0)"); f.addColorStop(1, "rgba(3,14,10,.5)"); g.fillStyle = f; g.fillRect(0, 0, 100, 91); f = g.createLinearGradient(30, 0, 100, 0); f.addColorStop(0, "rgba(3,14,10,0)"); f.addColorStop(1, "rgba(3,14,10,.34)"); g.fillStyle = f; g.fillRect(30, 97, 70, 103); } });
