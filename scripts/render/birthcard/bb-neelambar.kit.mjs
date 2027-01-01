// Two small drawing kits used by bb-neelambar and bb-jhablu (grown from ../bizcard/go-mithai.kit.mjs).
// relief(): a picture seen straight on. surf(p) in GLSL gives every point a height, colour, roughness, metal part and glow;
//   the height field is then lit by a soft lamp, the sky and one bounce, so shadows, contact dark and gloss are real.
// paint(): plain canvas 2D. Units in both: cqw, x right, y DOWN (0 to 200), z towards the eye.
import { mkdir } from "node:fs/promises";
import { dirname } from "node:path";
import { chromium } from "playwright-core";
import sharp from "sharp";

const COMMON = `#version 300 es
precision highp float; precision highp int; precision highp sampler2D;
uniform vec2 res; uniform float fr; uniform sampler2D pic;
#define PI 3.14159265
uint sd; float rnd(){ sd=sd*747796405u+2891336453u; uint w=((sd>>((sd>>28)+4u))^sd)*277803737u; w=(w>>22)^w; return float(w)/4294967296.; }
float h1(float n){ return fract(sin(n*127.1)*43758.5453); }
float h2(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
float n2(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y); }
float fbm(vec2 p){ return .5*n2(p)+.25*n2(p*2.03+7.)+.125*n2(p*4.1+3.)+.0625*n2(p*8.3+9.); }
mat2 rot(float a){ float c=cos(a),s=sin(a); return mat2(c,-s,s,c); }
float bx(vec2 p,vec2 s,float r){ vec2 d=abs(p)-s+r; return length(max(d,0.))+min(max(d.x,d.y),0.)-r; }
float seg(vec2 p,vec2 a,vec2 b){ vec2 q=p-a,d=b-a; return length(q-d*clamp(dot(q,d)/dot(d,d),0.,1.)); }
float ss(float a,float b,float x){ return smoothstep(a,b,x); }
float bev(float d,float w){ float t=clamp(-d/w,0.,1.); return sqrt(1.-(1.-t)*(1.-t)); } // 0 at the edge, 1 after w: round shoulder
vec3 hx(int h){ return vec3(float((h>>16)&255),float((h>>8)&255),float(h&255))/255.; }
vec4 tx(vec2 p){ return textureLod(pic,vec2(p.x/100.,p.y/200.),0.); }
`;
const SURF = `
layout(location=0) out vec4 o0; layout(location=1) out vec4 o1; layout(location=2) out vec4 o2;
uniform sampler2D b0,b1,b2; uniform vec4 u,v; uniform float first;
float H,R,K; vec3 C,E;
//SCENE
void main(){ ivec2 i=ivec2(gl_FragCoord.xy); vec2 p=vec2(gl_FragCoord.x,res.y-gl_FragCoord.y)/res.x*100.; vec4 a=texelFetch(b0,i,0),b=texelFetch(b1,i,0); H=b.x;K=b.y;R=a.a;C=pow(a.rgb,vec3(1./2.2));E=texelFetch(b2,i,0).rgb; if(first>.5){ H=0.;R=.8;K=0.;C=vec3(.5);E=vec3(0); } surf(p); o0=vec4(pow(max(C,0.),vec3(2.2)),clamp(R,.04,1.)); o1=vec4(H,K,0,1); o2=vec4(E,1); }`;
const LIGHT = `
uniform sampler2D a0,a1,a2; out vec4 O;
//LOOK
vec2 uv(vec2 p){ return vec2(p.x/100.,1.-p.y/200.); }
float ht(vec2 p){ return textureLod(a1,uv(p),0.).x; }
// Walks the height field; gives the point it meets, or x<0.
vec3 go(vec3 o,vec3 d,int st){ if(d.z<.02) d.z=.02; float mx=min((TOP-o.z)/d.z,REACH); if(mx<=.12) return vec3(-1); float k=pow(mx/.12,1./float(st)),t=.12*mix(.7,1.3,rnd()); vec3 q; for(int i=0;i<st;i++){ q=o+d*t; if(q.z>TOP) return vec3(-1); float h=ht(q.xy); if(h>q.z) return vec3(q.xy,h); t=max(t*k,t+.1); } return vec3(-1); }
vec3 sph(){ float z=rnd()*2.-1.,a=rnd()*6.2832; return vec3(sqrt(1.-z*z)*vec2(cos(a),sin(a)),z); }
void main(){
  sd=uint(gl_FragCoord.x)*1973u+uint(gl_FragCoord.y)*9277u+uint(fr)*26699u+1u; rnd(); rnd();
  vec2 p=vec2(gl_FragCoord.x,res.y-gl_FragCoord.y)/res.x*100.; float e=100./res.x; vec4 A=texture(a0,uv(p)),B=texture(a1,uv(p));
  vec2 g=vec2(ht(p+vec2(e,0))-ht(p-vec2(e,0)),ht(p+vec2(0,e))-ht(p-vec2(0,e)))/(2.*e); float gl=length(g); g*=min(1.,2.6/max(gl,1e-3)); vec3 n=normalize(vec3(-g,1));
  vec3 o=vec3(p,B.x)+n*.04, V=vec3(0,0,1), al=A.rgb*(1.-B.y), f0=mix(vec3(.04),A.rgb,B.y), L=texture(a2,uv(p)).rgb; float r=A.a,r2=r*r;
  vec3 l=normalize(LDIR+LSOFT*sph()); float nl=dot(n,l);
  if(nl>0.){ if(go(o,l,26).x<0.){ vec3 h=normalize(l+V); float nh=max(dot(n,h),0.),a=max(r2,.004),d=nh*nh*(a*a-1.)+1.,D=a*a/(PI*d*d),k=(r+1.)*(r+1.)/8.,G=1./((n.z*(1.-k)+k)*(nl*(1.-k)+k)*4.); vec3 F=f0+(1.-f0)*pow(1.-max(dot(h,V),0.),5.); L+=LCOL*nl*(al+min(F*D*G*PI,vec3(8))); } }
  vec3 w=normalize(n+sph()*.999); w.z=abs(w.z); vec3 q=go(o,w,18); L+=al*(q.x<0.?env(w,1.):texture(a0,uv(q.xy)).rgb*(LCOL*.3+env(vec3(0,0,1),1.)*.5)+texture(a2,uv(q.xy)).rgb);
  vec3 F=f0+(max(vec3(1.-r),f0)-f0)*pow(1.-n.z,5.); vec3 m=normalize(reflect(-V,n)+r2*sph()*.9); m.z=abs(m.z); q=go(o,m,18); L+=F*(q.x<0.?env(m,r):texture(a0,uv(q.xy)).rgb*(LCOL*.35+env(vec3(0,0,1),1.)*.5)+texture(a2,uv(q.xy)).rgb);
  O=vec4(min(L,vec3(5)),1);
}`;
/** Default look: a window at the upper left, quiet room. */
export const LOOK = `#define TOP 16.
#define REACH 60.
#define LSOFT .16
const vec3 LDIR=normalize(vec3(-.62,-.62,.85)),LCOL=vec3(1.0,.93,.82);
vec3 env(vec3 d,float r){ float w=smoothstep(.55+.4*r,.25,length(d.xy-vec2(-.45,-.5))); return vec3(.32,.325,.35)*(.55+.45*d.z)+w*vec3(1.1,1.04,.95)*(1.-.5*r); }
`;
const argv = process.argv.slice(2);

async function page(fn, arg) {
  const b = await chromium.launch({ channel: "chrome", args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist"] });
  try { const p = await b.newPage(); p.on("console", (m) => console.log(m.text())); p.on("pageerror", (e) => console.log("error", e.message)); return await p.evaluate(fn, arg); } finally { await b.close(); }
}
async function save(data, key, name, quality) {
  const out = argv[1] && argv[1] !== "-" ? argv[1] : `public/templates/birthcard/${key}/${name}.webp`; await mkdir(dirname(out), { recursive: true });
  const img = sharp(Buffer.from(data.split(",")[1], "base64"));
  const i = await (out.endsWith(".png") ? img.png() : img.webp({ quality, effort: 6, smartSubsample: true })).toFile(out); console.log(out, i.width, i.height, Math.round(i.size / 1024) + " KB");
}
/** scene: GLSL with surf(p), or a list of steps { glsl, at: [[x0, y0, x1, y1, u, v], …] } that add to what is there (small shaders compile fast).
 * args: [width of the picture=1080] [out] [samples]. draw(g) paints the texture `pic`; post(g) draws over the finished picture. */
export async function relief(key, scene, { look = LOOK, draw = null, post = null, expo = 1, quality = 84, name = "scene", N = 30 } = {}) {
  const W = Number(argv[0] ?? 1080); N = Number(argv[2] ?? N);
  const data = await page(async ([steps, ls, W, N, draw, post, expo]) => {
    const S = 1.5, w = Math.round(W * S), h = w * 2, c = new OffscreenCanvas(w, h), gl = c.getContext("webgl2"); gl.getExtension("EXT_color_buffer_float"); gl.getExtension("EXT_float_blend"); gl.getExtension("OES_texture_float_linear");
    const prog = (fs) => { const P = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, "#version 300 es\nvoid main(){ gl_Position=vec4(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.,0,1); }"], [gl.FRAGMENT_SHADER, fs]]) { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); gl.attachShader(P, o); } gl.linkProgram(P); if (!gl.getProgramParameter(P, gl.LINK_STATUS)) throw new Error("link " + gl.getProgramInfoLog(P)); return P; };
    const tex = (u, lin) => { const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + u); gl.bindTexture(gl.TEXTURE_2D, t); for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, lin ? gl.LINEAR : gl.NEAREST); for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE); return t; };
    const cv = document.createElement("canvas"); cv.width = cv.height = 2; if (draw) { cv.width = w; cv.height = h; const g = cv.getContext("2d"); g.scale(w / 100, w / 100); new Function("return " + draw)()(g); }
    tex(3, true); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, cv);
    const T = [0, 1, 2].map((u) => { const t = tex(u, true); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA32F, w, h); return t; }), sum = tex(4); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA32F, w, h);
    gl.viewport(0, 0, w, h); gl.enable(gl.SCISSOR_TEST); const px = new Float32Array(4), run = (P, i) => { for (let y = 0; y < h; y += 200) { gl.scissor(0, y, w, 200); gl.uniform1f(gl.getUniformLocation(P, "fr"), i); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.readPixels(0, y, 1, 1, gl.RGBA, gl.FLOAT, px); } };
    const T2 = [5, 6, 7].map((u) => { const t = tex(u); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA32F, w, h); return t; }), all = [0, 1, 2].map((i) => gl.COLOR_ATTACHMENT0 + i), fbo = (set) => { const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); set.forEach((t, i) => gl.framebufferTexture2D(gl.FRAMEBUFFER, all[i], gl.TEXTURE_2D, t, 0)); gl.drawBuffers(all); return f; }, Fa = fbo(T), Fb = fbo(T2);
    for (const [n, { fs, at = [[0, 0, 100, 200]] }] of steps.entries()) {
      const A = prog(fs), U = (k) => gl.getUniformLocation(A, k); gl.useProgram(A); gl.uniform2f(U("res"), w, h); gl.uniform1i(U("pic"), 3); ["b0", "b1", "b2"].forEach((k, i) => gl.uniform1i(U(k), 5 + i)); gl.uniform1f(U("first"), n ? 0 : 1);
      for (const [x0, y0, x1, y1, u = [], v = []] of at) {
        const k = w / 100, X = Math.max(0, Math.floor(x0 * k)), Y = Math.max(0, Math.floor(h - y1 * k)), X2 = Math.min(w, Math.ceil(x1 * k)), Y2 = Math.min(h, Math.ceil(h - y0 * k)); gl.uniform4f(U("u"), u[0] ?? 0, u[1] ?? 0, u[2] ?? 0, u[3] ?? 0); gl.uniform4f(U("v"), v[0] ?? 0, v[1] ?? 0, v[2] ?? 0, v[3] ?? 0);
        gl.bindFramebuffer(gl.FRAMEBUFFER, Fa); for (let y = Y; y < Y2; y += 400) { gl.scissor(X, y, X2 - X, Math.min(400, Y2 - y)); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.flush(); } gl.scissor(0, 0, w, h);
        gl.bindFramebuffer(gl.READ_FRAMEBUFFER, Fa); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, Fb); for (let i = 0; i < 3; i++) { gl.readBuffer(all[i]); gl.drawBuffers(all.map((c, j) => (i === j ? c : gl.NONE))); gl.blitFramebuffer(X, Y, X2, Y2, X, Y, X2, Y2, gl.COLOR_BUFFER_BIT, gl.NEAREST); } gl.drawBuffers(all);
      }
      gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.FLOAT, px);
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, gl.createFramebuffer()); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, sum, 0); gl.activeTexture(gl.TEXTURE4); gl.bindTexture(gl.TEXTURE_2D, null);
    const B = prog(ls); gl.useProgram(B); gl.uniform2f(gl.getUniformLocation(B, "res"), w, h); ["a0", "a1", "a2", "pic"].forEach((n, i) => gl.uniform1i(gl.getUniformLocation(B, n), i)); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE);
    for (let i = 0; i < N; i++) { run(B, i); await new Promise((r) => setTimeout(r, 5)); }
    const a = new Float32Array(w * h * 4); gl.readPixels(0, 0, w, h, gl.RGBA, gl.FLOAT, a);
    const o = document.createElement("canvas"); o.width = w; o.height = h; const g = o.getContext("2d"), im = g.createImageData(w, h);
    const tone = (x) => { x = x * expo / N; x = x < 0.62 ? x : 0.62 + 0.38 * Math.tanh((x - 0.62) / 0.38); return 255 * (x <= 0.0031308 ? 12.92 * x : 1.055 * x ** (1 / 2.4) - 0.055); };
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const s = ((h - 1 - y) * w + x) * 4, d = (y * w + x) * 4; for (let k = 0; k < 3; k++) im.data[d + k] = tone(a[s + k]); im.data[d + 3] = 255; }
    g.putImageData(im, 0, 0); const f = document.createElement("canvas"); f.width = W; f.height = W * 2; const q = f.getContext("2d"); q.imageSmoothingQuality = "high"; q.drawImage(o, 0, 0, W, W * 2); if (post) { q.scale(W / 100, W / 100); new Function("return " + post)()(q); }
    return f.toDataURL("image/png");
  }, [[scene].flat().map((s) => ({ at: s.glsl ? s.at : undefined, fs: COMMON + SURF.replace("//SCENE", () => s.glsl ?? s) })), COMMON + LIGHT.replace("//LOOK", () => look), W, N, draw?.toString(), post?.toString(), expo]);
  await save(data, key, name, quality);
}
/** args: [width=1080] [out]. draw(g, K, canvas) paints at twice the size in cqw units. */
export async function paint(key, draw, { quality = 86, name = "scene", h = 200, over = 2 } = {}) {
  const W = Number(argv[0] ?? 1080);
  const data = await page(async ([fn, W, h, over]) => {
    const c = document.createElement("canvas"); c.width = W * over; c.height = Math.round((W * over * h) / 100); const g = c.getContext("2d", { willReadFrequently: true }); g.scale(c.width / 100, c.width / 100); await new Function("return " + fn)()(g, c.width / 100, c);
    const f = document.createElement("canvas"); f.width = W; f.height = Math.round((W * h) / 100); const q = f.getContext("2d"); q.imageSmoothingQuality = "high"; q.drawImage(c, 0, 0, f.width, f.height); return f.toDataURL("image/png");
  }, [draw.toString(), W, h, over]);
  await save(data, key, name, quality);
}
