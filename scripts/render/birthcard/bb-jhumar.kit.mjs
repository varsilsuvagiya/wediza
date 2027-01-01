// Two drawing tools of the birth cards bb-jhumar, bb-rajkumari, bb-timi and others that import this file (grown from ../bizcard/go-thali.kit.mjs).
//   trace(): path-traces a GLSL distance-field scene in Chrome (light, glass, metal), then removes the grain with colour and normal guides.
//   paint(): runs a canvas 2D drawing. Both save a 1080 px wide webp. Units: cqw; in trace() y goes up (200 = top), in paint() y goes down.
import { mkdir } from "node:fs/promises";
import { dirname } from "node:path";
import { chromium } from "playwright-core";
import sharp from "sharp";

const HEAD = `#version 300 es
precision highp float; precision highp int; precision highp sampler2D;
uniform vec2 res, org; uniform float fr; uniform sampler2D tx;
layout(location=0) out vec4 oL; layout(location=1) out vec4 oA; layout(location=2) out vec4 oN;
uint sd; float rnd(){ sd=sd*747796405u+2891336453u; uint w=((sd>>((sd>>28)+4u))^sd)*277803737u; w=(w>>22)^w; return float(w)/4294967296.; }
vec3 ball(){ float z=rnd()*2.-1.,a=rnd()*6.2832; return vec3(sqrt(1.-z*z)*vec2(cos(a),sin(a)),z); }
float h1(float n){ return fract(sin(n*91.7)*43758.5453); }
float h2(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
float h3(vec3 p){ p=fract(p*.1031); p+=dot(p,p.zyx+31.32); return fract((p.x+p.y)*p.z); }
float n2(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+1.),f.x),f.y); }
float n3(vec3 p){ vec3 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+1.),f.x),f.y),f.z); }
float fbm(vec3 p){ return .5*n3(p)+.25*n3(p*2.03+7.)+.125*n3(p*4.1+3.)+.0625*n3(p*8.3+9.); }
float fb2(vec2 p){ return .5*n2(p)+.25*n2(p*2.03+7.)+.125*n2(p*4.1+3.)+.0625*n2(p*8.3+9.); }
mat2 rot(float a){ float c=cos(a),s=sin(a); return mat2(c,-s,s,c); }
float smin(float a,float b,float k){ float h=max(k-abs(a-b),0.)/k; return min(a,b)-h*h*k*.25; }
float smax(float a,float b,float k){ return -smin(-a,-b,k); }
float cap(vec3 p,vec3 a,vec3 b,float r){ vec3 q=p-a,d=b-a; return length(q-d*clamp(dot(q,d)/dot(d,d),0.,1.))-r; }
float ell(vec3 p,vec3 r){ float k=length(p/r); return k*(k-1.)/max(length(p/(r*r)),1e-4); }
float box(vec3 p,vec3 s,float b){ vec3 d=abs(p)-s+b; return length(max(d,0.))+min(max(d.x,max(d.y,d.z)),0.)-b; }
float cyl(float r,float h,float R,float H,float b){ vec2 d=vec2(r-R,abs(h)-H)+b; return min(max(d.x,d.y),0.)+length(max(d,0.))-b; } // r = distance from the axis, h = along it
float seg2(vec2 p,vec2 a,vec2 b){ vec2 q=p-a,d=b-a; return length(q-d*clamp(dot(q,d)/dot(d,d),0.,1.)); }
struct M { vec3 c; float r; float k; vec3 e; }; // colour, roughness, mirror part (1 = metal, 2 = clear glass), glow
int id; bool SH; void U(inout float d,float e,int i){ if(e<d){ d=e; id=i; } }
`;
const TAIL = `
#ifndef LMAX
#define LMAX 5.
#endif
vec3 nor(vec3 p){ vec3 n=vec3(0); for(int i=0;i<4;i++){ vec3 e=.5773*(2.*vec3((((i+3)>>1)&1),((i>>1)&1),(i&1))-1.); n+=e*map(p+e*EPS*2.); } return normalize(n); }
float march(vec3 o,vec3 d,float mx,int st,float sg){ float t=0.; for(int i=0;i<st;i++){ float h=map(o+d*t)*sg; if(h<EPS*.5) return t; t+=h; if(t>mx) return -1.; } return st>90?t:-1.; }
bool dark(vec3 o,vec3 d,float mx){ SH=true; float t=march(o,d,mx,64,1.); SH=false; return t>=0.; }
void main(){
  sd=uint(gl_FragCoord.x)*1973u+uint(gl_FragCoord.y)*9277u+uint(fr)*26699u+1u; rnd(); rnd(); SH=false;
  vec2 px=(gl_FragCoord.xy-.5+vec2(rnd(),rnd())+(vec2(rnd(),rnd())-.5)*.6)/res*WH;
  vec3 o,d; cam(px,o,d); vec3 T=vec3(1),L=vec3(0),A=vec3(1),N=vec3(0); float sg=1.; bool first=true;
  for(int b=0;b<BOUNCES;b++){
    float t=march(o,d,FAR,b==0?STEPS:90,sg);
    if(t<0.){ if(b>0||!CUT) L+=T*sky(d,b); break; }
    vec3 p=o+d*t; map(p); int m0=id; vec3 n=nor(p); M m=mat(m0,p,n); n=normalize(n); if(dot(n,d)>0.) n=-n;
    L+=T*m.e;
    if(first){ A=max(m.c,.04); N=n; first=false; }
    if(m.k>1.5){ // glass
      float e=sg>0.?1./1.45:1.45, c=dot(n,-d); vec3 q=refract(d,n,e); float F=.034+.966*pow(1.-c,5.);
      if(dot(q,q)<.5||rnd()<F){ d=reflect(d,n); o=p+n*EPS*4.; } else { if(sg>0.) T*=m.c; d=q; o=p-n*EPS*4.; sg=-sg; }
      continue;
    }
    float F=m.k>.9?1.:m.k>0.?m.k+(1.-m.k)*pow(1.-clamp(dot(n,-d),0.,1.),5.)*(1.-m.r):0.;
    float pr=F>=1.?1.:F>0.?max(F,b==0?.4:.15):0.;
    if(rnd()<pr){ T*=F/pr; d=normalize(reflect(d,n)+m.r*m.r*ball()); if(dot(d,n)<0.) d=reflect(d,n); if(m.k>.9) T*=m.c; }
    else { T*=m.c*(1.-F)/(1.-pr);
#ifdef LPOS
      vec3 g=LPOS+LR*ball()-p; float D=length(g),c=dot(n,g)/D; if(c>0.&&!dark(p+n*EPS*4.,g/D,D-1.)) L+=T*LCOL*c/(D*D);
#endif
      vec3 l=normalize(SUN+SUNR*ball()); float s=dot(n,l); if(s>0.&&SUNC.x>0.&&!dark(p+n*EPS*4.,l,FAR)) L+=T*SUNC*s*gobo(p,l);
      d=normalize(n+ball()*.999); }
    o=p+n*EPS*4.;
  }
  oL=vec4(min(L,vec3(LMAX)),1); oA=vec4(A,1); oN=vec4(N,first?0.:1.);
}`;
// Edge-stopping blur in five growing steps; works on light only (colour divided out), so patterns stay sharp.
const BLUR = `#version 300 es
precision highp float; uniform sampler2D a,b,c; uniform float st,sl; uniform int io; out vec4 O;
void main(){ ivec2 p=ivec2(gl_FragCoord.xy), R=textureSize(a,0); vec3 A=texelFetch(b,p,0).rgb,N=texelFetch(c,p,0).rgb,C=texelFetch(a,p,0).rgb;
  if(io==0){ O=vec4(C/A,1); return; } if(io==2){ O=vec4(C*A,1); return; }
  vec3 s=vec3(0); float w=0.,l0=sqrt(dot(C,vec3(.3,.6,.1))); float k[3]=float[3](.375,.25,.0625);
  for(int j=-2;j<=2;j++) for(int i=-2;i<=2;i++){ ivec2 q=p+ivec2(i,j)*int(st); if(q.x<0||q.y<0||q.x>=R.x||q.y>=R.y) continue;
    vec3 D=texelFetch(a,q,0).rgb,dn=texelFetch(c,q,0).rgb-N,da=texelFetch(b,q,0).rgb-A; float l=sqrt(dot(D,vec3(.3,.6,.1)))-l0;
    float e=k[abs(i)]*k[abs(j)]*exp(-dot(dn,dn)*40.-dot(da,da)*60.-l*l/(sl*sl)); s+=D*e; w+=e; }
  O=vec4(s/w,1); }`;

async function shot(fn, arg, { out, quality, sharpen, px = 1080, h = 2160, cut = false }) {
  const browser = await chromium.launch({ channel: "chrome", args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist"] });
  try {
    const page = await browser.newPage();
    page.on("console", (m) => console.log(m.text())); page.on("pageerror", (e) => console.log("error", e.message));
    const t = Date.now(), data = await page.evaluate(fn, arg);
    await mkdir(dirname(out), { recursive: true });
    let img = sharp(Buffer.from(data.split(",")[1], "base64")); if (!cut) img = img.removeAlpha();
    if (!out.endsWith(".png")) img = img.resize(px, h, { kernel: "lanczos3" }); else img = img.resize(540);
    if (sharpen) img = img.sharpen({ sigma: 0.8, m1: 0.2, m2: 1.2 });
    const info = await (out.endsWith(".png") ? img.png() : img.webp({ quality, effort: 6, smartSubsample: true })).toFile(out);
    console.log(out, info.width, info.height, Math.round(info.size / 1024) + " KB", Math.round((Date.now() - t) / 1000) + " s");
  } finally { await browser.close(); }
}

/** tex(g, w, h) paints a picture the scene can read as tx (colour); post(g) draws on the finished picture in cqw. Command line: [width] [samples] [out]. */
export async function trace(key, scene, { exposure = 1, tex = null, post = null, quality = 84, grain = 0.5, argv = process.argv.slice(2), w = 756, n = 40, name = "scene", size = [100, 200], cut = false, px = 1080 } = {}) {
  const [W = w, N = n, out = `public/templates/birthcard/${key}/${name}.webp`] = argv;
  await shot(async ([fs, blur, W, N, exposure, tex, post, grain, size, cut]) => {
    const H = Math.round((W * size[1]) / size[0]), cv = new OffscreenCanvas(W, H), gl = cv.getContext("webgl2"); gl.getExtension("EXT_color_buffer_float"); gl.getExtension("EXT_float_blend");
    const prog = (f) => { const P = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, "#version 300 es\nvoid main(){ gl_Position=vec4(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.,0,1); }"], [gl.FRAGMENT_SHADER, f]]) { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); gl.attachShader(P, o); } gl.linkProgram(P); if (!gl.getProgramParameter(P, gl.LINK_STATUS)) throw new Error("link " + gl.getProgramInfoLog(P)); return P; };
    const make = () => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA32F, W, H); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST); return t; };
    const into = (...ts) => { const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); ts.forEach((t, i) => gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0 + i, gl.TEXTURE_2D, t, 0)); gl.drawBuffers(ts.map((_, i) => gl.COLOR_ATTACHMENT0 + i)); return f; };
    const P = prog(fs), T = [make(), make(), make()], F = into(...T), u = (p, n) => gl.getUniformLocation(p, n); gl.useProgram(P);
    if (tex) { const c = new OffscreenCanvas(2048, 4096), g = c.getContext("2d"); new Function("return " + tex)()(g, 2048, 4096); const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE5); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.SRGB8_ALPHA8, gl.RGBA, gl.UNSIGNED_BYTE, c); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.uniform1i(u(P, "tx"), 5); gl.activeTexture(gl.TEXTURE0); }
    gl.viewport(0, 0, W, H); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.enable(gl.SCISSOR_TEST); gl.uniform2f(u(P, "res"), W, H);
    const fr = u(P, "fr"), one = new Float32Array(4), S = 96;
    for (let i = 0; i < N; i++, await new Promise((r) => setTimeout(r, 8))) for (let y = 0; y < H; y += S) { gl.scissor(0, y, W, S); gl.uniform1f(fr, i); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.readPixels(0, y, 1, 1, gl.RGBA, gl.FLOAT, one); }
    gl.disable(gl.SCISSOR_TEST); gl.disable(gl.BLEND);
    const cov = new Float32Array(W * H * 4); if (cut) { into(T[2]); gl.readPixels(0, 0, W, H, gl.RGBA, gl.FLOAT, cov); }
    // mean of the samples, then the blur
    const div = prog("#version 300 es\nprecision highp float; uniform sampler2D a; out vec4 O; void main(){ vec4 c=texelFetch(a,ivec2(gl_FragCoord.xy),0); O=vec4(c.rgb/max(c.a,.001),1); }"), m = T.map((t) => { const q = make(); into(q); gl.useProgram(div); gl.bindTexture(gl.TEXTURE_2D, t); gl.drawArrays(gl.TRIANGLES, 0, 3); return q; });
    const B = prog(blur), x = [make(), make()], fx = x.map((t) => into(t)); gl.useProgram(B); gl.uniform1i(u(B, "b"), 1); gl.uniform1i(u(B, "c"), 2); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, m[1]); gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, m[2]); gl.activeTexture(gl.TEXTURE0);
    let cur = m[0], k = 0; const run = (io, st = 1, sl = 1) => { gl.bindFramebuffer(gl.FRAMEBUFFER, fx[k]); gl.bindTexture(gl.TEXTURE_2D, cur); gl.uniform1i(u(B, "io"), io); gl.uniform1f(u(B, "st"), st); gl.uniform1f(u(B, "sl"), sl); gl.drawArrays(gl.TRIANGLES, 0, 3); cur = x[k]; k = 1 - k; };
    run(0); const q = (grain * 1.6) / Math.sqrt(N); run(1, 1, q); run(1, 2, q * 0.6); run(1, 4, q * 0.35); run(1, 8, q * 0.2); run(2);
    const a = new Float32Array(W * H * 4); gl.readPixels(0, 0, W, H, gl.RGBA, gl.FLOAT, a);
    const c = document.createElement("canvas"); c.width = W; c.height = H; const g = c.getContext("2d"), im = g.createImageData(W, H);
    const tone = (v) => { v *= exposure; v = v < 0.6 ? v : 0.6 + 0.4 * Math.tanh((v - 0.6) / 0.4); return 255 * (v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055) + Math.random() - 0.5; };
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const s = ((H - 1 - y) * W + x) * 4, d = (y * W + x) * 4; for (let k = 0; k < 3; k++) im.data[d + k] = tone(a[s + k] / (cut ? Math.max(cov[s + 3] / N, 0.02) : 1)); im.data[d + 3] = cut ? Math.round((255 * cov[s + 3]) / N) : 255; }
    g.putImageData(im, 0, 0); if (post) { g.scale(W / size[0], W / size[0]); new Function("return " + post)()(g); }
    return c.toDataURL("image/png");
  }, [HEAD + `const vec2 WH=vec2(${size.map((v) => v.toFixed(3))}); const bool CUT=${cut};\n` + scene + TAIL, BLUR, Number(W), Number(N), exposure, tex?.toString(), post?.toString(), grain, size, cut], { out, quality, px, h: Math.round((px * size[1]) / size[0]), cut, sharpen: !out.endsWith(".png") });
}

/** draw(g, K) paints in cqw on a canvas of 100K x 200K pixels. Command line: [K] [out]. */
export async function paint(key, draw, { k = 16, quality = 86, argv = process.argv.slice(2), name = "scene", size = [100, 200], cut = false, px = 1080, pics = {} } = {}) {
  const [K = k, out = `public/templates/birthcard/${key}/${name}.webp`] = argv;
  await shot(async ([fn, K, size, pics]) => { const im = {}; for (const [n, src] of Object.entries(pics)) { im[n] = new Image(); im[n].src = src; await im[n].decode(); } const c = document.createElement("canvas"); c.width = size[0] * K; c.height = size[1] * K; const g = c.getContext("2d", { willReadFrequently: true }); g.scale(K, K); g.lineCap = g.lineJoin = "round"; await new Function("return " + fn)()(g, K, im); return c.toDataURL("image/png"); }, [draw.toString(), Number(K), size, pics], { out, quality, px, h: Math.round((px * size[1]) / size[0]), cut });
}
