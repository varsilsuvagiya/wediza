// Scene of ec-solitaire.mjs (runs in Chrome). Points are card coordinates in cqw (x right, y down); z is the height over the paper.
import * as T from "three";

let seed = 77;
const R = () => ((seed = (seed * 16807) % 2147483647) / 2147483647), rr = (a, b) => a + (b - a) * R();
const v3 = (x, y, z = 0) => new T.Vector3(x, y, z), { PI, sin, cos, max, min, sqrt, abs, floor, hypot, exp } = Math;
const mix = (a, b, t) => a + (b - a) * t;

/* ---------- the one line ---------- */
const RING = { x: 51, y: 138, r: 34.5 }, TILT = .31; // the ring leans to the right
const up = (d, s = 0) => [RING.x + sin(TILT) * d + cos(TILT) * s, RING.y - cos(TILT) * d + sin(TILT) * s]; // d along the axis of the ring, s across it
const r0 = RING.r, K = 1.2, at = (d, s) => up(r0 + .8 + d * K, s * K), S = { T1: at(20.2, -7.6), Tm: at(20.6, .2), T2: at(20, 7.7), G0: at(13.8, -13.2), G1: at(12.9, -5), G3: at(12.8, 5.2), G4: at(13.6, 13.3), C: at(0, 0) };
const arc = (r, a0, a1, n, dx = 0, dy = 0, wob = 0) => Array.from({ length: n }, (_, i) => { const a = mix(a0, a1, i / (n - 1)); return [RING.x + dx + sin(a) * (r + wob * sin(a * 2 + 1)), RING.y + dy - cos(a) * (r + wob * sin(a * 2 + 1))]; });
const curve = (pts) => new T.CatmullRomCurve3(pts.map((p) => v3(p[0], p[1])), false, "centripetal").getPoints(pts.length * 24).map((p) => [p.x, p.y]);
function bent(pts, rad) { // straight runs with small round bends, as wire bent over pliers
  const out = [pts[0]]; for (let i = 1; i < pts.length - 1; i++) { const p = pts[i], a = pts[i - 1], b = pts[i + 1], la = hypot(a[0] - p[0], a[1] - p[1]), lb = hypot(b[0] - p[0], b[1] - p[1]), q = min(rad, la * .3, lb * .3), A = [0, 1].map((k) => p[k] + (a[k] - p[k]) * q / la), B = [0, 1].map((k) => p[k] + (b[k] - p[k]) * q / lb);
    for (let t = 0; t <= 1.001; t += .125) out.push([0, 1].map((k) => (1 - t) * (1 - t) * A[k] + 2 * t * (1 - t) * p[k] + t * t * B[k])); } out.push(pts.at(-1)); return out; }
const near = (p, dx, dy) => [p[0] + dx, p[1] + dy];
function line() {
  const amp = curve([[-6, 61.1], [2.6, 61.5], [10.9, 61.6], [17.4, 61], [21.6, 58.8], [19.8, 56.2], [15.5, 52.9], [12.7, 49.8], [13.3, 47.1], [15.9, 46.5], [17.2, 48.5], [15.3, 51.1], [11.5, 53.6], [9.6, 56.4], [11.1, 58.9], [14.6, 59.1], [18.3, 56.5], [21.4, 53], [26.1, 51.9], [36, 53.4], [48, 55.3], [62, 55.6], [75, 53], [86, 52.6], [93.2, 56.6], [95.2, 64.1], [93.9, 73.5], [89.6, 81], near(S.T2, 2.2, -1)]);
  const { T1, Tm, T2, G0, G1, G3, G4, C } = S;
  const stone = bent([amp.at(-1), near(T2, .2, -.2), near(G4, .5, .2), near(C, .3, .2), near(G4, -1.3, -.1), near(G3, .1, .3), near(T2, -.3, .5), near(Tm, .3, -.2), near(G3, -.2, -.3), near(C, .1, -.9), near(G1, .1, -.2), near(Tm, -.3, .1), near(T1, -.3, -.2), near(G1, 0, .4), near(G0, .2, .5), near(T1, -.5, .6), near(G0, -.6, -.2), near(C, -.5, .4), up(r0 - .4, 1.8)], .75);
  const spin = (a) => { const t = Math.min(1, Math.max(0, (a - TILT - 2 * PI + .75) / 1.1)); return r0 - 3.3 * t * t * (3 - 2 * t); }; // the second turn slips inside the first
  const turns = Array.from({ length: 70 }, (_, i) => { const a = mix(TILT + .09, TILT + 2 * PI + 2.45, i / 69), q = spin(a) + .25 * sin(a * 2 + 1); return [RING.x + sin(a) * q, RING.y - cos(a) * q]; });
  const band = curve([up(r0 + .2, 1.6), ...turns, [44, 171.6], [33, 174.6], [20, 175.6], [7, 173.8], [-7, 169.6]]);
  const raw = [...amp, ...stone.slice(1), ...band.slice(1)], out = [v3(...raw[0])], ST = .22; let last = raw[0], rest = ST; // even steps
  for (let i = 1; i < raw.length; i++) { let [x, y] = raw[i], d = hypot(x - last[0], y - last[1]); while (d >= rest) { const t = rest / d; last = [mix(last[0], x, t), mix(last[1], y, t)]; out.push(v3(...last)); d = hypot(x - last[0], y - last[1]); rest = ST; } rest -= d; last = [x, y]; }
  for (let k = 0; k < 2; k++) for (let i = 1; i < out.length - 1; i++) { out[i].x = (out[i - 1].x + 2 * out[i].x + out[i + 1].x) / 4; out[i].y = (out[i - 1].y + 2 * out[i].y + out[i + 1].y) / 4; }
  // where the line meets itself it climbs over its earlier part
  const lift = out.map(() => 0); for (let i = 0; i < out.length; i++) for (let j = 0; j < i - 12; j++) if (hypot(out[i].x - out[j].x, out[i].y - out[j].y) < .95) lift[i] = max(lift[i], min(lift[j] + 1, 2.6));
  let z = lift.map((v) => v); for (let k = 0; k < 7; k++) z = z.map((v, i) => max(lift[i] * .98, ((z[i - 1] ?? v) + v + (z[i + 1] ?? v)) / 3)); for (let k = 0; k < 5; k++) z = z.map((v, i) => ((z[i - 1] ?? v) + v + (z[i + 1] ?? v)) / 3);
  out.forEach((p, i) => { p.z = z[i] * .95; }); return out;
}

/* ---------- paper with its washes ---------- */
function paper(W) {
  const H = W * 2, k = W / 100, mk = () => { const c = document.createElement("canvas"); c.width = W; c.height = H; return [c, c.getContext("2d")]; }, [c, g] = mk(), [b, h] = mk();
  g.fillStyle = "#f2d2cf"; g.fillRect(0, 0, W, H);
  const glow = (x, y, r, col) => { const q = g.createRadialGradient(x * k, y * k, 0, x * k, y * k, r * k); q.addColorStop(0, col); q.addColorStop(1, col.replace(/[\d.]+\)$/, "0)")); g.fillStyle = q; g.fillRect(0, 0, W, H); };
  glow(20, 15, 90, "rgba(255,241,238,.75)"); glow(95, 190, 95, "rgba(226,166,170,.42)"); glow(100, 60, 60, "rgba(236,188,188,.3)");
  // a wash = many thin layers of one rough outline; the edge dries darker
  const rough = (pts, amp, it) => { let p = pts; for (let n = 0; n < it; n++) { const q = []; p.forEach((a, i) => { const b = p[(i + 1) % p.length], d = hypot(b[0] - a[0], b[1] - a[1]); q.push(a, [(a[0] + b[0]) / 2 + rr(-1, 1) * d * amp, (a[1] + b[1]) / 2 + rr(-1, 1) * d * amp]); }); p = q; } return p; };
  const trace = (x, p) => { x.beginPath(); p.forEach((a, i) => (i ? x.lineTo(a[0] * k, a[1] * k) : x.moveTo(a[0] * k, a[1] * k))); x.closePath(); };
  const wash = (pts, col, a, n = 16, amp = .1) => { const base = rough(pts, amp * .6, 2); g.save(); g.globalCompositeOperation = "multiply"; for (let i = 0; i < n; i++) { g.globalAlpha = a / n * rr(.6, 1.5); g.fillStyle = col; trace(g, rough(base, amp, 3)); g.fill(); } g.globalAlpha = a * .22; g.strokeStyle = col; g.lineWidth = .28 * k; trace(g, rough(base, amp * .5, 2)); g.stroke(); g.restore(); };
  const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], o = ([x, y]) => [x + 1.1, y + 1.2], { T1, Tm, T2, G0, G1, G3, G4, C } = S; // the colour sits a little beside the line, like a loose print
  const all = [T1, T2, G4, C, G0].map(o); wash(all, "#e6d9e4", .34, 18, .05);
  for (const [p, col, a] of [[[T1, G1, Tm], "#d6c3dc", .5], [[T2, Tm, G3], "#fbeae2", .4], [[Tm, G1, G3], "#b9b8d8", .42], [[G0, T1, G1], "#f3dccf", .6], [[G4, T2, G3], "#c9a3bd", .5], [[G0, G1, C], "#cfaec4", .5], [[G1, G3, C], "#f6e4e4", .4], [[G3, G4, C], "#a98bb4", .5]]) wash(p.map(o), col, a, 14, .05);
  g.save(); g.globalCompositeOperation = "screen"; for (const [a, b, al] of [[mid(T1, Tm), G1, .5], [mid(G1, G3), C, .42], [mid(T2, G4), G3, .4]]) for (let i = 0; i < 26; i++) { const t = rr(0, .8), q = o([mix(a[0], b[0], t) + rr(-1.2, 1.2), mix(a[1], b[1], t) + rr(-.3, .3)]); g.strokeStyle = `rgba(255,250,246,${al * rr(.1, .5)})`; g.lineWidth = rr(.06, .3) * k; g.beginPath(); g.moveTo(q[0] * k, q[1] * k); g.lineTo((q[0] + (b[0] - a[0]) * .2) * k, (q[1] + (b[1] - a[1]) * .2) * k); g.stroke(); } g.restore();
  const ringW = (r1, r2, a0, a1, col, al) => wash([...arc(r1, a0, a1, 50, .9, 1.1), ...Array.from({ length: 50 }, (_, i) => { const t = i / 49, a = mix(a1, a0, t), q = mix(r1 - .2, r2, Math.pow(sin(t * PI), .45)); return [RING.x + .9 + sin(a) * q, RING.y + 1.1 - cos(a) * q]; })], col, al, 14, .12);
  ringW(r0 + .4, r0 - 4, TILT + .06, TILT + 2 * PI - .06, "#edc19c", .6); ringW(r0 + .3, r0 - 2.2, 1.9, 4.5, "#d79c7c", .36); ringW(r0, r0 - 2.6, 4.9, 6.3, "#dcae88", .3);
  for (let i = 0; i < 26; i++) { const a = rr(-.5, 1.6), d = rr(17, 30), s = rr(.12, .5), [cx, cy] = up(r0 + 11, 0), x = cx + cos(a) * d * .68, y = cy - sin(a) * d * .7; wash(Array.from({ length: 7 }, (_, j) => [x + cos(j * .9) * s, y + sin(j * .9) * s]), i % 3 ? "#d98f96" : "#dfa684", .5, 5, .1); }
  // cotton paper: tooth, fibres
  const im = h.createImageData(W, H), d = im.data, G = (s) => { const w = floor(W * 1.5 / s) + 3, hh = floor(H * 1.1 / s) + 3, a = new Float32Array(w * hh).map(() => R()); return (x, y) => { x /= s; y /= s; const i = floor(x), j = floor(y), u = x - i, v = y - j, q = u * u * (3 - 2 * u), e = v * v * (3 - 2 * v), m = j * w + i; return mix(mix(a[m], a[m + 1], q), mix(a[m + w], a[m + w + 1], q), e); }; };
  const n1 = G(k * .28), n2 = G(k * .62), n3 = G(k * 1.5), n4 = G(k * 9), src = g.getImageData(0, 0, W, H), e = src.data;
  for (let y = 0, i = 0; y < H; y++) for (let x = 0; x < W; x++, i += 4) { const t = .34 * n1(x, y) + .4 * n2(x + y * .25, y - x * .2 + W * .2) + .26 * n3(x, y), v = 255 * (.1 + .8 * t); d[i] = d[i + 1] = d[i + 2] = v; d[i + 3] = 255;
    const sat = (255 - e[i + 1]) / 90, gr = 1 + (t - .5) * .16 * sat + (n4(x, y) - .5) * .02; for (let q = 0; q < 3; q++) e[i + q] = min(255, e[i + q] * gr); } // pigment settles in the hollows
  h.putImageData(im, 0, 0); g.putImageData(src, 0, 0);
  for (let i = 0; i < 260; i++) { const x = rr(0, 100) * k, y = rr(0, 200) * k, a = rr(0, 6.3), l = rr(1, 3.4) * k; h.strokeStyle = `rgba(255,255,255,${rr(.1, .35)})`; h.lineWidth = .1 * k; h.beginPath(); h.moveTo(x, y); h.quadraticCurveTo(x + cos(a) * l, y + sin(a) * l, x + cos(a + .8) * l * 1.5, y + sin(a + .8) * l * 1.5); h.stroke(); }
  const t1 = new T.CanvasTexture(c), t2 = new T.CanvasTexture(b); t1.colorSpace = T.SRGBColorSpace; return [t1, t2];
}

/* ---------- the scene ---------- */
export async function draw(W, N) {
  const H = W * 2, gl = new T.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true }); gl.setSize(W, H, false); gl.shadowMap.enabled = true; gl.shadowMap.type = T.PCFShadowMap; gl.autoClear = false;
  const scene = new T.Scene(), P = (p) => v3(p.x - 50, 100 - p.y, p.z);
  const [pc, pb] = paper(max(W, 1200)), sheet = new T.Mesh(new T.PlaneGeometry(112, 224), new T.MeshStandardMaterial({ map: pc, bumpMap: pb, bumpScale: 1.5, roughness: 1, envMapIntensity: .26 })); for (let i = 0, u = sheet.geometry.attributes.uv; i < u.count; i++) u.setXY(i, .5 + (u.getX(i) - .5) * 1.12, .5 + (u.getY(i) - .5) * 1.12); sheet.receiveShadow = true; scene.add(sheet);

  // the wire: hand-drawn weight, a little hammered
  const pts = line(), n = pts.length, pos = [], nor = [], idx = [], SD = 20, upv = v3(0, 0, 1), len = (i) => i * .22;
  for (let i = 0; i < n; i++) { const p = P(pts[i]), d = P(pts[min(n - 1, i + 1)]).sub(P(pts[max(0, i - 1)])).normalize(), s = v3().crossVectors(d, upv).normalize(), q = v3().crossVectors(s, d), l = len(i), w = .52 + .075 * sin(l * .19) + .05 * sin(l * .083 + 2) + .012 * sin(l * 2.3);
    for (let j = 0; j <= SD; j++) { const a = j / SD * 2 * PI, ca = cos(a), sa = sin(a), e = v3().addScaledVector(s, ca).addScaledVector(q, sa * 1.35).normalize(); const o = p.clone().addScaledVector(s, ca * w).addScaledVector(q, sa * w * .78); pos.push(o.x, o.y, o.z + w * .72 + .22); nor.push(e.x, e.y, e.z); if (i < n - 1 && j < SD) { const k = i * (SD + 1) + j; idx.push(k, k + 1, k + SD + 1, k + 1, k + SD + 2, k + SD + 1); } } }
  const geo = new T.BufferGeometry(); geo.setAttribute("position", new T.Float32BufferAttribute(pos, 3)); geo.setAttribute("normal", new T.Float32BufferAttribute(nor, 3)); geo.setIndex(idx);
  const wire = new T.Mesh(geo, new T.MeshStandardMaterial({ color: new T.Color(1, .6, .35), metalness: 1, roughness: .19, side: T.DoubleSide, envMapIntensity: 1.25 })); wire.castShadow = wire.receiveShadow = true; scene.add(wire);

  // a small studio for the metal to mirror: warm room, one window on the left, a dark floor line
  const room = new T.Scene(), box = (w, h, x, y, z, c, i) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(...c).multiplyScalar(i), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); room.add(m); };
  room.add(new T.Mesh(new T.SphereGeometry(50, 32, 16), new T.MeshBasicMaterial({ color: new T.Color(.52, .31, .2), side: T.BackSide })));
  box(22, 30, -24, 20, 22, [1, .95, .88], 9); box(10, 40, 30, -4, 18, [1, .82, .74], 3); box(60, 14, 0, -32, 12, [.16, .07, .06], 1); box(14, 50, 8, 30, 30, [.2, .1, .09], 1); box(26, 8, 10, -10, 38, [1, .9, .84], 1.6);
  const pm = new T.PMREMGenerator(gl); scene.environment = pm.fromScene(room, .015).texture;

  const key = new T.DirectionalLight(new T.Color(1, .97, .945), 1.85); key.castShadow = true; key.shadow.mapSize.set(4096, 4096); Object.assign(key.shadow.camera, { left: -150, right: 150, top: 135, bottom: -135, near: 10, far: 500 }); key.shadow.bias = -.0006; key.shadow.normalBias = .03; key.shadow.radius = 1.5; scene.add(key, key.target);
  const rt = new T.WebGLRenderTarget(W, H, { type: T.HalfFloatType }), sum = new T.WebGLRenderTarget(W, H, { type: T.FloatType, depthBuffer: false }), flat = new T.Camera(), q2 = new T.Scene(), quad = new T.Mesh(new T.PlaneGeometry(2, 2)); quad.frustumCulled = false; q2.add(quad);
  const vs = "varying vec2 q; void main(){ q=uv; gl_Position=vec4(position.xy,0.,1.); }", pass = (m, to) => { quad.material = m; gl.setRenderTarget(to); gl.render(q2, flat); };
  const plus = new T.ShaderMaterial({ depthTest: false, depthWrite: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneFactor, uniforms: { a: { value: rt.texture } }, vertexShader: vs, fragmentShader: "varying vec2 q; uniform sampler2D a; void main(){ gl_FragColor=vec4(min(texture2D(a,q).rgb,vec3(4.)),1.); }" });
  gl.setRenderTarget(sum); gl.setClearColor(0, 0); gl.clear(); const halton = (i, b) => { let f = 1, r = 0; while (i) { f /= b; r += f * (i % b); i = floor(i / b); } return r; };
  for (let i = 1; i <= N; i++) { const jx = (halton(i, 2) - .5) * 100 / W, jy = (halton(i, 3) - .5) * 100 / W, cam = new T.OrthographicCamera(-50 + jx, 50 + jx, 100 + jy, -100 + jy, 1, 200); cam.position.z = 100; const a = halton(i, 5) * 2 * PI, r = sqrt(halton(i, 7)) * 34; key.position.set(-120 + cos(a) * r, 130 + sin(a) * r, 150); gl.setRenderTarget(rt); gl.clear(); gl.render(scene, cam); pass(plus, sum); }
  pass(new T.ShaderMaterial({ depthTest: false, uniforms: { a: { value: sum.texture }, n: { value: N } }, vertexShader: vs, fragmentShader: `varying vec2 q; uniform sampler2D a; uniform float n; float h(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }
    void main(){ vec3 c=texture2D(a,q).rgb/n; c=mix(c,1.-exp(-(c-.75)/.4)*.4+.15-.0,step(.75,c)); c=pow(min(c,1.),vec3(1./2.2)); c+=(h(gl_FragCoord.xy)-.5)*.01; gl_FragColor=vec4(c,1.); }` }), null);
  return gl.domElement.toDataURL("image/png");
}
