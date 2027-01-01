// Art of the grand opening card "Jhalar": a market lane at dusk, strings of bulbs run to a glowing showroom, wet paving doubles the light.
//   node scripts/render/bizcard/go-jhalar.mjs [width=860] [samples=90] [out]
import { argv, trace } from "./go-shutter.kit.mjs";

const SCENE = `
#define EPS .03
#define FAR 1200.
#define BOUNCES 3
const vec3 EYE=vec3(50,102,260);
const vec3 SUN=normalize(vec3(.3,.8,.5)); const float SUNR=.6; const vec3 SUNC=vec3(.018,.026,.060);
#define GY 8.
#define ZE -230.
vec3 env(vec3 d,int b){ float y=d.y+.02; vec3 c=mix(vec3(.075,.060,.150),vec3(.012,.020,.070),smoothstep(-.02,.26,y)); return mix(c,vec3(.006,.010,.036),smoothstep(.2,.55,y))*(b>0?.8:1.); }
vec3 bulb(float i){ // the same strings as in lights() below
  float k=floor(rnd()*5.), t=rnd(); return vec3(5.+90.*t,GY+128.-k*2.-12.*4.*t*(1.-t),-10.-k*48.); }
vec3 pick(out vec3 e){ float r=rnd(); if(r<.55){ e=vec3(900,440,150)/.55; return bulb(rnd())+rs(); } if(r<.85){ e=vec3(1500,800,310)/.3; return vec3(mix(12.,88.,rnd()),mix(GY+6.,GY+84.,rnd()),ZE+5.); } e=vec3(330,165,58)/.15; float s=rnd()<.5?-1.:1.; return vec3(50.+s*38.,GY+32.,-20.-floor(rnd()*4.)*54.)+2.*rs(); }
float hs(float c,float s){ return h1(c*3.7+s*9.1); }
float map(vec3 p){
  float d=p.y-GY; id=1;
  float s=p.x>50.?1.:-1.; vec3 q=p; q.x=abs(p.x-50.); // q.x: distance from the middle of the lane
  float c=clamp(floor((40.-p.z)/54.),-1.,4.), z=40.-p.z-54.*c-27.; float h=104.+34.*hs(c,s), dx=3.*hs(c+5.,s);
  float w=45.+dx; float H=max(max(w-q.x,abs(z)-26.4),p.y-GY-h)*.75;
  // windows, shutters and ground-floor shops cut in
  float wy=p.y-GY-50., fl=clamp(floor(wy/28.),0.,2.); vec3 a=vec3(q.x-w,wy-28.*fl-13.,abs(z)-12.); H=max(H,-box(a,vec3(3.,8.5,5.2),.3)); H=max(H,-box(vec3(q.x-w,p.y-GY-18.,z),vec3(7.,16.,20.),.3)); U(d,H,2);
  U(d,box(a-vec3(0,-9.4,0),vec3(1.8,.7,6.6),.2),4); U(d,box(vec3(q.x-w,p.y-GY-44.5,z),vec3(2.4,1.,26.6),.2),4); U(d,box(vec3(q.x-w,p.y-GY-h,z),vec3(3.,1.5,26.6),.3),4);
  // balconies
  if(hs(c+2.,s)>.45){ vec3 b=vec3(q.x-w+5.,p.y-GY-50.,z); U(d,box(b,vec3(5.5,.8,19.),.2),4); float r=max(abs(b.x+4.8)-.25,abs(b.z)-19.); float bars=max(max(abs(mod(b.z,2.6)-1.3)-.28,r),abs(b.y-4.5)-4.5)*.8; U(d,min(bars,max(r,abs(b.y-9.)-.45)),5); }
  // striped awnings
  vec3 v=vec3(q.x-w+6.,p.y-GY-37.,z); v.xy*=rot(-.42); U(d,box(v,vec3(8.,.35,21.),.1)*.9,6);
  // the showroom at the end of the lane
  vec3 f=p-vec3(50,GY,ZE); float F=max(max(abs(f.x)-62.,f.z),f.y-126.); F=max(F,-box(f-vec3(0,42,0),vec3(39,41.5,9.),.5)); U(d,F,7); U(d,box(f-vec3(0,42,-9),vec3(40,42,.5),.1),8);
  float m=max(max(abs(abs(f.x)-20.)-.7,abs(f.y-75.)-9.),abs(f.z)-1.5); m=min(m,max(max(abs(f.x)-40.,abs(f.y-66.)-.7),abs(f.z)-1.5)); m=min(m,max(abs(max(abs(f.x)-40.,abs(f.y-42.)-42.))-1.2,abs(f.z)-3.)); U(d,m,9);
  U(d,box(f-vec3(0,94,2),vec3(46,2.,5),.6),9); U(d,box(f-vec3(0,1.3,8),vec3(48,1.3,10),.3),4);
  return d;
}
M mat(int i,vec3 p,inout vec3 n){
  float g=fbm(p*.09), f=fbm(p*.5); float s=p.x>50.?1.:-1., c=clamp(floor((40.-p.z)/54.),-1.,4.), k=hs(c+1.,s);
  if(i==1){ vec2 q=p.xz/vec2(13.,9.); q.x+=.5*floor(q.y); vec2 a=abs(fract(q)-.5); float j=smoothstep(.455,.49,max(a.x,a.y)); float wet=smoothstep(.36,.56,fbm(vec3(p.xz*.030,2.))); n.xz+=(.05*(1.-wet)+.014)*(vec2(n3(p*.8),n3(p*.8+5.))-.5); n.z+=.012*sin(p.z*1.4+2.*n3(p*.2));
    return M(vec3(.022,.022,.036)*(.6+.7*h2(floor(q)+3.))*(1.-.5*j),mix(.42,.15,wet),mix(.05,.11,wet),vec3(0)); }
  if(i==2){ float w=45.+3.*hs(c+5.,s), x=abs(p.x-50.); if(x>w+.5){ float y=p.y-GY; if(y<36.){ float t=hs(c+7.,s); return M(vec3(.3),1.,0.,(t<.3?vec3(1.,.44,.15):t<.65?vec3(1.,.60,.26):vec3(.95,.70,.42))*(.55+.5*n3(vec3(p.z*.5,y*.35,c)))*.5); } float u=h1(floor((y-50.)/28.)*3.+step(0.,40.-p.z-54.*c-27.)*5.+c*11.+s); return M(vec3(.05,.07,.12),.1,.06,u>.42?vec3(1.,.58,.24)*(.12+.36*u):vec3(.008,.014,.035)); }
    vec3 a=k<.25?vec3(.30,.34,.50):k<.5?vec3(.50,.34,.30):k<.75?vec3(.40,.40,.44):vec3(.27,.38,.42); return M(a*(.55+.7*g),1.,0.,vec3(0)); }
  if(i==4) return M(vec3(.30,.27,.30)*(.7+.5*f),.9,0.,vec3(0));
  if(i==5) return M(vec3(.03,.035,.05),.4,.06,vec3(0));
  if(i==6){ float r=step(.5,fract(p.z/7.)); vec3 a=k<.5?vec3(.56,.07,.06):vec3(.05,.22,.30); return M(mix(vec3(.66,.58,.46),a,r),1.,0.,vec3(0)); }
  if(i==7) return M(vec3(.36,.28,.30)*(.8+.3*g),.7,.03,vec3(0));
  if(i==8){ float y=(p.y-GY)/84., x=(p.x-50.)/39.; return M(vec3(.3),1.,0.,vec3(1.,.74,.44)*(.62-.08*y-.14*x*x)); }
  return M(vec3(.55,.36,.14),.28,.95,vec3(0));
}`;
/** Bulbs and wires, placed with the same camera; each bulb also lies in the wet paving. */
function lights(g, K) {
  const E = [50, 102, 260], GY = 8, pr = (x, y, z) => { const t = E[2] / (E[2] - z); return [E[0] + (x - E[0]) * t, 200 - (E[1] + (y - E[1]) * t), t]; };
  K.seed(77); K.bloom(g, 30, 0.3, 0.7); const S = [];
  for (let k = 4; k >= 0; k--) { const n = 23; S.push([...Array(n + 1)].map((_, i) => { const t = i / n; return [5 + 90 * t, GY + 128 - k * 2 - 12 * 4 * t * (1 - t), -10 - k * 48]; })); }
  for (const s of [-1, 1]) for (const [x0, y0, x1, y1] of [[74, 196, 43, 128], [60, 226, 30, 129]]) { const n = 34; S.push([...Array(n + 1)].map((_, i) => { const t = i / n, sag = 9 * Math.sin(((t * 3) % 1) * Math.PI); return [50 + s * (x0 + (x1 - x0) * t), y0 + (y1 - y0) * t - sag, 60 - 290 * t]; })); }
  for (const L of S) { g.strokeStyle = "rgba(6,8,22,.85)"; for (let i = 1; i < L.length; i++) { const a = pr(...L[i - 1]), b = pr(...L[i]); g.lineWidth = 0.28 * a[2]; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); } }
  g.globalCompositeOperation = "lighter";
  for (const L of S) for (const [x, y, z] of L) { const [u, v, t] = pr(x, y - 1.6, z), [a, b] = pr(x, 2 * GY - y, z), q = K.rr(0.8, 1.1);
    if (b < 206) { const f = g.createLinearGradient(0, b - 9 * t, 0, b + 9 * t); f.addColorStop(0, "rgba(255,170,80,0)"); f.addColorStop(0.5, `rgba(255,186,104,${0.13 * q})`); f.addColorStop(1, "rgba(255,170,80,0)"); g.fillStyle = f; g.fillRect(a - 0.5 * t, b - 9 * t, t, 18 * t); }
    K.glow(g, u, v, 7.2 * t, "255,150,60", 0.34 * q); K.glow(g, u, v, 2.3 * t, "255,205,125", 0.8); g.fillStyle = "#fff3d2"; g.beginPath(); g.ellipse(u, v, 0.62 * t, 0.8 * t, 0, 0, 7); g.fill(); }
  for (let i = 0; i < 60; i++) { g.fillStyle = `rgba(210,222,255,${K.rr(0.1, 0.5)})`; g.beginPath(); g.arc(K.rr(0, 100), K.rr(0, 66), K.rr(0.07, 0.17), 0, 7); g.fill(); }
  g.globalCompositeOperation = "source-over";
}
await trace("go-jhalar", SCENE, { ...argv(860, 90), exposure: 1.15, clamp: 2, post: lights });
