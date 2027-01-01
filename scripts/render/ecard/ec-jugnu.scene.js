// Scene of ec-jugnu.mjs (runs in Chrome). y = -(distance from the top of the card in cqw).
import * as T from "three";

let seed = 23;
const R = () => ((seed = (seed * 16807) % 2147483647) / 2147483647), rr = (a, b) => a + (b - a) * R();
const v3 = (x, y, z = 0) => new T.Vector3(x, y, z), { PI, sin, cos, pow, max, min, sqrt, exp } = Math;
const mixc = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);

/** Collects grids of points into one geometry with smooth normals and vertex colours. */
class Mesh {
  p = []; n = []; c = []; i = [];
  grid(rows) {
    const o = this.p.length / 3, h = rows.length, w = rows[0].length, a = v3(), b = v3();
    rows.forEach((r, y) => r.forEach((q, x) => {
      a.subVectors(rows[y][min(w - 1, x + 1)].p, rows[y][max(0, x - 1)].p); b.subVectors(rows[min(h - 1, y + 1)][x].p, rows[max(0, y - 1)][x].p); a.cross(b).normalize();
      this.p.push(q.p.x, q.p.y, q.p.z); this.n.push(a.x, a.y, a.z); this.c.push(...q.c);
      if (y < h - 1 && x < w - 1) { const k = o + y * w + x; this.i.push(k, k + 1, k + w, k + 1, k + w + 1, k + w); } }));
  }
  tube(path, seg, sides, rad, col) {
    const up = v3(.13, .2, 1), rows = [];
    for (let i = 0; i <= seg; i++) { const t = i / seg, p = path(t), d = path(min(1, t + .01)).sub(path(max(0, t - .01))).normalize(), s = v3().crossVectors(d, up).normalize(), q = v3().crossVectors(s, d); up.copy(q);
      rows.push(Array.from({ length: sides + 1 }, (_, j) => { const a = -j / sides * 2 * PI, r = rad(t, a); return { p: p.clone().addScaledVector(s, cos(a) * r).addScaledVector(q, sin(a) * r), c: col(t, a) }; })); }
    this.grid(rows);
  }
  geo() { const g = new T.BufferGeometry(); for (const [k, a] of [["position", this.p], ["normal", this.n], ["color", this.c]]) g.setAttribute(k, new T.Float32BufferAttribute(a, 3)); g.setIndex(this.i); return g; }
}
const spline = (pts) => { const c = new T.CatmullRomCurve3(pts.map((q) => v3(...q))); return (t) => c.getPoint(t); };
/** Axes of a part: d = where it points, f = where its face looks. */
const frame = (d, f) => { d = d.clone().normalize(); const s = v3().crossVectors(d, f).normalize(); return { d, s, f: v3().crossVectors(s, d) }; };

const leaf = (m, o, d, face, len, wid, tone) => {
  const { d: D, s, f } = frame(d, face), rows = [], curl = rr(.05, .3), side = rr(-.12, .12), base = mixc([.018, .062, .030], [.055, .125, .045], tone), rib = mixc(base, [.20, .27, .12], .55), ph = R() * 9;
  for (let i = 0; i <= 18; i++) { const t = i / 18, w = wid * .5 * pow(sin(PI * pow(t, .72)), .9) * (1 - .25 * t) + .001, row = [];
    for (let j = 0; j <= 14; j++) { const v = j / 7 - 1, av = Math.abs(v), vein = pow(max(0, cos((t * 8.5 - av * 1.25) * 2 * PI)), 6) * av * (1 - av), mid = exp(-pow(v * 11, 2));
      row.push({ p: o.clone().addScaledVector(D, t * len).addScaledVector(s, v * w + side * len * t * t).addScaledVector(f, w * (.34 * av - .1 * mid) - curl * len * t * t + .018 * len * sin(t * 13 + ph + v * 2) * av - vein * .05), c: mixc(base.map((c) => c * (.86 + .2 * av + .1 * sin(t * 5 + ph))), rib, min(1, mid * .9 + vein * .7)) }); }
    rows.push(row); }
  m.grid(rows);
};
/** Jasmine: a slim rose-tinted tube that opens into five pointed petals, turned a little like a pinwheel. */
const flower = (m, o, d, size, open) => {
  const { d: D, s, f } = frame(d, v3(rr(-.4, .4), rr(-.4, .4), .9)), L = size * .95, c0 = o.clone().addScaledVector(D, L), tint = [.52, .20, .26], white = [.95, .93, .86];
  m.tube((t) => o.clone().addScaledVector(D, t * L), 6, 10, (t) => size * (.055 + .05 * t * t), (t) => mixc([.10, .16, .05], mixc(tint, white, .35), min(1, t * 1.7)));
  const n = R() < .2 ? 6 : 5, a0 = R() * 6.28, tw = .28;
  for (let k = 0; k < n; k++) { const a = a0 + (k + rr(-.07, .07)) / n * 2 * PI, sz = size * rr(.9, 1.08), back = rr(.05, .34), rows = [], lift = (1 - open) * 1.25, roll = rr(-.2, .2);
    const out = s.clone().multiplyScalar(cos(a)).addScaledVector(f, sin(a)), tan = v3().crossVectors(D, out);
    for (let i = 0; i <= 14; i++) { const t = i / 14, w = sz * .245 * pow(sin(PI * min(1, .10 + .90 * pow(t, .85))), .78) + .001, row = [], rad = size * .09 + sz * (sin(t * (PI / 2 - lift * .9)) * (1 - lift * .25)), up = sz * (lift * .75 * t + .20 * t - back * t * t * t);
      for (let j = 0; j <= 10; j++) { const v = j / 5 - 1, vv = v * w, ridge = .5 + .5 * cos(v * 11);
        row.push({ p: c0.clone().addScaledVector(out, rad).addScaledVector(tan, vv + tw * sz * t * t * .5).addScaledVector(D, up + w * (.42 * v * v + .25 * v + roll * v * t) + .010 * size * ridge), c: mixc(mixc([.66, .66, .34], white, min(1, t * 4.2)), tint, .09 * pow(Math.abs(v), 3) + .10 * pow(t, 6)).map((c) => c * (.93 + .07 * ridge)) }); }
      rows.push(row); }
    m.grid(rows); }
  m.tube((t) => c0.clone().addScaledVector(D, t * size * .12), 3, 8, (t) => size * .05 * (1.05 - t), () => [.55, .45, .12]);
};
const bud = (m, o, d, size) => {
  const b = v3(rr(-.1, .1), rr(-.1, .1), 0), L = size * rr(1.3, 1.7), a0 = R() * 6;
  const path = (t) => o.clone().addScaledVector(d, t * L).addScaledVector(b, t * t * L);
  m.tube(path, 14, 12, (t, a) => size * (.05 + .125 * pow(max(0, sin(PI * pow(max(0, t - .32) / .68, .62))), .85) * (t > .32 ? 1 : 0) + (t < .1 ? .05 * (1 - t * 10) : 0)) * (1 + .05 * cos(a * 5 + t * 5 + a0)) * (t > .995 ? .05 : 1),
    (t, a) => mixc(t < .1 ? [.10, .17, .05] : [.50, .15, .21], [.84, .76, .70], min(1, max(0, t * 1.35 - .25)) * (.72 + .28 * cos(a * 2.5 + t * 4 + a0))));
};

export async function draw(W, N) {
  const H = W * 2, renderer = new T.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true }); renderer.setSize(W, H);
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFShadowMap; renderer.toneMapping = T.NoToneMapping;
  const scene = new T.Scene(), D = 430, cam = new T.PerspectiveCamera(2 * Math.atan(100 / D) * 180 / PI, .5, 200, 700);

  // --- sky: aubergine above, the last warm light low down, a soft line of trees ------------------------------------
  const sky = new T.Mesh(new T.PlaneGeometry(190, 330), new T.ShaderMaterial({ depthWrite: false, vertexShader: "varying vec2 p; void main(){ p=vec2(position.x+50.,100.-position.y); vec4 q=projectionMatrix*modelViewMatrix*vec4(position,1.); gl_Position=q; }", fragmentShader: `varying vec2 p;
    float h(vec2 q){ return fract(sin(dot(q,vec2(127.1,311.7)))*43758.5453); } float n(vec2 q){ vec2 i=floor(q),f=fract(q); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
    float fb(vec2 q){ float a=0.,w=.5; for(int i=0;i<5;i++){ a+=w*n(q); q=mat2(1.6,1.2,-1.2,1.6)*q; w*=.5; } return a; }
    void main(){ float y=p.y/200.; vec3 c=mix(vec3(.010,.0045,.015),vec3(.022,.0075,.022),smoothstep(0.,.45,y)); c=mix(c,vec3(.040,.0125,.025),smoothstep(.45,.80,y)); c=mix(c,vec3(.105,.040,.032),smoothstep(.66,.96,y));
      c*=.80+.42*fb(vec2(p.x*.016,p.y*.045)+3.); c+=vec3(.022,.011,.012)*exp(-dot((p-vec2(70.,62.))/vec2(40.,42.),(p-vec2(70.,62.))/vec2(40.,42.)));
      float t=184.-5.*fb(vec2(p.x*.05,1.))-9.*pow(fb(vec2(p.x*.02+4.,7.)),2.)-3.*n(vec2(p.x*.35,2.)); c=mix(c,vec3(.0095,.0045,.010),.93*smoothstep(-1.6,1.8,p.y-t)); gl_FragColor=vec4(c,1.); }` }));
  sky.position.set(50, -100, -60); sky.renderOrder = -10; scene.add(sky);

  // --- what the glass mirrors: a dim sky, a tall window of moonlight on the left, warm dusk below ------------------
  { const e = new T.Scene(), q = (w, h, x, y, z, c) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(...c), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); e.add(m); };
    e.background = new T.Color(.03, .014, .036); q(5, 15, -11, 5, 6, [1.7, 1.75, 2.2]); q(1.6, 12, 12, 4, 3, [.8, .6, .7]); q(26, 3, 0, -8, 9, [.5, .17, .12]); q(14, 5, 0, 13, 0, [.35, .3, .5]);
    scene.environment = new T.PMREMGenerator(renderer).fromScene(e, .015).texture; }
  const organic = (o, trans) => { const m = new T.MeshPhysicalMaterial({ vertexColors: true, side: T.DoubleSide, envMapIntensity: .55, ...o }); m.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace("#include <lights_physical_pars_fragment>", T.ShaderChunk.lights_physical_pars_fragment.replace("reflectedLight.directDiffuse += irradiance *", `reflectedLight.directDiffuse += ( irradiance + ${trans.toFixed(2)} * saturate( -dot( geometryNormal, directLight.direction ) ) * directLight.color ) *`)); }; return m; };
  const add = (g, m, sh = true) => { const x = new T.Mesh(g instanceof Mesh ? g.geo() : g, m); x.castShadow = x.receiveShadow = sh; scene.add(x); return x; };

  // --- vine ---------------------------------------------------------------------------------------------------------
  const wood = new Mesh(), green = new Mesh(), petals = new Mesh(), bark = (t) => mixc([.085, .060, .035], [.060, .085, .035], .5 + .5 * sin(t * 40));
  const main = [[-8, -15, -2], [8, -10, 1], [24, -12.5, 2], [40, -7.5, 0], [56, -9, 2], [72, -14, 1], [88, -9.5, -1], [108, -13, 0]], stems = [
    { p: main, r: .85, n: 21 }, { p: main.map(([x, y, z], i) => [x, y + 2.6 * sin(i * 2.1), z + 2 * cos(i * 2.1)]), r: .5, n: 15 },
    { p: [[-3, -12, 1], [2, -24, 3], [5, -34, 2], [2.5, -44, 3], [3.5, -53, 3]], r: .36, n: 8 }, { p: [[101, -10, 1], [97, -21, 3], [95.5, -33, 2], [98, -44, 3]], r: .36, n: 7 }, { p: [[40, -8, 2], [45, -15, 3], [46.5, -23, 3], [44.5, -30, 3]], r: .26, n: 4 } ];
  stems.forEach(({ p, r, n }, si) => {
    const path = spline(p); wood.tube(path, 120, 10, (t, a) => r * (1 - .6 * t * (si > 1)) * (1 + .12 * sin(a * 3 + t * 60) + .2 * pow(max(0, cos(t * n * PI)), 20)), bark);
    for (let k = 0; k < n; k++) { const t = (k + rr(.2, .8)) / n, o = path(t), down = si > 1;
      for (let q = 0; q < (si ? 1 : 2); q++) { // pinnate leaf: pairs of leaflets and a longer one at the end
        const a = down ? (k % 2 ? rr(-.5, .4) : PI - rr(-.4, .5)) : q ? rr(.2, 2.9) : -rr(.25, 2.9), dir = v3(cos(a), sin(a) - .25, rr(-.1, .5)).normalize(), len = rr(7, 11) * (down ? .78 : 1), droop = rr(.1, .35), rach = (u) => o.clone().addScaledVector(dir, u * len).add(v3(0, -droop * len * u * u, 0)), tone = R(), face = v3(rr(-.4, .4), rr(-.1, .7), 1);
        green.tube(rach, 10, 6, (u) => .17 * (1.1 - .6 * u), () => [.07, .11, .035]);
        for (let j = 0; j < 7; j++) { const u = j === 6 ? 1 : .34 + .25 * (j >> 1), sgn = j % 2 ? 1 : -1, pt = rach(u), dd = rach(min(1, u + .05)).sub(rach(u - .05)).normalize(), perp = v3(-dd.y, dd.x, 0);
          leaf(green, pt, j === 6 ? dd : dd.multiplyScalar(.75).addScaledVector(perp, sgn * rr(.65, .95)).add(v3(0, -.12, rr(-.15, .25))), face.clone().add(v3(rr(-.25, .25), rr(-.25, .25), 0)), len * (j === 6 ? .62 : .40) * rr(.85, 1.1), len * (j === 6 ? .21 : .165), tone * .7 + R() * .3); } }
      if (si === 1 ? k % 3 : si === 0 ? k % 4 === 1 : 0) continue;
      const cl = [2, 4, 3, 5][Math.floor(R() * 4)]; // a loose cluster: open flowers in front, buds round them
      const hub = o.clone().add(v3(rr(-1.5, 1.5), down ? rr(-1, 1) : rr(-7, 3.5), rr(1, 4.5)));
      for (let q = 0; q < cl; q++) { const a = (q + R() * .7) / cl * 6.28, e = hub.clone().add(v3(cos(a) * rr(1, 2.6), sin(a) * rr(1, 2.4), rr(.5, 2.5))), dir = v3(cos(a) * .75, sin(a) * .6 - .12, rr(.5, 1.1)).normalize(); wood.tube(spline([o.toArray(), hub.toArray(), e.toArray()]), 10, 6, () => .11, () => [.08, .12, .04]); flower(petals, e, dir, rr(2.6, 4.1) * (down ? .85 : 1), R() < .75 ? rr(.85, 1) : rr(.25, .6)); }
      for (let q = 0; q < 5; q++) { const a = R() * 6.28, e = hub.clone().add(v3(cos(a) * .8, sin(a) * .8, .6)), dir = v3(cos(a) * .9, sin(a) * .8 - .1, rr(.1, .7)).normalize(); bud(petals, e, dir, rr(2.2, 3.2)); } } });
  add(wood, organic({ roughness: .8 }, .05)); add(green, organic({ roughness: .42, specularIntensity: .8 }, .38)); add(petals, organic({ roughness: .55, sheen: .4, sheenRoughness: .5 }, .5));

  // --- jars -----------------------------------------------------------------------------------------------------------
  const glass = new T.MeshPhysicalMaterial({ transmission: 1, roughness: .035, ior: 1.47, thickness: .035, depthWrite: false, color: new T.Color(.93, .97, .93), attenuationColor: new T.Color(.55, .75, .60), attenuationDistance: 3, envMapIntensity: 1.15, side: T.DoubleSide, specularIntensity: 1 });
  // no point highlights on the glass (the glow sprites stand for them), but a clear edge where it is seen side-on
  glass.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace("#include <lights_physical_pars_fragment>", T.ShaderChunk.lights_physical_pars_fragment.replace("reflectedLight.directSpecular += irradiance *", "reflectedLight.directSpecular += 0. * irradiance *")).replace("#include <opaque_fragment>", "float rim = 1. - abs( dot( normalize( vViewPosition ), normalize( vNormal ) ) ); outgoingLight = outgoingLight * ( 1. - .35 * pow( rim, 3. ) ) + pow( rim, 5. ) * mix( vec3( .20, .19, .26 ), vec3( .34, .22, .09 ), smoothstep( -.3, .3, normalize( vNormal ).x ) );\n#include <opaque_fragment>"); };
  const brass = new T.MeshPhysicalMaterial({ color: new T.Color(.58, .37, .13), metalness: 1, roughness: .33, envMapIntensity: 1.5 }), jute = organic({ roughness: .95 }, .1);
  const glowTex = (() => { const c = document.createElement("canvas"), n = 256; c.width = c.height = n; const g = c.getContext("2d"), d = g.createImageData(n, n); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const r = Math.hypot(x - 127.5, y - 127.5) / 127.5, f = max(0, 1 - r), v = f * f * (.03 / (.03 + r * r * 3)) + .05 * f * f * f; d.data.set([v * 255, v * 255, v * 255, 255], (y * n + x) * 4); } g.putImageData(d, 0, 0); return new T.CanvasTexture(c); })();
  const glow = (o, s, k, c = [1, .80, .25]) => { const m = new T.Sprite(new T.SpriteMaterial({ map: glowTex, blending: T.AdditiveBlending, depthWrite: false, color: new T.Color(c[0] * k, c[1] * k, c[2] * k) })); m.position.copy(o); m.scale.setScalar(s); scene.add(m); };
  const bug = (g, o, a, size, fly) => { // a firefly: dark wing cases, rusty neck shield, lit tail
    const q = new T.Group(), part = (x, y, z, sx, sy, sz, mat) => { const s = new T.Mesh(new T.SphereGeometry(1, 20, 14), mat); s.position.set(x, y, z); s.scale.set(sx, sy, sz); s.castShadow = false; q.add(s); return s; };
    const dark = new T.MeshPhysicalMaterial({ color: new T.Color(.035, .022, .02), roughness: .35 }), rust = new T.MeshPhysicalMaterial({ color: new T.Color(.30, .09, .03), roughness: .4 }), lit = new T.MeshBasicMaterial({ color: new T.Color(6, 5.2, 1.5) });
    part(0, .55, 0, .17, .15, .13, dark); part(0, .36, 0, .24, .16, .17, rust); part(0, -.52, -.02, .20, .30, .16, lit);
    for (const s of [-1, 1]) { const e = part(s * (fly ? .34 : .12), fly ? .18 : -.10, .07, fly ? .12 : .15, .44, .10, dark); e.rotation.z = s * (fly ? 1.0 : .06); if (fly) { const w = part(s * .42, -.06, .02, .13, .52, .02, new T.MeshPhysicalMaterial({ color: new T.Color(.5, .42, .3), transparent: true, opacity: .32, roughness: .3, depthWrite: false })); w.rotation.z = s * .95; }
      const an = new T.Mesh(new T.CylinderGeometry(.012, .02, .42), dark); an.position.set(s * .12, .82, .03); an.rotation.z = -s * .35; q.add(an); }
    q.scale.setScalar(size); q.rotation.set(rr(-.3, .3), rr(-.6, .6), a); q.position.copy(o); g.add(q); q.updateWorldMatrix(true, false); return q.localToWorld(v3(0, -.55, .12));
  };
  const jar = (x, top, r, z, tilt, flies, power, knot) => {
    const g = new T.Group(); g.position.set(x, top, z); g.rotation.z = tilt; scene.add(g); g.scale.setScalar(r); g.updateWorldMatrix(true, true); // the origin is the knot above the jar
    const y0 = -3.42, out = [[0, 0], [.55, 0], [.80, .02], [.92, .07], [.98, .18], [1, .34], [1, 1.50], [.985, 1.66], [.92, 1.82], [.80, 1.95], [.735, 2.04], [.72, 2.12], [.72, 2.34], [.70, 2.37]], inn = [[.64, 2.37], [.63, 2.12], [.655, 2.02], [.73, 1.89], [.85, 1.76], [.905, 1.63], [.92, 1.50], [.92, .36], [.89, .23], [.80, .15], [.5, .13], [0, .15]];
    const curve = (a) => new T.SplineCurve(a.map((q) => new T.Vector2(...q))).getPoints(90); const lathe = (pts, m, sh) => { const q = new T.Mesh(new T.LatheGeometry(pts, 96), m); q.position.y = y0; q.castShadow = sh; q.receiveShadow = sh; g.add(q); return q; };
    lathe([...curve(out), ...curve(inn)], glass, false);
    lathe([[.60, 2.44], [.70, 2.44], [.755, 2.43], [.775, 2.40], [.775, 2.36], [.765, 2.33], [.775, 2.30], [.765, 2.27], [.775, 2.24], [.765, 2.21], [.775, 2.18], [.785, 2.15], [.78, 2.12], [.74, 2.11]].map((q) => new T.Vector2(...q)), brass, true); lathe([[0, 2.425], [.3, 2.43], [.61, 2.425]].map((q) => new T.Vector2(...q)), brass, true);
    const wire = (pts, rad, n = 80) => { const q = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts), n, rad, 10), brass); q.castShadow = q.receiveShadow = true; g.add(q); };
    wire(Array.from({ length: 41 }, (_, i) => v3(.745 * cos(i / 40 * 6.283), y0 + 2.07 + .006 * sin(i), .745 * sin(i / 40 * 6.283))), .022);
    wire([v3(-.76, y0 + 2.07, .04), v3(-.84, y0 + 2.16, .04), v3(-.80, y0 + 2.5, .02), v3(-.56, y0 + 2.95, 0), v3(-.2, y0 + 3.28, 0), v3(0, y0 + 3.36, 0), v3(.2, y0 + 3.28, 0), v3(.56, y0 + 2.95, 0), v3(.80, y0 + 2.5, .02), v3(.84, y0 + 2.16, .04), v3(.76, y0 + 2.07, .04)], .022);
    for (const s of [-1, 1]) wire(Array.from({ length: 30 }, (_, i) => v3(s * (.78 + .05 * cos(i * 1.1)), y0 + 2.07 + i * .006, .04 + .05 * sin(i * 1.1))), .016);
    g.updateWorldMatrix(true, true);
    const tw = new Mesh(), a = g.localToWorld(v3(0, y0 + 3.30, 0)), b = v3(...knot), rope = (fa, th, n) => tw.tube((t) => { const q = a.clone().lerp(b, t), w = fa + t * n; return q.add(v3(cos(w) * .16, 0, sin(w) * .16)); }, 220, 7, (t, q) => th * (1 + .18 * sin(q * 3 + t * 500)), (t) => mixc([.20, .125, .06], [.32, .22, .12], .5 + .5 * sin(t * 300 + fa))), len = a.distanceTo(b);
    rope(0, .17, len * 2.2); rope(PI, .17, len * 2.2);
    for (const [c, rx, ry, n] of [[a, .5, .42, 4], [b, 1.15, 1.25, 4]]) tw.tube((t) => c.clone().add(v3(cos(t * n * 6.28) * rx, (t - .5) * .9 + sin(t * n * 6.28) * ry * .3, sin(t * n * 6.28) * (rx + .15) + .1)), 120, 7, () => .17, (t) => mixc([.20, .125, .06], [.32, .22, .12], .5 + .5 * sin(t * 200)));
    for (const s of [-1, 1]) tw.tube(spline([[a.x, a.y, a.z + .5], [a.x + s * .9, a.y - .6, a.z + .8], [a.x + s * 1.2, a.y - 2.2, a.z + .9]]), 20, 6, (t) => .13 * (1.1 - t * .3), () => [.27, .18, .09]);
    add(tw, jute);
    const sprig = new Mesh(); for (let i = 0; i < 3; i++) leaf(sprig, g.localToWorld(v3(rr(-.3, .3), y0 + .18, rr(-.3, .2))), v3(rr(-.7, .7), 1, rr(-.2, .3)), v3(rr(-.4, .4), .2, 1), r * rr(.8, 1.15), r * .34, R()); add(sprig, green.mat ??= organic({ roughness: .5 }, .5), false);
    flies.forEach(([fx, fy, fz, an, fly], i) => { const o = v3(fx, y0 + fy, fz), tail = bug(g, o, an, .30, fly); glow(tail, r * 1.35, 1.25); glow(tail, r * .30, 3.2, [1, .92, .55]); if (i < 3) { const l = new T.PointLight(new T.Color(1, .72, .24), power, 0, 2); l.position.copy(tail).add(v3(0, 0, .5)); scene.add(l); } });
    glow(g.localToWorld(v3(0, y0 + 1, 0)), r * 5.6, .34, [1, .62, .22]);
    const spill = new T.PointLight(new T.Color(1, .74, .30), power * 2.4, 0, 2); spill.position.copy(g.localToWorld(v3(0, y0 + 2.6, 1.5))); scene.add(spill);
  };
  jar(73, -27, 13.6, 3, .035, [[-.42, .62, .25, .5, 1], [.38, 1.18, .1, -.7, 1], [-.1, 1.62, -.2, .2, 0], [.52, .42, .3, 1.2, 0], [-.66, 1.25, .1, -.3, 0], [.08, .95, .4, 2.2, 1]], 95, [72, -13.4, 2]);
  jar(25, -19, 8.6, 0, -.05, [[-.3, 1.3, .2, -.5, 1], [.36, .7, .2, .6, 1], [-.45, .5, .1, .1, 0], [.3, 1.6, 0, 1.0, 0]], 42, [25.6, -12.2, 2]);
  jar(49.5, -28, 5.2, -24, .03, [[-.25, .7, .2, .5, 1], [.3, 1.3, .1, -.5, 1], [.1, .4, .1, .2, 0]], 14, [49, -9, -22]);

  // --- fireflies that got away: each leaves the dashed line of a long exposure --------------------------------------
  const trail = (pts, n, k) => { const c = spline(pts), m = new Mesh(); m.tube(c, 260, 6, (t) => .085 + .05 * t, (t) => { const on = pow(max(0, sin(t * n * PI)), 1.6) * (.12 + .88 * t * t) * k; return [1.5 * on, 1.15 * on, .32 * on]; }); add(m, new T.MeshBasicMaterial({ vertexColors: true, blending: T.AdditiveBlending, depthWrite: false, transparent: true }), false); const e = c(1); glow(e, 9, 1.1 * k); glow(e, 2.2, 3.4 * k, [1, .92, .55]); };
  trail([[97, -74, 8], [93, -84, 9], [80, -89, 8], [69, -86, 8], [63, -81, 8]], 11, .9);
  trail([[104, -128, 4], [97, -124, 4], [99, -116, 4], [95, -110, 4]], 5, .55);
  trail([[20, -199, 8], [26, -190, 8], [42, -192, 8], [50, -186, 8]], 9, .8); trail([[97, -196, 6], [88, -188, 6], [78, -191, 6]], 6, .7);
  for (let i = 0; i < 22; i++) { const y = rr(-196, -191), x = rr(0, 100); glow(v3(x, y - 6 * R(), -50), rr(2, 5), rr(.25, .9)); }

  // --- grass at the foot --------------------------------------------------------------------------------------------
  const grass = new Mesh(); for (let i = 0; i < 620; i++) { const z = rr(-26, 26), x = rr(-6, 106), hgt = rr(7, 15) * (1 + .5 * pow(Math.abs(x - 50) / 50, 2)), b = rr(-.45, .45), w = rr(.18, .42), rows = [], tone = rr(.5, 1.2), y = -202;
    for (let k = 0; k <= 10; k++) { const t = k / 10, ww = w * pow(1 - t, .7), q = v3(x + b * hgt * t * t, y + hgt * t * (1 - .18 * b * b * t), z); rows.push([-1, 0, 1].map((s) => ({ p: q.clone().add(v3(s * ww, 0, s ? 0 : ww * .5)), c: [.012 * tone, .019 * tone, .009 * tone] }))); } grass.grid(rows); }
  add(grass, organic({ roughness: .6 }, .6)); for (const [x, y] of [[50, -185], [78, -189]]) { const l = new T.PointLight(new T.Color(1, .75, .28), 34, 0, 2); l.position.set(x, y, 10); scene.add(l); }

  // --- light from the sky, many frames --------------------------------------------------------------------------------
  const sun = new T.DirectionalLight(0xffffff, 1); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -.0006; sun.shadow.normalBias = .06; Object.assign(sun.shadow.camera, { left: -62, right: 62, top: 42, bottom: -42, near: 1, far: 260 }); sun.target.position.set(50, -32, 0); scene.add(sun, sun.target);
  const rt = new T.WebGLRenderTarget(W, H, { type: T.HalfFloatType }), acc = new T.WebGLRenderTarget(W, H, { type: T.FloatType, depthBuffer: false });
  const quad = (fs, u, o = {}) => { const s = new T.Scene(); s.add(new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ uniforms: u, depthTest: false, depthWrite: false, vertexShader: "varying vec2 uv2; void main(){ uv2=uv; gl_Position=vec4(position.xy,0.,1.); }", fragmentShader: fs, ...o }))); return s; }, oc = new T.Camera();
  const sum = quad("uniform sampler2D t; varying vec2 uv2; void main(){ gl_FragColor=vec4(min(texture2D(t,uv2).rgb,vec3(4.)),1.); }", { t: { value: rt.texture } }, { blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneFactor, transparent: true });
  const t0 = performance.now(), hal = (i, b) => { let f = 1, r = 0; while (i) { f /= b; r += f * (i % b); i = Math.floor(i / b); } return r; }; renderer.setClearColor(0, 1);
  renderer.setRenderTarget(acc); renderer.clear(); renderer.autoClear = true;
  for (let i = 0; i < N; i++) {
    const a = hal(i + 1, 2), b = hal(i + 1, 3), key = i % 2, d = key ? v3(-.62 + .3 * (a - .5), .85 + .3 * (b - .5), .75) : v3(cos(a * 6.283) * sqrt(b), .15 + .85 * sin(a * 6.283) * sqrt(b), sqrt(1 - b * .96) + .1);
    sun.position.copy(sun.target.position).addScaledVector(d.normalize(), 120); sun.color.setRGB(...(key ? [1.04, 1.0, 1.12] : [.52, .42, .62])); sun.intensity = key ? 2.5 : 1.15;
    const la = hal(i + 1, 5) * 6.283, lr = sqrt(hal(i + 1, 7)) * 3.2; cam.position.set(50 + cos(la) * lr, -100 + sin(la) * lr, D); cam.lookAt(50, -100, 3); cam.setViewOffset(W, H, hal(i + 1, 11) - .5, hal(i + 1, 13) - .5, W, H);
    renderer.setRenderTarget(rt); renderer.render(scene, cam); renderer.autoClear = false; renderer.setRenderTarget(acc); renderer.render(sum, oc); renderer.autoClear = true;
    if (i % 4 === 3) { renderer.readRenderTargetPixels(acc, 0, 0, 1, 1, new Float32Array(4)); await new Promise((r) => setTimeout(r)); } }
  renderer.setRenderTarget(null);
  renderer.render(quad(`uniform sampler2D t; uniform float n; uniform vec2 r; varying vec2 uv2; float h(vec2 q){ vec3 p=fract(vec3(q.xyx)*.1031); p+=dot(p,p.yzx+33.33); return fract((p.x+p.y)*p.z); }
    void main(){ vec3 c=texture2D(t,uv2).rgb/n*1.25; c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14); c=clamp(c,0.,1.); c=pow(c,vec3(1./2.2)); vec2 q=gl_FragCoord.xy; c+=(h(q)+h(q+71.)-1.)*.016; vec2 v=(uv2-.5)*vec2(1.,1.1); c*=1.-.35*dot(v,v); gl_FragColor=vec4(c,1.); }`, { t: { value: acc.texture }, n: { value: N }, r: { value: new T.Vector2(W, H) } }), oc);
  console.log("frames", N, Math.round(performance.now() - t0), "ms, triangles", renderer.info.render.triangles, "gl", renderer.getContext().getError());
  return renderer.domElement.toDataURL("image/png");
}
