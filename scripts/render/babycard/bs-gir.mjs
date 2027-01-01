// Draws the art of the baby card "Gir": a lion cub asleep on a teak branch at dawn, two small birds beside it.
//   node scripts/render/babycard/bs-gir.mjs [scale=1] [samples=40]
import { run } from "./bs-bhalu.render.mjs";

const scene = `
#define STEP .8
#define NEAR 48.
#define FAR 72.
#define KEY vec3(.62,.72,-.05)
#define KEYC vec3(2.3,1.72,1.05)
#define KEYR .07
const float BY=10.55; // top line of the branch
const vec3 HC=vec3(-1.75,BY+.72,1.02);
vec3 headP(vec3 p){ p-=HC; p.xy*=rot(.1); p.yz*=rot(.1); p.xz*=rot(.1); return p/1.17; }
float by(float x){ return BY-.72+.05*x+.18*sin(x*.55+1.); }
float ears(vec3 h){ vec3 e=vec3(abs(h.x)-.93,h.y-.78,h.z+.12); e.xy*=rot(.62); float a=ell(e,vec3(.42,.44,.2)); return smax(a,-ell(e-vec3(0,-.02,.2),vec3(.28,.3,.14)),.08); }
float birdD(vec3 b,out float id){ float d=ell(b,vec3(.44,.4,.38)); d=smin(d,length(b-vec3(.24,.36,.03))-.27,.2); id=20.;
  vec3 t=b-vec3(-.58,-.06,0.); t.xy*=rot(-.35); d=smin(d,box(t,vec3(.36,.045,.1),.04),.12);
  vec3 w=b-vec3(-.1,.02,.3); w.xy*=rot(-.3); float wd=ell(w,vec3(.38,.24,.13)); if(wd<d){ d=wd; id=21.; }
  float be=cap(b,vec3(.46,.36,.05),vec3(.63,.33,.07),.055,.008); if(be<d){ d=be; id=22.; }
  float ey=length(b-vec3(.34,.42,.24))-.04; if(ey<d){ d=ey; id=23.; }
  return d; }
vec2 map(vec3 p){ vec2 r=vec2(1e9,-1.);
  // branch: teak, tapering to the right, with a stub and twigs
  float R=.74-.045*(p.x+5.)*.55; vec3 b=vec3(p.x,p.y-by(p.x),p.z); float an=atan(b.z,b.y);
  float d=length(b.yz)-R; if(d<.5){ d-=.05*noise(vec3(p.x*1.1,an*5.,1.))+.035*noise(vec3(p.x*3.,an*13.,4.)); }
  d=smin(d,cap(p,vec3(2.2,by(2.2)-.2,.1),vec3(3.5,BY-2.15,.5),.3,.13),.35);
  d=smin(d,cap(p,vec3(3.5,BY-2.15,.5),vec3(4.5,BY-2.5,.6),.13,.05),.1);
  d=smin(d,cap(p,vec3(-3.6,by(-3.6)-.3,.2),vec3(-4.4,BY-2.5,.5),.28,.12),.3);
  put(r,d*.85,1.);
  float bound=length((p-vec3(-.2,BY+.3,.3))/vec3(1.35,1.,1.))-3.75;
  if(bound>.5) put(r,bound,2.); else {
    // body lies along the branch: chest at the left, rump at the right
    float c=ell(p-vec3(-.55,BY+.5,-.1),vec3(1.25,.98,.92)); c=smin(c,ell(p-vec3(1.05,BY+.55,-.12),vec3(1.15,1.02,.95)),.55);
    c=smin(c,ell(p-vec3(1.45,BY+.2,.45),vec3(.82,.86,.6)),.18);                       // thigh
    c=smin(c,cap(p,vec3(1.75,BY-.1,.85),vec3(1.5,BY-1.55,1.02),.33,.25),.22);          // hind leg hangs down
    c=smin(c,ell(p-vec3(1.45,BY-1.78,1.12),vec3(.33,.27,.38)),.12);
    c=smin(c,cap(p,vec3(-.35,BY+.1,.62),vec3(-.2,BY-1.25,1.05),.36,.26),.25);          // front leg hangs down
    c=smin(c,ell(p-vec3(-.22,BY-1.52,1.14),vec3(.34,.28,.4)),.12);
    for(int i=0;i<3;i++){ float f=float(i)-1.; c=smax(c,-length(vec2(p.x+.22-f*.17+.085*sign(f+.01)*0.-.085,p.y-BY+1.66))+.025,.04); c=smax(c,-length(vec2(p.x-1.45-f*.17-.085,p.y-BY+1.92))+.025,.04); }
    c=smin(c,cap(p,vec3(-2.3,BY+.02,.7),vec3(-1.05,BY-.12,1.25),.34,.3),.2);           // other paw under the chin
    vec3 h=headP(p); float hd=ell(h,vec3(1.2,1.03,.98)); hd=smin(hd,ell(h-vec3(0,-.34,.72),vec3(.6,.4,.48)),.25); hd=smin(hd,ears(h),.14);
    hd=smin(hd,ell(h-vec3(0,-.02,.86),vec3(.24,.42,.3)),.2);
    hd=smin(hd,ell(h-vec3(.04,1.,.25),vec3(.3,.2,.3)),.25); hd*=1.17; c=min(c,smin(c,hd,.06));
    // tail drops behind the branch and curls
    float t=cap(p,vec3(2.05,BY+.35,-.1),vec3(2.75,BY-.25,.72),.2,.15); t=smin(t,cap(p,vec3(2.75,BY-.25,.72),vec3(2.72,BY-1.6,.9),.15,.12),.14); t=smin(t,cap(p,vec3(2.72,BY-1.6,.9),vec3(3.1,BY-2.15,.9),.12,.1),.14);
    c=smin(c,t,.14); vec3 tf=p-vec3(3.22,BY-2.28,.9); tf.xy*=rot(-.75); float tu=ell(tf,vec3(.27,.46,.27)); 
    c-=.012*noise(p*26.)+.02*noise(p*7.);
    put(r,c,2.); put(r,tu-.05*noise(p*vec3(14.)),3.);
    // nose and closed eyes
    vec3 no=h-vec3(0,-.13,1.16); put(r,1.1*ell(no,vec3(.23-.1*smoothstep(.08,-.12,no.y),.14,.12)),4.);
    vec2 ex=vec2(abs(h.x)-.52,h.y-.14); float arc=abs(length(ex-vec2(0,.13))-.25); float lid=max(arc-.026,ex.y-.0); put(r,max(lid,abs(hd)-.035)*.7,5.);
    vec2 mx=vec2(abs(h.x)-.17,h.y+.42); float mo=max(abs(length(mx)-.17)-.018,mx.y); put(r,max(mo,abs(hd)-.03)*.7,5.);
  }
  for(int i=0;i<2;i++){ vec3 q=p-(i==0?vec3(3.05,by(3.05)+.93,.05):vec3(4.32,by(4.32)+.86,.1)); if(i==0) q.x=q.x; else q.x=-q.x; float dd=length(q)-1.1; if(dd>.3) put(r,dd,20.); else { float id; float e=birdD(q,id); put(r,e*.9,id+(i==0?0.:10.)); put(r,min(cap(q,vec3(.05,-.3,.08),vec3(.05,-.62,.1),.03,.03),cap(q,vec3(-.1,-.3,.08),vec3(-.1,-.62,.1),.03,.03)),22.); } }
  return r; }
void mat(vec3 p,float id,inout vec3 n,out vec3 a,out float gl,out float fz){ gl=0.; fz=0.; a=vec3(.4);
  if(id==1.){ float an=atan(p.z,p.y-by(p.x)); float g=noise(vec3(p.x*1.6,an*9.,1.))*.6+noise(vec3(p.x*5.,an*26.,3.))*.4; a=mix(hexc(0x4d3a29),hexc(0xa38a6b),g); a=mix(a,hexc(0x8d9a4a),.75*smoothstep(.5,.66,fbm(p*1.4+3.))*smoothstep(.1,.8,n.y)); n=normalize(n+.4*(vec3(noise(vec3(p.x*6.,an*24.,1.)),noise(vec3(p.x*6.,an*24.,8.)),noise(vec3(p.x*6.,an*24.,5.)))-.5)); return; }
  if(id==2.){ fz=.9; vec3 h=headP(p); a=hexc(0xd9a35c); vec3 cream=hexc(0xf6e3c3);
    float hm=smoothstep(1.5,1.15,length(h/vec3(1.05,1.,1.)));
    a=mix(a,cream,.85*hm*smoothstep(.58,.4,length((h-vec3(0,-.42,.9))/vec3(1.15,.8,1.))));                 // muzzle
    a=mix(a,cream,.6*hm*smoothstep(.27,.13,length(vec2(abs(h.x)-.45,h.y-.4)/vec2(1.1,.8)))*step(0.,h.z));   // brow
    a=mix(a,hexc(0xa96f38),.5*hm*smoothstep(.5,.75,noise(vec3(h.x*7.,h.y*3.,2.)))*smoothstep(.45,.75,h.y));
    vec3 e=vec3(abs(h.x)-.93,h.y-.78,h.z+.12); e.xy*=rot(.62); a=mix(a,hexc(0xe9bd98),smoothstep(.32,.2,length(e.xy))*step(0.,e.z)*hm);
    float wh=length(vec2(fract(abs(h.x)*9.)-.5,fract(h.y*9.+.5)-.5)); a=mix(a,hexc(0x8a5d36),hm*smoothstep(.24,.12,wh)*step(.2,abs(h.x))*step(abs(h.x),.5)*step(abs(h.y+.33),.11)*step(.6,h.z));
    a=mix(a,hexc(0xb57a3e),(1.-hm)*.45*smoothstep(.52,.7,noise(p*vec3(3.2,3.2,3.2)))*step(BY-.5,p.y));      // cub spots
    a=mix(a,cream,(1.-hm)*.65*smoothstep(BY-1.2,BY-1.7,p.y)*step(p.x,2.3));
    vec2 fu=vec2(p.x*.8+p.y*.6,p.y*.8-p.x*.6); a*=.86+.28*noise(vec3(fu.x*44.,fu.y*11.,p.z*9.)); n=normalize(n+.26*(vec3(noise(vec3(fu.x*44.,fu.y*11.,1.)),noise(vec3(fu.x*44.,fu.y*11.,9.)),noise(vec3(fu.x*44.,fu.y*11.,5.)))-.5)); return; }
  if(id==3.){ a=hexc(0x5d3c22); fz=.6; return; }
  if(id==4.){ a=hexc(0x8a4f43); gl=.5; return; } if(id==5.){ a=hexc(0x4b2f1c); return; }
  float s=id>=30.?10.:0.; id-=s; if(id==23.){ a=vec3(.01); gl=3.; return; } if(id==22.){ a=hexc(0x4a3a2c); return; } fz=.5;
  float by2=p.y-by(p.x)-.9; a=s<1.?hexc(0x6f9fae):hexc(0xc9913f); if(id==21.) a=s<1.?hexc(0x35667e):hexc(0x7b5730); else a=mix(hexc(0xfbeed6),a,smoothstep(-.12,.14,by2)); a*=.85+.3*noise(p*vec3(14.,26.,14.)); }
vec3 sky(vec3 d){ vec3 c=mix(vec3(.2,.2,.1),vec3(.62,.66,.5),smoothstep(-.6,.9,d.y)); c+=vec3(.95,.9,.72)*.75*smoothstep(.3,1.,dot(d,normalize(vec3(-.4,.35,.9)))); return c; }
// teak leaf hanging from s, 0 outside, else shade
float leaf(vec2 u,vec2 s,float a,float L,float w,out float v){ u-=s; u*=rot(a); float t=-u.y/L; v=0.; if(t<0.||t>1.) return 0.; float W=w*pow(sin(3.14159*pow(t,.8)),.75)*(1.+.05*sin(t*40.)); float e=smoothstep(0.,.03,W-abs(u.x)); float ve=abs(fract((t*9.-abs(u.x)/w*2.2))-.5); v=.5+.5*smoothstep(0.,.1,abs(u.x))*smoothstep(.02,.12,ve); v+=.25*u.x/w; return e; }
vec3 back(vec2 u){ float y=u.y; vec3 c=mix(hexc(0xfbf8ea),hexc(0xf7f0cf),smoothstep(5.,10.,y)); c=mix(c,hexc(0xfae3ab),smoothstep(9.5,13.,y)*.9); c=mix(c,hexc(0xe8e8bd),smoothstep(14.,20.,y));
  vec2 s=u-vec2(2.5,14.2); float l=length(s); c=mix(c,hexc(0xfff6d8),.95*smoothstep(1.28,1.2,l)); c+=vec3(.55,.36,.12)*exp(-max(l-1.2,0.)*.75)*.5;
  for(int i=0;i<4;i++){ float f=float(i); vec3 k=mix(hexc(0xe3dfa9),hexc(0x8f9d4f),f/3.2); float fade=smoothstep(8.6-.2*f,11.6,y);
    for(int j=0;j<6;j++){ float g=float(j); float x=-5.4+g*(2.1-.1*f)+f*.77+1.3*hash(vec3(f,g,2.)); float w=(.07+.05*f)*(1.+.25*sin(y*.7+g)); float dx=abs(u.x-x-.12*sin(y*.6+g*2.+f)); c=mix(c,k,smoothstep(w+.02+.03*(3.-f),w-.02,dx)*.55*fade*step(.35,hash(vec3(g,f,7.)))); }
    float cn=fbm(vec3(u.x*(.9+.25*f)+f*9.,y*(.9+.2*f),f)); float crown=smoothstep(14.9+1.3*f,17.2+1.1*f,y+3.4*(cn-.45)+.28*abs(u.x)); c=mix(c,k,crown*.72); }
  c=mix(c,hexc(0xfbf6de),.6*smoothstep(12.2,9.6,y));
  // near leaves at the top corners
  for(int i=0;i<11;i++){ float g=float(i); float h1=hash(vec3(g,1.,3.)),h2=hash(vec3(g,5.,1.)); bool L=i<6; vec2 st=L?vec2(-5.3+g*.62,20.3-.12*g*g*.3):vec2(5.4-(g-6.)*.7,20.35); float v; float an=(L?-.5+.16*g:.5-.2*(g-6.))+.3*(h1-.5); float e=leaf(u,st,an,2.1+1.5*h2-.18*(L?g:g-6.),.62+.25*h1,v); vec3 k=mix(hexc(0x5d7030),hexc(0xa9b657),h1*.7); k=mix(k,hexc(0xd9b04e),.5*step(.82,h2)); float sh; float e2=leaf(u+vec2(.07,.1),st,an,2.1+1.5*h2-.18*(L?g:g-6.),.66+.25*h1,sh); c*=1.-.28*e2*(1.-e); c=mix(c,k*(.5+.5*v)*(.8+.3*fbm(vec3(u*2.5,g)))*mix(1.25,.8,smoothstep(20.,17.5,u.y)),e); }
  return c; }
`;
await run("bs-gir", { scene, pitch: 0.12, midY: 10 });
