// Art of the eCard "Jasud": a paper-cut mother in profile; one red hibiscus is her hair, its stamen column is her braid.
//   node scripts/render/babycard/bs-jasud.mjs [scale=2] [out=public/templates/babycard/bs-jasud/scene.webp]
// Also exports draw(): a small WebGL mesh painter (area-light shadows, translucent petals) used by the other cards here.
// Units are cqw: x 0..100, y 0..200 downwards, z towards the viewer.
import { mkdir } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright-core";
import sharp from "sharp";

function engine() {
  const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
  const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
  const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  const ss = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
  let seed = 7; const rnd = (a = 0, b = 1) => { seed = (seed * 16807) % 2147483647; return a + (seed / 2147483647) * (b - a); };
  const h2 = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
  const noise = (x, y) => { const i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g); return (h2(i, j) * (1 - u) + h2(i + 1, j) * u) * (1 - v) + (h2(i, j + 1) * (1 - u) + h2(i + 1, j + 1) * u) * v; };
  const fbm = (x, y) => noise(x, y) * 0.55 + noise(x * 2.1, y * 2.1) * 0.28 + noise(x * 4.3, y * 4.3) * 0.17;
  /** Smooth curve through points (Catmull-Rom), n steps per span. */
  const curve = (pts, n = 16, closed = false) => {
    const o = [], L = pts.length, at = (i) => (closed ? pts[(i + L) % L] : pts[clamp(i, 0, L - 1)]);
    for (let i = 0; i < (closed ? L : L - 1); i++) for (let k = 0; k < n; k++) { const t = k / n, [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)]; o.push(b.map((_, j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t ** 3))); }
    if (!closed) o.push(pts[L - 1]); return o;
  };
  const list = [];
  /** A surface fn(u,v) -> [x,y,z] with colours col(u,v). */
  const mesh = (fn, nu, nv, col, mat = {}) => {
    const N = (nu + 1) * (nv + 1), P = new Float32Array(N * 3), C = new Float32Array(N * 3), M = new Float32Array(N * 3), T = new Float32Array(N * 2), I = new Uint32Array(nu * nv * 6);
    for (let j = 0, k = 0; j <= nv; j++) for (let i = 0; i <= nu; i++, k++) { const u = i / nu, v = j / nv; P.set(fn(u, v), k * 3); C.set(col ? col(u, v) : [1, 1, 1], k * 3); T[k * 2] = u; T[k * 2 + 1] = v; }
    for (let j = 0, k = 0; j <= nv; j++) for (let i = 0; i <= nu; i++, k++) {
      const a = k + (i < nu ? 1 : 0), b = k - (i > 0 ? 1 : 0), c = k + (j < nv ? nu + 1 : 0), d = k - (j > 0 ? nu + 1 : 0), e = [0, 1, 2].map((q) => P[a * 3 + q] - P[b * 3 + q]), f = [0, 1, 2].map((q) => P[c * 3 + q] - P[d * 3 + q]);
      const n = [e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]], l = Math.hypot(...n) || 1; M.set(n.map((x) => x / l), k * 3);
    }
    for (let j = 0, k = 0; j < nv; j++) for (let i = 0; i < nu; i++, k += 6) { const a = j * (nu + 1) + i; I.set([a, a + 1, a + nu + 1, a + 1, a + nu + 2, a + nu + 1], k); }
    list.push({ P, C, M, T, I, mat });
  };
  const ball = (x, y, z, r, c, mat, n = 12, sq = 1) => mesh((u, v) => { const a = u * 6.2832, b = v * 3.1416; return [x + r * Math.sin(b) * Math.cos(a), y + r * Math.sin(b) * Math.sin(a) * sq, z + r * Math.cos(b)]; }, n * 2, n, () => c, { closed: 1, ...mat });
  const tube = (pts, rad, col, mat, sides = 14, per = 14) => {
    const c = curve(pts, per), n = c.length - 1;
    mesh((u, v) => { const i = Math.round(v * n), p = c[i], q = c[Math.min(n, i + 1)], o = c[Math.max(0, i - 1)], t = [0, 1, 2].map((k) => q[k] - o[k]), l = Math.hypot(...t) || 1, d = t.map((x) => x / l), h = Math.hypot(d[0], d[1]) || 1e-4, s = h > 0.05 ? [d[1] / h, -d[0] / h, 0] : [1, 0, 0], b = [d[1] * s[2] - d[2] * s[1], d[2] * s[0] - d[0] * s[2], d[0] * s[1] - d[1] * s[0]], a = u * 6.2832, r = rad(v, u); return p.map((x, k) => x + r * (Math.cos(a) * s[k] + Math.sin(a) * b[k])); }, sides, n, col, { closed: 1, ...mat });
  };
  const layer = (S, draw) => { const c = new OffscreenCanvas(100 * S, 200 * S), g = c.getContext("2d"); g.scale(S, S); g.lineCap = g.lineJoin = "round"; draw(g); return c; };
  /** A flat sheet over the whole card at height z, from a canvas painted in cqw. */
  const ground = (draw, mat) => mesh((u, v) => [u * 140 - 20, v * 240 - 20, mat?.z ?? 0], 1, 1, null, { tex: layer(mat?.z ? 20 : 10, (g) => { g.scale(100 / 140, 200 / 240); g.translate(20, 20); draw(g); }), ...mat });
  const sheet = (z, draw, mat = {}, S = 20) => mesh(typeof z === "function" ? (u, v) => [u * 100, v * 200, z(u * 100, v * 200)] : (u, v) => [u * 100, v * 200, z], mat.n ?? 1, (mat.n ?? 1) * 2, null, { tex: layer(S, draw), ...mat });
  const trace = (g, pts, close) => { g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); if (close) g.closePath(); };

  const render = (scale, { light = [-0.5, -0.62, 0.72], key = 1.0, amb = 0.5, soft = 1, warm = [1, 0.97, 0.92], cool = [0.95, 0.97, 1] } = {}) => {
    const W = Math.round(1080 * scale), H = W * 2, cv = new OffscreenCanvas(W, H), gl = cv.getContext("webgl2", { antialias: true, preserveDrawingBuffer: true, alpha: false });
    const ll = Math.hypot(...light), L = light.map((x) => x / ll), X = (() => { const a = [L[2], 0, -L[0]], l = Math.hypot(...a); return a.map((x) => x / l); })(), Y = [L[1] * X[2] - L[2] * X[1], L[2] * X[0] - L[0] * X[2], L[0] * X[1] - L[1] * X[0]];
    const mk = (vs, fs) => { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) { const o = gl.createShader(t); gl.shaderSource(o, `#version 300 es\nprecision highp float;precision highp sampler2D;\n${s}`); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(o)); gl.attachShader(p, o); } ["p", "n", "c", "t"].forEach((a, i) => gl.bindAttribLocation(p, i, a)); gl.linkProgram(p); return p; };
    const lsp = `uniform vec3 X,Y,L;vec3 ls(vec3 q){q-=vec3(50.,100.,0.);return vec3(dot(q,X),dot(q,Y),dot(q,L))/135.;}`;
    const ps = mk(`in vec3 p;in vec2 t;${lsp}out vec2 vt;void main(){vt=t;vec3 q=ls(p);gl_Position=vec4(q.xy,-q.z,1.);}`, `in vec2 vt;uniform sampler2D tex;uniform float ht,al;out vec4 o;void main(){float a=al*(ht>.5?texture(tex,vt).a:1.);if(a<fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))))*.98+.01)discard;o=vec4(gl_FragCoord.z);}`);
    const pm = mk(`in vec3 p,n,c;in vec2 t;out vec3 P,N,C;out vec2 vt;void main(){P=p;N=n;C=c;vt=t;gl_Position=vec4(p.x/50.-1.,1.-p.y/100.,-p.z/120.,1.);}`, `in vec3 P,N,C;in vec2 vt;${lsp}uniform sampler2D tex,sh;uniform float ht,al,spec,gloss,tr,key,amb,soft,fuzz;uniform vec3 warm,cool;out vec4 o;
float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
void main(){vec4 t=ht>.5?texture(tex,vt):vec4(1);if(ht>.5&&t.a<.004)discard;if(ht>.5)t.rgb/=max(t.a,.001);vec3 n=normalize(N);float back=n.z<0.?1.:0.;if(back>.5)n=-n;
vec3 b=pow(t.rgb*C,vec3(2.2));vec3 q=ls(P+n*.12);float r0=h(gl_FragCoord.xy)*6.283,s=0.,bl=0.,nb=0.;
for(int i=0;i<16;i++){float a=r0+float(i)*2.39996,r=sqrt((float(i)+.5)/16.)*.03*soft;float d=-2.*texture(sh,(q.xy+r*vec2(cos(a),sin(a)))*.5+.5).r+1.-q.z;if(d>.003){bl+=d;nb++;}}
float w=clamp(nb>0.?bl/nb*.42*soft:0.,.0012,.035);
for(int i=0;i<40;i++){float a=r0+float(i)*2.39996,r=sqrt((float(i)+.5)/40.)*w;float d=-2.*texture(sh,(q.xy+r*vec2(cos(a),sin(a)))*.5+.5).r+1.-q.z;s+=smoothstep(.0045,.0025,d);}s/=40.;
float oc=0.;for(int i=0;i<24;i++){float a=r0+float(i)*2.39996,r=sqrt((float(i)+.5)/24.)*.05;float d=-2.*texture(sh,(q.xy+r*vec2(cos(a),sin(a)))*.5+.5).r+1.-q.z;oc+=smoothstep(.003,.03,d)*smoothstep(.25,.05,d);}float ao=1.-.55*oc/24.;
float nl=dot(n,L),df=clamp((nl+.25)/1.25,0.,1.);vec3 hv=normalize(L+vec3(0,0,1));float sp=pow(max(dot(n,hv),0.),gloss)*spec*s;
vec3 c=b*(amb*cool*ao*(.75+.25*n.z)+key*warm*df*s)+b*b*tr*warm*(.35+.65*s)*(1.-n.z*.7)+warm*sp+fuzz*b*pow(1.-n.z,2.)*ao;
c=mix(c,1.-exp(-c*1.6),smoothstep(.75,1.4,max(c.r,max(c.g,c.b)))*.5);float A=al*t.a;o=vec4(pow(c,vec3(1./2.2))*A,A);}`);
    const buf = (d, loc, n) => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, d, gl.STATIC_DRAW); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, n, gl.FLOAT, false, 0, 0); };
    for (const m of list) { m.vao = gl.createVertexArray(); gl.bindVertexArray(m.vao); buf(m.P, 0, 3); buf(m.M, 1, 3); buf(m.C, 2, 3); buf(m.T, 3, 2); const e = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, e); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, m.I, gl.STATIC_DRAW);
      if (m.mat.tex) { m.tx = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, m.tx); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, m.mat.tex); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); for (const w of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, w, gl.CLAMP_TO_EDGE); } }
    gl.getExtension("EXT_color_buffer_float"); const SM = 4096, st = gl.createTexture(), dt = gl.createRenderbuffer(), fb = gl.createFramebuffer(); gl.bindTexture(gl.TEXTURE_2D, st); gl.texImage2D(gl.TEXTURE_2D, 0, gl.R32F, SM, SM, 0, gl.RED, gl.FLOAT, null); for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.NEAREST);
    for (const w of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, w, gl.CLAMP_TO_EDGE);
    gl.bindRenderbuffer(gl.RENDERBUFFER, dt); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, SM, SM); gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, st, 0); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, dt);
    const go = (p, size) => { gl.useProgram(p); gl.viewport(0, 0, ...size); gl.clearColor(1, 1, 1, 1); gl.clear(16640); const U = (n) => gl.getUniformLocation(p, n); gl.uniform3fv(U("X"), X); gl.uniform3fv(U("Y"), Y); gl.uniform3fv(U("L"), L); gl.uniform1i(U("tex"), 0); gl.uniform1i(U("sh"), 1);
      if (p === pm) { gl.uniform1f(U("key"), key); gl.uniform1f(U("amb"), amb); gl.uniform1f(U("soft"), soft); gl.uniform3fv(U("warm"), warm); gl.uniform3fv(U("cool"), cool); }
      for (const m of list) { const t = m.mat; if (p === ps && t.cast === false) continue; gl.uniform1f(U("ht"), t.tex ? 1 : 0); gl.uniform1f(U("al"), (t.alpha ?? 1) * (p === ps ? t.shade ?? 1 : 1)); if (p === pm) { gl.uniform1f(U("spec"), t.spec ?? 0); gl.uniform1f(U("gloss"), t.gloss ?? 30); gl.uniform1f(U("tr"), t.trans ?? 0); gl.uniform1f(U("fuzz"), t.fuzz ?? 0); gl.depthMask((t.alpha ?? 1) === 1); }
        gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, m.tx ?? null); gl.bindVertexArray(m.vao); gl.drawElements(gl.TRIANGLES, m.I.length, gl.UNSIGNED_INT, 0); } gl.depthMask(true); };
    gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); go(ps, [SM, SM]); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, st); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); go(pm, [W, H]);
    if (gl.getError()) console.log("gl error"); return cv;
  };
  return { hex, mix, clamp, ss, rnd, noise, fbm, curve, mesh, ball, tube, sheet, ground, trace, layer, render };
}

/** Runs scene(E, scale) in Chrome; it returns a canvas, which becomes the card's picture. */
export async function draw(key, scene, { quality = 86, file = "scene" } = {}) {
  const [scale = 2, out = `public/templates/babycard/${key}/${file}.webp`] = process.argv.slice(2);
  const browser = await chromium.launch({ channel: "chrome", args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist"] });
  try {
    const page = await browser.newPage(); page.on("console", (m) => console.log(m.text()));
    const data = await page.evaluate(async ([e, s, k]) => {
      const cv = (0, eval)(`(${s})`)((0, eval)(`(${e})`)(), k), b = await (cv.convertToBlob ? cv.convertToBlob({ type: "image/png" }) : new Promise((r) => cv.toBlob(r)));
      return new Promise((r) => { const f = new FileReader(); f.onload = () => r(f.result); f.readAsDataURL(b); });
    }, [engine.toString(), scene.toString(), Number(scale)]);
    await mkdir(`public/templates/babycard/${key}`, { recursive: true });
    const img = sharp(Buffer.from(data.split(",")[1], "base64")).resize(out.endsWith(".webp") ? 1080 : 540, null, { kernel: "lanczos3" });
    const info = await (out.endsWith(".webp") ? img.webp({ quality, effort: 6, smartSubsample: true }) : img.png()).toFile(out);
    console.log(out, info.width, info.height, `${Math.round(info.size / 1024)} KB`);
  } finally { await browser.close(); }
}

function scene(E, scale) {
  const { hex, mix, ss, fbm, noise, curve, mesh, ball, tube, sheet, ground, trace, rnd } = E;
  ground((g) => {
    const r = g.createRadialGradient(60, 46, 5, 50, 80, 150); r.addColorStop(0, "#fffaf8"); r.addColorStop(0.6, "#fdf1ee"); r.addColorStop(1, "#f8e2dd"); g.fillStyle = r; g.fillRect(-20, -20, 140, 240);
    for (let i = 0; i < 12000; i++) { g.fillStyle = `rgba(${rnd() < 0.5 ? "160,90,80" : "255,255,255"},${rnd(0.02, 0.07)})`; g.fillRect(rnd(-20, 120), rnd(-20, 220), rnd(0.1, 0.5), rnd(0.1, 0.25)); }
  });
  // Mother in profile, looking down to the left: head, neck, shoulder and the fall of the saree.
  const k = 0.42, c = Math.cos(-0.17), sn = Math.sin(-0.17), P = ([x, y]) => { const a = x - 40, b = y - 95; return [21 + (40 + a * c - b * sn) * k, 21 + (95 + a * sn + b * c) * k]; };
  const face = [[62, -3], [42, -5], [24, 1], [12.5, 11], [6.5, 22], [4.6, 32], [6, 39], [6, 43.5], [3.6, 48.5], [-0.4, 55], [-3.4, 59], [-2.4, 61.6], [2.4, 63.2], [3.4, 65.4], [0.9, 68.4], [1.5, 70.5], [4.6, 71.8], [2.4, 74], [3, 77], [6.4, 79.6], [5.6, 83.5], [6.4, 88.6], [10.6, 93], [17, 94], [27, 91], [35, 89.5]].map(P);
  const front = [[32.4, 62], [33.4, 69], [33, 76], [30, 82], [24, 86.5], [17.5, 91], [12.5, 98], [10, 107], [9, 117]];
  const body = curve([...face, ...front], 14), back = curve([P([62, -3]), [62, 30], [62, 48], [56, 60], [54, 68], [57, 76], [66, 82], [80, 87], [104, 92]], 14).reverse();
  const hem = curve([[104, 121], [80, 115], [56, 113.5], [32, 115.5], [9, 117]], 14).reverse();
  sheet(1, (g) => { trace(g, [...body, ...hem, ...back], true); g.fillStyle = "#6a0d20"; g.fill(); }, { spec: 0.03 });
  // Hair: one combed sheet with a parting, behind the brow.
  const hair = curve([P([14, 8]), P([20, 18]), P([25, 30]), P([29, 43]), P([30, 54]), P([36, 62]), P([48, 72]), [56, 62], [68, 44], [66, 27], P([68, -4.5]), P([50, -7.5]), P([28, -2])], 14, true);
  sheet(1.8, (g) => { trace(g, hair, true); g.save(); g.clip(); g.fillStyle = "#2f0610"; g.fillRect(0, 0, 100, 200); for (let i = 0; i < 60; i++) { const t = i / 60, q = curve([P([12 + 26 * t, 9 - 15 * t]), P([30 + 14 * t, 20 - 10 * t]), P([44 + 10 * t, 50 - 22 * t]), [60, 46]], 12); trace(g, q); g.strokeStyle = `rgba(${i % 3 ? "150,40,60" : "20,0,6"},${0.16 + 0.2 * noise(i, 3)})`; g.lineWidth = 0.16; g.stroke(); } g.restore(); }, { spec: 0.05 });
  // Saree: three paper folds over the shoulder, gold on each edge.
  const folds = [[[104, 87], [82, 84], [66, 84], [52, 90], [36, 99], [20, 108], [9, 117]], [[104, 95], [84, 92], [66, 93], [50, 99], [32, 107.5], [14, 114.5]], [[104, 104], [84, 101], [66, 102], [48, 106], [30, 112], [22, 115.5]]], cols = ["#a30f29", "#b5132f", "#c3122f"];
  folds.forEach((f, i) => sheet((x, y) => 2.2 + i * 0.9 + 0.5 * Math.sin(x * 0.09 + y * 0.12 + i), (g) => {
    const e = curve(f, 14); trace(g, [...e, ...hem.filter((p) => p[0] > e.at(-1)[0])], true); g.fillStyle = cols[i]; g.fill(); g.save(); g.clip();
    g.strokeStyle = "#d9a441"; g.lineWidth = 2.2; trace(g, e); g.stroke(); g.strokeStyle = cols[i]; g.lineWidth = 1.5; g.setLineDash([0.01, 1.2]); g.lineWidth = 0.55; trace(g, e.map(([x, y]) => [x, y + 0.45])); g.stroke(); g.setLineDash([]); g.strokeStyle = "#d9a441"; g.lineWidth = 0.22; trace(g, e.map(([x, y]) => [x + 0.3, y + 2.1])); g.stroke();
    g.fillStyle = "rgba(226,178,84,.75)"; for (let a = 0; a < 34; a++) for (let b = 0; b < 9; b++) { const x = a * 3.4 + (b % 2) * 1.7, y = 84 + b * 4.2; if (e.every((p) => Math.hypot(p[0] - x, p[1] - y) > 3.4)) { g.beginPath(); g.arc(x, y, 0.28, 0, 7); g.fill(); } } g.restore();
  }, { spec: 0.05, n: 60 }));
  // Ear ornament.
  const gold = hex("#d79d36"), gm = { spec: 0.9, gloss: 24 }, [ex, ey] = P([33, 64]);
  ball(ex, ey, 2.6, 1, gold, gm, 14); ball(ex, ey, 3.5, 0.45, hex("#c3122f"), gm);
  mesh((u, v) => { const a = u * 6.2832, r = 0.25 + 1.9 * Math.sin(v * 1.5) * (1 + 0.05 * Math.cos(a * 12)); return [ex + r * Math.cos(a), ey + 1.5 + v * 2.6 + r * 0.16 * Math.sin(a), 2.8 + r * 0.8 * Math.sin(a)]; }, 72, 20, () => gold, gm);
  for (let i = -3; i <= 3; i++) ball(ex + i * 0.6, ey + 4.7 - Math.abs(i) * 0.05, 3.2, 0.3, mix(gold, [1, 0.95, 0.85], 0.5), gm, 8);
  // Leaves.
  const leaf = (x, y, z, ang, L, w, bend, dark = 0) => mesh((u, v) => { const s = (u - 0.5) * 2, tooth = 1 + 0.07 * Math.abs(((v * 11) % 1) - 0.5) * ss(0.1, 0.3, v), W = w * Math.pow(Math.sin(Math.PI * Math.pow(v, 0.72)), 0.85) * tooth * (1 - 0.25 * v), lx = v * L, ly = s * W + bend * v * v * L, h = Math.abs(s) * W * 0.28 - v * v * 3 + 0.35 * Math.sin((v * 9 - Math.abs(s) * 1.6) * 6.283) * Math.abs(s) * 0.6; return [x + lx * Math.cos(ang) - ly * Math.sin(ang), y + lx * Math.sin(ang) + ly * Math.cos(ang), z + h]; }, 60, 160, (u, v) => { const s = Math.abs(u - 0.5) * 2, ve = Math.pow(Math.abs(((v * 9 - s * 1.6 + 20) % 1) - 0.5) * 2, 14) * (1 - s * 0.5), m = ss(0.06, 0.015, s); return mix(mix(mix(hex("#2c5531"), hex("#54803f"), fbm(u * 5, v * 9)), hex("#1d3a26"), dark), hex("#a8c07c"), Math.max(ve * 0.45, m * 0.8)); }, { spec: 0.16, gloss: 14, trans: 0.3 });
  leaf(68, 28, 3.5, -1.15, 30, 7.5, 0.12); leaf(74, 40, 3, -0.35, 30, 8.5, 0.1, 0.2); leaf(74, 54, 3, 0.55, 27, 8, -0.12, 0.3); leaf(56, 24, 3, -2.0, 19, 5.5, -0.15, 0.25);
  // The flower: five broad ruffled petals, each with one edge over its neighbour.
  const CX = 67, CY = 42, CZ = 7;
  const petal = (ang, L, Wd, seed, lift) => mesh((u, v) => {
    const s = (u - 0.5) * 2, r = v * L, w = Wd * Math.pow(v, 0.8) * Math.pow(Math.max(0, 1 - Math.pow(v, 7) * 0.86 * Math.pow(Math.abs(s), 1.4)), 1) * (1 - 0.1 * v), tip = 1 - 0.17 * s * s * v - 0.022 * v * Math.cos(s * 7 + seed), ru = ss(0.35, 1, v) * (0.35 + 0.65 * Math.abs(s));
    const x = r * tip, y = s * w + ru * 0.5 * Math.sin(v * 13 + seed), z = lift + 6.2 * Math.sin(Math.min(1, v * 1.05) * 2.35) + s * 2.3 * ss(0.05, 0.5, v) + ru * 1.5 * Math.sin(s * 6.5 + v * 5 + seed * 2) + ru * 0.6 * Math.sin(s * 15 + seed * 3 + v * 9) + 0.085 * ss(0.1, 0.5, v) * Math.sin(s * 46 + Math.sin(v * 7) * 0.6) - 2.6 * ss(0.8, 1, v);
    const yy = y * 1, xx = x; return [CX + xx * Math.cos(ang) - yy * Math.sin(ang), CY + (xx * Math.sin(ang) + yy * Math.cos(ang)) * 0.97, CZ + z];
  }, 220, 200, (u, v) => { const s = (u - 0.5) * 2, vein = Math.pow(0.5 + 0.5 * Math.cos(s * 46 * (1 + 0.1 * Math.sin(seed)) + Math.sin(v * 9 + s * 5) * 0.9), 6) * ss(1, 0.35, v) * ss(0.03, 0.2, v); let c = mix(hex("#c20f2c"), hex("#e5334a"), ss(0.35, 1, v) * (0.5 + 0.7 * fbm(s * 4 + seed, v * 5))); c = mix(c, hex("#f0707c"), ss(0.93, 1, Math.max(v, Math.abs(s) * 0.99)) * 0.45); c = mix(c, hex("#8a0720"), vein * 0.42); return mix(c, hex("#4c0313"), ss(0.3, 0.05, v + 0.05 * Math.cos(s * 20)) * 0.95); }, { spec: 0.13, gloss: 16, trans: 0.42, fuzz: 0.3 });
  [-1.75, -0.5, 0.78, 2.05, 3.28].forEach((a, i) => petal(a, [25, 27, 26, 24, 22][i], [16.5, 17, 17, 16, 15][i], i * 1.7 + 0.4, [0.4, 0, 0.5, 0.2, 0.8][i]));
  // Stamen column as the braid: it leaves the throat, swings over the nape and falls in front of the shoulder.
  const br = [[67, 42, 9], [69.5, 46, 15], [71.5, 54, 17.5], [70.5, 64, 15], [66, 74, 11.5], [60, 83, 10], [55, 92, 9.5], [53, 101, 9.5], [54.5, 108, 9]], path = curve(br, 20), n = path.length - 1;
  tube(br, (v, u) => (1.5 - 0.65 * v) * (1 + 0.24 * Math.cos(u * 18.85 + v * 95)), (u, v) => mix(mix(hex("#a30c26"), hex("#e0485a"), ss(0, 0.7, v)), hex("#5c0616"), Math.pow(0.5 - 0.5 * Math.cos(u * 18.85 + v * 95), 2) * 0.55), { spec: 0.2, gloss: 20, trans: 0.2 }, 42, 40);
  for (let i = 0; i < 210; i++) { const v = 0.36 + 0.6 * Math.pow((i + 0.5) / 210, 0.9), p = path[Math.round(v * n)], q = path[Math.min(n, Math.round(v * n) + 2)], tx = q[0] - p[0], ty = q[1] - p[1], l = Math.hypot(tx, ty) || 1, a = i * 2.4, r = 1.5 - 0.65 * v, rr = r + rnd(0.9, 2.1), nx = -ty / l, ny = tx / l, cz = Math.cos(a), sx = Math.sin(a); if (cz < -0.35) continue;
    const e = [p[0] + nx * sx * rr + (tx / l) * 0.9, p[1] + ny * sx * rr + (ty / l) * 0.9, p[2] + cz * rr]; tube([[p[0] + nx * sx * r * 0.8, p[1] + ny * sx * r * 0.8, p[2] + cz * r * 0.8], [(p[0] + e[0]) / 2 + nx * sx * r * 0.4, (p[1] + e[1]) / 2 + ny * sx * r * 0.4, (p[2] + e[2]) / 2 + 0.3], e], () => 0.1, () => hex("#f2899a"), {}, 6, 5); ball(e[0], e[1], e[2], rnd(0.34, 0.5), mix(hex("#eeb02c"), hex("#ffdc78"), rnd()), { spec: 0.15, gloss: 10, trans: 0.2 }, 7); }
  for (let i = 0; i < 5; i++) { const a = -0.5 + i * 0.62, e = [54.6 + 3 * Math.cos(a + 0.35), 108 + 2.9 * Math.sin(a + 0.35) + 0.8, 9.4 + (i % 2)]; tube([[54.5, 107.8, 9], [54.5 + 1.4 * Math.cos(a + 0.5), 108.4 + 1.3 * Math.sin(a + 0.5), 9.6], e], () => 0.17, () => hex("#d8324a"), {}, 8, 8); ball(...e, 0.68, hex("#c3122f"), { fuzz: 1.2, trans: 0.3 }, 12); }
  return E.render(scale, { soft: 1.15, key: 1.12, amb: 0.52 });
}
if (process.argv[1] === fileURLToPath(import.meta.url)) await draw("bs-jasud", scene);
