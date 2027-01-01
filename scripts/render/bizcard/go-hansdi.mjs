// Art of the grand opening card "Hansdi": a gold hansdi (rigid crescent necklace) with emeralds and drops on green velvet.
//   node scripts/render/bizcard/go-hansdi.mjs [width] [samples] [out]
import { trace } from "./go-thali.kit.mjs";

const SCENE = `
#define EPS .02
#define FAR 600.
#define BOUNCES 5
#define STEPS 150
const vec3 SUN=normalize(vec3(-.55,.6,.62)); const float SUNR=.09; const vec3 SUNC=vec3(1.7,1.55,1.3);
const vec2 C=vec2(50,126); const float R=41.;
void cam(vec2 p,out vec3 o,out vec3 d){ o=vec3(50,104,420); d=normalize(vec3(p,0)-o); }
float gobo(vec3 p,vec3 l){ return .25+.75*smoothstep(120.,30.,length((p.xy-vec2(46,122))*vec2(1.,.8))); }
vec3 sky(vec3 d,int b){ float w=smoothstep(.1,.0,length(d.xy-vec2(-.42,.52))-.26)*step(0.,d.z); float v=smoothstep(.06,.0,abs(d.x-.62)-.07)*smoothstep(-.1,.2,d.z); float t=smoothstep(.05,.0,abs(d.y+.45)-.05)*smoothstep(-.1,.2,d.z); return vec3(.16,.15,.12)*(.8+.5*d.y)+w*vec3(4.2,3.8,3.2)+v*vec3(1.8,1.5,1.1)+t*vec3(.6,.45,.28); }
float wd(float a){ float k=.5+.5*cos(a*1.06); return .95+7.2*k*k; } // half width of the crescent
float map(vec3 p){
  vec2 q=p.xy-C; float r=length(q), a=atan(q.x,-q.y), A=abs(a);
  float d=p.z-.35*fb2(p.xy*.022)*6.-.05*n2(p.xy*4.); id=1; d*=.8; if(p.z>11.) return p.z-8.;
  if(r>R-12.&&r<R+21.){
    float w=wd(a), end=2.72; float off=w*.55; // the crescent grows outwards
    float x=r-R-off, h=.55+w*.36; float g=length(vec2(x/w,(p.z-2.2)/h)); float e=(g-1.)*min(w,h)*.75; e=max(e,(A-end)*r);
    // channels beside the borders
    float s=w>2.2?smoothstep(.45,.0,abs(abs(x)-w*.60)-.12):0.; e+=s*.20; U(d,e*.7,2);
    if(A>end-.05){ vec2 k=vec2(sin(end),-cos(end))*(R+off); vec2 m=vec2(abs(q.x),q.y)-k; U(d,length(vec3(m,p.z-2.6))-1.7,2); vec2 u=m-vec2(-.9,2.9); U(d,length(vec2(length(u)-1.7,p.z-2.6))-.42,2); }
    if(A<2.35){
      // two rows of grains along the borders
      float n=.0305, k=mod(a+n*.5,n)-n*.5, i=floor((a+n*.5)/n); float sc=clamp((w-2.)/3.,0.,1.); for(int s2=0;s2<2;s2++){ float ro=(s2==0?-1.:1.)*w*.80; float z=2.2+h*.60; U(d,(length(vec3(k*r,x-ro,p.z-z))-.60*sc)*.8,3); }
      // emeralds in the middle, set in rings
      float n2_=.168, j=floor((a+n2_*.5)/n2_), b=(mod(a+n2_*.5,n2_)-n2_*.5)*r; float wj=wd(j*n2_), sz=.44*wj*(abs(j)<.5?1.22:1.); if(sz>1.1){ vec3 o=vec3(b,x,p.z-2.2-h*.93); U(d,ell(o,vec3(sz*.72,sz,1.15+.12*sz))*.7,abs(mod(j,2.))<.5?4:5); U(d,(length(vec2(length(o.xy*vec2(1.34,1.))-sz*1.06,o.z+.15))-.34)*.72,2); }
      // drops under the lower edge
      if(A<1.22){ float n3_=.084, m=floor((a+n3_*.5)/n3_), c=(mod(a+n3_*.5,n3_)-n3_*.5)*r; float ln=1.+1.6*pow(.5+.5*cos(m*n3_*1.5),2.); float y=r-R-off-w; U(d,(length(vec2(length(vec2(c,y-.7))-.75,p.z-2.))-.26)*.8,2); U(d,(length(vec3(c,y-2.2,p.z-1.9))-.82)*.8,3); float yy=y-3.2-ln*1.35; float rr=ln*.66*(.62+.38*smoothstep(-1.,1.,yy/(ln*1.35))); U(d,ell(vec3(c,yy,p.z-1.9),vec3(rr,ln*1.35,rr))*.7,abs(mod(m,2.))<.5?6:2); U(d,(length(vec3(c,yy-ln*1.35-.35,p.z-1.9))-.5)*.8,3); }
    }
  } else d=min(d,max(max(R-11.-r,r-R-20.),.4));
  return d;
}
M mat(int i,vec3 p,inout vec3 n){
  if(i==1){ vec3 v=normalize(vec3(50,104,420)-p); float f=pow(1.-max(dot(normalize(n),v),0.),1.6); float nap=fb2(p.xy*vec2(.10,.06)+3.); float g=n2(p.xy*5.); vec3 c=mix(vec3(.004,.040,.028),vec3(.007,.054,.037),smoothstep(.2,.75,nap))*(.86+.28*g)+f*vec3(.05,.30,.20); n.xy+=.22*(vec2(n2(p.xy*3.1),n2(p.xy*3.1+5.))-.5); return M(c,1.,0.,vec3(0)); }
  vec2 q=p.xy-C; float a=atan(q.x,-q.y);
  if(i==2){ n+=.05*(vec3(n3(p*2.2),n3(p*2.2+5.),n3(p*2.2+9.))-.5); return M(vec3(1.,.72,.30),.15,1.,vec3(0)); }
  if(i==3) return M(vec3(1.,.75,.34),.10,1.,vec3(0));
  if(i==4) return M(vec3(.003,.16,.062),.03,.075,vec3(.0,.012,.004));
  if(i==5) return M(vec3(.88,.86,.80),.05,.09,vec3(0));
  return M(vec3(.90,.87,.80),.10,.07,vec3(0));
}`;
await trace("go-hansdi", SCENE, { exposure: 0.95, n: 44, w: 820, quality: 86 });
