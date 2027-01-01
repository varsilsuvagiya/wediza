// Scene of bs-chunri.mjs. The cloth hangs like a jholi: pleats run from one gathered end to the other and open round the blessings.
import { P, PI, R, abs, clamp, coconut, cos, exp, fbm, gloss, grid, hypot, jasmine, leaf, mango, many, marigold, mat, mix, pomegranate, pow, put, rice, rose, rr, shoot, sin, smooth, sqrt, tex, weaveTex, T, bangle } from "kit";

const bandhani = () => tex(4096, 2048, (g, w, h) => {
  const q = g.createLinearGradient(0, 0, 0, h); q.addColorStop(0, "#5f0c24"); q.addColorStop(.13, "#6d1029"); q.addColorStop(.135, "#a81a35"); q.addColorStop(.5, "#b31f3a"); q.addColorStop(.865, "#a81a35"); q.addColorStop(.87, "#6d1029"); q.addColorStop(1, "#5f0c24"); g.fillStyle = q; g.fillRect(0, 0, w, h);
  const dot = (x, y, r, c = "#fff0c9") => { x += rr(-1.5, 1.5); y += rr(-1.5, 1.5); r *= rr(.85, 1.12); g.fillStyle = c; g.beginPath(); g.roundRect(x - r, y - r, 2 * r, 2 * r, r * .7); g.fill(); g.fillStyle = "#a31c39"; g.beginPath(); g.arc(x, y, r * .36, 0, 7); g.fill(); };
  const ring = (x, y, r, n, s, c) => { for (let i = 0; i < n; i++) dot(x + cos(i / n * 2 * PI) * r, y + sin(i / n * 2 * PI) * r, s, c); };
  for (let i = 0; i < 12; i++) for (let j = 0; j < 3; j++) { const x = (i + (j % 2) / 2 + .25) * w / 12, y = h * (.27 + j * .23); ring(x, y, 104, 30, 8.5); ring(x, y, 80, 22, 8, "#ffc24a"); ring(x, y, 52, 8, 10); ring(x, y, 28, 8, 7, "#ffc24a"); dot(x, y, 10); for (let k = 0; k < 4; k++) for (let m = 0; m < 3; m++) dot(x + w / 24 + (k - 1.5) * 24 + (m % 2) * 12 - 18, y + (m - 1) * 24, 7, "#ffe3a0"); }
  for (let i = 0; i < 46; i++) for (let j = 0; j < 3; j++) dot((i + (j % 2) / 2) * w / 46, h * (.155 + j * .0), 6);
  for (const y0 of [0, .87]) { for (let i = 0; i < 90; i++) for (let k = 0; k < 7; k++) dot((i + k / 7) * w / 90, h * (y0 + .035) + abs(k - 3.5) * 26, 7, "#ffcf66"); }
  for (const y0 of [0, .982]) { g.fillStyle = "#e3a53a"; g.fillRect(0, h * y0, w, h * .018); } for (const y0 of [.123, .871]) { g.fillStyle = "#e3a53a"; g.fillRect(0, h * y0, w, h * .006); }
});

const C = { x: 50, y: 153 }, pile = (x, y) => 7 + 7.5 * Math.max(0, 1 - pow(hypot((x - C.x) / 31, (y - C.y) / 21.5), 2.2));
export const draw = (W, N) => shoot(W, N, (s) => {
  put(s, new T.PlaneGeometry(130, 230, 1, 1), mat("#f8eecb", { bumpMap: weaveTex(150, 260), bumpScale: .5, roughness: 1, envMapIntensity: .2 }), P(50, 100, -1));
  // u runs along the pleats, v from the upper hem to the lower one
  const f = (u, v) => {
    const t = (u - .5) * 2, e = abs(t), open = pow(cos(clamp(e, 0, 1) * PI / 2), .85), a = (v - .5) * 2;
    const wob = (fbm(u * 5 + 3, v * 3) - .5) * 3.5 * open, half = mix(9, 42 - (a < 0 ? 7 : 0), open), yc = mix(103, 155, pow(1 - e * e, .8));
    const x = 50 + t * 62, y = yc + a * half + wob, d = hypot((x - C.x) / 35, (y - C.y) / 27), amp = mix(2, 1.35, open) * smooth(.72, 1.3, d);
    const ph = a * 21 + sin(u * 6 + a * 3) * 1.1 + fbm(u * 3, v * 5) * 5, fold = pow(.5 + .5 * sin(ph), .7) + .35 * sin(ph * 2.3 + u * 9), bowl = 19 * smooth(.35, 1.25, d) * (1 - .35 * smooth(1.25, 2, d));
    const hem = exp(-pow((1 - abs(a)) * 9, 2)) * (1.2 * sin(u * 44 + a) + .8 * sin(u * 21)) * open;
    return P(x, y + hem * .5, 2 + bowl + fold * amp * 2.1 + hem).toArray();
  };
  const cloth = bandhani(); put(s, grid(520, 420, f), mat("#ffffff", { map: cloth, bumpMap: weaveTex(200, 110), bumpScale: .35, roughness: .62, envMapIntensity: .45 }));
  // the blessings
  put(s, grid(60, 60, (u, v) => { const x = C.x + (u - .5) * 62, y = C.y + (v - .5) * 43; return P(x, y, pile(x, y) - .4).toArray(); }), mat("#f1e2ba"));
  rice(s, 15500, () => { const a = R() * 2 * PI, q = sqrt(R()) * (R() < .04 ? 1.16 : 1) * (.93 + .1 * sin(a * 5 + 1) * sin(a * 2)), x = C.x + cos(a) * q * 31, y = C.y + sin(a) * q * 21.5; return P(x, y, pile(x, y) + rr(-.2, .5)); });
  leaf(s, P(35, 140, 15), 19, 7.5, .95); leaf(s, P(42, 137, 16), 18, 7, .3); leaf(s, P(63, 138, 15), 18, 7, -.75); leaf(s, P(70, 148, 13), 17, 7, -1.5); leaf(s, P(30, 156, 13), 16, 7, 1.9);
  coconut(s, P(48, 147, 20), 9.6, [.35, 0, .38]);
  pomegranate(s, P(65.5, 148, 18), 7.6, [.5, 0, -.5]); mango(s, P(34, 151.5, 17), 6.9, [.1, .3, .9]); mango(s, P(62.5, 162.5, 16), 6.3, [.1, -.4, -1.9]);
  marigold(s, P(47.5, 163, 16), 6.6, undefined, [-.2, 0]); marigold(s, P(37, 164, 13.5), 5.4, ["#e08a10", "#ffd04a"], [-.3, -.2]); marigold(s, P(74, 158, 12.5), 5, ["#e08a10", "#ffd04a"], [-.1, .3]); marigold(s, P(56, 139, 18), 4.6, undefined, [.3, 0]); marigold(s, P(26.5, 146, 12), 4.3, undefined, [0, -.3]);
  marigold(s, P(26, 156, 12), 4.6, undefined, [-.1, -.3]); marigold(s, P(68.5, 167, 12), 4.4, undefined, [-.3, .2]); rose(s, P(34, 143, 14), 4.2, "#b8234b", [.2, -.3]); rose(s, P(72, 144.5, 15), 3.6, "#d8527a", [.2, .3]);
  rose(s, P(56, 168.5, 13), 4.3, "#d8527a", [-.3, 0]); for (const [x, y] of [[30, 163], [43, 171], [66, 170], [77, 149], [24, 154], [71, 166], [50, 173]]) jasmine(s, P(x, y, pile(x, y) + 1.2), 2.7, [rr(-.3, .3), rr(-.3, .3)]);
  const glass = gloss("#17704a", { roughness: .08, emissive: "#03301c", emissiveIntensity: .5 }); bangle(s, P(74.5, 139, 15), 5.2, glass, [.35, .3, 0], .5); bangle(s, P(75.3, 139.6, 16), 5.2, gloss("#c98a1c", { metalness: .7 }), [.42, .3, 0], .4);
  // petals and rice that slipped out
  many(s, grid(8, 8, (u, v) => { const x = (u - .5) * 2, w = .55 * sin(PI * pow(v * .9 + .07, .7)); return [x * w, v * 1.5, .3 * v * v + x * x * .25]; }), mat("#ffffff"), 26, (i) => ({ p: P(i % 2 ? rr(4, 34) : rr(68, 96), i % 2 ? rr(188, 199) : rr(180, 199), -.6), rot: [0, 0, R() * 6], s: rr(.9, 1.5), c: ["#e77a14", "#ffbf3c", "#c9294a"][i % 3] }));
}, { keyAt: [-130, 120, 110], sky: 1, key: 2.25 });
