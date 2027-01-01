// Art of the grand opening card "Smit": one glazed white smile on mint.
//   node scripts/render/bizcard/go-smit.mjs [width] [samples] [out]
import { trace } from "./go-thali.kit.mjs";

const SCENE = `
#define EPS .03
#define FAR 600.
#define BOUNCES 4
#define STEPS 110
#define LMAX 2.6
const vec3 SUN=normalize(vec3(-.5,.75,.62)); const float SUNR=.16; const vec3 SUNC=vec3(1.05,1.02,.96);
void cam(vec2 p,out vec3 o,out vec3 d){ o=vec3(50,100,420); d=normalize(vec3(p,0)-o); }
float gobo(vec3 p,vec3 l){ return 1.; }
vec3 sky(vec3 d,int b){ float w=smoothstep(.03,.0,abs(d.x+.28)-.30)*smoothstep(.03,.0,abs(d.y-.62)-.10); float e=smoothstep(.05,.0,abs(d.x-.72)-.03)*smoothstep(.06,.0,abs(d.y-.2)-.35); return vec3(.62,.66,.65)*(.72+.35*d.y)+w*vec3(2.4)+e*vec3(1.2); }
float map(vec3 p){
  float d=p.z; id=1;
  // arc of a circle round (50, 146), one even line
  vec2 q=p.xy-vec2(50,146); float R=49., a=clamp(atan(q.x,-q.y),-.96,.96); vec2 c=vec2(sin(a),-cos(a))*R; float r=4.3;
  float e=length(vec3((q-c),(p.z-r*.86-.1)*1.12))-r; U(d,e*.86,2); return d;
}
M mat(int i,vec3 p,inout vec3 n){
  if(i==1) return M(mix(vec3(.335,.70,.56),vec3(.44,.79,.665),smoothstep(0.,200.,p.y+.3*p.x)),1.,0.,vec3(0));
  return M(vec3(.88,.90,.89),.03,.06,vec3(0));
}`;
/** The long clean highlight that makes the glaze look wet. */
function shine(g) {
  const at = (a, o) => [50 + Math.sin(a) * (49 + o), 54 + Math.cos(a) * (49 + o)]; g.filter = `blur(${g.canvas.width * 0.0016}px)`;
  const streak = (a0, a1, o, w, c) => { g.fillStyle = c; g.beginPath(); for (let i = 0; i <= 80; i++) { const t = i / 80; g.lineTo(...at(a0 + (a1 - a0) * t, o(t) + w * Math.sin(Math.PI * t) ** 0.6)); } for (let i = 80; i >= 0; i--) { const t = i / 80; g.lineTo(...at(a0 + (a1 - a0) * t, o(t) - w * Math.sin(Math.PI * t) ** 0.6)); } g.fill(); };
  streak(-0.9, 0.3, () => -1.7, 0.55, "#ffffff"); streak(0.38, 0.46, () => -1.7, 0.5, "#ffffff");
}
await trace("go-smit", SCENE, { post: shine, exposure: 0.72, grain: 2, n: 64, w: 900, quality: 90 });
