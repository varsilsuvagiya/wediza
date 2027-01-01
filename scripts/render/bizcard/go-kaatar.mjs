// Art of the grand opening card "Kaatar": steel tailor's shears cut across the card, paper pattern above, chalked wool below.
//   node scripts/render/bizcard/go-kaatar.mjs [width] [samples] [out]
import { trace } from "./go-thali.kit.mjs";

const SCENE = `
#define EPS .02
#define FAR 600.
#define BOUNCES 4
#define STEPS 130
const vec3 SUN=normalize(vec3(-.58,.66,.62)); const float SUNR=.07; const vec3 SUNC=vec3(1.55,1.42,1.22);
const vec2 O=vec2(50.5,90); const float L=52.;
void cam(vec2 p,out vec3 o,out vec3 d){ o=vec3(50,100,420); d=normalize(vec3(p,0)-o); }
float gobo(vec3 p,vec3 l){ return 1.; }
vec3 sky(vec3 d,int b){ float w=smoothstep(.12,.0,length(d.xy-vec2(.10,.42))-.20)*step(0.,d.z); float v=smoothstep(.05,.0,abs(d.x+d.y*.4-.22)-.06)*smoothstep(-.1,.2,d.z); return vec3(.40,.41,.43)*(.75+.5*d.y)+vec3(.55,.56,.58)*smoothstep(.9,1.,d.z)*(.6+2.2*d.x+1.6*d.y)+w*vec3(2.3,2.2,2.)+v*vec3(.9); }
vec2 loc(vec2 p){ p-=O; return vec2(dot(p,vec2(-.916,-.401)),dot(p,vec2(.401,-.916))); } // x to the tips, y to the cloth
float half_(vec3 q,float big){ // one half of the shears: blade on +y, bow on -y; blade id 1, enamel id 2 kept in id
  float w=5.7*pow(max(0.,1.-pow(clamp((q.x+2.)/(L+2.),0.,1.),1.35)),.9)*mix(.6,1.,smoothstep(-8.,8.,q.x)); float e=max(max(-q.y-.9*smoothstep(L,L-16.,q.x),q.y-w),max(-q.x-4.,q.x-L));
  float top=.62-.34*smoothstep(1.5,-.6,q.y)*smoothstep(0.,8.,q.x)-.16*smoothstep(w-1.6,w,q.y); float bl=max(e*.85,max(q.z-top,-q.z-.55)*.9); int i=3;
  // bow: a flattened ring, its shank sweeping across the pivot
  vec2 c=vec2(-28.-big*2.5,-9.6-big*2.4); vec2 a=vec2(11.+big*4.5,6.6+big*2.4); vec2 m=q.xy-c; m*=rot(.20); float g=length(m/a); float el=(g-1.)*min(a.x,a.y)*.96; el=(g-1.)*g/max(length(m/(a*a)),1e-3);
  float ring=length(vec2(el,q.z-.7)*vec2(1.,1.15))-1.85; vec3 s0=vec3(-2,1.5,.5),s1=vec3(-17.,-5.2-big*.3,.7); float h=clamp(dot(q-s0,s1-s0)/dot(s1-s0,s1-s0),0.,1.); float sh=(length((q-mix(s0,s1,h))*vec3(1,1,1.5))-mix(3.3,2.2,h))*.75; float bow=smin(ring*.85,sh,2.6); bow=max(bow,abs(q.z-.4)-1.5);
  if(bow<bl){ id=4; return bow; } id=3; return bl; }
float map(vec3 p){
  vec2 l=loc(p.xy); int k=1; float gap=.22*smoothstep(40.,20.,l.x)*(1.+.6*smoothstep(0.,-50.,l.x));
  float lift=1.5*exp(-pow((l.y-1.)/4.5,2.))*smoothstep(50.,20.,l.x);
  float pa=max(p.z-.35-lift*.45,l.y+gap), cl=max(p.z-.75-.05*n2(p.xy*5.)-lift*.5,-l.y+gap*1.5+.12*n2(p.xy*3.)*smoothstep(40.,20.,l.x)); float d=min(pa,cl)*.75; k=pa<cl?1:2; float t=p.z+.5; if(t<d){ d=t; k=5; }
  if(p.z<9.){ float op=.0; vec3 a=vec3(l,p.z-3.9); a.xy*=rot(op); float e=half_(a,0.)*.9; if(e<d){ d=e; k=id; } vec3 b=vec3(l.x,-l.y,p.z-2.35); b.xy*=rot(op); e=half_(b,1.)*.9; if(e<d){ d=e; k=id; }
    vec2 c=l; float r=length(c); e=min(cyl(r,p.z-4.9,2.5,.75,.3),ell(vec3(c,p.z-5.5),vec3(1.8,1.8,.8))); e=max(e,-max(abs(dot(c,vec2(.8,.6)))-.25,5.75-p.z)); if(e<d){ d=e; k=6; }
    // a piece of tailor's chalk on the wool, two pins in the paper
    vec3 q=p-vec3(87,63,1.6); q.xy*=rot(.35); float ch=box(q,vec3(4.6-.16*q.y,3.-.05*q.x*q.x*.5,.9),.45)*.8; if(ch*.9<d){ d=ch*.9; k=7; }
    for(int i=0;i<2;i++){ vec3 o=i==0?vec3(91,186,.9):vec3(6.5,86,.9); vec2 u=i==0?vec2(-.5,-.86):vec2(.35,.93); float pn=cap(p,o,o+vec3(u*9.,.1),.2); if(pn<d){ d=pn; k=6; } pn=length(p-o-vec3(0,0,.4))-1.05; if(pn<d){ d=pn; k=8+i; } } }
  else d=min(d,p.z-7.);
  id=k; return d;
}
M mat(int i,vec3 p,inout vec3 n){
  vec2 l=loc(p.xy);
  if(i==1||i==2){ vec3 c=texture(tx,clamp(p.xy/vec2(100,200),0.,1.)).rgb; if(i==2) n.xy+=.10*(vec2(n2(p.xy*6.),n2(p.xy*6.+5.))-.5); else n.xy+=.05*(vec2(n2(p.xy*.5),n2(p.xy*.5+5.))-.5); return M(c,1.,0.,vec3(0)); }
  if(i==3||i==6){ n.xy+=.025*(vec2(n2(l*vec2(.6,7.)),n2(l*vec2(.6,7.)+9.))-.5); return M(vec3(.80,.81,.83),.17,1.,vec3(0)); }
  if(i==4) return M(vec3(.016,.015,.018),.10,.055,vec3(0));
  if(i==5) return M(vec3(.05,.035,.03),1.,0.,vec3(0));
  if(i==7) return M(vec3(.86,.85,.80)*(.9+.14*fb2(p.xy)),1.,0.,vec3(0));
  return M(i==8?vec3(.62,.035,.03):vec3(.85,.82,.74),.12,.05,vec3(0));
}`;
/** Manila pattern paper (upper part) and herringbone wool with chalk marks (lower part). y goes down, 2048 x 4096. */
function cloth(g, W, H) {
  const k = W / 100; let s = 3; const R = () => (s = (s * 16807) % 2147483647) / 2147483647; g.scale(k, k);
  const edge = (x) => 110 - (x - 51) * 0.438; // the cut, in card units
  g.fillStyle = "#ead9b4"; g.fillRect(0, 0, 100, 200);
  for (let i = 0; i < 9000; i++) { g.fillStyle = R() > 0.5 ? "rgba(150,110,55,.10)" : "rgba(255,248,225,.16)"; g.fillRect(R() * 100, R() * 140, 0.2 + R() * 1.4, 0.06); }
  g.strokeStyle = "rgba(96,70,40,.13)"; g.lineWidth = 0.09; for (let x = 0; x <= 100; x += 5) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 140); g.stroke(); } for (let y = 0; y <= 140; y += 5) { g.beginPath(); g.moveTo(0, y); g.lineTo(100, y); g.stroke(); }
  const ink = (c, w, dash, f) => { g.save(); g.strokeStyle = c; g.lineWidth = w; g.setLineDash(dash); g.beginPath(); f(); g.stroke(); g.restore(); };
  // pattern piece: armhole, side seam and dart run round the text, notches along the seam
  const side = () => { g.moveTo(96, 3); g.bezierCurveTo(90, 22, 96, 36, 97, 58); }, hem = () => { g.moveTo(3, 82); g.bezierCurveTo(22, 77, 46, 78, 72, 70); g.lineTo(97, 58); };
  ink("rgba(38,58,92,.75)", 0.32, [], side); ink("rgba(38,58,92,.75)", 0.32, [], hem); ink("rgba(38,58,92,.55)", 0.2, [1.4, 1.1], () => { g.moveTo(3, 86.2); g.bezierCurveTo(22, 81.2, 46, 82.2, 73.4, 73.8); g.lineTo(99, 61.5); });
  for (const [x, y, a] of [[18, 79.1, 1.4], [20, 78.7, 1.4], [60, 73.6, 1.25], [94, 27, 0.1]]) ink("rgba(38,58,92,.8)", 0.3, [], () => { g.moveTo(x, y); g.lineTo(x + Math.cos(a) * 2.4, y + Math.sin(a) * 2.4); });
  ink("rgba(38,58,92,.6)", 0.22, [], () => { g.moveTo(10, 100); g.lineTo(40, 86.5); g.moveTo(40, 86.5); g.lineTo(37.4, 86.6); g.moveTo(40, 86.5); g.lineTo(38.3, 88.5); g.moveTo(10, 100); g.lineTo(12.6, 99.9); g.moveTo(10, 100); g.lineTo(11.7, 98); });
  ink("rgba(178,42,30,.85)", 0.3, [2, 1.2], () => { g.moveTo(-2, edge(-2) - 1.9); g.lineTo(102, edge(102) - 1.9); });
  // wool
  g.save(); g.beginPath(); g.moveTo(-1, edge(-1) - 0.35); g.lineTo(101, edge(101) - 0.35); g.lineTo(101, 201); g.lineTo(-1, 201); g.clip(); g.fillStyle = "#1e2a3f"; g.fillRect(0, 60, 100, 140);
  g.lineWidth = 0.2; for (let c = 0; c < 42; c++) for (let y = 58; y < 202; y += 0.62) { const x = c * 2.4, d = c % 2 ? 1 : -1; g.strokeStyle = `rgba(150,172,205,${0.13 + R() * 0.12})`; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 2.4, y + d * 1.5); g.stroke(); }
  for (let i = 0; i < 2600; i++) { g.fillStyle = `rgba(${R() > 0.5 ? "190,205,230" : "8,12,22"},.16)`; g.fillRect(R() * 100, 70 + R() * 130, 0.12, 0.3 + R() * 0.5); }
  // chalk: seam allowance along the cut and the fold line near the foot
  const chalk = (x0, y0, x1, y1, w, dash) => { const n = Math.hypot(x1 - x0, y1 - y0) * 5; for (let i = 0; i < n; i++) { const t = i / n; if (dash && (t * n) % (dash * 5) > dash * 2.6) continue; for (let j = 0; j < 3; j++) { g.fillStyle = `rgba(244,241,230,${0.16 + R() * 0.42})`; g.fillRect(x0 + (x1 - x0) * t + (R() - 0.5) * w, y0 + (y1 - y0) * t + (R() - 0.5) * w, 0.24, 0.16); } } };
  chalk(0, edge(0) + 8, 100, edge(100) + 8, 0.5, 4); chalk(3, 196.5, 97, 196.5, 0.45); g.restore();
}
await trace("go-kaatar", SCENE, { exposure: 0.82, tex: cloth, n: 40, w: 864, quality: 84 });
