// Art of the grand opening card "Jajam": a block-printed floor cloth runs up to the open doors of a banquet hall.
//   node scripts/render/bizcard/go-jajam.mjs [width=860] [samples=90] [out]
// The floor is exact: card.css lays the words on the same plane (eye 300cqw in front, 420cqw high).
import { argv, trace } from "./go-shutter.kit.mjs";

const SCENE = `
#define EPS .03
#define FAR 1400.
#define BOUNCES 4
const vec3 EYE=vec3(50,420,300);
#define ZD -158.
const vec3 SUN=normalize(vec3(-.5,.85,.55)); const float SUNR=.35; const vec3 SUNC=vec3(.36,.34,.33);
vec3 env(vec3 d,int b){ return vec3(.15,.155,.185); }
vec3 pick(out vec3 e){ float r=rnd(); if(r<.6){ e=vec3(1700,1030,450)/.6; return vec3(mix(22.,78.,rnd()),mix(6.,70.,rnd()),ZD-4.); } e=vec3(520,290,110)/.4; return vec3(rnd()<.5?4.5:95.5,56.,ZD+11.)+1.5*rs(); }
float leafd(vec3 q,out vec3 o){ o=q; return box(q-vec3(15.2,40,0),vec3(15.2,40,1.5),.3); }
float map(vec3 p){
  float d=p.y; id=1;
  float e=.35*n3(vec3(p.x*.2,p.z*.15,1.)); float w=max(max(abs(p.x-50.)-47.,p.y-.55-e*.5),-p.z+ZD-22.); U(d,w*.9,2);
  // end wall with its doorway, a moulded frame, a step
  float W=max(ZD-p.z>0.?-1.:p.z-ZD,0.); float wall=max(p.z-ZD,-(max(abs(p.x-50.)-31.,p.y-82.))); wall=max(wall,ZD-9.-p.z); U(d,wall,3);
  float fr=max(abs(max(abs(p.x-50.)-34.,p.y-85.))-2.6,abs(p.z-ZD-1.)-2.4); U(d,fr,4); U(d,max(abs(max(abs(p.x-50.)-37.6,p.y-88.6))-.9,abs(p.z-ZD-1.2)-3.2),4);
  U(d,box(p-vec3(50,92.5,ZD+2.),vec3(42,1.3,5),.5),4);
  U(d,box(vec3(abs(p.x-50.)-70.,p.y-3.6,p.z-ZD-.8),vec3(31,3.6,1.),.4),4);
  // two leaves opened into the hall side, towards us
  for(int i=0;i<2;i++){ vec3 q=p-vec3(50,1,ZD+1.5); if(i==1) q.x=-q.x; q.x+=31.; q.xz*=rot(-1.95); vec3 o; float l=leafd(q,o); vec2 c=vec2(o.x-15.2,mod(o.y-3.,25.3)-12.); float in_=max(abs(c.x)-10.6,abs(c.y)-9.6); if(o.y>2.&&o.y<79.) l=max(l,-max(in_,1.05-abs(o.z))); U(d,l*.9,5); U(d,length(vec3(o.x-27.8,o.y-38.,abs(o.z)-2.6))-1.1,6); U(d,max(max(abs(in_+1.3)-.28,abs(abs(o.z)-1.2)-.25),max(2.-o.y,o.y-79.)),6); }
  // lanterns beside the door
  vec3 l=vec3(abs(p.x-50.)-45.5,p.y-56.,p.z-ZD-11.); U(d,min(cyl(l-vec3(0,7.4,0),2.6,.6,.3),min(cyl(l+vec3(0,6.4,0),2.9,.7,.3),cap(l,vec3(0,8,0),vec3(0,11,-10),.5))),6); float a=atan(l.x,l.z); U(d,max(abs(length(l.xz)-2.5)-.2,max(abs(l.y)-6.6,.35-abs(sin(a*3.))*1.6)),6); U(d,length(l*vec3(1,.5,1))-1.4,7);
  // the lit hall
  U(d,max(ZD-60.-p.z,-1e3)<-1e2?1e3:p.z-ZD+60.,8); U(d,max(-(abs(p.x-50.)-60.),p.z-ZD+9.),8); U(d,max(100.-p.y,p.z-ZD+9.),8);
  return d;
}
M mat(int i,vec3 p,inout vec3 n){
  float g=fbm(p*.07), f=fbm(p*.5);
  if(i==1){ vec2 q=(p.xz-vec2(50,ZD))/31.; vec2 a=abs(fract(q)-.5); float j=smoothstep(.486,.494,max(a.x,a.y)); float dm=smoothstep(.135,.128,a.x+a.y-.5+.13+.0*q.x); vec2 b=.5-a; float ky=step(b.x+b.y,.17); float t=h2(floor(q)+8.); vec3 c=mix(vec3(.60,.47,.31),vec3(.70,.57,.40),t)*(.74+.5*g); c=mix(c,vec3(.10,.13,.22),ky*.9); n.xz+=.012*(vec2(n3(p*.8),n3(p*.8+5.))-.5); return M(c*(1.-.35*j*(1.-ky)),.20,.045,vec3(0)); }
  if(i==2){ vec2 u=vec2((p.x-3.)/94.,(-p.z+ZD*-1.*0.)/180.); vec3 c=textureLod(tx,u,0.).rgb; c=c*c*(.9+.25*n3(p*vec3(3.,1.,3.))); n.xz+=.10*(vec2(n3(p*vec3(5.,1.,1.4)),n3(p*vec3(1.4,1.,5.)+4.))-.5)+.05*(vec2(n3(p*.16),n3(p*.16+8.))-.5); return M(c,1.,0.,vec3(0)); }
  if(i==3) return M((p.y<30.?vec3(.045,.065,.15):vec3(.055,.085,.20))*(.75+.5*g+.15*f),.8,.02,vec3(0));
  if(i==4) return M(vec3(.72,.64,.50)*(.85+.2*f),.5,.03,vec3(0));
  if(i==5){ float s=n3(vec3(p.x*1.3,p.y*.16,p.z*1.3)); return M(mix(vec3(.24,.085,.035),vec3(.42,.17,.07),s),.30,.05,vec3(0)); }
  if(i==6) return M(vec3(.95,.66,.27),.25,1.,vec3(0));
  if(i==7) return M(vec3(.3),1.,0.,vec3(1.8,1.1,.5));
  return M(p.y<.2?vec3(.5):vec3(.6,.45,.3),1.,0.,vec3(1.,.72,.38)*(.50+.16*smoothstep(0.,80.,p.y)));
}`;
/** The cloth, 84 x 180: madder ground, indigo and ivory borders printed block by block, a quiet ivory field for the words. */
function cloth(g, K) {
  const k = g.canvas.width / 84, PI = Math.PI, { rr } = K, M = "#8f2418", I = "#1e2a55", V = "#f0e3c6", Y = "#c98a35"; g.scale(k, k); g.fillStyle = V; g.fillRect(0, 0, 84, 180);
  g.fillStyle = M; for (const a of [[0, 0, 9, 180], [75, 0, 9, 180], [0, 0, 84, 9], [0, 168, 84, 12]]) g.fillRect(...a);
  const block = (x, y, r, f) => { g.save(); g.translate(x + rr(-0.12, 0.12), y + rr(-0.12, 0.12)); g.rotate(r + rr(-0.012, 0.012)); g.globalAlpha = rr(0.84, 1); f(); g.restore(); };
  const petal = (n, r, l, w, c, o = 0) => { g.fillStyle = c; for (let i = 0; i < n; i++) { const a = ((i + o) / n) * 2 * PI; g.save(); g.rotate(a); g.beginPath(); g.moveTo(r, 0); g.quadraticCurveTo(r + l * 0.55, w, r + l, 0); g.quadraticCurveTo(r + l * 0.55, -w, r, 0); g.fill(); g.restore(); } };
  const disc = (r, c) => { g.fillStyle = c; g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill(); };
  const flower = () => { petal(8, 0.9, 2.5, 1.5, V); petal(8, 1.2, 1.6, 0.8, I); petal(8, 2.6, 1.3, 0.5, Y, 0.5); disc(1, V); disc(0.55, M); };
  const boteh = () => { g.fillStyle = V; g.beginPath(); g.moveTo(0, 2.6); g.bezierCurveTo(-2.6, 2.4, -2.5, -0.8, -0.4, -1.8); g.bezierCurveTo(0.7, -2.4, 1.4, -3, 1, -3.9); g.bezierCurveTo(2.8, -2.8, 2.4, -1.4, 1.9, -0.4); g.bezierCurveTo(1.5, 1, 1.9, 2.4, 0, 2.6); g.fill(); g.fillStyle = I; g.beginPath(); g.ellipse(-0.1, 0.8, 1, 1.25, 0.2, 0, 7); g.fill(); g.fillStyle = Y; g.beginPath(); g.arc(-0.1, 0.9, 0.5, 0, 7); g.fill(); };
  for (let y = 4, i = 0; y < 180; y += 6.6, i++) for (const x of [4.9, 79.1]) block(x, y, i % 2 ? (x < 40 ? 0 : 0) : 0, i % 2 ? () => { if (x > 40) g.scale(-1, 1); boteh(); } : flower);
  const bar = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
  for (const x of [0.7, 8, 75.3, 82.6]) { bar(x, 0, 0.8, 180, V); for (let y = 0; y < 180; y += 1.3) { g.fillStyle = I; g.beginPath(); g.arc(x + 0.4, y, 0.26, 0, 7); g.fill(); } }
  for (const [x, d] of [[9, 1], [75, -1]]) { bar(d > 0 ? x : x - 2.6, 0, 2.6, 180, I); for (let y = 1.5; y < 180; y += 3) block(x + d * 1.3, y, 0, () => { g.fillStyle = V; g.beginPath(); g.moveTo(-d * 1.1, -1.3); g.lineTo(d * 1, 0); g.lineTo(-d * 1.1, 1.3); g.fill(); g.fillStyle = M; g.beginPath(); g.arc(-d * 0.6, 0, 0.45, 0, 7); g.fill(); });
    for (let y = 1.4; y < 180; y += 2.8) block(x + d * 3.6, y, 0, () => { g.fillStyle = M; g.beginPath(); g.moveTo(-d * 1.3, -1.2); g.quadraticCurveTo(d * 2, 0, -d * 1.3, 1.2); g.fill(); }); }
  // small sprigs along the edge of the field only
  for (let y = 6, i = 0; y < 178; y += 7.5, i++) for (const x of [15, 69]) block(x, y + (x > 40 ? 3.7 : 0), 0, () => { petal(5, 0.3, 1.1, 0.5, i % 2 ? M : I, 0.2); disc(0.3, Y); });
  // worn ink and weave
  for (let i = 0; i < 5200; i++) { g.fillStyle = `rgba(240,227,198,${rr(0.05, 0.3)})`; g.fillRect(rr(0, 84), rr(0, 180), rr(0.1, 0.6), rr(0.06, 0.18)); }
}
await trace("go-jajam", SCENE, { ...argv(860, 90), exposure: 0.95, clamp: 3, tex: [cloth, 1680, 3600], post: (g, K) => K.bloom(g, 26, 0.3, 0.7) });
