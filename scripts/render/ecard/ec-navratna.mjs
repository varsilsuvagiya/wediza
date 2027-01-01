// Draws the art of the eCard "Navratna": nine ray-traced stones set in an art-deco frame of gold and black enamel.
//   node scripts/render/ecard/ec-navratna.mjs [pixels per cqw = 12.9]
// Step 1 (here): WebGL2 in Chrome traces light through each stone (real facet planes, refraction, colour absorption).
// Step 2 (ec-navratna.py): metal relief, enamel, engraved ground, shadows, webp.
import { spawnSync } from "node:child_process";
import { writeFileSync, mkdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright-core";

const K = Number(process.argv[2] ?? 12.9);
const dir = join(tmpdir(), "ec-navratna"); mkdirSync(dir, { recursive: true });
const rad = Math.PI / 180;

/** Step cut (octagon a x b, corner cut c): rows of facets parallel to the girdle. Each row is [inset where it ends, tilt]. */
function stepCut(a, b, c, crown, pavilion, g = 0.03) {
  const dirs = [0, 45, 90, 135, 180, 225, 270, 315].map((t, i) => [Math.cos(t * rad), Math.sin(t * rad), i % 2 ? (a + b - c) / Math.SQRT2 : i % 4 ? b : a]);
  const P = dirs.map(([x, y, D]) => [x, y, 0, D]);
  for (const [rows, up] of [[crown, 1], [pavilion, -1]]) {
    let inset = 0, z = g;
    for (const [end, tilt] of rows) {
      const s = Math.sin(tilt * rad), k = Math.cos(tilt * rad);
      dirs.forEach(([x, y, D], i) => { const j = up < 0 ? 0.012 * Math.sin(i * 5.1 + end * 31) : 0; P.push([s * x, s * y, up * k + j * k, s * (D - inset) + k * z]); });
      z += (end - inset) * Math.tan(tilt * rad); inset = end;
    }
    if (up > 0) P.push([0, 0, 1, z]);
  }
  return P;
}
/** Brilliant cut, stretched to a x b. */
function brilliant(a, b, table = 0.56, pav = 41.5) {
  const P = [], g = 0.022, top = (1 - table) * Math.tan(35 * rad) + g;
  const add = (az, tilt, r, z, up) => { const n = [Math.sin(tilt * rad) * Math.cos(az * rad), Math.sin(tilt * rad) * Math.sin(az * rad), up * Math.cos(tilt * rad)];
    P.push([n[0], n[1], n[2], n[0] * Math.cos(az * rad) * r + n[1] * Math.sin(az * rad) * r + n[2] * z]); };
  P.push([0, 0, 1, top]);
  for (let k = 0; k < 8; k++) { const t = k * 45 + 22.5; add(t, 35, 1, g, 1); add(t + 22.5, 21, table * Math.cos(22.5 * rad), top, 1); add(t, pav, 1, -g, -1); }
  for (let k = 0; k < 16; k++) { const t = k * 22.5 + 11.25, c = Math.cos(11.25 * rad); add(t, 41.5, c, g, 1); add(t, pav + 1.8, c, -g, -1); add(t, 90, c, 0, 1); }
  return P.map(([x, y, z, d]) => { const n = [x / a, y / b, z], l = Math.hypot(...n); return [n[0] / l, n[1] / l, n[2] / l, d / l]; });
}

// Size in cqw (half width, half height), absorption per unit of depth, refraction index, dispersion.
const stones = {
  ruby:     { w: 31.4, h: 41, planes: stepCut(1, 1.3057, 0.42, [[0.07, 46], [0.15, 37], [0.235, 27]], [[0.2, 58], [0.42, 50], [0.68, 44], [1, 39]]), abs: [0.05, 2.7, 2.35], ior: 1.765, disp: 0.012, gain: 2.7 },
  emerald:  { w: 5.5, h: 6.3, planes: stepCut(1, 1.145, 0.5, [[0.13, 45], [0.26, 35], [0.36, 26]], [[0.28, 56], [0.58, 47], [1, 41]]), abs: [2.1, 0.20, 0.95], ior: 1.58, disp: 0.01, gain: 1.9 },
  yellow:   { w: 7.6, h: 6.2, planes: brilliant(1, 0.816), abs: [0.0, 0.34, 1.75], ior: 1.765, disp: 0.014, gain: 3.6 },
  diamond:  { w: 4.6, h: 6.4, planes: brilliant(1, 1.391, 0.56, 40.8), abs: [0.02, 0.012, 0.005], ior: 2.417, disp: 0.04, gain: 2.3 },
  sapphire: { w: 4.6, h: 6.4, planes: brilliant(1, 1.391), abs: [1.6, 0.85, 0.06], ior: 1.768, disp: 0.014, gain: 3.0 },
  hessonite:{ w: 5.9, h: 5.9, planes: brilliant(1, 1), abs: [0.02, 0.72, 2.4], ior: 1.74, disp: 0.02, gain: 3.6 },
  pearl:    { w: 5.9, h: 5.9, kind: 1 },
  coral:    { w: 7.6, h: 6.2, kind: 2 },
  catseye:  { w: 5.5, h: 6.3, kind: 3 },
};

const frag = `#version 300 es
precision highp float; precision highp int;
uniform vec4 P[64]; uniform int N, kind; uniform vec2 res, off; uniform vec3 ab; uniform float ior, disp, gain, asp, ext; out vec4 o;
float box(vec2 p, vec2 c, vec2 s, float e){ vec2 q=abs(p-c)-s; return smoothstep(e,-e,max(q.x,q.y)); }
// The room: a window up left, strip lights, a warm wall on the right, the viewer's own dark shape overhead.
vec3 env(vec3 d){
  if(d.z<0.){ return vec3(.030,.024,.020)*(1.+d.z*.5); }
  vec2 p=d.xy/(d.z+.35);
  float r=length(p); vec3 c=vec3(.11,.115,.125)*(1.-.5*smoothstep(0.,2.2,r));
  c+=vec3(3.3,3.4,3.55)*box(p,vec2(-.95,1.0),vec2(.42,.34),.05);
  c+=vec3(3.0,3.0,3.0)*box(p,vec2(-.05,1.42),vec2(.30,.13),.04);
  c+=vec3(1.9,1.8,1.65)*box(p,vec2(1.3,.35),vec2(.16,.62),.05);
  c+=vec3(1.5,1.45,1.35)*box(p,vec2(.5,-1.25),vec2(.55,.13),.05);
  c+=vec3(1.25,1.3,1.4)*box(p,vec2(-1.55,-.5),vec2(.15,.5),.05);
  c+=vec3(.8)*box(p,vec2(.34,.5),vec2(.10,.16),.04)+vec3(.7)*box(p,vec2(-.42,-.40),vec2(.13,.10),.04);
  c*=mix(.25,1.,smoothstep(.10,.30,r)); return c; }
float fres(float c1,float n1,float n2){ float s2=n1*n1/(n2*n2)*(1.-c1*c1); if(s2>=1.) return 1.; float c2=sqrt(1.-s2);
  float a=(n1*c1-n2*c2)/(n1*c1+n2*c2), b=(n1*c2-n2*c1)/(n1*c2+n2*c1); return .5*(a*a+b*b); }
vec4 facet(vec2 uv){
  vec3 eye=vec3(.25,.45,8.), q=vec3(uv,.0), d=normalize(q-eye); float t0=-1e9,t1=1e9; int hit=-1;
  for(int i=0;i<N;i++){ float dn=dot(P[i].xyz,d), nu=P[i].w-dot(P[i].xyz,eye), t=nu/dn; if(dn<0.){ if(t>t0){t0=t;hit=i;} } else t1=min(t1,t); }
  if(t0>t1) return vec4(0.);
  vec3 n=P[hit].xyz, p0=eye+d*t0; float f=fres(-dot(d,n),1.,ior); vec3 refl=env(reflect(d,n))*f, sum=vec3(0.);
  for(int w=0;w<3;w++){ float m=ior+disp*(float(w)-1.); vec3 r=refract(d,n,1./m), p=p0; float T=1.-f, L=0.; int last=hit;
    for(int b=0;b<9;b++){ float te=1e9; int e=0; for(int i=0;i<N;i++){ if(i==last) continue; float dn=dot(P[i].xyz,r); if(dn>1e-5){ float t=(P[i].w-dot(P[i].xyz,p))/dn; if(t<te){te=t;e=i;} } }
      te=max(te,0.); p+=r*te; L+=te; vec3 ne=P[e].xyz; float ci=dot(r,ne), F=fres(ci,m,1.);
      if(F<1.){ vec3 g=refract(r,-ne,m); sum[w]+=T*(1.-F)*exp(-ab[w]*L)*env(g)[w]; } T*=F; r=reflect(r,ne); last=e; if(T<.01) break; }
    sum[w]+=T*exp(-ab[w]*L)*.10; }
  return vec4(sum*gain+refl*1.5,1.); }
vec3 soft(vec3 d){ vec3 c=vec3(0.); for(int i=0;i<12;i++){ float a=float(i)*2.4, r=.24*sqrt((float(i)+.5)/12.); vec3 t=normalize(cross(d,vec3(.3,.1,.9))), b=cross(d,t); c+=env(normalize(d+r*(cos(a)*t+sin(a)*b))); } return c/12.; }
vec4 dome(vec2 uv){
  vec2 e=vec2(uv.x,uv.y/asp); float r2=dot(e,e); if(r2>1.) return vec4(0.);
  float flat_=kind==1?1.:.62; float z=sqrt(1.-r2); vec3 n=normalize(vec3(e.x*flat_,e.y*flat_/asp,z+.02));
  vec3 L=normalize(vec3(-.55,.62,.75)), v=vec3(0.,0.,1.); float nl=max(dot(n,L),0.), F=.04+.96*pow(1.-n.z,5.); vec3 R=reflect(-v,n);
  if(kind==1){ float w=pow(nl*.85+.15,1.5); vec3 c=mix(vec3(.13,.085,.07),vec3(.60,.52,.42),w);
    c+=vec3(.13,.015,.05)*smoothstep(.45,.95,sqrt(r2))*nl+vec3(-.02,.03,.035)*smoothstep(.5,.0,abs(n.z-.62))*.8; // rose and green overtones
    c+=vec3(.16,.12,.08)*smoothstep(-.2,-1.,n.y)*(1.-z); return vec4(c*1.35+soft(R)*(.09+F*.25)*.6+1.6*pow(max(dot(R,L),0.),90.),1.); }
  if(kind==2){ float w=nl*.85+.17; float vein=.5+.5*sin(uv.x*3.+sin(uv.y*7.+uv.x*2.)*1.1+uv.y*9.); vec3 c=mix(vec3(.50,.030,.012),vec3(.60,.055,.028),vein*.6)*w; c+=vec3(.20,.03,.01)*pow(1.-n.z,1.5)*smoothstep(.3,-.8,n.y);
    return vec4(c+env(R)*(F+.015)*1.0,1.); }
  float x0=-.05+.05*e.y*e.y, x=(e.x-x0)/sqrt(max(1.-e.y*e.y,.05)); float side=smoothstep(-.14,.14,x);
  float fib=.5+.5*sin(uv.y*60.+sin(uv.y*23.)*2.)*.35; vec3 honey=vec3(.46,.34,.055), deep=vec3(.15,.115,.02);
  vec3 c=mix(honey,deep,side)*(.45+.75*nl)*(.86+.2*fib); c+=honey*.7*pow(1.-n.z,1.2)*smoothstep(.1,.9,e.x-e.y)*.9;
  float band=exp(-x*x*420.)+.28*exp(-x*x*40.); band*=smoothstep(1.,.75,abs(e.y)); c+=vec3(1.05,1.0,.72)*band*(.85+.25*fib);
  return vec4(c+env(R)*(F+.03)*.9,1.); }
void main(){ vec4 s=vec4(0.); for(int i=0;i<4;i++) for(int j=0;j<4;j++){ vec2 p=(gl_FragCoord.xy+off+(vec2(i,j)+.5)/4.-.5)/res*2.-1.; p*=ext; p.y*=asp; vec4 c=kind==0?facet(p):dome(p); s+=vec4(min(c.rgb,vec3(6.))*c.a,c.a); } s/=16.;
  vec3 x=s.a>0.?s.rgb/s.a:vec3(0.); x=clamp(x*(2.51*x+.03)/(x*(2.43*x+.59)+.14),0.,1.); o=vec4(pow(x,vec3(1./2.2)),s.a); }`;

const EXT = 1.04; // small margin round each stone
const browser = await chromium.launch({ channel: "chrome", args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist"] });
try {
  const page = await browser.newPage();
  const meta = {};
  for (const [name, s] of Object.entries(stones)) {
    const W = Math.round(s.w * 2 * EXT * K), H = Math.round(s.h * 2 * EXT * K);
    const b64 = await page.evaluate(({ frag, W, H, s, EXT }) => {
      const gl = new OffscreenCanvas(W, H).getContext("webgl2", { premultipliedAlpha: false, preserveDrawingBuffer: true });
      const sh = (t, src) => { const x = gl.createShader(t); gl.shaderSource(x, src); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x)); return x; };
      const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, "#version 300 es\nvoid main(){vec2 p=vec2(gl_VertexID&1,gl_VertexID>>1)*4.-1.;gl_Position=vec4(p,0.,1.);}")); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, frag)); gl.linkProgram(pr); gl.useProgram(pr);
      const u = (n) => gl.getUniformLocation(pr, n); const P = s.planes ?? [[0, 0, 1, 1]];
      gl.uniform4fv(u("P"), P.flat()); gl.uniform1i(u("N"), P.length); gl.uniform1i(u("kind"), s.kind ?? 0); gl.uniform2f(u("res"), W, H); gl.uniform2f(u("off"), 0, 0);
      gl.uniform3f(u("ab"), ...(s.abs ?? [0, 0, 0])); gl.uniform1f(u("ior"), s.ior ?? 1.5); gl.uniform1f(u("disp"), s.disp ?? 0); gl.uniform1f(u("gain"), s.gain ?? 1); gl.uniform1f(u("asp"), s.h / s.w); gl.uniform1f(u("ext"), EXT);
      gl.viewport(0, 0, W, H); gl.enable(gl.SCISSOR_TEST);
      for (let y = 0; y < H; y += 128) for (let x = 0; x < W; x += 256) { gl.scissor(x, y, 256, 128); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.finish(); }
      const px = new Uint8Array(W * H * 4); gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, px);
      let t = ""; for (let i = 0; i < px.length; i += 32768) t += String.fromCharCode(...px.subarray(i, i + 32768)); return btoa(t);
    }, { frag, W, H, s, EXT });
    writeFileSync(join(dir, name + ".bin"), Buffer.from(b64, "base64")); meta[name] = { W, H, w: s.w, h: s.h };
  }
  writeFileSync(join(dir, "meta.json"), JSON.stringify({ K, EXT, stones: meta }));
} finally { await browser.close(); }
const r = spawnSync("python", [join(dirname(fileURLToPath(import.meta.url)), "ec-navratna.py"), dir], { stdio: "inherit" });
process.exit(r.status ?? 1);
