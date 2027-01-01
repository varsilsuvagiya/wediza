// Draws the art of the eCard "Neelam": a path-traced platinum ring with a faceted sapphire.
//   node scripts/render/ecard/ec-neelam-ring.mjs [scale=1] [samples=120]
// Step 1 (here): WebGL2 path tracer in Chrome, writes the HDR ring to the temp folder.
// Step 2 (ec-neelam-ring.py): tone mapping, background, beam, engraved plate, webp files.
import { spawnSync } from "node:child_process";
import { writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright-core";

const scale = Number(process.argv[2] ?? 1);
const samples = Number(process.argv[3] ?? 120);
const W = Math.round(1000 * scale), H = Math.round(1240 * scale);

// Brilliant cut as planes (n, d), girdle radius 1, y up: table, stars, kites, girdle facets, pavilion.
const planes = [];
const rad = Math.PI / 180;
const add = (az, tilt, r, y, up) => {
  const n = [Math.sin(tilt) * Math.cos(az), up * Math.cos(tilt), Math.sin(tilt) * Math.sin(az)];
  planes.push([...n, n[0] * Math.cos(az) * r + n[1] * y + n[2] * Math.sin(az) * r]);
};
const g = 0.022, table = 0.6, crown = (1 - table) * Math.tan(36 * rad) + g;
planes.push([0, 1, 0, crown]);
for (let k = 0; k < 8; k++) {
  const a = (k * 45 + 22.5) * rad;
  add(a, 36 * rad, 1, g, 1);
  add(a + 22.5 * rad, 22 * rad, table * Math.cos(22.5 * rad), crown, 1);
  add(a, 41.2 * rad, 1, -g, -1);
}
for (let k = 0; k < 16; k++) {
  const a = (k * 22.5 + 11.25) * rad, c = Math.cos(11.25 * rad);
  add(a, 42 * rad, c, g, 1);
  add(a, 43 * rad, c, -g, -1);
  add(a, 90 * rad, c, 0, 1);
}

const frag = `#version 300 es
precision highp float; precision highp int;
uniform vec4 P[${planes.length}]; uniform vec2 res; uniform int seed; uniform vec3 eye, cx, cy, cz; uniform vec3 stones[12]; uniform vec3 stoneUp[12];
out vec4 o;
uint st; float rnd(){ st=st*747796405u+2891336453u; uint w=((st>>((st>>28u)+4u))^st)*277803737u; w=(w>>22u)^w; return float(w)/4294967296.; }
const vec3 GC=vec3(0.,1.62,0.); const vec3 GS=vec3(.53,.47,.47);
float smin(float a,float b,float k){ float h=max(k-abs(a-b),0.)/k; return min(a,b)-h*h*k*.25; }
float cap(vec3 p,vec3 a,vec3 b,float r0,float r1){ vec3 q=p-a,d=b-a; float h=clamp(dot(q,d)/dot(d,d),0.,1.); return length(q-d*h)-mix(r0,r1,h); }
float band(vec2 q,float t,float w){ q.y=abs(q.y); // D section: nearly flat inside, domed outside
  float dome=length(vec2(q.x+.30,q.y))-(.30+t), box=length(max(vec2(abs(q.x)-t,q.y-w)+.062,0.))-.062;
  return -smin(-dome,-box,.03); }
float map(vec3 p){
  float r=length(p.xy), c=p.y/max(r,1e-4);
  float d=band(vec2(r-1.07,p.z),.066+.008*c,mix(.13,.105,smoothstep(-.6,.9,c)));
  // cathedral shoulders
  vec2 s=vec2(abs(p.x),p.y)+vec2(.887,.693); float l=length(s);
  float lim=max(.17-abs(p.x),dot(vec2(abs(p.x),p.y),vec2(-.616,.788))*-1.-.22);
  float th=atan(s.x,s.y), up=smoothstep(1.02,.84,th); vec2 q=vec2(l-2.2-.012*up,abs(p.z));
  float w=mix(.05,.084,up); float sh=max(length(max(vec2(abs(q.x)-mix(.01,.036,up),q.y-w)+.016,0.))-.016,lim);
  float u=(th-.5794)/.04573, k=clamp(floor(u)+.5,-.5,5.5); // beads that hold the small stones
  sh=min(sh,length(vec3((th-.5794-k*.04573)*2.24,l-2.245,q.y-.046))-.0125);
  d=smin(d,sh,.05);
  // head: two galleries and four claws
  if(p.y>1.){ vec3 h=vec3(p.x/1.128,p.y,p.z); float hr=length(h.xz);
    d=min(d,length(vec2(hr-.27,h.y-1.36))-.026);
    d=min(d,length(vec2(hr-.415,h.y-1.505))-.019);
    d=smin(d,length(vec2(hr-.1,h.y-1.17))-.045,.04);
    vec3 f=vec3(abs(h.x),h.y,abs(h.z)); const vec2 k=vec2(.743,.669);
    vec3 a=vec3(k.x*.12,1.16,k.y*.12),b=vec3(k.x*.3,1.37,k.y*.3),e=vec3(k.x*.502,1.63,k.y*.502),t=vec3(k.x*.415,1.735,k.y*.415);
    float cl=smin(cap(f,a,b,.036,.033),cap(f,b,e,.033,.029),.02); cl=smin(cl,cap(f,e,t,.03,.036),.015);
    d=smin(d,cl,.015);
  }
  return d*.9; }
vec3 nrm(vec3 p){ vec2 e=vec2(1.,-1.)*.0008; return normalize(e.xyy*map(p+e.xyy)+e.yyx*map(p+e.yyx)+e.yxy*map(p+e.yxy)+e.xxx*map(p+e.xxx)); }
float metal(vec3 ro,vec3 rd){
  vec3 c=vec3(0.,.33,0.); vec3 q=ro-c; float b=dot(q,rd),h=b*b-dot(q,q)+1.5*1.5; if(h<0.) return 1e9; h=sqrt(h);
  float t=max(-b-h,.0),m=-b+h; 
  // slab: everything metal is inside |z|<.5
  float z0=(-.5-ro.z)/rd.z,z1=(.5-ro.z)/rd.z; t=max(t,min(z0,z1)); m=min(m,max(z0,z1));
  for(int i=0;i<110;i++){ if(t>m) return 1e9; float d=map(ro+rd*t); if(d<.0004+t*.00003) return t; t+=d; } return t<m?t:1e9; }
// convex cut: entry from outside / exit from inside
float enter(vec3 ro,vec3 rd,out vec3 n){ float a=-1e9,b=1e9; n=vec3(0.); for(int i=0;i<${planes.length};i++){ vec4 p=P[i]; float v=dot(p.xyz,rd),s=p.w-dot(p.xyz,ro);
  if(v<0.){ float t=s/v; if(t>a){a=t;n=p.xyz;} } else if(v>0.) b=min(b,s/v); else if(s<0.) return 1e9; } return (a<b&&a>1e-4)?a:1e9; }
float leave(vec3 ro,vec3 rd,out vec3 n){ float b=1e9; n=vec3(0.); for(int i=0;i<${planes.length};i++){ vec4 p=P[i]; float v=dot(p.xyz,rd); if(v>1e-5){ float t=(p.w-dot(p.xyz,ro))/v; if(t<b){b=t;n=p.xyz;} } } return max(b,0.); }
float boxl(vec3 d,vec3 c,vec3 u,vec2 s,float e){ vec3 w=normalize(c); u=normalize(u-w*dot(u,w)); vec3 v=cross(w,u); float k=dot(d,w); if(k<=0.) return 0.; vec2 q=abs(vec2(dot(d,v),dot(d,u))/k)-s; return smoothstep(e,-e,q.x)*smoothstep(e,-e,q.y); }
vec3 env(vec3 d){
  vec3 c=mix(vec3(.010,.006,.022),vec3(.13,.105,.19),smoothstep(-.5,.9,d.y));
  c+=vec3(1.,.985,.96)*6.5*boxl(d,vec3(-.75,.75,.55),vec3(0,1,0),vec2(.42,.55),.12);      // key, upper left
  c+=vec3(.80,.86,1.)*4.2*boxl(d,vec3(1.,.15,.22),vec3(0,1,0),vec2(.13,1.1),.07);          // tall strip, right
  c+=vec3(.95,.97,1.)*5.*boxl(d,vec3(.25,1.,-.55),vec3(0,0,1),vec2(.5,.26),.12);            // overhead
  c+=vec3(.80,.78,.95)*1.25*boxl(d,vec3(-.6,.35,1.),vec3(0,1,0),vec2(.5,.35),.42);         // violet card below the lens
  c+=vec3(.72,.72,.92)*.52*boxl(d,vec3(-.1,-.75,1.),vec3(0,1,0),vec2(.75,.40),.45);        // broad fill, low
  c+=vec3(.9,.92,1.)*2.2*boxl(d,vec3(-1.,-.1,-.6),vec3(0,1,0),vec2(.12,.9),.08);           // rim, back left
  c+=vec3(1.)*26.*(boxl(d,vec3(.5,.9,.75),vec3(0,1,0),vec2(.06),.03)+boxl(d,vec3(-.15,.95,.3),vec3(0,1,0),vec2(.05),.03));
  return c; }
vec3 hemi(vec3 n){ float a=6.2831853*rnd(),z=2.*rnd()-1.; return n+sqrt(max(0.,1.-z*z))*vec3(cos(a),sin(a),0.)+vec3(0,0,z); }
float fres(float c,float eta){ float s=eta*eta*(1.-c*c); if(s>=1.) return 1.; float t=sqrt(1.-s); float a=(eta*c-t)/(eta*c+t),b=(c-eta*t)/(c+eta*t); return .5*(a*a+b*b); }
void frame(int i,out vec3 x,out vec3 y,out vec3 z){ y=stoneUp[i]; z=vec3(0,0,1); x=cross(y,z); }
vec4 trace(vec3 ro,vec3 rd){
  vec3 T=vec3(1.),L=vec3(0.); float A=0.; int inside=-1; // -1 air, 0 sapphire, 1+ diamond
  int ch=int(rnd()*3.); // dispersion: one channel per path inside stones
  bool split=false;
  for(int b=0;b<22;b++){
    if(inside<0){
      float t=metal(ro,rd); int hit=t<1e8?0:-1; vec3 n,hn=vec3(0.);
      vec3 q=ro-GC; float bb=dot(q,rd); if(bb*bb-dot(q,q)+.3>0.){ float g=enter(q/GS,rd/GS,n); if(g<t){t=g;hit=1;hn=normalize(n/GS);} }
      for(int i=0;i<12;i++){ vec3 s=ro-stones[i]; float k=dot(s,rd); if(k*k-dot(s,s)+.0026<0.) continue; vec3 x,y,z; frame(i,x,y,z);
        float g=enter(vec3(dot(s,x),dot(s,y),dot(s,z))/.046,vec3(dot(rd,x),dot(rd,y),dot(rd,z))/.046,n); if(g<t){t=g;hit=2+i;hn=n.x*x+n.y*y+n.z*z;} }
      if(hit<0){ vec3 e=env(normalize(rd*2.1+(ro-vec3(0.,.3,0.))*(b>0&&!split?1.:0.))); // near lamps: the light changes along the band
        if(split) e+=vec3(.9,.95,1.)*1.3*smoothstep(.15,.7,rd.y)*(.55+.45*sin(rd.x*9.+1.)*sin(rd.z*11.)); // soft ceiling seen only through stones
      if(b>0) L+=T*min(e,vec3(b>1?14.:40.)); break; }
      A=1.; ro+=rd*t;
      if(hit==0){ vec3 m=nrm(ro); float c=max(dot(m,-rd),0.); T*=mix(vec3(.80,.795,.81),vec3(1.),pow(1.-c,5.));
        vec3 r=reflect(rd,m); rd=normalize(r+.045*(hemi(vec3(0.)))*sqrt(rnd())); if(dot(rd,m)<=0.) rd=reflect(rd,m); ro+=m*.002; }
      else { float eta=hit==1?1./(1.765+.012*float(ch-1)):1./(2.41+.03*float(ch-1)); float c=dot(hn,-rd); float F=fres(c,eta);
        float q=b==0?.3:F; if(b==0) F*=.14; // polariser: less glare on the table
        if(rnd()<q){ T*=F/q; rd=reflect(rd,hn); ro+=hn*.0006; }
        else { T*=(1.-F)/(1.-q); rd=normalize(refract(rd,hn,eta)); ro-=hn*.0004; inside=hit-1; } }
    } else {
      vec3 n,hn; float t;
      if(inside==0){ t=leave((ro-GC)/GS,rd/GS,n); hn=normalize(n/GS); T*=exp(-t*vec3(2.3,1.45,.07)); }
      else { vec3 x,y,z; frame(inside-1,x,y,z); vec3 s=ro-stones[inside-1]; t=leave(vec3(dot(s,x),dot(s,y),dot(s,z))/.046,vec3(dot(rd,x),dot(rd,y),dot(rd,z))/.046,n); hn=n.x*x+n.y*y+n.z*z; }
      ro+=rd*t; float eta=inside==0?1.765+.012*float(ch-1):2.41+.03*float(ch-1); float c=dot(hn,rd); float F=fres(c,eta);
      if(rnd()<F){ rd=reflect(rd,hn); ro-=hn*.0004; }
      else { rd=normalize(refract(rd,-hn,eta)); ro+=hn*.0006; inside=-1; if(!split){ split=true; vec3 k=vec3(0.); k[ch]=3.; T*=mix(vec3(1.),k,.0+1.); } }
    }
    if(b>5){ float p=clamp(max(T.x,max(T.y,T.z)),.05,1.); if(rnd()>p) break; T/=p; }
  }
  return vec4(L,A); }
void main(){ st=uint(gl_FragCoord.x)*1973u+uint(gl_FragCoord.y)*9277u+uint(seed)*26699u+1u; rnd();
  vec4 s=vec4(0.); for(int k=0;k<4;k++){ vec2 j=vec2(rnd()+rnd()-.5,rnd()+rnd()-.5); // tent filter
    vec2 uv=(gl_FragCoord.xy+j-.5*res)/res.x; s+=trace(eye,normalize(cz+cx*uv.x+cy*uv.y)); } o=s; }`;

// Camera: a little above and to one side, so the ring shows its inner wall and the table of the stone.
const V = { sub: (a, b) => a.map((x, i) => x - b[i]), dot: (a, b) => a.reduce((s, x, i) => s + x * b[i], 0), mul: (a, k) => a.map((x) => x * k), cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], unit: (a) => { const l = Math.hypot(...a); return a.map((x) => x / l); } };
const yaw = 12 * rad, pitch = 20 * rad, dist = 11, target = [0, 0.315, 0], width = 2.62;
const back = [Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch)];
const eye = back.map((x, i) => target[i] + x * dist);
const right = V.unit(V.cross([0, 1, 0], back)), up = V.cross(back, right), fwd = V.mul(back, -1);
const cam = { eye, cx: V.mul(right, width / dist), cy: V.mul(up, width / dist), cz: fwd };
const project = (p) => { const d = V.sub(p, eye), z = V.dot(d, fwd); return [0.5 + (V.dot(d, right) / z) * (dist / width), 0.5 * (H / W) - (V.dot(d, up) / z) * (dist / width)]; };
// Small diamonds along both shoulders.
const stones = [], stoneUp = [];
for (const side of [1, -1]) for (let i = 0; i < 6; i++) {
  const t = (33.2 + i * 2.62) * rad, n = [side * Math.sin(t), Math.cos(t), 0];
  stones.push(side * (-0.887 + 2.243 * Math.sin(t)), -0.693 + 2.243 * Math.cos(t), 0); stoneUp.push(...n);
}

const browser = await chromium.launch({ channel: "chrome" });
const page = await browser.newPage();
page.on("console", (m) => console.log(m.text()));
const t0 = Date.now();
const b64 = await page.evaluate(async ({ frag, planes, W, H, samples, cam, stones, stoneUp }) => {
  const gl = Object.assign(document.createElement("canvas"), { width: 4, height: 4 }).getContext("webgl2");
  gl.getExtension("EXT_color_buffer_float"); gl.getExtension("EXT_float_blend");
  const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x)); return x; };
  const pr = gl.createProgram();
  gl.attachShader(pr, sh(gl.VERTEX_SHADER, `#version 300 es\nvoid main(){ vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2); gl_Position=vec4(p*2.-1.,0,1); }`));
  gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, frag)); gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(pr));
  gl.useProgram(pr);
  const u = (n) => gl.getUniformLocation(pr, n);
  gl.uniform4fv(u("P"), planes.flat()); gl.uniform2f(u("res"), W, H);
  for (const k of ["eye", "cx", "cy", "cz"]) gl.uniform3fv(u(k), cam[k]);
  gl.uniform3fv(u("stones"), stones); gl.uniform3fv(u("stoneUp"), stoneUp);
  const tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA32F, W, H);
  gl.bindFramebuffer(gl.FRAMEBUFFER, gl.createFramebuffer()); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
  gl.viewport(0, 0, W, H); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.enable(gl.SCISSOR_TEST);
  const px = new Float32Array(4), n = Math.ceil(samples / 4), T = 200;
  for (let s = 0; s < n; s++) { gl.uniform1i(u("seed"), s + 1);
    for (let y = 0; y < H; y += T) for (let x = 0; x < W; x += T) { gl.scissor(x, y, T, T); gl.drawArrays(gl.TRIANGLES, 0, 3); }
    gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.FLOAT, px); await new Promise((r) => setTimeout(r)); }
  // The stone is the noisy part: give its box five times the samples.
  const box = [0.27, 0.72, 0.56, 0.28].map((v, i) => Math.round(v * (i % 2 ? H : W))), extra = n * 4;
  for (let s = 0; s < extra; s++) { gl.uniform1i(u("seed"), 5000 + s);
    for (let x = 0; x < box[2]; x += T) { gl.scissor(box[0] + x, box[1], Math.min(T, box[2] - x), box[3]); gl.drawArrays(gl.TRIANGLES, 0, 3); }
    gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.FLOAT, px); if (s % 4 === 0) await new Promise((r) => setTimeout(r)); }
  const out = new Float32Array(W * H * 4); gl.readPixels(0, 0, W, H, gl.RGBA, gl.FLOAT, out);
  for (let i = 0; i < out.length; i++) { const p = i >> 2, x = p % W, y = (p / W) | 0; out[i] /= 4 * (x >= box[0] && x < box[0] + box[2] && y >= box[1] && y < box[1] + box[3] ? n + extra : n); }
  const bytes = new Uint8Array(out.buffer); let str = ""; for (let i = 0; i < bytes.length; i += 32768) str += String.fromCharCode(...bytes.subarray(i, i + 32768));
  return btoa(str);
}, { frag, planes, W, H, samples, cam, stones, stoneUp });
await browser.close();
console.log(`ring ${W}x${H}, ${samples} samples, ${((Date.now() - t0) / 1000).toFixed(1)} s`);

// The opening (inner edge, front and back of the band) in ring-image fractions, for the photo window.
const circle = (z) => Array.from({ length: 180 }, (_, i) => project([1.002 * Math.cos(i * 2 * rad), 1.002 * Math.sin(i * 2 * rad), z]));
const raw = join(tmpdir(), "ec-neelam-ring.f32");
writeFileSync(raw, Buffer.from(b64, "base64"));
writeFileSync(`${raw}.json`, JSON.stringify({ W, H, front: circle(0.11), rear: circle(-0.11), stone: project([0, 1.62, 0]), foot: project([0, -1.13, 0]) }));
const py = spawnSync("python", [join(dirname(fileURLToPath(import.meta.url)), "ec-neelam-ring.py"), raw], { stdio: "inherit" });
process.exit(py.status ?? 1);
