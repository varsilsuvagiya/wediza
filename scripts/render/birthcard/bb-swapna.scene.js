// Scene of bb-swapna.mjs: long ridges planted with thousands of lavender stalks, seen from low above the middle path; sky, hills, mist and fireflies are painted.
import { clamp, fbm, grid, mix, noise, P, put, reseed, rr, shoot, smooth, T } from "kit";

const { PI, sin, cos, sqrt, abs, exp } = Math;
const HORIZON = 92, ROW = 15, EYE = 19;

/** One flowering stalk, 1 unit high: a thin stem and whorls of small buds. */
function stalk() {
  const pos = [], col = [], k = new T.Color(), tri = (a, b, c, h) => { for (const p of [a, b, c]) { pos.push(...p); k.set(h); col.push(k.r, k.g, k.b); } };
  tri([-0.008, 0, 0], [0.008, 0, 0], [0, 0.62, 0], "#5b6f63"); tri([0, 0, -0.008], [0, 0, 0.008], [0, 0.62, 0], "#4b5f58");
  const hues = ["#7d62b8", "#8e73c8", "#a48be0", "#6a50a6", "#b9a2ec"];
  for (let j = 0; j < 9; j++) { const y = 0.52 + j * 0.052, n = 6, r = 0.052 * (1 - Math.abs(j - 3) * 0.09) * (j > 7 ? 0.6 : 1); for (let i = 0; i < n; i++) { const a = (i + j * 0.5) / n * 2 * PI, c = cos(a), s = sin(a), q = 0.022; tri([c * r * 0.25 - s * q, y, s * r * 0.25 + c * q], [c * r * 0.25 + s * q, y, s * r * 0.25 - c * q], [c * r * 1.25, y + 0.055, s * r * 1.25], hues[(i * 3 + j * 2) % 5]); } }
  const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(pos, 3)); g.setAttribute("color", new T.Float32BufferAttribute(col, 3)); g.computeVertexNormals(); return g;
}

export const field = (W, N) => {
  const sky = (g) => {
    const f = g.createLinearGradient(0, 0, 0, HORIZON); [[0, "#31265c"], [0.35, "#4a3b78"], [0.62, "#6d5490"], [0.72, "#9a7099"], [0.82, "#d597a2"], [0.93, "#f6c6a8"], [1, "#fdd9b4"]].forEach(([t, c]) => f.addColorStop(t, c)); g.fillStyle = f; g.fillRect(0, 0, 100, 200);
  };
  const front = shoot(W, N, (s) => {
    reseed(5);
    // ground: ridges with dark furrows, a path in the middle
    put(s, grid(900, 420, (u, v) => { const x = Math.sign(u - 0.5) * abs((u - 0.5) * 2) ** 1.8 * 450, z = 60 - v ** 2.6 * 1500, r = abs(((x / ROW) % 1 + 1) % 1 - 0.5) * 2; return [x, -EYE + 2.2 * smooth(0.35, 1, r) + 0.7 * fbm(x * 0.3, z * 0.3) + 0.5 * noise(x * 1.5, z * 0.5) - 1.2, z]; }), new T.MeshStandardMaterial({ color: "#4a3c63", roughness: 1, envMapIntensity: 0.5 }), new T.Vector3(0, 0, 0));
    const geo = stalk(), m = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.85, side: T.DoubleSide, envMapIntensity: 0.7 }), list = [];
    for (let row = -26; row <= 26; row++) { const cx = (row + 0.5) * ROW; for (let z = 37; z > -900; ) { const d = 60 - z, step = 0.5 + d * 0.006; z -= step; if (abs(cx) > d * 0.95 + 24) continue; const n = d < 160 ? 7 : d < 380 ? 5 : 3; for (let i = 0; i < n; i++) { const off = (rr(-1, 1) + rr(-1, 1)) * 2.5; const low = 0.34 + 0.66 * smooth(24, 50, d + rr(-5, 5)); list.push([cx + off, z - rr(0, step), 10.5 * rr(0.72, 1.1) * (1 - abs(off) * 0.07) * low, off, d]); } } }
    const o = new T.InstancedMesh(geo, m, list.length), e = new T.Object3D(), k = new T.Color();
    list.forEach(([x, z, h, off, d], i) => { const wind = 0.10 * sin(x * 0.05 + z * 0.03) + 0.05; e.position.set(x, -EYE + 0.3, z); e.rotation.set(rr(-0.12, 0.12), rr(0, 6), -off * 0.085 - wind + rr(-0.1, 0.1)); const fat = h * (1.5 + d * 0.004); e.scale.set(fat, h, fat); e.updateMatrix(); o.setMatrixAt(i, e.matrix); const q = noise(x * 0.05, z * 0.02); o.setColorAt(i, k.setRGB(0.85 + 0.4 * q, 0.85 + 0.25 * q, 0.95 + 0.2 * rr(-1, 1))); });
    o.castShadow = o.receiveShadow = true; o.frustumCulled = false; s.add(o); 
    // fallen blossoms and short grass on the headland
    const petal = new T.CircleGeometry(0.11, 7), pm = new T.MeshStandardMaterial({ color: "#9b82dc", roughness: 0.9, side: T.DoubleSide }), bits = 2600, p2 = new T.InstancedMesh(petal, pm, bits); for (let i = 0; i < bits; i++) { const z = 33 - 60 * rr(0, 1) ** 1.3; e.position.set(rr(-16, 16) * (1 + (42 - z) * 0.03), -EYE + 0.55 + rr(0, 0.25), z); e.rotation.set(-1.4 + rr(-0.5, 0.5), rr(-0.6, 0.6), rr(0, 6)); e.scale.setScalar(rr(0.5, 1.5)); e.updateMatrix(); p2.setMatrixAt(i, e.matrix); } p2.receiveShadow = true; p2.frustumCulled = false; s.add(p2);
  }, { alpha: true, raw: true, cam: (c) => { c.fov = 74; c.position.set(0, 0, 60); c.near = 4; c.far = 2400; c.rotation.set(0, 0, 0); const sh = (HORIZON - 100) / 100; c.updateProjectionMatrix(); c.userData.sh = sh; c.rotation.x = Math.atan(Math.tan((37 * PI) / 180) * sh) * 1; }, key: { at: [-60, 40, -170], size: 30, col: "#ffb98c", i: 2.6 }, sky: { col: "#a99be0", i: 1.15, up: true }, room: [0.42, 0.34, 0.55], panels: [[60, 16, 0, 8, -34, [1, 0.62, 0.5], 2.4]], fog: ["#c793a8", 120, 1100], span: 150, far: 700 });
  const cv = document.createElement("canvas"); cv.width = W; cv.height = W * 2; const g = cv.getContext("2d"); g.scale(W / 100, W / 100); sky(g);
  // stars, thin lit clouds, the glow of the sunken sun, hills
  for (let i = 0; i < 90; i++) { const y = rr(1, 48) ** 1.0; g.fillStyle = `rgba(255,240,225,${rr(0.15, 0.7) * (1 - y / 55)})`; g.beginPath(); g.arc(rr(1, 99), y, rr(0.08, 0.24), 0, 7); g.fill(); }
  for (let i = 0; i < 260; i++) { const y = HORIZON - 4 - 42 * rr(0, 1) ** 1.3, x = rr(-10, 110), w = rr(6, 26), n = fbm(x * 0.05, y * 0.35); if (n < 0.5) continue; g.save(); g.translate(x, y); g.scale(w, rr(0.35, 1.2)); const f = g.createRadialGradient(0, 0, 0, 0, 0, 1), c = y > 74 ? "255,206,170" : y > 66 ? "240,160,160" : "130,100,160"; f.addColorStop(0, `rgba(${c},.2)`); f.addColorStop(1, `rgba(${c},0)`); g.fillStyle = f; g.fillRect(-1, -1, 2, 2); g.restore(); }
  const glow = (x, y, rx, ry, c, a) => { g.save(); g.translate(x, y); g.scale(rx, ry); const f = g.createRadialGradient(0, 0, 0, 0, 0, 1); f.addColorStop(0, `rgba(${c},${a})`); f.addColorStop(0.4, `rgba(${c},${a * 0.45})`); f.addColorStop(1, `rgba(${c},0)`); g.fillStyle = f; g.fillRect(-1, -1, 2, 2); g.restore(); };
  glow(50, HORIZON - 1, 62, 24, "255,224,178", 0.75);
  for (const [h, c, k] of [[7.5, "#b78aa6", 1], [4.4, "#9a75a2", 2]]) { g.fillStyle = c; g.beginPath(); g.moveTo(0, HORIZON + 3); for (let x = 0; x <= 100; x += 0.5) g.lineTo(x, HORIZON - h * (0.25 + 0.8 * fbm(x * 0.045 + k * 9, k)) * (0.55 + 0.45 * abs(x - 50) / 50)); g.lineTo(100, HORIZON + 3); g.fill(); }
  g.drawImage(front, 0, 0, 100, 200);
  glow(50, HORIZON + 1, 70, 7, "255,205,180", 0.55); glow(20, HORIZON + 4, 46, 4, "214,170,200", 0.35); glow(82, HORIZON + 5, 46, 4, "214,170,200", 0.35);
  // fireflies
  reseed(1234); g.globalCompositeOperation = "lighter"; for (let i = 0; i < 40; i++) { const v = rr(0, 1), y = HORIZON + 4 + v * (i % 6 ? 50 : 98), k = 0.35 + v * 0.9, x = 3 + 94 * ((i * 0.618034 + 0.2) % 1); glow(x, y, 3.2 * k, 3.2 * k, "255,214,120", 0.34); glow(x, y, 0.55 * k, 0.55 * k, "255,246,205", 1); }
  return cv.toDataURL("image/png");
};
