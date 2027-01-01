// Draws the art of the baby card "Shing": an elephant calf asleep in an open peanut shell, swinging from the stars at night.
//   node scripts/render/babycard/bs-shing.mjs [scale=1] [samples=40]
import { run } from "./bs-bhalu.render.mjs";

const scene = `
#define STEP .8
#define NEAR 50.
#define FAR 72.
#define KEY vec3(-.55,.75,.5)
#define KEYC vec3(1.5,1.55,1.6)
#define KEYR .08
const vec3 C=vec3(0.,7.75,0.);
vec3 loc(vec3 p){ p-=C; p.xy*=rot(-.1); return p; }        // the shell is caught in mid swing
float prof(float x){ return 1.5+.36*cos(x*1.62)*-1.*smoothstep(3.6,1.,abs(x)); }
float shell(vec3 q,float k){ float R=1.62-.34*exp(-q.x*q.x*1.3)+k; float e=3.55+k; float x=q.x/e; float w=R*sqrt(max(1.-x*x*x*x,.0001)); float l=length(q.yz); float d=(l-w)*.72; return smax(d,abs(q.x)-e,.5); }
vec3 headP(vec3 q){ q-=vec3(-1.28,.62,.35); q.xy*=rot(.3); q.yz*=rot(.34); return q; }
vec2 map(vec3 p){ vec2 r=vec2(1e9,-1.); vec3 q=loc(p);
  // two cords up to the stars
  vec3 w=p-C; put(r,cap(w,vec3(-3.3,-.18,0.),vec3(-4.45,15.,0.),.036,.036),7.); put(r,cap(w,vec3(3.27,.48,0.),vec3(4.45,15.,0.),.036,.036),7.);
  float bd=length(q/vec3(1.9,1.05,1.))-2.35; if(bd>.4){ put(r,bd,1.); return r; }
  float an=atan(q.z,-q.y); float o=shell(q,0.);
  float net=0.; if(o<.3){ vec2 g=vec2(q.x*2.1,an*3.1); g.x+=.3*sin(g.y*1.3); float a1=abs(fract(g.y)-.5); float a2=abs(fract(g.x+.5*step(.5,fract(g.y*.5)))-.5); net=smoothstep(.16,0.,a1)*.06+smoothstep(.13,0.,a2)*.045+.03*noise(q*9.); }
  float i=shell(q,-.16); float s=smax(smax(o-net,-i,.05),q.y-.16-.06*sin(q.x*2.6),.05); put(r,s*.8,1.);
  // quilt filling the shell
  float cu=smax(shell(q,-.18),q.y+.16-.12*sin(q.x*1.3)-.06*noise(q*3.),.2); put(r,cu,2.);
  // the calf, curled on its side: body, head resting on the left end, trunk curled over the rim
  float b=ell(q-vec3(.72,.42,0.),vec3(1.5,1.02,1.02)); b=smin(b,ell(q-vec3(1.55,.3,.2),vec3(.85,.85,.85)),.35);
  b=smin(b,cap(q,vec3(.25,.25,.75),vec3(-.28,-.02,1.28),.38,.3),.2); b=smin(b,ell(q-vec3(-.4,-.04,1.33),vec3(.34,.3,.3)),.1);
  b=smin(b,cap(q,vec3(1.65,.1,.85),vec3(1.0,-.02,1.34),.4,.31),.2); b=smin(b,ell(q-vec3(.86,-.02,1.38),vec3(.35,.31,.3)),.1);
  vec3 h=headP(q); float hd=ell(h,vec3(1.06,1.02,.95)); hd=smin(hd,ell(h-vec3(0,.52,.05),vec3(.72,.66,.66)),.3); hd=smin(hd,ell(h-vec3(0,-.38,.5),vec3(.66,.46,.5)),.3);
  float tr=cap(h,vec3(0,-.3,.78),vec3(-.1,-.9,1.14),.36,.28); tr=smin(tr,cap(h,vec3(-.1,-.9,1.14),vec3(.3,-1.38,1.2),.27,.21),.13); tr=smin(tr,cap(h,vec3(.3,-1.38,1.2),vec3(.82,-1.3,1.2),.205,.17),.13); tr=smin(tr,cap(h,vec3(.82,-1.3,1.2),vec3(.98,-.96,1.2),.165,.15),.1);
  if(tr<.12) tr+=.012*sin((h.y*1.+h.x*.9)*34.);
  hd=smin(hd,tr,.16); b=smin(b,hd,.14); b-=.014*noise(p*6.)+.006*noise(p*22.);
  put(r,b,3.);
  // ears: thin petals, the near one falls forward over the cheek
  for(int k=0;k<2;k++){ float sg=k==0?1.:-1.; vec3 e=h-vec3(sg*(k==0?.98:1.02),k==0?.34:.16,k==0?.42:.02); e.xy*=rot(k==0?-.5:0.); e.xz*=rot(k==0?-.25:-.38); e.x*=sg; vec3 f=e-vec3(.46,-.05,0.); f.z+=.18*f.x*f.x-.1*sin(f.y*4.+1.)*smoothstep(0.,.6,f.x); float ed=ell(f,vec3(.68+.14*f.y,.84,.11)); put(r,ed*.75,4.); }
  // closed eyes
  vec2 ex=vec2(abs(h.x)-.47,h.y+.0); float arc=abs(length(ex-vec2(0,.13))-.2)-.026; put(r,max(max(arc,ex.y-.03),abs(hd)-.04)*.7,5.);
  // tail over the rump
  put(r,smin(cap(q,vec3(2.2,.72,.2),vec3(2.62,.5,.72),.1,.07),ell(q-vec3(2.66,.3,.84),vec3(.12,.2,.12)),.08),3.);
  // blanket folded over the back
  vec3 m=q-vec3(1.0,.44,.02); float bl=ell(m,vec3(1.36,1.13,1.13)); bl=smax(bl,abs(m.x-.2+.1*sin(m.y*3.))-.68,.08); bl=max(bl,-(m.y+.1+.1*sin(m.x*5.)*1.)+0.-.0); bl-=.03*sin(m.x*7.+m.z*2.)*.5; put(r,bl*.8,6.);
  // knots where cords meet the shell
  put(r,length(q-vec3(-3.3,.2,0.))-.13,7.); put(r,length(q-vec3(3.3,.2,0.))-.13,7.);
  return r; }
void mat(vec3 p,float id,inout vec3 n,out vec3 a,out float gl,out float fz){ gl=0.; fz=0.; vec3 q=loc(p); a=vec3(.5);
  if(id==1.){ float in_=step(shell(q,-.1),0.); a=mix(hexc(0xd6a66c),hexc(0xa66f3c),smoothstep(.3,.7,fbm(q*2.3))); a*=.85+.3*noise(vec3(q.x*3.,atan(q.z,q.y)*30.,1.)); if(in_>.5) a=hexc(0xf0dcb8); n=normalize(n+.25*(vec3(noise(q*14.),noise(q*14.+5.),noise(q*14.+9.))-.5)); fz=.25; }
  else if(id==2.){ a=hexc(0xf4f0e4); fz=.5; n=normalize(n+.12*(vec3(noise(q*20.),noise(q*20.+5.),noise(q*20.+9.))-.5)); }
  else if(id==3.){ vec3 h=headP(q); a=hexc(0x8fb0bd); a*=.9+.2*fbm(q*3.); a=mix(a,hexc(0xe7a9a0),.5*smoothstep(.3,.05,length(vec2(abs(h.x)-.72,h.y+.3)))*step(.1,h.z)*step(length(h),1.4)); a=mix(a,hexc(0xb9d0d6),.5*smoothstep(.35,.8,h.y)*step(length(h),1.5)); fz=.45; gl=.12;
    // toe nails
    vec3 u=q-vec3(-.4,-.04,1.33); float t=1.; for(int k=0;k<3;k++){ t=min(t,length(u-vec3(-.27+.02*float(k),.16-.15*float(k),.18))); t=min(t,length(u-vec3(1.26,0.02,.05)-vec3(-.28+.02*float(k),.16-.15*float(k),.18))); } a=mix(a,hexc(0xf1e6d6),smoothstep(.1,.07,t)); }
  else if(id==4.){ vec3 h=headP(q); float ins=step(0.,n.z); vec2 ec=h.x>0.?vec2(h.x-.98,h.y-.34)*rot(-.5)-vec2(.46,0.):vec2(-h.x-1.46,h.y-.1); float rr=length(ec/vec2(.5,.66)); a=mix(hexc(0xe2a79f),hexc(0x8fb0bd),max(1.-ins,smoothstep(.72,1.02,rr))); a*=.9+.2*fbm(q*4.); fz=.45; }
  else if(id==5.) a=hexc(0x1b2f3a);
  else if(id==6.){ vec3 m=q-vec3(1.0,.44,.02); vec2 g=vec2(m.x*4.2,atan(m.z,m.y)*4.4); vec2 f=fract(g)-.5; a=hexc(0xf0b93a); float d=length(f); a=mix(hexc(0xfff6df),a,smoothstep(.13,.17,d)); float ed=abs(m.x-.2+.1*sin(m.y*3.)); a=mix(a,hexc(0xc4562f),smoothstep(.53,.55,ed)); fz=.6; n=normalize(n+.18*(vec3(noise(q*30.),noise(q*30.+5.),noise(q*30.+9.))-.5)); }
  else if(id==7.){ a=hexc(0xf1dfae)*(.75+.25*sin((p.x*2.+p.y)*40.)); fz=.3; } }
vec3 sky(vec3 d){ vec3 c=mix(vec3(.13,.24,.32),vec3(.34,.5,.6),smoothstep(-.6,.9,d.y)); c+=vec3(1.,.76,.42)*.95*smoothstep(.35,1.,dot(d,normalize(vec3(.75,-.1,.65)))); return c; }
float star5(vec2 p,float r){ float a=atan(p.x,p.y); float k=6.28318/5.; a=mod(a+k*.5,k)-k*.5; return length(p)*cos(a)*mix(1.,1.0,0.)+length(p)*abs(sin(a))*1.9-r; }
vec3 back(vec2 u){ float y=u.y/20.; vec3 c=mix(hexc(0x1e5069),hexc(0x173f55),smoothstep(.1,.5,y)); c=mix(c,hexc(0x0f2c40),smoothstep(.5,1.,y));
  vec2 m=u-vec2(0.,9.9); c+=vec3(.06,.14,.17)*exp(-dot(m,m)*.055);
  float band=exp(-pow((u.y-15.5-.5*u.x)*.34,2.)); c+=vec3(.025,.05,.065)*band*fbm(vec3(u*.9,2.))*1.6;
  for(int L=0;L<2;L++){ float s=L==0?1.1:2.6; vec2 g=u*s; vec2 i=floor(g),f=fract(g)-.5; float h=hash(vec3(i,float(L)+2.)),h2=hash(vec3(i,9.)); vec2 o=vec2(h2-.5,hash(vec3(i,4.))-.5)*.7; float d=length(f-o)/s; float calm=1.-.85*smoothstep(4.3,3.4,abs(u.x))*smoothstep(8.8,10.,u.y); c+=calm*step(.62,h)*mix(vec3(.9,.95,1.),vec3(1.,.85,.5),h2)*exp(-d*d*(L==0?900.:2600.))*(.35+.6*h2); }
  // soft clouds at the foot, lit from above
  for(int i=0;i<4;i++){ float f=float(i); float h=-9.; for(int j=0;j<10;j++){ float g=float(j); float x=-5.4+g*1.25+.9*(hash(vec3(g,f,1.))-.5); float R=.55+.75*hash(vec3(g,f,5.)); float dx=u.x-x; if(abs(dx)<R) h=max(h,sqrt(R*R-dx*dx)+4.05-.72*f+.1*abs(x)*(1.-.2*f)); }
    h=max(h,4.15-.72*f)+.16*(fbm(vec3(u*2.6,f))-.45); float dp=h-u.y; vec3 k=mix(mix(hexc(0x6f9fb2),hexc(0x3f7690),f/3.),mix(hexc(0x275a73),hexc(0x1a4359),f/3.),smoothstep(0.,1.15,dp+.5*(fbm(vec3(u*1.5,f+5.))-.45))); k+=vec3(.16,.12,.05)*smoothstep(.35,0.,dp)*smoothstep(3.5,0.,abs(u.x-.3)); c=mix(c,k,smoothstep(-.03,.07,dp)*.97); }
  c=mix(c,hexc(0x173f55),.7*smoothstep(3.1,1.6,u.y));
  return c; }
`;
await run("bs-shing", { scene, pitch: 0.34, midY: 7.75 });
