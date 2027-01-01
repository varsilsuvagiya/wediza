// Small WebGL2 renderer shared by the Bhalu, Gir, Shing and Magar cards: ray-marched distance fields with one soft key light,
// one bounce of indirect light and a painted background. A scene is GLSL with map(), mat(), sky() and back().
// World units: 1 = 10cqw. The card is 10 wide and 20 high; x runs from -5 to 5 and y from 0 (foot) to 20 (top).
import { chromium } from "playwright-core";
import sharp from "sharp";

const head = `#version 300 es
precision highp float; precision highp int;
uniform vec2 res; uniform int seed; uniform float pitch, yaw, midY;
out vec4 o;
uint st; float rnd(){ st=st*747796405u+2891336453u; uint w=((st>>((st>>28u)+4u))^st)*277803737u; w=(w>>22u)^w; return float(w)/4294967296.; }
float hash(vec3 p){ p=fract(p*.3183099+.1); p*=17.; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
float noise(vec3 x){ vec3 i=floor(x),f=fract(x); f=f*f*(3.-2.*f);
  return mix(mix(mix(hash(i),hash(i+vec3(1,0,0)),f.x),mix(hash(i+vec3(0,1,0)),hash(i+vec3(1,1,0)),f.x),f.y),mix(mix(hash(i+vec3(0,0,1)),hash(i+vec3(1,0,1)),f.x),mix(hash(i+vec3(0,1,1)),hash(i+vec3(1,1,1)),f.x),f.y),f.z); }
float fbm(vec3 p){ return .5*noise(p)+.25*noise(p*2.03+3.1)+.125*noise(p*4.1+7.7)+.0625*noise(p*8.3+1.3); }
mat2 rot(float a){ float c=cos(a),s=sin(a); return mat2(c,-s,s,c); }
float smin(float a,float b,float k){ float h=max(k-abs(a-b),0.)/k; return min(a,b)-h*h*k*.25; }
float smax(float a,float b,float k){ return -smin(-a,-b,k); }
float ell(vec3 p,vec3 r){ float a=length(p/r),b=length(p/(r*r)); return a<1e-4?-min(r.x,min(r.y,r.z)):a*(a-1.)/b; }
float cap(vec3 p,vec3 a,vec3 b,float r0,float r1){ vec3 q=p-a,d=b-a; float h=clamp(dot(q,d)/dot(d,d),0.,1.); return length(q-d*h)-mix(r0,r1,h); }
float box(vec3 p,vec3 b,float r){ vec3 q=abs(p)-b+r; return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-r; }
float cyl(vec3 p,float r,float h,float e){ vec2 d=vec2(length(p.xz)-r,abs(p.y)-h)+e; return min(max(d.x,d.y),0.)+length(max(d,0.))-e; }
float tor(vec3 p,float R,float r){ return length(vec2(length(p.xz)-R,p.y))-r; }
void put(inout vec2 a,float d,float id){ if(d<a.x) a=vec2(d,id); }
vec3 hexc(int h){ vec3 c=vec3(float((h>>16)&255),float((h>>8)&255),float(h&255))/255.; return pow(c,vec3(2.2)); }
`;
const tail = `
vec3 nrm(vec3 p){ vec2 e=vec2(1.,-1.)*.0025; return normalize(e.xyy*map(p+e.xyy).x+e.yyx*map(p+e.yyx).x+e.yxy*map(p+e.yxy).x+e.xxx*map(p+e.xxx).x); }
float march(vec3 ro,vec3 rd,float t,float far,int n,out float id){ id=-1.; for(int i=0;i<n;i++){ vec2 h=map(ro+rd*t); if(h.x<.0022){ id=h.y; return t; } t+=h.x*STEP; if(t>far) return -1.; } return -1.; }
vec3 dirTo(vec3 n){ float a=6.2831853*rnd(),z=2.*rnd()-1.; return normalize(n*1.001+sqrt(1.-z*z)*vec3(cos(a),sin(a),0.)+vec3(0,0,z)); }
float lit(vec3 p,vec3 n,vec3 l){ float id; if(dot(n,l)<=0.) return 0.; return march(p+n*.02,l,.02,14.,70,id)<0.?dot(n,l):0.; }
void main(){ st=uint(gl_FragCoord.x)*1973u+uint(gl_FragCoord.y)*9277u+uint(seed)*26699u+1u; rnd(); vec3 sum=vec3(0.);
  mat3 R=mat3(1.); R[2]=vec3(sin(yaw)*cos(pitch),sin(pitch),cos(yaw)*cos(pitch)); R[0]=normalize(cross(vec3(0,1,0),R[2])); R[1]=cross(R[2],R[0]);
  for(int k=0;k<2;k++){ vec2 j=vec2(rnd()+rnd()-1.,rnd()+rnd()-1.)*.75; vec2 uv=(gl_FragCoord.xy+j)/res*vec2(10.,20.)-vec2(5.,0.);
    vec3 eye=vec3(0.,midY,0.)+R[2]*60.; vec3 rd=normalize(R[0]*uv.x+R[1]*(uv.y-midY)-R[2]*60.);
    float id; float t=march(eye,rd,NEAR,FAR,200,id); vec3 c;
    if(t<0.) c=back(uv); else {
      vec3 p=eye+rd*t,n=nrm(p),alb; vec3 l=normalize(KEY+KEYR*(vec3(rnd(),rnd(),rnd())-.5)*2.); float i2;
      if(id==99.){ // still water: the painted pond, darkened where something floats on it, with a broken reflection
        c=back(uv); float a=march(p+vec3(0,.02,0),dirTo(vec3(0,1,0)),.02,4.,40,i2)<0.?1.:.35; a*=mix(.72,1.,lit(p,vec3(0,1,0),l)/max(l.y,.01)); c*=a;
        vec3 m=normalize(vec3(.05*sin(p.z*9.+p.x*2.)+.03*(rnd()-.5),1.,.07*sin(p.z*13.-p.x*1.3))),r=reflect(rd,m); float t2=march(p+m*.03,r,.03,8.,50,i2);
        if(t2>0.){ vec3 q=p+m*.03+r*t2,k=nrm(q),a2; float g2,f2; mat(q,i2,k,a2,g2,f2); c=mix(c,a2*(KEYC*max(dot(k,l),0.)*.5+sky(k)),.42); }
        sum+=c; continue; } float gl=0.,fz=0.; mat(p,id,n,alb,gl,fz);
      c=alb*KEYC*lit(p,n,l);
      vec3 d=dirTo(n); float t2=march(p+n*.02,d,.02,9.,48,i2);
      if(t2<0.) c+=alb*sky(d); else { vec3 q=p+n*.02+d*t2,m=nrm(q),a2; float g2,f2; mat(q,i2,m,a2,g2,f2); c+=alb*a2*(KEYC*max(dot(m,l),0.)*.45+sky(m)*.55); }
      float fr=pow(1.-max(dot(n,-rd),0.),3.); c+=fz*fr*mix(alb,vec3(1.),.35)*sky(n)*1.1;
      if(gl>0.){ vec3 r=reflect(rd,n),tn=gl>4.?alb/max(alb.r,.01):vec3(1.); c+=tn*gl*(.04+.96*pow(1.-max(dot(n,-rd),0.),5.))*sky(r)*2.; vec3 h=normalize(l-rd); c+=tn*gl*KEYC*pow(max(dot(n,h),0.),80.)*.9*step(.001,lit(p,n,l)); }
      c=c*1.02/(1.+c*.16); // soft shoulder
    }
    sum+=c; }
  o=vec4(sum,2.); }`;

/** Renders a scene to a webp at 1080x2160 (or smaller for a test). */
export async function render({ scene, out, scale = 1, samples = 40, pitch = 0.16, yaw = 0, midY = 6, quality = 84 }) {
  const W = Math.round(1080 * scale), H = W * 2, t0 = Date.now();
  const browser = await chromium.launch({ channel: "chrome" });
  try {
    const page = await browser.newPage();
    const b64 = await page.evaluate(async ({ frag, W, H, passes, pitch, yaw, midY }) => {
      const gl = new OffscreenCanvas(W, H).getContext("webgl2");
      gl.getExtension("EXT_color_buffer_float"); gl.getExtension("EXT_float_blend");
      const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
      const p = gl.createProgram();
      gl.attachShader(p, sh(gl.VERTEX_SHADER, "#version 300 es\nvoid main(){ vec2 v=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.); gl_Position=vec4(v,0.,1.); }"));
      gl.attachShader(p, sh(gl.FRAGMENT_SHADER, frag));
      gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
      gl.useProgram(p);
      const u = (n) => gl.getUniformLocation(p, n);
      gl.uniform2f(u("res"), W, H); gl.uniform1f(u("pitch"), pitch); gl.uniform1f(u("yaw"), yaw); gl.uniform1f(u("midY"), midY);
      const tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA32F, W, H);
      gl.bindFramebuffer(gl.FRAMEBUFFER, gl.createFramebuffer()); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
      gl.viewport(0, 0, W, H); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.enable(gl.SCISSOR_TEST);
      const tile = 180, one = new Float32Array(4);
      for (let s = 0; s < passes; s++) for (let y = 0; y < H; y += tile) { gl.scissor(0, y, W, tile); gl.uniform1i(u("seed"), s + 1); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.readPixels(0, y, 1, 1, gl.RGBA, gl.FLOAT, one); await new Promise((r) => setTimeout(r, 6)); } // the pause keeps the desktop usable
      const px = new Float32Array(W * H * 4); gl.readPixels(0, 0, W, H, gl.RGBA, gl.FLOAT, px);
      const img = new Uint8Array(W * H * 3);
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) for (let c = 0; c < 3; c++) { const i = (y * W + x) * 4; img[((H - 1 - y) * W + x) * 3 + c] = Math.max(0, Math.min(255, 255 * (px[i + c] / px[i + 3]) ** (1 / 2.2) + Math.random() - 0.5)); }
      let bin = ""; for (let i = 0; i < img.length; i += 32768) bin += String.fromCharCode(...img.subarray(i, i + 32768));
      return btoa(bin);
    }, { frag: head + scene + tail, W, H, passes: Math.ceil(samples / 2), pitch, yaw, midY });
    const info = await sharp(Buffer.from(b64, "base64"), { raw: { width: W, height: H, channels: 3 } }).webp({ quality, smartSubsample: true }).toFile(out);
    console.log(`${out}: ${W}x${H}, ${Math.round(info.size / 1024)} KB, ${((Date.now() - t0) / 1000).toFixed(1)} s`);
  } finally { await browser.close(); }
}

/** node <script> [scale] [samples] : a scale under 1 is a test and goes to test-results. */
export async function run(key, options) {
  const scale = Number(process.argv[2] ?? 1), samples = Number(process.argv[3] ?? 40);
  const { mkdirSync } = await import("node:fs");
  const dir = scale < 1 ? "test-results/babycard/art" : `public/templates/babycard/${key}`;
  mkdirSync(dir, { recursive: true });
  await render({ ...options, out: `${dir}/${scale < 1 ? key : "scene"}.webp`, scale, samples });
}
