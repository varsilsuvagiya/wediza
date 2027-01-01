// Drawing kit of the birth cards bb-akshar, bb-limdo, bb-chandrika, bb-kusum, bb-ramtu-ghar and bb-padmak.
// Runs in Chrome, saves webp (or png for a quick look). Units everywhere: cqw of the card, y goes down.
//   paint(draw): canvas 2D, draw(g, helpers). shade(glsl): a fragment shader with "vec4 col(vec2 p)", averaged over n samples.
import { mkdirSync } from "node:fs";
import { dirname } from "node:path";
import { chromium } from "playwright-core";
import sharp from "sharp";

/** Sent to the page as text, so it stands alone. */
function helpers() {
  let s = 7; const R = () => (s = (s * 16807) % 2147483647) / 2147483647, rr = (a, b) => a + (b - a) * R();
  const hash = (i, j) => { const q = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return q - Math.floor(q); };
  const noise = (x, y) => { const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v), m = (p, q, t) => p + (q - p) * t; return m(m(hash(i, j), hash(i + 1, j), a), m(hash(i, j + 1), hash(i + 1, j + 1), a), b); };
  const fbm = (x, y) => noise(x, y) * 0.5 + noise(x * 2.1 + 7, y * 2.1 + 3) * 0.3 + noise(x * 4.3 + 1, y * 4.3 + 9) * 0.2;
  /** Calls f(x, y, d, o) for every pixel: x, y in units, d the bytes, o the offset. */
  const pixels = (g, f) => { const t = g.getTransform(), { width: w, height: h } = g.canvas, im = g.getImageData(0, 0, w, h), d = im.data, k = 100 / g.unit; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) f(x * k, y * k, d, (y * w + x) * 4); g.setTransform(1, 0, 0, 1, 0, 0); g.putImageData(im, 0, 0); g.setTransform(t); };
  /** Multiplies the picture by grain. f(x, y) gives an extra factor. */
  const grain = (g, amount, f) => pixels(g, (x, y, d, o) => { const q = (1 + (R() - 0.5) * amount) * (f ? f(x, y) : 1); d[o] *= q; d[o + 1] *= q; d[o + 2] *= q; });
  return { R, rr, seed: (v) => { s = v; }, noise, fbm, pixels, grain };
}

const GLSL = `#version 300 es
precision highp float; precision highp int; uniform vec2 res; uniform float fr, unit; uniform sampler2D tx; out vec4 O;
float h2(vec2 p){ p=fract(p*vec2(.1031,.1030)); p+=dot(p,p.yx+33.33); return fract((p.x+p.y)*p.x*97.3); }
float n2(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*f*(f*(f*6.-15.)+10.); return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y); }
float fbm(vec2 p){ float a=.5,s=0.; mat2 m=mat2(1.6,1.2,-1.2,1.6); for(int i=0;i<5;i++){ s+=a*n2(p); p=m*p+3.7; a*=.5; } return s; }
mat2 rot(float a){ float c=cos(a),s=sin(a); return mat2(c,-s,s,c); }
float sat(float x){ return clamp(x,0.,1.); }
vec3 hex(int c){ vec3 v=vec3((c>>16)&255,(c>>8)&255,c&255)/255.; return v; }
`;
const MAIN = `
void main(){ vec2 j=vec2(h2(vec2(fr,3.1)),h2(vec2(fr,7.7))); vec2 f=vec2(gl_FragCoord.x-.5,res.y-gl_FragCoord.y-.5)+j; vec4 c=col(f*100./unit); O=vec4(c.rgb*c.a,c.a); }`;

async function save(data, { out, size, quality = 82, alphaQuality = 90 }) {
  mkdirSync(dirname(out), { recursive: true });
  let img = sharp(Buffer.from(data.split(",")[1], "base64")); if (size) img = img.resize(size);
  const i = await (out.endsWith(".png") ? img.png() : img.webp({ quality, alphaQuality, effort: 6, smartSubsample: true })).toFile(out);
  console.log(out, i.width, i.height, Math.round(i.size / 1024) + " KB");
}
async function page(run) {
  const b = await chromium.launch({ channel: "chrome", args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist"] });
  try { const p = await b.newPage(); p.on("console", (m) => console.log(m.text())); p.on("pageerror", (e) => console.log("error", e.message)); return await run(p); } finally { await b.close(); }
}

/** W, H: picture size in px. unit: how many px are 100 units (default W). arg: plain data for draw. */
export async function paint(draw, { W = 1080, H = W * 2, unit = W, arg, ...file } = {}) {
  const data = await page((p) => p.evaluate(([draw, help, W, H, unit, arg]) => {
    const c = document.createElement("canvas"); c.width = W; c.height = H; const g = c.getContext("2d", { willReadFrequently: true }); g.unit = unit; g.scale(unit / 100, unit / 100);
    new Function("return " + draw)()(g, new Function("return " + help)()(), arg); return c.toDataURL("image/png");
  }, [draw.toString(), helpers.toString(), W, H, unit, arg]));
  await save(data, file);
}

/** tex: [draw function, width, height]: a canvas the shader reads as tx (v down). */
export async function shade(scene, { W = 1080, H = W * 2, unit = W, N = 12, tile = 96, tex, arg, ...file } = {}) {
  const data = await page((p) => p.evaluate(async ([fs, W, H, unit, N, help, tex, arg, tile]) => {
    const gl = new OffscreenCanvas(W, H).getContext("webgl2"); gl.getExtension("EXT_color_buffer_float"); gl.getExtension("EXT_float_blend");
    const P = gl.createProgram();
    for (const [t, s] of [[gl.VERTEX_SHADER, "#version 300 es\nvoid main(){ gl_Position=vec4(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.,0,1); }"], [gl.FRAGMENT_SHADER, fs]]) { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); gl.attachShader(P, o); }
    gl.linkProgram(P); if (!gl.getProgramParameter(P, gl.LINK_STATUS)) throw new Error("link " + gl.getProgramInfoLog(P)); gl.useProgram(P);
    if (tex) { const c = document.createElement("canvas"); c.width = tex[1]; c.height = tex[2]; const q = c.getContext("2d", { willReadFrequently: true }); q.unit = tex[1]; q.scale(tex[1] / 100, tex[1] / 100); new Function("return " + tex[0])()(q, new Function("return " + help)()(), arg); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c); gl.generateMipmap(gl.TEXTURE_2D); gl.uniform1i(gl.getUniformLocation(P, "tx"), 1); gl.activeTexture(gl.TEXTURE0); }
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA32F, W, H);
    gl.bindFramebuffer(gl.FRAMEBUFFER, gl.createFramebuffer()); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, gl.getParameter(gl.TEXTURE_BINDING_2D), 0);
    gl.viewport(0, 0, W, H); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.enable(gl.SCISSOR_TEST);
    gl.uniform2f(gl.getUniformLocation(P, "res"), W, H); gl.uniform1f(gl.getUniformLocation(P, "unit"), unit); const fr = gl.getUniformLocation(P, "fr"), one = new Float32Array(4);
    for (let i = 0; i < N; i++, await new Promise((r) => setTimeout(r, 5))) for (let y = 0; y < H; y += tile) for (let x = 0; x < W; x += tile * 4) { gl.scissor(x, y, tile * 4, tile); gl.uniform1f(fr, i); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.readPixels(x, y, 1, 1, gl.RGBA, gl.FLOAT, one); }
    if (gl.isContextLost()) throw new Error("the graphics card gave up: use a smaller tile");
    const a = new Float32Array(W * H * 4); gl.readPixels(0, 0, W, H, gl.RGBA, gl.FLOAT, a);
    const cv = document.createElement("canvas"); cv.width = W; cv.height = H; const g = cv.getContext("2d"), im = g.createImageData(W, H);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const s = ((H - 1 - y) * W + x) * 4, d = (y * W + x) * 4, al = a[s + 3]; for (let k = 0; k < 3; k++) im.data[d + k] = al > 0 ? 255 * a[s + k] / al + Math.random() - 0.5 : 0; im.data[d + 3] = 255 * al / N; }
    g.putImageData(im, 0, 0); return cv.toDataURL("image/png");
  }, [GLSL + scene + MAIN, W, H, unit, N, helpers.toString(), tex && [tex[0].toString(), tex[1], tex[2]], arg, tile]));
  await save(data, file);
}
/** Small quick pictures: "node x.mjs quick <folder>" draws at a third of the size as png. */
export const quick = process.argv[2] === "quick";
export const only = process.argv[quick ? 4 : 2];
export const dest = (key, name) => (quick ? `${process.argv[3]}/${key}-${name}.png` : `public/templates/birthcard/${key}/${name}.webp`);
