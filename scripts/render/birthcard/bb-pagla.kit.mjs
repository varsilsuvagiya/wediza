// Drawing kit of the birth cards bb-pagla, bb-sasli, bb-rui, bb-savaari, bb-dori, bb-meghdhanush and bb-udaan.
// Runs in Chrome, saves webp (or png for a quick look).
//   trace(): path-traces a GLSL distance-field scene. paint(): canvas 2D. mesh(): three.js scene with many averaged lights (bb-pagla.kit3.js).
// Units everywhere: cqw of the card. In GLSL y goes up (200 = top of the card), on a canvas y goes down.
import { mkdirSync, readFileSync } from "node:fs";
import { dirname } from "node:path";
import { chromium } from "playwright-core";
import sharp from "sharp";

const HEAD = `#version 300 es
precision highp float; precision highp int;
uniform vec2 res; uniform float fr; uniform sampler2D tx; out vec4 O;
uint sd; float rnd(){ sd=sd*747796405u+2891336453u; uint w=((sd>>((sd>>28)+4u))^sd)*277803737u; w=(w>>22)^w; return float(w)/4294967296.; }
float h1(float n){ return fract(sin(n*91.7)*43758.5453); }
float h2(vec2 p){ p=fract(p*vec2(.1031,.1030)); p+=dot(p,p.yx+33.33); return fract((p.x+p.y)*p.x*97.3); }
float h3(vec3 p){ p=fract(p*.1031); p+=dot(p,p.zyx+31.32); return fract((p.x+p.y)*p.z); }
float n3(vec3 p){ vec3 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); vec2 e=vec2(0,1);
  return mix(mix(mix(h3(i),h3(i+e.yxx),f.x),mix(h3(i+e.xyx),h3(i+e.yyx),f.x),f.y),mix(mix(h3(i+e.xxy),h3(i+e.yxy),f.x),mix(h3(i+e.xyy),h3(i+e.yyy),f.x),f.y),f.z); }
float fbm(vec3 p){ return .5*n3(p)+.25*n3(p*2.03+7.)+.125*n3(p*4.1+3.)+.0625*n3(p*8.3+9.); }
float smin(float a,float b,float k){ float h=max(k-abs(a-b),0.)/k; return min(a,b)-h*h*k*.25; }
mat2 rot(float a){ float c=cos(a),s=sin(a); return mat2(c,-s,s,c); }
vec3 rs(){ float z=rnd()*2.-1.,a=rnd()*6.2832; return vec3(sqrt(1.-z*z)*vec2(cos(a),sin(a)),z); }
float cap(vec3 p,vec3 a,vec3 b,float r){ vec3 q=p-a,d=b-a; return length(q-d*clamp(dot(q,d)/dot(d,d),0.,1.))-r; }
float cyl(vec3 p,float r,float h,float b){ vec2 d=vec2(length(p.xz)-r,abs(p.y)-h)+b; return min(max(d.x,d.y),0.)+length(max(d,0.))-b; }
float box(vec3 p,vec3 s,float b){ vec3 d=abs(p)-s+b; return length(max(d,0.))+min(max(d.x,max(d.y,d.z)),0.)-b; }
float tor(vec3 p,float R,float r){ return length(vec2(length(p.xy)-R,p.z))-r; }
struct M { vec3 c; float r; float k; vec3 e; }; // colour, roughness, mirror part (1 = metal), glow
int id; void U(inout float d,float e,int i){ if(e<d){ d=e; id=i; } }
`;
// pick(e): a random point on the lamps, e = its strength. env(d, b): what a ray sees when it leaves the scene after b bounces.
const TAIL = `
vec3 nor(vec3 p){ vec3 n=vec3(0); for(int i=0;i<4;i++){ vec3 e=.5773*(2.*vec3((((i+3)>>1)&1),((i>>1)&1),(i&1))-1.); n+=e*map(p+e*EPS*2.); } return normalize(n); }
float march(vec3 ro,vec3 rd,float mx,int st){ float t=0.; for(int i=0;i<st;i++){ float d=map(ro+rd*t); if(d<EPS*.5) return t; t+=d; if(t>mx) return -1.; } return st>100?t:-1.; }
void main(){
  sd=uint(gl_FragCoord.x)*1973u+uint(gl_FragCoord.y)*9277u+uint(fr)*26699u+1u; rnd(); rnd();
  vec2 px=(gl_FragCoord.xy+vec2(rnd(),rnd()))/res*vec2(100,200);
  vec3 ro=EYE, rd=normalize(vec3(px,0)-ro), T=vec3(1), L=vec3(0);
  for(int b=0;b<BOUNCES;b++){
    float t=march(ro,rd,FAR,b==0?200:90);
    if(t<0.){ L+=min(T*env(rd,b),vec3(b>0?CLAMP*.3:99.)); break; }
    vec3 p=ro+rd*t; map(p); int m0=id; vec3 n=nor(p); if(dot(n,rd)>0.) n=-n;
    M m=mat(m0,p,n); L+=min(T*m.e,vec3(b>0?CLAMP*.3:99.)); n=normalize(n);
    float F=m.k>.9?1.:m.k>0.?m.k+(1.-m.k)*pow(1.-clamp(dot(n,-rd),0.,1.),5.)*(1.-m.r):0.;
    if(rnd()<F){ rd=normalize(reflect(rd,n)+m.r*m.r*rs()); if(dot(rd,n)<0.) rd=reflect(rd,n); if(m.k>.9) T*=m.c; }
    else { T*=m.c; vec3 e,g=pick(e)-p; float D=length(g),c=dot(n,g)/D;
      if(c>0.&&march(p+n*EPS*4.,g/D,D-.6,70)<0.) L+=min(T*e*c/(D*D),vec3(b>0?CLAMP*.3:99.));
      vec3 l=normalize(SUN+SUNR*rs()); c=dot(n,l); if(c>0.&&SUNC.x>0.&&march(p+n*EPS*4.,l,FAR,80)<0.) L+=T*SUNC*c;
      rd=normalize(n+rs()*.999); }
    ro=p+n*EPS*4.;
  }
  O=vec4(min(L,vec3(CLAMP)),1);
}`;

const chrome = () => chromium.launch({ channel: "chrome", args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist"] });
export const argv = (W, N) => ({ W: Number(process.argv[2] ?? W), N: Number(process.argv[3] ?? N), out: process.argv[4] });

/** Helpers every canvas function gets as its second argument. Sent to the page as text, so it stands alone. */
function helpers() {
  let s = 7; const R = () => (s = (s * 16807) % 2147483647) / 2147483647, rr = (a, b) => a + (b - a) * R();
  const hash = (i, j) => { const q = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return q - Math.floor(q); };
  const noise = (x, y) => { const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v), m = (p, q, t) => p + (q - p) * t; return m(m(hash(i, j), hash(i + 1, j), a), m(hash(i, j + 1), hash(i + 1, j + 1), a), b); };
  const fbm = (x, y) => noise(x, y) * 0.5 + noise(x * 2.1 + 7, y * 2.1 + 3) * 0.3 + noise(x * 4.3 + 1, y * 4.3 + 9) * 0.2;
  const glow = (g, x, y, r, c, a) => { const f = g.createRadialGradient(x, y, 0, x, y, r); f.addColorStop(0, `rgba(${c},${a})`); f.addColorStop(0.25, `rgba(${c},${a * 0.34})`); f.addColorStop(0.55, `rgba(${c},${a * 0.08})`); f.addColorStop(1, `rgba(${c},0)`); g.fillStyle = f; g.fillRect(x - r, y - r, 2 * r, 2 * r); };
  /** Multiplies the picture by fine paper or paint grain. f(x, y) in px gives an extra factor. */
  const grain = (g, amount, f) => { const t = g.getTransform(), { width: w, height: h } = g.canvas, im = g.getImageData(0, 0, w, h), d = im.data, k = w / 1080; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const q = (1 + (R() - 0.5) * amount) * (f ? f(x / k, y / k) : 1), o = (y * w + x) * 4; d[o] *= q; d[o + 1] *= q; d[o + 2] *= q; } g.setTransform(1, 0, 0, 1, 0, 0); g.putImageData(im, 0, 0); g.setTransform(t); };
  const bloom = (g, px, a, cut = 0.6) => { const c = g.canvas, k = c.width / 1080, b = new OffscreenCanvas(c.width >> 2, c.height >> 2), q = b.getContext("2d"), t = g.getTransform(); q.filter = `brightness(${1 / cut}) contrast(2.2) brightness(.8)`; q.drawImage(c, 0, 0, b.width, b.height); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = "lighter"; g.globalAlpha = a; g.filter = `blur(${px * k}px)`; g.drawImage(b, 0, 0, c.width, c.height); g.restore(); g.setTransform(t); };
  return { R, rr, seed: (v) => { s = v; }, noise, fbm, glow, grain, bloom };
}

async function save(key, data, { out, size, quality = 82, name = "scene" }) {
  out ??= `public/templates/birthcard/${key}/${name}.webp`; mkdirSync(dirname(out), { recursive: true });
  let img = sharp(Buffer.from(data.split(",")[1], "base64")); const png = out.endsWith(".png");
  if (!png && size) img = img.resize(size);
  const i = await (png ? img.png() : img.webp({ quality, effort: 6, smartSubsample: true })).toFile(out);
  console.log(out, i.width, i.height, Math.round(i.size / 1024) + " KB");
}
async function page(run) {
  const b = await chrome();
  try { const p = await b.newPage(); p.on("console", (m) => console.log(m.text())); p.on("pageerror", (e) => console.log("error", e.message)); return await run(p); } finally { await b.close(); }
}

/** tex: [function (g, helpers), width, height]: a canvas the scene reads as texture tx (v up). post(g, helpers) draws on the finished picture. */
export async function trace(key, scene, { W = 900, N = 60, H = W * 2, exposure = 1, tex, post, clamp = 6, soft = 0.42, ...file } = {}) {
  const data = await page((p) => p.evaluate(async ([fs, W, H, N, exposure, help, tex, post, soft]) => {
    const K = new Function("return " + help)()();
    const gl = new OffscreenCanvas(W, H).getContext("webgl2"); gl.getExtension("EXT_color_buffer_float"); gl.getExtension("EXT_float_blend"); gl.getExtension("OES_texture_float_linear");
    const P = gl.createProgram();
    for (const [t, s] of [[gl.VERTEX_SHADER, "#version 300 es\nvoid main(){ gl_Position=vec4(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.,0,1); }"], [gl.FRAGMENT_SHADER, fs]]) { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); gl.attachShader(P, o); }
    gl.linkProgram(P); if (!gl.getProgramParameter(P, gl.LINK_STATUS)) throw new Error("link " + gl.getProgramInfoLog(P)); gl.useProgram(P);
    if (tex) { const c = new OffscreenCanvas(tex[1], tex[2]); new Function("return " + tex[0])()(c.getContext("2d"), K); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.uniform1i(gl.getUniformLocation(P, "tx"), 1); gl.activeTexture(gl.TEXTURE0); }
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA32F, W, H);
    gl.bindFramebuffer(gl.FRAMEBUFFER, gl.createFramebuffer()); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, gl.getParameter(gl.TEXTURE_BINDING_2D), 0);
    gl.viewport(0, 0, W, H); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.enable(gl.SCISSOR_TEST);
    gl.uniform2f(gl.getUniformLocation(P, "res"), W, H); const fr = gl.getUniformLocation(P, "fr"), one = new Float32Array(4);
    for (let i = 0; i < N; i++, await new Promise((r) => setTimeout(r, 10))) for (let y = 0; y < H; y += 48) { gl.scissor(0, y, W, 48); gl.uniform1f(fr, i); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.readPixels(0, y, 1, 1, gl.RGBA, gl.FLOAT, one); }
    const a = new Float32Array(W * H * 4); gl.readPixels(0, 0, W, H, gl.RGBA, gl.FLOAT, a);
    for (let i = 0; i < a.length; i++) a[i] = Math.sqrt(a[i] / N); // a small edge-keeping blur takes out the last grain
    const b = a.slice(), r = 2, q = -1 / (2 * (soft / Math.sqrt(N)) ** 2);
    for (let y = r; y < H - r; y++) for (let x = r; x < W - r; x++) { const o = (y * W + x) * 4; let c0 = 0, c1 = 0, c2 = 0, w = 0; for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) { const e = o + (j * W + i) * 4, k = Math.exp(((b[e] - b[o]) ** 2 + (b[e + 1] - b[o + 1]) ** 2 + (b[e + 2] - b[o + 2]) ** 2) * q - (i * i + j * j) * 0.15); c0 += b[e] * k; c1 += b[e + 1] * k; c2 += b[e + 2] * k; w += k; } a[o] = c0 / w; a[o + 1] = c1 / w; a[o + 2] = c2 / w; }
    const cv = document.createElement("canvas"); cv.width = W; cv.height = H; const g = cv.getContext("2d"), im = g.createImageData(W, H);
    const tone = (x) => { x *= x * exposure; x = x < 0.6 ? x : 0.6 + 0.4 * Math.tanh((x - 0.6) / 0.4); return 255 * (x <= 0.0031308 ? 12.92 * x : 1.055 * x ** (1 / 2.4) - 0.055) + Math.random() - 0.5; };
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const s = ((H - 1 - y) * W + x) * 4, d = (y * W + x) * 4; for (let k = 0; k < 3; k++) im.data[d + k] = tone(a[s + k]); im.data[d + 3] = 255; }
    g.putImageData(im, 0, 0); g.scale(W / 100, W / 100); if (post) new Function("return " + post)()(g, K);
    return cv.toDataURL("image/png");
  }, [HEAD + `#define CLAMP ${clamp.toFixed(1)}\n` + scene + TAIL, W, H, N, exposure, helpers.toString(), tex && [tex[0].toString(), tex[1], tex[2]], post?.toString(), soft]));
  await save(key, data, file);
}

/** draw(g, helpers, W): the card is 100 x 200 units. */
export async function paint(key, draw, { W = 1080, H = W * 2, ...file } = {}) {
  const data = await page((p) => p.evaluate(([draw, help, W, H]) => { const c = document.createElement("canvas"); c.width = W; c.height = H; const g = c.getContext("2d", { willReadFrequently: true }); g.scale(W / 100, W / 100); new Function("return " + draw)()(g, new Function("return " + help)()(), W); return c.toDataURL("image/png"); }, [draw.toString(), helpers.toString(), W, H]));
  await save(key, data, file);
}

/** Runs draw(W, N) of scripts/render/birthcard/<key>.scene.js, which builds a three.js scene with bb-pagla.kit3.js. */
export async function mesh(key, { W = 1080, N = 64, scene = key, part, ...file } = {}) {
  const js = { "/three.module.js": "node_modules/three/build/three.module.js", "/three.core.js": "node_modules/three/build/three.core.js", "/kit.js": "scripts/render/birthcard/bb-pagla.kit3.js", "/scene.js": `scripts/render/birthcard/${scene}.scene.js` };
  const data = await page(async (p) => {
    await p.route("http://art.local/**", (r) => { const f = js[new URL(r.request().url()).pathname]; return r.fulfill(f ? { contentType: "text/javascript", body: readFileSync(f, "utf8") } : { contentType: "text/html", body: '<script type="importmap">{"imports":{"three":"/three.module.js","kit":"/kit.js"}}</script>' }); });
    await p.goto("http://art.local/");
    return p.evaluate(async ([W, N, part]) => (await import("/scene.js")).draw(W, N, part), [W, N, part]);
  });
  await save(key, data, file);
}
