// Scene of bs-oti.mjs: the thali from above, cut by the top right corner of the card, on handloom cloth.
import { P, PI, R, abs, bangle, brass, coconut, cos, fbm, gloss, gold, grid, hypot, jasmine, leaf, many, marigold, mat, pow, put, rice, rose, rr, shoot, sin, sqrt, tex, turned, weaveTex, T, ball } from "kit";

const C = { x: 57, y: 49 }, at = (x, y, z) => P(C.x + x, C.y + y, z);
const loom = () => tex(1080, 2160, (g, w, h) => { g.fillStyle = "#f1e8dd"; g.fillRect(0, 0, w, h); for (let i = 0; i < 2600; i++) { g.fillStyle = `rgba(${R() > .5 ? "255,255,255" : "150,120,95"},${rr(.03, .1)})`; if (R() > .5) g.fillRect(0, R() * h, w, rr(.5, 2)); else g.fillRect(R() * w, 0, rr(.5, 2), h); }
  const x = w * .018; g.fillStyle = "#a9164a"; g.fillRect(x, 0, w * .02, h); g.fillStyle = "#c98a2b"; g.fillRect(x + w * .024, 0, w * .004, h); });
const silk = () => tex(1024, 1024, (g, w, h) => { g.fillStyle = "#0f5a45"; g.fillRect(0, 0, w, h); g.strokeStyle = "#d9a441"; g.fillStyle = "#d9a441"; for (let i = 0; i < 9; i++) for (let j = 0; j < 9; j++) { const x = (i + (j % 2) / 2) * w / 8, y = j * h / 8; for (let k = 0; k < 6; k++) { g.beginPath(); g.ellipse(x + cos(k * PI / 3) * 15, y + sin(k * PI / 3) * 15, 10, 5, k * PI / 3, 0, 7); g.fill(); } } g.fillStyle = "#a8164a"; g.fillRect(0, h * .78, w, h * .22); g.fillStyle = "#dfae4b"; g.fillRect(0, h * .76, w, 12); g.fillRect(0, h * .95, w, 24); for (let i = 0; i < 24; i++) { g.beginPath(); g.moveTo(i * w / 24, h * .94); g.lineTo((i + .5) * w / 24, h * .8); g.lineTo((i + 1) * w / 24, h * .94); g.fill(); } });
const bowl = (s, x, y, r, col, heap) => {
  put(s, turned([[0, .4], [r * .6, .4], [r * .88, 2.2], [r * .97, 5], [r * 1.05, 5.5], [r * 1.06, 5.2], [r * 1, 4.6], [r * .92, 2], [r * .6, .1], [0, 0]]), gold({ color: "#dd9d3c", roughness: .24 }), at(x, y, 1.6));
  put(s, grid(90, 90, (u, v) => { const a = u * 2 * PI, q = v * r * .97, n = fbm(cos(a) * q * 1.1 + 20, sin(a) * q * 1.1 + 20); return [cos(a) * q, sin(a) * q, 4 + heap * (1 - pow(v, 1.5)) + n * .9]; }), mat(col, { roughness: 1, envMapIntensity: .15 }), at(x, y, 1.6));
};
export const draw = (W, N) => shoot(W, N, (s) => {
  put(s, new T.PlaneGeometry(100, 200), mat("#ffffff", { map: loom(), bumpMap: weaveTex(120, 240), bumpScale: .7, roughness: 1, envMapIntensity: .2 }), P(50, 100, 0)); put(s, new T.PlaneGeometry(300, 400), mat("#f1e8dd"), P(50, 100, -.2));
  // the thali: flat floor with a chased lotus, turned rim with beads
  const Rr = 49, chase = tex(2048, 2048, (g, w) => { g.fillStyle = "#808080"; g.fillRect(0, 0, w, w); g.translate(w / 2, w / 2); g.strokeStyle = "#383838"; g.lineWidth = 7; for (const [n, a, b] of [[36, .78, .9], [18, .5, .72]]) for (let i = 0; i < n; i++) { const t = i / n * 2 * PI, d = PI / n; g.beginPath(); g.moveTo(cos(t - d) * a * w / 2, sin(t - d) * a * w / 2); g.quadraticCurveTo(cos(t - d) * b * w / 2, sin(t - d) * b * w / 2, cos(t) * b * w / 2, sin(t) * b * w / 2); g.quadraticCurveTo(cos(t + d) * b * w / 2, sin(t + d) * b * w / 2, cos(t + d) * a * w / 2, sin(t + d) * a * w / 2); g.stroke(); } for (const r of [.93, .75, .48]) { g.beginPath(); g.arc(0, 0, r * w / 2, 0, 7); g.stroke(); } }, { srgb: false });
  put(s, new T.CircleGeometry(Rr * .9, 120), brass({ bumpMap: chase, bumpScale: 2.2, roughness: .36, color: "#cf8f38" }), at(0, 0, 1.6));
  put(s, turned([[Rr * .88, 1.5], [Rr * .91, 1.9], [Rr * .945, 5.2], [Rr * .965, 6.2], [Rr * .99, 6.5], [Rr, 6.1], [Rr * .995, 5.4], [Rr * .96, 4.6], [Rr * .93, .4]], 200), brass({ bumpScale: .2 }), at(0, 0, 0));
  many(s, new T.SphereGeometry(.62, 14, 10), gold(), 150, (i) => ({ p: at(cos(i / 150 * 2 * PI) * Rr * .975, sin(i / 150 * 2 * PI) * Rr * .975, 6.6) }));
  // folded blouse piece
  for (let k = 0; k < 4; k++) put(s, grid(70, 50, (u, v) => { const x = (u - .5) * 27, y = (v - .5) * 19, e = pow(abs(u - .5) * 2, 8) + pow(abs(v - .5) * 2, 8); return [x, y, 1.1 * sqrt(max0(1 - e)) + .25 * sin(u * 5 + k) * v + .15 * sin(v * 9 + k)]; }), mat("#ffffff", { map: k === 3 ? silk() : null, color: k === 3 ? "#ffffff" : ["#a8164a", "#0f5a45", "#dca343"][k], roughness: .42, envMapIntensity: .8, bumpMap: weaveTex(60, 40), bumpScale: .25 }), at(-15 + k * .25, 20.5 - k * .2, 2 + k * 1.15), [0, 0, .32 + (k % 2) * .025]);
  // rice bed with the coconut on betel leaves
  const pile = (x, y) => 1.8 + 5 * max0(1 - pow(hypot((x + 1) / 21, (y + 9) / 15.5), 2));
  put(s, grid(50, 50, (u, v) => { const x = -1 + (u - .5) * 42, y = -9 + (v - .5) * 31; return at(x, y, pile(x, y) - .3).toArray(); }), mat("#ecdcb4"));
  rice(s, 8500, () => { const a = R() * 2 * PI, q = sqrt(R()) * (R() < .05 ? 1.25 : 1) * (.94 + .08 * sin(a * 4)), x = -1 + cos(a) * q * 21, y = -9 + sin(a) * q * 15.5; return at(x, y, pile(x, y) + rr(-.2, .5)); });
  leaf(s, at(-3, -13, 8), 19, 11, .9, { tip: 1.6 }); leaf(s, at(0, -15, 8), 19, 11, .15, { tip: 1.6 }); leaf(s, at(3, -12, 8), 19, 11, -.75, { tip: 1.6 });
  coconut(s, at(-.5, -8.5, 14), 10.2, [.4, 0, .25]);
  for (const a of [-.5, 0, .5]) put(s, new T.SphereGeometry(.9, 12, 8).scale(.75, 1.9, .3), mat("#c01433", { roughness: .9 }), at(-1.5 + a * 4.4, -6.3 - abs(a) * 1, 24.7 - abs(a) * 1.1), [0, 0, -a * .5]);
  bowl(s, -33, -6, 8.6, "#e9a50c", 2.6); bowl(s, -28.5, -25, 7.8, "#b30d28", 2.4);
  // bangles, flowers, betel nuts
  const gr = gloss("#0c6b43", { roughness: .07 }), rd = gloss("#b3122f", { roughness: .07 }); [gr, gr, gold(), rd, rd, gold(), gr].forEach((m, k) => bangle(s, at(17.5 + k * .55, 19 - k * .5, 2.6 + k * 1.05), 9, m, [.05 * k, .035 * k, 0], m.metalness === 1 ? .45 : .58)); bangle(s, at(27, 5.5, 3.6), 7.6, rd, [.12, -.1, 0], .55); bangle(s, at(28, 6.3, 4.6), 7.6, gold(), [.16, -.14, 0], .42);
  marigold(s, at(5, 32, 2.5), 6.2); marigold(s, at(-4.5, 36, 2.5), 4.8, ["#e08a10", "#ffd04a"]); marigold(s, at(24, -11, 2.5), 5.6, ["#e08a10", "#ffd04a"]); marigold(s, at(28, -21, 2.5), 5.2); marigold(s, at(-38, 9, 2.5), 4.6);
  rose(s, at(3.5, 12.5, 3), 5.2, "#c21f5a"); rose(s, at(-7, -36, 3), 5, "#d8527a"); for (const [x, y] of [[13, 34], [-1, 25.5], [20, -4], [-18, 5], [-22, 35], [19, -28], [8, -37], [-15, -33], [-40, -14]]) jasmine(s, at(x, y, 2.6), 2.9);
  for (const [x, y] of [[31, 21], [33.5, 17], [34, 23.5]]) put(s, ball(2.1, (a, b) => 1 + .15 * b + .05 * fbm(a * 5 + 5, b * 5 + 5), (u, v) => (fbm(u * 22, v * 9) > .5 ? "#8a532c" : "#a9713f")), mat("#ffffff", { vertexColors: true, roughness: .6 }), at(x, y, 3.4), [1, R() * 3, 0]);
  // on the cloth below
  marigold(s, P(90, 107, 1), 5.6); jasmine(s, P(82, 110, .6), 2.9); rice(s, 46, () => P(rr(66, 97), 101 + R() * 14, .4));
  many(s, grid(8, 8, (u, v) => { const x = (u - .5) * 2, w = .55 * sin(PI * pow(v * .9 + .07, .7)); return [x * w, v * 1.5, .3 * v * v + x * x * .25]; }), mat("#ffffff"), 9, (i) => ({ p: P(rr(70, 97), rr(104, 117), .2), rot: [0, 0, R() * 6], s: rr(1, 1.7), c: ["#e77a14", "#ffbf3c", "#c9294a"][i % 3] }));
}, { keyAt: [-130, 110, 130], key: 2.1, sky: 1.1, env: 1, warm: [.62, .42, .26] });
function max0(x) { return Math.max(0, x); }
