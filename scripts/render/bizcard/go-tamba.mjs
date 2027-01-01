// Art of the grand opening card "Tamba": one polished copper line that draws a floor, a doorway and its open leaf on an aubergine wall.
//   node scripts/render/bizcard/go-tamba.mjs [width] [samples] [out]
import { trace } from "./go-thali.kit.mjs";

const SCENE = `
#define EPS .025
#define FAR 600.
#define BOUNCES 4
#define STEPS 120
const vec3 SUN=normalize(vec3(-.66,.55,.52)); const float SUNR=.045; const vec3 SUNC=vec3(1.35,1.16,1.02);
void cam(vec2 p,out vec3 o,out vec3 d){ o=vec3(50,100,420); d=normalize(vec3(p,0)-o); }
float gobo(vec3 p,vec3 l){ return .35+.65*smoothstep(150.,20.,length((p.xy-vec2(44,120))*vec2(1.,.72))); }
vec3 sky(vec3 d,int b){ float w=smoothstep(.06,.0,abs(d.y-.45-.3*d.x)-.13)*smoothstep(-.2,.1,d.z); float v=smoothstep(.05,.0,abs(d.x+.55)-.10)*smoothstep(-.3,.1,d.z); return vec3(.20,.17,.19)*(.8+.5*d.y)+w*vec3(2.6,2.2,1.95)+v*vec3(1.9,1.6,1.4); }
// One stroke: in along the floor, up, over the doorway, down the hinge, out along the leaf, up, and back to the hinge
vec2 Q(int i){ return i==0?vec2(112,50):i==1?vec2(91,50):i==2?vec2(91,176):i==3?vec2(31,176):i==4?vec2(31,50):i==5?vec2(9,36):i==6?vec2(9,189):vec2(31,176); }
float map(vec3 p){
  float d=p.z; id=1; if(p.z>6.) return p.z-4.;
  float e=1e3; for(int i=0;i<7;i++){ e=smin(e,seg2(p.xy,Q(i),Q(i+1)),.9); }
  U(d,length(vec2(e,p.z-1.9))-.78,2);
  return d;
}
M mat(int i,vec3 p,inout vec3 n){
  if(i==1){ bool in_=p.x>31.&&p.x<91.&&p.y>50.&&p.y<176.; float g=fb2(p.xy*.055)+.3*fb2(p.xy*.6); n.xy+=.028*(vec2(n2(p.xy*.8),n2(p.xy*.8+9.))-.5);
    vec3 c=vec3(.060,.018,.046)*(.84+.3*g); if(in_) c=mix(vec3(.100,.030,.068),vec3(.066,.020,.050),smoothstep(176.,65.,p.y))*(.86+.26*g); return M(c,1.,0.,vec3(0)); }
  return M(vec3(.96,.43,.25),.10,1.,vec3(0));
}`;
await trace("go-tamba", SCENE, { exposure: 0.85, w: 900, n: 56, quality: 88 });
