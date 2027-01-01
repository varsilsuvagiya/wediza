// Draws the art of the baby card "Panchang": a tear-off calendar pad on a lime wall, and the kumkum ring for the event day.
//   node scripts/render/babycard/bs-panchang.mjs [width=1080] [samples=20] [out.png]
// Also holds render(): a small WebGL path tracer used by bs-yaadein, bs-sohar, bs-champ and bs-chatai.
// Units: cqw, y goes down, z comes towards the viewer. Everything is a distance field.
import { mkdir } from "node:fs/promises";
import { dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright-core";
import sharp from "sharp";

const COMMON = `#version 300 es
precision highp float; precision highp sampler2D;
uniform sampler2D T; uniform vec2 res, size; uniform float fr; out vec4 o;
uint sd; float rnd(){ sd = sd*747796405u+2891336453u; uint w=((sd>>((sd>>28u)+4u))^sd)*277803737u; return float((w>>22u)^w)/4294967296.; }
float h2(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
float ns(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+1.),f.x),f.y); }
float fbm(vec2 p){ float a=.5,s=0.; for(int i=0;i<5;i++){ s+=a*ns(p); p=mat2(1.6,1.2,-1.2,1.6)*p; a*=.5; } return s; }
vec3 srgb(int h){ vec3 c=vec3((h>>16)&255,(h>>8)&255,h&255)/255.; return pow(c,vec3(2.2)); }
mat2 rot(float a){ float c=cos(a),s=sin(a); return mat2(c,s,-s,c); }
float smin(float a,float b,float k){ float h=max(k-abs(a-b),0.)/k; return min(a,b)-h*h*k*.25; }
float box2(vec2 p,vec2 b,float r){ vec2 d=abs(p)-b+r; return length(max(d,0.))+min(max(d.x,d.y),0.)-r; }
float box3(vec3 p,vec3 b,float r){ vec3 d=abs(p)-b+r; return length(max(d,0.))+min(max(d.x,max(d.y,d.z)),0.)-r; }
float ext(float e,float z,float h,float r){ vec2 w=vec2(e,abs(z)-h)+r; return min(max(w.x,w.y),0.)+length(max(w,0.))-r; }
float seg(vec3 p,vec3 a,vec3 b,out float h){ vec3 q=p-a,d=b-a; h=clamp(dot(q,d)/dot(d,d),0.,1.); return length(q-d*h); }
float ink(float d,float w){ return smoothstep(w+.08,w-.08,abs(d)); }
vec4 tx(vec2 p){ vec4 c=texture(T,p/size); return vec4(pow(c.rgb,vec3(2.2)),c.a); }
// marigold seen from above; sh is light in the petals and dark between them
float gendaH(vec2 q,float R,out float sh){ float r=length(q)/R,a=atan(q.y,q.x); float k=r*4.6; float best=0.; sh=.35; 
  for(int i=0;i<2;i++){ float ring=floor(k)+float(i); float n=5.+ring*5.; float u=a/6.2832*n+h2(vec2(ring,3.))*9.; float id=floor(u); float f=fract(u)-.5; float w=.8+.5*h2(vec2(id,ring)); float t=ring+.55*(h2(vec2(ring,id))-.5)-k+.15+.12*cos(f*18.); float v=clamp(1.-f*f*3.4*w,0.,1.)*smoothstep(-.12,.1,t)*(1.-.45*clamp(t,0.,1.5)); if(v>best){best=v; sh=.35+.65*v;} }
  return sqrt(max(0.,1.-r*r*.92))*R*.62+best*R*.13; }
float genda(vec3 p,float R,out float sh){ sh=.5; float b=length(p/vec3(1.,1.,.8))-R*1.02; if(b>R*.3) return b*.8; float r=length(p.xy); float e=r-R*(.97+.05*cos(atan(p.y,p.x)*17.)); float h=gendaH(p.xy*min(1.,R*.97/max(r,.001)),R,sh); return max((p.z-h)*.5,e*.7); }
// long leaf along x, L half length, W half width
float leaf2(vec2 q,float L,float W){ float x=q.x/L; float w=W*sqrt(max(0.,1.-x*x))*(1.-.35*x)*(1.-.25*x*x); return max(abs(q.y)-w,abs(q.x)-L)*.8; }
float leaf(vec3 p,float L,float W,float bend){ float e=leaf2(p.xy,L,W); if(e>3.) return e*.8; float h=.35*abs(p.y)-.06*sin(p.x*4.5/W*1.3-abs(p.y)*3.)*.5+bend*(p.x*p.x)/L; return max(e,abs(p.z-h)-.09)*.7; }
int mat;
`;
const MAIN = `
bool march(vec3 ro,vec3 rd,float tm,out vec3 p){ float t=.03; for(int i=0;i<STEPS;i++){ p=ro+rd*t; if(p.z>ZT&&rd.z>0.) return false; float d=map(p); if(d<.008) return true; t+=d*.92; if(t>tm) return false; } return rd.z<0.; }
vec3 nrm(vec3 p){ vec3 n=vec3(0,0,1e-6); for(int i=min(0,int(fr));i<4;i++){ vec3 e=.5773*(2.*vec3(((i+3)>>1)&1,(i>>1)&1,i&1)-1.); n+=e*map(p+NE*e); } return normalize(n); }
vec3 sky(vec3 d){ return mix(vec3(.54,.53,.52),vec3(.86,.90,1.),clamp(.5-.5*d.y-.2*d.x,0.,1.))*SKY; }
vec3 env(vec3 d){ float b=smoothstep(.8,.95,dot(d,LD)); float s=smoothstep(.16,.1,abs(d.x-.35*d.y-.28))*smoothstep(-.2,.2,-d.y+.3); return sky(d)*.8+b*vec3(4.6,4.3,3.9)+s*vec3(.9); }
void main(){ vec2 fc=gl_FragCoord.xy; sd=uint(fc.x)*1973u+uint(fc.y)*64937u+uint(fr)*26699u; rnd();rnd();
  vec2 px=vec2(fc.x-.5+rnd(),res.y-fc.y-.5+rnd())/res.x*size.x; vec2 of=VIEW;
  vec3 rd=normalize(vec3(-of,-1.)), ro=vec3(px+of*ZT,ZT),p; march(ro,rd,ZT*3.+40.,p); map(p); int m=mat; vec3 n=nrm(p),g=n; float coat; vec3 c=alb(p,m,n,coat);
  vec3 ld=normalize(LD+SOFT*(vec3(rnd(),rnd(),rnd())-.5)*2.),q; vec3 s=p+g*.04; float nl=max(0.,dot(n,ld)); vec3 col=vec3(0.);
  if(nl>0.&&!march(s,ld,ZT*2.5,q)) col+=c*LC*nl*gobo(p);
  float u=6.2832*rnd(),v=rnd(); vec3 tt=normalize(abs(n.z)<.9?cross(n,vec3(0,0,1)):cross(n,vec3(1,0,0))),bb=cross(n,tt); vec3 hd=normalize(sqrt(v)*(cos(u)*tt+sin(u)*bb)+sqrt(1.-v)*n);
  if(march(s,hd,26.,q)){ map(q); int m2=mat; vec3 n2=nrm(q); float cc; vec3 c2=alb(q,m2,n2,cc); vec3 r; float l2=max(0.,dot(n2,LD)); if(l2>0.&&march(q+n2*.05,LD,ZT*2.,r)) l2=0.; col+=c*c2*(LC*l2+.24); } else if(hd.z>0.) col+=c*sky(hd);
  if(coat>1.5){ float ro2=coat>2.5?.3:.06; vec3 rf=reflect(rd,normalize(n+ro2*(vec3(rnd(),rnd(),rnd())-.5))); vec3 e=min(env(rf),vec3(4.)); if(march(s,rf,24.,q)){ map(q); int k=mat; vec3 a=nrm(q); float cc; e=alb(q,k,a,cc)*.85; } col=c*e*1.25+col*.14; }
  else if(coat>0.){ vec3 rf=reflect(rd,normalize(n+.07*(vec3(rnd(),rnd(),rnd())-.5))); float F=.035+.965*pow(1.-max(0.,dot(n,-rd)),5.); if(!march(s,rf,20.,q)) col+=coat*F*min(env(rf),vec3(3.))*.8; else col+=F*.1; }
  o=vec4(min(col,vec3(6.)),1.); }`;
const SHOW = `#version 300 es
precision highp float; uniform sampler2D A; uniform vec2 res; out vec4 o;
float h(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
void main(){ ivec2 P=ivec2(gl_FragCoord.xy); vec3 m=texelFetch(A,P,0).rgb/texelFetch(A,P,0).a,c=vec3(0.); float w=0.; // evens out the sampling grain, keeps edges
  for(int y=-3;y<4;y++) for(int x=-3;x<4;x++){ vec4 a=texelFetch(A,clamp(P+ivec2(x,y),ivec2(0),ivec2(res)-1),0); vec3 e=a.rgb/a.a,d=(sqrt(e)-sqrt(m))/GRAIN; float k=exp(-dot(d,d)-float(x*x+y*y)/7.); c+=e*k; w+=k; }
  c*=.56/w; c=(1.-exp(-c*1.55))*1.12; float l=dot(c,vec3(.3,.6,.1)); c=max(mix(vec3(l),c,1.14),0.); vec2 u=gl_FragCoord.xy/res-.5; c*=1.-.22*dot(u,u); c=pow(clamp(c,0.,1.),vec3(1./2.2)); c+=(h(gl_FragCoord.xy)-.5)*.008; o=vec4(c,1.); }`;
const DEFAULTS = { ZT: "14.", STEPS: "100", NE: ".04", SKY: ".72", LD: "normalize(vec3(-.62,-.72,1.18))", LC: "(vec3(1.,.93,.82)*1.95)", SOFT: ".16", VIEW: "vec2(.16,.28)" };

/** scene: { glsl: map + alb (+ gobo), paint(g) draws the printed colours in scene units, defs, size } */
export async function render(out, { glsl, paint, defs = {}, size = [100, 200] }, W = 1080, N = 20, quality = 82) {
  const d = { ...DEFAULTS, ...defs };
  const fs = COMMON + Object.entries(d).map(([k, v]) => `#define ${k} ${v}`).join("\n") + "\n" + (glsl.includes("float gobo(") ? "" : "float gobo(vec3 p){ return 1.; }\n") + glsl + MAIN;
  const browser = await chromium.launch({ channel: "chrome", args: ["--use-angle=vulkan", "--enable-gpu", "--ignore-gpu-blocklist"] });
  try {
    const page = await browser.newPage();
    page.on("console", (m) => m.text().includes("Driver") || console.log(m.text())); page.on("pageerror", (e) => console.log("error", e.message));
    const data = await page.evaluate(({ fs, show, paint, W, N, size }) => {
      const H = Math.round((W * size[1]) / size[0]), c = document.createElement("canvas"); c.width = W; c.height = H;
      const gl = c.getContext("webgl2", { preserveDrawingBuffer: true }); gl.getExtension("EXT_color_buffer_float"); gl.getExtension("OES_texture_float_linear"); gl.getExtension("EXT_float_blend");
      const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(x)); return x; };
      const prog = (f) => { const p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, "#version 300 es\nvoid main(){ vec2 p=vec2(gl_VertexID&1,gl_VertexID>>1)*4.-1.; gl_Position=vec4(p,0,1); }")); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, f)); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(p)); return p; };
      const set = (f) => { for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, f); for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE); };
      const pc = new OffscreenCanvas(1600, Math.round((1600 * size[1]) / size[0])), g = pc.getContext("2d"); g.scale(1600 / size[0], 1600 / size[0]);
      if (paint) new Function("g", `(${paint})(g)`)(g);
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, pc); set(gl.LINEAR);
      const acc = gl.createTexture(); gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, acc); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, W, H, 0, gl.RGBA, gl.FLOAT, null); set(gl.NEAREST);
      const fb = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, acc, 0);
      const P = prog(fs), S = prog(show), U = (p, n) => gl.getUniformLocation(p, n), t0 = performance.now();
      gl.useProgram(P); gl.uniform1i(U(P, "T"), 0); gl.uniform2f(U(P, "res"), W, H); gl.uniform2f(U(P, "size"), size[0], size[1]);
      gl.viewport(0, 0, W, H); gl.enable(gl.SCISSOR_TEST); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.bindTexture(gl.TEXTURE_2D, null);
      const B = 120, one = new Float32Array(4);
      for (let i = 0; i < N; i++) { gl.uniform1f(U(P, "fr"), i); for (let y = 0; y < H; y += B) { gl.scissor(0, y, W, B); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.readPixels(0, y, 1, 1, gl.RGBA, gl.FLOAT, one); } }
      gl.disable(gl.BLEND); gl.disable(gl.SCISSOR_TEST); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.bindTexture(gl.TEXTURE_2D, acc);
      gl.useProgram(S); gl.uniform1i(U(S, "A"), 2); gl.uniform2f(U(S, "res"), W, H); gl.drawArrays(gl.TRIANGLES, 0, 3);
      console.log("drawn in", Math.round((performance.now() - t0) / 1000), "s");
      return c.toDataURL("image/png");
    }, { fs, show: SHOW.replace("GRAIN", (0.5 / Math.sqrt(N)).toFixed(3)), paint: paint?.toString(), W, N, size });
    await save(out, data, quality);
  } finally { await browser.close(); }
}
async function save(out, data, quality) {
  await mkdir(dirname(out), { recursive: true });
  const img = sharp(Buffer.from(data.split(",")[1], "base64"));
  const info = await (out.endsWith(".png") ? img.png() : img.webp({ quality, effort: 6, smartSubsample: true })).toFile(out);
  console.log(out, info.width, info.height, Math.round(info.size / 1024) + " KB");
}
/** node <key>.mjs [width] [samples] [out.png] */
export const args = (key, file = "scene") => { const [w = 1080, n = 20, out = `public/templates/babycard/${key}/${file}.webp`] = process.argv.slice(2); return [Number(w), Number(n), out]; };

const calendar = {
  defs: { ZT: "13." },
  paint: (g) => {
    // folk flowers painted on the red bar (x 7-93, y 21-33)
    const petal = (x, y, r, n, c) => { g.fillStyle = c; for (let i = 0; i < n; i++) { g.save(); g.translate(x, y); g.rotate((i / n) * 6.2832); g.beginPath(); g.ellipse(0, -r * 0.62, r * 0.3, r * 0.42, 0, 0, 7); g.fill(); g.restore(); } };
    const leaf = (x, y, a, l, c) => { g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = c; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(l / 2, -l * 0.3, l, 0); g.quadraticCurveTo(l / 2, l * 0.3, 0, 0); g.fill(); g.restore(); };
    g.lineWidth = 0.35; g.strokeStyle = "#f3c35a"; g.lineCap = "round";
    for (const s of [-1, 1]) { g.beginPath(); for (let i = 0; i <= 60; i++) { const x = 50 + s * (6 + i * 0.5), y = 27.2 + Math.sin(i * 0.36) * 1.9; if (i) g.lineTo(x, y); else g.moveTo(x, y); } g.stroke();
      for (let i = 0; i < 7; i++) { const x = 50 + s * (9 + i * 4.3), up = i % 2 ? 1 : -1; leaf(x, 27.2 - up * 0.8, s > 0 ? -up * 0.8 : Math.PI + up * 0.8, 3, i % 3 ? "#8fb08f" : "#dfe6c9"); petal(x + s * 2, 27.2 + up * 2, 1.35, 5, "#fff1da"); g.fillStyle = "#f0b43c"; g.beginPath(); g.arc(x + s * 2, 27.2 + up * 2, 0.42, 0, 7); g.fill(); } }
    petal(50, 27.2, 4.5, 12, "#fff1da"); petal(50, 27.2, 2.9, 8, "#f0b43c"); g.fillStyle = "#8c1a14"; g.beginPath(); g.arc(50, 27.2, 0.9, 0, 7); g.fill();
  },
  glsl: `
const vec2 PC=vec2(50.,111.5), PB=vec2(40.,78.5);
float cornerC(vec2 p){ return ((p.x-90.)+(p.y-190.))*.7071+12.5; } // >0 in the corner that lifts
float curl(vec3 p){ float c=cornerC(p.xy), t=((p.x-90.)-(p.y-190.))*.7071; vec2 q=vec2(c,p.z-1.75-4.2); float a=atan(q.x,-q.y); float s=4.2*a; float d=abs(length(q)-4.2)-.06; if(a<0.) d=max(d,-c); return max(d,max(abs(t)-(12.5-s),a<-.02?9.:-1.)*.7); }
float map(vec3 p){ float d=p.z; mat=0; float e,x;
  // pad of leaves
  float e0=box2(p.xy-PC,PB,.3)+.12*(ns(vec2(p.z*9.,1.))-.5); x=max(e0,p.z-1.55)*.9; if(x<d){d=x;mat=1;}
  e=box2(p.xy-PC,PB,.3); float h=1.72+.25*smoothstep(165.,191.,p.y)*ns(p.xy*.05); float c=cornerC(p.xy);
  x=max(max(e,c),abs(p.z-h)-.07)*.9; if(x<d){d=x;mat=2;}
  if(p.x>70.&&p.y>165.){ x=curl(p)*.8; if(x<d){d=x;mat=3;} }
  // torn strips of the months before
  for(int i=0;i<2;i++){ float yb=35.2+1.1*fbm(vec2(p.x*.55+float(i)*40.,2.))+.5*ns(vec2(p.x*3.,float(i)))-float(i)*.45+.9*float(i==0)*smoothstep(30.,8.,p.x); x=max(max(abs(p.x-50.)-40.1,p.y-yb),abs(p.z-2.05-.32*float(i)-.22*smoothstep(33.,37.,p.y))-.06)*.8; x=max(x,30.-p.y); if(x<d){d=x;mat=4;} }
  // painted bar
  vec3 q=p-vec3(50.,27.2,2.); x=box3(q,vec3(43.,6.,2.1),1.); if(x<d){d=x;mat=5;}
  for(int s=-1;s<2;s+=2){ vec3 r=p-vec3(50.+float(s)*40.,27.2,4.1); x=length(r*vec3(1,1,1.5))-1.15; if(x<d){d=x*.8;mat=6;} }
  // nail and cord
  vec3 nl=p-vec3(50.,6.5,0.); x=max(length(nl.xy)-.7,nl.z-4.); vec3 nh=nl-vec3(0,0,4.); x=min(x,length(nh*vec3(1,1,1.7))-1.75); x*=.75; if(x<d){d=x;mat=6;}
  float k; for(int s=-1;s<2;s+=2){ vec3 A=vec3(50.+float(s)*.7,6.2,2.3),B=vec3(50.+float(s)*26.,22.,3.9); x=seg(p,A,B,k); vec3 dir=normalize(B-A); vec3 w=p-mix(A,B,k); float a=atan(w.z,dot(w,vec3(-dir.y,dir.x,0.))); x=(x-.42-.07*cos(2.*a+k*130.))*.8; if(x<d){d=x;mat=7;} vec3 kn=p-B; x=(length(kn)-.95-.08*sin(kn.x*7.+kn.y*5.))*.8; if(x<d){d=x;mat=7;} }
  // marigolds and mango leaves tucked behind the bar
  if(p.x<46.&&p.y<44.){ float sh; vec3 l=p-vec3(21.,15.5,4.5); l.xy=rot(.38)*l.xy; x=leaf(l,11.,2.8,.16); if(x<d){d=x;mat=8;} l=p-vec3(9.,10.,3.5); l.xy=rot(1.25)*l.xy; x=leaf(l,10.,2.7,.1); if(x<d){d=x;mat=8;} l=p-vec3(6.,31.,5.2); l.xy=rot(-1.75)*l.xy; x=leaf(l,10.,2.6,-.12); if(x<d){d=x;mat=8;}
    x=genda(p-vec3(9.5,20.5,4.6),6.6,sh); if(x<d){d=x;mat=9;} x=genda(p-vec3(19.6,16.8,4.2),4.7,sh); if(x<d){d=x;mat=10;} x=genda(p-vec3(4.,11.6,3.4),4.2,sh); if(x<d){d=x;mat=11;} }
  return d; }
float gobo(vec3 p){ // soft light through a window grille, on the wall only
  if(p.z>.3) return 1.; vec2 q=rot(.3)*(p.xy-vec2(34.,70.)); vec2 f=abs(q/vec2(34.,31.)); f.y=abs(f.y-2.*floor(f.y*.5+.5)); float b=smoothstep(1.,.86,abs(q.x)/46.)*smoothstep(.04,.13,abs(f.x))*smoothstep(.04,.14,f.y); return mix(.66,1.06,b); }
vec3 alb(vec3 p,int m,inout vec3 n,out float coat){ coat=0.; float f=fbm(p.xy*2.1),g=fbm(p.xy*vec2(.12,.1)+3.);
  if(m==0){ n=normalize(n+vec3(fbm(p.xy*1.3)-.48,fbm(p.xy*1.3+40.)-.48,0.)*.3+vec3(fbm(p.xy*8.)-.48,fbm(p.xy*8.+9.)-.48,0.)*.1); return srgb(0x9db6a2)*(.9+.16*g+.05*f); }
  vec3 paper=srgb(0xfffbf0)*(.955+.05*fbm(p.xy*5.));
  if(m==1){ float l=ns(vec2(p.z*22.,p.x*.05)); return n.z>.6?paper*.94:mix(srgb(0xd9ccb0),srgb(0xfbf3e0),l); }
  if(m==2||m==4){ n=normalize(n+vec3(f-.48,fbm(p.yx*2.)-.48,0.)*.03); return m==4?paper*.97:paper; }
  if(m==3) return paper*.97;
  if(m==5){ coat=.9; float w=fbm(p.xy*vec2(.35,5.)); n=normalize(n+vec3(0.,w-.5,0.)*.05); vec3 c=srgb(0xb3261e)*(.9+.18*w); float e=box2(p.xy-vec2(50.,27.2),vec2(43.,6.),1.); c=mix(c,srgb(0xf0b849),ink(e+1.15,.16)*step(3.,p.z)); vec4 t=tx(p.xy); if(p.z>3.5) c=mix(c,t.rgb,t.a*.96); return c; }
  if(m==6){ coat=2.; return srgb(0xe2b25a); }
  if(m==7) return srgb(0xf1e4c6)*(.9+.2*f);
  if(m==8){ coat=.5; return mix(srgb(0x2f5c36),srgb(0x6c9450),fbm(p.xy*.6))*(.92+.16*f); }
  float sh; vec3 o=m==9?vec3(9.5,20.5,6.6):m==10?vec3(19.6,16.8,4.7):vec3(4.,11.6,4.2); gendaH(p.xy-o.xy,o.z,sh); vec3 a=m==10?srgb(0xffc62e):srgb(0xf58a1c); return mix(srgb(0xb8430a),a,smoothstep(.3,.95,sh)); }
`,
};

/** Ring of kumkum paste drawn with a finger: many dry strands round a wobbly circle. */
async function ring(out) {
  const browser = await chromium.launch({ channel: "chrome" });
  try {
    const page = await browser.newPage();
    const data = await page.evaluate(() => {
      const S = 480, c = document.createElement("canvas"); c.width = c.height = S; const g = c.getContext("2d"); let s = 7; const R = () => (s = (s * 16807) % 2147483647) / 2147483647;
      g.lineCap = "round";
      for (let i = 0; i < 150; i++) {
        const o = (R() + R() - 1) * 24, edge = Math.abs(o) / 24, a0 = -2.2 + R() * 0.28 + edge * 0.15, a1 = a0 + 6.55 - R() * 0.5 - edge * 0.3; let on = true, left = 40 + R() * 200;
        for (let a = a0; a < a1; a += 0.02) {
          if (--left < 0) { on = !on; left = on ? 20 + R() * 160 : R() * 22 * (0.3 + edge * 2); } if (!on) continue;
          const thick = 0.72 + 0.34 * Math.sin(a * 1.1 + 1.2), r = (b) => 190 + 7 * Math.sin(b * 2 + 1) + 4 * Math.sin(b * 3) - (b - a0) * 2.4 + o * thick;
          g.strokeStyle = `rgba(${165 + R() * 30},${22 + R() * 22},${18 + R() * 16},${0.55 + R() * 0.3})`; g.lineWidth = 1.6 + R() * 2.4;
          g.beginPath(); g.moveTo(S / 2 + r(a) * Math.cos(a), S / 2 + r(a) * 0.95 * Math.sin(a)); g.lineTo(S / 2 + r(a + 0.022) * Math.cos(a + 0.022), S / 2 + r(a + 0.022) * 0.95 * Math.sin(a + 0.022)); g.stroke();
        }
      }
      for (let i = 0; i < 90; i++) { const a = R() * 7, r = 190 + (R() - 0.5) * 84; g.fillStyle = `rgba(178,34,26,${0.25 + R() * 0.5})`; g.beginPath(); g.arc(S / 2 + r * Math.cos(a), S / 2 + r * 0.95 * Math.sin(a), 0.7 + R() * 1.7, 0, 7); g.fill(); }
      return c.toDataURL("image/png");
    });
    await save(out, data, 80);
  } finally { await browser.close(); }
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [w, n, out] = args("bs-panchang");
  await render(out, calendar, w, n);
  if (out.endsWith(".webp")) await ring("public/templates/babycard/bs-panchang/ring.webp");
}
