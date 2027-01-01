// Art of the grand opening card "Thali": a wide brass thali from above on a banana leaf, katoris round the rim, the middle left free for text.
//   node scripts/render/bizcard/go-thali.mjs [width] [samples] [out]
import { trace } from "./go-thali.kit.mjs";

const SCENE = `
#define EPS .03
#define FAR 600.
#define BOUNCES 4
#define STEPS 110
const vec3 SUN=normalize(vec3(-.62,.5,.72)); const float SUNR=.10; const vec3 SUNC=vec3(1.9,1.62,1.25);
const vec2 C=vec2(50,100);
void cam(vec2 p,out vec3 o,out vec3 d){ o=vec3(50,92,330); d=normalize(vec3(p,0)-o); }
float gobo(vec3 p,vec3 l){ return 1.; }
vec3 sky(vec3 d,int b){ float w=smoothstep(.5,.0,length(d-normalize(vec3(-.5,.75,.5)))); return vec3(.52,.47,.42)*(.5+.4*d.y)+vec3(.95,.84,.70)*smoothstep(.3,1.,d.z)*(.75+.5*d.y-.25*d.x)+w*vec3(1.9,1.7,1.4)+smoothstep(.16,.1,abs(d.x-.55))*smoothstep(-.3,.1,d.z)*vec3(.5,.42,.34); }
vec2 P(int i){ float a=(float(i<3?i-1:i-4))*.445; vec2 q=vec2(sin(a),cos(a))*75.; if(i>2) q.y=-q.y; return q; }
float bump(vec2 p,float s,float seed){ vec2 g=p/s, i=floor(g), f=fract(g)-.5; vec2 j=(vec2(h2(i+seed),h2(i+seed+9.))-.5)*.36; f-=j; f*=rot(h2(i+seed+3.)*3.); return max(0.,1.-dot(f*vec2(1.,1.25),f*vec2(1.,1.25))*5.); }
float food(int i,vec2 p){ // height of what is in each bowl
  float r=length(p);
  if(i==0) return .25*fb2(p*.5)+.5*bump(p,2.6,1.)*step(.72,n2(p*.33+4.)); // dal
  if(i==1){ p+=4.*(vec2(n2(p*.21),n2(p*.21+5.))-.5); return 1.5*sqrt(bump(p,4.3,2.))+.9*sqrt(bump(p+2.,3.5,7.))+1.1*(1.-r*r/150.)-.6; } // potatoes
  if(i==2){ float a=atan(p.y,p.x)*1.+r*.75; return .9*smoothstep(-.6,.9,sin(a*1.))*smoothstep(11.5,4.,r)+.5+1.*(1.-r*r/130.); } // shrikhand, swirled
  if(i==3) return 1.2*sqrt(bump(p,3.4,12.))+1.*fb2(p*.9)+1.*(1.-r*r/150.)-.5; // green undhiyu
  return .2*fb2(p*.4)+.55*bump(p,3.,5.)*step(.74,n2(p*.3+8.)); // kadhi
}
float puri(vec3 p,float r){ float d=length(p.xy); float h=3.6*sqrt(max(0.,1.-pow(d/r,2.6)))+.35*fb2(p.xy*.35); return max(abs(p.z)-h-.2,d-r)*.55; }
float map(vec3 p){
  float d=p.z; id=1; if(p.z>26.){ return p.z-17.; }
  vec2 q=p.xy-C; float r=length(q);
  float leaf=.35*sin(q.y*1.9+.018*q.x*q.x*.3)*.5; d=(p.z-leaf-.5)*.8;
  float t=seg2(vec2(r,p.z),vec2(0,2.4),vec2(84,2.4))-.5; t=smin(t,seg2(vec2(r,p.z),vec2(84,2.4),vec2(89.3,9.5))-.5,2.5); t=min(t,length(vec2(r-90.,p.z-10.))-1.15); U(d,t,2);
  float e=min(length(p-vec3(C,0)-vec3(0,0,0))*0.+abs(r-75.)-16.,0.);
  if(r>58.){ bool up=q.y>0.; vec2 m=vec2(q.x,abs(q.y)); float k=clamp(floor(atan(m.x,m.y)/.445+.5),-1.,1.); int i=int(k)+(up?1:4);
    vec2 b=p.xy-C-P(i); float s=length(b);
    if(i!=5){
      float w=seg2(vec2(s,p.z),vec2(0,3.6),vec2(9.3,3.6))-.35; w=smin(w,seg2(vec2(s,p.z),vec2(9.3,3.6),vec2(13.2,13.2))-.35,1.6); w=min(w,length(vec2(s-13.4,p.z-13.5))-.62); w=min(w,length(vec2(s-12.35,p.z-9.8))-.5); U(d,w*.9,3);
      float h=10.2+food(i,b); U(d,max((p.z-h)*.6,s-12.6),10+i);
    } else { vec3 a=vec3(b,p.z); U(d,puri(a-vec3(-3.5,-3,5.5),11.5),4); vec3 c=a-vec3(2.5,1.5,9.3); c.xz*=rot(.10); U(d,puri(c,11.3),5); vec3 f=a-vec3(-1,5.4,13.2); f.yz*=rot(-.12); U(d,puri(f,11.),6); }
    if(s>20.) d=min(d,s-16.);
  } else d=min(d,max(60.-r,.6));
  return d;
}
vec3 spec(vec2 p,float s,float n,vec3 base,vec3 c,float seed){ vec2 g=p*s,i=floor(g),f=fract(g)-.5; float on=step(1.-n,h2(i+seed)); f-=(vec2(h2(i+seed+2.),h2(i+seed+5.))-.5)*.5; f*=rot(h2(i+seed+4.)*3.); return mix(base,c,on*smoothstep(.06,.03,dot(f*vec2(1.,2.1),f*vec2(1.,2.1)))); }
M mat(int i,vec3 p,inout vec3 n){
  vec2 q=p.xy-C; float r=length(q);
  if(i==1){ float v=q.y*1.9+.0054*q.x*q.x; float fine=.5+.5*sin(v*3.2); vec3 c=mix(vec3(.018,.070,.016),vec3(.045,.135,.028),.5*fine*.5+.7*fb2(vec2(q.x*.03,v*.35))); c*=.86+.3*fb2(p.xy*.2); return M(c,.7,.02,vec3(0)); }
  if(i==2){ vec2 t=normalize(vec2(-q.y,q.x)); float g=n2(vec2(r*5.,atan(q.y,q.x)*1.3)); n.xy+=normalize(q)*(g-.5)*.035; float ham=r>79.?0.:1.; n.xy+=ham*.03*(vec2(n2(p.xy*.35),n2(p.xy*.35+7.))-.5);
    float ln=smoothstep(.35,.1,abs(r-56.5))+smoothstep(.3,.1,abs(r-58.))*.7; float pet=0.; vec3 c=vec3(.93,.70,.36)*(1.-.45*ln); c*=.94+.1*fb2(p.xy*.07); return M(c,r>79.?.16:.52,1.,vec3(0)); }
  if(i==3) return M(vec3(.80,.78,.74),.17,1.,vec3(0));
  if(i<7){ float g=fb2(p.xy*.3+float(i)*9.), b=smoothstep(.45,.75,g+.12*n2(p.xy*1.4)); vec3 c=mix(vec3(.80,.48,.13),vec3(.50,.20,.035),b); return M(c,.5,.035,vec3(0)); }
  vec2 b=p.xy-C-P(i-10); float s=length(b);
  if(i==10){ vec3 c=mix(vec3(.78,.42,.03),vec3(.88,.55,.06),fb2(b*.3)); c=mix(c,vec3(.72,.19,.02),.7*smoothstep(.5,.72,n2(b*.27+2.))); c=spec(b,.9,.22,c,vec3(.03,.012,.005),1.); c=spec(b,.45,.24,c,vec3(.05,.22,.02),4.); c=spec(b+3.,.3,.13,c,vec3(.45,.03,.01),8.); return M(c,.10,.045,vec3(0)); }
  if(i==11){ vec3 c=mix(vec3(.70,.36,.03),vec3(.90,.62,.14),sqrt(bump(b+4.*(vec2(n2(b*.21),n2(b*.21+5.))-.5),4.3,2.))); c=spec(b,.8,.24,c,vec3(.05,.20,.02),2.); c=spec(b,1.3,.16,c,vec3(.04,.015,.005),6.); return M(c,.25,.04,vec3(0)); }
  if(i==12){ vec3 c=vec3(.95,.72,.30); c=mix(c,vec3(.93,.50,.08),.5*smoothstep(.5,.8,fb2(b*.5)+.2)); c=spec(b,.62,.30,c,vec3(.20,.36,.07),3.); c=spec(b+5.,1.6,.07,c,vec3(.55,.06,.01),9.); return M(c,.35,.03,vec3(0)); }
  if(i==13){ vec3 c=mix(vec3(.05,.15,.02),vec3(.20,.34,.05),fb2(b*.7)); vec2 w=b+2.2*(vec2(n2(b*.5),n2(b*.5+9.))-.5); c=mix(c,vec3(.26,.09,.13),smoothstep(.60,.66,n2(w*.34+2.))); c=mix(c,vec3(.66,.42,.10),smoothstep(.66,.70,n2(w*.36+17.))); c=spec(b,1.1,.14,c,vec3(.85,.80,.66),5.); return M(c,.22,.05,vec3(0)); }
  vec3 c=vec3(.93,.80,.50); c=spec(b,.42,.22,c,vec3(.04,.16,.02),4.); c=spec(b,1.2,.12,c,vec3(.04,.015,.005),2.); c=spec(b+2.,.28,.12,c,vec3(.50,.04,.01),7.); return M(c,.14,.045,vec3(0));
}`;
await trace("go-thali", SCENE, { exposure: 0.8 });
