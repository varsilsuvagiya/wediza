// Scene of bb-akashganga.mjs. Beads are sown along a slanting band, packed at its heart and thinning out; none of them overlap.
import { clamp, fbm, grid, many, mat, mix, noise, P, put, rr, shoot, smooth, T, tex } from "kit";

const { PI, sin, cos, abs, exp, sqrt } = Math;
export const velvet = (W, N) => shoot(W, N, (s) => {
  const A = [-8, 170], B = [108, 42], L = Math.hypot(B[0] - A[0], B[1] - A[1]), ux = (B[0] - A[0]) / L, uy = (B[1] - A[1]) / L;
  // t runs along the band, d across it (positive = below)
  const at = (t, d) => { const bow = 5 * sin(t / L * PI * 1.5 - 0.3); return [A[0] + ux * t - uy * (d + bow), A[1] + uy * t + ux * (d + bow)]; };
  const off = (x, y) => { const t = (x - A[0]) * ux + (y - A[1]) * uy, d = -(x - A[0]) * uy + (y - A[1]) * ux; return d - 5 * sin(t / L * PI * 1.5 - 0.3); };
  const pile = tex(1080, 2160, (g, w, h) => {
    const im = g.createImageData(w, h), c = im.data; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const X = x / 10.8, Y = y / 10.8, o = (y * w + x) * 4, brush = smooth(0.38, 0.68, fbm(X / 17 + Y / 60, Y / 26 - X / 90)), q = off(X, Y), glow = exp(-((q / 12) ** 2)), n = 0.78 + 0.34 * noise(x / 1.7, y / 2.3) + 0.14 * rr(0, 1), k = mix(0.72, 1.06, brush) * n;
      c[o] = (mix(40, 92, 0.24 * brush + 0.75 * glow)) * k; c[o + 1] = (mix(12, 34, 0.24 * brush + 0.75 * glow)) * k; c[o + 2] = (mix(58, 116, 0.24 * brush + 0.75 * glow)) * k; c[o + 3] = 255; }
    g.putImageData(im, 0, 0);
  });
  const nap = tex(1080, 2160, (g, w, h) => { const im = g.createImageData(w, h), c = im.data; for (let i = 0; i < w * h; i++) { const x = i % w, y = (i / w) | 0; c[i * 4] = c[i * 4 + 1] = c[i * 4 + 2] = 255 * (0.5 * noise(x / 1.9, y / 2.6) + 0.5 * fbm(x / 60, y / 90)); c[i * 4 + 3] = 255; } g.putImageData(im, 0, 0); }, { srgb: false });
  put(s, new T.PlaneGeometry(100, 200), new T.MeshPhysicalMaterial({ map: pile, bumpMap: nap, bumpScale: 1.6, roughness: 1, specularIntensity: 0.15, sheen: 0.16, sheenColor: new T.Color("#7a2f9c"), sheenRoughness: 0.55, envMapIntensity: 0.2 })).castShadow = false;

  const M = {
    gold: mat("#e2ab4f", { metalness: 1, roughness: 0.22, envMapIntensity: 1.5 }),
    pearl: new T.MeshPhysicalMaterial({ color: "#e9d3cb", roughness: 0.24, clearcoat: 1, clearcoatRoughness: 0.12, iridescence: 0.5, iridescenceIOR: 1.5, envMapIntensity: 0.85 }),
    rose: new T.MeshPhysicalMaterial({ color: "#eb9fbd", roughness: 0.14, metalness: 0.35, clearcoat: 1, envMapIntensity: 1.3 }),
    plum: new T.MeshPhysicalMaterial({ color: "#8d4fae", roughness: 0.08, metalness: 0.45, clearcoat: 1, envMapIntensity: 1.7 }),
    silver: mat("#f4e6f2", { metalness: 1, roughness: 0.16, envMapIntensity: 1.5 }),
    disc: new T.MeshPhysicalMaterial({ color: "#ffffff", metalness: 1, roughness: 0.16, iridescence: 1, iridescenceIOR: 1.8, side: T.DoubleSide, envMapIntensity: 1.7 }),
  };
  const ball = new T.SphereGeometry(1, 16, 12), seed = new T.TorusGeometry(0.66, 0.42, 9, 16), cup = grid(20, 5, (u, v) => { const a = -u * 2 * PI, r = 0.13 + 0.87 * v; return [cos(a) * r, sin(a) * r, 0.16 * r * r]; }), rod = new T.CylinderGeometry(0.3, 0.3, 1, 10);
  const lists = { gold: [], pearl: [], rose: [], plum: [], silver: [] }, seeds = { gold: [], pearl: [], rose: [], plum: [], silver: [] }, discs = [], knots = [], rods = { gold: [], silver: [], rose: [] };
  const cell = new Map(), key = (x, y) => `${Math.floor(x / 2.4)},${Math.floor(y / 2.4)}`;
  const free = (x, y, r) => { const i = Math.floor(x / 2.4), j = Math.floor(y / 2.4); for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) for (const [u, v, q] of cell.get(`${i + a},${j + b}`) ?? []) if ((u - x) ** 2 + (v - y) ** 2 < (q + r) ** 2 * 0.96) return false; return true; };
  const take = (x, y, r) => { const k = key(x, y); (cell.get(k) ?? cell.set(k, []).get(k)).push([x, y, r]); };
  const words = (x, y) => (x < 66 && y < 102 && off(x, y) < -9) || (x > 24 && y > 108 && off(x, y) > 9.5);
  const sow = (x, y, r, kind, shape) => {
    if (!free(x, y, r)) return false; take(x, y, r);
    if (shape === "disc") { discs.push({ p: P(x, y, 0.35 + rr(0, 0.25)), rot: [rr(-0.34, 0.34), rr(-0.34, 0.34), 0], s: r, c: ["#ffe2b0", "#ffc7dc", "#e9d2ff", "#fff4e6"][(rr(0, 1) * 4) | 0] }); knots.push({ p: P(x, y, 0.75), s: Math.min(0.34, r * 0.27) }); }
    else if (shape === "seed") seeds[kind].push({ p: P(x, y, r * 0.45), rot: [rr(-0.5, 0.5), rr(-0.5, 0.5), 0], s: r * 0.95 }); else lists[kind].push({ p: P(x, y, r * 0.72), s: r });
    return true;
  };
  // the large pearl in a ring of gold, with fine rays of beads
  const [px, py, pr] = [80, 27, 8.2]; put(s, new T.SphereGeometry(pr, 96, 64), M.pearl, P(px, py, pr * 0.62)); take(px, py, 3);
  const ring = (r, n, size, kind, shape) => { for (let i = 0; i < n; i++) { const a = (i / n) * 2 * PI; sow(px + cos(a) * r, py + sin(a) * r, size, kind, shape); } };
  ring(pr + 1.1, 46, 0.62, "gold"); ring(pr + 2.5, 40, 0.72, "rose", "seed"); ring(pr + 3.9, 62, 0.46, "silver");
  for (let i = 0; i < 20; i++) { const a = (i / 20) * 2 * PI + 0.08, n = i % 2 ? 1 : 2; for (let k = 0; k < n; k++) { const r = pr + 5.9 + k * 2.2; rods[i % 2 ? "rose" : "gold"].push({ p: P(px + cos(a) * r, py + sin(a) * r, 0.4), rot: [0, 0, -a - PI / 2], s: [1, 1.8, 1] }); } sow(px + cos(a) * (pr + 5.2 + n * 2.2), py + sin(a) * (pr + 5.2 + n * 2.2), 0.55, "pearl"); }
  const ringed = (x, y) => Math.hypot(x - px, y - py) < pr + 11;
  // comets: a sequin with a tail of bugle beads
  for (const [x, y, a, n, k] of [[11, 121, -0.62, 6, "gold"], [90, 84, -0.95, 7, "silver"], [13, 181, -0.35, 5, "rose"]]) { sow(x, y, 1.5, "gold", "disc"); for (let j = -1; j <= 1; j++) for (let i = 0; i < n - abs(j) * 2; i++) { const r = 3 + i * 2.5 + abs(j) * 1.1, b = a + j * 0.13, u = x + cos(b) * r, v = y + sin(b) * r; if (!free(u, v, 0.5)) continue; take(u, v, 0.9); rods[k].push({ p: P(u, v, 0.4), rot: [0, 0, -b - PI / 2], s: [1, 2.1 - i * 0.12, 1] }); } }
  // the band: big pieces first, then ever smaller ones into the gaps
  for (const [tries, r0, r1, wide, bias] of [[70, 1.5, 2.1, 5.5, 0], [420, 0.95, 1.4, 7, 0], [6000, 0.62, 0.9, 8.5, 1], [30000, 0.4, 0.58, 9.5, 1], [26000, 0.26, 0.36, 10.5, 1]]) for (let i = 0; i < tries; i++) {
    const t = rr(0, L), sp = (rr(-1, 1) + rr(-1, 1) + rr(-1, 1)) / 1.7, d = sp * wide * (0.75 + 0.5 * noise(t / 13, 3)), [x, y] = at(t, d); if (ringed(x, y) || (y > 74 && y < 82 && x < 62) || x < -2 || x > 102) continue;
    // a dark lane winds through the middle, as in the real one
    const lane = abs(d - 1 - 2.4 * sin(t / 12)) < 1 + 1.3 * noise(t / 7, 8); if (lane && rr(0, 1) < 0.93) continue;
    if (bias && rr(0, 1) > exp(-((d / wide) ** 2)) * 1.25) continue;
    const r = rr(r0, r1), q = rr(0, 1), warm = noise(t / 15, d / 6 + 4);
    if (r > 1.45) sow(x, y, r, "pearl", q < 0.45 ? "disc" : "ball"); else if (r > 0.9) sow(x, y, r, q < 0.5 ? "pearl" : "rose", q < 0.4 ? "disc" : "ball");
    else sow(x, y, r, warm > 0.55 ? (q < 0.55 ? "gold" : q < 0.75 ? "pearl" : q < 0.9 ? "silver" : "plum") : q < 0.34 ? "rose" : q < 0.6 ? "plum" : q < 0.82 ? "pearl" : "silver", q * 7 % 1 < 0.55 ? "seed" : "ball");
  }
  // single stars out in the dark, away from the words
  for (let i = 0; i < 900; i++) { const x = rr(1, 99), y = rr(1, 199); if (words(x, y) || ringed(x, y) || rr(0, 1) > 0.34) continue; sow(x, y, rr(0, 1) < 0.1 ? rr(0.7, 1) : rr(0.24, 0.42), ["gold", "silver", "rose", "pearl"][(rr(0, 1) * 4) | 0], rr(0, 1) < 0.1 ? "disc" : "ball"); }
  for (const k in lists) { if (lists[k].length) many(s, ball, M[k], lists[k].length, (i) => lists[k][i]); if (seeds[k].length) many(s, seed, M[k], seeds[k].length, (i) => seeds[k][i]); }
  for (const k in rods) if (rods[k].length) many(s, rod, M[k], rods[k].length, (i) => rods[k][i]);
  many(s, cup, M.disc, discs.length, (i) => discs[i]); many(s, ball, M.gold, knots.length, (i) => knots[i]);
}, { key: { at: [-130, 150, 120], size: 20, col: "#fff0dc", i: 2.9 }, sky: { col: "#e6d6ff", i: 0.9 }, room: [0.2, 0.13, 0.24], panels: [[22, 26, -22, 26, 26, [1, 0.95, 0.88], 9], [8, 30, 30, 2, 20, [1, 0.72, 0.86], 4], [12, 8, 8, 30, 34, [1, 0.9, 0.75], 6], [50, 14, 0, -32, 14, [0.16, 0.06, 0.2], 1]], env: 1, expo: 1 });
