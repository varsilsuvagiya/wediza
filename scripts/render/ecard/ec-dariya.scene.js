// Scene of ec-dariya.mjs (runs in Chrome). World: x right (0 = card centre), y up (0 = water line), z to the viewer, in cqw.
// At the boat (z = 0) a point shows at card x = 50 + x and WATER - y from the top.
import * as T from "three";

let seed = 41;
const R = () => ((seed = (seed * 16807) % 2147483647) / 2147483647), rr = (a, b) => a + (b - a) * R();
const v3 = (x, y, z = 0) => new T.Vector3(x, y, z), { PI, sin, cos, pow, max, min, sqrt, abs, exp, floor } = Math;
const mix = (a, b, t) => a + (b - a) * t, clamp = (x, a = 0, b = 1) => max(a, min(b, x)), ss = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const WATER = 138, DIST = 300, EYE = 54;

/* ---------- geometry helpers ---------- */
class Mesh {
  p = []; n = []; c = []; u = []; i = [];
  grid(rows) { // rows of { p, c?, u? }
    const o = this.p.length / 3, h = rows.length, w = rows[0].length, a = v3(), b = v3();
    rows.forEach((r, y) => r.forEach((q, x) => {
      a.subVectors(rows[y][min(w - 1, x + 1)].p, rows[y][max(0, x - 1)].p); b.subVectors(rows[min(h - 1, y + 1)][x].p, rows[max(0, y - 1)][x].p); a.cross(b).normalize();
      this.p.push(q.p.x, q.p.y, q.p.z); this.n.push(a.x, a.y, a.z); this.c.push(...(q.c ?? [1, 1, 1])); this.u.push(...(q.u ?? [0, 0]));
      if (y < h - 1 && x < w - 1) { const k = o + y * w + x; this.i.push(k, k + 1, k + w, k + 1, k + w + 1, k + w); } }));
    return this;
  }
  tube(path, seg, sides, rad, col, sq = 1) {
    const up = v3(.1, .2, 1), rows = [];
    for (let i = 0; i <= seg; i++) { const t = i / seg, p = path(t), d = path(min(1, t + .004)).sub(path(max(0, t - .004))).normalize(), s = v3().crossVectors(d, up).normalize(), q = v3().crossVectors(s, d); up.copy(q);
      rows.push(Array.from({ length: sides + 1 }, (_, j) => { const a = -j / sides * 2 * PI, r = rad(t, a), k = 1 / pow(pow(abs(cos(a)), 2 * sq) + pow(abs(sin(a)), 2 * sq), 1 / (2 * sq)); return { p: p.clone().addScaledVector(s, cos(a) * r * k).addScaledVector(q, sin(a) * r * k), c: col(t, a) }; })); }
    return this.grid(rows);
  }
  geo() { const g = new T.BufferGeometry(); for (const [k, a, s] of [["position", this.p, 3], ["normal", this.n, 3], ["color", this.c, 3], ["uv", this.u, 2]]) g.setAttribute(k, new T.Float32BufferAttribute(a, s)); g.setIndex(this.i); return g; }
}
const spline = (pts) => { const c = new T.CatmullRomCurve3(pts.map((q) => v3(...q))); return (t) => c.getPoint(t); };
const lin = (hex) => { const c = new T.Color(hex); return [c.r, c.g, c.b]; };
const tone = (c, k) => c.map((v) => v * k);
const wood = (base, f = 9) => (t, a) => tone(base, .8 + .22 * sin(a * f + sin(t * 31) * 1.3) * sin(a * 3 + t * 9) + .12 * sin(t * 170 + a * 2));

/* ---------- the hull ---------- */
const XE = 84, KEEL = -8; // the stern runs out of the card on the right
const sheer = (x) => 44 + 15 * pow(clamp((6 - x) / 52), 2.1) + 3 * pow(clamp((x - 10) / 74), 2);
const stem = (v) => -45 + 17 * pow(1 - v, 1.7);
function hull(t, v, side = 1, grow = 0) {
  const x = mix(stem(v), XE, t), top = sheer(x), y = mix(KEEL, top, v), k = pow(sin(min(1, t / .5) * PI / 2), .85);
  const z = (23 * k + grow) * pow(v, mix(.9, .34, ss(0, .4, t)));
  return v3(x, y, side * (z + .3));
}
const atX = (x, v, side = 1, g = 0) => hull((x - stem(v)) / (XE - stem(v)), v, side, g);

/* ---------- painted textures ---------- */
const canvas = (w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; return [c, c.getContext("2d")]; };
function hullPaint() { // across: x -48..84, up: v 0..1 ; colour and height
  const W = 4096, H = 1200, [c, g] = canvas(W, H), [b, h] = canvas(W, H), X = (x) => (x + 48) / 132 * W, Y = (v) => (1 - v) * H, S = W / 132;
  const band = (v0, v1, col) => { g.fillStyle = col; g.fillRect(0, Y(v1), W, Y(v0) - Y(v1)); };
  band(0, 1, "#0d7385"); band(0, .255, "#8e2a1e"); band(.255, .283, "#f3e6c8");
  band(.87, 1, "#f5e7c6"); band(.858, .875, "#e9a31f");
  // brush marks: long strokes of slightly different paint
  for (let i = 0; i < 2600; i++) { const v = rr(.285, .857), x = rr(-50, 84), w = rr(4, 22); g.strokeStyle = `hsla(${rr(184, 193)},${rr(70, 90)}%,${rr(20, 42)}%,${rr(.03, .12)})`; g.lineWidth = rr(2, 9); g.beginPath(); g.moveTo(X(x), Y(v)); g.lineTo(X(x + w), Y(v + rr(-.003, .003))); g.stroke(); }
  for (let i = 0; i < 700; i++) { const v = rr(0, .25), x = rr(-50, 84); g.strokeStyle = `hsla(${rr(4, 16)},60%,${rr(18, 42)}%,.12)`; g.lineWidth = rr(3, 9); g.beginPath(); g.moveTo(X(x), Y(v)); g.lineTo(X(x + rr(4, 18)), Y(v)); g.stroke(); }
  // folk border: a row of half flowers and leaves under the rail
  const petal = (r, w) => { g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(w, -r * .35, w * .9, -r * .9, 0, -r); g.bezierCurveTo(-w * .9, -r * .9, -w, -r * .35, 0, 0); g.fill(); };
  for (let x = -46, i = 0; x < 84; x += 5.2, i++) {
    const hgt = .105 * H, k = rr(.96, 1.04); g.save(); g.translate(X(x), Y(.884)); g.scale(1, hgt / 120 * k);
    for (const a of [-1.25, -.62, 0, .62, 1.25]) { g.save(); g.rotate(a + rr(-.03, .03)); g.fillStyle = "#c8331f"; petal(a ? 74 : 92, 15); g.fillStyle = "#f2b23a"; petal(a ? 40 : 52, 6); g.restore(); }
    g.fillStyle = "#173a5c"; g.beginPath(); g.arc(0, 0, 15, PI, 0); g.fill(); g.restore();
    g.fillStyle = "#0d6a62"; for (const s of [-1, 1]) { g.save(); g.translate(X(x + 2.6), Y(.897)); g.rotate(s * .5); g.scale(1, hgt / 120); petal(70, 11); g.restore(); }
    g.fillStyle = "#c8331f"; g.beginPath(); g.arc(X(x + 2.6), Y(.967), 7, 0, 7); g.fill();
  }
  // rosette and leaves on the bow
  const at = (x, v) => { g.save(); g.translate(X(x), Y(v)); g.scale(1, .86); };
  const P = S * .78; at(-31.3, .6);
  for (const [n, r, w, col, o] of [[14, 6.1, 1.25, "#f5e7c6", 0], [14, 5.3, .86, "#d8402a", 0], [14, 4.0, .9, "#f2b23a", .5], [10, 2.7, .7, "#f5e7c6", 0]]) for (let i = 0; i < n; i++) { g.save(); g.rotate((i + o) / n * 2 * PI + rr(-.02, .02)); g.fillStyle = col; petal(r * P, w * P); g.restore(); }
  g.fillStyle = "#173a5c"; g.beginPath(); g.arc(0, 0, 1.15 * P, 0, 7); g.fill(); g.fillStyle = "#f2b23a"; for (let i = 0; i < 7; i++) { g.beginPath(); g.arc(cos(i * .9) * .68 * P, sin(i * .9) * .68 * P, .17 * P, 0, 7); g.fill(); }
  g.fillStyle = "#f5e7c6"; for (let i = 0; i < 28; i++) { const a = (i + .5) / 28 * 2 * PI; g.beginPath(); g.arc(cos(a) * 7 * P, sin(a) * 7 * P, .24 * P, 0, 7); g.fill(); }
  g.restore();
  // wear: salt, rubbed seams, rust runs, chips on the waterline
  const seams = []; for (let k = 1; k < 9; k++) seams.push(.283 + k * (.54 / 7) - .03);
  h.fillStyle = "#808080"; h.fillRect(0, 0, W, H);
  for (let i = 0; i < 5200; i++) { const q = R() > .5 ? 255 : 0; h.strokeStyle = `rgba(${q},${q},${q},${rr(.02, .09)})`; h.lineWidth = rr(1, 5); const x = rr(-50, 84), v = R(); h.beginPath(); h.moveTo(X(x), Y(v)); h.lineTo(X(x + rr(2, 18)), Y(v + rr(-.002, .002))); h.stroke(); }
  for (const v of [.06, .13, .2, ...seams.filter((v) => v < .85)]) { h.strokeStyle = "rgba(0,0,0,.75)"; h.lineWidth = 5; h.beginPath(); h.moveTo(0, Y(v)); h.lineTo(W, Y(v)); h.stroke(); g.strokeStyle = "rgba(4,30,40,.34)"; g.lineWidth = 3.4; g.beginPath(); g.moveTo(0, Y(v)); g.lineTo(W, Y(v)); g.stroke(); g.strokeStyle = "rgba(190,240,240,.14)"; g.lineWidth = 2; g.beginPath(); g.moveTo(0, Y(v) + 4); g.lineTo(W, Y(v) + 4); g.stroke();
    for (let x = -46 + rr(0, 3); x < 84; x += 7.4) for (const d of [-.016, .016]) { g.fillStyle = "rgba(6,34,44,.4)"; g.beginPath(); g.arc(X(x), Y(v + d), 3.6, 0, 7); g.fill(); h.fillStyle = "rgba(0,0,0,.7)"; h.beginPath(); h.arc(X(x), Y(v + d), 5, 0, 7); h.fill(); } }
  for (let i = 0; i < 90; i++) { const x = rr(-46, 84), v = rr(.5, .82), l = rr(.05, .25), q = g.createLinearGradient(0, Y(v), 0, Y(v - l)); q.addColorStop(0, `rgba(${R() > .5 ? "225,245,240" : "70,40,25"},${rr(.05, .16)})`); q.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = q; g.fillRect(X(x), Y(v), rr(2, 9), l * H); }
  for (let i = 0; i < 900; i++) { const v = .2 + .09 * pow(R(), 1.5) * (R() > .5 ? 1 : -1) + .03, x = rr(-46, 84), r = rr(1, 6) * (R() > .9 ? 2 : 1); g.fillStyle = R() > .35 ? "rgba(214,196,160,.5)" : "rgba(60,36,26,.55)"; g.beginPath(); g.ellipse(X(x), Y(v), r * rr(1, 3), r * .7, 0, 0, 7); g.fill(); }
  const scum = g.createLinearGradient(0, Y(.24), 0, Y(.15)); scum.addColorStop(0, "rgba(30,40,24,0)"); scum.addColorStop(1, "rgba(24,38,26,.85)"); g.fillStyle = scum; g.fillRect(0, Y(.24), W, H);
  return [tex(c, true), tex(b)];
}
function tex(c, srgb) { const t = new T.CanvasTexture(c); t.anisotropy = 8; if (srgb) t.colorSpace = T.SRGBColorSpace; return t; }
function sailCloth() { // u along the yard, w from the yard (0) to the foot (1)
  const S = 2048, [c, g] = canvas(S, S), [b, h] = canvas(S, S);
  g.fillStyle = "#f2dcb4"; g.fillRect(0, 0, S, S); h.fillStyle = "#808080"; h.fillRect(0, 0, S, S);
  const N = 11; for (let i = 0; i < N; i++) { const x = i / N * S, w = S / N; g.fillStyle = i === 6 ? "#b8402a" : i === 7 ? "#e7a640" : i === 8 ? "#1f5a73" : `hsla(${rr(32, 42)},${rr(40, 70)}%,${rr(62, 84)}%,.5)`; g.fillRect(x, 0, w, S);
    h.strokeStyle = "rgba(0,0,0,.6)"; h.lineWidth = 5; for (const d of [0, 15]) { h.beginPath(); h.moveTo(x + d, 0); h.lineTo(x + d, S); h.stroke(); } h.fillStyle = "rgba(255,255,255,.4)"; h.fillRect(x + 2, 0, 12, S);
    g.fillStyle = "rgba(96,52,20,.2)"; g.fillRect(x - 2, 0, 19, S); g.fillStyle = "rgba(70,34,12,.5)"; for (let y = 0; y < S; y += 13) { g.fillRect(x + 1, y, 2.4, 7); g.fillRect(x + 14, y + 5, 2.4, 7); } }
  for (const [x, y, w, k, col] of [[.395, .63, .05, .1, "#e3bd80"]]) { g.fillStyle = col; g.fillRect(x * S, y * S, w * S, k * S); g.setLineDash([9, 7]); g.strokeStyle = "#6b3a1a"; g.lineWidth = 3; g.strokeRect(x * S + 6, y * S + 6, w * S - 12, k * S - 12); g.setLineDash([]); h.fillStyle = "rgba(255,255,255,.5)"; h.fillRect(x * S, y * S, w * S, k * S); }
  for (let i = 0; i < 9000; i++) { const x = rr(0, S), y = rr(0, S), q = R() > .5; g.fillStyle = `rgba(${q ? "255,240,210" : "110,66,30"},${rr(.02, .07)})`; q ? g.fillRect(x, y, rr(20, 120), 1.5) : g.fillRect(x, y, 1.5, rr(20, 120)); }
  for (const y of [.965, .012]) { g.fillStyle = "rgba(100,56,24,.35)"; g.fillRect(0, y * S, S, .02 * S); }
  return [tex(c, true), tex(b)];
}

/* ---------- sky and sea ---------- */
const SKY = `
  float h1(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
  float vn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*f*(f*(f*6.-15.)+10.); return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y); }
  float fbm(vec2 p){ float a=.5,s=0.; for(int i=0;i<6;i++){ s+=a*vn(p); p=mat2(1.6,1.2,-1.2,1.6)*p+7.3; a*=.5; } return s; }
  const vec2 SUN=vec2(-.113,.029);
  vec3 L(float r,float g,float b){ return pow(vec3(r,g,b)/255.,vec3(2.2)); }
  vec3 sky(vec2 d, float soft){ // d = tangent of azimuth and elevation
    float e=max(d.y,0.); vec2 q=d-SUN; float r=length(q*vec2(1.,1.35));
    vec3 c=mix(L(240.,142.,98.),L(250.,190.,134.),smoothstep(0.,.07,e)); c=mix(c,L(250.,219.,178.),smoothstep(.05,.17,e)); c=mix(c,L(226.,214.,202.),smoothstep(.16,.36,e)); c=mix(c,L(112.,150.,170.),smoothstep(.36,1.1,e));
    c=mix(c,L(226.,128.,112.),.45*smoothstep(-.05,.3,d.x)*smoothstep(.12,.0,e));
    vec2 p=vec2(d.x*9.,(e*46.)/(1.+e*2.)); p.y+=.5*fbm(p*.5+3.); float n=fbm(p*vec2(1.,1.)+vec2(4.2,1.7)), m=fbm(p*vec2(2.2,1.6)-2.);
    float cl=smoothstep(.49,.72,n+.22*(m-.5))*smoothstep(.0,.03,e), edge=smoothstep(.49,.62,n)-smoothstep(.62,.8,n);
    vec3 cc=mix(L(232.,138.,112.),L(244.,198.,160.),smoothstep(.02,.2,e)); cc=mix(cc,L(255.,232.,186.),.7*edge*exp(-r*5.)); c=mix(c,cc,cl*.62);
    c+=L(255.,196.,110.)*(.55*exp(-r*16.)+.28*exp(-r*5.)); float disk=smoothstep(.0172+soft*.01,.0160-soft*.008,length(q)); c=mix(c,vec3(1.28,1.02,.62),disk*(1.-.35*cl)); return c; }`;
const BACK = (boat) => new T.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { mir: { value: boat }, jit: { value: new T.Vector2() }, sd: { value: 0 } },
  vertexShader: "varying vec2 q; void main(){ q=uv; gl_Position=vec4(position.xy,0.,1.); }",
  fragmentShader: `varying vec2 q; uniform sampler2D mir; uniform vec2 jit; uniform float sd; ${SKY}
  float wave(vec2 p){ float s=0.,a=1.; p*=vec2(.055,.085); for(int i=0;i<5;i++){ float n=vn(p+float(i)*13.1); s+=a*(1.-abs(2.*n-1.)*.9)*.5+a*.5*n; p=mat2(.96,.5,-.44,1.02)*p*1.93; a*=.46; } return s; }
  void main(){ vec2 c=vec2(q.x*100.,(1.-q.y)*200.)+jit, d=vec2((c.x-50.)/${DIST}.,(${WATER - EYE}.-c.y)/${DIST}.); vec3 col;
    if(d.y>-.0012){ col=sky(d,0.);
      float land=smoothstep(-.01,.05,d.x), coast=-.0016+(.0035+.0075*fbm(vec2(d.x*16.+1.,2.)))*land; col=mix(col,pow(vec3(206.,122.,108.)/255.,vec3(2.2)),smoothstep(coast+.0006,coast-.0006,d.y)*.8); }
    else { float t=${EYE}./-d.y/${DIST}.; vec2 P=vec2(d.x*t*${DIST}.,${DIST}.-t*${DIST}.); float dist=t, e=.35+dist*.25;
      // slopes of the waves; far away they are smaller than a pixel, so they are scattered from frame to frame instead
      vec2 w=vec2(wave(P+vec2(e,0.))-wave(P-vec2(e,0.)),wave(P+vec2(0.,e))-wave(P-vec2(0.,e)))/(2.*e); vec2 rn=vec2(h1(c*7.1+sd),h1(c*9.7-sd))-.5;
      float calm=mix(.34,1.,smoothstep(.6,2.4,dist)); w*=mix(.95,.45,smoothstep(1.,5.,dist))*calm; w+=rn*.05*smoothstep(.8,4.,dist);
      vec3 N=normalize(vec3(-w.x,1.,-w.y)), V=normalize(vec3(d.x,d.y,-1.)), K=reflect(V,N); K.y=abs(K.y)+.004; float cs=max(dot(-V,N),0.), F=.02+.98*pow(1.-cs,5.); F=min(F*1.15,.93);
      vec3 s=sky(vec2(K.x,K.y)/max(-K.z,.12),.9);
      vec2 o=vec2(N.x*26.,-N.z*46.)/max(dist,.35)/vec2(100.,200.); vec4 m=texture2D(mir,q+o+vec2(0.,0.)); s=mix(s,m.rgb/max(m.a,.001),m.a);
      vec3 body=mix(L(6.,44.,60.),L(12.,86.,98.),smoothstep(.4,3.,dist)); body=mix(L(5.,30.,46.),body,smoothstep(.42,.75,dist)); col=mix(body*(.8+.5*w.y*3.),s,F);
      float g=exp(-pow((d.x-SUN.x)/(.012+.05/dist),2.)); col+=vec3(1.5,.82,.36)*g*smoothstep(.16,.42,w.y+rn.x*.5*smoothstep(1.,4.,dist)+.1)*.55*smoothstep(.5,1.2,dist);
      col=mix(col,sky(vec2(d.x,.004),1.),smoothstep(9.,46.,dist)*.55); col=mix(col,L(7.,40.,56.)*(.75+.9*dot(col,vec3(.3,.5,.2))),smoothstep(137.,158.,c.y)*.86); }
    gl_FragColor=vec4(col,1.); }` });

/* ---------- the scene ---------- */
export async function draw(W, N) {
  const H = W * 2, gl = new T.WebGLRenderer({ antialias: false, alpha: false, preserveDrawingBuffer: true }); gl.setSize(W, H, false); gl.autoClear = false; gl.shadowMap.enabled = true; gl.shadowMap.type = T.PCFShadowMap; gl.localClippingEnabled = true;
  const scene = new T.Scene(), boat = new T.Group(); scene.add(boat); const mats = [];
  const add = (g, m = {}) => { const mat = new T.MeshStandardMaterial({ vertexColors: true, side: T.DoubleSide, roughness: .8, ...m }); mats.push(mat); const o = new T.Mesh(g, mat); o.castShadow = o.receiveShadow = true; boat.add(o); return o; };
  const WOOD = lin("#8a5530"), DARK = lin("#4b2c19"), ROPE = lin("#c9a46c");

  const [hc, hb] = hullPaint(), rows = [];
  for (let i = 0; i <= 90; i++) { const v = i / 90; rows.push(Array.from({ length: 221 }, (_, j) => { const t = pow(j / 220, 1.35), p = hull(t, v); return { p, u: [(p.x + 48) / 132, v] }; })); }
  add(new Mesh().grid(rows).geo(), { map: hc, bumpMap: hb, bumpScale: 2.2, roughness: .5 });
  add(new Mesh().grid(rows.slice(40).map((r, i) => r.map((q, j) => ({ p: hull(pow(j / 220, 1.35), (i + 40) / 90, -1), c: tone(WOOD, .55 + .3 * ((i * 7 % 9) / 9)) })))).geo());
  const along = (v, g, side = 1, a = -44, dy = 0) => (t) => { const p = atX(mix(a, XE, t), v, side, g); p.y += dy; return p; };
  const wf = new Mesh(); // rails, stem, planks
  wf.tube(along(1, .5, 1, -43.6, .2), 200, 16, () => 1.35, wood(tone(WOOD, 1.25)), 3); wf.tube(along(1, -.4, -1, -43.6, .2), 200, 16, () => 1.2, wood(WOOD), 3);
  const post = spline([[-27, -6, 0], [-36, 8, 0], [-41.5, 24, 0], [-45, 46, 0], [-47.2, 61, 0], [-47.5, 66, 0]]);
  wf.tube(post, 90, 20, (t) => 1.9 + .5 * ss(.86, .95, t) - 1.4 * ss(.965, 1, t), wood(tone(DARK, 1.5)), 2.4);
  for (const x of [-22, 2, 34]) wf.tube((t) => v3(x, sheer(x) - 1.2, mix(-20, 20, t)), 12, 12, () => 1.4, wood(tone(WOOD, 1.1)), 3);
  wf.tube((t) => v3(14 + t * .8, mix(10, 99, t), -3), 60, 18, (t) => mix(1.75, 1.1, t), wood(tone(WOOD, .95), 5)); add(wf.geo(), { roughness: .68 });
  add(new Mesh().tube(along(.872, .55, 1, -43), 200, 12, () => .62, () => lin("#e8a021")).geo(), { roughness: .42 });

  // sail: a lateen on its long yard, low at the bow, high at the stern
  const A = v3(-31, 51, 1), B = v3(73, 142, 2), C = v3(60, 54, 9), yard = (t) => { const p = A.clone().lerp(B, t); p.y += 3.2 * sin(t * PI); p.z += 1.5; return p; };
  const SU = 150, SW = 120, sg = [];
  for (let i = 0; i <= SW; i++) { const w = i / SW; sg.push(Array.from({ length: SU + 1 }, (_, j) => { const u = mix(.05, .965, j / SU), a = yard(u), f = A.clone().lerp(C, pow(u, .9)); f.y += 5.5 * sin(u * PI) + 1; const p = a.clone().lerp(f, w); p.x -= 5 * sin(w * PI) * ss(.55, 1, u);
      const len = a.distanceTo(f) / 80, bul = 25 * sin(PI * pow(w, .8)) * pow(sin(PI * clamp(u * .92 + .04)), .8) * (.35 + .65 * len); p.z += bul;
      const near = exp(-w * 7), lash = sin(u * 15 * 2 * PI); p.z += near * .75 * lash + .42 * sin(u * 21 + w * 5) * sin(w * PI) * .8 + .5 * sin((u - w * .55) * 34) * pow(w, 2) * ss(.3, 1, u) * (1 - .6 * w); p.y -= near * .5 * (1 - lash) * .6 * (w > 0 ? 1 : 1);
      return { p, u: [u, 1 - w] }; })); }
  const [cc, cb] = sailCloth(); const cloth = add(new Mesh().grid(sg).geo(), { map: cc, bumpMap: cb, bumpScale: 2.4, roughness: .92, emissive: new T.Color(1, .62, .34), emissiveMap: cc, emissiveIntensity: .3 });
  const rg = new Mesh(); rg.tube((t) => yard(mix(-.05, 1.02, t)), 120, 16, (t) => mix(1.15, .75, abs(t - .45) * 2), wood(tone(WOOD, 1.1), 5));
  for (let i = 0; i < 15; i++) { const c = yard(.07 + i / 15 * .9), d = v3(.69, .66, 0), s = v3(-.66, .69, 0); rg.tube((t) => c.clone().addScaledVector(d, t * 1.1 - .5).addScaledVector(s, cos(t * 4 * PI) * 1.35 - .25).add(v3(0, 0, sin(t * 4 * PI) * 1.35)), 30, 6, () => .2, (t) => tone(ROPE, .8 + .3 * sin(t * 160))); }
  const rope = (pts, r = .26) => rg.tube(spline(pts), 120, 7, () => r, (t, a) => tone(ROPE, .72 + .4 * sin(t * 620 + a * 2)));
  rope([[14.6, 98, -3], [2, 66, -14], [-8, 44, -20]], .2); rope([[14.6, 98, -3], [30, 64, -14], [38, 44, -20]], .2); rope([[14.5, 91, -1], [17, 60, 2], [17.5, 42, 6]], .2);
  for (let i = 0; i < 4; i++) { const a0 = i * 1.3; rg.tube((t) => v3(14.5 + cos(t * 6 * PI + a0) * 1.8, 86 + i * .55 + t * .5, -3 + sin(t * 6 * PI + a0) * 1.8), 60, 6, () => .26, () => ROPE); }
  // a coil of rope on the rail, and a tarred net over the far side
  for (let i = 0; i < 7; i++) rg.tube((t) => { const a = t * 2 * PI, r = 3.3 - i * .12; return v3(-12 + cos(a) * r, 45.4 + i * .62 + .2 * sin(a * 3 + i), 12 + sin(a) * r * .8); }, 60, 7, () => .44, (t) => tone(ROPE, .65 + .35 * sin(t * 330 + i)));
  add(rg.geo(), { roughness: .9 });

  // floats, basket, lantern
  const ball = new T.SphereGeometry(1, 32, 20), paint = (o, c) => { const n = o.attributes.position.count; o.setAttribute("color", new T.Float32BufferAttribute(Array.from({ length: n }, () => c).flat(), 3)); return o; };
  [[24, 47.2, 9, 2.9, "#d9502c"], [29.4, 46.6, 11, 2.5, "#eab23c"], [27, 50.8, 7, 2.5, "#e9dcc0"], [20, 46.6, 12, 2.1, "#1d6f86"], [33.6, 46.4, 9, 2.1, "#c63a24"]].forEach(([x, y, z, r, c]) => { const o = add(paint(ball.clone(), lin(c)), { roughness: .38 }); o.position.set(x, y, z); o.scale.setScalar(r); });
  const bk = new Mesh(); for (let i = 0; i < 9; i++) bk.tube((t) => { const a = t * 2 * PI, r = 4.3 + .22 * i + .22 * (i % 2 ? 1 : -1) * sin(a * 16); return v3(2.5 + cos(a) * r, 43 + i * .95, 9 + sin(a) * r * .8); }, 200, 7, () => .52, (t) => tone(lin("#b98646"), .8 + .25 * sin(t * 100 + i * PI))); add(bk.geo());

  // marigold strings on the stem and along the bow rail
  const fl = new T.IcosahedronGeometry(1, 14), fp = fl.attributes.position, fc = []; for (let i = 0; i < fp.count; i++) { const p = v3().fromBufferAttribute(fp, i).normalize(), th = Math.acos(clamp(p.y, -1, 1)), ph = Math.atan2(p.z, p.x), ring = th * 5.2, k = floor(ring), n = 9 + k * 4, pe = abs(sin(ph * n / 2 + k * 1.9)), fr = ring - k, r = .78 + .24 * pow(pe, .5) * (1 - fr * .55); fp.setXYZ(i, p.x * r, p.y * r * .82, p.z * r); const q = .35 + .75 * pow(pe, .6) * (1 - fr * .5); fc.push(q, q * q, q * q * .9); }
  fl.setAttribute("color", new T.Float32BufferAttribute(fc, 3)); fl.computeVertexNormals();
  const spots = [], str = (path, n, r) => { for (let i = 0; i < n; i++) spots.push([path((i + .5) / n), r * rr(.9, 1.12)]); };
  for (let k = 0; k < 2; k++) str((t) => { const a = t * 2 * PI, c = post(.9 - k * .035); return v3(c.x + cos(a) * 2.9 - .1, c.y + sin(a) * .7, sin(a) * 2.9); }, 13, .92);
  str(spline([[-44.6, 58.5, 3], [-44.8, 50, 4.4], [-43.8, 41, 5], [-42.6, 35, 5.4]]), 15, .95); str(spline([[-44.6, 57.5, 3], [-41.6, 51.5, 6.4], [-36, 50, 10.5], [-31.5, 55.4, 12.2]]), 15, .9); 
  for (let k = 0; k < 2; k++) str(spline([[-31.5 + k * 11, 55.4 - k * 4.6, 12.2 + k * 5], [-27 + k * 11, 46.4 - k * 2.6, 16 + k * 3], [-20.5 + k * 11, 50.8 - k * 3.4, 17.2 + k * 4]]), 15 - k, .88);
  const mm = new T.MeshStandardMaterial({ vertexColors: true, roughness: .85 }), im = new T.InstancedMesh(fl, mm, spots.length), ob = new T.Object3D(); mats.push(mm);
  spots.forEach(([p, r], i) => { ob.position.copy(p); ob.scale.setScalar(r * 1.12); ob.rotation.set(rr(-.9, .9), rr(0, 6), rr(-.9, .9)); ob.updateMatrix(); im.setMatrixAt(i, ob.matrix); im.setColorAt(i, new T.Color().setHSL(rr(.055, .115), 1, rr(.46, .54))); }); im.castShadow = im.receiveShadow = true; boat.add(im);

  // lights
  const lamp = (c, i) => { const l = new T.DirectionalLight(c, i); l.castShadow = true; l.shadow.mapSize.set(2048, 2048); Object.assign(l.shadow.camera, { left: -75, right: 75, top: 85, bottom: -85, near: 10, far: 700 }); l.shadow.bias = -.0012; l.shadow.normalBias = .12; scene.add(l, l.target); return l; };
  const key = lamp(new T.Color(1, .8, .58), 2.5), dome = lamp(new T.Color(.86, .9, 1), 1.5), rim = new T.DirectionalLight(new T.Color(1, .55, .25), 1.6); scene.add(rim); scene.add(new T.HemisphereLight(new T.Color(1, .9, .82), new T.Color(.2, .34, .42), .85));
  const rt = () => new T.WebGLRenderTarget(W, H, { type: T.HalfFloatType }), mir = rt(), one = rt(), sum = new T.WebGLRenderTarget(W, H, { type: T.FloatType, depthBuffer: false });
  const cam = new T.PerspectiveCamera(); cam.position.set(0, EYE, DIST); cam.updateMatrixWorld(); const near = 60, k = near / DIST;
  const quad = new T.Mesh(new T.PlaneGeometry(2, 2)); quad.frustumCulled = false; const q2 = new T.Scene(); q2.add(quad); const flat = new T.Camera(), back = BACK(mir.texture);
  const pass = (mat, to) => { quad.material = mat; gl.setRenderTarget(to); gl.render(q2, flat); };
  const plus = new T.ShaderMaterial({ depthTest: false, depthWrite: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneFactor, uniforms: { a: { value: one.texture } }, vertexShader: "varying vec2 q; void main(){ q=uv; gl_Position=vec4(position.xy,0.,1.); }", fragmentShader: "varying vec2 q; uniform sampler2D a; void main(){ gl_FragColor=vec4(texture2D(a,q).rgb,1.); }" });
  const up = new T.Plane(v3(0, 1, 0), .15), dn = new T.Plane(v3(0, -1, 0), .15), clip = (p) => mats.forEach((m) => { m.clippingPlanes = [p]; });
  gl.setRenderTarget(sum); gl.setClearColor(0, 0); gl.clear();
  const halton = (i, b) => { let f = 1, r = 0; while (i) { f /= b; r += f * (i % b); i = floor(i / b); } return r; };
  for (let i = 0; i < N; i++) {
    const jx = (halton(i + 1, 2) - .5) * 100 / W, jy = (halton(i + 1, 3) - .5) * 100 / W, a = halton(i + 1, 5) * 2 * PI, z = sqrt(halton(i + 1, 7));
    cam.projectionMatrix.makePerspective((-50 + jx) * k, (50 + jx) * k, (WATER - EYE - jy) * k, (WATER - EYE - 200 - jy) * k, near, 900); cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
    const kp = v3(-150 + rr(-22, 22), 170 + rr(-22, 22), 230), dp = v3(cos(a) * z * 260, 60 + 240 * sqrt(1 - z * z), sin(a) * z * 220 + 90);
    for (const m of [-1, 1]) { // the mirrored boat first, then the boat itself
      boat.scale.y = m; key.position.copy(kp).multiply(v3(1, m, 1)); dome.position.copy(dp).multiply(v3(1, m, 1)); rim.position.set(-170, 60 * m, -200); for (const l of [key, dome]) { l.target.position.set(0, 50 * m, 0); l.position.y += 50 * m; } scene.updateMatrixWorld(true); clip(m > 0 ? up : dn);
      if (m < 0) { gl.setRenderTarget(mir); gl.setClearColor(0, 0); gl.clear(); } else { back.uniforms.jit.value.set(jx, jy); back.uniforms.sd.value = i * .37; gl.setRenderTarget(one); gl.clear(); pass(back, one); gl.setRenderTarget(one); gl.clearDepth(); }
      gl.render(scene, cam); }
    pass(plus, sum);
  }
  const fin = new T.ShaderMaterial({ depthTest: false, uniforms: { a: { value: sum.texture }, n: { value: N } }, vertexShader: "varying vec2 q; void main(){ q=uv; gl_Position=vec4(position.xy,0.,1.); }",
    fragmentShader: `varying vec2 q; uniform sampler2D a; uniform float n; float h(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }
    void main(){ vec3 c=texture2D(a,q).rgb/n; c=mix(c,1.-exp(-(c-.62)/.5)*.5+.12-.0,step(.62,c)); c=min(c,1.); c=pow(c,vec3(1./2.2)); c+=(h(gl_FragCoord.xy)-.5)*.014; gl_FragColor=vec4(c,1.); }` });
  pass(fin, null); return gl.domElement.toDataURL("image/png");
}
