// Scene of bb-pehlo-ank.mjs: every stitch is a strand of two-ply yarn; cables cross over a purl ground, and the whole blanket lies in soft folds.
import { grid, many, mat, rr, shoot, T, tex } from "kit";

const { PI, sin, cos, abs, exp } = Math;
export const blanket = (W, N) => shoot(W, N, (s) => {
  const ply = tex(64, 256, (g, w, h) => {
    g.fillStyle = "#c9c9c9"; g.fillRect(0, 0, w, h);
    for (let i = -4; i < 14; i++) { g.strokeStyle = i % 2 ? "#ffffff" : "#8d8d8d"; g.lineWidth = i % 2 ? 9 : 6; g.beginPath(); g.moveTo(0, i * 26); g.lineTo(w, i * 26 + 52); g.stroke(); }
    for (let i = 0; i < 900; i++) { g.strokeStyle = `rgba(${rr(0, 1) > 0.5 ? "255,255,255" : "70,70,70"},.22)`; g.lineWidth = 0.8; const x = rr(0, w), y = rr(0, h), l = rr(8, 26); g.beginPath(); g.moveTo(x, y); g.lineTo(x + l * 0.45, y + l); g.stroke(); }
  });
  // one leg of a stitch: a plump strand, along y, 1 long
  const leg = grid(12, 10, (u, v) => { const a = -u * 2 * PI, r = 0.5 * Math.pow(sin(PI * (0.06 + 0.88 * v)), 0.55); return [cos(a) * r, v - 0.5, sin(a) * r * 0.9]; });
  const yarn = mat("#ffffff", { map: ply, bumpMap: ply, bumpScale: 1.6, roughness: 0.95, envMapIntensity: 0.5 });
  // the lie of the blanket in world units
  const ridge = (d) => exp(-d * d), rise = (x, y) => { const w = 5 * sin(y / 23 + 1) + 3 * sin(x / 19); return 13 * ridge((x * 0.86 + y * 0.5 - 15 + w) / 11) + 11 * ridge((x * 0.9 + y * 0.42 - 52 + w * 1.3) / 12) + 9 * ridge((x * 0.7 + y * 0.72 + 62 - w) / 13) + 1.6 * sin(x / 21 + y / 37); };
  const at = (x, y, z) => { const e = 0.6, h = rise(x, y), n = new T.Vector3(rise(x - e, y) - rise(x + e, y), rise(x, y - e) - rise(x, y + e), 2 * e).normalize(); return [new T.Vector3(x, y, h).addScaledVector(n, z), n]; };
  // stitches are laid out straight, then the cloth is turned and pulled sideways
  const lay = (x, y) => { const c = 0.94, q = 0.34, a = x * c - y * q, b = x * q + y * c; return [a + 5 * sin(b / 31 + a / 60), b + 3.5 * sin(a / 24)]; };
  const A = [], add = (x0, y0, z, a0, len, w, f = 1) => {
    const [x, y] = lay(x0, y0), [x1, y1] = lay(x0 - sin(a0) * 0.5, y0 + cos(a0) * 0.5), ang = Math.atan2(-(x1 - x), y1 - y); if (abs(x) > 58 || abs(y) > 108) return;
    const [p, n] = at(x, y, z), up = new T.Vector3(-sin(ang), cos(ang), 0), side = new T.Vector3().crossVectors(up, n).normalize(); up.crossVectors(n, side).normalize();
    const c = new T.Color("#b3cadb").multiplyScalar(f * rr(0.93, 1.05)); A.push({ p, q: new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(side, up, n)), s: [w, len, w], c });
  };
  const PER = 25, RH = 2.3, CW = 2.25;
  for (let yy = -140; yy < 140; yy += RH) for (let k = -5; k <= 5; k++) {
    const mid = k * PER + 6;
    // cable: two ropes of three stitches that wind round each other
    for (const side of [0, 1]) {
      const t = (yy / 23) * PI + side * PI, cx = 4.1 * sin(t), cz = 1.5 + 1.5 * cos(t), dx = 4.1 * cos(t) * PI / 23, a = Math.atan2(-dx, 1);
      for (let i = -1; i <= 1; i++) for (const m of [-1, 1]) { const q = i * CW * (1 - 0.1 * abs(sin(t))) + m * CW * 0.25; add(mid + cx + q * cos(a), yy + q * sin(a), cz + 0.7 * (1 - (q / 4) ** 2), a + m * 0.42, RH * 1.72, CW * 0.66, 0.9 + 0.1 * cos(t) * 0.8 + 0.06); }
    }
    // a slim knit rib on each side of the cable, then purl bumps
    for (const e of [-9.2, 9.2]) for (const m of [-1, 1]) add(mid + e + m * 0.62, yy, 1.1, m * 0.42, RH * 1.72, CW * 0.72);
    for (let i = 0; i < 2; i++) { const x = mid + 11 + i * 1.5 + 0.1; for (const o of [0, 0.5]) add(x + o * 1.1, yy + o * RH, 0.1, PI / 2 + 0.3, 2.1, 1.35, 0.86); }
    for (const e of [-7.4, 7.4]) for (const o of [0, 0.5]) add(mid + e + (o - 0.25) * 1.4, yy + o * RH, 0, PI / 2 + 0.3 * Math.sign(e), 2.2, 1.4, 0.82);
  }
  many(s, leg, yarn, A.length, (i) => A[i]);
  const hair = mat("#dbe8f1", { roughness: 1, transparent: true, opacity: 0.28 }), hg = grid(1, 4, (u, v) => [(u - 0.5) * 0.05, v, 0.35 * v * v]);
  const H = many(s, hg, hair, 11000, () => { const x = rr(-55, 55), y = rr(-105, 105), [p, n] = at(x, y, rr(1.2, 3.6)); return { p, q: new T.Quaternion().setFromEuler(new T.Euler(rr(-0.9, 0.9), rr(-0.9, 0.9), rr(0, 6.3))).multiply(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 0, 1), n)), s: [1, rr(0.8, 2.2), 1] }; }); H.castShadow = false;
  const floor = grid(80, 160, (u, v) => { const x = (u - 0.5) * 120, y = (0.5 - v) * 230; return [x, y, rise(x, y) - 0.9]; });
  const m = new T.Mesh(floor, mat("#56718a")); m.receiveShadow = true; s.add(m);
}, { key: { at: [-150, 110, 95], size: 34, col: "#fff0da", i: 3.5 }, sky: { col: "#dfeaff", i: 1.15 }, room: [0.5, 0.55, 0.62], env: 0.7, expo: 1.0, back: "#56718a" });
