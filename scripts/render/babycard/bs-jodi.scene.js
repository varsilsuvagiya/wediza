// Scene of bs-jodi.mjs: the floor by the door from above. Hers on the left, his on the right, the tiny pair inside the rangoli.
import { P, PI, R, abs, clamp, cos, fbm, gold, grid, jasmine, leaf, many, marigold, mat, max, pow, put, rr, shoot, sin, smooth, tex, tube, weaveTex, T } from "kit";

const floorTex = () => tex(1080, 2160, (g, w, h) => {
  const q = g.createLinearGradient(0, 0, w * .4, h); q.addColorStop(0, "#fdeee6"); q.addColorStop(.55, "#f9dfd4"); q.addColorStop(1, "#efc5b4"); g.fillStyle = q; g.fillRect(0, 0, w, h);
  const im = g.getImageData(0, 0, w, h), d = im.data; for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i += 4) { const n = (fbm(x / 110, y / 90) - .5) * 12 + (R() - .5) * 7; d[i] += n * .6; d[i + 1] += n; d[i + 2] += n; } g.putImageData(im, 0, 0);
});
/** Rangoli powder: laid in grains, so edges stay soft. */
const rangoli = (height) => tex(1536, 1536, (g, w) => {
  const c = w / 2, k = w / 60, col = (x) => (height ? "#b8b8b8" : x); if (height) { g.fillStyle = "#404040"; g.fillRect(0, 0, w, w); } g.translate(c, c);
  const shape = (n, r0, r1, wd, fill, line, off = 0) => { for (let i = 0; i < n; i++) { g.save(); g.rotate((i + off) / n * 2 * PI); g.beginPath(); g.moveTo(0, -r0 * k); g.bezierCurveTo(wd * k, -(r0 + (r1 - r0) * .35) * k, wd * .8 * k, -(r0 + (r1 - r0) * .8) * k, 0, -r1 * k); g.bezierCurveTo(-wd * .8 * k, -(r0 + (r1 - r0) * .8) * k, -wd * k, -(r0 + (r1 - r0) * .35) * k, 0, -r0 * k); g.fillStyle = col(fill); g.fill(); g.strokeStyle = col(line); g.lineWidth = .42 * k; g.lineJoin = "round"; g.stroke(); g.restore(); } };
  const ring = (r, t, x) => { g.strokeStyle = col(x); g.lineWidth = t * k; g.beginPath(); g.arc(0, 0, r * k, 0, 7); g.stroke(); }, dots = (n, r, s, x, off = 0) => { g.fillStyle = col(x); for (let i = 0; i < n; i++) { const a = (i + off) / n * 2 * PI; g.beginPath(); g.arc(cos(a) * r * k, sin(a) * r * k, s * k, 0, 7); g.fill(); } };
  shape(16, 18, 26.5, 3.6, "#9c2f4c", "#fffaf0"); shape(16, 18.4, 23.4, 1.7, "#e9a23a", "#fffaf0"); shape(16, 19, 24.6, 1.7, "#5b6e3f", "#fffaf0", .5); dots(16, 27.9, .55, "#fffaf0", 0); dots(16, 26.4, .5, "#e9a23a", .5);
  ring(17, 2, "#e9a23a"); ring(18.2, .5, "#fffaf0"); ring(15.8, .5, "#fffaf0"); dots(40, 17, .42, "#9c2f4c"); shape(24, 12.6, 15.5, 1.4, "#d8607c", "#fffaf0"); ring(12.3, .45, "#fffaf0"); dots(48, 11.5, .24, "#fffaf0");
  if (!height) { g.setTransform(1, 0, 0, 1, 0, 0); const im = g.getImageData(0, 0, w, w), s = new Uint8ClampedArray(im.data), d = im.data; for (let y = 2; y < w - 2; y++) for (let x = 2; x < w - 2; x++) { const i = (y * w + x) * 4, j = ((y + Math.round(rr(-2.4, 2.4))) * w + x + Math.round(rr(-2.4, 2.4))) * 4, n = (R() - .5) * 34; d[i] = s[j] + n; d[i + 1] = s[j + 1] + n; d[i + 2] = s[j + 2] + n; d[i + 3] = s[j + 3]; } g.putImageData(im, 0, 0); }
}, { srgb: !height });
/** Upper of a mojdi laid flat (heel below, toe above): velvet with zardozi; the mouth is cut out. */
const MOUTH = (x, t) => { const e = t > .3 ? pow((t - .3) / .265, 2) : pow((.3 - t) / .262, 4); return pow(abs(x) / .74, 2.6) + e; };
const upper = (base, dark, second) => tex(1024, 2048, (g, w, h) => {
  const q = g.createLinearGradient(0, 0, w, 0); q.addColorStop(0, dark); q.addColorStop(.5, base); q.addColorStop(1, dark); g.fillStyle = q; g.fillRect(0, 0, w, h); for (let i = 0; i < 20000; i++) { g.fillStyle = R() > .5 ? "rgba(255,255,255,.045)" : "rgba(0,0,0,.07)"; g.fillRect(R() * w, R() * h, 3, 6); }
  const Y = (t) => h * (1 - t), G = ["#f3c765", "#d99a35", "#ffe3a0"], bead = (x, y, r, c) => { g.fillStyle = "rgba(40,10,0,.4)"; g.beginPath(); g.arc(x + 2, y + 3, r, 0, 7); g.fill(); g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.fillStyle = "rgba(255,255,255,.55)"; g.beginPath(); g.arc(x - r * .3, y - r * .3, r * .3, 0, 7); g.fill(); };
  const pet = (x, y, a, l, b, c) => { g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = c; g.beginPath(); g.ellipse(0, -l / 2, b, l / 2, 0, 0, 7); g.fill(); g.strokeStyle = G[0]; g.lineWidth = 5; g.stroke(); g.strokeStyle = "rgba(120,60,0,.35)"; g.lineWidth = 1.5; for (let i = 1; i < 8; i++) { g.beginPath(); g.moveTo(-b, -l * i / 8 + 4); g.lineTo(b, -l * i / 8 - 4); g.stroke(); } g.restore(); };
  const cy = Y(.735); for (let i = 0; i < 12; i++) pet(w / 2, cy, i / 12 * 2 * PI, 150, 24, i % 2 ? second : G[1]); for (let i = 0; i < 12; i++) bead(w / 2 + cos(i * PI / 6) * 172, cy + sin(i * PI / 6) * 172, 11, "#fff6e0"); bead(w / 2, cy, 34, G[0]); for (let i = 0; i < 10; i++) bead(w / 2 + cos(i * PI / 5) * 52, cy + sin(i * PI / 5) * 52, 9, "#fff6e0");
  for (const d of [-1, 1]) { g.strokeStyle = G[0]; g.lineWidth = 9; g.beginPath(); g.moveTo(w / 2 + d * 60, Y(.84)); g.bezierCurveTo(w / 2 + d * 330, Y(.84), w / 2 + d * 390, Y(.72), w / 2 + d * 400, Y(.58)); g.stroke(); g.beginPath(); g.moveTo(w / 2 + d * 440, Y(.6)); g.lineTo(w / 2 + d * 440, Y(.04)); g.stroke(); for (let i = 0; i < 7; i++) { const t = .05 + i * .085; pet(w / 2 + d * 440, Y(t), d * (i % 2 ? 1.3 : 2), 46, 13, i % 2 ? second : G[2]); } for (let i = 0; i < 4; i++) pet(w / 2 + d * (140 + i * 75), Y(.836 - i * i * .006), d * (i % 2 ? .6 : 2.4), 64, 17, i % 2 ? second : G[2]); }
  for (let i = 0; i < 5; i++) pet(w / 2, Y(.865 + i * .026), 0, 46, 24 - i * 3, i % 2 ? second : G[1]);
  const im = g.getImageData(0, 0, w, h), d = im.data; for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i += 4) { const m = MOUTH((x / w - .5) * 2, 1 - y / h), e = abs(x / w - .5) * 2; if (m < 1) d[i + 3] = 0; else if (m < 1.34) { const s = .75 + .25 * sin((x + y) * .35); d[i] = 236 * s; d[i + 1] = 178 * s; d[i + 2] = 78 * s; } else if (e > .955) { d[i] = 214; d[i + 1] = 152; d[i + 2] = 60; } } g.putImageData(im, 0, 0);
});
const wide = (t) => (t < .5 ? .7 + .08 * cos(t * 9) + .12 * smooth(.2, .5, t) : .9 + .12 * sin((t - .5) * 7.5)) * pow(clamp(t / .09), .42) * (t > .68 ? pow(clamp(1 - pow((t - .68) / .325, 2.1)), .78) : 1);
function mojdi(s, x, y, L, W, turn, side, m, lining) {
  const o = new T.Group(); o.position.copy(P(x, y, .2)); o.rotation.set(0, 0, turn); s.add(o);
  const k = W, cx = (t) => side * k * .2 * sin(t * PI * 1.1), at = (e, t) => [cx(t) + e * wide(t) * k, t * L];
  for (const [z, gr, c] of [[0, 1.07, "#6d3d20"], [.45, 1.05, "#b97a42"], [.9, 1.02, "#8a4f2a"]]) put(o, grid(24, 120, (u, v) => { const e = (u - .5) * 2, [a, b] = at(e * gr, v); return [a, b * 1.012 - .2, z + .45 * pow(1 - pow(abs(e), 8), .5)]; }), mat(c, { roughness: .6 }));
  put(o, grid(30, 100, (u, v) => { const e = (u - .5) * 2, [a, b] = at(e * .95, .01 + v * .9); return [a, b, 1.45 + .35 * pow(abs(e), 3) + .1 * sin(v * 60) * sin(u * 40)]; }), mat(lining, { roughness: .9, bumpMap: weaveTex(20, 60), bumpScale: .5 }));
  const H = (t) => k * (.82 + .25 * smooth(.35, .62, t) - .55 * smooth(.66, 1, t)) * pow(clamp(t / .05), .4);
  const shape = (inset) => grid(90, 200, (u, v) => { const e = (u - .5) * 2, t = .003 + v * .994, [a, b] = at(e, t); return [a, b, 1.2 + H(t) * pow(max(0, 1 - pow(abs(e), 3.2)), .6) - inset]; });
  const skin = mat("#ffffff", { map: m, alphaTest: .5, roughness: .55, envMapIntensity: .75, bumpMap: m, bumpScale: 2.5, side: T.DoubleSide }); put(o, shape(0), skin); put(o, shape(.25), mat("#6b3a20", { map: m, alphaTest: .5, roughness: .9 }));
  const rim = []; for (let i = 0; i <= 120; i++) { const a = i / 120 * 2 * PI, c = cos(a), q = sin(a), e = Math.sign(c) * pow(abs(c), 2 / 2.6) * .755, t = q > 0 ? .3 + .268 * q : .3 - .264 * pow(-q, .5), [X, Y] = at(e, t); rim.push(new T.Vector3(X, Y, 1.3 + H(t) * pow(1 - pow(abs(e), 3.2), .6))); } put(o, tube(rim, k * .05, 8), gold());
  // the curled toe
  const z0 = 1.3, c0 = cx(1), toe = [[c0, L * .965, z0 + .5], [c0, L * 1.02, z0 + .6], [c0 + side * k * .06, L + k * .62, z0 + 1.2], [c0 + side * k * .22, L + k * .78, z0 + 2.4], [c0 + side * k * .42, L + k * .6, z0 + 3.1], [c0 + side * k * .44, L + k * .36, z0 + 3]].map((p) => new T.Vector3(...p));
  put(o, tube(toe, (v) => k * (.17 - .1 * v), 12), gold({ color: "#d79a3e", roughness: .3 })); put(o, new T.SphereGeometry(k * .13, 16, 12), mat(lining), toe[5]);
}
export const draw = (W, N) => shoot(W, N, (s) => {
  put(s, new T.PlaneGeometry(100, 200), mat("#ffffff", { map: floorTex(), roughness: .8, envMapIntensity: .25 }), P(50, 100, 0)); put(s, new T.PlaneGeometry(300, 400), mat("#f3d3c5"), P(50, 100, -.3));
  const pow0 = put(s, new T.PlaneGeometry(60, 60), mat("#ffffff", { map: rangoli(false), bumpMap: rangoli(true), bumpScale: 4, alphaTest: .4, roughness: 1, envMapIntensity: .1 }), P(50, 155, .12)); pow0.castShadow = false;
  const her = upper("#a92850", "#741533", "#f2a3b4"), his = upper("#3f5a35", "#22371f", "#e8c98a"), wee = upper("#e0a02c", "#b97718", "#b4324f");
  mojdi(s, 10.4, 175.5, 34, 5.1, .05, -1, her, "#e9b9a6"); mojdi(s, 21.4, 174, 34, 5.1, -.07, 1, her, "#e9b9a6");
  mojdi(s, 78.6, 176.5, 37.5, 5.5, .06, -1, his, "#d9b98c"); mojdi(s, 90, 175, 37.5, 5.5, -.04, 1, his, "#d9b98c");
  mojdi(s, 46.4, 162.6, 14.5, 2.75, .09, -1, wee, "#f6d9cf"); mojdi(s, 53.4, 162.9, 14.5, 2.75, -.06, 1, wee, "#f6d9cf");
  // the wooden threshold with brass studs, and a few flowers on it
  const wood = tex(1080, 160, (g, w, h) => { g.fillStyle = "#6e3b24"; g.fillRect(0, 0, w, h); for (let i = 0; i < 260; i++) { const y = R() * h; g.strokeStyle = R() > .5 ? "rgba(168,98,58,.3)" : "rgba(45,18,8,.3)"; g.lineWidth = rr(.6, 3); g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(w * .3, y + rr(-8, 8), w * .6, y + rr(-8, 8), w, y + rr(-5, 5)); g.stroke(); } });
  put(s, new T.BoxGeometry(104, 14, 8), mat("#ffffff", { map: wood, bumpMap: wood, bumpScale: 1.5, roughness: .5, envMapIntensity: .7 }), P(50, 197, 0)); put(s, new T.BoxGeometry(104, .7, .8), gold(), P(50, 191.6, 4)); for (let i = 0; i < 9; i++) put(s, new T.SphereGeometry(1, 20, 12).scale(1, 1, .6), gold(), P(6 + i * 11, 196, 4));
  leaf(s, P(40, 189, 3), 9, 4, 1.2); leaf(s, P(60, 189, 3), 9, 4, -1.2); marigold(s, P(50, 188.6, 4), 4.6); marigold(s, P(43, 189.4, 3.4), 3.4, ["#e08a10", "#ffd04a"]); marigold(s, P(57, 189.4, 3.4), 3.4, ["#e08a10", "#ffd04a"]); for (const [x, y] of [[38, 187], [62, 187], [46.5, 185], [53.5, 185]]) jasmine(s, P(x, y, 3.6), 2);
  many(s, grid(8, 8, (u, v) => { const x = (u - .5) * 2, w = .55 * sin(PI * pow(v * .9 + .07, .7)); return [x * w, v * 1.5, .3 * v * v + x * x * .25]; }), mat("#ffffff"), 16, (i) => ({ p: P(i % 2 ? rr(5, 36) : rr(64, 95), rr(180, 189), .3), rot: [0, 0, R() * 6], s: rr(.8, 1.3), c: ["#e77a14", "#ffbf3c", "#c9294a"][i % 3] }));
}, { keyAt: [-120, 120, 120], key: 2, sky: 1.1, keyCol: "#fff0e0" });
