/* A collage of torn and cut paper: a washi moon in torn slate layers, a champa (plumeria) bough, two red-whiskered bulbuls
   (black pointed crest, white cheek with a red spot, white breast, dark spur at the shoulder, brown back, red vent, white-tipped tail).
   Every piece is cut out, shaded as if it curled a little, and throws its own shadow down and to the right. Units: 1 = 1% of the card width. */
let sd = 77; const rnd = () => ((sd = (sd * 16807) % 2147483647) / 2147483647), rr = (a, b) => a + (b - a) * rnd(), cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, t) => a + (b - a) * t, sm = (a, b, x) => { x = cl((x - a) / (b - a)); return x * x * (3 - 2 * x); };
const hx = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)), mc = (a, b, t) => a.map((v, i) => mix(v, b[i], cl(t))), css = (c, a = 1) => `rgba(${c.map((v) => cl(v, 0, 255) | 0).join()},${a})`, jit = (c, j) => { const k = rr(-j, j); return c.map((v) => v + k); };
const W = DRAFT ? 1080 : 1800, H = W * 2, U = W / 100, cv = Object.assign(document.createElement("canvas"), { width: W, height: H, id: "c" }); document.body.append(cv); const x = cv.getContext("2d", { willReadFrequently: true }); x.scale(U, U); x.lineCap = x.lineJoin = "round";
/* smooth closed curve through points; a third value marks a sharp corner */
function path(P) { const p = new Path2D(), n = P.length; p.moveTo(P[0][0], P[0][1]); for (let i = 0; i < n; i++) { const a = P[(i + n - 1) % n], b = P[i], c = P[(i + 1) % n], d = P[(i + 2) % n], kb = b[2] ? 0 : 1 / 6, kc = c[2] ? 0 : 1 / 6; p.bezierCurveTo(b[0] + (c[0] - a[0]) * kb, b[1] + (c[1] - a[1]) * kb, c[0] - (d[0] - b[0]) * kc, c[1] - (d[1] - b[1]) * kc, c[0], c[1]); } p.closePath(); return p; }
const bz = (P, t) => { const u = 1 - t; return [0, 1].map((k) => u * u * u * P[0][k] + 3 * u * u * t * P[1][k] + 3 * u * t * t * P[2][k] + t * t * t * P[3][k]); }, bt = (P, t) => { const a = bz(P, Math.max(0, t - .01)), b = bz(P, Math.min(1, t + .01)); return Math.atan2(b[1] - a[1], b[0] - a[0]); };
const inside = (p, f) => { x.save(); x.clip(p); f(); x.restore(); };
const shade = (d, b, a = .4) => { x.shadowColor = `rgba(18,22,34,${a})`; x.shadowBlur = b * U; x.shadowOffsetX = d * .62 * U; x.shadowOffsetY = d * U; }, flat = () => { x.shadowColor = "transparent"; };
const piece = (p, fill, d = .3, b = .5, a = .42) => { shade(d, b, a); x.fillStyle = fill; x.fill(p); flat(); };
const line = (pts, w, c) => { x.lineWidth = w; x.strokeStyle = c; x.beginPath(); pts.forEach((q, i) => (i ? x.lineTo(q[0], q[1]) : x.moveTo(q[0], q[1]))); x.stroke(); };

/* ---- torn paper: colour on top, the white core of the sheet showing along the tear ---- */
function wob(n) { const k = Array.from({ length: n }, (_, i) => [i + 2, rr(0, 6.3), rr(.4, 1) / (i + 2) ** .8]); return (a) => k.reduce((s, [f, p, m]) => s + Math.sin(a * f + p) * m, 0); }
function torn(cx, cy, r, amp, core, col, sh) { const big = wob(9), rag = wob(9), N = 900, O = [], I = []; for (let i = 0; i < N; i++) { const a = i / N * Math.PI * 2, q = r + big(a) * amp, e = .55 + .5 * Math.abs(rag(a * 5)) * core + rr(0, .16), o = rr(-.09, .09); O.push([cx + Math.cos(a) * (q + o), cy + Math.sin(a) * (q + o)]); I.push([cx + Math.cos(a) * (q - e), cy + Math.sin(a) * (q - e)]); }
  const po = path(O), pi = path(I); piece(po, css(mc(col, [255, 252, 244], .72)), sh, sh * 1.6, .5); inside(po, () => { for (let i = 0; i < 900; i++) { const a = rr(0, 6.3), q = r + big(a) * amp - rr(0, 1), b = a + rr(-1, 1); line([[cx + Math.cos(a) * q, cy + Math.sin(a) * q], [cx + Math.cos(a) * q + Math.cos(b) * .7, cy + Math.sin(a) * q + Math.sin(b) * .7]], .05, `rgba(60,66,80,${rr(.05, .2)})`); } });
  x.fillStyle = css(col); x.fill(pi); return pi; }
function fibres(n, box, c, a, L = 3) { for (let i = 0; i < n; i++) { let px = rr(box[0], box[2]), py = rr(box[1], box[3]), d = rr(0, 6.3); const q = [[px, py]], k = rr(-.5, .5), l = rr(.3, 1) * L / 6; for (let j = 0; j < 6; j++) { d += k * .5 + rr(-.12, .12); px += Math.cos(d) * l; py += Math.sin(d) * l; q.push([px, py]); } line(q, rr(.04, .1), css(c, a * rr(.3, 1))); } }
const wash = (n, box, c, a) => { for (let i = 0; i < n; i++) { const px = rr(box[0], box[2]), py = rr(box[1], box[3]), r = rr(5, 16), g = x.createRadialGradient(px, py, 0, px, py, r); g.addColorStop(0, css(c[i % c.length], a)); g.addColorStop(1, css(c[i % c.length], 0)); x.fillStyle = g; x.fillRect(px - r, py - r, 2 * r, 2 * r); } };
const MX = 50, MY = 63, SKY = ["#38454b", "#49595f", "#687a7d", "#92a09c", "#c2c8ba"].map(hx), ALL = [-5, -5, 105, 205];
x.fillStyle = css(SKY[0]); x.fillRect(0, 0, 100, 200); wash(60, ALL, [hx("#303c42"), hx("#43525a")], .5); fibres(700, ALL, [205, 218, 226], .13, 5);
for (const [i, r, am] of [[1, 69, 1.5], [2, 59, 1.2], [3, 53.2, .8], [4, 49.6, .5]]) { const p = torn(MX, MY + (i < 3 ? 1.5 : 0), r, am, .55, SKY[i], .9); inside(p, () => { wash(30, [0, 0, 100, 140], [mc(SKY[i], [0, 0, 0], .12), mc(SKY[i], [255, 255, 255], .12)], .4); fibres(260, [-5, -10, 105, 140], [255, 255, 250], .2, 5); }); }
{ const p = torn(MX, MY, 46, .22, .35, hx("#fbf1d9"), 1.1); inside(p, () => { const g = x.createRadialGradient(MX - 14, MY - 18, 6, MX, MY, 47); g.addColorStop(0, "rgba(255,255,246,.9)"); g.addColorStop(.6, "rgba(253,244,222,.4)"); g.addColorStop(1, "rgba(214,190,146,.55)"); x.fillStyle = g; x.fillRect(0, 0, 100, 120);
  // the seas of the moon: thin torn tissue, pale enough to read on
  for (const [a, b, r] of [[28, 34, 9], [38, 27, 6], [66, 38, 10], [76, 52, 7], [24, 58, 8], [60, 80, 12], [34, 84, 9], [80, 72, 6]]) { const f = wob(6), q = path(Array.from({ length: 60 }, (_, i) => { const t = i / 60 * 6.2832, s = r * (1 + .22 * f(t)); return [a + Math.cos(t) * s * 1.15, b + Math.sin(t) * s * .85]; })); x.fillStyle = "rgba(205,186,150,.17)"; x.fill(q); x.lineWidth = .12; x.strokeStyle = "rgba(255,255,250,.55)"; x.stroke(q); }
  fibres(900, [2, 14, 98, 112], [168, 142, 98], .20, 5); fibres(600, [2, 14, 98, 112], [255, 255, 255], .6, 5); }); }

/* ---- champa: folded-paper leaves, pinwheel flowers, pointed buds, a stubby grey bough ---- */
const LEAF = [["#1f3d33", "#3f6b52"], ["#27493a", "#55805c"], ["#1b352f", "#335b4b"], ["#3a5b42", "#7a9a68"]].map((a) => a.map(hx));
function leaf(px, py, ang, L, bend = .3, o = {}) { const [dk, lt] = LEAF[o.c ?? (rnd() * 4) | 0], w = L * (o.w || .155), M = [[0, 0], [L * .33, bend * L * .06], [L * .7, bend * L * .2], [L, bend * L * .42]], A = [], B = [], mid = [];
  for (let i = 0; i <= 18; i++) { const t = i / 18, c = bz(M, t), a = bt(M, t), h = w * Math.pow(Math.sin(Math.PI * Math.pow(t * .985 + .01, 1.15)), .72) * (i === 18 ? 0 : 1); mid.push(c); A.push([c[0] - Math.sin(a) * h, c[1] + Math.cos(a) * h]); B.push([c[0] + Math.sin(a) * h, c[1] - Math.cos(a) * h]); } A[18][2] = 1;
  const whole = path([...A, ...B.slice(1, 18).reverse()]), up = Math.cos(ang) > 0 ? B : A; x.save(); x.translate(px, py); x.rotate(ang); piece(whole, css(dk), .55, .9, .5);
  inside(whole, () => { const half = (E, c1, c2) => { const q = path([...mid.map((m) => [m[0], m[1]]), ...E.slice().reverse()]), g = x.createLinearGradient(0, E === A ? w : -w, 0, 0); g.addColorStop(0, css(c2)); g.addColorStop(1, css(c1)); x.fillStyle = g; x.fill(q); }; const lit = mc(dk, lt, .9), low = up === A ? B : A; half(up, mc(dk, lt, .55), lit); half(low, mc(dk, [8, 20, 22], .3), mc(dk, lt, .3));
    for (let i = 1; i < 17; i++) for (const E of [A, B]) { const m = mid[i], e = E[Math.min(18, i + 1)], q = [mix(m[0], e[0], .9), mix(m[1], e[1], .9)]; line([m, q], .09, css(mc(lt, [235, 240, 205], .35), .55)); line([[m[0], m[1] + .12], [q[0], q[1] + .12]], .07, css(mc(dk, [0, 0, 0], .4), .4)); } });
  for (let i = 0; i < 18; i++) line([mid[i], mid[i + 1]], mix(.42, .1, i / 18), css(mc(lt, [240, 238, 200], .6))); x.lineWidth = .09; x.strokeStyle = css(mc(lt, [255, 255, 240], .5), .55); x.stroke(whole); x.restore(); }
/* one petal along +x: broad, rounded, its leading edge rolled up */
const PT = [[0, 0], [.22, -.13], [.52, -.35], [.80, -.37], [.99, -.16], [.985, .10], [.80, .27], [.5, .27], [.2, .12]];
function flower(px, py, R, rot, sq = 1, tilt = 0) { x.save(); x.translate(px, py); x.rotate(tilt); x.scale(1, sq); x.rotate(rot);
  const petal = (i, keep) => { x.save(); x.rotate(i * 1.2566); const P = PT.map(([a, b]) => [a * R, b * R * 1.06]), p = path(P); if (keep) { x.beginPath(); x.rect(-.1 * R, -R * .6, R * 1.3, R * .6); x.clip(); } const w = i * 1.2566 + rot, lit = .5 - .5 * Math.sin(w + .8);
    piece(p, "#fffdf4", R * .055, R * .11, .42); inside(p, () => { let g = x.createLinearGradient(0, -R * .4, 0, R * .3); g.addColorStop(0, css(mc(hx("#fffef8"), hx("#e9e6df"), .3 * (1 - lit)))); g.addColorStop(.35, css(mc(hx("#fffdf3"), hx("#dcdcd9"), .55 * (1 - lit)))); g.addColorStop(1, css(mc(hx("#eceadf"), hx("#b9bfc4"), .7 * (1 - lit) + .1))); x.fillStyle = g; x.fillRect(-R, -R, 3 * R, 2 * R);
      g = x.createRadialGradient(0, 0, 0, 0, 0, R * .74); g.addColorStop(0, "rgba(226,138,20,1)"); g.addColorStop(.28, "rgba(246,182,44,.96)"); g.addColorStop(.6, "rgba(252,212,96,.5)"); g.addColorStop(1, "rgba(255,232,150,0)"); x.fillStyle = g; x.fillRect(-R, -R, 3 * R, 2 * R);
      for (let k = 0; k < 9; k++) { const v = (k - 4) / 4.6; x.lineWidth = R * .008; x.strokeStyle = `rgba(150,130,90,${.20})`; x.beginPath(); x.moveTo(R * .12, 0); x.quadraticCurveTo(R * .5, v * R * .34, R * .93, v * R * .22 - R * .03); x.stroke(); } });
    const roll = new Path2D(); roll.moveTo(P[2][0], P[2][1]); roll.bezierCurveTo(R * .7, -R * .44, R * .97, -R * .36, R * 1.0, -R * .06); roll.bezierCurveTo(R * .93, -R * .27, R * .74, -R * .33, P[2][0], P[2][1]); piece(roll, "#fffffb", R * .03, R * .05, .4); x.restore(); };
  for (let i = 0; i < 5; i++) petal(i); petal(0, true); const g = x.createRadialGradient(0, 0, 0, 0, 0, R * .13); g.addColorStop(0, "rgba(150,74,6,.9)"); g.addColorStop(1, "rgba(200,110,10,0)"); x.fillStyle = g; x.beginPath(); x.arc(0, 0, R * .13, 0, 7); x.fill(); x.restore(); }
function bud(px, py, ang, L) { x.save(); x.translate(px, py); x.rotate(ang); const p = path([[0, -L * .07], [L * .45, -L * .1], [L * .72, -L * .17], [L, 0, 1], [L * .72, L * .15], [L * .45, L * .09], [0, L * .07]]), g = x.createLinearGradient(0, -L * .15, 0, L * .16); g.addColorStop(0, "#fffdf2"); g.addColorStop(1, "#c6c3b4"); piece(p, g, .3, .5); inside(p, () => { const q = x.createLinearGradient(0, 0, L * .7, 0); q.addColorStop(0, "rgba(120,140,80,.95)"); q.addColorStop(.6, "rgba(246,206,110,.45)"); q.addColorStop(1, "rgba(246,206,110,0)"); x.fillStyle = q; x.fillRect(0, -L, L, 2 * L); x.lineWidth = .1; x.strokeStyle = "rgba(140,120,80,.6)"; x.beginPath(); x.moveTo(L * .45, L * .09); x.quadraticCurveTo(L * .8, L * .02, L, 0); x.stroke(); }); x.restore(); }
function stem(P, w0, w1, c = ["#3d3a3c", "#77706b", "#b9b0a2"].map(hx)) { const A = [], B = [], N = 40, f = wob(8); for (let i = 0; i <= N; i++) { const t = i / N, q = bz(P, t), a = bt(P, t), h = mix(w0, w1, t) * .5 * (1 + .07 * f(t * 6)); A.push([q[0] - Math.sin(a) * h, q[1] + Math.cos(a) * h]); B.push([q[0] + Math.sin(a) * h, q[1] - Math.cos(a) * h]); }
  const p = path([...A, ...B.reverse()]); piece(p, css(c[1]), .7, 1.1, .5); inside(p, () => { const L = Math.hypot(P[3][0] - P[0][0], P[3][1] - P[0][1]); for (let i = 0; i < L * 26; i++) { const t = rnd(), q = bz(P, t), a = bt(P, t), s = Math.cos(a) < 0 ? -1 : 1, v = rr(-1, 1), h = mix(w0, w1, t) * .5 * v, k = .5 - .55 * v, l = rr(.5, 2), col = k > .5 ? mc(c[1], c[2], (k - .5) * 2) : mc(c[0], c[1], k * 2), X = q[0] - Math.sin(a) * h * s, Y = q[1] + Math.cos(a) * h * s; line([[X - Math.cos(a) * l, Y - Math.sin(a) * l], [X + Math.cos(a) * l, Y + Math.sin(a) * l]], rr(.08, .3), css(jit(col, 12), .55)); }
    for (let i = 0; i < L / 2.3; i++) { const t = rr(.03, .97), q = bz(P, t), h = mix(w0, w1, t); x.lineWidth = .16; x.strokeStyle = css(c[0], .7); x.beginPath(); x.ellipse(q[0], q[1] + rr(-.25, .25) * h, h * .17, h * .11, bt(P, t), 0, 7); x.stroke(); x.fillStyle = css(c[2], .35); x.fill(); } }); }

/* ---- the birds, drawn facing right with the feet at 0,0 ---- */
const BR = ["#2c211d", "#57412f", "#846650", "#b3947a"].map(hx), tone = (R, k) => { k = cl(k) * (R.length - 1); const i = Math.min(R.length - 2, k | 0); return mc(R[i], R[i + 1], k - i); };
/* one cut-paper feather along +x */
function fe(px, py, ang, L, w, c, o = {}) { x.save(); x.translate(px, py); x.rotate(ang); const e = o.tip ?? .5, p = path([[0, -w * .25], [L * .4, -w * .5], [L * (1 - e * .3), -w * .42], [L, 0], [L * (1 - e * .3), w * .42], [L * .4, w * .5], [0, w * .25]]), up = Math.cos(ang) < 0 ? 1 : -1, g = x.createLinearGradient(0, up * w * .5, 0, -up * w * .5); g.addColorStop(0, css(mc(c, [255, 250, 238], o.li ?? .22))); g.addColorStop(.5, css(c)); g.addColorStop(1, css(mc(c, [12, 14, 24], o.dk ?? .28)));
  piece(p, g, o.s ?? .1, (o.s ?? .1) * 2, .45); inside(p, () => { const n = Math.min(26, (L * 4) | 0); for (let i = 0; i < n; i++) { const t = i / n, s = i % 2 ? 1 : -1; line([[t * L, 0], [t * L + w * .55, s * w * .55]], .05, css(mc(c, s === up ? [255, 250, 240] : [0, 0, 10], .5), .3)); } if (o.end) { const q = x.createLinearGradient(L * .8, 0, L * .9, 0); q.addColorStop(0, "rgba(255,253,246,0)"); q.addColorStop(1, "rgba(255,253,246,.96)"); x.fillStyle = q; x.fillRect(L * .78, -w, L, 2 * w); } });
  if (o.rim) { x.lineWidth = o.rim; x.strokeStyle = css(mc(c, [255, 240, 218], .6), .8); x.stroke(p); } if (o.shaft) line([[0, 0], [L * .92, 0]], .1, css(mc(c, [0, 0, 0], .5), .7)); x.restore(); }
function bird(up) { // up: this one lifts its bill a little
  for (const [o, da] of [[1.5, -.10], [-1.5, .07], [.8, -.05], [-.9, .04], [0, 0]]) fe(-6 + o * .75, -.8 + o * .7, 2.02 + da, 17.5 - Math.abs(o), 2.1, tone(BR, .22 + (o < 0 ? .08 : 0)), { s: .18, tip: .8, end: 1, shaft: 1, rim: .05 });
  const body = path([[10.5, -14.6], [11.6, -11.5], [11.3, -8], [9, -4.4], [5.4, -1.4], [1, .9], [-3.6, 2.2], [-7.4, 2.8], [-8.6, .8], [-7.6, -2.2], [-4.2, -6.4], [-.4, -10.6], [2.6, -14.4], [4.6, -18], [8, -19]]); piece(body, "#d9d2c6", .8, 1.3, .5);
  const SP = [[9, -19], [7.4, -11.6], [1.6, -6], [-8, 1.4]], HW = (s) => mix(3.6, 5.6, sm(0, .42, s)) * (1 - .62 * sm(.55, 1, s));
  inside(body, () => { for (let r = 0; r < 30; r++) { const s = 1 - r / 30 * .93, c0 = bz(SP, s), a = bt(SP, s), hw = HW(s), sz = mix(1.35, 2.1, sm(.1, .5, s)), n = Math.ceil(hw * 2 / (sz * .55)); for (let i = 0; i <= n; i++) { const v = ((i + (r % 2) * .5) / n) * 2 - 1; if (v > 1.02) continue; const X = c0[0] + Math.sin(a) * v * hw, Y = c0[1] - Math.cos(a) * v * hw; // v > 0: breast side
    let c; if (v > -.12) { c = mc(hx("#fffaf0"), hx("#cdbfae"), .75 * sm(.45, -.1, v) + .35 * sm(.45, .8, s) + .25 * sm(.8, 1, v) * sm(.2, .6, s)); if (s > .76) c = mc(hx("#e0262c"), hx("#a80f1d"), .6 * sm(.6, 0, v) + rr(-.1, .1)); } else c = tone(BR, .46 - .14 * sm(-.1, -1, v) * -1 + rr(-.05, .05)); fe(X, Y, a + v * -.22 + rr(-.08, .08), sz * 1.7, sz, jit(c, 4), { tip: .9, dk: .2, s: .07 }); } } });
  // red undertail coverts
  for (let r = 0; r < 4; r++) for (let i = 0; i < 4; i++) fe(-3.2 - (3 - r) * 1.25 + i * .5, 1 + (3 - r) * .7 - i * .75 + .9, 2.45 - i * .08, mix(3.6, 2.6, i / 3), 1.35, jit(mc(hx("#e8302f"), hx("#b3121f"), (3 - i) * .2), 8), { tip: 1.3, s: .09 });
  // dark spur from the nape to the side of the breast
  inside(body, () => { for (let i = 0; i < 22; i++) { const t = i / 21, q = bz([[5, -16.4], [6.6, -14.4], [8.4, -13.2], [10.3, -12.9]], t); fe(q[0], q[1], mix(2.1, 1.35, t) + rr(-.15, .15), mix(3, 1.2, t), mix(1.3, .7, t), jit(hx("#31241f"), 6), { s: .06, tip: 1 }); } });
  // folded wing
  const A = [6.6, -13.2], dir = 2.36, ax = [Math.cos(dir), Math.sin(dir)], nr = [ax[1], -ax[0]], at = (l, o) => [A[0] + ax[0] * l + nr[0] * o, A[1] + ax[1] * l + nr[1] * o]; // o > 0: towards the belly
  const wing = path([at(-.6, 0), at(1.5, 2.5), at(8, 3.3), at(14, 2.1), at(20.5, .2), at(14, -1.3), at(6, -2.5), at(1, -2)]); piece(wing, css(BR[0]), .6, 1, .45);
  for (let i = 0; i < 6; i++) { const t = i / 5, p = at(9.5 - t, mix(1.9, -.4, t)); fe(p[0], p[1], dir + mix(.10, .02, t), mix(11.6, 8, t), 1.5, tone(BR, mix(.1, .24, t)), { tip: 1, rim: .08, s: .13, shaft: 1 }); }
  for (let i = 0; i < 6; i++) { const t = i / 5, p = at(6.4 - t * 1.2, mix(2.6, -1.5, t)); fe(p[0], p[1], dir + mix(.1, -.03, t), mix(6.6, 8, t), 1.75, tone(BR, mix(.26, .4, t)), { rim: .1, s: .13, shaft: 1 }); }
  for (const [l, L, w, n, k] of [[4.4, 3.6, 1.6, 6, .36], [2.7, 2.9, 1.5, 6, .42], [1.1, 2.4, 1.4, 5, .46], [-.3, 2, 1.25, 4, .5]]) for (let i = 0; i < n; i++) { const t = i / (n - 1), p = at(l + .5 * Math.sin(t * 3.1), mix(2.7, -1.9, t) * mix(.72, 1, cl(l / 3))); fe(p[0], p[1], dir + mix(.2, -.12, t), L, w, tone(BR, k + rr(-.04, .04)), { rim: .06, s: .09, tip: .7 }); }
  // head, turned about the neck
  x.save(); x.translate(8, -17.4); x.rotate(up ? -.26 : .05); x.translate(-8, 17.4);
  const head = path([[4.5, -16.6], [4.3, -19.6], [5, -22.3], [5.1, -25.2], [4.7, -28.6, 1], [7.1, -26.4], [8.9, -23.7], [11, -22.9], [12.5, -21.2], [12.6, -19.3], [11.7, -17.2], [10.8, -14.8], [7.8, -14.2]]); piece(head, "#14141b", .5, .8, .45);
  const hc = (X, Y) => { if (Y > -18.9 + (X - 9) * .1 && X > 6.9) return hx("#fffaf0"); return hx("#1a1a22"); };
  inside(head, () => { for (let r = 0; r < 17; r++) for (let i = 0; i < 9; i++) { const X = mix(4.9, 13, (r + rr(-.2, .2)) / 16), Y = mix(-14.9, -23, (i + (r % 2) * .5) / 8.5); if (Math.hypot(X - 8.6, Y + 18.6) > 5.1 || (X < 6.3 && Y > -16)) continue; const a = Math.atan2(Y + 19.2, X - 14.5); fe(X, Y, a + (Y < -20 ? .35 : Y > -17 ? -.5 : 0), 1.5, .85, jit(hc(X, Y), 7), { s: .05, dk: .12, li: .12 }); } });
  // crest: narrow plumes meeting in a point that leans forward a little
  for (let i = 0; i < 9; i++) { const t = i / 8; fe(mix(5.1, 9.6, t), mix(-20.6, -22.4, t), mix(-1.57, -2.28, t) + rr(-.03, .03), mix(7.2, 4.4, Math.abs(t - .25) * 1.2), 1.25, jit(hx("#1d1d27"), 7), { tip: 1.4, s: .07, li: .3 }); }
  // white cheek under a thin black whisker line, red tuft behind the eye
  for (let r = 0; r < 4; r++) for (let i = 0; i < 4; i++) fe(10.3 - r * .9, -17.9 + i * .62 + r * .05, 2.95 - i * .16, 1.7, .95, jit(hx("#fffdf6"), 3), { s: .05, dk: .1 });
  line([[11.9, -18.7], [10.4, -17.9], [8.8, -16.5], [7.2, -15.7]], .32, "#1b1b22"); for (let i = 0; i < 9; i++) fe(8.9 - i * .17, -18.9 + (i % 3) * .42, 2.9 - (i % 3) * .12, 1.9, .62, jit(hx("#dc2026"), 14), { s: .06, tip: 1 });
  // bill: slim, black, slightly curved; upper and lower half
  const lo = path([[11.9, -19.3], [13.6, -19.2], [15.1, -19], [13.6, -18.5], [12, -18.2]]), hi = path([[11.8, -20.9], [13.3, -20.8], [14.8, -20.1], [15.9, -18.8, 1], [14.3, -19.2], [11.9, -19.2]]); piece(lo, "#23232b", .1, .2); piece(hi, "#15151b", .12, .2); line([[12.4, -20.55], [13.6, -20.4], [14.7, -19.85]], .16, "rgba(190,200,215,.75)"); x.fillStyle = "#000"; x.beginPath(); x.ellipse(12.8, -19.95, .25, .12, .2, 0, 7); x.fill();
  // eye
  x.fillStyle = "#3a2018"; x.beginPath(); x.arc(10, -20, .82, 0, 7); x.fill(); x.fillStyle = "#07070a"; x.beginPath(); x.arc(10.05, -20, .62, 0, 7); x.fill(); x.lineWidth = .09; x.strokeStyle = "rgba(200,170,150,.75)"; x.beginPath(); x.arc(10, -20, .86, 0, 7); x.stroke(); x.fillStyle = "#fff"; x.beginPath(); x.arc(9.8, -20.28, .22, 0, 7); x.fill(); x.restore(); }
/* thighs and short dark legs; three toes over the front of the bough */
function legs(s, by) { for (const lx of [1.4, 4.6]) { const c = hx("#2a2325"); line([[lx, -2.2], [lx + .5, by]], .75, css(c)); line([[lx - .12, -1.8], [lx + .32, by - .3]], .18, "rgba(170,155,150,.7)"); for (const o of [-.95, 0, .95]) { const P = [[lx + .5, by - .2], [lx + .6 + o * .6, by - .5], [lx + .7 + o * .95, by + .4], [lx + .6 + o * .85, by + 1.5]], q = Array.from({ length: 9 }, (_, i) => bz(P, i / 8)); shade(.15, .3); line(q, .52, css(c)); flat(); line(q.slice(1, 7).map((a) => [a[0] - .12, a[1]]), .14, "rgba(180,165,160,.6)"); line([q[8], [q[8][0] + .1, q[8][1] + .55]], .26, "#0e0d10"); }
  for (let r = 0; r < 3; r++) for (let i = 0; i < 4; i++) fe(lx - .8 + i * .48 + rr(-.1, .1), -3.6 + r * .55 - lx * .22, 1.5 + (1.5 - i) * .12, 2.1, 1, jit(mc(hx("#fffaf0"), hx("#d2c6b6"), .25 + (3 - i) * .12), 4), { tip: 1, s: .07 }); } }

/* ---- put together ---- */
const BO = [[-6, 127], [22, 103], [60, 117], [88, 100]], onB = (px) => { let b = 0; for (let t = 0; t < 1; t += .002) if (Math.abs(bz(BO, t)[0] - px) < Math.abs(bz(BO, b)[0] - px)) b = t; return bz(BO, b)[1]; };
const fan = (px, py, list) => list.forEach(([a, L, b, c]) => leaf(px, py, a, L, b, { c }));
// right tip: leaves behind, side shoot up along the moon
stem([[80, 106], [88, 101], [93, 95], [94, 87]], 2.6, 1.9); stem([[84, 103], [92, 99], [96, 97], [102, 92]], 2.6, 2);
fan(94, 88, [[-2.45, 14.5, -.5, 2], [-.5, 15, .4, 1], [-1.85, 18, .4, 0], [-1.15, 19, -.4, 3], [3.0, 14, .5, 1]]);
fan(97, 97, [[1.1, 19, .5, 2], [2.0, 17, -.4, 0]]);
// left tip
stem([[12, 114], [6, 108], [5, 101], [4, 94]], 2.6, 2);
fan(4.5, 95, [[-2.2, 18, .3, 0], [-.45, 17, .4, 1], [-1.35, 22, .4, 3], [.35, 15, .5, 2]]);
fan(5, 121, [[.9, 20, .4, 1], [1.7, 17, -.4, 2], [.2, 17, .5, 0]]);
stem(BO, 4.6, 3.1);
stem([[47, 111], [50, 115], [51, 117], [51.5, 119]], 1.9, 1.5); 
const put = (px, flip, rot, up, k = 1) => { const y = onB(px + flip * 3) - 2.1 * 1; x.save(); x.translate(px, y); x.scale(flip * k, k); x.rotate(rot); bird(up); x.restore(); x.save(); x.translate(px, y); x.scale(flip * k, k); legs(1, .6); x.restore(); };
put(29.5, 1, .06, false, 1.04); put(72, -1, .10, true, 1.0);
// flowers over the bough
bud(92.6, 86, -2.15, 5.6); bud(95, 86, -1.2, 6); bud(5, 94, -.9, 6); bud(3, 93, -1.8, 6);
flower(89.5, 90.5, 6.2, .3, .92, .3); flower(98.3, 89, 6, 1.1, .85, -.5); flower(93.6, 97.5, 6.7, .8, .97); flower(100.5, 99, 5.4, 0, .8, .7);
flower(-.5, 101, 6, .4, .85, .5); flower(8.3, 99, 6.3, .9, .9, -.4); flower(3.4, 108.5, 7, .2, .97);
fan(51.5, 118, [[2.6, 13, -.4, 1], [.5, 13, .4, 0], [1.6, 12, .2, 2]]); flower(51.3, 118.4, 5.6, .5, .93, .2); bud(54, 115.6, -.5, 4.6);
// two that have fallen
flower(93, 190.5, 6.6, .7, .8, -.35); flower(6.5, 193.5, 5.2, .1, .72, .4);

/* paper tooth over everything */
{ const d = x.getImageData(0, 0, W, H), D = d.data, R = new Float32Array(W); let p = 0; for (let i = 0, k = 0; i < D.length; i += 4, k = (k + 1) % W) { const n = (Math.random() + Math.random() - 1) * 9; p = p * .5 + n; R[k] = R[k] * .5 + p * .6; const v = R[k]; D[i] += v; D[i + 1] += v; D[i + 2] += v; } x.putImageData(d, 0, 0); }
window.done = true;
