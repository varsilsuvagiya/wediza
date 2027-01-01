// Scene of bb-satrangi.mjs. A ribbon is walked from top to bottom: psi turns it round, beta is how steeply it falls; where it flattens it winds into a ringlet.
import { fbm, fur, grid, mat, P, put, rr, shoot, smooth, T, tex } from "kit";

const { PI, sin, cos } = Math;
const COLORS = ["#e8718b", "#f39a70", "#f0c257", "#8cc57c", "#5cb6aa", "#6e9be0", "#a985d6"];
/** Ringlet bottoms: the three on the right stand beside the lines of facts. */
const ENDS = [190, 180, 169, 157, 145.5, 133.5, 121.5];

function ribbon(s, i, thread) {
  const w = 5.7, x0 = 5.6 + i * 4.9, n = 900, curl = 17 + (i % 3) * 1.5, top = 14, straight = ENDS[i] - curl - top, pts = [];
  const p = new T.Vector3(x0, top, 0), N = new T.Vector3(), t = new T.Vector3(), total = straight + 46 + (i % 2) * 5, ds = total / n; let psi = 0;
  for (let k = 0; k <= n; k++) {
    const d = k * ds, c = smooth(straight - 6, straight + 5, d), beta = PI / 2 - c * 1.0 + (1 - c) * 0.3 * sin(d * 0.11 + i * 2.1), r = 2.9 - 0.7 * smooth(straight + 12, total, d);
    // on the way down the silk turns to and fro, never fully round
    const turn = (v) => 0.75 * sin(v * 0.062 + i * 1.9) + 0.42 * sin(v * 0.13 + i * 0.7);
    psi += (1 - c) * (turn(d + ds) - turn(d)) + (c * cos(beta) * ds) / r;
    N.set(sin(psi), 0, cos(psi)); t.set(cos(psi) * cos(beta), sin(beta), -sin(psi) * cos(beta)); // card units: y down
    pts.push({ p: p.clone(), a: new T.Vector3().crossVectors(t, N).normalize(), sway: smooth(0, 30, d) * (2.6 * sin(d * 0.047 + 0.4 + i * 0.1) + 0.8 * sin(d * 0.08 + i * 1.1)) });
    const hold = 0.28 + 0.72 * c; p.add(new T.Vector3(t.x * hold, t.y, t.z * hold).multiplyScalar(ds)); // most of the sideways drift is taken out, so the seven keep their rainbow order
  }
  const g = grid(14, n, (u, v, a, k) => {
    const cut = k > n - 40 ? Math.round((k - n + 40) * (1 - 0.55 * u)) + n - 40 : k, q = pts[Math.min(n, cut)], e = u - 0.5, cup = 0.18 * (1 - 4 * e * e);
    const x = q.p.x + q.a.x * e * w + q.sway, y = q.p.y + q.a.y * e * w, z = q.p.z + q.a.z * e * w + cup + 1 + (i % 2) * 2.6 + 2 * sin(k * 0.011 + i * 2);
    return [x - 50, 100 - y, z];
  });
  put(s, g, new T.MeshPhysicalMaterial({ color: COLORS[i], roughness: 0.36, metalness: 0.06, sheen: 1, sheenRoughness: 0.4, sheenColor: new T.Color(COLORS[i]).lerp(new T.Color("#fff"), 0.5), anisotropy: 0.75, anisotropyRotation: 0, side: T.DoubleSide, envMapIntensity: 1, bumpMap: thread, bumpScale: 0.35 }));
}

export const bg = (W, N) => shoot(W, N, (s) => {
  put(s, new T.PlaneGeometry(260, 360), mat("#fffaf2", { roughness: 1, envMapIntensity: 0.55 }), P(50, 100, -6)).castShadow = false;
  const thread = tex(8, 512, (g) => { for (let y = 0; y < 512; y++) { g.fillStyle = `hsl(0,0%,${45 + 20 * Math.random()}%)`; g.fillRect(0, y, 8, 1); } }, { srgb: false, rep: [1, 6] });
  for (let i = 0; i < 7; i++) ribbon(s, i, thread);
  // cloud: puffs of carded cotton with a loose fuzz
  const cotton = mat("#fffdf9", { roughness: 1, envMapIntensity: 0.62 });
  const fuzz = new T.MeshBasicMaterial({ color: new T.Color("#fff").multiplyScalar(1.02), side: T.DoubleSide });
  const puffs = [[19, 9, 2, 13], [6, 13, 4, 10.5], [31, 11, 3, 9.2], [-3, 9, 2, 9], [13, 1, -1, 11], [27, 1, 0, 10.5], [12, 17, 9, 7.5], [22, 17.5, 9.5, 7.8], [31, 18, 7, 6.2], [2, 19, 8, 6.8], [36.5, 15.5, 4, 5.4], [17, 8, 11, 7.5]];
  puffs.forEach(([x, y, z, r], k) => {
    const g = grid(110, 80, (u, v) => { const a = u * 2 * PI, b = v * PI, X = cos(a) * sin(b), Y = cos(b), Z = sin(a) * sin(b), m = 0.86 + 0.3 * fbm(X * 2.1 + k * 7 + Z * 1.7, Y * 2.1 + Z) + 0.1 * fbm(X * 6 + Z * 5 + k, Y * 6 - Z * 4); return [X * r * m, Y * r * m * 0.92, Z * r * m * 0.8]; });
    const p = P(x, y, z + 3); put(s, g, cotton, p);
    const h = fur(s, g, fuzz, Math.round(r * r * 260), 1.1, { lie: 0, width: 0.032, matrix: new T.Matrix4().makeTranslation(p.x, p.y, p.z) }); h.castShadow = h.receiveShadow = false;
  });
}, { key: { at: [-110, 130, 190], size: 46, col: "#fff3e2", i: 1.75 }, sky: { col: "#f3ecff", i: 0.95 }, room: [0.62, 0.58, 0.58], panels: [[8, 50, -22, 18, 26, [1, 0.97, 0.94], 9], [5, 50, 20, 4, 26, [1, 0.9, 0.9], 5], [50, 10, 0, -30, 14, [0.3, 0.22, 0.3], 1]], back: "#fffdf8", expo: 1 });
