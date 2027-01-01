// Art of the birth card "Rajkumari": the gold crown and the satin bow, cut out. The tulle and the finished picture: bb-rajkumari.py
//   node scripts/render/birthcard/bb-rajkumari.mjs [all|crown|bow] [width] [samples] [out]   then   python scripts/render/birthcard/bb-rajkumari.py
import { trace } from "./bb-jhumar.kit.mjs";
const [which = "all", w, n, out] = process.argv.slice(2), want = (k) => which === "all" || which === k, T = "test-results/birthcard/a";
const LIGHT = (E) => `
#define EPS ${E}
#define FAR 400.
#define BOUNCES 6
#define STEPS 150
const vec3 SUN=normalize(vec3(-.45,.6,.66)); const float SUNR=.15; const vec3 SUNC=vec3(1.5,1.38,1.3);
float gobo(vec3 p,vec3 l){ return 1.; }
vec3 sky(vec3 d,int b){ float w=smoothstep(.15,.0,max(abs(d.x+.5)-.26,abs(d.y-.4)-.3))*step(0.,d.z); float v=smoothstep(.1,.0,abs(d.x-.6)-.12)*smoothstep(-.2,.3,d.z); float lo=smoothstep(.1,-.9,d.y); return mix(vec3(.70,.60,.60),vec3(.30,.19,.18),lo)*(.6+.4*d.z)+w*vec3(2.9,2.7,2.5)+v*vec3(1.1,.95,.9); }
`;
if (want("crown")) await trace("bb-rajkumari", `${LIGHT(".01")}
void cam(vec2 p,out vec3 o,out vec3 d){ o=vec3(25,42,190); vec3 q=vec3(p,0); d=normalize(q-o); }
float prof(float y){ return 12.5+.9*y*.12+.030*y*y*.8; } // the shell opens upwards
float hgt(float a){ float k=6.28318/12., i=floor(a/k+.5), x=abs(a-i*k)/(k*.5); float big=mod(i,2.)<.5?1.:0.; return 4.6+(big>.5?11.5*pow(max(1.-x,0.),1.45):6.2*pow(max(1.-x,0.),1.25)); }
float map(vec3 p){ vec3 q=p-vec3(25,4,0); float a=atan(q.x,q.z), r=length(q.xz), y=q.y, R=prof(clamp(y,0.,18.)); id=1;
  float s=abs(r-R)-.20; float k=6.28318/12., i=floor(a/k+.5), x=(a-i*k)*R; bool big=mod(i,2.)<.5;
  float top=(y-hgt(a))*.5; float d=max(max(s,top),-y); 
  // pierced work: a drop in every leaf and small rounds between
  vec2 c=vec2(x,y-(big?8.6:7.0)); float ho=big?length(c*vec2(1.,.52))-1.35:length(c*vec2(1.,.72))-.95; d=max(d,-ho);
  float e=abs(ho)-.16; U(d,length(vec2(e,r-R-.1))-.20,1); // wire round the opening
  U(d,(length(vec2(r-R-.15,y-.35))-.50)*.9,1); U(d,(length(vec2(r-R-.25,y-4.5))-.42)*.9,1);
  float n1=6.28318/60., x1=(fract(a/n1)-.5)*n1*R; U(d,(length(vec3(x1,y-4.5,r-R-.55))-.46)*.8,2); // pearls on the band
  U(d,ell(vec3(x,y-2.4,r-R-.35),vec3(big?1.15:.95,big?1.35:.95,.7))*.8,big?3:2); U(d,(length(vec2(length(vec2(x,(y-2.4)*(big?.85:1.)))-(big?1.3:1.1),r-R-.3))-.2)*.8,1);
  float yt=big?16.1:10.8, Rt=prof(yt); U(d,(length(vec3(x,y-yt-.5,r-Rt))-(big?1.25:.85))*.8,2); U(d,(length(vec3(x,y-(big?8.0:6.8),r-R-.1))-(big?.62:.5))*.8,2);
  return d*.72; }
M mat(int i,vec3 p,inout vec3 n){ if(i==2) return M(vec3(.90,.83,.79),.16,.10,vec3(0)); if(i==3) return M(vec3(.62,.10,.20),.03,.10,vec3(.02,.0,.004)); n+=.03*(vec3(n3(p*2.2),n3(p*2.2+5.),n3(p*2.2+9.))-.5); return M(vec3(.98,.70,.34),.14,1.,vec3(0)); }`,
  { name: "crown", size: [50, 32], cut: true, px: 1000, w: 1000, n: 60, exposure: 0.95, argv: [w, n, out ?? `${T}/crown.webp`], quality: 95 });
if (want("bow")) await trace("bb-rajkumari", `${LIGHT(".012")}
void cam(vec2 p,out vec3 o,out vec3 d){ o=vec3(20,30,260); d=normalize(vec3(p,0)-o); }
float loop(vec3 q,float tw){ // q.x outwards from the knot
  float L=13.5, t=clamp(q.x/L,0.,1.); float hh=.9+5.0*pow(sin(min(t*1.9,1.571)),1.2)*(1.-.10*t); float th=.7+2.4*sin(3.1416*pow(t,.75));
  q.y-=1.8*t*t*tw; float a=atan(q.y,q.x+1.6); float pl=.34*sin(a*26.+2.*sin(q.x*.3))*smoothstep(1.1,.15,t);
  vec2 g=vec2(q.y/hh,(q.z-1.)/th); float d=(length(g)-1.)*min(hh,th)*.7+pl; d=max(d,(q.x-L-1.1*(1.-g.x*g.x))); d=max(d,-q.x);
  float in_=(length(vec2(q.y/(hh-.45),(q.z-1.)/(th-.45)))-1.)*min(hh,th)*.7; d=max(d,-max(in_,7.-q.x)); return d; }
float tail(vec3 q,float s,float L){ float t=clamp(-q.y/L,0.,1.); float w=1.5+1.5*t; float x=q.x-s*(1.2+6.*t+1.1*sin(t*5.)); float z=q.z-.5-1.1*sin(t*7.+s)+.32*x*sin(t*4.+1.); vec2 b=abs(vec2(x,z))-vec2(w,.12); float d=length(max(b,0.))+min(max(b.x,b.y),0.)-.08; d=max(d,-q.y-L+abs(x)*.9); return max(d,q.y); }
float map(vec3 p){ vec3 q=p-vec3(20,30,2); id=1; float d=loop(vec3(q.x*.985+q.y*.16,q.y-.16*q.x,q.z),.3); U(d,loop(vec3(-q.x*.985+q.y*.16,q.y+.16*q.x,q.z),.3),1);
  U(d,tail(q,1.,25.),1); U(d,tail(q,-1.,21.),1);
  float k=ell(q-vec3(0,0,1.6),vec3(2.1,2.7,2.2))+.16*sin(q.x*4.+.6*sin(q.y)); U(d,k*.7,1); return d*.62; }
M mat(int i,vec3 p,inout vec3 n){ vec3 v=vec3(0,0,1); float f=pow(1.-max(dot(normalize(n),v),0.),2.); return M(mix(vec3(.66,.30,.36),vec3(.86,.52,.56),f),.30,.10,vec3(0)); }`,
  { name: "bow", size: [40, 42], cut: true, px: 600, w: 700, n: 60, exposure: 0.95, argv: [w, n, out ?? `${T}/bow.webp`], quality: 95 });
