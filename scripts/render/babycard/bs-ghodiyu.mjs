// Art of the baby card "Ghodiyu": the Gujarati swing cradle. A turned-wood stand frames the card,
// a block-printed cloth hangs from its beam; wall and floor are painted with the same wooden blocks.
//   node scripts/render/babycard/bs-ghodiyu.mjs [scale=0.8] [samples=32]
import { mkdirSync } from "node:fs";
import sharp from "sharp";
import { march, png, shadow } from "./bs-ghughro.march.mjs";

const scale = Number(process.argv[2] ?? 0.8), samples = Number(process.argv[3] ?? 32);
const out = "public/templates/babycard/bs-ghodiyu"; mkdirSync(out, { recursive: true });
// Units: the card is 2 wide and 4 high, its middle is 0.
const glsl = `
float bead(float y,float c,float w,float h){ float t=(y-c)/w; return h*exp(-t*t); }
float postR(float y){ float r=.040+.012*sin(clamp((y+1.45)/1.35,0.,1.)*3.1416)+.012*sin(clamp((y-.0)/1.5,0.,1.)*3.1416);
  r+=bead(y,-1.47,.028,.030)+bead(y,-1.40,.016,.018)+bead(y,-.06,.045,.032)+bead(y,-.145,.018,.016)+bead(y,.025,.018,.016)+bead(y,1.49,.028,.03)+bead(y,1.42,.014,.016); return r; }
vec4 cloth(vec3 p){ // distance, fold phase, angle in the section, u
  float u=clamp(p.x/.64,-.995,.995),k=1.-u*u; float yt=1.36-.50*pow(k,.72),yb=1.33-.98*pow(k,.60); float h=max(yt-yb,.03),w=.045+.30*pow(k,.8);
  vec2 q=vec2(p.z,p.y-yt); float a=atan(q.x,-q.y); float e=length(q/vec2(w,h));
  float fold=sin(a*9.+u*2.)*.5+.5*sin(a*17.+1.3-u*3.); float amp=.016*smoothstep(.25,1.,abs(u))+.004;
  float d=(e-1.)*min(w,h)*.75+fold*amp; d=abs(d)-.008; d=max(max(d,q.y),abs(p.x)-.636); return vec4(d,fold,a,u); }
vec2 map(vec3 p){ vec3 s=vec3(abs(p.x),p.yz); vec2 h=vec2(1e3,0.);
  vec3 q=s-vec3(.865,0,0); float pr=length(q.xz);
  h=U(h,max(pr-postR(p.y),abs(p.y)-1.66)*.7,1.);
  h=U(h,box(q-vec3(0,1.73,0),vec3(.066,.075,.066),.012),1.);
  h=U(h,ell(q-vec3(0,1.855,0),vec3(.05,.058,.05)),2.); h=U(h,cyl(q-vec3(0,1.812,0),.058,.010,.008),2.);
  h=U(h,box(q-vec3(0,-1.60,0),vec3(.062,.10,.062),.012),1.);
  { vec3 f=q-vec3(0,-1.74,0); float l=abs(f.z); h=U(h,smax(box(f-vec3(0,0,0),vec3(.058,.05,.40),.02),f.y-.05+l*.12,.02),1.); }
  // beam, thicker in the middle, with lacquer rings
  { vec3 b=p-vec3(0,1.73,0); float x=s.x; float r=.040+bead(x,0.,.07,.022)+bead(x,.105,.014,.012)+bead(x,.48,.03,.02)+bead(x,.77,.02,.02); h=U(h,max(length(b.yz)-r,x-.82)*.75,3.); }
  // hooks and ropes that hold the cloth
  { vec3 b=s-vec3(.60,1.73,0); h=U(h,length(vec2(length(b.yz)-.052,b.x))-.014,4.); h=U(h,length(vec2(abs(b.x+.0)-.030,length(b.yz)-.050))-.012,4.);
    vec3 a=vec3(.60,1.68,0),c=vec3(.625,1.39,0); float tw=atan(p.z,s.x-.612); float rp=cap(s,a,c,.018,.018)+.004*sin(p.y*150.+tw*2.); h=U(h,rp*.7,4.);
    vec3 k=s-vec3(.625,1.375,0); h=U(h,(length(k/vec3(1.,1.25,1.))-.046+.004*sin(k.y*190.+k.x*60.))*.7,4.);
    // free ends of the cloth, flaring out past the knot
    vec3 t=s-vec3(.665,1.33,0); t.xy=rot(.35)*t.xy; float ty=clamp(-t.y/.17,0.,1.); float tr=mix(.018,.07,ty); float ta=atan(t.z,t.x); h=U(h,max(length(t.xz)-tr-.010*sin(ta*7.)*ty,abs(t.y+.085)-.085)*.5,8.); }
  if(p.y<1.42&&p.y>.2){ h=U(h,cloth(p).x*.6,5.);
    h=U(h,smin(ell(p-vec3(-.20,.86,.0),vec3(.19,.10,.17)),ell(p-vec3(.10,.80,0),vec3(.34,.085,.2)),.03),6.); }
  // three printed cloth birds' worth of colour: balls on threads over the cradle
  for(int i=0;i<3;i++){ float x=(float(i)-1.)*.19,y=i==1?1.27:1.36; vec3 b=p-vec3(x,y,0); h=U(h,length(b)-.052,i==1?7.:9.); h=U(h,cap(p,vec3(x,1.7,0),vec3(x,y,0),.004,.004),4.); h=U(h,length(b-vec3(0,.068,0))-.018,2.); h=U(h,max(length(b.xz)-.012-.02*clamp(-(b.y+.05)/.09,0.,1.),abs(b.y+.09)-.05)*.7,8.); }
  // pull cord: from the cloth, in a slack curve, to a turned handle
  { float t=clamp((.80-p.y)/.55,0.,1.); vec3 c=vec3(.43+.21*sin(t*1.5708)+.02*sin(t*9.)*(1.-t),p.y,.16*(1.-t)); float d=max(length(p-c)-.012+.003*sin(p.y*170.+p.x*80.),max(.25-p.y,p.y-.80)); h=U(h,d*.6,4.);
    vec3 b=p-vec3(.64,.20,0); h=U(h,max(length(b.xz)-.026-.014*cos(b.y*45.),abs(b.y)-.06)*.7,2.); h=U(h,length(b-vec3(0,-.075,0))-.026,3.); }
  return h; }
float leafd(vec2 q,vec2 r){ q=abs(q); return length(vec2(q.x/(r.x*(1.-.55*q.y/r.y)+.0001),q.y/r.y))-1.; }
void mat(vec3 p,float id,inout vec3 n,inout M m){ vec3 wa=vec3(.58,.29,.115),wb=vec3(.28,.115,.04),blue=vec3(.030,.135,.37),och=vec3(.72,.38,.09),wh=vec3(.88,.88,.84);
  m.rough=.10; 
  if(id<1.5){ m.coat=1.; m.alb=wood(vec3(p.x*1.4,p.y*.9,p.z),wa,wb); float y=p.y; if(abs(y+.06)<.034||abs(y-1.49)<.02||abs(y+1.47)<.02) m.alb=blue; if(abs(abs(y+.06)-.048)<.007) m.alb=och*1.1; }
  else if(id<2.5){ m.coat=1.; m.alb=blue; }
  else if(id<3.5){ m.coat=1.; m.alb=wood(vec3(p.y*1.4,p.x*.9,p.z),wa,wb); float x=abs(p.x); if(x<.045||abs(x-.48)<.02||abs(x-.77)<.014) m.alb=blue; if(abs(x-.062)<.007||abs(x-.507)<.006) m.alb=och*1.1; }
  else if(id<4.5){ m.alb=vec3(.80,.70,.54); m.rough=.9; }
  else if(id<5.5){ vec4 c=cloth(p); float a=c.z,u=c.w; vec3 ground=blue; float edge=1.5708-abs(a); // distance from the rim, in radians
    float x=p.x; float s=edge*.33; m.alb=ground*(.88+.24*fbm(p.xy*vec2(50.,50.)));
    float ink=step(.10,fbm(p.xy*70.)); // blocks never print quite solid
    vec2 g=vec2(x*7.6,s*9.2-1.4); float row=floor(g.y); g.x+=.5*mod(row,2.); vec2 q=fract(g)-.5; float cell=floor(g.x);
    if(row>=0.){ float b=leafd(q-vec2(0,.06),vec2(.15,.27)); if(b<0.) m.alb=mix(ground,wh,ink); if(leafd(q-vec2(0,.05),vec2(.075,.15))<0.) m.alb=och; 
      if(leafd(rot(.8)*(q-vec2(-.14,-.27)),vec2(.045,.12))<0.||leafd(rot(-.8)*(q-vec2(.14,-.27)),vec2(.045,.12))<0.) m.alb=mix(ground,wh,ink); if(length(fract(g+vec2(.5,.5))-.5)<.055) m.alb=wh; }
    if(s<.135){ m.alb=wh*.97; if(s>.022&&s<.112){ float z=x*11.; float f=abs(fract(z)-.5); if((s-.022)/.09<1.-abs(f*2.)) m.alb=blue; if(length(vec2(fract(z+.5)-.5,(s-.085)*11.))<.13) m.alb=och; } if(abs(s-.124)<.006||s<.012) m.alb=och; }
    if(abs(p.z)<.0) m.alb*=.5; }
  else if(id<6.5) m.alb=vec3(.93,.92,.88); else if(id<7.5) m.alb=och*1.15; else if(id<8.5) m.alb=blue*(1.+.4*sin(p.x*190.)); else m.alb=wh; }`;
const W = Math.round(1080 * scale), H = W * 2;
const r = await march({ glsl, W, H, samples, width: 2, pitch: 0.10, target: [0, 0, 0], step: 0.85, key: 0.95, amb: 0.72 });
await png(r).webp({ quality: 88, effort: 6 }).toFile(`${out}/cradle.webp`);

// Wall: limewash with faint printed butas near the cradle, a printed dado and floor, and the stand's shadow.
const S = 1080, T = 2160;
const buta = (x, y, k, c, o) => `<g transform="translate(${x} ${y}) scale(${k})" fill="${c}" opacity="${o}"><path d="M0-30C17-12 17 12 0 22-17 12-17-12 0-30Z"/><path d="M-4 30C-22 30-30 20-32 8-18 8-8 16-4 30ZM4 30C22 30 30 20 32 8 18 8 8 16 4 30Z"/><path d="M0-15C8-4 8 7 0 13-8 7-8-4 0-15Z" fill="#e3f1fb"/></g>`;
let wall = ""; for (let j = 0; j < 9; j++) for (let i = 0; i < 10; i++) wall += buta(i * 120 + (j % 2) * 60, 70 + j * 104, 0.8, "#2f6fb0", (0.17 * Math.min(1, Math.max(0, (9 - j) / 4))).toFixed(3));
let band = ""; for (let i = 0; i < 18; i++) band += `<path d="M${i * 60} 2060l30-46 30 46Z" fill="#2f6fb0"/><circle cx="${i * 60}" cy="2026" r="7" fill="#c98f4a"/>`;
for (let i = 0; i < 12; i++) band += buta(i * 98 + 2, 2116, 0.86, "#fff", 0.92).replace("#e3f1fb", "#2f6fb0");
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${S}" height="${T}"><defs><radialGradient id="g" cx=".38" cy=".2" r=".95"><stop offset="0" stop-color="#f6fbff"/><stop offset=".5" stop-color="#e6f2fb"/><stop offset="1" stop-color="#cfe3f3"/></radialGradient><filter id="n"><feTurbulence type="fractalNoise" baseFrequency=".012 .02" numOctaves="4" seed="4"/><feColorMatrix values="0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 .9 0 0 0 -.25"/></filter></defs>
<rect width="${S}" height="${T}" fill="url(#g)"/>${wall}<rect width="${S}" height="${T}" filter="url(#n)" opacity=".55"/><rect y="2000" width="${S}" height="160" fill="#eef6fc"/><rect y="2062" width="${S}" height="98" fill="#2f6fb0"/><rect y="1998" width="${S}" height="5" fill="#c98f4a"/><rect y="2060" width="${S}" height="4" fill="#c98f4a"/>${band}</svg>`;
const sh = await sharp(await shadow(r, 26 * scale + 0.3, [84, 128, 170], 0.3)).resize(S, T).png().toBuffer();
const moved = await sharp({ create: { width: S, height: T, channels: 4, background: "#0000" } }).composite([{ input: await sharp(sh).extract({ left: 0, top: 0, width: S - 26, height: T - 34 }).png().toBuffer(), left: 26, top: 34 }]).png().toBuffer();
await sharp(Buffer.from(svg)).composite([{ input: moved, blend: "multiply" }]).webp({ quality: 84, effort: 6 }).toFile(`${out}/wall.webp`);
