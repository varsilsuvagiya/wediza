// Scene of ec-resham.mjs (runs in Chrome). y = -(distance from the top of the card in cqw); z is height above the silk.
import * as T from "three";

let seed = 77;
const R = () => ((seed = (seed * 16807) % 2147483647) / 2147483647), rr = (a, b) => a + (b - a) * R();
const v3 = (x, y, z = 0) => new T.Vector3(x, y, z), { PI, sin, cos, pow, max, min, sqrt, exp, abs } = Math;
const mixc = (a, b, t) => a.map((v, i) => v + (b[i] - v) * min(1, max(0, t))), ramp = (cs, t) => { const u = min(.9999, max(0, t)) * (cs.length - 1), i = Math.floor(u); return mixc(cs[i], cs[i + 1], u - i); };
/** Soft folds of the cloth. The text areas stay almost flat. */
const fold = (x, y) => { const Y = -y, k = (a, b, w) => exp(-pow((a - b) / w, 2)); return 2.1 * k(x + .30 * Y, 132, 9) + .7 * k(x + .24 * Y, 92, 9) * k(Y, 60, 60) + 2.5 * k(x - .22 * Y, 52, 10) * k(Y, 216, 28) + 1.6 * k(x - .30 * Y, -30, 8) * k(Y, 185, 34) + .8 * sin(x * .05 + Y * .03); };

class Mesh {
  p = []; n = []; c = []; i = [];
  grid(rows) {
    const o = this.p.length / 3, h = rows.length, w = rows[0].length, a = v3(), b = v3();
    rows.forEach((r, y) => r.forEach((q, x) => {
      a.subVectors(rows[y][min(w - 1, x + 1)].p, rows[y][max(0, x - 1)].p); b.subVectors(rows[min(h - 1, y + 1)][x].p, rows[max(0, y - 1)][x].p); a.cross(b).normalize();
      this.p.push(q.p.x, q.p.y, q.p.z + fold(q.p.x, q.p.y)); this.n.push(a.x, a.y, a.z); this.c.push(...q.c);
      if (y < h - 1 && x < w - 1) { const k = o + y * w + x; this.i.push(k, k + 1, k + w, k + 1, k + w + 1, k + w); } }));
  }
  /** One strand of floss along path(t): rounded on top, flat below. */
  stitch(path, r, col, seg = 7) {
    const rows = [], n = 6;
    for (let i = 0; i <= seg; i++) { const t = i / seg, p = path(t), d = path(min(1, t + .04)).sub(path(max(0, t - .04))), L = Math.hypot(d.x, d.y) || 1, sx = d.y / L, sy = -d.x / L, k = r * (t === 0 || t === 1 ? .5 : 1), c = typeof col === "function" ? col(t) : col;
      rows.push(Array.from({ length: n + 1 }, (_, j) => { const a = PI - j / n * PI, u = cos(a) * k; return { p: v3(p.x + sx * u, p.y + sy * u, p.z + sin(a) * k * .9 - .03), c: c.map((q) => q * (.80 + .20 * sin(a))) }; })); }
    this.grid(rows.map((q) => q.reverse()).reverse());
  }
  /** Round cord of two twisted plies. */
  cord(path, r, cols, turns, seg) {
    cols.forEach((col, k) => { const rows = []; for (let i = 0; i <= seg; i++) { const t = i / seg, p = path(t), d = path(min(1, t + .002)).sub(path(max(0, t - .002))).normalize(), s = v3().crossVectors(d, v3(0, 0, 1)).normalize(), q = v3().crossVectors(s, d), a = t * turns * 2 * PI + k * 2 * PI / cols.length, c = p.clone().addScaledVector(s, cos(a) * r * .52).addScaledVector(q, sin(a) * r * .52);
      rows.push(Array.from({ length: 9 }, (_, j) => { const b = -j / 8 * 2 * PI; return { p: c.clone().addScaledVector(s, cos(b) * r * .58).addScaledVector(q, sin(b) * r * .58), c: col.map((v) => v * (.9 + .1 * sin(j * 3 + i * .9))) }; })); } this.grid(rows); });
  }
  geo() { const g = new T.BufferGeometry(); for (const [k, a] of [["position", this.p], ["normal", this.n], ["color", this.c]]) g.setAttribute(k, new T.Float32BufferAttribute(a, 3)); g.setIndex(this.i); return g; }
}
const spline = (pts, closed) => { const c = new T.CatmullRomCurve3(pts.map(([x, y, z = 0]) => v3(x, -y, z)), closed); return (t) => c.getPoint(t); };
const prof = (t) => pow(sin(PI * (.10 + .68 * pow(max(0, t), 1.1))), .9);
const TH = .155, jit = (c, k = .09) => { const q = 1 + rr(-k, k); return c.map((v) => v * q); }; // TH: half the width of a strand

/** Long-and-short stitch: rows of strands that run along the petal, each row a tone lighter, ends uneven. */
const petal = (m, cx, cy, a, len, wid, cols, z, o = {}) => {
  const bend = rr(-.16, .16), notch = o.notch ?? rr(0, .08), ph = R() * 6, A = v3(cos(a), sin(a)), S = v3(-sin(a), cos(a)), r0 = o.r0 ?? .10;
  const at = (u, t) => { const edge = 1 - notch * exp(-pow(u * 3.2, 2)) - .30 * (1 - sqrt(1 - .96 * u * u)) + .02 * sin(u * 9 + ph), L = len * (r0 + (1 - r0) * t * edge), w = wid * .5 * prof(t), x = u * w + bend * len * t * t;
    return v3(cx, cy).addScaledVector(A, L).addScaledVector(S, x).setZ(z + .12 + .85 * (1 - u * u) * pow(sin(PI * min(1, .12 + .82 * t)), .8) * min(1, wid / 8)); };
  const rows = o.rows ?? [[0, .46], [.24, .74], [.52, 1]];
  rows.forEach(([a0, b0], k) => { const mid = (a0 + b0) / 2, w = wid * .5 * prof(min(.62, b0)), n = Math.ceil(2 * w / (TH * (k ? 1.45 : 1.7)));
    for (const ord of [0, 1]) for (let i = ord; i <= n; i += 2) { const u = (i / n * 2 - 1) * .985 + rr(-.3, .3) / n, s0 = k ? a0 + rr(-.10, .10) : a0, s1 = k === rows.length - 1 ? 1 : b0 + rr(-.11, .10), base = jit(ramp(cols, mid + rr(-.06, .06) + .10 * abs(u))), lift = k * .05 + rr(0, .05);
      m.stitch((t) => { const q = at(u, s0 + (s1 - s0) * t); q.z += lift + .16 * sin(PI * t) - .12; return q; }, TH * rr(.9, 1.1), (t) => mixc(base, ramp(cols, s1), t * .35), 8); } });
};
/** Split satin stitch: strands slant from the vein to both edges. */
const leaf = (m, x, y, a, len, wid, cols, z = 0) => {
  const bend = rr(-.22, .22), axis = (t) => v3(x + cos(a) * len * t - sin(a) * bend * len * t * t, y + sin(a) * len * t + cos(a) * bend * len * t * t), n = Math.ceil(len / (TH * 1.55));
  for (const s of [-1, 1]) for (let i = 0; i < n; i++) { const t0 = i / n * .96 + rr(-.1, .1) / n, t1 = min(1, t0 + .17 * (1 - t0 * .55)), w = wid * .5 * pow(sin(PI * pow(.03 + .95 * t1, .72)), .85), p = axis(t0), q = axis(t1), d = axis(min(1, t1 + .02)).sub(axis(t1 - .02)).normalize(), e = q.clone().add(v3(-d.y * s * w, d.x * s * w)), c = jit(ramp(cols, t0 * .75 + (s > 0 ? .25 : 0) + rr(-.05, .05)), .07);
    m.stitch((t) => p.clone().lerp(e, t).setZ(z + .05 + .62 * sin(PI * (.10 + .86 * t)) * min(1, w / 1.5)), TH, c, 6); }
  for (let i = 0; i < len / 1.1; i++) { const t = i / (len / 1.1) * .9; m.stitch((q) => axis(min(1, t + q * 1.5 / len)).setZ(z + .16 + .2 * sin(PI * q)), TH * .8, jit(mixc(cols[0], [0, 0, 0], .25)), 5); }
};
/** Stem stitch: short overlapping strands along a line. */
const stem = (m, pts, cols, w = .5) => { const c = spline(pts); let L = 0; for (let i = 0; i < 80; i++) L += c((i + 1) / 80).distanceTo(c(i / 80)); const n = Math.ceil(L / .62); for (let i = 0; i < n; i++) { const t = i / n, t2 = min(1, t + 2.3 / L), p = c(t), q = c(t2), d = q.clone().sub(p).normalize(); m.stitch((k) => p.clone().lerp(q, k).add(v3(-d.y, d.x).multiplyScalar(w * (k - .5))).setZ(.08 + .32 * sin(PI * k)), TH * 1.15, jit(ramp(cols, R())), 6); } return c; };
/** French knot: a strand wound twice round the needle. */
const knot = (m, x, y, r, col, z = 0) => { const a0 = R() * 6.3, tl = rr(-.3, .3); for (let k = 0; k < 2; k++) m.stitch((t) => { const a = a0 + t * 6.6 + k * 2; return v3(x + cos(a) * r * (.62 - k * .22), y + sin(a) * r * (.62 - k * .22) , z + r * (.45 + k * .42) + sin(a + tl) * r * .16); }, r * .44, jit(col, .12), 16); };

const PAL = { madder: [[.16, .008, .014], [.34, .018, .020], [.60, .050, .030], [.82, .150, .065], [.92, .33, .17]], apricot: [[.50, .07, .02], [.84, .22, .06], [.93, .42, .16], [.95, .63, .36]], ivory: [[.55, .28, .09], [.80, .60, .33], [.88, .79, .60], [.92, .87, .75]], blue: [[.05, .13, .32], [.14, .31, .56], [.33, .53, .74], [.60, .75, .86]], sage: [[.045, .105, .060], [.11, .21, .10], [.24, .36, .17], [.42, .50, .27]], teal: [[.012, .075, .080], [.03, .17, .16], [.10, .31, .28], [.24, .46, .40]], gold: [.80, .47, .10] };

export async function draw(W, N) {
  const H = W * 2, renderer = new T.WebGLRenderer({ preserveDrawingBuffer: true }); renderer.setSize(W, H); renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFShadowMap; renderer.toneMapping = T.NoToneMapping;
  const scene = new T.Scene(), D = 600, cam = new T.PerspectiveCamera(2 * Math.atan(100 / D) * 180 / PI, .5, 400, 800), silk = new Mesh(), cordM = new Mesh();

  const flower = (x, Y, r, cols, n, turn, inner) => { const y = -Y; for (const odd of [0, 1]) for (let i = odd; i < n; i += 2) petal(silk, x, y, turn + (i + rr(-.08, .08)) / n * 2 * PI, r * rr(.93, 1.06), r * (n > 6 ? .78 : .98) * rr(.94, 1.06), cols, odd * .5);
    if (inner) for (let i = 0; i < inner.n; i++) petal(silk, x, y, turn + .35 + (i + rr(-.08, .08)) / inner.n * 2 * PI, r * inner.r * rr(.92, 1.06), r * inner.r * .86, inner.cols, 1.0 + (i % 2) * .35, { rows: [[0, .6], [.35, 1]] });
    const c = r * (inner ? .17 : .15), z = inner ? 1.7 : .8; for (let i = 0; i < 26; i++) { const q = sqrt(i / 26) * c, a = i * 2.4; knot(silk, x + cos(a) * q, y + sin(a) * q, r > 9 ? .56 : .42, i % 5 ? PAL.gold : [.45, .16, .03], z); }
    if (r > 7) for (let i = 0; i < n * 3; i++) { const a = turn + i / n / 3 * 6.283 + rr(-.06, .06), l = c * rr(1.7, 2.3); silk.stitch((t) => v3(x + cos(a) * (c * .9 + (l - c * .9) * t), y + sin(a) * (c * .9 + (l - c * .9) * t), z + .25 + .3 * sin(PI * t)), TH * .6, PAL.gold, 5); knot(silk, x + cos(a) * l, y + sin(a) * l, .3, PAL.gold, z); } };
  const small = (x, Y, r, cols, turn) => { for (let i = 0; i < 5; i++) petal(silk, x, -Y, turn + i / 5 * 2 * PI, r, r * .92, cols, (i % 2) * .2, { rows: [[0, 1], [.45, 1]], notch: .12 }); for (let i = 0; i < 6; i++) knot(silk, x + cos(i * 1.05) * r * .13 * (i > 0), -Y + sin(i * 1.05) * r * .13 * (i > 0), .36, PAL.gold, .5); };
  const bud = (x, Y, a, r, cols) => { for (const d of [-.42, .42, 0]) petal(silk, x, -Y, a + d, r * (d ? .88 : 1), r * .52, cols, d ? 0 : .35, { rows: [[0, .6], [.35, 1]], notch: 0, r0: 0 }); for (const d of [-.75, .75, 0]) leaf(silk, x - cos(a) * r * .12, -Y - sin(a) * r * .12, a + d, r * .52, r * .2, PAL.sage, .5); };
  const sprig = (pts, k, cols) => { const c = stem(silk, pts, [PAL.gold, [.55, .30, .07]], .12); for (let i = 1; i <= k; i++) { const t = i / k, p = c(t), q = c(max(0, t - .03)), a = Math.atan2(p.y - q.y, p.x - q.x); for (const s of i === k ? [0] : [-1, 1]) { const b = a + s * .85, l = i === k ? .6 : 2.1 - t; silk.stitch((u) => v3(p.x + cos(b) * l * u, p.y + sin(b) * l * u, .1 + .2 * sin(PI * u)), TH * .7, PAL.gold, 5); knot(silk, p.x + cos(b) * (l + .3), p.y + sin(b) * (l + .3), .46, cols[i % cols.length], .05); } } };

  // --- the spray: in from the top left corner, along the top, and down the left edge -----------------------------
  const g1 = [PAL.sage[1], PAL.sage[2], PAL.teal[2]];
  stem(silk, [[25, 27], [36, 23], [48, 20], [58, 17], [74, 13], [90, 10], [103, 9]], g1); stem(silk, [[25, 27], [16, 42], [9, 58], [8.5, 74], [11, 90], [9.5, 104], [11, 114]], g1); stem(silk, [[9, 60], [14, 62], [17.5, 66]], g1, .3); stem(silk, [[10.5, 88], [6, 92], [4.5, 97]], g1, .3); stem(silk, [[36, 23], [42, 30], [45, 37]], g1, .3); stem(silk, [[70, 14], [76, 20], [79, 27]], g1, .3);
  for (const [x, y, deg, l, w, c] of [[36, 33, -28, 15, 5.4, "teal"], [34, 38, -62, 13, 4.8, "sage"], [12, 39, -125, 13, 5, "teal"], [37, 9, 128, 8, 3.8, "sage"], [43, 9, -52, 9, 4, "teal"], [66, 24, -40, 12, 4.6, "sage"], [71, 13, 118, 9, 4, "teal"], [53, 25, -72, 11, 4.4, "teal"], [9, 15, 160, 12, 5, "sage"], [24, 10, 100, 11, 4.6, "teal"], [80, 13, -22, 12, 4.4, "sage"],
    [9.5, 56, -25, 11, 4.2, "sage"], [8.5, 64, -150, 9, 4, "teal"], [8.5, 74, -38, 12, 4.4, "teal"], [9, 79, -140, 9, 4, "sage"], [11, 91, -32, 11.5, 4.2, "sage"], [10.3, 97, -152, 9.5, 3.8, "teal"], [9.7, 103, -40, 10, 3.8, "teal"]]) leaf(silk, x, -y, deg * PI / 180, l, w, PAL[c]);
  sprig([[40, 27.5], [46, 29.5], [51, 36], [52, 44]], 6, [PAL.ivory[2], PAL.apricot[2]]); sprig([[80, 12], [88, 21], [92, 32]], 7, [PAL.ivory[2], PAL.blue[2]]); sprig([[14, 46], [22, 50], [25, 57]], 6, [PAL.ivory[2], PAL.blue[2]]); sprig([[11, 84], [18, 82], [22, 77]], 5, [PAL.apricot[2], PAL.ivory[2]]); sprig([[47, 20.3], [46, 12], [47, 7], [52, 2]], 6, [PAL.ivory[2], PAL.apricot[2]]); sprig([[10, 108], [16, 109], [21, 106]], 4, [PAL.ivory[2], PAL.blue[2]]);
  bud(45, 37, -66 * PI / 180, 8, PAL.apricot); bud(79, 27, -62 * PI / 180, 7.5, PAL.madder); bud(17.5, 66, -38 * PI / 180, 7, PAL.ivory); bud(4.5, 97, -115 * PI / 180, 6.5, PAL.apricot);
  flower(25, 26, 17, PAL.madder, 8, .2, { n: 6, r: .60, cols: PAL.apricot }); flower(60, 15, 11.5, PAL.ivory, 7, .5); flower(91, 6, 11, PAL.apricot, 7, .1);
  small(40, 7, 4.6, PAL.blue, .4); small(75, 4, 4.2, PAL.blue, 1.1); small(7, 51, 4.8, PAL.blue, .2); small(8.5, 85, 4.4, PAL.apricot, .9); small(5, 7, 5, PAL.ivory, .5);

  // --- the two thread ends: each leaves the cloth at the stem, both close into one ring, tied in a bow ---------------
  const C = [29, 148], RR = 18.6, rose = [[.93, .36, .17], [.72, .20, .08]], ivo = [[.93, .86, .68], [.74, .60, .38]];
  const ringPt = (a, off) => [C[0] + cos(a) * (RR + off), C[1] - sin(a) * (RR + off)], top = PI * .62, K = ringPt(top, 0);
  const go = (pts, n = 900, turns = 1) => { let L = 0; const c = spline(pts); for (let i = 0; i < 200; i++) L += c((i + 1) / 200).distanceTo(c(i / 200)); return { c, L }; };
  const cord = (pts, cols) => { const { c, L } = go(pts); cordM.cord(c, .40, cols, L / 1.5, Math.ceil(L * 5)); return c; };
  const ring = (ph) => Array.from({ length: 50 }, (_, i) => { const a = top - .05 - i / 49 * (2 * PI - .1), q = ringPt(a, .46 * cos(a * 13 + ph)); return [...q, .75 + .42 * sin(a * 13 + ph)]; });
  cord([[11, 112.5, -.2], [10, 116, .7], [7.5, 120, .6], [11, 124.5, .6], [18, 126, .9], [K[0] - 1, K[1] - .2, 1.3], ...ring(0), [K[0] + .4, K[1], 1.5]], rose);
  cord([[9.6, 111, -.2], [13.5, 115, .7], [17.5, 118.5, .6], [15.5, 123, .6], [K[0] - 2.5, K[1] - 3, 1.2], [K[0], K[1] - .5, 1.6], ...ring(PI), [K[0] - .5, K[1] + .3, 1.5]], ivo);
  const [kx, ky] = K; // bow
  cord([[kx, ky, 1.5], [kx - 3, ky - 4.2, 2], [kx - 8, ky - 5.6, 1.6], [kx - 9.4, ky - 2.4, 1.1], [kx - 5.6, ky + .2, 1.5], [kx + .2, ky + .3, 2]], rose); cord([[kx, ky, 1.6], [kx + 3.4, ky - 5.2, 2.1], [kx + 8.6, ky - 7.2, 1.7], [kx + 10.4, ky - 4, 1.2], [kx + 6, ky - .8, 1.6], [kx - .2, ky + .1, 2]], ivo);
  cord([[kx, ky, 1.7], [kx - 1.6, ky + 3, 1.2], [kx - .6, ky + 6.4, .6], [kx - 2.6, ky + 9.4, .5]], ivo); cord([[kx, ky, 1.7], [kx + 2.6, ky + 2.2, 1.2], [kx + 3.6, ky + 5, .6], [kx + 6.4, ky + 7, .5]], rose);
  for (const [o, cs] of [[-.55, rose], [.3, ivo]]) cord(Array.from({ length: 16 }, (_, i) => { const a = i / 15 * 2 * PI + 2; return [kx + o + cos(a) * .55 + .25 * sin(a), ky + sin(a) * 1.35, 1.7 + cos(a + .6) * .95]; }), cs);
  for (const [x, y, a, cs] of [[kx - 2.6, ky + 9.4, -2.2, ivo], [kx + 6.4, ky + 7, -.6, rose]]) for (let i = 0; i < 16; i++) { const b = a + rr(-.45, .45), l = rr(1.2, 2.4); cordM.stitch((t) => v3(x + cos(b) * l * t, -y + sin(b) * l * t + .5 * t * t * rr(-.1, .1), .5 - .35 * t), .06, jit(cs[0]), 5); }

  const mat = (o) => new T.MeshPhysicalMaterial({ vertexColors: true, side: T.DoubleSide, ...o }), add = (m, t, cast = true) => { const x = new T.Mesh(m.geo(), t); x.castShadow = cast; x.receiveShadow = true; scene.add(x); };
  add(silk, mat({ roughness: .25, ior: 1.75, envMapIntensity: 1.6 })); add(cordM, mat({ roughness: .42, ior: 1.55, envMapIntensity: .9 }));

  // --- navy dupion silk: folds from geometry, slubs and weave from a procedural bump --------------------------------
  const cloth = new Mesh(); cloth.grid(Array.from({ length: 401 }, (_, i) => Array.from({ length: 221 }, (_, j) => ({ p: v3(-5 + j * .5, -203 + i * .52, 0), c: [1, 1, 1] }))));
  const cg = cloth.geo(); cg.computeVertexNormals(); const silkMat = new T.MeshPhysicalMaterial({ color: new T.Color(.0060, .0140, .058), roughness: .40, sheen: 1, sheenRoughness: .42, sheenColor: new T.Color(.026, .052, .17), envMapIntensity: .8 });
  silkMat.onBeforeCompile = (s) => { s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec2 wp;").replace("#include <begin_vertex>", "#include <begin_vertex>\nwp=position.xy;");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>
      varying vec2 wp; float h2(vec2 q){ vec3 p=fract(vec3(q.xyx)*.1031); p+=dot(p,p.yzx+33.33); return fract((p.x+p.y)*p.z); } float n2(vec2 q){ vec2 i=floor(q),f=fract(q); f=f*f*(3.-2.*f); return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y); }
      float bumpS(vec2 p){ float slub=smoothstep(.62,.95,n2(vec2(p.x*.055,p.y*1.9)))*n2(vec2(p.x*.5,p.y*5.)); return .10*slub+.045*n2(vec2(p.x*.16,p.y*6.))+.030*n2(vec2(p.x*6.,p.y*.3))+.022*n2(p*vec2(4.,7.)); }`)
      .replace("#include <normal_fragment_maps>", "#include <normal_fragment_maps>\nfloat e=.06, b0=bumpS(wp); normal=normalize(normal-vec3((bumpS(wp+vec2(e,0.))-b0)/e,(bumpS(wp+vec2(0.,e))-b0)/e,0.)*.42);")
      .replace("#include <color_fragment>", "#include <color_fragment>\ndiffuseColor.rgb*=.82+.40*n2(vec2(wp.x*.08,wp.y*3.2))*n2(vec2(wp.x*.3+9.,wp.y*8.))+.16*n2(wp*vec2(7.,.4));"); };
  const cm = new T.Mesh(cg, silkMat); cm.receiveShadow = cm.castShadow = true; scene.add(cm);

  { const e = new T.Scene(), q = (w, h, x, y, z, c) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(...c), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); e.add(m); };
    e.background = new T.Color(.05, .055, .075); q(9, 9, -9, 8, 7, [3.2, 2.9, 2.5]); q(3, 14, 12, 0, 4, [.5, .6, .9]); q(20, 3, 0, -11, 5, [.35, .3, .3]); scene.environment = new T.PMREMGenerator(renderer).fromScene(e, .03).texture; }
  const sun = new T.DirectionalLight(0xffffff, 1); sun.castShadow = true; sun.shadow.mapSize.set(4096, 4096); sun.shadow.bias = -.0004; sun.shadow.normalBias = .035; Object.assign(sun.shadow.camera, { left: -80, right: 80, top: 108, bottom: -108, near: 1, far: 320 }); sun.target.position.set(50, -100, 0); scene.add(sun, sun.target);

  const rt = new T.WebGLRenderTarget(W, H, { type: T.HalfFloatType }), acc = new T.WebGLRenderTarget(W, H, { type: T.FloatType, depthBuffer: false });
  const quad = (fs, u, o = {}) => { const s = new T.Scene(); s.add(new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ uniforms: u, depthTest: false, depthWrite: false, vertexShader: "varying vec2 uv2; void main(){ uv2=uv; gl_Position=vec4(position.xy,0.,1.); }", fragmentShader: fs, ...o }))); return s; }, oc = new T.Camera();
  const sum = quad("uniform sampler2D t; varying vec2 uv2; void main(){ gl_FragColor=vec4(min(texture2D(t,uv2).rgb,vec3(3.)),1.); }", { t: { value: rt.texture } }, { blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneFactor, transparent: true });
  const t0 = performance.now(), hal = (i, b) => { let f = 1, r = 0; while (i) { f /= b; r += f * (i % b); i = Math.floor(i / b); } return r; };
  cam.position.set(50, -100, D); renderer.setRenderTarget(acc); renderer.clear();
  for (let i = 0; i < N; i++) {
    const a = hal(i + 1, 2), b = hal(i + 1, 3), key = i % 2, d = key ? v3(-.80 + .22 * (a - .5), .82 + .22 * (b - .5), .78) : v3(cos(a * 6.283) * sqrt(b), sin(a * 6.283) * sqrt(b), sqrt(1 - b * .9));
    sun.position.copy(sun.target.position).addScaledVector(d.normalize(), 160); sun.color.setRGB(...(key ? [1.06, 1, .90] : [.72, .80, 1])); sun.intensity = key ? 3.5 : 1.15;
    cam.setViewOffset(W, H, hal(i + 1, 5) - .5, hal(i + 1, 7) - .5, W, H);
    renderer.autoClear = true; renderer.setRenderTarget(rt); renderer.render(scene, cam); renderer.autoClear = false; renderer.setRenderTarget(acc); renderer.render(sum, oc);
    if (i % 4 === 3) { renderer.readRenderTargetPixels(acc, 0, 0, 1, 1, new Float32Array(4)); await new Promise((r) => setTimeout(r)); } }
  renderer.setRenderTarget(null);
  renderer.render(quad(`uniform sampler2D t; uniform float n; varying vec2 uv2; float h(vec2 q){ vec3 p=fract(vec3(q.xyx)*.1031); p+=dot(p,p.yzx+33.33); return fract((p.x+p.y)*p.z); }
    void main(){ vec3 c=texture2D(t,uv2).rgb/n*1.05; c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14); c=pow(clamp(c,0.,1.),vec3(1./2.2)); vec2 q=gl_FragCoord.xy; c+=(h(q)+h(q+71.)-1.)*.012; vec2 v=uv2-vec2(.45,.55); c*=1.-.45*dot(v,v); gl_FragColor=vec4(c,1.); }`, { t: { value: acc.texture }, n: { value: N } }), oc);
  console.log("frames", N, Math.round(performance.now() - t0), "ms, stitches mesh", silk.p.length / 3, "gl", renderer.getContext().getError());
  return renderer.domElement.toDataURL("image/png");
}
