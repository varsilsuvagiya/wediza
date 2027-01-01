// Draws the art of the baby card "Magar": a friendly crocodile smiling along the foot of the card, a lotus on a lily pad above.
//   node scripts/render/babycard/bs-magar.mjs [scale=1] [samples=40]
import { run } from "./bs-bhalu.render.mjs";

const scene = `
#define STEP .8
#define NEAR 48.
#define FAR 76.
#define KEY vec3(-.5,.8,.55)
#define KEYC vec3(1.75,1.62,1.3)
#define KEYR .1
const vec3 PC=vec3(1.75,16.2,-.6);
float ym(float x){ return 1.72+.13*sin(x*2.3+.4)+.85*smoothstep(1.6,3.3,x)*smoothstep(1.6,3.3,x)+.1*smoothstep(-3.,-4.1,x); } // the smile
float pad(vec3 q,float R,float nt){ float l=length(q.xy),a=atan(q.y,q.x)-nt; a=abs(atan(sin(a),cos(a))); float w=R*(1.+.018*sin(a*13.)); float z=.16*pow(l/R,5.)+.03*sin(a*9.)*l/R; float d=max(abs(q.z-z)-.045,l-w); return max(d,-(a-.15-.05*(1.-l/R))*l*.8)*.8; }
vec3 padP(vec3 p,vec3 c){ p-=c; p.yz*=rot(-.12); return p; }
float petal(vec3 q,float n,float off,float R,float tilt,vec3 s){ float a=atan(q.y,q.x)+off,k=6.28318/n; a=mod(a+k*.5,k)-k*.5; float l=length(q.xy); vec3 p=vec3(l*cos(a),l*sin(a),q.z); p-=vec3(.12,0,.1); p.xz*=rot(-tilt); p.x-=R; p.z-=.5*p.y*p.y+.18*p.x*p.x; float tp=1.-.42*smoothstep(-.2*s.x,s.x,p.x); return ell(vec3(p.x,p.y/tp,p.z),s)*.7; }
vec2 map(vec3 p){ vec2 r=vec2(1e9,-1.);
  put(r,p.z>-7.&&p.y<9.?max(p.y-.5-.012*sin(p.z*7.+p.x*1.7)*sin(p.x*2.1),-p.z-6.9):1e9,99.);
  float bd=max(p.y-5.6,-p.y-1.); if(bd<.5){
    // upper jaw and skull
    vec3 q=p; float R=mix(.72,1.02,smoothstep(-4.,2.,q.x));
    float u=cap(q*vec3(1,1.15,1),vec3(-3.75,2.3,0.),vec3(1.9,2.8,0.),.66,1.04); u=smin(u,ell(q-vec3(-3.75,2.3,0.),vec3(.78,.62,.86)),.3);
    u=smin(u,ell(q-vec3(2.9,2.75,0.),vec3(1.6,1.18,1.45)),.5); u=smin(u,ell(q-vec3(5.4,2.3,-.2),vec3(2.4,1.5,1.7)),.5);
    // lower jaw
    float lo=cap(q*vec3(1,1.1,1),vec3(-3.6,1.25,0.),vec3(2.4,1.35,0.),.6,.95); lo=smin(lo,ell(q-vec3(3.6,1.4,.1),vec3(2.2,1.2,1.5)),.4);
    float y=ym(q.x); float d=smin(u,lo,.12);
    float near=smoothstep(.1,.5,q.z); d+=.075*near*exp(-pow((q.y-y)/.07,2.))*(1.-smoothstep(3.3,3.55,q.x));
    // nostrils, eye turrets, scutes
    for(int k=0;k<2;k++){ float s=k==0?1.:-1.; vec3 n=q-vec3(-3.9,2.82,s*.4); d=smin(d,length(n)-.27,.14); d=smax(d,-ell(n-vec3(-.12,.1,.17*s),vec3(.1,.075,.14)),.04);
      vec3 e=q-vec3(k==0?2.1:1.2,3.92,k==0?.62:-.55); d=smin(d,ell(e-vec3(.05,-.12,-.05),vec3(.74,.72,.6)),.3); }
    for(int i=0;i<5;i++){ float x=3.15+float(i)*.62; d=smin(d,ell(q-vec3(x,3.93-.12*float(i)*float(i)*.35,.1),vec3(.24,.24,.15)),.12); }
    float top=smoothstep(y,y+.5,q.y); vec3 c=q*vec3(3.4,3.6,3.4); vec3 f=fract(c)-.5; d-=top*.014*smoothstep(.5,.2,length(f.xz)*.8+abs(f.y)*.5)+.01*noise(q*6.);
    put(r,d*.85,1.);
    for(int k=0;k<2;k++){ vec3 e=q-vec3(k==0?2.03:1.13,4.0,k==0?.86:-.36); float ey=length(e)-.5; put(r,ey,2.); // eyeballs under heavy lids
      vec3 li=e;  put(r,max(max(length(e)-.56,-(length(e)-.47)),-(li.y-.36)),3.); }
    for(int i=0;i<7;i++){ float x=-3.75+float(i)*.83; float yy=ym(x); float zz=.62+.055*float(i); zz=mix(.8,1.,float(i)/6.); vec3 t=q-vec3(x,yy-.1,zz*.96); put(r,cap(t,vec3(0,.12,0),vec3(0,-.14,.03),.12,.05),4.); }
    // a small water flower on the snout
    vec3 fl=q-vec3(-2.5,2.78,.2); fl=fl.xzy; fl.yz*=rot(-.25); float fd=length(fl)-1.; if(fd>.3) put(r,fd,5.); else { put(r,petal(fl,6.,0.,.3,.45,vec3(.34,.17,.05)),5.); put(r,petal(fl,6.,.52,.2,.95,vec3(.28,.14,.05)),5.); put(r,length(fl-vec3(0,0,.2))-.12,6.); }
  }
  vec3 a=padP(p,PC); put(r,pad(a,2.62,-2.3),7.);
  put(r,pad(padP(p,vec3(-3.95,18.9,-.6)),1.15,.4),7.); put(r,pad(padP(p,vec3(4.75,12.6,-.6)),.78,2.6),7.); put(r,pad(padP(p,vec3(5.5,6.9,-.6)),.95,2.2),7.);
  float ld=length(a)-2.1; if(ld>.4) put(r,ld,8.); else {
    put(r,petal(a,8.,.2,.95,.16,vec3(.95,.44,.05)),8.); put(r,petal(a,8.,.6,.74,.5,vec3(.82,.4,.05)),8.); put(r,petal(a,7.,.1,.5,.85,vec3(.66,.34,.05)),8.);
    put(r,cap(a,vec3(0,0,.1),vec3(0,0,.5),.3,.34),9.); }
  return r; }
void mat(vec3 p,float id,inout vec3 n,out vec3 a,out float gl,out float fz){ gl=0.; fz=0.; a=vec3(.5);
  if(id==1.){ float y=ym(p.x); float m=smoothstep(3.45,4.6,p.x); float t=smoothstep(-.05,.05,p.y-mix(y,1.9,m)); vec3 g=mix(hexc(0x4f9a4a),hexc(0x86bf5c),smoothstep(.2,.9,fbm(p*1.1)+.15*n.y)); vec3 c=p*vec3(3.4,3.6,3.4); vec3 f=fract(c)-.5; g*=.84+.22*smoothstep(.6,.2,length(f.xz)); g=mix(g,hexc(0x2f6f3d),.55*smoothstep(.55,.72,noise(p*1.5+4.))*smoothstep(2.6,3.4,p.y));
    vec3 be=mix(hexc(0xdfe7a6),hexc(0xf4f1c8),smoothstep(.4,1.6,p.y)); be*=.93+.07*sin(p.x*9.); a=mix(be,g,t); float gr=smoothstep(.1,.03,abs(p.y-y))*smoothstep(.15,.5,p.z)*(1.-smoothstep(3.38,3.5,p.x)); a=mix(a,hexc(0x244f2c),gr);
    vec2 ch=(p.xy-vec2(3.95,3.02))/vec2(.5,.36); a=mix(a,hexc(0xf0997c),.7*exp(-dot(ch,ch)*1.6)*step(0.,p.z)); gl=.35; fz=.15; }
  else if(id==2.){ bool k=p.x>1.62; vec3 e=normalize(p-vec3(k?2.03:1.13,4.0,k?.86:-.36)); vec3 g=normalize(vec3(-.3,.16,.95)); float d=acos(clamp(dot(e,g),-1.,1.)); a=mix(hexc(0x7a4a1c),hexc(0xfffbec),smoothstep(.72,.77,d)); a=mix(hexc(0x14120e),a,smoothstep(.52,.57,d)); if(length(e-normalize(vec3(-.5,.42,.9)))<.19) a=vec3(1.6); gl=1.5; }
  else if(id==3.){ a=hexc(0x5fa651); gl=.3; } else if(id==4.){ a=hexc(0xfffbea); gl=.5; }
  else if(id==5.){ a=mix(hexc(0xf9d08a),hexc(0xee8f43),smoothstep(0.,.6,length(p.xz-vec2(-2.5,.25)))); fz=.3; } else if(id==6.) a=hexc(0xb5652a);
  else if(id==7.){ vec3 c=p.x>4.&&p.y<14.&&p.y>10.?vec3(4.75,12.6,-.6):p.y>17.5&&p.x<-2.?vec3(-3.95,18.9,-.6):p.y<8.?vec3(5.5,6.9,-.6):PC; float R=c.y<7.?.95:c.y<13.?.78:c.y>18.?1.15:2.62; vec3 q=padP(p,c); float an=atan(q.y,q.x),l=length(q.xy)/R; float k=abs(fract(an*18./6.28318+.06*sin(l*9.))-.5); float v=smoothstep(.1*(1.1-l*.5),0.,k)*smoothstep(1.,.6,l)*.8; float k2=abs(fract(an*36./6.28318+.25)-.5); v=max(v,.5*smoothstep(.09,0.,k2)*smoothstep(.45,.75,l));
    a=mix(hexc(0x4f9a50),hexc(0x8cc467),smoothstep(.1,1.,l+.4*(fbm(vec3(q.xy*1.4,c.x))-.5))); a=mix(a,hexc(0xc4de94),v*.75); a=mix(a,hexc(0xb07a4a),.55*smoothstep(.955,.995,l)); gl=.45; }
  else if(id==8.){ vec3 q=padP(p,PC); float l=length(q.xy); a=mix(hexc(0xfff6e6),hexc(0xf3a5a0),smoothstep(.55,1.95,l+.25*q.z)); a=mix(hexc(0xf7d98a),a,smoothstep(.25,.65,l)); a*=.94+.06*sin(atan(q.y,q.x)*90.); fz=.35; }
  else if(id==9.){ vec3 q=padP(p,PC); a=hexc(0xf0b94a); if(q.z>.7){ vec2 g=fract(q.xy*6.+.5)-.5; a=mix(hexc(0x9a6a22),a,smoothstep(.16,.24,length(g))); } } }
vec3 sky(vec3 d){ vec3 c=mix(vec3(.3,.38,.25),vec3(.66,.76,.7),smoothstep(-.5,.9,d.y)); c+=vec3(.9,.88,.75)*.5*smoothstep(.3,1.,dot(d,normalize(vec3(.3,.3,.9)))); return c; }
float ring(vec2 u,vec2 c,float R,float s){ float l=length((u-c)*vec2(1.,1.06))-R; return step(0.,l)*exp(-l*1.5)*(.5+.5*cos(l*s)); }
vec3 back(vec2 u){ float y=u.y/20.; vec3 c=mix(hexc(0x9fd0b4),hexc(0xd3ebcb),smoothstep(.03,.34,y)); c=mix(c,hexc(0xeaf5dc),smoothstep(.3,.6,y)); c=mix(c,hexc(0xd6edd6),smoothstep(.78,1.,y));
  float w=sin(u.x*.9+2.6*noise(vec3(u.x*.35,u.y*1.1,1.))*3.+u.y*3.4); float b=smoothstep(.82,1.,w)*smoothstep(.35,.65,noise(vec3(u.x*.5,u.y*1.6,7.))); float am=.3*smoothstep(.45,.1,y)+.12*smoothstep(.72,.9,y)+.045; c=mix(c,vec3(1.),b*am*1.5);
  float w2=sin(u.x*1.1-2.*noise(vec3(u.x*.5,u.y*1.3,4.))*4.+u.y*4.1); c*=1.-.16*smoothstep(.8,1.,w2)*smoothstep(.4,.6,noise(vec3(u.x*.6,u.y*1.5,2.)))*(am*2.2);
  c=mix(c,vec3(1.),.42*(ring(u,vec2(1.75,16.2),2.7,9.)*.8+ring(u,vec2(-3.95,18.9),1.2,11.)*.6+ring(u,vec2(4.75,12.6),.8,13.)*.5+ring(u,vec2(5.5,6.9),.95,12.)*.6));
  vec2 s=vec2(.28,-.34); float sh=smoothstep(2.9,2.35,length(u-vec2(1.75,16.2)-s)); sh=max(sh,smoothstep(1.35,1.,length(u-vec2(-3.95,18.9)-s*.7))); sh=max(sh,smoothstep(.95,.65,length(u-vec2(4.75,12.6)-s*.6))); sh=max(sh,smoothstep(1.12,.8,length(u-vec2(5.5,6.9)-s*.6))); c=mix(c,hexc(0x5a9a78),.5*sh);
  return c; }
`;
await run("bs-magar", { scene, pitch: 0.2, midY: 8 });
