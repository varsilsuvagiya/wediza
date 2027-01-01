/* Bougainvillea: one long branch leans out of the left balcony, swings through the gap and rests on the rail of the right one. */
const C = { mag: lin("#c9146a"), pink: lin("#f0529a"), deep: lin("#8e0f56"), pale: lin("#ffa9cb"), cream: lin("#fff3cf"), leaf: lin("#2f6b35"), leaf2: lin("#7fa944"), wood: lin("#6b4a35"), wood2: lin("#8d7a4a") };
// one flower: three papery bracts round a small cream trumpet
function bloom(O, A, r) { const t = rnd(), c0 = mixc(C.mag, C.deep, rr(0, .5)), c1 = mixc(C.pink, t < .2 ? C.pale : C.mag, rr(0, .7));
  whorl(O, A, 3, { len: r * 1.15, w: r * .52, prof: "oval", e0: rr(48, 62), e1: rr(8, 30), cup: 46, cupEnd: .6, fold: .35, ruf: .045, rf: 4, c0, c1, streak: .3, trans: 1, nu: 12, nv: 10, ao: .5 }, .9);
  const Z = norm(A), E = add(O, Z, r * .55); tube([O, add(O, Z, r * .3), E], r * .05, r * .07, { c0: C.mag, c1: C.pale }, 5); whorl(E, A, 5, { len: r * .17, w: r * .08, e0: 20, e1: 0, c0: C.cream, c1: C.cream, nu: 3, nv: 3, ao: .9 }); }
const out = () => norm([rr(-.8, .8), rr(-.5, .9), rr(.5, 1.2)]);
function cluster(p, r, n) { for (let i = 0; i < n; i++) { const d = out(), q = add(p, [d[0] * r * 1.5, d[1] * r * 1.5, d[2] * r]); tube([p, add(p, add(q, p, -1), .5), q], .07, .05, { c0: C.leaf2, c1: C.mag }, 4); bloom(q, norm(add(d, [0, .1, .5])), r * rr(.8, 1.15)); } }
function leaf(p, T, L) { const s = rnd() < .5 ? 1 : -1, X = norm(add(cross(T, [0, 0, s]), [rr(-.3, .3), rr(-.3, .3), rr(0, .9)])); petal(p, X, T, { len: L, w: L * .33, prof: "lotus", e0: rr(25, 60), e1: rr(-25, 25), cup: 38, fold: .5, twist: rr(-30, 30), c0: vary(C.leaf, .2), c1: vary(mixc(C.leaf, C.leaf2, rnd()), .2), streak: .2, trans: .8, gloss: .35, nu: 11, nv: 7, ao: .7 }); }
// a shoot with leaves all along and flower clusters thickening towards its tip
function shoot(a, b, c, d, r0, fl, from = .15, size = 1.55) { const p = bez(a, b, c, d, 30); tube(p, r0, r0 * .35, { c0: C.wood, c1: C.wood2, streak: .4 }, 7); const L = Math.hypot(...add(d, a, -1)) + 6;
  for (let i = 0; i < L * 2.6; i++) { const k = Math.round(rr(from * .5, 1) * 30); leaf(add(p[k], [rr(-.5, .5), rr(-.5, .5), rr(-1, .4)]), tan(p, k), rr(1.6, 3.4)); }
  // flowers sit in uneven heaps, with bare wood and leaves between them
  for (let i = 0; i < fl; i++) { const t = mix(from, 1, Math.pow((i + rnd()) / fl, .8)), k = Math.round(t * 30), big = rnd() < .42; cluster(add(p[k], [rr(-1, 1), rr(-1, 1), rr(0, 1.2)]), size * (big ? rr(1, 1.3) : rr(.7, .95)), big ? 5 + rnd() * 5 | 0 : 1 + rnd() * 2 | 0); } return p; }
srnd(17);
const Z = 16, main = shoot([13, -61, 9], [30, -58, Z + 2], [40, -84, Z + 2], [55, -80, Z], .55, 15, .12); // out of the left balcony, down into the gap
shoot([52, -82, Z], [60, -76, Z], [70, -70, Z], [93, -74, Z], .42, 11, .05); // along the right rail
shoot(main[20], [46, -70, Z], [50, -58, Z + 2], [51, -45, Z], .28, 7, .1, 1.4); // climbs up between the two
shoot(main[24], [50, -88, Z + 2], [45, -96, Z + 2], [47, -103, Z], .26, 6, .2, 1.4); // hangs down
shoot(main[22], [44, -84, Z + 1], [38, -88, Z + 2], [34, -97, Z], .24, 5, .25, 1.3);
shoot(main[6], [20, -66, Z], [16, -70, Z + 2], [13, -76, Z], .22, 4, .2, 1.3);
shoot([86, -73, Z], [92, -74, Z + 1], [94, -82, Z + 2], [92, -91, Z], .22, 5, .2, 1.3);
for (const [x, y, n] of [[46, -80, 9], [51, -84, 9], [56, -79, 7], [49, -74, 6], [43, -76, 5], [89, -75, 7], [23, -62, 5]]) cluster([x, y, Z + 1], 1.75, n); // full heart of the branch
// a second vine hangs in from the top right
shoot([110, -3, 6], [98, -10, 8], [84, -8, 8], [64, -15, 7], .4, 11, .05); shoot([107, -8, 6], [102, -18, 8], [104, -27, 8], [101, -36, 7], .3, 7, .1, 1.45); shoot([90, -6, 6], [85, -11, 8], [74, -14, 9], [65, -23, 8], .24, 5, .2, 1.4);
const W = DRAFT ? 540 : 1080, H = W * 2;
render({ W, H, passes: DRAFT ? 32 : 96, shadow: 2048, centre: [50, -55, 8], radius: 72, radiusZ: 130, eye: null,
  cam: (lx, ly, jx, jy) => new Float32Array([.018, 0, 0, 0, 0, .009, 0, 0, 0, 0, -.01, 0, -.9 + jx, 1.045 + jy, 0, 1]),
  sun: { dir: norm([-.62, .78, .72]), col: [3.5, 2.95, 2.3], soft: .1 }, sky: (v) => { const t = v[1] * .5 + .5; return [mix(.45, .72, t), mix(.42, .85, t), mix(.5, 1.15, t)]; }, mist: [0, 0, 0], mistZ: [-500, 100],
  final: `vec3 shade(vec2 p){ vec4 a=texture(acc0,u); vec3 c=tone(a.rgb/max(a.a,.01)); return c; }` });
