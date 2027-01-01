// Shared parts for the three.js baby card scenes: surfaces, textures, ritual objects, studio light. Runs in Chrome.
// Units are cqw: P(x, y, z) takes card coordinates (x right, y down) and z as height towards the eye.
import * as T from "three";

export const { PI, sin, cos, max, min, sqrt, abs, floor, hypot, exp, pow } = Math;
let seed = 4242;
export const reseed = (s) => { seed = s; };
export const R = () => ((seed = (seed * 16807) % 2147483647) / 2147483647), rr = (a, b) => a + (b - a) * R();
export const mix = (a, b, t) => a + (b - a) * t, clamp = (x, a = 0, b = 1) => min(b, max(a, x)), smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
export const P = (x, y, z = 0) => new T.Vector3(x - 50, 100 - y, z);
const hash = (i, j) => { const s = sin(i * 127.1 + j * 311.7) * 43758.5453; return s - floor(s); };
export const noise = (x, y) => { const i = floor(x), j = floor(y), u = x - i, v = y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v); return mix(mix(hash(i, j), hash(i + 1, j), a), mix(hash(i, j + 1), hash(i + 1, j + 1), a), b); };
export const fbm = (x, y) => noise(x, y) * .5 + noise(x * 2.1 + 7, y * 2.1 + 3) * .3 + noise(x * 4.3 + 1, y * 4.3 + 9) * .2;

/** A surface from f(u, v) => [x, y, z] in world units, with an optional colour c(u, v) => hex. */
export function grid(nu, nv, f, c) {
  const pos = [], uv = [], col = [], idx = [], k = new T.Color();
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const u = i / nu, v = j / nv, p = f(u, v); pos.push(p[0], p[1], p[2]); uv.push(u, v); if (c) { k.set(c(u, v)); col.push(k.r, k.g, k.b); } if (i < nu && j < nv) { const a = j * (nu + 1) + i; idx.push(a, a + 1, a + nu + 1, a + 1, a + nu + 2, a + nu + 1); } }
  const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new T.Float32BufferAttribute(uv, 2)); if (c) g.setAttribute("color", new T.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
/** Turned form round the z axis from [radius, height] points. */
export const turned = (pts, n = 96) => new T.LatheGeometry(pts.map(([r, z]) => new T.Vector2(r, z)), n).rotateX(PI / 2);
export const spline = (pts, n = 60) => new T.CatmullRomCurve3(pts.map((p) => (p.isVector3 ? p : new T.Vector3(...p))), false, "centripetal").getPoints(n);
export function tube(pts, rad, sd = 10) {
  const r = typeof rad === "function" ? rad : () => rad, c = new T.CatmullRomCurve3(pts), n = pts.length * 3, fr = c.computeFrenetFrames(n, false);
  return grid(sd, n, (u, v) => { const k = Math.round(v * n), p = c.getPoint(k / n), a = u * 2 * PI, q = r(v); return p.addScaledVector(fr.normals[k], cos(a) * q).addScaledVector(fr.binormals[k], sin(a) * q).toArray(); });
}
export function tex(w, h, paint, { srgb = true, rep } = {}) { const c = document.createElement("canvas"); c.width = w; c.height = h; paint(c.getContext("2d"), w, h); const t = new T.CanvasTexture(c); if (srgb) t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; if (rep) { t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(...rep); } return t; }
const weave = () => tex(64, 64, (g) => { g.fillStyle = "#808080"; g.fillRect(0, 0, 64, 64); for (let i = 0; i < 16; i++) for (let j = 0; j < 16; j++) { const h = (i + j) % 2, v = 110 + R() * 30; g.fillStyle = `rgb(${v + h * 50},${v + h * 50},${v + h * 50})`; g.fillRect(i * 4, j * 4, 3.4, 3.4); } }, { srgb: false });
export const weaveTex = (rx, ry) => { const t = weave(); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rx, ry); return t; };

export const mat = (color, o = {}) => new T.MeshStandardMaterial({ color, roughness: .8, side: T.DoubleSide, envMapIntensity: .5, ...o });
export const gloss = (color, o = {}) => new T.MeshPhysicalMaterial({ color, roughness: .25, clearcoat: 1, clearcoatRoughness: .06, side: T.DoubleSide, envMapIntensity: 1, ...o });
export const vcol = (o = {}) => mat("#ffffff", { vertexColors: true, ...o });
const hammered = () => tex(256, 256, (g) => { g.fillStyle = "#808080"; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 500; i++) { const x = R() * 256, y = R() * 256, r = rr(5, 13), q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, "rgba(60,60,60,.35)"); q.addColorStop(1, "rgba(128,128,128,0)"); g.fillStyle = q; g.fillRect(x - r, y - r, 2 * r, 2 * r); } }, { srgb: false, rep: [6, 3] });
export const brass = (o = {}) => mat("#d99a3c", { metalness: 1, roughness: .27, envMapIntensity: 1.15, bumpMap: hammered(), bumpScale: .5, ...o });
export const gold = (o = {}) => mat("#eab04e", { metalness: 1, roughness: .2, envMapIntensity: 1.25, ...o });
export function put(scene, geo, m, p, rot = [0, 0, 0], s = 1) { const o = new T.Mesh(geo, m); if (p) o.position.copy(p); o.rotation.set(...rot); if (Array.isArray(s)) o.scale.set(...s); else o.scale.setScalar(s); o.castShadow = o.receiveShadow = true; scene.add(o); return o; }
/** Many copies of one form: f(i) => { p, rot, s, c }. */
export function many(scene, geo, m, n, f) { const o = new T.InstancedMesh(geo, m, n), d = new T.Object3D(), k = new T.Color(); for (let i = 0; i < n; i++) { const q = f(i); d.position.copy(q.p); if (q.q) d.quaternion.copy(q.q); else d.rotation.set(...(q.rot ?? [0, 0, 0])); if (Array.isArray(q.s)) d.scale.set(...q.s); else d.scale.setScalar(q.s ?? 1); d.updateMatrix(); o.setMatrixAt(i, d.matrix); if (q.c) o.setColorAt(i, k.set(q.c)); } o.castShadow = o.receiveShadow = true; o.frustumCulled = false; scene.add(o); return o; }

/* ---------- things ---------- */
const petal = (len, wid, cup, frill) => grid(10, 10, (u, v) => { const x = (u - .5) * 2, w = wid * sin(PI * pow(clamp(v * .93 + .05), .75)) ; return [x * w, v * len, cup * (v * v) * len + x * x * w * .35 + frill * sin(u * 17) * v * v]; });
export function marigold(scene, p, r, [dark, light] = ["#d9640c", "#ffb52e"], tilt = [0, 0]) {
  const g = new T.Group(); g.position.copy(p); g.rotation.set(tilt[0], tilt[1], R() * 6); scene.add(g);
  const geo = petal(1, .34, .25, .05), a = new T.Color(dark), b = new T.Color(light), rows = [[1, 15, .1], [.95, 15, .28], [.86, 14, .46], [.74, 13, .64], [.6, 11, .84], [.45, 9, 1.04], [.3, 7, 1.25], [.16, 5, 1.42]], all = [];
  rows.forEach(([len, n, lift], j) => { for (let i = 0; i < n; i++) all.push({ a: (i + (j % 2) / 2 + rr(-.16, .16)) / n * 2 * PI, l: lift + rr(-.09, .09), len: len * rr(.92, 1.06), j }); });
  many(g, geo, mat("#ffffff", { roughness: .75 }), all.length, (i) => { const q = all[i], e = new T.Euler(q.l, 0, q.a, "ZXY"); return { p: new T.Vector3(0, 0, r * (.1 + q.j * .075)), q: new T.Quaternion().setFromEuler(e), s: [r * q.len * .95, r * q.len, r * q.len], c: a.clone().lerp(b, clamp(rr(.1, .7) + (q.j > 5 ? -.25 : .15))) }; });
  return g;
}
export function jasmine(scene, p, r, tilt = [0, 0], col = "#fffdf4") {
  const g = new T.Group(); g.position.copy(p); g.rotation.set(tilt[0], tilt[1], R() * 6); scene.add(g);
  many(g, petal(1, .3, .1, 0), mat(col, { roughness: .6 }), 6, (i) => ({ p: new T.Vector3(0, 0, r * .12), q: new T.Quaternion().setFromEuler(new T.Euler(.16, 0, i / 6 * 2 * PI, "ZXY")), s: r }));
  put(g, new T.SphereGeometry(r * .14, 12, 8), mat("#e8b93a"), new T.Vector3(0, 0, r * .2)); return g;
}
export function rose(scene, p, r, col = "#c21f46", tilt = [0, 0]) {
  const g = new T.Group(); g.position.copy(p); g.rotation.set(tilt[0], tilt[1], R() * 6); scene.add(g); const c = new T.Color(col), w = new T.Color("#ffffff"), pet = grid(14, 10, (u, v) => { const a = (u - .5) * 1.9, q = .55 + .45 * v; return [sin(a) * q, cos(a) * q - .2, v * .7 * (1 - pow(abs(u - .5) * 2, 3) * .35) - .12 * pow(v, 6)]; }, (u, v) => new T.Color().setScalar(mix(.3, 1, pow(v, 1.3)) * mix(1, .8, pow(abs(u - .5) * 2, 4))));
  const all = []; [[1, 6, .85], [.82, 6, .5], [.63, 5, .2], [.45, 4, .05], [.28, 3, -.02]].forEach(([s, n, open], j) => { for (let i = 0; i < n; i++) all.push([s, (i + j * .4 + rr(-.1, .1)) / n * 2 * PI, open + rr(-.05, .05), j]); });
  many(g, pet, vcol({ roughness: .62 }), all.length, (i) => { const [s, a, open, j] = all[i]; return { p: new T.Vector3(0, 0, r * (.1 + j * .07)), q: new T.Quaternion().setFromEuler(new T.Euler(-open, 0, a, "ZXY")), s: [s * r * .8, s * r * .8, r * .8], c: c.clone().lerp(w, rr(0, .1) + (4 - j) * .035) }; }); return g;
}
const leafTex = {};
/** A bent leaf lying along +y from its stem. */
export function leaf(scene, p, len, wid, turn, { col = ["#1f5a2c", "#4f8f3a"], curl = .15, lift = .05, tip = 1.25 } = {}) {
  const id = col.join(); leafTex[id] ??= tex(256, 512, (g, w, h) => { const q = g.createLinearGradient(0, 0, w, 0); q.addColorStop(0, col[1]); q.addColorStop(.48, col[0]); q.addColorStop(.52, col[1]); q.addColorStop(1, col[0]); g.fillStyle = q; g.fillRect(0, 0, w, h); g.strokeStyle = "rgba(225,235,160,.5)"; g.lineWidth = 2; for (let i = -2; i < 22; i++) for (const d of [-1, 1]) { g.beginPath(); g.moveTo(w / 2, h - i * 26); g.quadraticCurveTo(w / 2 + d * 60, h - i * 26 - 26, w / 2 + d * 140, h - i * 26 - 70); g.stroke(); } g.fillStyle = "#dfe2a4"; g.fillRect(w / 2 - 3.5, 0, 7, h); });
  const geo = grid(16, 40, (u, v) => { const x = (u - .5) * 2, w = wid * pow(sin(PI * pow(clamp(v), 1 / tip)), .8) * .5; return [x * w + len * .05 * sin(v * 3), v * len, abs(x) * w * .45 + len * (lift * v + curl * sin(v * PI) - curl * v * v * .8) + .05 * sin(v * 24) * abs(x) * w * .3]; });
  return put(scene, geo, mat("#ffffff", { map: leafTex[id], roughness: .45, envMapIntensity: .7 }), p, [0, 0, turn]);
}
export function coconut(scene, p, r, rot = [0, 0, 0]) {
  const g = new T.Group(); g.position.copy(p); g.rotation.set(...rot); scene.add(g);
  const f = tex(1024, 512, (c, w, h) => { c.fillStyle = "#7a4c28"; c.fillRect(0, 0, w, h); for (let i = 0; i < 9000; i++) { const x = R() * w, y = R() * h, l = rr(20, 110); c.strokeStyle = `rgba(${R() > .5 ? "190,134,80" : "66,36,16"},${rr(.12, .5)})`; c.lineWidth = rr(.6, 2.2); c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + rr(-8, 8), y + l / 2, x + rr(-10, 10), y + l); c.stroke(); } });
  const s = new T.SphereGeometry(1, 72, 48), a = s.attributes.position; for (let i = 0; i < a.count; i++) { const x = a.getX(i), y = a.getY(i), z = a.getZ(i), t = Math.atan2(z, x), q = 1 + .045 * cos(3 * t) * (1 - y * y) + .02 * fbm(t * 8, y * 2.5), py = y > 0 ? 1.06 + .16 * pow(y, 4) : 1.02; a.setXYZ(i, x * q, y * py, z * q); } s.computeVertexNormals();
  put(g, s, mat("#ffffff", { map: f, bumpMap: f, bumpScale: 5, roughness: .9, envMapIntensity: .3 }), null, [0, 0, 0], r);
  for (let i = 0; i < 190; i++) { const t = R() * 2 * PI, q = sqrt(R()) * .4 * r, l = rr(.35, .85) * r, x = cos(t) * q, z = sin(t) * q; put(g, tube([new T.Vector3(x, r * 1.02, z), new T.Vector3(x * .8, r * 1.15 + l * .4, z * .8), new T.Vector3(x * .5 + rr(-.13, .13) * r, r * 1.15 + l, z * .5 + rr(-.13, .13) * r)], (v) => r * .02 * (1.1 - v), 4), mat(R() > .5 ? "#b98a55" : "#8a5a30")); }
  return g;
}
export const ball = (r, f, c) => grid(64, 44, (u, v) => { const t = -u * 2 * PI, k = v * PI, x = sin(k) * cos(t), y = -cos(k), z = sin(k) * sin(t), q = f ? f(x, y, z, t) : 1; return [x * r * q, y * r * q, z * r * q]; }, c);
export function pomegranate(scene, p, r, rot = [0, 0, 0]) {
  const g = new T.Group(); g.position.copy(p); g.rotation.set(...rot); scene.add(g); const a = new T.Color("#a31527"), b = new T.Color("#e0703f");
  put(g, ball(r, (x, y, z, t) => (1 + .03 * cos(6 * t) * (1 - y * y)) * (1 - .05 * y * y), (u, v) => a.clone().lerp(b, clamp(fbm(u * 9, v * 6) * 1.5 - .55) * .8)), new T.MeshPhysicalMaterial({ vertexColors: true, roughness: .38, clearcoat: .5, clearcoatRoughness: .25, envMapIntensity: .8 }));
  many(g, petal(1, .32, .1, 0), mat("#b5452c", { roughness: .55 }), 7, (i) => ({ p: new T.Vector3(0, r * .93, 0), q: new T.Quaternion().setFromEuler(new T.Euler(0, i / 7 * 2 * PI, 0)).multiply(new T.Quaternion().setFromEuler(new T.Euler(.5, 0, 0))), s: r * .42 })); return g;
}
export function mango(scene, p, r, rot = [0, 0, 0]) {
  const a = new T.Color("#f4a51c"), b = new T.Color("#d8452a"), c = new T.Color("#8fa83a");
  const o = put(scene, ball(r, (x, y) => 1 + .34 * y * y - .1 * y + .13 * x * smooth(-.2, 1, y), (u, v) => { const n = fbm(u * 5, v * 4); return a.clone().lerp(b, clamp(n * 1.7 - .55) * smooth(.35, .9, v)).lerp(c, smooth(.45, 0, v) * .6); }), new T.MeshPhysicalMaterial({ vertexColors: true, roughness: .42, clearcoat: .45, clearcoatRoughness: .3, envMapIntensity: .7 }), p, rot);
  put(o, tube([new T.Vector3(.1 * r, r * 1.2, 0), new T.Vector3(.12 * r, r * 1.38, 0), new T.Vector3(.2 * r, r * 1.52, 0)], r * .05, 6), mat("#5b4326")); return o;
}
const grain = new T.SphereGeometry(1, 8, 6).scale(.24, .72, .2);
/** Rice over a surface: at(i) => point. */
export const rice = (scene, n, at, cols = ["#fff8e6", "#f4e7c4", "#fffdf5"]) => many(scene, grain, mat("#ffffff", { roughness: .45 }), n, (i) => ({ p: at(i), rot: [rr(-.5, .5), rr(-.5, .5), R() * 6], s: rr(.8, 1.1), c: i % 9 === 0 ? "#eeb93a" : cols[i % 3] }));
export const bangle = (scene, p, r, m, rot = [0, 0, 0], t = .6) => put(scene, new T.TorusGeometry(r, t, 18, 110), m, p, rot);

/* ---------- light and camera ---------- */
/** build(scene) adds everything; opts: keyDir, key, sky (strengths), skyCol, keyCol, room colours, tilt of the camera. */
export function shoot(W, N, build, { keyAt = [-120, 130, 150], spread = 30, key = 2.1, sky = 1.15, keyCol = "#fff1dc", skyCol = "#f2ecff", env = .9, warm = [.5, .36, .25], expo = 1, lean = 0 } = {}) {
  const H = W * 2, gl = new T.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true }); gl.setSize(W, H, false); gl.shadowMap.enabled = true; gl.shadowMap.type = T.PCFShadowMap; gl.autoClear = false;
  const scene = new T.Scene(), room = new T.Scene(), box = (w, h, x, y, z, c, i) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(...c).multiplyScalar(i), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); room.add(m); };
  room.add(new T.Mesh(new T.SphereGeometry(50, 32, 16), new T.MeshBasicMaterial({ color: new T.Color(...warm), side: T.BackSide })));
  box(24, 30, -24, 22, 22, [1, .95, .88], 8); box(10, 40, 30, -4, 18, [1, .84, .74], 2.6); box(60, 14, 0, -32, 12, [.12, .06, .04], 1); box(14, 40, 14, 30, 30, [.16, .09, .06], 1); box(20, 8, 10, -10, 40, [1, .9, .84], 1.4);
  scene.environment = new T.PMREMGenerator(gl).fromScene(room, .012).texture; scene.environmentIntensity = env; build(scene, T);
  const lamp = (c, i) => { const l = new T.DirectionalLight(c, i); l.castShadow = true; l.shadow.mapSize.set(3072, 3072); Object.assign(l.shadow.camera, { left: -125, right: 125, top: 125, bottom: -125, near: 10, far: 520 }); l.shadow.bias = -.0005; l.shadow.normalBias = .06; l.shadow.radius = 1.5; scene.add(l, l.target); return l; };
  const sun = lamp(keyCol, key), dome = lamp(skyCol, sky);
  const rt = new T.WebGLRenderTarget(W, H, { type: T.HalfFloatType }), sum = new T.WebGLRenderTarget(W, H, { type: T.FloatType, depthBuffer: false }), flat = new T.Camera(), q2 = new T.Scene(), quad = new T.Mesh(new T.PlaneGeometry(2, 2)); quad.frustumCulled = false; q2.add(quad);
  const vs = "varying vec2 q; void main(){ q=uv; gl_Position=vec4(position.xy,0.,1.); }", pass = (m, to) => { quad.material = m; gl.setRenderTarget(to); gl.render(q2, flat); };
  const plus = new T.ShaderMaterial({ depthTest: false, depthWrite: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneFactor, uniforms: { a: { value: rt.texture } }, vertexShader: vs, fragmentShader: "varying vec2 q; uniform sampler2D a; void main(){ gl_FragColor=vec4(min(texture2D(a,q).rgb,vec3(5.)),1.); }" });
  gl.setRenderTarget(sum); gl.setClearColor(0, 0); gl.clear(); const halton = (i, b) => { let f = 1, r = 0; while (i) { f /= b; r += f * (i % b); i = floor(i / b); } return r; };
  for (let i = 1; i <= N; i++) {
    const jx = (halton(i, 2) - .5) * 100 / W, jy = (halton(i, 3) - .5) * 100 / W, cam = new T.OrthographicCamera(-50 + jx, 50 + jx, 100 + jy, -100 + jy, 1, 500); cam.position.set(0, -200 * sin(lean), 200 * cos(lean)); cam.lookAt(0, 0, 0);
    const a = halton(i, 5) * 2 * PI, r = sqrt(halton(i, 7)) * spread; sun.position.set(keyAt[0] + cos(a) * r, keyAt[1] + sin(a) * r, keyAt[2]);
    const t = halton(i, 11) * 2 * PI, z = mix(.12, 1, halton(i, 13)), w = sqrt(1 - z * z); dome.position.set(cos(t) * w * 230, sin(t) * w * 230, z * 230);
    gl.setRenderTarget(rt); gl.clear(); gl.render(scene, cam); pass(plus, sum);
  }
  pass(new T.ShaderMaterial({ depthTest: false, uniforms: { a: { value: sum.texture }, n: { value: N / expo } }, vertexShader: vs, fragmentShader: `varying vec2 q; uniform sampler2D a; uniform float n; float h(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }
    void main(){ vec3 c=texture2D(a,q).rgb/n; c=mix(c,.7+.3*(1.-exp(-(c-.7)/.3)),step(.7,c)); c=pow(min(c,1.),vec3(1./2.2)); c+=(h(gl_FragCoord.xy)-.5)*.008; gl_FragColor=vec4(c,1.); }` }), null);
  return gl.domElement.toDataURL("image/png");
}
export { T };
