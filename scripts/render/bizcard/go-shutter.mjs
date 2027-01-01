// Art of the grand opening card "Shutter": a shop at first light, its rolling shutter half up, warm light on the pavement.
//   node scripts/render/bizcard/go-shutter.mjs [width=900] [samples=90] [out]
import { argv, trace } from "./go-shutter.kit.mjs";

const SCENE = `
#define EPS .03
#define FAR 900.
#define BOUNCES 4
const vec3 EYE=vec3(50,78,330);
const vec3 SUN=normalize(vec3(-.75,.62,.7)); const float SUNR=.35; const vec3 SUNC=vec3(.13,.13,.19);
vec3 env(vec3 d,int b){ return mix(vec3(.085,.10,.17),vec3(.15,.175,.28),smoothstep(-.1,.8,d.y)); }
vec3 pick(out vec3 e){ float r=rnd(); if(r<.3){ e=vec3(5200,2900,1150)/.3; return vec3(mix(14.,86.,rnd()),mix(70.,92.,rnd()),-16.); } if(r<.6){ e=vec3(1900,1090,450)/.3; return vec3(mix(16.,84.,rnd()),94.,mix(-70.,-14.,rnd())); } e=vec3(1000,600,265)/.4; float i=floor(rnd()*3.); return vec3(20.+30.*i,194.5,17)+2.*rs(); }
#define GY 29.
#define SB 96.
float shelf(vec3 p){ // goods on both side walls: shelves and boxes of many sizes
  p.x=abs(p.x-50.)-46.; float d=1e3; if(p.x<-16.) return -p.x-15.5; float y=p.y-GY; float i=clamp(floor(y/17.),0.,4.);
  d=min(box(vec3(p.x,y-17.*i-.5,p.z+52.),vec3(13,.5,44),.2),box(vec3(p.x,y-17.*i-17.5,p.z+52.),vec3(13,.5,44),.2)); return d; }
float goods(vec3 p,out float h){ float sx=sign(p.x-50.); p.x=abs(p.x-50.)-44.; h=0.; if(p.x<-12.) return -p.x-11.; float y=p.y-GY, i=clamp(floor(y/17.),0.,4.), c=clamp(floor((p.z+96.)/9.),0.,9.); h=h1(i*7.+c*3.1+sx*11.); float hh=4.+h1(h*77.)*3.4, z=p.z+96.-9.*c-4.5; vec3 q=vec3(p.x-1.,y-17.*i-1.-hh,z); return (h<.35?cyl(q,3.1+h*2.,hh,.5):box(q,vec3(7.,hh,3.3),.35))*.6; }
float map(vec3 p){
  float d=p.y-GY+(p.z>14.?3.2:0.); id=1; // pavement with a step in front of the shop
  float k=max(p.y-GY,p.z-14.); d=min(d,k);
  // front wall with the opening
  float w=max(max(abs(p.z+6.)-6.,-(max(abs(p.x-50.)-42.,p.y-150.))),-p.z-30.); U(d,w,2);
  U(d,box(p-vec3(50,172,5),vec3(47,18.5,6.5),.5),3);
  float fr=max(max(abs(p.x-50.)-46.,abs(p.y-172.)-17.5),-max(abs(p.x-50.)-43.6,abs(p.y-172.)-15.1)); U(d,max(fr,abs(p.z-11.9)-1.)-.25,4);
  // shutter: rolled slats, bottom bar, guide rails
  float s=p.y-SB, a=sin(s*6.2832/3.3); float sh=max(abs(p.z+5.-.62*a*(1.-.35*a*a))-.35,max(abs(p.x-50.)-41.,SB-p.y)); U(d,sh*.55,5);
  U(d,box(p-vec3(50,SB-.9,-4.6),vec3(41,1.5,1.2),.3),6); U(d,box(vec3(abs(p.x-50.)-41.6,p.y-90.,p.z+3.4),vec3(1.5,62,2.4),.2),6);
  vec3 h=p-vec3(50,SB-.2,-2.6); h.x=abs(h.x)-23.; U(d,min(tor(h-vec3(0,2.,.5),2.1,.45),box(h-vec3(0,.3,0),vec3(3.4,.9,.5),.2)),7);
  // the room
  if(p.z<2.){ U(d,max(-(max(abs(p.x-50.)-50.,abs(p.y-62.)-36.)),p.z+12.),8); U(d,p.z+100.,8); U(d,shelf(p),9); float g; U(d,goods(p,g),10); }
  // three swan-neck lamps over the sign
  vec3 l=p; l.x-=20.+30.*clamp(floor((p.x-5.)/30.),0.,2.); float L=cap(l,vec3(0,191,9),vec3(0,197.5,13),.45); L=min(L,cap(l,vec3(0,197.5,13),vec3(0,197.,17),.45));
  vec3 c=l-vec3(0,195.5,17); float cr=length(c.xz); L=min(L,max(abs(cr-1.4-max(0.,1.4-c.y)*1.05)-.25,abs(c.y)-1.6)*.7); U(d,L,7);
  // morning papers, tied, on the step
  vec3 n=p-vec3(13,GY+2.6,30); n.y+=3.2; n.xz*=rot(.38); float nb=box(n,vec3(8.2,2.6,5.6),.5)+.14*sin(n.y*7.)*step(abs(n.y),2.5); U(d,nb*.8,11); U(d,min(box(n-vec3(0,0,0),vec3(.35,2.95,5.95),.2),box(n,vec3(8.55,2.95,.35),.2)),12);
  return d;
}
M mat(int i,vec3 p,inout vec3 n){
  float g=fbm(p*.11), f=fbm(p*.6);
  if(i==1){ bool st=p.z<14.1; vec2 q=p.xz/(st?vec2(25,60):vec2(21,17)); if(!st) q.x+=.5*floor(q.y); vec2 a=abs(fract(q)-.5); float j=st?0.:smoothstep(.478,.492,max(a.x,a.y*1.)); float t=h2(floor(q)+4.); n.xz+=.05*(vec2(n3(p*.9),n3(p*.9+5.))-.5);
    return M((st?vec3(.42,.36,.33):mix(vec3(.34,.315,.315),vec3(.44,.40,.38),t))*(.62+.7*g)*(1.-.6*j)*(.85+.25*f),.42,.035,vec3(0)); }
  if(i==2){ float s=smoothstep(.50,.62,fbm(p*.07+3.)+.12*f); n.xy+=.05*(vec2(n3(p*.8),n3(p*.8+5.))-.5); vec3 c=mix(vec3(.60,.335,.27),vec3(.66,.43,.35),s); if(p.y<GY+16.) c=mix(c,vec3(.16,.20,.22),.85); return M(c*(.8+.35*f),1.,0.,vec3(0)); }
  if(i==3){ float s=n3(vec3(p.x*.25,p.y*5.,2.)); return M(vec3(.86,.77,.60)*(.9+.10*s+.06*f),.5,.03,vec3(0)); }
  if(i==4) return M(vec3(.47,.06,.035)*(.85+.3*f),.35,.05,vec3(0));
  if(i==5){ float r=smoothstep(.60,.72,fbm(vec3(p.x*.13,p.y*.30,1.))+.10*f); float e=sin((p.y-SB)*6.2832/3.3); vec3 c=mix(vec3(.022,.24,.255),vec3(.045,.33,.33),g*1.4); c=mix(c,vec3(.10,.15,.15),r*.35)*(1.-.18*smoothstep(-.5,-1.,e)); return M(c,.38,.05,vec3(0)); }
  if(i==6) return M(vec3(.05,.13,.14)*(.8+.4*f),.4,.06,vec3(0));
  if(i==7) return M(vec3(.035,.035,.04),.3,.08,p.y>190.&&n.y<-.6?vec3(1.6,1.1,.6):vec3(0));
  if(i==8){ if(p.z<-99.5){ float y=(p.y-GY)/68.; return M(vec3(.45,.33,.20),1.,0.,vec3(1.,.80,.54)*(.50+.10*y)); } return M(p.y<GY+.3?vec3(.55,.40,.26):vec3(.85,.72,.52),.5,.03,p.y>97.5?vec3(1.3,1.,.62):vec3(0)); }
  if(i==9) return M(vec3(.48,.27,.13),.6,.03,vec3(0));
  if(i==10){ float h; goods(p,h); float k=fract(h*13.); vec3 c=k<.2?vec3(.62,.12,.05):k<.4?vec3(.10,.30,.32):k<.6?vec3(.78,.50,.12):k<.8?vec3(.75,.64,.45):vec3(.30,.13,.10); float yy=mod(p.y-GY,17.); return M(mix(c,vec3(.85,.78,.62),step(3.5,yy)*step(yy,6.5)*.75),.4,.04,vec3(0)); }
  if(i==11){ vec3 q=p; return M(vec3(.62,.60,.56)*(n.y>.6?.8+.3*step(.5,n3(vec3(p.x*1.2,2.,p.z*3.))):.75+.3*n3(vec3(1.,p.y*9.,1.))),1.,0.,vec3(0)); }
  return M(vec3(.50,.34,.16),1.,0.,vec3(0));
}`;
await trace("go-shutter", SCENE, { ...argv(900, 90), exposure: 1.1, clamp: 4, post: (g, K) => K.bloom(g, 26, 0.22, 0.75) });
