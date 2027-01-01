// three.js part of bb-gubbaro.kit.mjs: everything of the older kit plus shoot() with a free window and a transparent ground.
import * as T from "three";
import { clamp, grid, P } from "base";
export * from "base";

const { PI, sin, cos, sqrt, floor } = Math;
/** Short soft hairs on a surface: points with normals from geo, n hairs of length len. */
export function fur(s, geo, m, n, len, { lie = 0.5, width = 0.05, down = new T.Vector3(0, -1, 0), color, matrix } = {}) {
  const g = geo.index ? geo.toNonIndexed() : geo, p = g.attributes.position, nn = g.attributes.normal, tri = p.count / 3, acc = [], a = new T.Vector3(), b = new T.Vector3(), c = new T.Vector3(); let sum = 0;
  for (let i = 0; i < tri; i++) { a.fromBufferAttribute(p, i * 3); b.fromBufferAttribute(p, i * 3 + 1); c.fromBufferAttribute(p, i * 3 + 2); sum += b.clone().sub(a).cross(c.clone().sub(a)).length(); acc.push(sum); }
  let q = 77; const R = () => (q = (q * 16807) % 2147483647) / 2147483647;
  const blade = grid(1, 3, (u, v) => [(u - 0.5) * width * (1 - v * 0.9), v * len, 0.25 * len * v * v]), o = new T.InstancedMesh(blade, m, n), d = new T.Object3D(), up = new T.Vector3(0, 1, 0), k = new T.Color();
  for (let i = 0; i < n; i++) {
    const x = R() * sum; let lo = 0, hi = tri - 1; while (lo < hi) { const mid = (lo + hi) >> 1; if (acc[mid] < x) lo = mid + 1; else hi = mid; }
    let u = R(), v = R(); if (u + v > 1) { u = 1 - u; v = 1 - v; } const w = 1 - u - v, j = lo * 3, P0 = new T.Vector3(), N0 = new T.Vector3();
    for (const [e, t] of [[0, w], [1, u], [2, v]]) { P0.addScaledVector(a.fromBufferAttribute(p, j + e), t); N0.addScaledVector(b.fromBufferAttribute(nn, j + e), t); }
    N0.normalize(); const dir = N0.clone().addScaledVector(down, lie).add(new T.Vector3(R() - 0.5, R() - 0.5, R() - 0.5).multiplyScalar(0.9)).normalize();
    d.position.copy(P0); d.quaternion.setFromUnitVectors(up, dir); d.rotateY(R() * 6.3); d.scale.setScalar(0.6 + 0.7 * R()); d.updateMatrix(); o.setMatrixAt(i, matrix ? matrix.clone().multiply(d.matrix) : d.matrix); if (color) o.setColorAt(i, k.set(color(R(), P0)));
  }
  o.castShadow = o.receiveShadow = true; o.frustumCulled = false; s.add(o); return o;
}

/**
 * Like shoot() of the older kit. view [x, y, w, h]: the part of the card to draw, in card units. alpha: keep the ground transparent.
 * eye: perspective from that point through the plane z = 0. cam(c): set up a free perspective camera instead (fov over the height).
 */
export function shoot(W0, N, build, { view = [0, 0, 100, 200], alpha = false, eye, cam: free, key = { at: [-120, 130, 150], size: 30, col: "#fff1dc", i: 2.1 }, sky = { col: "#f2ecff", i: 1.1 }, room = [0.45, 0.4, 0.36], panels, env = 0.9, expo = 1, back, fog, span = 130, far = 620, paint, raw } = {}) {
  const [vx, vy, vw, vh] = view, W = Math.round((W0 * vw) / 100), H = Math.round((W0 * vh) / 100), u = 100 / W0;
  const gl = new T.WebGLRenderer({ antialias: false, alpha: true, premultipliedAlpha: false, preserveDrawingBuffer: true }); gl.setSize(W, H, false); gl.shadowMap.enabled = true; gl.shadowMap.type = T.PCFShadowMap; gl.autoClear = false;
  const scene = new T.Scene(), studio = new T.Scene(), box = (w, h, x, y, z, c, i) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(...c).multiplyScalar(i), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); studio.add(m); };
  studio.add(new T.Mesh(new T.SphereGeometry(50, 32, 16), new T.MeshBasicMaterial({ color: new T.Color(...room), side: T.BackSide })));
  for (const q of panels ?? [[24, 30, -24, 22, 22, [1, 0.95, 0.88], 8], [10, 40, 30, -4, 18, [1, 0.84, 0.74], 2.6], [60, 14, 0, -32, 12, [0.12, 0.06, 0.04], 1], [14, 40, 14, 30, 30, [0.16, 0.09, 0.06], 1]]) box(...q);
  scene.environment = new T.PMREMGenerator(gl).fromScene(studio, 0.01).texture; scene.environmentIntensity = env; if (back && !alpha) scene.background = new T.Color(back); if (fog) scene.fog = new T.Fog(...fog);
  const moves = build(scene, T) ?? [];
  const lamp = (c, i) => { const l = new T.DirectionalLight(c, i); l.castShadow = true; l.shadow.mapSize.set(2048, 2048); Object.assign(l.shadow.camera, { left: -span, right: span, top: span, bottom: -span, near: 10, far }); l.shadow.bias = -0.0004; l.shadow.normalBias = 0.07; l.shadow.radius = 1.5; scene.add(l, l.target); return l; };
  const sun = lamp(key.col, key.i), dome = lamp(sky.col, sky.i), L = key.scale ?? 1;
  const rt = new T.WebGLRenderTarget(W, H, { type: T.HalfFloatType }), sum = new T.WebGLRenderTarget(W, H, { type: T.FloatType, depthBuffer: false }), flat = new T.Camera(), q2 = new T.Scene(), quad = new T.Mesh(new T.PlaneGeometry(2, 2)); quad.frustumCulled = false; q2.add(quad);
  const vs = "varying vec2 q; void main(){ q=uv; gl_Position=vec4(position.xy,0.,1.); }", pass = (m, to) => { quad.material = m; gl.setRenderTarget(to); gl.render(q2, flat); };
  const plus = new T.ShaderMaterial({ depthTest: false, depthWrite: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneFactor, uniforms: { a: { value: rt.texture } }, vertexShader: vs, fragmentShader: "varying vec2 q; uniform sampler2D a; void main(){ vec4 c=texture2D(a,q); gl_FragColor=vec4(min(c.rgb,vec3(5.)),clamp(c.a,0.,1.)); }" });
  gl.setRenderTarget(sum); gl.setClearColor(0, 0); gl.clear(); const halton = (i, b) => { let f = 1, r = 0; while (i) { f /= b; r += f * (i % b); i = floor(i / b); } return r; };
  for (let i = 1; i <= N; i++) {
    const jx = (halton(i, 2) - 0.5) * u, jy = (halton(i, 3) - 0.5) * u; let cam;
    const x0 = vx - 50 + jx, x1 = x0 + vw, y1 = 100 - vy + jy, y0 = y1 - vh;
    if (free) { cam = new T.PerspectiveCamera(40, vw / vh, 1, 4000); free(cam, T); cam.updateProjectionMatrix(); cam.setViewOffset(W, H, jx / u, jy / u, W, H); cam.updateMatrixWorld(); }
    else if (eye) { const e = P(...eye), k = 20 / e.z; cam = new T.PerspectiveCamera(); cam.near = 20; cam.far = 2400; cam.position.copy(e); cam.updateMatrixWorld(); cam.projectionMatrix.makePerspective((x0 - e.x) * k, (x1 - e.x) * k, (y1 - e.y) * k, (y0 - e.y) * k, 20, 2400); cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert(); }
    else { cam = new T.OrthographicCamera(x0, x1, y1, y0, 1, 600); cam.position.set(0, 0, 300); }
    const a = halton(i, 5) * 2 * PI, r = sqrt(halton(i, 7)) * key.size; sun.position.set(key.at[0] + cos(a) * r, key.at[1] + sin(a) * r, key.at[2]).multiplyScalar(L);
    const t = halton(i, 11) * 2 * PI, z = 0.1 + 0.9 * halton(i, 13), w = sqrt(1 - z * z); if (sky.up) dome.position.set(cos(t) * w * 250, z * 250, sin(t) * w * 250); else dome.position.set(cos(t) * w * 250, sin(t) * w * 250, z * 250); for (const f of moves) f(i, halton);
    gl.setRenderTarget(rt); gl.clear(); gl.render(scene, cam); pass(plus, sum);
  }
  pass(new T.ShaderMaterial({ depthTest: false, blending: T.NoBlending, uniforms: { a: { value: sum.texture }, n: { value: N }, e: { value: expo } }, vertexShader: vs, fragmentShader: `varying vec2 q; uniform sampler2D a; uniform float n,e; float h(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }
    void main(){ vec4 s=texture2D(a,q)/n; vec3 c=s.rgb/max(s.a,.001)*e; c=mix(c,.7+.3*(1.-exp(-(c-.7)/.3)),step(.7,c)); c=pow(clamp(c,0.,1.),vec3(1./2.2)); c+=(h(gl_FragCoord.xy)-.5)*.008; gl_FragColor=vec4(c,${alpha ? "s.a" : "1."}); }` }), null);
  const cv = document.createElement("canvas"); cv.width = W; cv.height = H; const g = cv.getContext("2d", { willReadFrequently: true }); g.drawImage(gl.domElement, 0, 0); g.scale(W0 / 100, W0 / 100); g.translate(-vx, -vy); paint?.(g); return raw ? cv : cv.toDataURL("image/png");
}
export { T, clamp };
/** Box with round edges. */
export function rbox(w, h, d, r = 0.5, k = 4) {
  const g = new T.BoxGeometry(w, h, d, k * 2 + 1, k * 2 + 1, k * 2 + 1), p = g.attributes.position, n = g.attributes.normal, v = new T.Vector3(), c = new T.Vector3(), b = [w / 2 - r, h / 2 - r, d / 2 - r];
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const a = [v.x, v.y, v.z].map((x, j) => { const H = [w, h, d][j] / 2, t = Math.abs(x) / H, q = Math.sign(x), e = (t * (2 * k + 1)); return q * (e > 2 * k + 0.5 ? H : e <= 1.01 ? t * (2 * k + 1) * b[j] * 0.9 : Math.min(H, b[j] + (r * (e - 1)) / (2 * k))); }); v.set(...a); c.set(...a.map((x, j) => Math.max(-b[j], Math.min(b[j], x)))); const e = v.clone().sub(c).normalize(); v.copy(c).addScaledVector(e, r); p.setXYZ(i, v.x, v.y, v.z); n.setXYZ(i, e.x, e.y, e.z); }
  return g;
}
