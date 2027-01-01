// Art of the grand opening card "Najar": an empty eye-test chart, an opal light panel in a steel frame on a clinic wall.
//   node scripts/render/bizcard/go-najar.mjs [width=1080] [out] [samples]
import { LOOK, relief } from "./go-mithai.kit.mjs";

const SCENE = `void surf(vec2 p){
  float gl=exp(-max(bx(p-vec2(50.,99.),vec2(44.,90.),2.),0.)*.16); H=.12*fbm(p*.7); C=hx(0xaebfbb)*(.97+.05*fbm(p*.3)); R=.9; E=vec3(.30,.32,.31)*gl;
  vec2 q=p-vec2(50.,99.); float d=bx(q,vec2(44.,90.),2.);
  if(d<0.){ float in_=bx(q,vec2(42.4,88.4),.9);
    if(in_>0.){ H=3.2*min(1.,bev(d,.6))+.0; H-=.9*(1.-bev(-in_,.5)); C=vec3(.80,.82,.83)*(.97+.05*n2(vec2(p.x*.6,p.y*14.))); K=.9; R=.3; E=vec3(0); }
    else { H=.9; C=vec3(.90,.91,.89); R=.35; float e=length(q*vec2(1.,.52))/50.; E=vec3(.60,.605,.585)*(1.-.30*e*e); E*=1.-.35*ss(2.6,0.,-in_); } }
  for(int i=0;i<2;i++){ vec2 c=vec2(i==0?24.:76.,7.6); vec2 k=p-c; float a=bx(k,vec2(4.2,2.5),.7); if(a<0.){ H=3.6+1.1*bev(a,.9); C=vec3(.78,.80,.81); K=.95; R=.22; E=vec3(0); float s=length(k)-.85; if(s<0.){ H+=.5*bev(s,.5); if(abs(k.x+k.y*.4)<.16) H-=.5; } } }
}`;
await relief("go-najar", SCENE, { N: 24, quality: 82, look: LOOK.replace("vec3(1.0,.93,.82)", "vec3(.55,.56,.55)").replace("-.62,-.62,.85", "-.3,-.9,.7") });
