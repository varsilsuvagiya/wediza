// Scene of bb-chhabi.mjs: a length of silk pulled into folds, with a newborn's two little silver bangles lying on it.
import { fbm, grid, mix, noise, P, put, shoot, smooth, T, tex } from "kit";

const { PI, sin, cos, abs, sqrt, exp, hypot } = Math;
const REST = [69, 121]; // where the bangles lie and the silk is flatter

/** Height of the cloth. Folds fan out from a gathered point above the right corner and sweep to the lower left. */
function cloth(x, y) {
  const px = 108 - x, py = y + 36, r = hypot(px, py), a = Math.atan2(px, py), bend = a + 0.10 * sin(r * 0.023 + 0.6) + 0.035 * sin(r * 0.06 + a * 7);
  const ridge = (v, k) => { const s = 1 - abs(sin(v)); return s ** k; };
  const near = exp(-(((x - REST[0]) / 25) ** 2 + ((y - REST[1]) / 25) ** 2)), amp = (1 - 0.93 * near) * smooth(20, 130, r);
  let h = 7.5 * ridge(bend * 9.5 + 0.5, 1.9) + 4 * ridge(bend * 17 + 1.5 * sin(r * 0.018), 2.3) * smooth(0.3, 0.7, noise(a * 6, r * 0.012)) + 1.5 * ridge(bend * 33 + sin(r * 0.04) * 1.3, 2);
  h += 2.6 * sin(r * 0.05 + a * 5) * fbm(x * 0.03, y * 0.03) + 0.9 * (fbm(x * 0.09 + 4, y * 0.05) - 0.5);
  return h * (0.25 + 0.75 * amp) - 2 * near;
}
export const silk = (W, N) => shoot(W, N, (s) => {
  const weave = tex(256, 256, (g) => { for (let y = 0; y < 256; y++) for (let x = 0; x < 256; x += 2) { g.fillStyle = `hsl(0,0%,${44 + 16 * Math.random()}%)`; g.fillRect(x, y, 2, 1); } }, { srgb: false, rep: [26, 50] });
  put(s, grid(420, 900, (u, v) => { const x = mix(36, 106, u), y = mix(-6, 206, v); return [x - 50, 100 - y, cloth(x, y)]; }), new T.MeshPhysicalMaterial({ color: "#d9b0a4", roughness: 0.34, metalness: 0.04, sheen: 1, sheenColor: new T.Color("#ffe3da"), sheenRoughness: 0.45, side: T.DoubleSide, bumpMap: weave, bumpScale: 0.25, envMapIntensity: 1.05 }));
  const silver = new T.MeshStandardMaterial({ color: "#e9e6e1", metalness: 1, roughness: 0.22, envMapIntensity: 1.5 }), black = new T.MeshPhysicalMaterial({ color: "#120e10", roughness: 0.12, clearcoat: 1 }), at = (a, r, z = 0) => new T.Vector3(sin(a) * r, -cos(a) * r, z);
  // one baby bangle: a stout silver ring, its open ends closed by round knobs, black and silver beads, and three jingling bells
  const bangle = (x, y, turn, R) => {
    let top = -9; for (let i = 0; i < 60; i++) top = Math.max(top, cloth(x + cos(i) * R, y + sin(i) * R));
    const g = new T.Group(); g.position.copy(P(x, y, top + 0.5)); g.rotation.set(0, 0, turn); s.add(g);
    put(g, new T.TorusGeometry(R, 0.72, 24, 160), silver, new T.Vector3()); for (const d of [PI - 0.16, PI + 0.16]) put(g, new T.SphereGeometry(1.25, 32, 24), silver, at(d, R));
    for (let i = -7; i <= 7; i++) put(g, new T.SphereGeometry(i % 2 ? 0.98 : 0.9, 24, 18), i % 2 ? black : silver, at(i * 0.2, R));
    for (const k of [-0.6, 0, 0.6]) { const ring = put(g, new T.TorusGeometry(0.55, 0.15, 10, 30), silver, at(k, R + 1.35)); ring.rotation.z = k; put(g, new T.SphereGeometry(1.5, 36, 28), silver, at(k, R + 3.2)); const band = put(g, new T.TorusGeometry(1.5, 0.14, 8, 40), silver, at(k, R + 3.2)); band.rotation.set(PI / 2, 0, 0); const slit = put(g, new T.BoxGeometry(1.5, 0.24, 0.6), black, at(k, R + 3.75, 1.28)); slit.rotation.z = k; }
  };
  bangle(58.5, 112, -0.35, 7.4); bangle(80, 128, 0.5, 7.4);
}, { view: [41.5, 0, 58.5, 200], key: { at: [-150, 120, 105], size: 26, col: "#fff0e2", i: 2.3 }, sky: { col: "#f3e3ea", i: 0.55 }, room: [0.34, 0.27, 0.27], panels: [[14, 40, -26, 16, 16, [1, 0.96, 0.92], 9], [8, 40, 28, 4, 14, [1, 0.86, 0.8], 3], [60, 12, 0, -30, 10, [0.2, 0.1, 0.1], 1]] });
