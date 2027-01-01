// Draws the art of the baby card "Chatai": a picnic seen from above, with a woven mat, a steel tiffin, dhokla, mango slices and a folded cloth.
//   node scripts/render/babycard/bs-chatai.mjs [width=1080] [samples=20] [out.png]
import { args, render } from "./bs-panchang.mjs";

const scene = {
  defs: { ZT: "24.", STEPS: "110", VIEW: "vec2(.06,.1)", LD: "normalize(vec3(-.62,-.66,1.1))" },
  glsl: `
const vec2 T1=vec2(24.,25.), T2=vec2(73.,19.), PL=vec2(80.,179.), CC=vec2(50.,103.5);
vec2 cl(vec2 p){ return rot(.016)*(p-CC); }
float wedge(vec2 q){ return max(length(q)-9.2,-(length(q-vec2(0.,-8.2))-10.1)); } // crescent of mango, skin side down
vec3 MG(int i){ return i==0?vec3(84.,167.5,-.5):i==1?vec3(80.5,172.5,-.36):i==2?vec3(78.,178.,-.2):i==3?vec3(77.,184.,-.05):vec3(200.,0.,0.); }
float dhok(vec3 q,out vec2 id){ q.xy=rot(.35)*q.xy; id=floor(q.xy/4.7+.5); vec2 c=q.xy-id*4.7; if(length(id)>2.3) return 9.; float h=4.9+.9*h2(id+3.)+.25*ns(q.xy*.7); return box3(vec3(c,q.z-h*.5),vec3(2.15,2.15,h*.5),.55)-.06*ns(q.xy*3.); }
float map(vec3 p){ mat=0; float d=p.z,x,r,e; vec2 id;
  if(p.y>45.&&p.y<165.){ vec2 q=cl(p.xy); float w=.5*fbm(p.xy*.05+2.)+.35*sin(q.x*.11+q.y*.05); e=box2(q,vec2(42.,57.),1.2); x=max(e,abs(p.z-.75-.25*w)-.55)*.8; x=length(max(vec2(e,abs(p.z-.75-.25*w)-.6)+.45,0.))+min(max(e,abs(p.z-.75-.25*w)-.6)+.45,0.)-.45; x*=.85; if(x<d){d=x;mat=1;}
    e=box2(q-vec2(.5,-.4),vec2(40.9,55.9),1.4); float zz=2.05+.5*w+.25*smoothstep(30.,41.,abs(q.x)); x=ext(e,p.z-zz,.62,.5)*.85; if(x<d){d=x;mat=2;} }
  if(p.y<50.){ vec3 q=p-vec3(T1,0.); r=length(q.xy);
    if(r<26.){ x=box2(vec2(r,q.z-7.),vec2(17.2,7.4),1.2)-.18*smoothstep(.5,0.,abs(abs(q.z-7.)-2.4)); float dome=q.z-14.3-1.5*sqrt(max(0.,1.-r*r/270.)); x=smin(x,max(dome*.9,r-15.6),.7); x=max(x,-(length(vec2(r-12.6,q.z-15.6))-.45)); x=min(x,length(vec2(r-17.5,q.z-13.6))-.75); if(x<d){d=x*.9;mat=3;}
      vec2 s=rot(.62)*q.xy; float hz=17.6+2.2*(1.-s.x*s.x/380.); x=box2(vec2(s.y,q.z-hz),vec2(2.1-.5*smoothstep(0.,18.,abs(s.x)),.38),.3); x=max(x,abs(s.x)-19.4)*.85; if(x<d){d=x;mat=4;} x=box3(vec3(abs(s.x)-19.2,s.y,q.z-9.),vec3(.55,1.7,9.4),.4)*.9; if(x<d){d=x;mat=4;} x=length(vec3(s,(q.z-hz-.5)*1.7))-1.35; if(x<d){d=x*.7;mat=5;} x=length(vec3(abs(s.x)-19.2,s.y,(q.z-17.6)))-1.15; if(x<d){d=x*.9;mat=5;} } else d=min(d,r-24.);
    q=p-vec3(T2,0.); r=length(q.xy); if(r<20.){ x=box2(vec2(r,q.z-4.),vec2(13.6,4.2),1.); x=max(x,-box2(vec2(r,q.z-6.2),vec2(12.9,5.),1.2)); x=min(x,length(vec2(r-13.4,q.z-8.2))-.62); if(x<d){d=x*.9;mat=3;} x=dhok(q-vec3(0.,0.,1.),id); x=max(x,r-12.7)*.85; if(x<d){d=x;mat=6;} } else d=min(d,r-18.); }
  if(p.y>150.){ vec3 q=p-vec3(PL,0.); r=length(q.xy); if(r<25.){ float h=.7+1.9*smoothstep(14.8,18.2,r)-.25*smoothstep(.5,0.,abs(r-12.5)); x=max(abs(q.z-h)-.3,r-19.)*.75; x=min(x,(length(vec2(r-18.9,q.z-2.65))-.5)*.9); if(x<d){d=x;mat=3;}
      for(int i=0;i<5;i++){ vec3 m=MG(i); vec2 w=rot(-m.z)*(p.xy-m.xy); float e=wedge(w); if(e>4.) continue; x=ext(e,p.z-2.6-.45*float(i)-.1*w.y,2.,1.6)*.8; if(x<d){d=x;mat=7+i;} } } else d=min(d,r-23.);
    if(p.x<62.){ vec3 l=p-vec3(16.,178.,1.2); l.xy=rot(-.25)*l.xy; x=leaf(l,15.,3.5,.1); if(x<d){d=x;mat=12;} l=p-vec3(24.,187.,2.1); l.xy=rot(.2)*l.xy; x=leaf(l,14.,3.3,.12); if(x<d){d=x;mat=12;} 
      float sh; x=genda(p-vec3(10.,184.5,1.5),6.6,sh); if(x<d){d=x;mat=13;} x=genda(p-vec3(20.5,179.6,1.6),4.8,sh); if(x<d){d=x;mat=14;} } }
  return d; }
vec3 weave(vec2 p,inout vec3 n){ vec2 g=p/vec2(1.5,1.9); vec2 i=floor(g),f=fract(g)-.5; float over=step(mod(i.x+i.y*(mod(floor(i.y/12.),2.)*2.-1.)+400.,4.),1.5); vec2 h=over>.5?vec2(f.x*2.,0.):vec2(0.,f.y*2.); float edge=over>.5?abs(f.x):abs(f.y); float fib=over>.5?fbm(vec2(g.x*9.,g.y*.7)):fbm(vec2(g.x*.7,g.y*9.)); n=normalize(n+vec3(h*abs(h)*.55,0.)+vec3(over>.5?fib-.48:0.,over>.5?0.:fib-.48,0.)*.5);
  vec3 straw=mix(srgb(0xd9b877),srgb(0xecd6a2),h2(over>.5?vec2(i.x,7.):vec2(9.,i.y))); vec3 c=straw; if(over>.5){ float b=mod(i.x,22.); if(b<4.) c=srgb(0x5e7d42); else if(b>5.&&b<7.) c=srgb(0xb3261e); }
  return c*(.72+.5*fib)*mix(1.,.5,smoothstep(.38,.5,edge)); }
vec3 alb(vec3 p,int m,inout vec3 n,out float coat){ coat=0.; float f=fbm(p.xy*2.1),g=fbm(p.xy*.13+3.);
  if(m==0) return weave(p.xy,n);
  if(m<3){ vec2 q=cl(p.xy); float wx=ns(vec2(q.x*9.,q.y*1.4)),wy=ns(vec2(q.x*1.4,q.y*9.)); float fo=exp(-pow((q.y-.8)/.5,2.))*sign(q.y-.8); n=normalize(n+vec3(wx-.5,wy-.5+fo*.5,0.)*.13); vec3 c=srgb(0xfff8e8)*(.93+.06*g+.05*(wx+wy-1.)); float ey=55.9-abs(q.y+.4); if(m==2){ float s=max(step(abs(ey-4.2),.75),max(step(abs(ey-2.6),.28),step(abs(ey-5.8),.28))); c=mix(c,srgb(0xb3261e)*(.85+.3*wx),s*.94); float ex=40.9-abs(q.x-.5); c*=1.-.28*step(abs(ex-1.3),.12)*step(.45,fract(q.y*.9)); } return c; }
  if(m<6){ coat=3.; vec2 c=p.y>100.?PL:p.x<48.?T1:T2; vec2 q=p.xy-c; float r=length(q); if(m==3) n=normalize(n+vec3(q/max(r,.1),0.)*(ns(vec2(r*14.,1.))-.5)*.16); return m==5?srgb(0xd9a848):srgb(0xdfe2e4); }
  if(m==6){ vec3 q=p-vec3(T2,1.); vec2 id; dhok(q,id); float po=ns(p.xy*5.); float hole=smoothstep(.72,.85,po); vec3 c=mix(srgb(0xf2c64a),srgb(0xe0a52c),f)*(1.-.35*hole); if(q.z>4.2){ vec2 s=q.xy*1.5; vec2 k=floor(s); float h=h2(k); vec2 o=fract(s)-.5-.3*(vec2(h2(k+5.),h2(k+9.))-.5); if(h>.72&&length(o)<.19) c=srgb(0x33211a); if(h<.2&&length(o*vec2(1.,1.7))<.36) c=srgb(0x4f8a35); } return c; }
  if(m<12){ coat=.9; vec3 a=MG(m-7); vec2 w=rot(-a.z)*(p.xy-a.xy); float e=length(w)-9.2; vec3 fl=mix(srgb(0xf6a21e),srgb(0xffc445),ns(vec2(atan(w.y,w.x)*9.,length(w)*.5))); vec3 sk=mix(srgb(0xc8481f),srgb(0x8b9a35),smoothstep(-.6,.6,w.x/9.+ns(w*.4)-.5)); return mix(fl,sk,smoothstep(-1.5,-1.1,e)); }
  if(m==12){ coat=.5; return mix(srgb(0x2f5c36),srgb(0x6c9450),fbm(p.xy*.6))*(.92+.16*f); }
  float sh; vec3 o=m==13?vec3(10.,184.5,6.6):vec3(20.5,179.6,4.8); gendaH(p.xy-o.xy,o.z,sh); return mix(srgb(0xb8430a),m==13?srgb(0xf58a1c):srgb(0xffc62e),smoothstep(.3,.95,sh)); }
`,
};
const [w, n, out] = args("bs-chatai");
await render(out, scene, w, n);
