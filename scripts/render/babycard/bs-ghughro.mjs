// Art of the baby card "Ghughro": a turned wooden rattle with brass bells. Its lacquer is neutral grey;
// tint.webp is the mask through which the card lays the accent colour on it.
//   node scripts/render/babycard/bs-ghughro.mjs [scale=1] [samples=64]
import { mkdirSync } from "node:fs";
import sharp from "sharp";
import { march, png, shadow } from "./bs-ghughro.march.mjs";

const scale = Number(process.argv[2] ?? 1), samples = Number(process.argv[3] ?? 64);
const out = "public/templates/babycard/bs-ghughro"; mkdirSync(out, { recursive: true });
// Units: the middle of the ring has radius 1. The handle runs up and to the right.
const glsl = `
const float BR=1.35; const float HA=-.70; // handle angle from straight up
vec3 hs(vec3 p){ p.xy=rot(HA)*p.xy; return p; }
float prof(float y){ // turned handle, y from the ring outwards
  float r=.115+.04*sin(clamp((y-1.35)/.75,0.,1.)*3.1416);
  r+=.075*exp(-pow((y-1.24)/.045,2.))+.05*exp(-pow((y-1.35)/.03,2.))+.05*exp(-pow((y-2.02)/.03,2.))+.075*exp(-pow((y-2.12)/.05,2.));
  return r; }
vec2 map(vec3 p){
  float r=length(p.xy),a=atan(p.y,p.x);
  // ring: rounded section with two turned beads and a bevel to the window
  vec2 q=vec2(r-1.,p.z); float d=length(max(abs(q)-vec2(.115,.07),0.))-.06;
  d=smax(d,-(length(vec2(r-1.0,p.z-.155))-.045),.02);
  d=smin(d,length(vec2(r-.875,p.z-.085))-.045,.02); vec2 h=vec2(d,1.);
  vec3 s=hs(p); float hr=length(s.xz);
  float e=max(hr-prof(s.y),abs(s.y-1.66)-.5)*.75; h=U(h,e,2.);
  h=U(h,ell(s-vec3(0,2.3,0),vec3(.235,.22,.235)),3.);
  h=U(h,length(vec2(length(s.xz)-.1,s.y-2.17))-.03,5.);
  // bells, hung round the ring in the free 280 degrees
  float ang=a-(1.5708-.70-3.14159); ang=atan(sin(ang),cos(ang)); float st=.43; float k=clamp(floor(ang/st+.5),-5.,5.); float an=ang-k*st;
  vec3 b=vec3(r*sin(an),r*cos(an)-BR,p.z);
  if(r>1.05){ 
    float bell=length(b)-.137; 
    float slit=min(max(abs(b.x)-.012,.03-b.y),length(b.xy-vec2(0,.03))-.024);
    bell=max(bell,-max(slit,-(length(b)-.112)));
    bell=min(bell,length(vec2(length(b.xz)-.136,b.y+.012))-.012);
    h=U(h,bell,4.);
    h=U(h,length(vec2(length(b.xy-vec2(0,-.155))-.035,b.z))-.011,4.);
    h=U(h,length(vec2(length(b.yz-vec2(-.19,.0))-.03,b.x))-.012,4.);
  } else h.x=min(h.x,max(1.19-r,.02)+.0);
  // ribbon wound where handle meets ring
  return h; }
void mat(vec3 p,float id,inout vec3 n,inout M m){
  float r=length(p.xy); vec3 s=hs(p); vec3 wa=vec3(.80,.50,.25),wb=vec3(.42,.20,.075);
  m.coat=1.; m.rough=.09;
  if(id<1.5){ float a=atan(p.y,p.x); m.alb=wood(vec3((r-1.)*1.6+.05*sin(a*2.),a*1.2,p.z),wa,wb);
    float g=abs(r-1.08); 
    if(r<.925){ m.alb=vec3(.80); m.tint=1.; }
    // painted petals in the groove between two fine lines
    float u=fract(a*24./6.28318)-.5; float pet=length(vec2(u*.26,(r-1.0)))-.034*(1.-.4*abs(u)*2.);
    if(pet<0.&&p.z>.05){ m.alb=vec3(.9); m.tint=1.; }
    if(abs(r-1.085)<.006||abs(r-1.105)<.0035) { m.alb=vec3(.80); m.tint=1.; }
  } else if(id<2.5){ m.alb=wood(vec3(s.x,s.y*.8,s.z),wa,wb);
    float y=s.y; bool t=abs(y-1.24)<.05||abs(y-2.10)<.052||abs(y-1.69)<.1;
    if(t){ m.alb=vec3(.80); m.tint=1.; }
    if(abs(y-1.69)<.1){ float a=atan(s.x,s.z); float u=fract(a*7./6.283)-.5; float f=length(vec2(u*.1*1.1,y-1.69)); float pe=atan(u*.11,y-1.69); if(f<.034+.012*cos(pe*6.)) { m.alb=f<.014?vec3(.95,.66,.16):vec3(.97,.94,.88); m.tint=0.; } }
    if(abs(abs(y-1.69)-.112)<.01){ m.alb=vec3(.93,.66,.2); }
  } else if(id<3.5){ m.alb=vec3(.80); m.tint=1.; m.rough=.05; }
  else { m.alb=vec3(.95,.72,.34); m.metal=1.; m.rough=.13;
    float ang=atan(p.y,p.x)-(1.5708-.70-3.14159); ang=atan(sin(ang),cos(ang)); float an=ang-clamp(floor(ang/.43+.5),-5.,5.)*.43; vec3 b=vec3(r*sin(an),r*cos(an)-BR,p.z);
    if(length(b)<.137*.97&&length(b)>.1) m.alb=vec3(.10,.05,.015); }
}`;
const W = Math.round(1160 * scale), H = W;
const width = 3.66, cx = 0.3, cy = 0.3;
const r = await march({ glsl, W, H, samples, width, target: [cx, cy, 0], step: 0.8, key: 0.8, amb: 0.62, exposure: 0.84 });
const px = W / width, c = { x: W / 2 - cx * px, y: H / 2 + cy * px };
console.log("window centre", c.x / W, c.y / H, "radius", (0.845 * px) / W);
await sharp(await shadow(r, 18 * scale + 0.3, [40, 48, 72], 0.42)).resize(580).webp({ quality: 70 }).toFile(`${out}/shadow.webp`);
await png(r).webp({ quality: 88, effort: 6 }).toFile(`${out}/rattle.webp`);
const t = Buffer.alloc(W * H * 4); for (let i = 0; i < W * H; i++) t[i * 4 + 3] = (r.aux[i * 4] * r.rgba[i * 4 + 3]) / 255;
await sharp(t, { raw: { width: W, height: H, channels: 4 } }).webp({ quality: 90, effort: 6 }).toFile(`${out}/tint.webp`);
