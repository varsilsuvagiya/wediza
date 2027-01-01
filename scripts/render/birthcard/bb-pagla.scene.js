// The steel paper clip of bb-pagla.mjs, with its shadow on a clear ground.
import { mat, put, shoot, T, tube } from "kit";
export const draw = (W, N) => shoot(W, N, (s) => {
  const p = [], at = (x, y, z) => p.push(new T.Vector3(x, y, z)), arc = (cx, cy, r, a, b, z) => { for (let i = 0; i <= 14; i++) { const t = a + (b - a) * i / 14; at(cx + Math.cos(t) * r, cy + Math.sin(t) * r, z); } }, { PI } = Math;
  at(-14, -60, 5); at(-14, 20, 5); arc(2, 62, 16, PI, 0, 6); at(18, 10, 6); at(18, -62, 6); arc(-4, -70, 22, 0, -PI, 6); at(-26, 0, 6); arc(-4, 78, 22, PI, 0, 6.5); at(18.5, 70, 8);
  put(s, tube(p, 3, 500, 18), mat("#cfd6dd", { metalness: 1, roughness: 0.2, envMapIntensity: 1.3 }));
  const sh = new T.ShadowMaterial({ opacity: 0.5, color: "#3a2b18" }); put(s, new T.PlaneGeometry(200, 400), sh, new T.Vector3(0, 0, 0));
}, { ratio: 2.4, alpha: 0.2, key: { at: [-90, 120, 190], size: 30, col: "#fff6e8", i: 2 } });
