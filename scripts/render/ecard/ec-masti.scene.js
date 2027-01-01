/* A page of a pop-art comic, printed the old way: flat colour and Ben-Day dots on one plate, black brush ink on another, the two a little
   out of register, on cheap paper. Units: 1 = 1% of the card width, y down. Light from the upper left. */
let sd = 5; const rnd = () => ((sd = (sd * 16807) % 2147483647) / 2147483647), rr = (a, b) => a + (b - a) * rnd(), cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), sm = (a, b, x) => { x = cl((x - a) / (b - a)); return x * x * (3 - 2 * x); };
const W = DRAFT ? 1080 : 2160, H = W * 2, K = W / 100;
const layer = () => { const c = Object.assign(document.createElement("canvas"), { width: W, height: H }), g = c.getContext("2d"); g.scale(K, K); g.lineCap = g.lineJoin = "round"; return g; };
const C = layer(), I = layer(); // colour plate, ink plate
const INK = "#17120f", PAPER = "#fff8e8", YEL = "#ffd023", RED = "#ea2f4b", PINK = "#ff6f91", CY = "#25a9cf", CYL = "#8fdcea", NAVY = "#123f6b", ORG = "#f58a1f";
const P = (pts, close = true, t = 1 / 6) => { const p = new Path2D(), n = pts.length, at = (i) => pts[close ? (i + n) % n : cl(i, 0, n - 1)]; p.moveTo(pts[0][0], pts[0][1]); for (let i = 0; i < (close ? n : n - 1); i++) { const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2), u = b[2] ? 0 : t, v = c[2] ? 0 : t; p.bezierCurveTo(b[0] + (c[0] - a[0]) * u, b[1] + (c[1] - a[1]) * u, c[0] - (d[0] - b[0]) * v, c[1] - (d[1] - b[1]) * v, c[0], c[1]); } if (close) p.closePath(); return p; };
const poly = (pts) => { const p = new Path2D(); pts.forEach((q, i) => p[i ? "lineTo" : "moveTo"](q[0], q[1])); p.closePath(); return p; };
const ell = (x, y, a, b, r = 0, s = 0, e = 7) => { const p = new Path2D(); p.ellipse(x, y, a, b, r, s, Math.min(e, s + 6.2832)); return p; };
const both = (f) => { f(C); f(I); }, turn = (x, y, a, s, f) => { both((g) => { g.save(); g.translate(x, y); g.rotate(a); g.scale(s, s); }); f(); both((g) => g.restore()); };
const fill = (p, c) => { C.fillStyle = c; C.fill(p); }, knock = (p) => { I.save(); I.globalCompositeOperation = "destination-out"; I.fill(p); I.restore(); };
const ink = (p) => { I.fillStyle = INK; I.fill(p); }, line = (p, w, heavy = 0) => { I.strokeStyle = INK; I.lineWidth = w; I.stroke(p); if (heavy) { I.save(); I.translate(heavy, heavy); I.stroke(p); I.restore(); } };
/* one brush stroke: thin where the brush lands and lifts */
function brush(pts, w, g = I, c = INK, a0 = .12, a1 = .12) { const n = 40, M = pts.length - 1, at = (t) => { const s = t * M, i = Math.min(M - 1, s | 0), u = s - i, q = (k) => pts[cl(k, 0, M)], [a, b, d, e] = [q(i - 1), q(i), q(i + 1), q(i + 2)]; return [0, 1].map((k) => .5 * (2 * b[k] + (d[k] - a[k]) * u + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * u * u + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * u * u * u)); }, L = [], R = [];
  for (let i = 0; i <= n; i++) { const t = i / n, p = at(t), q = at(Math.min(1, t + .01)), o = at(Math.max(0, t - .01)), a = Math.atan2(q[1] - o[1], q[0] - o[0]), h = w / 2 * (a0 + (1 - a0) * sm(0, .35, t)) * (a1 + (1 - a1) * sm(0, .5, 1 - t)); L.push([p[0] - Math.sin(a) * h, p[1] + Math.cos(a) * h]); R.unshift([p[0] + Math.sin(a) * h, p[1] - Math.cos(a) * h]); } g.fillStyle = c; g.fill(poly([...L, ...R])); }
/* Ben-Day dots on a staggered grid that stays the same for the whole page; size(x, y) 0..1 */
function dots(clip, c, step, size, box = [0, 0, 100, 200], g = C) { g.save(); if (clip) g.clip(clip); const m = g.getTransform().inverse(); g.fillStyle = c; g.beginPath(); const s = step / Math.SQRT2; for (let j = Math.floor(box[1] / s); j * s < box[3]; j++) for (let i = Math.floor(box[0] / step); i * step < box[2]; i++) { const X = (i + (j & 1) / 2) * step, Y = j * s, v = Math.min(.68, size(X, Y)); if (v <= .05) continue; const q = m.transformPoint(new DOMPoint(X * K, Y * K)), r = Math.sqrt(v) * step * .52 / Math.hypot(m.a, m.b) / K; g.moveTo(q.x + r, q.y); g.arc(q.x, q.y, r, 0, 6.3); } g.fill(); g.restore(); }

/* ---- three panels with slanted gutters ---- */
const G1 = [[-2, 92], [102, 80]], G2 = [[-2, 134.5], [102, 145]], up = (l, d) => l.map(([x, y]) => [x, y + d]);
const p1 = poly([[-2, -2], [102, -2], ...up(G1, -.9).reverse()]), p2 = poly([...up(G1, .9), ...up(G2, -.9).reverse()]), p3 = poly([...up(G2, .9), [102, 202], [-2, 202]]);
fill(poly([[-1, -1], [101, -1], [101, 201], [-1, 201]]), PAPER);
fill(p1, CY); C.save(); C.clip(p1); const BX = 50, BY = 50; for (let i = 0; i < 26; i++) { const a = i / 26 * 6.2832 + .05, w = i % 3 ? .07 : .1; C.fillStyle = i % 2 ? CYL : PAPER; C.fill(poly([[BX, BY], [BX + 140 * Math.cos(a - w), BY + 140 * Math.sin(a - w)], [BX + 140 * Math.cos(a + w), BY + 140 * Math.sin(a + w)]])); } C.restore();
dots(p1, NAVY, 1.9, (x, y) => .55 * sm(44, 78, Math.hypot(x - BX, (y - BY) * 1.1)) , [0, 0, 100, 94]);
fill(p2, PINK); dots(p2, RED, 1.9, (x, y) => .2 + .6 * sm(40, 104, x * .55 + (y - 80)), [0, 78, 100, 147]);
fill(p3, YEL); dots(p3, ORG, 1.9, (x, y) => .08 + .7 * sm(146, 206, y + (50 - x) * .12), [0, 132, 100, 200]);
for (const p of [p1, p2, p3]) line(p, .8, .12);

/* ---- the burst behind the names ---- */
function burst(cx, cy, rx, ry, n, deep, seed) { const o = []; sd = seed; for (let i = 0; i < n; i++) { const a = i / n * 6.2832 + rr(-.05, .05), b = (i + .5) / n * 6.2832 + rr(-.03, .03), l = rr(.94, 1.1), d = deep * rr(.96, 1.03); o.push([cx + rx * l * Math.cos(a), cy + ry * l * Math.sin(a)], [cx + rx * d * Math.cos(b), cy + ry * d * Math.sin(b)]); } return o; }
{ const A = burst(50, 51, 51, 31, 22, .84, 77), a = poly(A), b = poly(burst(50, 51, 46, 26.5, 22, .88, 77)); const sh = poly(A.map(([x, y]) => [x + 1.3, y + 1.8])); ink(sh); knock(a); fill(a, RED); dots(a, "#a90f33", 1.9, (x, y) => .7 * sm(-.2, 1, (x - 50) / 60 + (y - 51) / 36), [0, 14, 100, 90]); line(a, .85, .1); knock(b); fill(b, YEL); dots(b, ORG, 1.9, (x, y) => .62 * sm(.55, 1.15, Math.hypot((x - 46) / 48, (y - 47) / 28)), [0, 14, 100, 90]); line(b, .45); }

/* ---- the ring ---- */
turn(82.5, 18.6, .2, 1.0, () => {
  const band = ell(0, 7, 10.2, 10.4), hole = ell(.3, 7.2, 7.7, 8.1), all = new Path2D(band); all.addPath(hole);
  I.save(); I.globalCompositeOperation = "destination-out"; I.fill(all, "evenodd"); I.restore(); C.fillStyle = YEL; C.fill(all, "evenodd");
  { const g = new Path2D(band); g.addPath(hole); C.save(); C.clip(g, "evenodd"); C.fillStyle = ORG; const q = ell(-1.1, 5.9, 9.4, 9.7), z = new Path2D(ell(0, 7, 12, 12)); z.addPath(q); C.fill(z, "evenodd"); C.restore(); }
  brush([[-8.9, 9.5], [-9, 5.5], [-7.4, 1.6]], 1.0, C, PAPER); brush([[3, 16.3], [6.4, 14], [8.2, 10.6]], .7, C, PAPER);
  line(band, .75, .12); line(hole, .55); brush([[-7.5, 9.4], [-5.2, 13.6], [-.6, 15.6], [4, 14.4]], 1.0); brush([[9.3, 4], [9.9, 7.6], [8.8, 11.6]], 1.1);
  const T = [[-8.6, -7.6], [-4.9, -12.2], [4.9, -12.2], [8.6, -7.6], [0, 1.6]], dia = poly(T), sh = poly(T.map(([x, y]) => [x + .8, y + .8])); ink(sh); knock(dia); fill(dia, "#dff6fa");
  const F = [[[-8.6, -7.6], [-4.9, -12.2], [-3.4, -7.6]], [[-4.9, -12.2], [0, -12.2], [-3.4, -7.6]], [[0, -12.2], [3.4, -7.6], [-3.4, -7.6]], [[0, -12.2], [4.9, -12.2], [3.4, -7.6]], [[4.9, -12.2], [8.6, -7.6], [3.4, -7.6]], [[-8.6, -7.6], [-3.4, -7.6], [0, 1.6]], [[-3.4, -7.6], [3.4, -7.6], [0, 1.6]], [[3.4, -7.6], [8.6, -7.6], [0, 1.6]]], col = [CYL, "#ffffff", "#dff6fa", CYL, CY, "#ffffff", CYL, CY];
  F.forEach((f, i) => { const p = poly(f); fill(p, col[i]); line(p, .32); }); const t3 = poly(F[7]); dots(t3, NAVY, 1.35, (x, y) => .55, [70, 0, 100, 30]); dots(poly(F[6]), CY, 1.35, () => .4, [70, 0, 100, 30]); dots(poly(F[4]), NAVY, 1.35, () => .3, [70, 0, 100, 30]);
  ink(poly([[7.4, -6.7], [8.6, -7.6], [0, 1.6], [-.2, .6]])); line(dia, .75, .1); for (const s of [-1, 1]) { const c = P([[s * 1.2, 1.4], [s * 4.1, -3.8], [s * 5.2, -3.4], [s * 2.6, 2.2]]); knock(c); fill(c, YEL); line(c, .45); }
});
for (const [a, r0, r1, w] of [[-2.95, 13, 17.5, .8], [-2.6, 13.2, 16.3, .6], [-2.25, 13.2, 18, .8], [-1.05, 12, 15.5, .7], [-.72, 12.6, 18, .9], [-.4, 13, 16, .6], [-.1, 12.2, 16.5, .75]]) { const cx = 84.5, cy = 11.7; brush([[cx + r0 * Math.cos(a), cy + r0 * .8 * Math.sin(a)], [cx + r1 * Math.cos(a), cy + r1 * .8 * Math.sin(a)]], w * 1.3, I, INK, .9, .1); }

/* ---- two telephone receivers and the cord between them ---- */
function cord(S, r, c, hi, turns) { const N = turns * 46, at = (t) => { const s = t * (S.length - 1), i = Math.min(S.length - 2, s | 0), u = s - i, q = (k) => S[cl(k, 0, S.length - 1)], [a, b, d, e] = [q(i - 1), q(i), q(i + 1), q(i + 2)]; return [0, 1].map((k) => .5 * (2 * b[k] + (d[k] - a[k]) * u + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * u * u + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * u * u * u)); };
  const pt = (k) => { const t = cl(k / N), p = at(t), q = at(Math.min(1, t + .004)), o = at(Math.max(0, t - .004)), a = Math.atan2(q[1] - o[1], q[0] - o[0]), th = t * turns * 6.2832, e = sm(0, .03, t) * sm(0, .03, 1 - t), u = r * Math.cos(th) * e, v = r * .55 * Math.sin(th) * e; return [p[0] - Math.sin(a) * u + Math.cos(a) * v, p[1] + Math.cos(a) * u + Math.sin(a) * v]; };
  for (let k = 0; k < N; k += 2) { const q = new Path2D(), g = new Path2D(); for (let j = -1; j <= 3; j++) q[j < 0 ? "moveTo" : "lineTo"](...pt(k + j)); for (let j = -2; j <= 4; j++) g[j < -1 ? "moveTo" : "lineTo"](...pt(k + j)); I.lineCap = "butt"; line(q, 2.25); I.save(); I.globalCompositeOperation = "destination-out"; I.lineWidth = 1.25; I.stroke(g); I.restore(); I.lineCap = "round"; C.strokeStyle = c; C.lineWidth = 1.7; C.stroke(g); if (Math.cos(k / N * turns * 6.2832 + .9) < -.3) { C.strokeStyle = hi; C.lineWidth = .45; C.stroke(q); } } }
function receiver(c, dark, lite) { // lying flat, the two cups look down and a little towards us
  const top = [[-20, -3.2], [-17.6, -8.2], [-11, -11.6], [0, -13], [11, -11.6], [17.6, -8.2], [20, -3.2]], bot = [[11.4, -1.4], [9.6, -4.6], [5, -6.6], [0, -7.2], [-5, -6.6], [-9.6, -4.6], [-11.4, -1.4]], h = P([...top, [20, -.5], [11.4, .2, 1], ...bot, [-11.4, .2, 1], [-20, -.5]]);
  const cups = [-15.6, 15.6].map((cx) => ({ cx, side: P([[cx - 5.2, -2.6, 1], [cx - 6, .6], [cx - 8.2, 4.4], [cx - 8.4, 6.6, 1], [cx - 4.6, 9.4], [cx, 10.1], [cx + 4.6, 9.4], [cx + 8.4, 6.6, 1], [cx + 8.2, 4.4], [cx + 6, .6], [cx + 5.2, -2.6, 1]]), face: ell(cx, 7.1, 8.3, 3.5) }));
  // heavy cast line under everything
  I.save(); I.translate(1, 1.5); ink(h); cups.forEach((k) => { ink(k.side); ink(k.face); }); I.restore();
  knock(h); fill(h, c);
  C.save(); C.clip(h); C.fillStyle = dark; C.fill(P([[20, -4], [14, -8.4], [6, -9.6], [-4, -9.9], [-10, -8.4], [-14.5, -4.6], [-12, -3], [0, -5.6], [12, -3], [20, 2]])); C.restore();
  ink(P([[-11.6, -1.2, 1], [-9.8, -4.5], [-5, -6.5], [0, -7.1], [5, -6.5], [9.8, -4.5], [11.6, -1.2, 1], [10.4, -5.6], [5, -7.9], [0, -8.2], [-5, -7.6]])); // the black belly of the handle
  brush([[-17.4, -5.6], [-14.4, -8.9], [-8, -11], [-1, -11.7], [5, -11.5]], 1.25, C, lite); brush([[7.6, -11.1], [10.6, -10.4]], .9, C, lite, .7, .7);
  line(h, .85);
  for (const { cx, side, face } of cups) { knock(side); fill(side, c); C.save(); C.clip(side); C.fillStyle = dark; C.fill(P([[cx + 1.4, -4, 1], [cx + 2.2, 1], [cx + 3.4, 9, 1], [cx + 10, 9, 1], [cx + 9, -4, 1]])); C.restore();
    ink(P([[cx + 4.6, -2.4, 1], [cx + 5, .8], [cx + 6.9, 5.4], [cx + 8.4, 6.2, 1], [cx + 8.2, 4.4], [cx + 6, .6], [cx + 5.4, -2.4, 1]])); brush([[cx - 4, -.8], [cx - 4.7, 1.4], [cx - 6.2, 4.2]], 1.1, C, lite);
    line(side, .8); brush([[cx - 5.6, -.9], [cx - 1, .3], [cx + 3.4, .1], [cx + 5.4, -.8]], .55); knock(face); fill(face, dark); const inn = ell(cx, 7.3, 6.6, 2.55); line(face, .7); fill(inn, c); line(inn, .4);
    for (let j = -2; j <= 2; j++) for (let i = -4; i <= 4; i++) { const u = (i + (j & 1) / 2) * 1.25, v = j * .82; if ((u / 5.7) ** 2 + (v / 2.1) ** 2 < 1) ink(ell(cx + u, 7.35 + v, .36, .2)); } }
  // collar of the cord
  const k = P([[-22.6, -4.8, 1], [-19.4, -5.4, 1], [-19, -1.4, 1], [-22.4, -1.6, 1]], true, 0); knock(k); fill(k, lite); line(k, .6);
}
cord([[4.5, 113.5], [-1, 119], [3, 128], [14, 130.5], [30, 131], [48, 136], [62, 146], [74, 149], [86, 153], [95.5, 161], [97, 170], [91, 173.5]], 1.9, RED, "#ffb3c0", 46);
turn(17.5, 105, -.62, .74, () => receiver(YEL, ORG, "#fff6c9"));
turn(82, 163.5, .56, .74, () => { both((g) => g.scale(-1, 1)); receiver(CY, NAVY, "#d7f5fb"); });

/* ---- print: paper tooth, patchy ink, plates out of register ---- */
const out = Object.assign(document.createElement("canvas"), { width: W, height: H, id: "c" }), o = out.getContext("2d"); document.body.append(out);
o.fillStyle = PAPER; o.fillRect(0, 0, W, H); o.globalCompositeOperation = "multiply"; o.drawImage(C.canvas, -.22 * K, .16 * K); o.globalCompositeOperation = "source-over"; o.drawImage(I.canvas, 0, 0);
for (let y = 0; y < H; y += 540) { const h = Math.min(540, H - y), d = o.getImageData(0, y, W, h), a = d.data; for (let i = 0; i < a.length; i += 4) { const X = (i / 4) % W, Y = y + ((i / 4 / W) | 0), n = (Math.random() + Math.random() - 1) * 7 + 3.2 * Math.sin(X * .0061 * 1080 / W + Math.sin(Y * .004 * 1080 / W) * 2) , dark = a[i] + a[i + 1] + a[i + 2] < 160 ? .55 : 1; a[i] = a[i] * .985 + n * dark + 3; a[i + 1] = a[i + 1] * .98 + n * dark + 3; a[i + 2] = a[i + 2] * .96 + n * dark + 5; } o.putImageData(d, 0, y); }
window.done = 1;
