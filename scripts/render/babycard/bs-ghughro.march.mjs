// Small WebGL2 path tracer for signed distance fields, shared by the toy, cradle, bundle and moon cards.
// The scene is GLSL: `vec2 map(vec3 p)` (distance, material) and `void mat(vec3 p, float id, inout vec3 n, inout M m)`.
// Returns { rgba, aux, W, H }: straight 8-bit RGBA, and aux.r = how much the accent colour may tint the pixel.
import { chromium } from "playwright-core";
import sharp from "sharp";

const head = `#version 300 es
precision highp float; precision highp int;
uniform vec2 res; uniform int seed; uniform float width; uniform vec3 target,cx,cy,cz;
layout(location=0) out vec4 o; layout(location=1) out vec4 o2;
struct M { vec3 alb; float rough; float metal; float tint; float coat; };
uint st; float rnd(){ st=st*747796405u+2891336453u; uint w=((st>>((st>>28u)+4u))^st)*277803737u; w=(w>>22u)^w; return float(w)/4294967296.; }
float h1(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float ns(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+1.),f.x),f.y); }
float fbm(vec2 p){ float a=.5,s=0.; for(int i=0;i<5;i++){ s+=a*ns(p); p=p*2.03+7.1; a*=.5; } return s; }
mat2 rot(float a){ float c=cos(a),s=sin(a); return mat2(c,-s,s,c); }
float smin(float a,float b,float k){ float h=max(k-abs(a-b),0.)/k; return min(a,b)-h*h*k*.25; }
float smax(float a,float b,float k){ return -smin(-a,-b,k); }
float cap(vec3 p,vec3 a,vec3 b,float r0,float r1){ vec3 q=p-a,d=b-a; float h=clamp(dot(q,d)/dot(d,d),0.,1.); return length(q-d*h)-mix(r0,r1,h); }
float ell(vec3 p,vec3 r){ float k=length(p/r); return k<1e-4?-min(r.x,min(r.y,r.z)):k*(k-1.)/length(p/(r*r)); }
float cyl(vec3 p,float r,float h,float e){ vec2 d=vec2(length(p.xz)-r,abs(p.y)-h)+e; return min(max(d.x,d.y),0.)+length(max(d,0.))-e; }
float box(vec3 p,vec3 b,float e){ vec3 q=abs(p)-b+e; return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-e; }
vec2 U(vec2 a,float d,float id){ return d<a.x?vec2(d,id):a; }
vec3 wood(vec3 p,vec3 a,vec3 b){ float g=fbm(vec2(p.x*9.+fbm(p.xy*1.5)*3.,p.y*.9+p.z*6.)); g=mix(g,fbm(vec2(p.x*60.,p.y*3.+p.z*40.)),.35); return mix(a,b,smoothstep(.25,.7,g)); }
`;
const tail = `
vec3 nrm(vec3 p){ vec3 n=vec3(0.); for(int i=min(seed,0);i<4;i++){ vec3 e=.5773*(2.*vec3((((i+3)>>1)&1),((i>>1)&1),(i&1))-1.); n+=e*map(p+e*.0012).x; } return normalize(n); }
vec2 march(vec3 ro,vec3 rd,float mx){ float t=0.; for(int i=0;i<150;i++){ vec2 h=map(ro+rd*t); if(h.x<.0006) return vec2(t,h.y); t+=h.x*STEP; if(t>mx) break; } return vec2(-1.); }
float sq(vec3 d,vec3 c,vec2 s,float e){ vec3 w=normalize(c),u=normalize(cross(vec3(0,1,.01),w)),v=cross(w,u); float k=dot(d,w); if(k<=0.) return 0.; vec2 q=abs(vec2(dot(d,u),dot(d,v))/k)-s; return smoothstep(e,-e,q.x)*smoothstep(e,-e,q.y); }
vec3 env(vec3 d){ vec3 c=mix(vec3(.50,.43,.38),vec3(.86,.93,1.),smoothstep(-.7,.8,d.y));
  c+=vec3(1.,.96,.9)*5.*sq(d,vec3(-.7,.85,.8),vec2(.38,.45),.1); c+=vec3(.85,.93,1.)*2.2*sq(d,vec3(1.,.25,.35),vec2(.14,.9),.08); c*=mix(1.,.55,smoothstep(.2,-.9,d.z)); return c; }
vec3 hemi(vec3 n){ float a=6.2831853*rnd(),z=2.*rnd()-1.; return normalize(n*1.001+sqrt(max(0.,1.-z*z))*vec3(cos(a),sin(a),0.)+vec3(0,0,z)); }
void main(){ st=uint(gl_FragCoord.x)*1973u+uint(gl_FragCoord.y)*9277u+uint(seed)*26699u+1u; rnd();
  vec2 uv=(gl_FragCoord.xy+vec2(rnd(),rnd())-.5-.5*res)/res.x*width; vec3 ro=target+cx*uv.x+cy*uv.y+cz*FAR,rd=-cz;
  vec3 T=vec3(1.),L=vec3(0.); float A=0.,tint=0.;
  for(int b=0;b<3;b++){
    vec2 h=march(ro,rd,FAR*2.);
    if(h.x<0.){ if(b>0) L+=T*min(env(rd),vec3(6.)); break; }
    vec3 p=ro+rd*h.x,n=nrm(p); if(dot(n,rd)>0.) n=-n;
    M m=M(vec3(.8),.5,0.,0.,0.); mat(p,h.y,n,m); A=1.;
    float fr=pow(1.-max(dot(n,-rd),0.),5.),ks=m.metal>.5?1.:m.coat*(.045+.955*fr*.7); bool spec=rnd()<(m.metal>.5?1.:.12+.5*fr); float pr=m.metal>.5?1.:.12+.5*fr;
    if(m.coat<=0.&&m.metal<.5){ spec=false; pr=0.; }
    if(b==0) tint=m.tint*(spec?0.:1.);
    vec3 q=p+n*.003;
    if(spec){ T*=(m.metal>.5?mix(m.alb,vec3(1.),fr):vec3(1.))*ks/pr; rd=reflect(rd,n); rd=normalize(rd+m.rough*hemi(vec3(0.0001))*sqrt(rnd())); if(dot(rd,n)<0.) rd=reflect(rd,n); ro=q; if(b==0&&m.tint>0.) tint=m.tint*.0; }
    else { T*=m.alb*(1.-ks)/(1.-pr); vec3 l=normalize(vec3(-.55,.85,.75)+.16*hemi(vec3(0.0001)));
      float c=dot(n,l); if(c>0.&&march(q,l,FAR).x<0.) L+=T*c*vec3(1.,.95,.87)*KEY; rd=hemi(n); ro=q; T*=AMB; }
  }
  o=vec4(min(L,vec3(9.)),A); o2=vec4(tint,0.,0.,A); }`;

export async function march({ glsl, W, H, samples = 48, width, target = [0, 0, 0], yaw = 0, pitch = 0, step = 0.9, far = 6, key = 0.95, amb = 0.72, exposure = 1 }) {
  const cz = [Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch)], cx = [Math.cos(yaw), 0, -Math.sin(yaw)];
  const cy = [cz[1] * cx[2] - cz[2] * cx[1], cz[2] * cx[0] - cz[0] * cx[2], cz[0] * cx[1] - cz[1] * cx[0]];
  const f = (x) => Number(x).toFixed(4);
  const frag = head + `const float STEP=${f(step)},FAR=${f(far)},KEY=${f(key)},AMB=${f(amb)};\n` + glsl + tail;
  const browser = await chromium.launch({ channel: "chrome" });
  try {
    const page = await browser.newPage();
    page.on("console", (m) => console.log(m.text()));
    const t0 = Date.now();
    const [a, b] = await page.evaluate(async ({ frag, W, H, samples, u, exposure }) => {
      const c = document.createElement("canvas"), gl = c.getContext("webgl2");
      if (!gl.getExtension("EXT_color_buffer_float") || !gl.getExtension("EXT_float_blend")) throw new Error("no float targets");
      const pr = gl.createProgram();
      for (const [t, s] of [[gl.VERTEX_SHADER, "#version 300 es\nvoid main(){ gl_Position=vec4(vec2((gl_VertexID<<1)&2,gl_VertexID&2)*2.-1.,0.,1.); }"], [gl.FRAGMENT_SHADER, frag]]) { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(h)); gl.attachShader(pr, h); }
      gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(pr)); gl.useProgram(pr);
      gl.bindFramebuffer(gl.FRAMEBUFFER, gl.createFramebuffer());
      for (let i = 0; i < 2; i++) { gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA32F, W, H); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0 + i, gl.TEXTURE_2D, gl.getParameter(gl.TEXTURE_BINDING_2D), 0); }
      gl.drawBuffers([gl.COLOR_ATTACHMENT0, gl.COLOR_ATTACHMENT1]); gl.viewport(0, 0, W, H);
      const loc = (n) => gl.getUniformLocation(pr, n);
      gl.uniform2f(loc("res"), W, H); gl.uniform1f(loc("width"), u.width); for (const k of ["target", "cx", "cy", "cz"]) gl.uniform3fv(loc(k), u[k]);
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.enable(gl.SCISSOR_TEST);
      const px = new Float32Array(4), T = 256;
      for (let s = 0; s < samples; s++) { gl.uniform1i(loc("seed"), s + 1); for (let y = 0; y < H; y += T) for (let x = 0; x < W; x += T) { gl.scissor(x, y, T, T); gl.drawArrays(gl.TRIANGLES, 0, 3); } gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.FLOAT, px); await new Promise((r) => setTimeout(r, 60)); } // the pause keeps the desktop responsive
      const res = [];
      for (let k = 0; k < 2; k++) {
        gl.readBuffer(gl.COLOR_ATTACHMENT0 + k); const d = new Float32Array(W * H * 4), out = new Uint8Array(W * H * 4); gl.readPixels(0, 0, W, H, gl.RGBA, gl.FLOAT, d);
        for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = (y * W + x) * 4, j = ((H - 1 - y) * W + x) * 4, al = d[i + 3]; for (let n = 0; n < 3; n++) { let v = al ? d[i + n] / al : 0; if (!k) { v *= exposure; v = v < 0.72 ? v : 0.72 + 0.28 * Math.tanh((v - 0.72) / 0.28); v = v <= 0.0031 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055; } out[j + n] = Math.min(255, v * 255 + 0.5); } out[j + 3] = (al / samples) * 255 + 0.5; }
        let s = ""; for (let i = 0; i < out.length; i += 32768) s += String.fromCharCode(...out.subarray(i, i + 32768)); res.push(btoa(s));
      }
      return res;
    }, { frag, W, H, samples, u: { width, target, cx, cy, cz }, exposure });
    console.log("render", ((Date.now() - t0) / 1000).toFixed(1) + "s");
    return { rgba: Buffer.from(a, "base64"), aux: Buffer.from(b, "base64"), W, H };
  } finally { await browser.close(); }
}
export const png = ({ rgba, W, H }) => sharp(rgba, { raw: { width: W, height: H, channels: 4 } });
/** Soft shadow of a cut-out: its alpha, blurred and coloured. */
export async function shadow({ rgba, W, H }, blur, rgb, strength) {
  const a = await sharp(rgba, { raw: { width: W, height: H, channels: 4 } }).extractChannel(3).blur(blur).linear(strength, 0).raw().toBuffer();
  const o = Buffer.alloc(W * H * 4); for (let i = 0; i < W * H; i++) { o[i * 4] = rgb[0]; o[i * 4 + 1] = rgb[1]; o[i * 4 + 2] = rgb[2]; o[i * 4 + 3] = a[i]; }
  return sharp(o, { raw: { width: W, height: H, channels: 4 } }).png().toBuffer();
}
