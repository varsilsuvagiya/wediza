/* Raat rani (Cestrum nocturnum) against a lime-washed wall at night, lit only by two strings of bulbs.
   Units: 1 = 1% of the card width, x right, y down, z towards the viewer. Flowers, leaves and stems are small meshes: each facet is
   lit by every bulb (distance, angle, light through the petal) and painted back to front. The wall is a height map lit by the same bulbs. */
const W = DRAFT ? 1080 : 2160, S = W / 100, H = W * 2;
const cv = (w = W, h = H) => { const c = document.createElement("canvas"); c.width = w; c.height = h; return c; };
const C = cv(); C.id = "c"; document.body.append(C); const X = C.getContext("2d");
let seed = 11; const R = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296), rr = (a, b) => a + (b - a) * R();
const mix = (a, b, t) => a + (b - a) * t, cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), sm = (a, b, x) => { x = cl((x - a) / (b - a)); return x * x * (3 - 2 * x); };
const V = { add: (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
  cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], n: (a) => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; } };
const mixc = (a, b, t) => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)];

/* ---- the two strings: a sagging wire from edge to edge, bulbs at uneven steps ---- */
const wire = (x0, y0, x1, y1, sag) => (t) => [mix(x0, x1, t), mix(y0, y1, t) + sag * 4 * t * (1 - t)];
const strings = [
  { at: wire(-4, 22.5, 104, 17, 8), ts: [0.1, 0.285, 0.47, 0.665, 0.85], r: 2.0, p: 0.8 },
  { at: wire(-4, 120, 104, 125, 10), ts: [0.07, 0.225, 0.4, 0.57, 0.735, 0.91], r: 2.5, p: 1.25 },
];
const bulbs = strings.flatMap((s) => s.ts.map((t) => { const [x, y] = s.at(t); return { x, y: y + s.r * 2.5, top: y, r: s.r, p: s.p * rr(0.9, 1.1), a: rr(-0.1, 0.1) }; }));
const WARM = [1, 0.66, 0.3];

/* ---- wall ---- */
{
  const w = DRAFT ? 540 : 1080, h = w * 2, k = 100 / w, N = new Float32Array(w * h);
  const layer = (cx, cy, amp) => { const gw = Math.ceil(100 / cx) + 3, gh = Math.ceil(200 / cy) + 3, g = Float32Array.from({ length: gw * gh }, R);
    for (let j = 0; j < h; j++) { const v = j * k / cy, b = v | 0, fv = sm(0, 1, v - b); for (let i = 0; i < w; i++) { const u = i * k / cx, a = u | 0, fu = sm(0, 1, u - a), q = b * gw + a;
      N[j * w + i] += amp * mix(mix(g[q], g[q + 1], fu), mix(g[q + gw], g[q + gw + 1], fu), fv); } } };
  layer(34, 30, 2.2); layer(13, 9, 1); layer(6, 3.4, 0.42); layer(2.6, 1.1, 0.16); layer(3.4, 0.9, 0.05); layer(0.9, 3.2, 0.05); layer(1.3, 1.1, 0.09); layer(0.8, 0.6, 0.075); layer(0.35, 0.3, 0.018);
  const id = new ImageData(w, h), D = id.data;
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const q = j * w + i, x = i * k, y = j * k, gx = (N[q + (i < w - 1 ? 1 : 0)] - N[q - (i ? 1 : 0)]) / (2 * k), gy = (N[q + (j < h - 1 ? w : 0)] - N[q - (j ? w : 0)]) / (2 * k);
    let e = 0; for (const b of bulbs) { const dx = b.x - x, dy = b.y - y, d2 = dx * dx + dy * dy + 30, d = Math.sqrt(d2); e += b.p * Math.max(0, (5.5 - gx * dx * 0.55 - gy * dy * 0.55) / d) * 26 / (d2 + 26); }
    const tone = 0.86 + 0.1 * (N[q] - 2), am = 0.9 - 0.25 * Math.abs(y / 100 - 1), c = [0.017 * am + e * 0.5, 0.045 * am + e * 0.37, 0.038 * am + e * 0.12], g = (R() - 0.5) * 3.2;
    for (let m = 0; m < 3; m++) D[q * 4 + m] = 255 * Math.pow(1 - Math.exp(-c[m] * tone * 1.25), 1 / 2.05) + g; D[q * 4 + 3] = 255;
  }
  const t = cv(w, h); t.getContext("2d").putImageData(id, 0, 0); X.imageSmoothingQuality = "high"; X.drawImage(t, 0, 0, W, H);
}

/* ---- meshes ---- */
let Q = [];
const lit = (p, n, col, o) => {
  let l = [0.075, 0.105, 0.115], sp = 0; const f = 0.55 + 0.45 * (n[2] * 0.75 - n[1] * 0.5); l = l.map((v) => v * f * 1.5);
  for (const b of bulbs) { const d = [b.x - p[0], b.y - p[1], 7 - p[2]], m = Math.hypot(...d), L = [d[0] / m, d[1] / m, d[2] / m], c = V.dot(n, L), g = b.p * 210 / (m * m + 120);
    const k = (Math.max(0, c) * 0.9 + Math.max(0, -c) * o.thru + 0.1) * g; for (let i = 0; i < 3; i++) l[i] += k * [1, 0.83, 0.58][i];
    if (o.gloss) { const hv = V.n([L[0], L[1], L[2] + 1]); sp += Math.pow(Math.max(0, V.dot(n, hv)), 26) * g * o.gloss; } }
  return [0, 1, 2].map((i) => 255 * Math.pow(1 - Math.exp(-(col[i] * l[i] * 1.75 + sp * [1, 0.85, 0.6][i])), 1 / 2.1));
};
/** A surface p(u, v) with colour c(u, v), both 0..1. */
function surf(nu, nv, p, c, o) {
  const P = []; for (let i = 0; i <= nu; i++) { P.push([]); for (let j = 0; j <= nv; j++) P[i].push(p(i / nu, j / nv)); }
  for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) {
    const a = P[i][j], b = P[i + 1][j], d = P[i][j + 1], e = P[i + 1][j + 1]; let n = V.n(V.cross(V.add(e, a, -1), V.add(d, b, -1))); if (n[2] < 0) n = n.map((x) => -x);
    const m = [0, 1, 2].map((t) => (a[t] + b[t] + d[t] + e[t]) / 4), e0 = o.rim ? mix(o.rim, 1, Math.pow(n[2], 0.8)) : 1, k = lit(m, n, c((i + 0.5) / nu, (j + 0.5) / nv, n).map((x) => x * e0), o); Q.push([m[2] + (o.lift || 0), a, b, e, d, k]);
  }
}
const frame = (d) => { const t = Math.abs(d[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0], a = V.n(V.cross(d, t)); return [a, V.cross(d, a)]; };
const PETAL = [1.2, 1.17, 0.9], TUBE = [0.74, 0.83, 0.46], BUD = [0.5, 0.68, 0.3], LEAF = [0.06, 0.17, 0.075];

/** One flower: a long thin tube and five narrow pointed lobes. q = 0 a closed bud, 1 fully open. */
function flower(o, d, L, q, ao = 1) {
  const droop = rr(0, 0.1) * L, [a, b] = frame(d), roll = rr(0, 7), side = rr(-0.06, 0.06) * L, k = L / 10;
  const ax = (t) => V.add(V.add(V.add(o, d, L * t), [0, 1, 0], droop * t * t), a, side * Math.sin(t * 3));
  const rad = (t) => k * mix(0.34, mix(0.5, 0.62, q), sm(0.15, 0.95, t)) * (t < 0.06 ? 0.8 : 1), dir = V.n(V.add(ax(1), ax(0.9), -1)), [e, g] = frame(dir);
  const ring = (c, A, B, r, t) => V.add(V.add(c, A, r * Math.cos(t)), B, r * Math.sin(t));
  surf(9, 10, (u, v) => ring(ax(u), a, b, rad(u), v * 6.2832), (u) => mixc(mixc(BUD, TUBE, sm(0, 0.6, u)), PETAL, sm(0.45, 1, u) * mix(0.25, 1, q)).map((x) => x * ao * mix(0.5, 1, sm(0, 0.5, u))), { thru: 0.35, rim: 0.3 });
  surf(3, 8, (u, v) => ring(ax(u * 0.13), a, b, k * mix(0.3, 0.56, Math.sqrt(u)), v * 6.2832), () => [0.2 * ao, 0.36 * ao, 0.13 * ao], { thru: 0.1, lift: 0.05 });
  const top = ax(1), r0 = rad(1);
  if (q > 0.35) surf(1, 10, (u, v) => ring(V.add(top, dir, -0.25 * k * (1 - u)), e, g, r0 * u, v * 6.2832), () => [0.34, 0.4, 0.13], { thru: 0.2 });
  const LL = L * rr(0.27, 0.33);
  for (let i = 0; i < 5; i++) {
    const t = roll + i * 1.2566 + rr(-0.1, 0.1), out = V.add(e.map((x) => x * Math.cos(t)), g, Math.sin(t)), tan = V.add(e.map((x) => -x * Math.sin(t)), g, Math.cos(t));
    const A0 = mix(-0.05, 0.75, q), A1 = mix(-0.42, rr(1.65, 2.15), q), pts = [[r0, 0]]; for (let s = 1; s <= 12; s++) { const f = mix(A0, A1, Math.sqrt(s / 12)), z = pts[s - 1]; pts.push([z[0] + Math.sin(f) * LL / 12, z[1] + Math.cos(f) * LL / 12]); }
    const at = (u) => { const s = u * 12, m = Math.min(11, s | 0), f = s - m; return [mix(pts[m][0], pts[m + 1][0], f), mix(pts[m][1], pts[m + 1][1], f)]; };
    const wd = (u) => LL * mix(0.13, 0.2, q) * (u < 0.3 ? mix(0.95, 1.12, u / 0.3) : 1.12 * Math.pow(1 - (u - 0.3) / 0.7, 0.8));
    surf(9, 4, (u, v) => { const [h, z] = at(u), w = (v - 0.5) * 2, x = wd(u) * w; return V.add(V.add(V.add(top, out, Math.max(0.02, h)), dir, z + w * w * wd(u) * 0.35 * q), tan, x); },
      (u, v) => { const m = Math.abs(v - 0.5) * 2; return mixc(mixc(BUD, PETAL, mix(0.45, 1, q)), TUBE, (1 - u) * 0.45 + (m < 0.3 ? 0.14 : 0)).map((x) => x * ao * 1.04); }, { thru: 0.4, lift: 0.1 * q, rim: 0.4 });
  }
}
/** Lance-shaped leaf with a sunk midrib and raised sides; the edge waves a little. */
function leaf(o, d, L, w, tone = 1) {
  const [a0, b0] = frame(d), ro = rr(-0.7, 0.7), a = V.add(a0.map((x) => x * Math.cos(ro)), b0, Math.sin(ro)), b = V.cross(d, a), sag = rr(0.08, 0.3) * L, ph = rr(0, 6), bend = rr(-0.1, 0.1) * L;
  const half = (u) => w * Math.pow(Math.sin(Math.PI * Math.pow(cl(u, 0.004, 1), 0.82)), 0.9) * (1 - 0.25 * u), up = b[2] < 0 ? -1 : 1, hue = rr(-0.03, 0.05), n = 11;
  surf(96, 22, (u, v) => { const s = (v - 0.5) * 2, h = half(u), c = V.add(V.add(V.add(o, d, L * u), [0, 1, 0], sag * u * u), a, bend * Math.sin(u * 3));
    return V.add(V.add(c, a, h * s), b, up * (Math.abs(s) * h * 0.42 + Math.sin(u * 15 + ph + s) * h * 0.06 * Math.abs(s) + 0.022 * h * Math.sin((u - Math.abs(s) * 0.12) * n * 6.283) * (1 - Math.abs(s)))); },
    (u, v) => { const s = Math.abs(v - 0.5) * 2, rib = s < 0.09 ? 1 : 0, ve = Math.pow(0.5 + 0.5 * Math.cos((u - s * 0.12) * n * 6.283), 14) * 0.5 * (1 - s); return mixc([LEAF[0] + hue, LEAF[1] + hue, LEAF[2]], [0.2, 0.36, 0.14], Math.max(rib * 0.6, ve * 0.4)).map((x) => x * tone); }, { thru: 0.75, gloss: 0.3 });
}
const bez = (P) => (t) => { let p = P; while (p.length > 1) p = p.slice(1).map((q, i) => mixc(p[i], q, t)); return p[0]; };
function stem(f, r0, r1, n = 90) { const c = [0.16, 0.2, 0.08]; surf(n, 7, (u, v) => { const t = V.n(V.add(f(Math.min(1, u + 0.01)), f(Math.max(0, u - 0.01)), -1)), [a, b] = frame(t), r = mix(r0, r1, u), q = v * 6.2832; return V.add(V.add(f(u), a, r * Math.cos(q)), b, r * Math.sin(q)); }, (u, v) => c.map((x) => x * (0.85 + 0.3 * Math.sin(u * 37 + v * 6.28) * Math.sin(u * 91))), { thru: 0, gloss: 0.03 }); }
/** A spray: short stalk with flowers fanning out of it. */
function spray(o, d, n, L, q, spread = 1) {
  const len = L * 0.5, f = (t) => V.add(V.add(o, d, len * t), [0, 1, 0], len * 0.15 * t * t); stem(f, 0.28, 0.16, 8); const [a, b] = frame(d);
  for (let i = 0; i < n; i++) { const t = (i + 0.6) / n, th = i * 2.4 + rr(-0.3, 0.3), sp = spread * mix(1.15, 0.2, t) * rr(0.85, 1.15), e = V.n(V.add(V.add(V.add([0, 0, 0], d, Math.cos(sp)), a, Math.sin(sp) * Math.cos(th)), b, Math.sin(sp) * Math.sin(th) + 0.12));
    flower(f(t), e, L * rr(0.86, 1.1), cl(q + rr(-0.28, 0.2) - (t > 0.85 ? 0.25 : 0)), mix(0.72, 1, t)); }
}
/** A branch with leaves left and right and sprays in the leaf axils. */
function branch(P, r0, { leaves, LL, sprays, tone = 1, from = 0.15 }) {
  const f = bez(P.map(([x, y, z]) => [x, y + 13, z])); stem(f, r0, r0 * 0.35);
  for (let i = 0; i < leaves; i++) { const t = mix(from, 1, (i + 0.5) / leaves), p = f(t), d = V.n(V.add(f(Math.min(1, t + 0.02)), f(t - 0.02), -1)), sd = i % 2 ? 1 : -1, nn = [-d[1] * sd, d[0] * sd, 0], g = mix(1, 0.62, t);
    leaf(p, V.n(V.add(V.add(d.map((x) => x * rr(0.5, 0.9)), nn, 1), [0, 0, rr(-0.5, 0.45)])), LL * g * rr(0.85, 1.15), LL * g * rr(0.145, 0.18), tone); }
  for (const [t, ang, n, L, q, sp = 1, z = 0.35] of sprays) { const a = ang * Math.PI / 180; spray(V.add(f(t), [0, 0, 1.2]), V.n([Math.cos(a), Math.sin(a), z]), n, L, q, sp); }
}
function paint(G, shade = 1) { Q.sort((a, b) => a[0] - b[0]); G.lineJoin = "round"; G.lineWidth = 0.9; for (const [, a, b, c, d, k] of Q) { G.beginPath(); for (const p of [a, b, c, d]) G.lineTo(p[0] * S, p[1] * S); G.closePath(); G.fillStyle = G.strokeStyle = `rgb(${k.map((x) => cl(x * shade, 0, 255) | 0)})`; G.fill(); G.stroke(); } Q = []; }

/* ---- composition ---- */
function layerOn(blur, shade, drop) {
  const L = cv(), G = L.getContext("2d"); paint(G, shade);
  if (drop) { const s = cv(W / 4, H / 4), g = s.getContext("2d"); g.filter = `blur(${1.1 * S / 4}px)`; g.drawImage(L, 0, 0, W / 4, H / 4); g.filter = "none"; g.globalCompositeOperation = "source-in"; g.fillStyle = "#050b0a"; g.fillRect(0, 0, W, H); X.globalAlpha = 0.62; X.drawImage(s, 0.8 * S, 3.2 * S, W, H); X.globalAlpha = 1; }
  X.filter = blur ? `blur(${blur * S}px)` : "none"; X.drawImage(L, 0, 0); X.filter = "none";
}
// far growth, out of focus
branch([[20, 206, -14], [30, 170, -14], [14, 150, -12], [26, 132, -12]], 0.7, { leaves: 13, LL: 24, tone: 0.8, sprays: [[0.9, -60, 11, 8, 0.8], [0.55, 200, 10, 8, 0.6]] });
branch([[64, 206, -14], [50, 176, -14], [66, 150, -12], [50, 130, -12]], 0.7, { leaves: 13, LL: 24, tone: 0.8, sprays: [[0.95, -110, 12, 8, 0.9], [0.5, -10, 10, 8, 0.6]] });
layerOn(0.45, 0.6, true);
drawStrings();
// middle growth
branch([[62, 212, -8], [66, 186, -7], [50, 168, -6], [36, 153, -5]], 0.8, { leaves: 11, LL: 25, tone: 0.9, sprays: [[1, 200, 15, 10, 0.75, 1.15], [0.66, -95, 13, 10, 0.6]] });
branch([[30, 212, -8], [22, 190, -7], [34, 176, -6], [14, 160, -5]], 0.8, { leaves: 10, LL: 24, tone: 0.9, sprays: [[0.6, 10, 14, 10, 0.5]] });
layerOn(0.08, 0.86, true);
// near growth: one tall branch that leans over from the right, a lower one at the left, a young shoot full of buds
branch([[103, 212, -4], [96, 168, -2], [104, 118, 0], [70, 121, 3]], 1.15, { leaves: 15, LL: 28, from: 0.08, sprays: [[1, 160, 20, 12, 1, 1.25, 0.45], [0.84, 105, 17, 12, 1.05, 1.1, 0.7], [0.62, 195, 18, 12, 0.95, 1.1, 0.5], [0.4, 185, 16, 12, 0.72, 1.05, 0.5]] });
branch([[-4, 212, -4], [8, 184, -2], [-6, 152, 0], [18, 141, 3]], 1.05, { leaves: 12, LL: 27, from: 0.1, sprays: [[1, 35, 19, 12, 0.98, 1.25, 0.5], [0.7, -5, 17, 12, 0.85, 1.1, 0.6], [0.42, 15, 15, 11.5, 0.5, 1, 0.5]] });
branch([[56, 216, 0], [62, 200, 2], [50, 186, 4], [57, 171, 6]], 0.95, { leaves: 11, LL: 24, from: 0.02, sprays: [[1, -80, 18, 12, 0.9, 1.3, 0.7], [0.62, 200, 12, 10.5, 0.3, 0.9, 0.6], [0.5, -20, 12, 10.5, 0.2, 0.85, 0.6]] });
layerOn(0, 1, true);

/* ---- bulbs ---- */
function drawStrings() {
  for (const s of strings) for (const [o, c, w] of [[0.9, "rgba(3,8,8,.45)", 0.6], [0, "#0a0d0c", 0.5], [-0.12, "rgba(190,150,90,.4)", 0.12]]) { X.beginPath(); for (let i = 0; i <= 60; i++) { const [x, y] = s.at(i / 60); X.lineTo((x + o * 0.4) * S, (y + o) * S); } X.strokeStyle = c; X.lineWidth = w * S; X.stroke(); }
  for (const b of bulbs) {
    const g = X.createRadialGradient(b.x * S, b.y * S, 0, b.x * S, b.y * S, b.r * 6.5 * S); g.addColorStop(0, "rgba(255,196,104,.5)"); g.addColorStop(0.25, "rgba(255,170,72,.17)"); g.addColorStop(0.6, "rgba(255,150,60,.04)"); g.addColorStop(1, "rgba(255,150,60,0)");
    X.globalCompositeOperation = "screen"; X.fillStyle = g; X.fillRect((b.x - 20) * S, (b.y - 20) * S, 40 * S, 40 * S); X.globalCompositeOperation = "source-over";
    X.save(); X.translate(b.x * S, b.top * S); X.rotate(b.a); X.scale(b.r * S, b.r * S);
    // holder
    let m = X.createLinearGradient(-0.5, 0, 0.5, 0); m.addColorStop(0, "#0b0c0b"); m.addColorStop(0.3, "#4b4136"); m.addColorStop(0.55, "#191714"); m.addColorStop(1, "#060706"); X.fillStyle = m; X.beginPath(); X.roundRect(-0.45, -0.3, 0.9, 1.25, 0.16); X.fill();
    m = X.createLinearGradient(-0.4, 0, 0.4, 0); m.addColorStop(0, "#6a4a22"); m.addColorStop(0.35, "#f2c67c"); m.addColorStop(0.7, "#8a5f2a"); m.addColorStop(1, "#4c3213"); X.fillStyle = m; X.fillRect(-0.38, 0.93, 0.76, 0.3);
    // glass
    X.beginPath(); X.moveTo(-0.36, 1.2); X.bezierCurveTo(-0.42, 1.7, -1, 1.85, -1, 2.6); X.bezierCurveTo(-1, 3.25, -0.5, 3.6, 0, 3.6); X.bezierCurveTo(0.5, 3.6, 1, 3.25, 1, 2.6); X.bezierCurveTo(1, 1.85, 0.42, 1.7, 0.36, 1.2); X.closePath();
    m = X.createRadialGradient(0, 2.45, 0.05, 0, 2.5, 1.2); m.addColorStop(0, "#fff6d8"); m.addColorStop(0.28, "#ffdf9a"); m.addColorStop(0.62, "#f2a548"); m.addColorStop(0.9, "#a95d1d"); m.addColorStop(1, "#d98d3c"); X.fillStyle = m; X.fill();
    X.lineWidth = 0.05; X.strokeStyle = "rgba(255,222,160,.75)"; X.stroke();
    X.beginPath(); X.moveTo(-0.16, 1.25); X.lineTo(-0.3, 2.1); for (let i = 0; i <= 6; i++) X.lineTo(-0.3 + i * 0.1, i % 2 ? 2.85 : 2.15); X.lineTo(0.16, 1.25); X.lineWidth = 0.07; X.strokeStyle = "#fffdf2"; X.stroke();
    X.beginPath(); X.ellipse(-0.58, 2.35, 0.1, 0.42, 0.25, 0, 7); X.fillStyle = "rgba(255,250,230,.55)"; X.fill();
    X.restore();
  }
}
/* light in the air, darker foot, grain */
{ const g = X.createLinearGradient(0, 168 * S, 0, H); g.addColorStop(0, "rgba(4,10,9,0)"); g.addColorStop(1, "rgba(4,10,9,.72)"); X.fillStyle = g; X.fillRect(0, 0, W, H);
  X.globalCompositeOperation = "screen"; for (const b of bulbs.slice(5)) { const q = X.createRadialGradient(b.x * S, b.y * S, 0, b.x * S, b.y * S, 13 * S); q.addColorStop(0, "rgba(255,180,90,.16)"); q.addColorStop(1, "rgba(255,160,70,0)"); X.fillStyle = q; X.fillRect((b.x - 13) * S, (b.y - 13) * S, 26 * S, 26 * S); } X.globalCompositeOperation = "source-over"; }
