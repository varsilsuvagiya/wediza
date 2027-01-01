// Art of the grand opening card "Sikko": a freshly struck gold coin on a ledger page, and a second coin on its edge between its two sides.
//   node scripts/render/bizcard/go-sikko.mjs [width=900] [samples=80] [out]
import { argv, trace } from "./go-shutter.kit.mjs";

const SCENE = `
#define EPS .02
#define FAR 700.
#define BOUNCES 3
const vec3 EYE=vec3(50,104,460);
const vec3 SUN=normalize(vec3(-.62,.70,.66)); const float SUNR=.16; const vec3 SUNC=vec3(1.5,1.42,1.28);
const vec3 C=vec3(50,152,0); // middle of the coin
#define CR 38.
vec3 env(vec3 d,int b){ float w=smoothstep(.12,.0,abs(d.x+.55)-.24)*smoothstep(.12,.0,abs(d.y-.45)-.3)*step(0.,d.z), v=smoothstep(.1,.0,abs(d.x-.62)-.1)*step(0.,d.z); float l=.62+.45*d.y-.30*d.x+.16*sin(d.x*6.+1.); return vec3(.95,.90,.84)*max(.10,l)+w*vec3(2.3,2.15,1.9)+v*vec3(.9,.8,.66); }
vec3 pick(out vec3 e){ e=vec3(0); return vec3(0,0,300); }
float relief(vec2 q){ vec2 u=q/CR*.5+.5; return textureLod(tx,u,0.).r; }
float map(vec3 p){
  float d=p.z; id=1; vec3 q=p-C; float r=length(q.xy);
  if(r<CR+3.){ float e=r-CR-.16*cos(atan(q.y,q.x)*150.); float h=3.1+(r<CR-.8?1.9*relief(q.xy):.9); vec2 w=vec2(e,p.z-h)+.35; float c=min(max(w.x,w.y),0.)+length(max(w,0.))-.35; U(d,c*.55,2); } else d=min(d,max(r-CR-1.,.3));
  vec3 b=p-vec3(50,64,1.6); if(abs(b.x)<5.){ float h=21.5*sqrt(max(0.,1.-0.)); float y=abs(b.y)-h; float e=box(b,vec3(2.3-.30*smoothstep(.3,.75,abs(sin(b.y*2.1))),h,2.6),.5); U(d,e*.8,3); }
  return d;
}
M mat(int i,vec3 p,inout vec3 n){
  float f=fbm(p*.5), g=fbm(p*.06);
  if(i==1){ n.xy+=.035*(vec2(n3(p*1.3),n3(p*1.3+5.))-.5); vec3 c=vec3(.83,.845,.785)*(.96+.05*g+.04*n3(vec3(p.x*6.,p.y*1.5,1.)));
    float ln=smoothstep(.10,.04,abs(mod(p.y-2.,7.2)-3.6)); c=mix(c,vec3(.52,.66,.62),ln*.34); float m=smoothstep(.11,.05,min(abs(p.x-7.),abs(p.x-7.9))); c=mix(c,vec3(.75,.30,.24),m*.55); return M(c,1.,0.,vec3(0)); }
  vec3 q=p-C; n.xy+=.022*(vec2(n3(p*3.),n3(p*3.+5.))-.5); float h=i==2?relief(q.xy):.6; vec3 c=mix(vec3(.86,.53,.13),vec3(1.,.76,.32),smoothstep(0.,.5,h)); float r=length(q.xy); float band=i==2?smoothstep(CR-12.6,CR-12.,r)*smoothstep(CR-2.6,CR-3.2,r):0.;
  return M(mix(c,vec3(1.,.77,.34),band),mix(.36+.1*f,.62,band),1.,vec3(0));
}`;
/** Relief of the coin: 0 = field, 1 = highest. A banyan with hanging roots over rising steps of coins, inside a ring of beads. */
function relief(g, K) {
  const S = g.canvas.width, PI = Math.PI; g.fillStyle = "#000"; g.fillRect(0, 0, S, S); g.translate(S / 2, S / 2); g.scale(S / 2 / 38, S / 2 / 38); const { rr } = K;
  const v = (x) => `rgb(${x},${x},${x})`;
  g.fillStyle = v(120); g.beginPath(); g.arc(0, 0, 37.4, 0, 7); g.fill(); g.fillStyle = "#000"; g.beginPath(); g.arc(0, 0, 36, 0, 7); g.fill();
  g.fillStyle = v(56); g.beginPath(); g.arc(0, 0, 35.3, 0, 7); g.fill(); g.fillStyle = "#000"; g.beginPath(); g.arc(0, 0, 25.9, 0, 7); g.fill(); // smooth band for the lettering
  for (const r of [25.3]) { g.strokeStyle = v(150); g.lineWidth = 0.45; g.beginPath(); g.arc(0, 0, r, 0, 7); g.stroke(); }
  for (let i = 0; i < 88; i++) { const a = (i / 88) * 2 * PI; g.fillStyle = v(165); g.beginPath(); g.arc(Math.cos(a) * 23.9, Math.sin(a) * 23.9, 0.56, 0, 7); g.fill(); }
  // canopy: many leaf clusters, high in the middle of each
  K.seed(12); for (const [x, y, r] of [[0, -9, 9.5], [-9, -6, 7.5], [9, -6, 7.5], [-4.5, -12, 7], [5, -12, 7], [-14, -2.6, 4.6], [14, -2.6, 4.6]]) { const q = g.createRadialGradient(x - r * 0.2, y - r * 0.25, 0, x, y, r); q.addColorStop(0, v(150)); q.addColorStop(0.75, v(92)); q.addColorStop(1, "rgba(60,60,60,0)"); g.globalCompositeOperation = "lighten"; g.fillStyle = q; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
  for (let i = 0; i < 620; i++) { const a = rr(0, 2 * PI), q = Math.sqrt(rr(0, 1)), x = Math.cos(a) * q * 17.6, y = -7.4 + Math.sin(a) * q * 10.6; if (y > -0.6 + 1.6 * Math.cos(x * 0.5)) continue; g.save(); g.translate(x, y); g.rotate(Math.atan2(y + 2, x) + rr(-0.7, 0.7)); g.fillStyle = v(Math.round(rr(120, 235))); g.beginPath(); g.ellipse(0, 0, 1.15, 0.5, 0, 0, 7); g.fill(); g.restore(); }
  g.globalCompositeOperation = "source-over";
  const limb = (p, w0, w1, c) => { for (let i = 0; i < 40; i++) { const t = i / 39, u = 1 - t, x = u * u * p[0] + 2 * u * t * p[2] + t * t * p[4], y = u * u * p[1] + 2 * u * t * p[3] + t * t * p[5]; g.fillStyle = v(c); g.beginPath(); g.arc(x, y, (w0 + (w1 - w0) * t) / 2, 0, 7); g.fill(); } };
  limb([0, 10, -0.6, 4, -1, -3], 4.6, 2.6, 190); limb([-1.3, 10, -2, 5, -7, -2], 2, 0.9, 200); limb([1.4, 10, 2, 5, 7.5, -2], 2, 0.9, 200); limb([0, 3, 2, 0, 3, -6], 1.8, 0.7, 210); limb([-1.8, 9.4, -4, 11, -6.4, 11], 1.5, 0.4, 180); limb([1.8, 9.4, 4, 11, 6.4, 11], 1.5, 0.4, 180);
  for (const [x, y] of [[-11, 0.4], [-8.6, 1], [-5.8, 1.6], [5.8, 1.6], [8.8, 1], [11.2, 0.4]]) limb([x, y, x + 0.25, 6, x, 10.6], 0.62, 0.4, 170);
  // steps of small coins under it, growing to the right
  for (let i = 0; i < 7; i++) for (let j = 0; j <= i; j++) { const x = -11.4 + i * 3.8, y = 20.2 - j * 1.02 + Math.abs(i - 3) * -0.34; if (y < 12.2) continue; g.fillStyle = v(70); g.beginPath(); g.roundRect(x - 1.72, y - 0.5, 3.44, 1, 0.3); g.fill(); g.fillStyle = v(200); g.beginPath(); g.roundRect(x - 1.6, y - 0.42, 3.2, 0.74, 0.25); g.fill(); }
  g.fillStyle = v(170); g.fillRect(-14.6, 11.2, 29.2, 0.5);
  g.setTransform(1, 0, 0, 1, 0, 0); g.filter = `blur(${S / 420}px)`; g.drawImage(g.canvas, 0, 0); g.filter = "none"; // rounded like struck metal
}
await trace("go-sikko", SCENE, { ...argv(900, 80), exposure: 0.72, clamp: 3, tex: [relief, 1536, 1536] });
