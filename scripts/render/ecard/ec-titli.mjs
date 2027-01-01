// Draws the art of the eCard "Titli": a glasswing butterfly (Greta oto) resting on lavender.
//   node scripts/render/ecard/ec-titli.mjs [pixels per cqw = 12.9]
// Step 1 (here): lavender and the butterfly's body as real 3D geometry, rasterised in WebGL2 with a shadow map.
// Step 2 (ec-titli.py): the glass wings, paper, shadows, webp.  Units: cqw, y down; the card is 100 x 200.
import { spawnSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright-core";

const K = Number(process.argv[2] ?? 12.9);
const dir = join(tmpdir(), "ec-titli"); mkdirSync(dir, { recursive: true });
const FLY = { x: 49, y: 100, tilt: -7 };           // butterfly: thorax position and tilt, also used in card.css

function draw({ K, FLY }) {
  let seed = 11; const R = () => ((seed = (seed * 16807) % 2147483647) / 2147483647), rr = (a, b) => a + (b - a) * R();
  const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], mul = (a, k) => a.map((v) => v * k), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], norm = (a) => mul(a, 1 / (Math.hypot(...a) || 1)), mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
  let V = [];
  const vert = (p, n, c, m) => V.push(...p, ...n, ...c, m);
  const spline = (P, t) => { const n = P.length - 1, i = Math.min(n - 1, Math.floor(t * n)), u = t * n - i, g = (k) => P[Math.max(0, Math.min(n, k))], [a, b, c, d] = [g(i - 1), g(i), g(i + 1), g(i + 2)];
    return b.map((_, k) => .5 * (2 * b[k] + (c[k] - a[k]) * u + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * u * u + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * u * u * u)); };
  /** Tube round a path. rad(t, a) radius, col(t, a) colour; m = softness (0 shiny, 1 downy). */
  const tube = (path, seg, sides, rad, col, m) => {
    const rows = []; let up = [0.13, 0.2, 1];
    for (let i = 0; i <= seg; i++) { const t = i / seg, p = path(t), d = norm(add(path(Math.min(1, t + .01)), path(Math.max(0, t - .01)), -1)); const s = norm(cross(d, up)), q = cross(s, d); up = q;
      rows.push(Array.from({ length: sides + 1 }, (_, j) => { const a = j / sides * 2 * Math.PI, r = rad(t, a); return { p: add(add(p, s, Math.cos(a) * r), q, Math.sin(a) * r), c: col(t, a) }; })); }
    grid(rows, m, true); };
  const grid = (rows, m, wrap) => {
    const h = rows.length, w = rows[0].length, N = rows.map((r, i) => r.map((_, j) => { const a = rows[Math.max(0, i - 1)][j].p, b = rows[Math.min(h - 1, i + 1)][j].p, c = rows[i][j ? j - 1 : wrap ? w - 2 : 0].p, d = rows[i][j < w - 1 ? j + 1 : wrap ? 1 : w - 1].p; return norm(cross(add(d, c, -1), add(b, a, -1))); }));
    for (let i = 0; i < h - 1; i++) for (let j = 0; j < w - 1; j++) for (const [a, b] of [[0, 0], [1, 0], [0, 1], [0, 1], [1, 0], [1, 1]]) vert(rows[i + a][j + b].p, N[i + a][j + b], rows[i + a][j + b].c, m); };
  const hair = (p, d, len, w, c0, c1, m = 1) => { const s = norm(cross(d, [0, 0, 1])), bend = [rr(-.2, .2), rr(-.2, .2), 0], q = add(add(p, d, len), bend, len), n = norm(add([0, 0, .8], d, .5)); for (const [x, c] of [[add(p, s, w), c0], [add(p, s, -w), c0], [q, c1]]) vert(x, n, c, m); };

  // --- lavender -------------------------------------------------------------------------------------------------
  const calyx = (p, d, len, tone, open) => {
    const side = norm(cross(d, [.3, .1, 1])), base = mix([.20, .165, .36], [.30, .225, .47], tone), tip = mix([.35, .27, .60], [.48, .38, .70], tone), green = [.27, .33, .25], bend = rr(-.25, .25), ph = R() * 6;
    const path = (t) => add(add(p, d, t * len), side, bend * len * t * t);
    tube(path, 9, 22, (t, a) => len * .215 * Math.pow(Math.sin(Math.PI * Math.min(.97, t * .80 + .13)), .75) * (1 + .09 * Math.cos(a * 9 + ph)) * (t > .99 ? .55 : 1), (t, a) => { const c = mix(mix(green, base, Math.min(1, t * 2.6)), tip, Math.max(0, t * 1.5 - .5)); return mul(c, .86 + .2 * Math.cos(a * 9 + ph)); }, .8);
    for (let i = 0; i < 46; i++) { const t = rr(.05, .98), a = R() * 6.28, s2 = norm(cross(d, side)), o = add(mul(side, Math.cos(a)), s2, Math.sin(a)); hair(add(path(t), o, len * .17), norm(add(mul(o, .8), d, .9)), len * rr(.07, .15), .018, mul(tip, .8), [.66, .62, .80]); }
    if (!open) return;
    // corolla: two upper lobes, three lower, out of the mouth of the calyx
    const c = path(1), f = norm(add(d, [0, 0, .75])), u = norm(add([0, -1, 0], f, f[1])), r = cross(f, u), size = len * rr(.40, .5), hue = mix([.47, .40, .80], [.60, .50, .86], R());
    tube((t) => add(path(.9), f, t * len * .28), 4, 12, (t) => len * (.09 + .05 * t), () => mul(hue, .8), .6);
    const ctr = add(c, f, len * .2);
    for (const [ang, sz] of [[-.42, 1.1], [.42, 1.1], [1.75, .8], [3.14, .9], [-1.75, .8]]) { const o = add(mul(u, Math.cos(ang)), r, Math.sin(ang)), w = cross(f, o), rows = [], curl = rr(.15, .5);
      for (let i = 0; i <= 8; i++) { const t = i / 8, row = []; for (let j = 0; j <= 8; j++) { const v = j / 4 - 1, wd = size * sz * .46 * Math.sqrt(Math.max(0, 1 - Math.pow(t * 1.28 - .38, 2))) * (.45 + .55 * Math.min(1, t * 2)); const q = add(add(add(ctr, o, t * size * sz), w, v * wd), f, size * (.34 * t - curl * t * t - .16 * v * v * t + .03 * Math.sin(v * 7 + t * 5)));
        row.push({ p: q, c: mul(mix(mul(hue, .62), mix(hue, [.80, .74, .95], .35), Math.min(1, t * 1.7)), 1 - .13 * Math.exp(-Math.pow(v * 4, 2))) }); } rows.push(row); } grid(rows, .7, false); } };
  const sprig = (P, head, whorls, size, z = 0) => {
    const path = (t) => spline(P.map((p) => [p[0], p[1], z + (p[2] ?? 0)]), t); let L = 0; for (let i = 0; i < 60; i++) L += Math.hypot(...add(path((i + 1) / 60), path(i / 60), -1));
    tube(path, 90, 12, (t, a) => .36 * size * (1.1 - .35 * t) * (1 + .16 * Math.pow(Math.abs(Math.cos(a * 2)), 3)), (t, a) => mul(mix([.25, .34, .20], [.40, .44, .36], t), .9 + .14 * Math.cos(a * 4)), .6);
    for (let i = 0; i < 260; i++) { const t = R(), a = R() * 6.28; hair(add(path(t), [Math.cos(a), 0, Math.sin(a)], .28 * size), norm([Math.cos(a), -.4, Math.sin(a)]), .3, .014, [.4, .46, .36], [.62, .66, .58]); }
    for (let k = 0; k < whorls; k++) { const u = k / (whorls - 1), back = k === 0 ? head * 1.24 : head * (1 - Math.pow((k - 1) / (whorls - 2), .92)) * .97, t = 1 - back / L, p = path(t), ax = norm(add(path(Math.min(1, t + .01)), path(t - .01), -1)), s = norm(cross(ax, [0, 0, 1])), q = cross(s, ax);
      const n = Math.round((k === 0 ? 8 : 15 - 7 * u)), len = size * (2.75 - 1.0 * u) * (k === 0 ? .9 : 1), off = R() * 6;
      for (let i = 0; i < n; i++) { const a = off + i / n * 6.283 + rr(-.15, .15), o = add(mul(s, Math.cos(a)), q, Math.sin(a)), rise = .85 + .8 * u + rr(-.12, .12); calyx(add(add(p, o, .32 * size), ax, rr(-.35, .35)), norm(add(mul(ax, rise), o)), len * rr(.88, 1.1), R(), R() < .30 * (1 - .55 * u)); }
      if (u < .9) for (const e of [-1, 1]) { const o = norm(add(mul(s, e), q, rr(-.2, .5))), rows = []; for (let i = 0; i <= 6; i++) { const y = i / 6, c = add(add(p, o, size * (.3 + y * 1.5)), ax, size * (-.25 + .5 * y * y)), wv = size * .42 * Math.sin(Math.PI * Math.min(1, y * .8 + .2)); rows.push([-1, 0, 1].map((v) => ({ p: add(c, ax, v * wv), c: mix([.34, .36, .24], [.42, .33, .40], y) }))); } grid(rows, .7, false); } }
    for (let i = 0; i < 5; i++) calyx(add(path(1), [rr(-.3, .3), rr(-.1, .5), rr(-.2, .3)], size), norm([rr(-.45, .45), -1, rr(0, .5)]), size * rr(1.2, 1.6), R(), false); };
  const leaf = (a, b, c, w) => { const path = (t) => spline([a, b, c], t), rows = []; for (let i = 0; i <= 30; i++) { const t = i / 30, p = path(t), d = norm(add(path(Math.min(1, t + .02)), path(Math.max(0, t - .02)), -1)), s = norm(cross(d, [.25, .1, 1])), wd = w * Math.pow(Math.sin(Math.PI * Math.min(.985, t * .86 + .12)), .8);
      rows.push(Array.from({ length: 9 }, (_, j) => { const v = j / 4 - 1; return { p: add(add(p, s, v * wd), [0, 0, 1], wd * (.5 * v * v) + Math.sin(t * 3) * 1.2), c: mul(mix([.25, .33, .22], [.47, .53, .43], .45 + .35 * Math.sin(t * 2 + v)), 1 - .25 * Math.exp(-v * v * 40)) }; })); } grid(rows, .75, false); };

  // --- butterfly body (local: head up, then tilted) --------------------------------------------------------------
  const fly = () => {
    const th = FLY.tilt * Math.PI / 180, W = (x, y, z) => [FLY.x + x * Math.cos(th) - y * Math.sin(th), FLY.y + x * Math.sin(th) + y * Math.cos(th), 9 + z];
    const brown = [.085, .05, .035], tan = [.34, .20, .11];
    const ab = (t) => W(.25 * Math.sin(t * 2.4), 2.2 + t * 17, .2 - .9 * t), seg = (t) => Math.pow(Math.abs(Math.sin(t * Math.PI * 8)), .35);
    tube(ab, 90, 28, (t) => (1.0 - .18 * t) * Math.pow(Math.sin(Math.PI * Math.min(.985, t * .74 + .24)), .55) * (.93 + .07 * seg(t)), (t, a) => mix(mul(brown, .7 + .5 * seg(t)), tan, .55 * Math.pow(Math.max(0, Math.sin(a * 1)), 2) * 0 + .45 * Math.pow(Math.abs(Math.cos(a)), 6)), .45);
    tube((t) => W(0, -5.4 + t * 8.6, .5 + .5 * Math.sin(t * 3)), 40, 28, (t) => 1.75 * Math.pow(Math.sin(Math.PI * (t * .9 + .05)), .6), (t, a) => mix(brown, tan, .35 * Math.pow(Math.abs(Math.sin(a * 2)), 4)), .7);
    tube((t) => W(0, -7.6 + t * 2.7, .55), 20, 24, (t) => 1.02 * Math.sqrt(Math.max(.02, 1 - Math.pow(t * 2 - 1, 2))), () => brown, .7);
    for (const e of [-1, 1]) { tube((t) => W(e * .86, -7.15 + t * 1.45, .8), 14, 18, (t) => .58 * Math.sqrt(Math.max(.02, 1 - Math.pow(t * 2 - 1, 2))), () => [.05, .025, .02], 0);
      const an = (t) => W(e * (.45 + 8.6 * t + 1.9 * Math.sin(t * 2.6)), -7.3 - 15.5 * t + 1.6 * t * t, 1 + 1.5 * t); tube(an, 70, 8, (t) => .125 + .17 * Math.pow(Math.max(0, (t - .78) / .22), 1.5) * (t > .985 ? .5 : 1), (t) => t > .9 ? [.55, .30, .10] : mul(brown, .8 + .5 * seg(t * 4)), .4);
      tube((t) => W(e * .28, -7.3 - 1.5 * t, .9 + .5 * t), 8, 8, (t) => .2 * (1 - .6 * t), () => tan, 1); // palps
      for (const [x1, y1, x2, y2] of [[2.9, -6.2, 2.5, -9.6], [3.9, 2.2, 3.1, 6.4]]) tube((t) => spline([W(e * .9, -2.5, 0), W(e * x1, y1, -.1), W(e * x2, y2, -1.6)], t), 20, 8, (t) => .15 * (1.1 - .5 * t), () => [.16, .09, .05], .4); }
    for (let i = 0; i < 2600; i++) { const t = R(), a = rr(0, Math.PI), r = 1.72 * Math.pow(Math.sin(Math.PI * (t * .9 + .05)), .6), y = -5.4 + t * 8.6, o = [Math.cos(a), 0, Math.sin(a)], pale = Math.abs(Math.abs(Math.cos(a)) - .55) < .1; const p = W(o[0] * r, y, .9 + o[2] * r * .95), d = norm([Math.cos(a) * .9, .75, Math.sin(a) * .45]); hair(p, d, rr(.5, 1.25), .03, brown, pale ? [.72, .60, .48] : mix([.20, .12, .075], [.42, .26, .15], R())); }
    for (let i = 0; i < 700; i++) { const a = rr(0, 6.28), r = R(); hair(W(Math.cos(a) * r * .9, -6.3 + Math.sin(a) * r * 1.1, 1.2), norm([Math.cos(a) * .6, -.5, .4]), rr(.25, .6), .025, brown, mix([.22, .13, .08], [.75, .66, .55], R() < .2 ? 1 : 0)); }
    for (let i = 0; i < 900; i++) { const t = R(), a = rr(0, Math.PI), p = ab(t); hair(add(p, [Math.cos(a) * .85 * (1 - .2 * t), 0, Math.sin(a) * .85]), norm([Math.cos(a) * .5, 1, .2]), rr(.2, .5), .022, brown, mix([.2, .12, .08], [.45, .3, .2], R())); } };

  const layers = {
    back() { sprig([[3, 212], [6, 180], [5, 150], [9, 127]], 20, 10, 1.05); sprig([[22, 212], [20, 182], [25, 158], [22.5, 140]], 18, 9, 1.0); sprig([[46, 212], [44, 190], [41, 170], [43.5, 150]], 17, 9, .98); leaf([12, 205, 0], [-1, 180, 1], [-6, 158, 0], .9); },
    front() {
      leaf([24, 207, -2], [12, 190, 0], [4, 172, 1], 1.0); leaf([27, 207, 1], [37, 193, 2], [47, 186, 1], .9); leaf([22, 208, 2], [21, 190, 3], [14, 176, 2], .9); leaf([30, 207, -1], [31, 190, 0], [36, 172, -1], .8);
      sprig([[18, 212], [15, 190], [12.5, 170], [14, 147]], 23, 11, 1.28, 1); sprig([[32, 212], [33, 190], [31, 164], [33, 132]], 27, 12, 1.36, 2); sprig([[10, 212], [7, 200], [3, 184], [4, 168]], 20, 10, 1.15, 3); sprig([[35, 212], [38, 200], [43, 188], [43.5, 173]], 18, 9, 1.1, 3);
      sprig([[26, 212], [30, 176], [43, 140], [48, 95]], 34, 14, 1.3, 0); },
    fly,
  };
  const SS = 2, W = Math.round(100 * K * SS), H = Math.round(200 * K * SS), c = new OffscreenCanvas(8, 8), gl = c.getContext("webgl2");
  const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, "#version 300 es\nprecision highp float;" + s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x)); return x; };
  const prog = (v, f) => { const p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, v)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, f)); gl.linkProgram(p); return p; };
  const Ld = norm([-.55, -.62, .72]), Lx = norm(cross(Ld, [0, 1, 0])), Ly = cross(Lx, Ld);
  const LM = `uniform vec3 Lx,Ly,Ld; vec3 lp(vec3 p){ p-=vec3(40.,140.,0.); return vec3(dot(p,Lx)/95.,dot(p,Ly)/95.,-dot(p,Ld)/120.); }`;
  const pS = prog(LM + "layout(location=0) in vec3 P; void main(){ gl_Position=vec4(lp(P),1.); }", "void main(){}");
  const pM = prog("uniform vec4 T; layout(location=0) in vec3 P; layout(location=1) in vec3 N; layout(location=2) in vec3 C; layout(location=3) in float M; out vec3 p,n,c; out float m; void main(){ p=P;n=N;c=C;m=M; gl_Position=vec4((P.x-T.x)*T.z-1.,1.-(P.y-T.y)*T.w,-P.z/40.,1.); }",
    LM + `in vec3 p,n,c; in float m; uniform highp sampler2DShadow S; out vec4 o; float h(vec2 q){return fract(sin(dot(q,vec2(12.9,78.2)))*43758.5);}
    void main(){ vec3 N=normalize(n); if(N.z<0.) N=-N; vec3 l=lp(p+N*.10)*.5+.5; float s=0.,a=h(gl_FragCoord.xy)*6.28; for(int i=0;i<16;i++){ float r=sqrt((float(i)+.5)/16.)*.0042, t=a+float(i)*2.4; s+=texture(S,vec3(l.xy+r*vec2(cos(t),sin(t)),l.z-.0012)); } s/=16.;
    float nl=dot(N,Ld), w=mix(max(nl,0.),max((nl+.35)/1.35,0.),m), sky=.5-.5*N.y; vec3 H=normalize(Ld+vec3(0.,0.,1.)); float sp=pow(max(dot(N,H),0.),mix(90.,14.,m))*mix(1.3,.10,m), rim=pow(1.-N.z,2.5);
    vec3 k=c*c*(w*mix(.18,1.,s)*vec3(2.35,2.2,1.98)+mix(vec3(.46,.48,.52),vec3(.62,.67,.78),sky)*(.45+.55*s)) ; k+=c*rim*.16*m*(.4+.6*s)+sp*s*vec3(1.,.97,.9)*mix(1.,.5,m); k+=c*c*max(-nl,0.)*.35*m; o=vec4(pow(k/(1.+k*.18),vec3(1./2.2)),1.); }`);
  const D = 4096, dt = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, dt); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, D, D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  const fS = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, fS); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, dt, 0); gl.drawBuffers([gl.NONE]); gl.readBuffer(gl.NONE);
  const TH = 512, fM = gl.createFramebuffer(), fR = gl.createFramebuffer(), rb = (fmt, s) => { const r = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, r); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, s, fmt, W, TH); return r; };
  gl.bindFramebuffer(gl.FRAMEBUFFER, fM); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, rb(gl.RGBA8, 4)); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, rb(gl.DEPTH_COMPONENT24, 4));
  gl.bindFramebuffer(gl.FRAMEBUFFER, fR); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, rb(gl.RGBA8, 0));
  gl.enable(gl.DEPTH_TEST);
  globalThis.layer = (name) => {
    V = []; layers[name](); const n = V.length / 10; gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(V), gl.STATIC_DRAW); V = [];
    [[0, 3, 0], [1, 3, 12], [2, 3, 24], [3, 1, 36]].forEach(([i, s, o]) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, s, gl.FLOAT, false, 40, o); });
    const U = (p) => { gl.useProgram(p); gl.uniform3fv(gl.getUniformLocation(p, "Lx"), Lx); gl.uniform3fv(gl.getUniformLocation(p, "Ly"), Ly); gl.uniform3fv(gl.getUniformLocation(p, "Ld"), Ld); };
    gl.bindFramebuffer(gl.FRAMEBUFFER, fS); gl.viewport(0, 0, D, D); gl.clear(gl.DEPTH_BUFFER_BIT); U(pS); gl.drawArrays(gl.TRIANGLES, 0, n);
    U(pM); const out = new Uint8Array(W * H); const res = new Uint8Array(W / SS * H / SS * 4), px = new Uint8Array(W * TH * 4); void out;
    for (let y = 0; y < H; y += TH) { gl.bindFramebuffer(gl.FRAMEBUFFER, fM); gl.viewport(0, 0, W, TH); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.uniform4f(gl.getUniformLocation(pM, "T"), 0, y / K / SS, 2 / 100, 2 * K * SS / TH); gl.drawArrays(gl.TRIANGLES, 0, n);
      gl.bindFramebuffer(gl.READ_FRAMEBUFFER, fM); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, fR); gl.blitFramebuffer(0, 0, W, TH, 0, 0, W, TH, gl.COLOR_BUFFER_BIT, gl.NEAREST); gl.bindFramebuffer(gl.FRAMEBUFFER, fR); gl.readPixels(0, 0, W, TH, gl.RGBA, gl.UNSIGNED_BYTE, px);
      for (let j = 0; j < TH && y + j < H; j += 2) for (let i = 0; i < W; i += 2) { const s = (TH - 1 - j) * W + i, q = ((y + j) / 2 * W / 2 + i / 2) * 4; for (let k = 0; k < 4; k++) res[q + k] = (px[s * 4 + k] + px[s * 4 + 4 + k] + px[(s - W) * 4 + k] + px[(s - W) * 4 + 4 + k]) >> 2; } }
    let t = ""; for (let i = 0; i < res.length; i += 32768) t += String.fromCharCode(...res.subarray(i, i + 32768)); return [btoa(t), n / 3, gl.getError()]; };
  return [W / SS, H / SS];
}

const browser = await chromium.launch({ channel: "chrome", args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist"] });
try {
  const page = await browser.newPage(); const [W, H] = await page.evaluate(draw, { K, FLY });
  for (const n of ["back", "front", "fly"]) { const [b, tris, err] = await page.evaluate((x) => globalThis.layer(x), n); writeFileSync(join(dir, n + ".bin"), Buffer.from(b, "base64")); console.log(n, tris, "triangles", err || ""); }
  writeFileSync(join(dir, "meta.json"), JSON.stringify({ K, W, H, fly: FLY }));
} finally { await browser.close(); }
const r = spawnSync("python", [join(dirname(fileURLToPath(import.meta.url)), "ec-titli.py"), dir], { stdio: "inherit" });
process.exit(r.status ?? 1);
