// Art of the grand opening card "Aaino" (mirror): a round brass mirror on a dressing table, with bottles, brushes and a powder box.
//   node scripts/render/bizcard/go-aaino.mjs [width] [samples] [out]
import { trace } from "./go-thali.kit.mjs";

const SCENE = `
#define EPS .025
#define FAR 700.
#define BOUNCES 7
#define STEPS 150
#define LMAX 3.
const vec3 SUN=normalize(vec3(-.55,.62,.66)); const float SUNR=.13; const vec3 SUNC=vec3(1.25,1.05,.95);
const vec2 C=vec2(50,126); const float R=43.;
void cam(vec2 p,out vec3 o,out vec3 d){ o=vec3(50,142,360); d=normalize(vec3(p.x,p.y-16.,0)-o); }
float gobo(vec3 p,vec3 l){ return 1.; }
vec3 sky(vec3 d,int b){ vec3 room=mix(vec3(.60,.40,.40),vec3(.98,.80,.76),smoothstep(-.25,.35,d.y+.15*d.x)); float w=smoothstep(.10,.0,abs(d.x+.60)-.16)*smoothstep(.10,.0,abs(d.y-.42)-.26); return room*(d.z>0.?1.:.55)+w*vec3(2.4,2.2,2.)*step(0.,d.z); }
float turn(vec3 p,vec2 o,out float r){ r=length(p.xz-o); return 0.; }
float bottle(vec3 p,float R0,float H,float nk,float nh){ float r=length(p.xz); float b=cyl(r,p.y-H*.5,R0,H*.5,R0*.28); b=smin(b,cyl(r,p.y-H-nh*.5,nk,nh*.5+1.,.3),2.2); return b; }
float brush(vec3 p,vec3 a,vec3 b,float w,inout int k){ // handle a to b, hair beyond b
  vec3 u=normalize(b-a); vec3 q=p-b; float h=dot(q,u), r=length(q-u*h); float L=length(b-a); float d=max(r-mix(.42,.75,clamp((h+L)/L,0.,1.)),max(h,-h-L)); k=0;
  float fe=max(r-.95,max(h-3.,-h)); if(fe<d){ d=fe; k=1; } float t=clamp((h-2.6)/(w*3.4),0.,1.); float hr=max(r-mix(.9,w,smoothstep(0.,.7,t))*sqrt(max(0.,1.-pow(t,5.)))-.03,max(h-2.6-w*3.4,2.6-h)); if(hr<d){ d=hr; k=2; } return d*.8; }
float map(vec3 p){
  float d=p.z+34.; id=1;
  U(d,box(p-vec3(50,50.,0),vec3(90,3.,34),1.2),2); // table top, its upper face at 53
  { float f=box(p-vec3(50,20,-2),vec3(90,28,33),.6); float x=abs(p.x-50.); float gr=max(max(x-44.,abs(p.y-23.)-19.8),0.); float g=abs(max(x-43.6,abs(p.y-21.)-21.4))-.28; f=max(f,-max(g,30.-p.z)); U(d,f,3); float s=abs(max(x-41.6,abs(p.y-21.)-19.4))-.22; U(d,max(s,abs(p.z-31.)-.35),4); }
  // mirror, tilted a touch, on a stand
  { vec3 q=p-vec3(C,-8); float r=length(q.xy); U(d,max(r-R,abs(q.z)-.6),5); float rim=length(vec2(r-R-.6,q.z-.2))-1.75; rim=min(rim,length(vec2(r-R+1.6,q.z-.9))-.42); float a=atan(q.y,q.x), k=mod(a+.03272,.06545)-.03272; rim=min(rim,(length(vec3(k*r,r-R-2.5,q.z-.4))-.95)*.8); U(d,rim,4);
    float s=length(p.xz-vec2(50,-8)); float y=p.y-53.; float st=cyl(s,y-.9,17.,.9,.6); st=smin(st,cyl(s,y-3.,10.*exp(-y*.16)+1.6,4.5,.4)*.7,1.5); st=min(st,cyl(s,y-15.,1.9,16.,.3)); st=min(st,length(vec3(p.x-50.,y-20.,p.z+8.))-3.); st=min(st,length(vec2(length(p.xy-C)-R-4.3,p.z+8.))-.95+step(C.y-22.,p.y)*4.); U(d,st,4); }
  if(p.y<112.){
    // left: tall rose bottle, low amber bottle
    vec3 q=p-vec3(13,53,6); { float b=bottle(q,7.2,20.,2.1,3.); U(d,SH?b+.6:b,7); U(d,min(cyl(length(q.xz),q.y-26.6,2.9,2.6,.5),length(q-vec3(0,31.4,0))-2.5),4); }
    q=p-vec3(29,53,17); { vec3 a=q; a.xz*=rot(.5); float b=box(a-vec3(0,6.5,0),vec3(6.2,6.5,3.6),1.3); b=smin(b,cyl(length(q.xz),q.y-13.6,1.7,1.4,.3),1.2); U(d,SH?b+.6:b,8); U(d,box(a-vec3(0,18.,0),vec3(3.,3.,2.6),.7),9); }
    // right: brushes in a brass cup, powder box with its puff
    q=p-vec3(87,53,4); float r=length(q.xz); float cu=max(cyl(r,q.y-8.,6.4+.06*q.y,8.,.4),-cyl(r,q.y-10.,5.8+.06*q.y,9.,.2)); cu=min(cu,length(vec2(r-7.3,q.y-15.9))-.5); cu=min(cu,length(vec2(r-6.7,q.y-2.))-.45); U(d,cu*.9,4);
    if(length(q-vec3(0,26,0))<33.){ int k; float e;
      e=brush(q,vec3(2,2,1),vec3(6.5,24,2),3.6,k); U(d,e,20+k); e=brush(q,vec3(1,2,-2),vec3(-4.5,27,-1),2.7,k); U(d,e,20+k); e=brush(q,vec3(-1,2,0),vec3(.5,20.5,4),2.9,k); U(d,e,20+k); e=brush(q,vec3(1,2,0),vec3(2.3,31,-3),1.9,k); U(d,e,20+k); }
    q=p-vec3(68,53,19); r=length(q.xz); U(d,cyl(r,q.y-3.4,8.,3.4,.9),9); U(d,length(vec2(r-8.05,q.y-5.6))-.35,4); float pf=ell(q-vec3(.5,8.3,0),vec3(7.,3.1,7.)); if(pf<2.) pf-=.55*n3(q*1.7)+.2*n3(q*5.); U(d,pf*.7,10); U(d,length(vec2(length(vec2(q.x-.5,q.y-11.6))-1.5,q.z))-.34,4);
    // a lipstick lying in front
    q=p-vec3(44,54.5,24); q.xz*=rot(-.35); float cx=length(q.yz); U(d,max(cx-1.5,abs(q.x+3.)-3.6),11); U(d,max(cx-1.25,abs(q.x-1.9)-1.7),4); U(d,max(max(cx-.95,abs(q.x-5.)-2.),dot(q-vec3(6.3,0,0),normalize(vec3(1,.9,0)))),12);
  }
  return d;
}
M mat(int i,vec3 p,inout vec3 n){
  if(i==1){ float g=fb2(p.xy*.05); return M(vec3(.105,.020,.055)*(.85+.3*g),1.,0.,vec3(0)); }
  if(i==2){ float v=fb2(p.xz*.05+4.), w=smoothstep(.04,.0,abs(v-.47+.25*(fb2(p.xz*.16)-.5)))*.5; vec3 c=mix(vec3(.80,.60,.57),vec3(.90,.76,.72),v); c=mix(c,vec3(.56,.30,.31),w*.6); return M(c,.14,.045,vec3(0)); }
  if(i==3) return M(vec3(.085,.016,.045),1.,0.,vec3(0));
  if(i==4) return M(vec3(.95,.66,.33),.17,1.,vec3(0));
  if(i==5) return M(vec3(.93,.90,.89),.015,1.,vec3(0));
  if(i==7) return M(mix(vec3(.93,.50,.50),vec3(.98,.95,.94),smoothstep(67.5,68.,p.y)),.0,2.,vec3(0));
  if(i==8) return M(mix(vec3(.96,.66,.30),vec3(.98,.95,.94),smoothstep(62.,62.5,p.y)),.0,2.,vec3(0));
  if(i==9) return M(vec3(.62,.27,.29),.16,.05,vec3(0));
  if(i==10) return M(vec3(.94,.80,.77),1.,0.,vec3(0));
  if(i==11) return M(vec3(.05,.012,.03),.10,.06,vec3(0));
  if(i==12) return M(vec3(.62,.03,.09),.25,.05,vec3(0));
  if(i==20) return M(vec3(.10,.02,.045),.15,.06,vec3(0));
  if(i==21) return M(vec3(.95,.66,.33),.2,1.,vec3(0));
  float s=n3(p*vec3(5.,.6,5.)); float h=smoothstep(72.,92.,p.y); return M(mix(vec3(.09,.035,.03),vec3(.72,.42,.36),h*.8)*(.6+.7*s),1.,0.,vec3(0));
}`;
await trace("go-aaino", SCENE, { exposure: 0.95, n: 44, w: 756 });
