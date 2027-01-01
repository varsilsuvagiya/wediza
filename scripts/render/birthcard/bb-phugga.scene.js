// Scene of bb-phugga.mjs: balloons, their strings tied with one bow, and the bear that holds on.
import { fur, grid, mat, mix, P, put, reseed, shoot, smooth, T, tex, tube } from "kit";

const { PI, sin, cos, sqrt } = Math, V = (x, y, z) => new T.Vector3(x, y, z);
const RED = "#b5122f", CREAM = "#ffe9d6", GOLD = "#f2a01a", KNOT = P(86, 110, 6);
// x, y of the middle, radius, colour, depth, tilt. The first four carry the text.
const LIST = [[25, 47, 19.5, CREAM, 20, -0.12], [62, 33, 17, RED, 16, 0.05], [83, 63, 15.5, GOLD, 24, 0.16], [52, 69, 15.5, RED, 27, -0.05], [22, 17, 13.5, GOLD, -2, -0.2], [43, 17, 13, RED, -12, -0.05], [84, 19, 14.5, CREAM, -4, 0.2], [99, 42, 12.5, RED, -8, 0.3], [6, 63, 13, RED, -6, -0.35]];
// the shine comes from the studio panels only: the moving lamps would leave a trail of dots on the latex
const soft = (m) => { m.onBeforeCompile = (h) => { h.fragmentShader = h.fragmentShader.replace("#include <lights_fragment_end>", "#include <lights_fragment_end>\nreflectedLight.directSpecular = vec3(0.); clearcoatSpecularDirect = vec3(0.);"); }; return m; };
export const scene = (W, N) => shoot(W, N, (s) => {
  reseed(4);
  put(s, new T.PlaneGeometry(460, 460), new T.MeshBasicMaterial({ map: tex(512, 512, (g) => { const f = g.createRadialGradient(256, 245, 20, 256, 256, 200); f.addColorStop(0, "#ffdccb"); f.addColorStop(0.5, "#ffc3a9"); f.addColorStop(1, "#ffa386"); g.fillStyle = f; g.fillRect(0, 0, 512, 512); }) }), V(0, 0, -62));
  const skin = {}, latex = (c) => (skin[c] ??= soft(new T.MeshPhysicalMaterial({ color: c, roughness: 0.2, clearcoat: 1, clearcoatRoughness: 0.04, sheen: 0.5, sheenRoughness: 0.3, sheenColor: new T.Color(c).lerp(new T.Color("#fff"), 0.5), envMapIntensity: 0.85, side: T.DoubleSide, emissive: new T.Color(c), emissiveIntensity: 0.1 })));
  const satin = mat("#fff6ea", { roughness: 0.35, envMapIntensity: 0.9 });
  for (const [x, y, r, c, z, tilt] of LIST) {
    const G = new T.Group(); G.position.copy(P(x, y, z)); G.rotation.z = -tilt; s.add(G);
    // pear: round above, drawn in towards the neck
    put(G, grid(120, 90, (u, v) => { const a = u * 2 * PI, b = v * PI, low = smooth(0.5, 1, v), R = r * sin(b) * (1 - 0.05 * low) + (v > 0.9 ? 0.9 * smooth(0.9, 0.97, v) * (1 - smooth(0.985, 1, v)) : 0), h = r * (cos(b) * 1.06 - 0.17 * low * low); return [cos(a) * R, h, sin(a) * R]; }), latex(c));
    put(G, grid(40, 12, (u, v) => { const a = u * 2 * PI, q = mix(0.7, 1.9, v) * (1 + 0.14 * sin(a * 5) * v); return [cos(a) * q, -r * 1.21 - v * 2, sin(a) * q]; }), latex(c)); put(G, new T.TorusGeometry(0.75, 0.42, 12, 30), latex(c), V(0, -r * 1.215, 0), [PI / 2, 0, 0]);
    const e = V(0, -r * 1.23, 0).applyEuler(G.rotation).add(G.position), m = e.clone().lerp(KNOT, 0.5); m.y += x < 10 ? 2.5 : -2; m.x += (x - 86) * 0.06; put(s, tube([e, m, KNOT.clone()], 0.17, 60, 8), satin);
  }
  // bow and the one cord to the paw
  for (const k of [-1, 1]) { put(s, grid(60, 14, (u, v) => { const t = u * PI, w = (v - 0.5) * 3.4 * (0.45 + 0.75 * sin(t)), L = 7.4 * sin(t); return [k * L, 1.5 * sin(t * 2) + w, 1.6 * sin(t) * (u < 0.5 ? 1 : -1)]; }), satin, KNOT.clone().add(V(0, 0, 1.5)), [0, 0, k * 0.22]); put(s, grid(10, 40, (u, v) => [(u - 0.5) * 2.6 + k * (1 + 4.6 * v + 0.7 * sin(v * 7)), -v * 11, 0.9 * sin(v * 9 + k)]), satin, KNOT.clone().add(V(0, -0.5, 1))); }
  put(s, new T.SphereGeometry(1.25, 24, 18), satin, KNOT.clone().add(V(0, 0, 2)));
  const B = new T.Group(); B.position.copy(P(76, 150.5, 8)); B.rotation.set(0.05, -0.28, 0.1); s.add(B);
  // bear, in its own units, middle of the belly at 0
  const felt = mat("#c07a3c", { roughness: 1, envMapIntensity: 0.25 }), pale = mat("#f3cf9c", { roughness: 1, envMapIntensity: 0.25 }), dark = mat("#3a1a16", { roughness: 0.25, envMapIntensity: 0.9 });
  const part = (r, p, m, rot = [0, 0, 0], dens = 130) => { const g = new T.SphereGeometry(1, 48, 36); g.scale(...r); g.computeVertexNormals(); put(B, g, m, V(...p), rot); fur(B, g, m, Math.round(r[0] * r[1] * dens), 0.75, { width: 0.14, lie: 0.35, matrix: new T.Matrix4().compose(V(...p), new T.Quaternion().setFromEuler(new T.Euler(...rot)), V(1, 1, 1)) }); };
  part([7.6, 8.8, 6.6], [0, 0, 0], felt); part([5.2, 6.2, 2.4], [0, -0.6, 4.7], pale);
  part([8.4, 7.6, 7.2], [0, 14.2, 0.6], felt); part([3.9, 3.1, 2.8], [0, 12.4, 6.6], pale, [0, 0, 0], 190);
  for (const k of [-1, 1]) { part([3.1, 3.1, 1.7], [k * 6.6, 20.6, -0.4], felt, [0, k * 0.3, 0], 200); part([1.8, 1.8, 0.9], [k * 6.5, 20.4, 1], pale, [0, k * 0.3, 0], 200); put(B, new T.SphereGeometry(0.82, 28, 20), dark, V(k * 3.3, 15.9, 7.1)); put(B, new T.SphereGeometry(0.22, 12, 8), new T.MeshBasicMaterial({ color: "#fff" }), V(k * 3.3 - 0.3, 16.3, 7.8)); }
  put(B, new T.SphereGeometry(1, 30, 20), dark, V(0, 13.7, 9.2), [0, 0, 0], [1.35, 0.9, 0.7]); for (const k of [-1, 1]) put(B, tube([V(0, 12.9, 9.5), V(0, 11.6, 9.5), V(k * 1.1, 10.9, 9.1), V(k * 2, 11.4, 8.5)], 0.17, 30, 6), dark);
  // legs swing to the side, one arm up on the cord, one arm out
  part([3.3, 5.4, 3.5], [-4.6, -9.4, 1.6], felt, [-0.35, 0, -0.16]); part([3.3, 5.4, 3.5], [4.4, -8.8, 1], felt, [-0.2, 0, 0.4]); part([2.5, 2.7, 1.1], [-5, -12.6, 4.6], pale, [-0.2, 0, -0.1], 200); part([2.5, 2.7, 1.1], [6.3, -12, 3.6], pale, [-0.1, 0, 0.4], 200);
  part([2.7, 6.3, 2.8], [-9.2, 6.6, 1.6], felt, [0, 0, 1.05]);
  B.updateMatrixWorld(); const paw = B.worldToLocal(P(88.6, 131, 12));
  const sh = V(6.4, 6.4, 1.2), mid = sh.clone().lerp(paw, 0.5), d = paw.clone().sub(sh), a = new T.Euler().setFromQuaternion(new T.Quaternion().setFromUnitVectors(V(0, 1, 0), d.clone().normalize())); part([2.5, d.length() / 2 + 1.6, 2.6], mid.toArray(), felt, [a.x, a.y, a.z]);
  put(s, tube([KNOT.clone(), P(87, 120, 9), P(89.4, 131, 12), P(90.4, 138, 13), P(92.4, 144, 12)], 0.3, 60, 8), satin);
  // scarf
  const red = mat(RED, { roughness: 0.9, envMapIntensity: 0.3 }), ring = []; for (let i = 0; i < 40; i++) { const q = (i / 40) * 2 * PI; ring.push(V(cos(q) * 6.1, 7.7 + 0.4 * sin(q * 2), sin(q) * 5.5)); } const c = new T.CatmullRomCurve3(ring, true); put(B, new T.TubeGeometry(c, 200, 1.35, 14, true), red); put(B, grid(12, 40, (u, v) => [(u - 0.5) * 3.4 - 3 - 1.6 * v, 7 - v * 8.5, 6.6 + 0.9 * sin(v * 4) - 0.8 * sqrt(v)]), red);
}, { eye: [50, 92, 420], key: { at: [-130, 170, 200], size: 34, col: "#fff0dd", i: 2.3 }, sky: { col: "#ffe9e2", i: 1.05 }, room: [0.62, 0.5, 0.45], env: 0.85, span: 150, far: 700,
  panels: [[15, 20, -22, 24, 26, [1, 0.98, 0.95], 11], [4, 20, -8, 24, 30, [1, 0.98, 0.95], 7], [9, 26, 32, 2, 18, [1, 0.86, 0.78], 3], [60, 16, 0, -34, 12, [0.5, 0.2, 0.18], 1]] });
