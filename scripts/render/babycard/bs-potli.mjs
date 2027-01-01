// Art of the baby card "Potli": a quilt tied into a bundle, hung on a ribbon from a stitched felt star.
//   node scripts/render/babycard/bs-potli.mjs [scale=0.8] [samples=32]
import { mkdirSync } from "node:fs";
import sharp from "sharp";
import { march, png, shadow } from "./bs-ghughro.march.mjs";

const scale = Number(process.argv[2] ?? 0.8), samples = Number(process.argv[3] ?? 32);
const out = "public/templates/babycard/bs-potli"; mkdirSync(out, { recursive: true });
// Units: the knot is the origin, the bundle hangs below it, the ribbon and star above.
const glsl = `
float star(vec2 p,float r,float k){ float a=atan(p.x,p.y); float s=6.28318/5.; a=abs(mod(a+s*.5,s)-s*.5); vec2 q=length(p)*vec2(sin(a),cos(a)); vec2 A=vec2(0,r),B=k*r*vec2(sin(s*.5),cos(s*.5)); vec2 e=B-A,w=q-A; vec2 b=w-e*clamp(dot(w,e)/dot(e,e),0.,1.); return length(b)*sign(e.x*w.y-e.y*w.x); }
// how far below the knot, 0..1, and the angle round the bundle
vec3 uvb(vec3 p){ vec3 q=p-vec3(0,-.80,0); return vec3(atan(p.x,p.z),clamp(-p.y/1.45,0.,1.),length(q)); }
float quilt(vec3 p){ float a=atan(p.x,p.z); // puffed diamonds between lines of stitching
  float y=p.y+.8; float v=y*3.4,u=a*12./6.28318; vec2 g=vec2(u+v*.5,u-v*.5); vec2 f=abs(fract(g)-.5); float e=min(.5-f.x,.5-f.y); float fade=smoothstep(-.28,-.62,p.y)*smoothstep(-1.47,-1.3,p.y); return fade*(1.-exp(-e*9.)); }
vec2 map(vec3 p){ vec2 h=vec2(1e3,0.); float r=length(p.xz),a=atan(p.x,p.z);
  if(p.y<.62){
    // bundle: a full drop, flat-bottomed a little, with gathers running into the knot
    float d=ell(p-vec3(0,-.84,0),vec3(.74,.64,.66)); d=smin(d,cap(p,vec3(0,-.42,0),vec3(0,-.03,0),.40,.085),.30);
    d=smax(d,-(p.y+1.42),.12);
    float gt=smoothstep(-.80,-.12,p.y); float folds=(sin(a*11.+sin(p.y*5.)*.6)*.6+.4*sin(a*19.+1.7)); d+=folds*.030*gt*(1.-.45*smoothstep(-.2,.0,p.y));
    d-=.034*quilt(p); h=U(h,d*.62,1.);
    // ruff above the knot: four quilt corners opening like petals
    { float t=clamp((p.y-.01)/.40,0.,1.); float f=sin(a*6.+.5)*.6+.4*sin(a*13.+2.); float rr=.075+.30*pow(t,1.25)+f*.075*t; float top=.33+.09*cos(a*4.-.6)+.02*f; float k=max(abs(r-rr)*.62-.013,max(p.y-top,-p.y)); h=U(h,k*.55,2.); }
    h=U(h,(length(vec2(r-.098-.008*sin(a*13.),max(abs(p.y)-.040,0.)))-.026)*.8,3.);
    // bow
    vec3 s=vec3(abs(p.x),p.yz)-vec3(.03,.0,.145); vec3 l=s-vec3(.20,.045,0); l.xy=rot(-.24)*l.xy; float lp=length(vec2(length(l.xy/vec2(.19,.10))-1.,0.))*.10; float zz=abs(l.z)-.055*smoothstep(-.2,.12,l.x)-.012; h=U(h,length(max(vec2(lp-.012,zz),0.))*.7-.006,3.);
    h=U(h,ell(vec3(p.x,p.y,p.z-.15),vec3(.062,.055,.045)),3.);
    for(int i=0;i<2;i++){ float sg=i==0?1.:-1.; float t=clamp(-p.y/.52,0.,1.); vec2 c=vec2(sg*(.04+.17*t+.03*sin(t*7.)),.16+.42*sin(t*1.5)+.03*sin(t*9.)); vec2 e=vec2(p.x,p.z)-c; e=rot(sg*.35)*e; float w=.028+.022*t; h=U(h,max(length(max(vec2(abs(e.x)-w,abs(e.y)-.004),0.))-.007,max(p.y,-p.y-.50-.05*abs(abs(e.x)/w)))*.55,3.); }
  }
  // ribbon to the star
  { float y=p.y; float tw=.35*sin(y*1.7)+y*.5; vec3 q=p; q.xz=rot(tw)*q.xz; float k=max(length(max(vec2(abs(q.x)-.026,abs(q.z)-.003),0.))-.005,max(.05-y,y-2.62)); h=U(h,k*.8,3.); }
  { vec3 q=p-vec3(0,2.86,0); q.xy=rot(.16)*q.xy; float s=star(q.xy,.44,.52); float th=.115*smoothstep(.02,-.20,s); float k=max(s-.035,abs(q.z)-.02-th); k=smax(s-.03,abs(q.z)-.03-th,.04); h=U(h,k*.6,4.);
    float ar=length(vec2(length(vec2(q.x,q.y-.50))-.05,q.z))-.012; h=U(h,ar,3.); }
  h=U(h,max(length(p.xz-vec2(-.088,0.))-.011,3.40-p.y)*.9,5.);
  return h; }
float fl(vec2 q,float r){ float a=atan(q.y,q.x); return length(q)-r*(.68+.32*cos(a*5.)); }
void mat(vec3 p,float id,inout vec3 n,inout M m){ vec3 blue=vec3(.20,.42,.68),deep=vec3(.065,.19,.38),cream=vec3(.90,.87,.80),gold=vec3(.78,.47,.13),pale=vec3(.60,.76,.89);
  m.rough=.6; float a=atan(p.x,p.z); float weave=.94+.12*ns(vec2(a*190.,p.y*190.));
  if(id<1.5){ float y=p.y+.8; float v=y*3.4,u=a*12./6.28318; vec2 g=vec2(u+v*.5,u-v*.5); vec2 c=floor(g),q=fract(g)-.5; float k=mod(c.x+c.y*2.,5.);
    m.alb=k<.5?cream:k<1.5?pale*.85:k<2.5?blue*.8:k<3.5?vec3(.80,.56,.27):vec3(.42,.62,.82); 
    // patches: flowers, dots, stripes
    vec2 w=vec2(q.x-q.y,q.x+q.y); if(k<.5){ vec2 r=w; if(fl(r,.20)<0.) m.alb=blue; if(length(r)<.05) m.alb=gold; } else if(k<1.5){ if(length(fract(w*4.+.5)-.5)<.17) m.alb=cream; } else if(k<2.5){ if(fl(w,.19)<0.) m.alb=cream; if(length(w)<.05) m.alb=gold; } else if(k<3.5){ if(abs(fract(w.x*5.)-.5)<.11) m.alb=cream; } else { vec2 z=fract(w*3.+.5)-.5; if(abs(z.x)+abs(z.y)<.17) m.alb=cream; }
    vec2 f=.5-abs(q); float e=min(f.x,f.y); float al=f.x<f.y?q.y:q.x; if(e<.055&&e>.022&&fract(al*9.)<.62) m.alb=cream*1.05; if(e<.012) m.alb*=.72;
    m.alb*=weave; }
  else if(id<2.5){ m.alb=cream*weave; vec2 z=fract(vec2(a*3.2,p.y*9.))-.5; float ed=.33+.09*cos(a*4.-.6)+.02*(sin(a*6.+.5)*.6+.4*sin(a*13.+2.))-p.y; if(length(z)<.16) m.alb=blue; if(ed<.055) m.alb=blue; if(abs(ed-.066)<.008) m.alb=gold; }
  else if(id<3.5){ m.alb=deep*1.25; m.coat=.9; m.rough=.3; }
  else if(id<4.5){ vec3 q=p-vec3(0,2.86,0); q.xy=rot(.16)*q.xy; float s=star(q.xy,.44,.52); m.alb=gold*(.9+.25*fbm(q.xy*50.)); float an=atan(q.x,q.y); if(abs(s+.045)<.009&&fract(an*13.)<.6) m.alb=cream; if(fl(q.xy,.105)<0.) m.alb=cream; if(length(q.xy)<.034) m.alb=blue; }
  else m.alb=deep; }`;
const W = Math.round(760 * scale), H = Math.round(2000 * scale); // 1.9 wide, 5 high
const r = await march({ glsl, W, H, samples, width: 1.9, pitch: 0.06, target: [0, 1.0, 0], step: 0.85, key: 0.9, amb: 0.74 });
await png(r).webp({ quality: 88, effort: 6 }).toFile(`${out}/potli.webp`);

// The wall: one plain quilted cloth, puffed between its seams, with the bundle's soft shadow.
// In the card the bundle is 62cqw wide at left 41cqw, top 3cqw.
const S = 1080, T = 2160, w = Math.round(S * 0.62), h = Math.round((w * H) / W);
const lines = (dx, dy) => { let d = ""; for (let i = -8; i < 20; i++) d += `M${i * 135 + dx} ${dy - 20}l${T * 0.62} ${T + 40}M${i * 135 + dx} ${dy - 20}l${-T * 0.62} ${T + 40}`; return d; };
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${S}" height="${T}"><defs><linearGradient id="g" x1="0" y1="0" x2=".5" y2="1"><stop offset="0" stop-color="#f3f9fd"/><stop offset=".55" stop-color="#e2effa"/><stop offset="1" stop-color="#cfe2f2"/></linearGradient><filter id="b"><feGaussianBlur stdDeviation="9"/></filter><filter id="t"><feTurbulence type="fractalNoise" baseFrequency=".5 .35" numOctaves="2"/><feColorMatrix values="0 0 0 0 .25 0 0 0 0 .4 0 0 0 0 .55 0 0 0 .5 -.14"/></filter></defs>
<rect width="${S}" height="${T}" fill="url(#g)"/><path d="${lines(5, 8)}" stroke="#86aeca" stroke-width="13" opacity=".34" filter="url(#b)" fill="none"/><path d="${lines(-6, -7)}" stroke="#fff" stroke-width="13" opacity=".7" filter="url(#b)" fill="none"/><path d="${lines(0, 0)}" stroke="#a9c8de" stroke-width="2.4" stroke-dasharray="13 9" opacity=".6" fill="none"/><rect width="${S}" height="${T}" filter="url(#t)" opacity=".12"/></svg>`;
const sh = await sharp(await shadow(r, 22 * scale + 0.3, [104, 146, 184], 0.36)).resize(w, h).png().toBuffer();
const left = Math.round(S * 0.41) + 34, top = Math.round(S * 0.03) + 40;
await sharp(Buffer.from(svg)).composite([{ input: await sharp(sh).extract({ left: 0, top: 0, width: Math.min(w, S - left), height: Math.min(h, T - top) }).png().toBuffer(), left, top, blend: "multiply" }]).webp({ quality: 82, effort: 6 }).toFile(`${out}/quilt.webp`);
