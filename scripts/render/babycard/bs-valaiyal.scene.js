// Scene of bs-valaiyal.mjs. Ninety-odd bangles lean on each other round one circle; the cloth under them is dyed with turmeric.
import { P, PI, R, abs, bangle, cos, fbm, gloss, gold, grid, jasmine, leaf, many, marigold, mat, pow, put, rr, shoot, sin, smooth, tex, weaveTex, T } from "kit";

const cloth = () => tex(1080, 2160, (g, w, h) => {
  const q = g.createRadialGradient(w / 2, h * .35, 60, w / 2, h * .45, h * .62); q.addColorStop(0, "#f6ca5c"); q.addColorStop(.6, "#eeb943"); q.addColorStop(1, "#dd9a29"); g.fillStyle = q; g.fillRect(0, 0, w, h);
  const im = g.getImageData(0, 0, w, h), d = im.data; for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i += 4) { const n = (fbm(x / 130, y / 170) - .5) * 20 + (R() - .5) * 7; d[i] += n * .6; d[i + 1] += n; d[i + 2] += n * 1.1; } g.putImageData(im, 0, 0);
  // woven border at the foot: a red band with temple points and gold lines
  const y0 = h * .945; g.fillStyle = "#9c1b2c"; g.fillRect(0, y0, w, h); for (let i = 0; i < 27; i++) { const x = i * w / 27, s = w / 27; g.beginPath(); g.moveTo(x, y0 + 1); g.lineTo(x + s / 2, y0 - 46); g.lineTo(x + s, y0 + 1); g.fill(); } g.fillStyle = "#f0c25a"; for (const [a, t] of [[14, 5], [26, 3], [84, 3], [94, 5]]) g.fillRect(0, y0 + a, w, t); for (let i = 0; i < 40; i++) { const x = (i + .5) * w / 40; g.beginPath(); g.moveTo(x, y0 + 40); g.lineTo(x + 9, y0 + 56); g.lineTo(x, y0 + 72); g.lineTo(x - 9, y0 + 56); g.fill(); }
});
export const draw = (W, N) => shoot(W, N, (s) => {
  put(s, grid(160, 320, (u, v) => { const x = u * 100, y = v * 200; return P(x, y, 1.6 * pow(abs(sin(x * .035 + y * .021 + fbm(x * .03, y * .02) * 3)), 6) * (1 - .8 * smooth(92, 118, y))).toArray(); }), mat("#ffffff", { map: (() => { const t = cloth(); t.flipY = false; return t; })(), bumpMap: weaveTex(130, 260), bumpScale: .6, roughness: .95, envMapIntensity: .2 })); put(s, new T.PlaneGeometry(300, 400), mat("#e2a230"), P(50, 100, -1));
  const C = [50, 56], RR = 36.5, n = 92, g = (c, e) => gloss(c, { roughness: .06, emissive: e, emissiveIntensity: .55, envMapIntensity: 1.2 });
  const green = g("#0c6a30", "#04351a"), deep = g("#074425", "#022613"), red = g("#a80f26", "#3d0209"), wine = g("#8f1029", "#2c0209"), gl = gold(), run = [green, green, deep, green, green, gl, red, red, wine, red, red, gl];
  const dot = new T.SphereGeometry(.2, 8, 6);
  for (let i = 0; i < n; i++) {
    const a = i / n * 2 * PI, m = run[i % run.length], r = 9.6 + rr(-.25, .25), o = new T.Group();
    o.position.copy(P(C[0] + cos(a) * (RR + rr(-.3, .3)), C[1] - sin(a) * (RR + rr(-.3, .3)), 7.5)); o.rotation.set(0, 0, a); s.add(o);
    const h = new T.Group(); h.rotation.set(-.98 + rr(-.03, .03), rr(-.03, .03), 0); o.add(h); // leans on the one before it
    bangle(h, null, r, m, [0, 0, 0], m === gl ? .5 : .62);
    if (m !== gl && i % 3 === 0) many(h, dot, gl, 44, (k) => ({ p: new T.Vector3(cos(k / 44 * 2 * PI) * r, sin(k / 44 * 2 * PI) * r, .6) }));
  }
  // flowers where the ring closes
  for (const [x, y, t] of [[35, 98, 1.25], [43, 101, 2.2], [57, 101, -2.2], [65, 98, -1.25]]) leaf(s, P(x + (50 - x) * .4, y - 3, 13), 15, 6, t, { lift: -.1 });
  marigold(s, P(50, 95, 18), 7.4); marigold(s, P(40.6, 94.5, 15), 5.6, ["#e08a10", "#ffd04a"], [0, -.25]); marigold(s, P(59.4, 94.5, 15), 5.6, ["#e08a10", "#ffd04a"], [0, .25]);
  for (const [x, y] of [[45.5, 101], [54.5, 101], [34.5, 92.5], [65.5, 92.5], [45, 88.5], [55.5, 88.5]]) jasmine(s, P(x, y, 19), 3);
  bangle(s, P(91, 111, 3), 7.5, red, [.05, 0, 0], .6); bangle(s, P(93.5, 113, 4), 7.5, green, [.1, .05, 0], .6); bangle(s, P(6, 8, 3.2), 7.5, green, [0, .05, 0], .6);
}, { keyAt: [-120, 130, 130], key: 2.1, sky: 1.05, keyCol: "#fff3e2" });
