// Scene of bb-yuvraj.mjs: the crown and its cushion in grey (crown) or white-marked (cushion) clay; the script turns it into engraved lines.
import { clamp, grid, mat, mix, P, put, shoot, smooth, T, tube } from "kit";

const { PI, sin, cos, abs, sqrt } = Math;
const light = { key: { at: [-170, 130, 130], size: 20, col: "#ffffff", i: 3 }, sky: { col: "#ffffff", i: 0.55 }, room: [0.5, 0.5, 0.5], env: 0.5, view: [8, 20, 84, 64], alpha: true };
const metal = () => mat("#d8d8d8", { roughness: 0.34, metalness: 0.55, envMapIntensity: 1.1 }), cloth = () => mat("#b9b9b9", { roughness: 0.8 });
const CX = 50, CY = 51, R0 = 16, TILT = 0.3; // crown foot
const put3 = (s, g, m, y = CY) => put(s, g, m, P(CX, y, 0), [TILT, 0, 0]);
function crown(s) {
  const m = metal(), R = (y) => R0 + y * 0.16 + y * y * 0.006, at = (a, y, o = 0) => new T.Vector3(sin(a) * (R(y) + o), y, cos(a) * (R(y) + o));
  for (const [y, r] of [[0, 1.3], [6.2, 0.95]]) put3(s, tube(Array.from({ length: 61 }, (_, i) => at((i / 60) * 2 * PI, y)), r, 240, 14), m);
  put3(s, grid(200, 8, (u, v) => at(u * 2 * PI, v * 6.2).toArray()), m);
  for (let i = 0; i < 24; i++) { const a = (i / 24) * 2 * PI, o = put3(s, new T.SphereGeometry(1, 24, 16), m); o.scale.set(i % 2 ? 1.0 : 1.6, i % 2 ? 1.0 : 1.9, 0.9); const p = at(a, 3.1, 0.3); p.applyAxisAngle(new T.Vector3(1, 0, 0), TILT); o.position.add(p); o.rotation.set(TILT, a, 0); }
  // eight mango-shaped points with a drop inside and a pearl on top
  for (let i = 0; i < 8; i++) {
    const a0 = (i / 8) * 2 * PI, tall = i % 2 ? 15.5 : 20.5, w = i % 2 ? 0.3 : 0.36;
    const edge = (t) => { const k = t < 0.5 ? t * 2 : 2 - t * 2, side = t < 0.5 ? -1 : 1, y = 6.5 + (tall - 6.5) * smooth(0, 1, k) ** 0.9, x = side * w * (1 - k) ** 0.55 * (1 + 0.5 * sin(k * PI)); return at(a0 + x, y, 0); };
    put3(s, tube(Array.from({ length: 41 }, (_, j) => edge(j / 40)), 0.62, 120, 10), m);
    put3(s, grid(20, 30, (u, v) => { const k = v, x = (u - 0.5) * 2 * w * (1 - k) ** 0.55 * (1 + 0.5 * sin(k * PI)) * 0.98, y = 6.5 + (tall - 6.5) * smooth(0, 1, k) ** 0.9; return at(a0 + x, y, 0.9 * (1 - (2 * u - 1) ** 2) * sin(PI * clamp(k * 0.9 + 0.05)) - 0.3).toArray(); }), m);
    const top = at(a0, tall + 1.6, 0).applyAxisAngle(new T.Vector3(1, 0, 0), TILT); const q = put3(s, new T.SphereGeometry(1.6, 28, 20), m); q.position.add(top);
  }
  // low cap inside
  put3(s, grid(80, 30, (u, v) => { const a = u * 2 * PI, b = v * PI / 2, q = 1 + 0.03 * abs(sin(a * 6)); return [sin(a) * sin(b) * (R(3) - 1) * q, 5 + cos(b) * 8, cos(a) * sin(b) * (R(3) - 1) * q]; }), cloth());
}
function cushion(s) {
  const m = cloth(), W = 34, D = 24, H = 7.5, cy = CY + 9;
  const f = (sign) => grid(160, 120, (u, v) => { const x = (u - 0.5) * 2, z = (v - 0.5) * 2, pin = 1 - 0.10 * (x * x * z * z) * 0 - 0.13 * (1 - x * x) * abs(z) ** 3 - 0.10 * (1 - z * z) * abs(x) ** 3; const h = H * sqrt(clamp(1 - Math.max(abs(x), abs(z)) ** 2.6)) * (0.62 + 0.38 * (1 - x * x) * (1 - z * z)); const r = Math.hypot(x * 1.3, z), dip = sign > 0 ? -4.2 * smooth(0.75, 0.25, r) : 0; const fold = 0.5 * sin(Math.atan2(z, x) * 26) * smooth(0.5, 1, Math.max(abs(x), abs(z))) * (1 - Math.max(abs(x), abs(z)) ** 8); return [x * W * pin, sign * h + dip + fold * sign, z * D * pin]; });
  const tilt = [TILT + 0.12, 0, 0]; for (const k of [1, -1]) put(s, f(k), m, P(50, cy, -2), tilt);
  const rim = []; for (let i = 0; i < 160; i++) { const t = (i / 160) * 4, k = t % 1, e = Math.floor(t), q = -1 + 2 * k, [x, z] = [[q, -1], [1, q], [-q, 1], [-1, -q]][e], pin = 1 - 0.13 * (1 - x * x) * abs(z) ** 3 - 0.10 * (1 - z * z) * abs(x) ** 3; rim.push(new T.Vector3(x * W * pin, 0, z * D * pin)); }
  put(s, new T.TubeGeometry(new T.CatmullRomCurve3(rim, true), 600, 0.8, 10, true), m, P(50, cy, -2), tilt);
  // tassels at the corners
  for (const [x, z] of [[-1, 1], [1, 1], [-1, -1], [1, -1]]) {
    const c = new T.Vector3(x * W, 0, z * D).applyEuler(new T.Euler(...tilt)).add(P(50, cy, -2)); c.x += x * 2;
    put(s, new T.SphereGeometry(1.9, 24, 18), m, c); const b = c.clone().add(new T.Vector3(x * 0.6, -2.4, 0.5)); put(s, new T.SphereGeometry(1.35, 20, 16), m, b);
    put(s, grid(90, 20, (u, v) => { const a = u * 2 * PI, r = mix(1.2, 2.9, v ** 0.7) * (1 + 0.16 * sin(a * 15) * smooth(0.1, 0.4, v)); return [cos(a) * r + x * v * 0.9, -v * 7.5, sin(a) * r]; }), m, b.clone().add(new T.Vector3(0, -0.8, 0)));
  }
}
/** The whole thing, lit. */
export const tone = (W, N) => shoot(W, N, (s) => { cushion(s); crown(s); }, light);
/** Same view, crown white, cushion black: tells the two inks apart. */
export const mask = (W, N) => shoot(W, N, (s) => { cushion(s); crown(s); s.traverse((o) => { if (o.isMesh) o.material = new T.MeshBasicMaterial({ color: o.material.roughness < 0.5 ? "#fff" : "#000", side: T.DoubleSide }); }); }, { ...light, env: 0 });
