// three.js part of go-shutter.kit.mjs: surfaces, a cloth solver, marigolds and studio light. Runs in Chrome.
// Units are cqw: P(x, y, z) takes card coordinates (x right, y down), z rises towards the eye.
import * as T from "three";

const { PI, sin, cos, sqrt, floor, min, max, pow, hypot } = Math;
let seed = 99; export const reseed = (v) => { seed = v; };
export const R = () => (seed = (seed * 16807) % 2147483647) / 2147483647, rr = (a, b) => a + (b - a) * R();
export { max };
export const mix = (a, b, t) => a + (b - a) * t, clamp = (x, a = 0, b = 1) => min(b, max(a, x)), smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
export const P = (x, y, z = 0) => new T.Vector3(x - 50, 100 - y, z);
const hash = (i, j) => { const q = sin(i * 127.1 + j * 311.7) * 43758.5453; return q - floor(q); };
export const noise = (x, y) => { const i = floor(x), j = floor(y), u = x - i, v = y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v); return mix(mix(hash(i, j), hash(i + 1, j), a), mix(hash(i, j + 1), hash(i + 1, j + 1), a), b); };
export const fbm = (x, y) => noise(x, y) * 0.5 + noise(x * 2.1 + 7, y * 2.1 + 3) * 0.3 + noise(x * 4.3 + 1, y * 4.3 + 9) * 0.2;

/** A surface from f(u, v) => [x, y, z] in world units; c(u, v) => colour is optional. */
export function grid(nu, nv, f, c) {
  const pos = new Float32Array((nu + 1) * (nv + 1) * 3), uv = new Float32Array((nu + 1) * (nv + 1) * 2), col = c && new Float32Array(pos.length), idx = [], k = new T.Color();
  for (let j = 0, n = 0; j <= nv; j++) for (let i = 0; i <= nu; i++, n++) { const u = i / nu, v = j / nv; pos.set(f(u, v, i, j), n * 3); uv.set([u, v], n * 2); if (c) { k.set(c(u, v)); col.set([k.r, k.g, k.b], n * 3); } if (i < nu && j < nv) { const a = j * (nu + 1) + i, b = a + nu + 1; idx.push(a, a + 1, b, a + 1, b + 1, b); } }
  const g = new T.BufferGeometry(); g.setAttribute("position", new T.BufferAttribute(pos, 3)); g.setAttribute("uv", new T.BufferAttribute(uv, 2)); if (c) g.setAttribute("color", new T.BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
/** A band swept along points; f(a, t) => [out, side] gives its section. */
export function sweep(pts, sec, { closed = false, n = 200, m = 48 } = {}) {
  const c = new T.CatmullRomCurve3(pts, closed), fr = c.computeFrenetFrames(n, closed);
  return grid(m, n, (u, v, i, j) => { const p = c.getPoint(v), [a, b] = sec(u * 2 * PI, v); return p.addScaledVector(fr.normals[j], a).addScaledVector(fr.binormals[j], b).toArray(); });
}
export const tube = (pts, r, n = 160, m = 12) => sweep(pts, (a, t) => { const q = typeof r === "function" ? r(t) : r; return [cos(a) * q, sin(a) * q]; }, { n, m });
export const turned = (pts, n = 120) => new T.LatheGeometry(pts.map(([r, y]) => new T.Vector2(r, y)), n);
export function tex(w, h, paint, { srgb = true, rep } = {}) { const c = document.createElement("canvas"); c.width = w; c.height = h; paint(c.getContext("2d"), w, h); const t = new T.CanvasTexture(c); if (srgb) t.colorSpace = T.SRGBColorSpace; t.anisotropy = 16; if (rep) { t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(...rep); } return t; }
export const mat = (color, o = {}) => new T.MeshStandardMaterial({ color, roughness: 0.8, side: T.DoubleSide, envMapIntensity: 0.6, ...o });
export const silk = (color, o = {}) => new T.MeshPhysicalMaterial({ color, roughness: 0.38, metalness: 0.15, sheen: 1, sheenRoughness: 0.35, side: T.DoubleSide, envMapIntensity: 1, ...o });
export const brass = (o = {}) => mat("#dfa03f", { metalness: 1, roughness: 0.26, envMapIntensity: 1.2, ...o });
export function put(s, geo, m, p, rot = [0, 0, 0], k = 1) { const o = new T.Mesh(geo, m); if (p) o.position.copy(p); o.rotation.set(...rot); if (Array.isArray(k)) o.scale.set(...k); else o.scale.setScalar(k); o.castShadow = o.receiveShadow = true; s.add(o); return o; }
export function many(s, geo, m, n, f) { const o = new T.InstancedMesh(geo, m, n), d = new T.Object3D(), k = new T.Color(); for (let i = 0; i < n; i++) { const q = f(i); d.position.copy(q.p); if (q.q) d.quaternion.copy(q.q); else d.rotation.set(...(q.rot ?? [0, 0, 0])); if (Array.isArray(q.s)) d.scale.set(...q.s); else d.scale.setScalar(q.s ?? 1); d.updateMatrix(); o.setMatrixAt(i, d.matrix); if (q.c) o.setColorAt(i, k.set(q.c)); } o.castShadow = o.receiveShadow = true; o.frustumCulled = false; s.add(o); return o; }

const fringe = grid(8, 8, (u, v) => { const x = (u - 0.5) * 2, w = 0.36 * sin(PI * pow(clamp(v * 0.9 + 0.07), 0.62)); return [x * w, v, 0.3 * v * v + x * x * w * 0.5 + 0.07 * sin(u * 19) * v * v]; });
/** All flowers of a garland in one call: list of { p, r, c: [dark, light], dir: where the face looks }. */
export function marigolds(s, list) {
  const all = [], rows = [[1, 13, 0.02], [0.97, 13, 0.24], [0.88, 12, 0.46], [0.76, 11, 0.68], [0.6, 10, 0.9], [0.44, 8, 1.1], [0.28, 5, 1.32]];
  for (const f of list) { const q = new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 0, 1), f.dir.clone().normalize()), turn = R() * 7, a = new T.Color(f.c[0]), b = new T.Color(f.c[1]);
    rows.forEach(([len, n, lift], j) => { for (let i = 0; i < n; i++) { const e = new T.Euler(lift + rr(-0.13, 0.13), rr(-0.15, 0.15), ((i + j * 0.5 + rr(-0.2, 0.2)) / n) * 2 * PI + turn, "ZXY"); all.push({ p: new T.Vector3(0, 0, f.r * (0.03 + j * 0.085)).applyQuaternion(q).add(f.p), q: q.clone().multiply(new T.Quaternion().setFromEuler(e)), s: f.r * len * rr(0.9, 1.07), c: a.clone().lerp(b, clamp(rr(0.05, 0.8) + (j > 4 ? -0.3 : 0.12))) }); } }); }
  return many(s, fringe, mat("#ffffff", { roughness: 0.7, envMapIntensity: 0.45 }), all.length, (i) => all[i]);
}

/** Cloth: nu x nv points joined by springs, falls on hit(p) (pushes a point out of solids), pulled by pull(i, j, p, step). Returns positions. */
export function drape(nu, nv, start, hit, { steps = 400, g = 0.03, pull = () => {}, keep = 0.985, rounds = 10 } = {}) {
  const N = (nu + 1) * (nv + 1), p = new Float32Array(N * 3), o = new Float32Array(N * 3), id = (i, j) => j * (nu + 1) + i, L = [], v = new T.Vector3();
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const q = start(i / nu, j / nv); p.set(q, id(i, j) * 3); } o.set(p);
  const link = (a, b, k) => L.push(a, b, hypot(p[a * 3] - p[b * 3], p[a * 3 + 1] - p[b * 3 + 1], p[a * 3 + 2] - p[b * 3 + 2]), k);
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const a = id(i, j); if (i < nu) link(a, id(i + 1, j), 1); if (j < nv) link(a, id(i, j + 1), 1); if (i < nu && j < nv) { link(a, id(i + 1, j + 1), 0.5); link(id(i + 1, j), id(i, j + 1), 0.5); } if (i + 2 <= nu) link(a, id(i + 2, j), 0.14); if (j + 2 <= nv) link(a, id(i, j + 2), 0.14); }
  for (let s = 0; s < steps; s++) {
    for (let n = 0; n < N; n++) { const k = n * 3; for (let c = 0; c < 3; c++) { const x = p[k + c]; p[k + c] += (x - o[k + c]) * keep - (c === 1 ? g : 0); o[k + c] = x; } }
    for (let r = 0; r < rounds; r++) for (let n = 0; n < L.length; n += 4) { const a = L[n] * 3, b = L[n + 1] * 3, x = p[b] - p[a], y = p[b + 1] - p[a + 1], z = p[b + 2] - p[a + 2], d = sqrt(x * x + y * y + z * z) || 1e-6, k = ((d - L[n + 2]) / d) * 0.5 * L[n + 3]; p[a] += x * k; p[a + 1] += y * k; p[a + 2] += z * k; p[b] -= x * k; p[b + 1] -= y * k; p[b + 2] -= z * k; }
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const k = id(i, j) * 3; v.set(p[k], p[k + 1], p[k + 2]); const was = v.clone(); pull(i / nu, j / nv, v, s); const f = hit(v); p[k] = v.x; p[k + 1] = v.y; p[k + 2] = v.z; if (f) for (let c = 0; c < 3; c++) o[k + c] = mix(o[k + c], p[k + c], f); else if (!v.equals(was)) { o[k] = v.x; o[k + 1] = v.y; o[k + 2] = v.z; } }
  }
  return (i, j) => { const k = id(i, j) * 3; return [p[k], p[k + 1], p[k + 2]]; };
}

/**
 * Renders build(scene) with a soft key light and a dome of many lights; sub-pixel jitter gives clean edges.
 * eye: [x, y, z] in card units sees the plane z = 0 exactly as the card; leave it out for a straight view.
 * paint(g) draws on the finished picture, card units.
 */
export function shoot(W, N, build, { eye, key = { at: [-120, 130, 150], size: 30, col: "#fff1dc", i: 2.1 }, sky = { col: "#f2ecff", i: 1.1 }, room = [0.45, 0.4, 0.36], panels, env = 0.9, expo = 1, back, paint } = {}) {
  const H = W * 2, gl = new T.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true }); gl.setSize(W, H, false); gl.shadowMap.enabled = true; gl.shadowMap.type = T.PCFShadowMap; gl.autoClear = false;
  const scene = new T.Scene(), studio = new T.Scene(), box = (w, h, x, y, z, c, i) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(...c).multiplyScalar(i), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); studio.add(m); };
  studio.add(new T.Mesh(new T.SphereGeometry(50, 32, 16), new T.MeshBasicMaterial({ color: new T.Color(...room), side: T.BackSide })));
  for (const q of panels ?? [[24, 30, -24, 22, 22, [1, 0.95, 0.88], 8], [10, 40, 30, -4, 18, [1, 0.84, 0.74], 2.6], [60, 14, 0, -32, 12, [0.12, 0.06, 0.04], 1], [14, 40, 14, 30, 30, [0.16, 0.09, 0.06], 1]]) box(...q);
  scene.environment = new T.PMREMGenerator(gl).fromScene(studio, 0.01).texture; scene.environmentIntensity = env; if (back) scene.background = new T.Color(back);
  const moves = build(scene, T) ?? [];
  const lamp = (c, i) => { const l = new T.DirectionalLight(c, i); l.castShadow = true; l.shadow.mapSize.set(3072, 3072); Object.assign(l.shadow.camera, { left: -130, right: 130, top: 130, bottom: -130, near: 10, far: 620 }); l.shadow.bias = -0.0004; l.shadow.normalBias = 0.07; l.shadow.radius = 1.5; scene.add(l, l.target); return l; };
  const sun = lamp(key.col, key.i), dome = lamp(sky.col, sky.i);
  const rt = new T.WebGLRenderTarget(W, H, { type: T.HalfFloatType }), sum = new T.WebGLRenderTarget(W, H, { type: T.FloatType, depthBuffer: false }), flat = new T.Camera(), q2 = new T.Scene(), quad = new T.Mesh(new T.PlaneGeometry(2, 2)); quad.frustumCulled = false; q2.add(quad);
  const vs = "varying vec2 q; void main(){ q=uv; gl_Position=vec4(position.xy,0.,1.); }", pass = (m, to) => { quad.material = m; gl.setRenderTarget(to); gl.render(q2, flat); };
  const plus = new T.ShaderMaterial({ depthTest: false, depthWrite: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneFactor, uniforms: { a: { value: rt.texture } }, vertexShader: vs, fragmentShader: "varying vec2 q; uniform sampler2D a; void main(){ gl_FragColor=vec4(min(texture2D(a,q).rgb,vec3(5.)),1.); }" });
  gl.setRenderTarget(sum); gl.setClearColor(0, 0); gl.clear(); const halton = (i, b) => { let f = 1, r = 0; while (i) { f /= b; r += f * (i % b); i = floor(i / b); } return r; };
  for (let i = 1; i <= N; i++) {
    const jx = ((halton(i, 2) - 0.5) * 100) / W, jy = ((halton(i, 3) - 0.5) * 100) / W; let cam;
    if (eye) { const e = P(...eye), k = 20 / e.z; cam = new T.PerspectiveCamera(); cam.near = 20; cam.far = 1400; cam.position.copy(e); cam.updateMatrixWorld(); cam.projectionMatrix.makePerspective((-50 - e.x + jx) * k, (50 - e.x + jx) * k, (100 - e.y + jy) * k, (-100 - e.y + jy) * k, 20, 1400); cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert(); }
    else { cam = new T.OrthographicCamera(-50 + jx, 50 + jx, 100 + jy, -100 + jy, 1, 600); cam.position.set(0, 0, 300); }
    const a = halton(i, 5) * 2 * PI, r = sqrt(halton(i, 7)) * key.size; sun.position.set(key.at[0] + cos(a) * r, key.at[1] + sin(a) * r, key.at[2]);
    const t = halton(i, 11) * 2 * PI, z = mix(0.1, 1, halton(i, 13)), w = sqrt(1 - z * z); dome.position.set(cos(t) * w * 250, sin(t) * w * 250, z * 250); for (const f of moves) f(i, halton);
    gl.setRenderTarget(rt); gl.clear(); gl.render(scene, cam); pass(plus, sum);
  }
  pass(new T.ShaderMaterial({ depthTest: false, uniforms: { a: { value: sum.texture }, n: { value: N / expo } }, vertexShader: vs, fragmentShader: `varying vec2 q; uniform sampler2D a; uniform float n; float h(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }
    void main(){ vec3 c=texture2D(a,q).rgb/n; c=mix(c,.7+.3*(1.-exp(-(c-.7)/.3)),step(.7,c)); c=pow(min(c,1.),vec3(1./2.2)); c+=(h(gl_FragCoord.xy)-.5)*.008; gl_FragColor=vec4(c,1.); }` }), null);
  const cv = document.createElement("canvas"); cv.width = W; cv.height = H; const g = cv.getContext("2d"); g.drawImage(gl.domElement, 0, 0); g.scale(W / 100, W / 100); paint?.(g); return cv.toDataURL("image/png");
}
export { T };
