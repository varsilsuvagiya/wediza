// Scene of bs-kadali.mjs: seen from the yard. Two banana plants are tied to the door posts, lamp light comes from inside.
import { P, PI, R, abs, ball, brass, clamp, coconut, cos, fbm, gold, grid, jasmine, leaf, many, marigold, mat, max, noise, pow, put, rr, shoot, sin, smooth, spline, tex, tube, turned, vcol, T } from "kit";

const wall = () => tex(1080, 2160, (g, w, h) => {
  const q = g.createRadialGradient(w / 2, h * .5, 80, w / 2, h * .5, h * .58); q.addColorStop(0, "#fff6e2"); q.addColorStop(.45, "#fdebcd"); q.addColorStop(.75, "#f5cf9f"); q.addColorStop(1, "#dd9b62"); g.fillStyle = q; g.fillRect(0, 0, w, h);
  const im = g.getImageData(0, 0, w, h), d = im.data; for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i += 4) { const n = (fbm(x / 90, y / 120) - .5) * 9 + (R() - .5) * 4; d[i] += n; d[i + 1] += n; d[i + 2] += n; } g.putImageData(im, 0, 0);
});
const blade = () => tex(1024, 2048, (g, w, h) => {
  const q = g.createLinearGradient(0, 0, w, 0); q.addColorStop(0, "#54862c"); q.addColorStop(.3, "#3c7429"); q.addColorStop(.5, "#6d9c3a"); q.addColorStop(.7, "#3a7028"); q.addColorStop(1, "#5d8f30"); g.fillStyle = q; g.fillRect(0, 0, w, h);
  for (let i = -20; i < 420; i++) for (const e of [-1, 1]) { const y = h - i * 5.3, c = R(); g.strokeStyle = c > .6 ? `rgba(190,215,110,${rr(.1, .3)})` : `rgba(16,52,18,${rr(.1, .3)})`; g.lineWidth = rr(1, 3.4); g.beginPath(); g.moveTo(w / 2, y); g.quadraticCurveTo(w / 2 + e * w * .25, y - 24, w / 2 + e * w * .52, y - 90); g.stroke(); }
  const m = g.createLinearGradient(w * .48, 0, w * .52, 0); m.addColorStop(0, "#86a544"); m.addColorStop(.4, "#dbe59a"); m.addColorStop(1, "#7f9a3c"); g.fillStyle = m; g.fillRect(w * .484, 0, w * .032, h);
});
let skin;
/** A banana leaf along a spine of points; the halves droop and are torn between the ribs. */
function frond(s, pts, wid, droop, turn = 0, tears = 7) {
  skin ??= mat("#ffffff", { map: blade(), roughness: .42, envMapIntensity: .6, alphaTest: .5, emissive: "#5c7d14", emissiveIntensity: .05 });
  const c = new T.CatmullRomCurve3(pts), up = new T.Vector3(0, 0, 1), cut = Array.from({ length: tears }, () => [rr(.22, .93), R() > .5 ? 1 : -1, rr(.15, .6), rr(.004, .013)]);
  const g = grid(40, 260, (u, v) => {
    const x = (u - .5) * 2, t = c.getPoint(v), d = c.getTangent(v), e = new T.Vector3().crossVectors(d, up).normalize().applyAxisAngle(d, turn), n = new T.Vector3().crossVectors(e, d), half = wid * pow(clamp(sin(PI * pow(clamp(v * .97 + .015), .8))), .55) * .5, a = abs(x);
    let gap = 0; for (const [at, side, deep, w] of cut) if (x * side > 0) { const q = (v - at - a * .03) / w; if (abs(q) < 1 && a > deep) gap = max(gap, (1 - abs(q)) * smooth(deep, 1, a)); }
    return t.addScaledVector(e, x * half * (1 - gap * .55)).addScaledVector(n, -droop * a * a * half + sin(v * 70 + x * 2) * .16 * a - gap * 2.4 + (a < .05 ? .25 : 0)).add(new T.Vector3(0, -droop * a * a * half * .5, 0)).toArray();
  });
  put(s, g, skin);
}
export const draw = (W, N) => shoot(W, N, (s) => {
  const wl = wall(); put(s, new T.PlaneGeometry(100, 200), mat("#ffffff", { map: wl, emissive: "#ffffff", emissiveMap: wl, emissiveIntensity: .12, roughness: 1, envMapIntensity: .15 }), P(50, 100, -14)); put(s, new T.PlaneGeometry(400, 500), mat("#d99e68"), P(50, 100, -15));
  for (const m of [0, 1]) { // the right plant is not a mirror of the left one
    const X = (x) => (m ? 100 - x : x), j = m ? 1.5 : 0, pt = (a) => a.map(([x, y, z]) => P(X(x - 1.5), y + j, z));
    const stem = new T.Color("#8fae4c"), base = new T.Color("#8a6a3c"), dark = new T.Color("#54722f");
    for (const [off, r0, h0] of [[0, 6.6, 0], [-3.6, 5, -3], [3.2, 4.4, 22]]) put(s, grid(30, 160, (u, v) => { const a = u * 2 * PI, r = (r0 - 1.5 * v) * (1 + .05 * sin(a * 2 + v * 6)); return P(X(.8 + off * (1 - v * .6)) + cos(a) * r, 192 - v * (200 - h0) , sin(a) * r + off * .3).toArray(); }, (u, v) => { const n = noise(u * 16, v * 3), k = noise(u * 46, v * 14); return stem.clone().lerp(dark, n * .8).lerp(base, clamp(smooth(.35, 0, v) * .8 + (k > .76 ? .4 : 0))); }), vcol({ roughness: .5, envMapIntensity: .5 }));
    frond(s, pt([[4, 52, 0], [8, 26, 6], [24, 9, 10], [46, 9, 9], [58, 22, 6]]), 17, .5, m ? -.5 : .5, 8); frond(s, pt([[3, 54, -3], [6, 30, -5], [18, 14, -6], [33, 21, -5], [39, 36, -4]]), 14, .5, m ? -.35 : .35, 6);
    frond(s, pt([[3, 50, -2], [1, 24, -4], [3, 4, -5], [10, -14, -5]]), 18, .3, m ? -.15 : .15, 6); frond(s, pt([[4, 56, 7], [8, 43, 12], [14, 40, 14], [18.5, 48, 13], [18.5, 60, 11]]), 9.5, .45, m ? -.3 : .3, 5); frond(s, pt([[2, 64, 7], [-2, 50, 12], [-7, 48, 13], [-12, 62, 12]]), 13, .4);
    // fruit: hands of green fingers turning yellow, and the maroon flower
    const ax = m ? 92.6 : 7.4, top = m ? 72 : 78; put(s, tube([P(X(5), 56, 8), P(X(7.4), 62, 13), P(ax, top, 12), P(ax, top + 26, 12), P(ax, top + 34, 12)], 1, 10), mat("#7d9440"));
    for (let h = 0; h < 4; h++) for (let i = 0; i < 9; i++) { const a = i / 9 * 2 * PI + h * .35, L = 6.4 - h * .6, r = 1.3 - h * .1, y = top + 2 + h * 5.4, b = P(ax + cos(a) * .8, y, 12 + sin(a) * .8), c = b.clone().add(new T.Vector3(cos(a) * L * .6, -.8, sin(a) * L * .6)), e = b.clone().add(new T.Vector3(cos(a) * L * .82, L * .7, sin(a) * L * .82)); put(s, tube([b, c, e], (v) => r * pow(sin(PI * clamp(v * .9 + .07)), .45) + .1, 8), mat(["#a9b53c", "#c3bd3e", "#93a936"][(i + h) % 3], { roughness: .45 })); }
    const bud = P(ax, top + 38, 12); put(s, ball(4, (x, y) => (y < 0 ? 1 + .35 * pow(-y, 3) : 1), (u, v) => new T.Color("#7d1f45").lerp(new T.Color("#a83a5c"), fbm(u * 20, v * 2))), vcol({ roughness: .45 }), bud, [0, 0, 0], [.82, 1.35, .82]);
    for (const q of [-1, 1]) put(s, grid(14, 20, (u, v) => { const a = (u - .5) * 1.7, r = 3.6 * sin(PI * clamp(v * .8 + .12)); return [sin(a) * r, 4.5 - v * 7.5, cos(a) * r + pow(v, 2) * 2.4]; }), mat("#9a2f58", { roughness: .5 }), bud, [0, q * .8, 0]);
  }
  // the threshold: stone step, rice-flour line, kalash between two lamps
  const stone = tex(1024, 200, (g, w, h) => { g.fillStyle = "#b27a4f"; g.fillRect(0, 0, w, h); for (let i = 0; i < 5000; i++) { g.fillStyle = R() > .5 ? "rgba(255,220,180,.12)" : "rgba(70,30,10,.12)"; g.fillRect(R() * w, R() * h, rr(1, 5), rr(1, 3)); } g.strokeStyle = "#fff4e2"; g.fillStyle = "#fff4e2"; g.lineWidth = 5; for (let i = -1; i < 17; i++) { const x = (i + .5) * w / 16; g.beginPath(); g.arc(x, 128, 30, PI, 0); g.stroke(); g.beginPath(); g.arc(x, 128, 15, PI, 0); g.stroke(); for (const d of [-32, 0]) { g.beginPath(); g.arc(x + d, d ? 82 : 86, 5.5, 0, 7); g.fill(); } } g.fillRect(0, 130, w, 6); });
  put(s, new T.BoxGeometry(104, 15, 30), mat("#ffffff", { map: stone, roughness: .9 }), P(50, 196.5, 4)); put(s, new T.BoxGeometry(104, 2.4, 32), mat("#c48d60", { roughness: .8 }), P(50, 188.6, 4.6));
  const spun = (pts, p, k = 1, m = brass({ bumpScale: .3 })) => put(s, turned(spline(pts.map(([r, h]) => [r, h, 0]), 90).map((v) => [v.x, v.y]), 100), m, p, [-PI / 2, 0, 0], k);
  const K = P(50, 187.4, 8); spun([[0, 0], [5, 0], [5.4, .8], [4.4, 1.6], [6.5, 3], [10.2, 7], [10.6, 10.5], [8.6, 14.4], [5.2, 16.6], [4.8, 18.4], [6.6, 20], [7.4, 20.6], [7.2, 21], [5.5, 20.4]], K);
  for (const y of [9, 10.5]) put(s, new T.TorusGeometry(10.55, .28, 10, 90), gold(), K.clone().add(new T.Vector3(0, y, 0)), [PI / 2, 0, 0]); for (let i = 0; i < 3; i++) put(s, new T.SphereGeometry(.8, 12, 8).scale(.65, 1.5, .4), mat("#b5172f"), K.clone().add(new T.Vector3((i - 1) * 2, 13.1, 9.2)), [-.5, 0, 0]);
  const M = K.clone().add(new T.Vector3(0, 20, 0)); for (const [a, l] of [[1.15, 13], [-1.15, 13], [.62, 14], [-.62, 14], [.2, 13.5], [-.2, 13.5]]) { const o = leaf(s, M.clone().add(new T.Vector3(0, 0, abs(a) > 1 ? 1 : 3)), l, 5.2, a, { lift: .12, curl: .1 }); o.rotation.x = .1; }
  coconut(s, M.clone().add(new T.Vector3(0, 5.2, 3)), 6); 
  for (let i = 0; i < 15; i++) { const a = (i / 14 - .5) * 2.5; marigold(s, K.clone().add(new T.Vector3(sin(a) * 9.6, 16.4 - cos(a) * 4.6 , 4 + cos(a) * 6.6)), 1.75, i % 2 ? ["#e08a10", "#ffd04a"] : undefined, [-.2, a * .7]); }
  for (const x of [26, 74]) { const L = P(x, 187.4, 9); spun([[0, 0], [4.4, 0], [4.6, .7], [2, 1.6], [1, 3.4], [1.5, 5], [.9, 6.6], [1, 11], [1.6, 12], [1, 13], [3.6, 14], [5.2, 15.8], [5, 16], [3, 15.2], [0, 15]], L);
    put(s, grid(20, 24, (u, v) => { const a = u * 2 * PI, r = 1.5 * pow(sin(PI * pow(v * .97 + .015, .6)), .9); return [cos(a) * r + .25 * sin(v * 3), v * 7.5, sin(a) * r]; }, (u, v) => new T.Color("#ffd84a").lerp(new T.Color("#ee6a08"), pow(v, 1.1))), new T.MeshBasicMaterial({ vertexColors: true }), L.clone().add(new T.Vector3(0, 15.6, 3))).castShadow = false;
    const halo = tex(256, 256, (g) => { const q = g.createRadialGradient(128, 128, 0, 128, 128, 128); q.addColorStop(0, "rgba(255,190,80,.6)"); q.addColorStop(.35, "rgba(255,190,90,.28)"); q.addColorStop(1, "rgba(255,170,70,0)"); g.fillStyle = q; g.fillRect(0, 0, 256, 256); }); const hm = put(s, new T.PlaneGeometry(34, 34), new T.MeshBasicMaterial({ map: halo, transparent: true, depthWrite: false }), L.clone().add(new T.Vector3(0, 18.5, -8))); hm.castShadow = hm.receiveShadow = false; }
  for (const [x, c] of [[36.5, 1], [63.5, 0], [41, 0], [59, 1]]) marigold(s, P(x, 186.6, 15), 2.6, c ? undefined : ["#e08a10", "#ffd04a"], [-.9, 0]); for (const x of [33, 67, 45, 55]) jasmine(s, P(x, 187, 16), 1.9, [-.8, 0]);
  many(s, new T.SphereGeometry(.35, 8, 6), mat("#fff7e6"), 30, () => ({ p: P(rr(14, 86), 187.3, rr(12, 19)), s: [1.4, .6, 1] }));
}, { keyAt: [-70, 120, 170], key: 1.9, sky: 1.05, keyCol: "#ffeccb", skyCol: "#fff0e2", warm: [.6, .42, .26] });
