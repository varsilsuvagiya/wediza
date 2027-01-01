/* Small flower studio shared by ec-meadow.mjs and ec-neel-kamal.mjs (runs in Chrome).
   Every petal, leaf and stem is a real curved surface. The picture is the average of many passes: each pass moves the
   camera a little inside its lens (true depth blur and smooth edges) and lights the scene from a few directions with a
   shadow map (soft sun + sky light, flowers shade each other, petals glow when lit from behind).
   World units: 1 = 1% of the card width, y up, z to the viewer. */
const D = Math.PI / 180;
let seed_ = 5; const srnd = (n) => (seed_ = n), rnd = () => ((seed_ = (seed_ * 16807) % 2147483647) / 2147483647);
const rr = (a, b) => a + (b - a) * rnd(), pick = (a) => a[Math.floor(rnd() * a.length)], mix = (a, b, t) => a + (b - a) * t;
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), sm = (a, b, x) => { x = cl((x - a) / (b - a)); return x * x * (3 - 2 * x); };
const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const norm = (a) => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const lin = (h) => [1, 3, 5].map((i) => Math.pow(parseInt(h.slice(i, i + 2), 16) / 255, 2.2));
const mixc = (a, b, t) => a.map((v, i) => mix(v, b[i], t)), vary = (c, k = .12) => { const m = 1 + rr(-k, k); return c.map((v) => cl(v * m * (1 + rr(-k, k) * .4))); };

/* ---------- mesh ---------- */
const NF = 18; let V = new Float32Array(NF * 400000), I = new Uint32Array(1200000), nv_ = 0, ni_ = 0;
const room = (v, i) => { if ((nv_ + v) * NF > V.length) { const n = new Float32Array(V.length * 1.6 | 0); n.set(V); V = n; } if (ni_ + i > I.length) { const n = new Uint32Array(I.length * 1.6 | 0); n.set(I); I = n; } };
// m: c0/c1 colour at base and tip, streak, trans (light through), ao at base, gloss
function grid(P, nu, nv, m) {
  const g = [], W = nv + 1; for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) g.push(P(i / nu, j / nv * 2 - 1));
  room(g.length, nu * nv * 6); const base = nv_, sd = rnd(), c0 = m.c0, c1 = m.c1 || m.c0;
  for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) {
    const at = (a, b) => g[cl(a, 0, nu) * W + (m.wrap ? (b + nv) % nv : cl(b, 0, nv))], p = at(i, j), n = norm(cross(add(at(i + 1, j), at(i - 1, j), -1), add(at(i, j + 1), at(i, j - 1), -1)));
    const s = i / nu, t = j / nv * 2 - 1; V.set([...p, ...n, s, t, ...c0, ...c1, m.streak ?? .25, m.trans ?? .5, sd, mix(m.ao ?? .55, 1, sm(0, m.aoTo ?? .5, s)) + (m.gloss ? 2 * Math.round(m.gloss * 20) : 0)], nv_ * NF); nv_++;
    if (i < nu && j < nv) { const k = base + i * W + j; I.set([k, k + 1, k + W, k + 1, k + W + 1, k + W], ni_); ni_ += 6; }
  }
}
const PROF = {
  broad: (s) => Math.pow(Math.sin(cl(s * .62 + .03) * Math.PI), .8), // poppy
  oval: (s) => Math.pow(Math.sin(Math.pow(cl(s * .97 + .015), .8) * Math.PI), .75),
  strap: (s) => Math.pow(cl(s / .3 + .1), .5) * Math.pow(1 - Math.pow(s, 5) * .98, .5),
  wedge: (s) => .12 + .88 * Math.pow(s, 1.25) * Math.sqrt(1 - Math.pow(s, 9) * .9),
  lance: (s) => Math.pow(cl(s / .16 + .05), .6) * Math.pow(1 - s * .995, .72),
  lotus: (s) => Math.pow(cl(s * 1.9 + .2), .7) * Math.pow(1 - Math.pow(s, 2.3) * .995, .62),
};
/* One petal or leaf. O start, X outward, Z the flower's axis. e0/e1: rise in degrees at the base and the tip. */
function petal(O, X, Z, o) {
  const Y = cross(Z, X), N = 40, mid = [], pf = PROF[o.prof || "oval"], len = o.len, tw = (o.twist || 0) * D, sb = (o.side || 0) * D; let p = [0, 0, 0];
  for (let i = 0; i <= N; i++) { const s = i / N, e = mix(o.e0, o.e1, Math.pow(s, o.ep || 1)) * D, b = sb * s; const T = [Math.cos(e) * Math.cos(b), Math.cos(e) * Math.sin(b), Math.sin(e)]; mid.push([p, T]); p = add(p, T, len / N); }
  const ph = rr(0, 6.3), ph2 = rr(0, 6.3);
  grid((s, t) => {
    let q = s; if (o.round) q *= 1 - o.round * Math.pow(Math.abs(t), 2.6); if (o.teeth) q *= 1 - o.notch * Math.pow(Math.abs(Math.sin((t * .5 + .5) * Math.PI * o.teeth)), .7) * -1 - o.notch;
    const f = cl(q) * N, i = Math.min(N - 1, f | 0), a = mid[i], b = mid[i + 1], c = add(a[0], add(b[0], a[0], -1), f - i), T = a[1];
    let S = norm(cross([0, 0, 1], T)); if (Math.abs(T[2]) > .999) S = [0, 1, 0]; let Nn = cross(T, S); const r = tw * s; S = add(S.map((v) => v * Math.cos(r)), Nn, Math.sin(r)); Nn = cross(T, S);
    const w = o.w * pf(s), cup = (o.cup ?? 40) * D * (o.cupEnd === undefined ? 1 : mix(1, o.cupEnd, s)) || 1e-3, y = w * Math.sin(cup * t) / cup;
    let z = w * (1 - Math.cos(cup * t)) / cup; z += (o.ruf || 0) * len * s * s * (Math.sin(t * (o.rf || 5) + ph) * (.35 + .65 * Math.abs(t)) + .35 * Math.sin(t * (o.rf || 5) * 2.3 + ph2));
    z += (o.pleat || 0) * w * Math.cos(t * Math.PI * (o.np || 4)) * sm(0, .3, s) - (o.fold || 0) * w * Math.exp(-t * t * 40) * (1 - s);
    const l = add(add(c, S, y), Nn, z); return add(add(add(O, X, (o.r0 || 0) + l[0]), Y, l[1]), Z, l[2] + (o.z0 || 0));
  }, o.nu || 14, o.nv || 8, o);
}
const basis = (A) => { A = norm(A); const U = norm(cross(Math.abs(A[1]) > .9 ? [1, 0, 0] : [0, 1, 0], A)); return [U, cross(A, U), A]; };
function whorl(O, A, n, o, jit = 1) { const [U, W, Z] = basis(A), off = o.off ?? rr(0, 360); for (let k = 0; k < n; k++) { const a = (off + 360 * k / n + rr(-1, 1) * jit * (o.jit ?? 70 / n)) * D, R = add(U.map((v) => v * Math.cos(a)), W, Math.sin(a)); petal(O, R, Z, { ...o, len: o.len * (1 + rr(-.1, .1) * jit), e0: o.e0 + rr(-5, 5) * jit, e1: o.e1 + rr(-12, 12) * jit, side: (o.side || 0) + rr(-12, 12) * jit, c0: vary(o.c0, .05), c1: vary(o.c1 || o.c0, .07) }); } }
function tube(pts, r0, r1, m, nv = 6) { const n = pts.length - 1; let U = basis(add(pts[1], pts[0], -1))[0]; const fr = pts.map((p, i) => { const T = norm(add(pts[Math.min(n, i + 1)], pts[Math.max(0, i - 1)], -1)); U = norm(add(U, T, -dot(U, T))); return [p, U, cross(T, U)]; }); grid((s, t) => { const [p, a, b] = fr[Math.round(s * n)], r = mix(r0, r1, s), h = (t + 1) * Math.PI; return add(add(p, a, Math.cos(h) * r), b, Math.sin(h) * r); }, n, nv, { streak: .15, trans: .1, ao: 1, wrap: 1, ...m }); }
const ball = (O, r, m, A = [0, 1, 0], k = 1, nu = 5, nv = 7) => { const [U, W, Z] = basis(A); grid((s, t) => { const a = s * Math.PI, h = (t + 1) * Math.PI, q = Math.sin(a) * r; return add(add(add(O, U, Math.cos(h) * q), W, Math.sin(h) * q), Z, -Math.cos(a) * r * k); }, nu, nv, { streak: .1, trans: .1, ao: .7, wrap: 1, ...m }); };
const bez = (a, b, c, d, n = 14) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n, u = 1 - t; return [0, 1, 2].map((k) => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]); });
const tan = (p, i) => norm(add(p[Math.min(p.length - 1, i + 1)], p[Math.max(0, i - 1)], -1));

/* ---------- light ---------- */
const VS = `#version 300 es
layout(location=0) in vec3 p; layout(location=1) in vec3 n; layout(location=2) in vec2 st; layout(location=3) in vec3 c0; layout(location=4) in vec3 c1; layout(location=5) in vec4 m;
uniform mat4 M; uniform float flip; out vec3 P,N,A,B; out vec2 T; out vec4 K; void main(){ P=p; N=n; A=c0; B=c1; T=st; K=m; vec3 q=p; if(flip>.5) q.y=-q.y; gl_Position=M*vec4(q,1.); }`;
const FS = `#version 300 es
precision highp float; precision highp sampler2DShadow; in vec3 P,N,A,B; in vec2 T; in vec4 K; out vec4 o;
uniform mat4 L0,L1,L2; uniform sampler2DShadow S0,S1,S2; uniform vec3 d0,d1,d2,e0,e1,e2,eye,mist; uniform vec2 mz; uniform float ortho,wat,flip;
float h(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); } float vn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y); }
float sh(mat4 L,sampler2DShadow S,vec3 q){ vec3 c=(L*vec4(q,1.)).xyz*.5+.5; if(any(lessThan(c,vec3(0)))||any(greaterThan(c,vec3(1)))) return 1.; float a=0.; vec2 t=1./vec2(textureSize(S,0)); for(int i=-1;i<2;i+=2) for(int j=-1;j<2;j+=2) a+=texture(S,c+vec3(vec2(i,j)*t*.8,-.0012)); return a*.25; }
void main(){ if(wat>.5&&P.y<0.) discard; vec3 E=eye; if(flip>.5) E.y=-E.y; vec3 v=ortho>.5?vec3(0,0,1):normalize(E-P), n=normalize(N); if(dot(n,v)<0.) n=-n;
 float gl=floor(K.w*.5)/20., ao=K.w-2.*floor(K.w*.5), sd=K.z*91.; 
 float a=vn(vec2(T.y*13.+sd,T.x*1.6+sd)), b=vn(vec2(T.y*34.+sd*2.,T.x*2.5)), c=vn(P.xy*1.7+sd); 
 vec3 col=mix(A,B,smoothstep(0.,1.,T.x+(a-.5)*.5*min(1.,K.x*3.))); col*=1.-K.x*(.55*a+.55*b-.35); col*=.92+.16*c; col=max(col,0.);
 vec3 tr=pow(col,vec3(1.25))*K.y*1.5; vec3 q=P+n*.16, r=vec3(0);
 float s0=sh(L0,S0,q), s1=sh(L1,S1,q), s2=sh(L2,S2,q);
 r+=e0*s0*(col*max(dot(n,d0),0.)+tr*max(-dot(n,d0),0.)); r+=e1*s1*(col*max(dot(n,d1),0.)+tr*max(-dot(n,d1),0.)); r+=e2*s2*(col*max(dot(n,d2),0.)+tr*max(-dot(n,d2),0.));
 r*=ao; r+=e0*s0*gl*pow(max(dot(n,normalize(d0+v)),0.),38.)*.5+gl*(e1*s1*pow(max(dot(n,normalize(d1+v)),0.),14.)+e2*s2*pow(max(dot(n,normalize(d2+v)),0.),14.))*.12;
 float f=clamp((mz.x-P.z)/mz.y,0.,1.); r=mix(r,mist,f); o=vec4(r,1.); }`;
const QV = `#version 300 es
const vec2 v[3]=vec2[3](vec2(-1),vec2(3,-1),vec2(-1,3)); out vec2 u; void main(){ gl_Position=vec4(v[gl_VertexID],0,1); u=v[gl_VertexID]*.5+.5; }`;
function prog(gl, vs, fs) { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(h)); gl.attachShader(p, h); } gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(p)); return p; }
const look = (d, c, R, Z) => { const [U, W, A] = basis(d); return new Float32Array([U[0] / R, W[0] / R, -A[0] / Z, 0, U[1] / R, W[1] / R, -A[1] / Z, 0, U[2] / R, W[2] / R, -A[2] / Z, 0, -dot(U, c) / R, -dot(W, c) / R, dot(A, c) / Z, 1]); };
/* o: W,H, passes, cam(lensX,lensY,jx,jy)->mat4, eye|null, sun{dir,col,soft}, sky(dir)->colour, centre, radius, mist, mistZ, water, final (GLSL with col(uv), ref(uv)) */
async function render(o) {
  const { W, H } = o, cv = Object.assign(document.createElement("canvas"), { width: W, height: H, id: "c" }); document.body.append(cv);
  const gl = cv.getContext("webgl2", { preserveDrawingBuffer: true, antialias: false }); gl.getExtension("EXT_color_buffer_float"); gl.getExtension("EXT_float_blend"); gl.getExtension("OES_texture_float_linear");
  const dbg = gl.getExtension("WEBGL_debug_renderer_info"); console.log(dbg && gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL), nv_ + " points", ni_ / 3 + " faces");
  const vao = gl.createVertexArray(); gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, V.subarray(0, nv_ * NF), gl.STATIC_DRAW);
  let off = 0;[3, 3, 2, 3, 3, 4].forEach((n, i) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, NF * 4, off * 4); off += n; });
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, I.subarray(0, ni_), gl.STATIC_DRAW);
  const tex = (i, f, t, w, h, filt) => { const x = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, x); gl.texImage2D(gl.TEXTURE_2D, 0, i, w, h, 0, f, t, null); for (const k of ["MIN", "MAG"]) gl.texParameteri(gl.TEXTURE_2D, gl["TEXTURE_" + k + "_FILTER"], filt); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); return x; };
  const fbo = (c, d) => { const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); if (c) gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, c, 0); if (d) gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, d, 0); return f; };
  const SM = o.shadow || 2048, sh = [0, 1, 2].map(() => { const t = tex(gl.DEPTH_COMPONENT32F, gl.DEPTH_COMPONENT, gl.FLOAT, SM, SM, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE); return [t, fbo(null, t)]; });
  const one = tex(gl.RGBA16F, gl.RGBA, gl.FLOAT, W, H, gl.NEAREST), dz = tex(gl.DEPTH_COMPONENT24, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT, W, H, gl.NEAREST), fOne = fbo(one, dz);
  const acc = (o.water ? [0, 1] : [0]).map(() => { const t = tex(gl.RGBA32F, gl.RGBA, gl.FLOAT, W, H, gl.LINEAR), f = fbo(t); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); return [t, f]; });
  const ps = prog(gl, VS, `#version 300 es
precision highp float; uniform float wat; in vec3 P; void main(){ if(wat>.5&&P.y<-.3) discard; }`), pm = prog(gl, VS, FS), pa = prog(gl, QV, `#version 300 es
precision highp float; uniform sampler2D t; uniform float k; out vec4 o; void main(){ o=min(texelFetch(t,ivec2(gl_FragCoord.xy),0),vec4(6.))*k; }`), u = (p, n) => gl.getUniformLocation(p, n);
  const ht = (i, b) => { let f = 1, r = 0; while (i > 0) { f /= b; r += f * (i % b); i = i / b | 0; } return r; }, R = o.radius, N = o.passes;
  for (let i = 0; i < N; i++) {
    const a = ht(i + 1, 2), b = ht(i + 1, 3), rad = Math.sqrt((i + .5) / N), th = i * 2.399963, lx = rad * Math.cos(th), ly = rad * Math.sin(th);
    const dirs = [norm(o.sun.dir.map((v, k) => v + (ht(i + 1, [5, 7, 11][k]) - .5) * o.sun.soft))], cols = [o.sun.col];
    for (const q of [0, 1]) { const z = Math.sqrt(ht(2 * i + q + 1, 2)) * 1.0, t = 6.2832 * ht(2 * i + q + 1, 3), c = Math.sqrt(1 - z * z), d = o.skyUp ? norm([c * Math.cos(t), z + .06, c * Math.sin(t)]) : norm([c * Math.cos(t), c * Math.sin(t), z + .06]); dirs.push(d); cols.push(o.sky(d)); }
    const LM = dirs.map((d) => look(d, o.centre, R, o.radiusZ || R * 1.6));
    gl.enable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.bindVertexArray(vao); gl.useProgram(ps); gl.uniform1f(u(ps, "wat"), o.water ? 1 : 0); gl.viewport(0, 0, SM, SM);
    LM.forEach((m, k) => { gl.bindFramebuffer(gl.FRAMEBUFFER, sh[k][1]); gl.clear(gl.DEPTH_BUFFER_BIT); gl.uniformMatrix4fv(u(ps, "M"), false, m); gl.drawElements(gl.TRIANGLES, ni_, gl.UNSIGNED_INT, 0); });
    gl.useProgram(pm); LM.forEach((m, k) => { gl.activeTexture(gl.TEXTURE0 + k); gl.bindTexture(gl.TEXTURE_2D, sh[k][0]); gl.uniform1i(u(pm, "S" + k), k); gl.uniformMatrix4fv(u(pm, "L" + k), false, m); gl.uniform3fv(u(pm, "d" + k), dirs[k]); gl.uniform3fv(u(pm, "e" + k), cols[k]); });
    gl.uniform3fv(u(pm, "eye"), o.eye || [0, 0, 1]); gl.uniform1f(u(pm, "ortho"), o.eye ? 0 : 1); gl.uniform1f(u(pm, "wat"), o.water ? 1 : 0); gl.uniform3fv(u(pm, "mist"), o.mist); gl.uniform2fv(u(pm, "mz"), o.mistZ); gl.uniformMatrix4fv(u(pm, "M"), false, o.cam(lx, ly, (a - .5) * 2 / W, (b - .5) * 2 / H)); gl.viewport(0, 0, W, H);
    acc.forEach(([, f], k) => { gl.useProgram(pm); gl.bindVertexArray(vao); gl.enable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.activeTexture(gl.TEXTURE4); gl.bindTexture(gl.TEXTURE_2D, null); gl.bindFramebuffer(gl.FRAMEBUFFER, fOne); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.uniform1f(u(pm, "flip"), k); gl.drawElements(gl.TRIANGLES, ni_, gl.UNSIGNED_INT, 0);
      gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.disable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.useProgram(pa); gl.activeTexture(gl.TEXTURE4); gl.bindTexture(gl.TEXTURE_2D, one); gl.uniform1i(u(pa, "t"), 4); gl.uniform1f(u(pa, "k"), 1 / N); gl.drawArrays(gl.TRIANGLES, 0, 3); });
    if (i % 8 === 7) { gl.finish(); await new Promise((r) => setTimeout(r)); }
  }
  const pf = prog(gl, QV, `#version 300 es
precision highp float; uniform sampler2D acc0,acc1; in vec2 u; out vec4 o; const vec2 R=vec2(${W}.,${H}.);
float h(vec2 p){ p=fract(p*vec2(.1031,.1030)); p+=dot(p,p.yx+33.33); return fract((p.x+p.y)*p.x*7.13); } float vn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y); } float fbm(vec2 p){ float a=.5,s=0.; for(int i=0;i<5;i++){ s+=a*vn(p); p=p*2.03+7.1; a*=.5; } return s; }
vec3 hex(int c){ return pow(vec3(c>>16&255,c>>8&255,c&255)/255.,vec3(2.2)); } vec3 tone(vec3 x){ return x*(1.+x*.06)/(1.+x*.42)*1.34; }
${o.final}
void main(){ vec3 c=shade(vec2(u.x*100.,(1.-u.y)*200.)); c=pow(max(c,0.),vec3(1./2.2)); c+=(h(gl_FragCoord.xy)-.5)*.011; o=vec4(c,1.); }`);
  gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.disable(gl.BLEND); gl.useProgram(pf); acc.forEach(([t], k) => { gl.activeTexture(gl.TEXTURE0 + k); gl.bindTexture(gl.TEXTURE_2D, t); gl.uniform1i(u(pf, "acc" + k), k); }); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.finish(); console.log("gl error", gl.getError()); window.done = true;
}
