// Art of the baby shower card "Angithi": an iron coal stove with two corn cobs at night; its sparks rise and become stars.
//   node scripts/render/babycard/bs-angithi.mjs [width=860] [samples=44] [out=public/templates/babycard/bs-angithi/scene.webp]
// Path-traced with the kit in bs-achaar.mjs; the sparks and stars are drawn on top in 2D. Units: cqw, y goes up.
import { args, render } from "./bs-achaar.mjs";

const SCENE = `
#define EPS .03
#define FAR 900.
#define BOUNCES 3
#define LPOS vec3(62,86,0)
#define LR 9.
const vec3 LCOL=vec3(4300,1700,500);
const vec3 SUN=normalize(vec3(-.55,.5,.75)); const float SUNR=.15; const vec3 SUNC=vec3(.30,.28,.29);
const vec3 C=vec3(62,0,0);
void cam(vec2 p,out vec3 ro,out vec3 rd){ ro=vec3(50,150,300); rd=normalize(vec3(p,0)-ro); }
float gobo(vec3 p,vec3 l){ return 1.; }
vec3 sky(vec3 d,int b){ if(b>0) return vec3(.030,.034,.048)*(1.+d.y); float y=150.+300.*d.y/-d.z; float u=(50.+300.*d.x/-d.z-62.)/60.; return mix(vec3(.040,.026,.026),vec3(.0105,.0105,.0155),smoothstep(55.,150.,y))+vec3(.05,.018,.004)*exp(-u*u)*smoothstep(120.,58.,y); }
vec3 K(int i){ float f=float(i); if(i<9){ float a=f*.698+.3; return vec3(cos(a)*15.5,57.+1.2*h1(f),sin(a)*15.5); } if(i<15){ float a=f*1.047+.7; return vec3(cos(a)*8.,60.5+1.5*h1(f),sin(a)*8.); } return vec3(1,62.5,0); }
vec3 kA(vec3 p){ p-=C+vec3(-1,68.3,13); p.xy*=rot(-.13); p.xz*=rot(-.12); return p; }
vec3 kB(vec3 p){ p-=C+vec3(3,70,-4); p.x=-p.x; p.xy*=rot(-.2); p.xz*=rot(.42); return p; }
float cob(vec3 p){ float t=clamp(p.x/36.+.5,0.,1.), r=4.5*sqrt(max(0.,1.-pow(t,7.)))*mix(1.,.86,t)+.01; float a=atan(p.y,p.z); float k=pow(abs(sin(a*6.)),.5)*pow(abs(sin(p.x*1.55+step(0.,sin(a*6.))*1.57)),.5); float d=max(length(p.yz)-r-.42*k,abs(p.x)-18.); return d*.6; }
float husk(vec3 p){ float d=1e3; p.x+=17.; d=cap(p,vec3(-1,0,0),vec3(-8,-.6,0),1.3); float l=length(p); if(l<22.){ for(int i=0;i<5;i++){ float a=float(i)*1.2566+.4; vec3 q=p; q.yz*=rot(a); q.x+=1.; float o=q.x; q.y-=4.6+.05*o*o*(o<0.?1.:.15)-1.; q.y+=.16*q.z*q.z; float w=3.4*sqrt(clamp((o+11.)/6.,0.,1.)*clamp((6.-o)/9.,0.,1.)); d=min(d,max(max(abs(q.y)-.22,abs(q.z)-w),abs(o+1.)-7.)*.55); } } else d=min(d,l-20.); return d; }
float map(vec3 p){
  float d=max(p.y-14.,-80.-p.z); id=1;
  U(d,box(p-vec3(50,28,-72),vec3(300,15.2,7),1.),2);
  vec3 q=p-C; float r=length(q.xz);
  if(r<40.&&p.y<92.){
    float a=atan(q.x,q.z), t=clamp((p.y-24.)/33.,0.,1.), R=mix(18.,24.,t);
    float w=max(abs(r-R)-.8,abs(p.y-40.5)-17.)*.93; w=min(w,max(r-R,abs(p.y-28.)-.8));
    float ar=p.y<38.?abs(q.x)-7.5:length(vec2(q.x,p.y-38.))-7.5; if(q.z>0.) w=max(w,-max(ar,30.5-p.y)); // arched mouth
    if(q.z>0.) w=min(w,max(max(abs(ar-.6)-.75,abs(r-R-.5)-.9),29.5-p.y)*.9);
    w=min(w,length(vec2(r-24.8,p.y-58.))-1.35); w=min(w,length(vec2(r-18.6,p.y-25.))-1.05); w=min(w,length(vec2(r-22.3,p.y-47.))-.6);
    float a8=mod(a+.19635,.3927)-.19635; w=min(w,length(vec3(a8*r,p.y-52.5,r-R-.8))-.8);
    vec3 l=q; float la=mod(a+1.0472+3.1416,2.0944)-1.0472; l=vec3(sin(la)*r,p.y,cos(la)*r); w=min(w,cap(l,vec3(0,27,17),vec3(0,14.8,22.5),1.5)); w=min(w,ell(l-vec3(0,14.8,23),vec3(2.4,1.2,3.)));
    vec3 h=q; h.x=abs(h.x); w=min(w,length(vec2(length(h.xy-vec2(26.5,49))-4.6,h.z))-.75); U(d,w*.9,3);
    if(r<23.5&&p.y>30.){ float g=max(r-R+.5,abs(p.y-52.)-2.5); U(d,g,4);
      float e=length(q-vec3(0,58,0))-20.; if(p.y>50.){ float ns=1.5*n3(p*.42)+.5*n3(p*1.3); for(int i=0;i<16;i++){ vec3 k=q-K(i); k.xy*=rot(float(i)*1.3); k.xz*=rot(float(i)*2.1); e=i==0?1e3:e; e=min(e,box(k,vec3(3.9,2.9,3.3),1.7)+ns-1.3); } U(d,e*.7,5); } }
    if(p.y>56.){ U(d,cob(kA(p)),6); U(d,husk(kA(p)),8); U(d,cob(kB(p)),7); U(d,husk(kB(p)),8); }
  } else d=min(d,max(max(r-38.,p.y-90.),.6));
  return d;
}
M corn(vec3 p){ float a=atan(p.y,p.z); float ch=smoothstep(.50,.66,n3(vec3(p.x*.22,a*1.3,3.))*.7+.3*n3(p*1.1)); float s=sin(a*6.),ro=step(0.,s); float cell=h2(vec2(floor(p.x*1.55/3.1416+ro*.5),floor(a*6./3.1416))); vec3 c=mix(vec3(.80,.42,.055),vec3(.86,.58,.14),cell); c=mix(c,vec3(.045,.022,.012),ch*(.45+.5*cell)); return M(c,.3,.045,c*.07); }
M mat(int i,vec3 p,inout vec3 n){
  vec3 q=p-C; float r=length(q.xz);
  if(i==1){ vec2 g=p.xz/vec2(34.,26.); g.x+=.5*floor(g.y); vec2 f=abs(fract(g)-.5); float j=smoothstep(.484,.494,max(f.x,f.y)); n.xz+=.07*(vec2(n3(p*.7),n3(p*.7+5.))-.5); float t=h2(floor(g)+3.); return M(vec3(.15,.13,.115)*(.75+.4*t)*(.7+.6*fbm(p*.16))*(1.-.7*j),.55,.04,vec3(0)); }
  if(i==2){ n.xy+=.14*(vec2(n3(p*.5),n3(p*.5+5.))-.5); return M(vec3(.14,.11,.095)*(.7+.6*fbm(p*.1)),1.,0.,vec3(0)); }
  if(i==3){ float u=smoothstep(.45,.75,fbm(p*.22)+.1*n3(p*2.)); n+=.10*(vec3(n3(p*1.1),n3(p*1.1+5.),n3(p*1.1+9.))-.5); vec3 in_=r<23.&&p.y>26.&&dot(n.xz,q.xz)<0.?vec3(1.5,.34,.03)*smoothstep(62.,30.,p.y):vec3(0); return M(mix(vec3(.060,.056,.056),vec3(.17,.068,.032),u),.42,.11,in_); }
  if(i==4) return M(vec3(.1),1.,0.,vec3(1.9,.48,.05)*(.5+.9*n3(p*.5)));
  if(i==5){ float g=fbm(p*.34+2.)+.16*n3(p*1.6)-.018*(p.y-58.)-.10*n.y; float h=smoothstep(.43,.66,g); float ash=smoothstep(.35,.75,n.y)*smoothstep(.4,.65,n3(p*.9)); return M(mix(vec3(.02),vec3(.30,.27,.25),ash*.8),1.,0.,(1.-.6*ash)*(vec3(2.6,.42,.03)*h+vec3(1.9,1.1,.25)*h*h*h)+vec3(.10,.012,0)); }
  if(i==6) return corn(kA(p));
  if(i==7) return corn(kB(p));
  float s=n3(p*vec3(.3,1.8,1.8)); return M(mix(vec3(.28,.30,.10),vec3(.50,.47,.22),s),.8,.02,vec3(0));
}`;

/** Sparks climb from the coals, drift to the right edge and settle over the names as stars. */
function sparks(g) {
  let s = 11; const R = () => (s = (s * 16807) % 2147483647) / 2147483647, N = () => (R() + R() + R() - 1.5) / 1.5;
  g.globalCompositeOperation = "lighter";
  const glow = (x, y, r, c, a) => { const f = g.createRadialGradient(x, y, 0, x, y, r); f.addColorStop(0, `rgba(${c},${a})`); f.addColorStop(0.3, `rgba(${c},${a * 0.28})`); f.addColorStop(1, `rgba(${c},0)`); g.fillStyle = f; g.fillRect(x - r, y - r, 2 * r, 2 * r); };
  const B = [[62, 132], [55, 117], [66, 104], [88, 92], [95, 62], [89, 26], [66, 7], [14, 7]];
  const at = (t) => { const u = t * (B.length - 1), i = Math.min(B.length - 2, u | 0), f = u - i, p = (k) => B[Math.max(0, Math.min(B.length - 1, k))], [a, b, c, d] = [p(i - 1), p(i), p(i + 1), p(i + 2)]; return [0, 1].map((k) => 0.5 * (2 * b[k] + (c[k] - a[k]) * f + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * f * f + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * f ** 3)); };
  for (let i = 0; i < 260; i++) {
    const t = R() ** 1.25, [x0, y0] = at(t), [x1, y1] = at(Math.min(1, t + 0.012)), w = 2 + 8 * Math.sin(Math.min(1, t * 1.9) * 1.57), x = x0 + N() * w, y = y0 + N() * w * 0.8;
    if (y < 3 || x > 98) continue;
    const c = t < 0.35 ? "255,140,40" : t < 0.6 ? "255,190,95" : "255,232,190", a = 0.5 + 0.5 * R(), l = Math.hypot(x1 - x0, y1 - y0) || 1, k = (1 - t) ** 2 * 3.2 * R();
    g.strokeStyle = `rgba(${c},${a})`; g.lineWidth = 0.14 + 0.24 * R(); g.lineCap = "round"; g.beginPath(); g.moveTo(x, y); g.lineTo(x + ((x1 - x0) / l) * k, y + ((y1 - y0) / l) * k); g.stroke();
    glow(x, y, 0.9 + 1.5 * R(), c, a * 0.55);
  }
  for (let i = 0; i < 150; i++) { const x = R() * 100, y = R() * 125, a = (0.12 + 0.3 * R() ** 3) * (1 - y / 150); g.fillStyle = `rgba(226,228,255,${a})`; g.beginPath(); g.arc(x, y, 0.1 + 0.13 * R(), 0, 7); g.fill(); }
  for (const [x, y, r] of [[90, 30, 3], [83.5, 11, 2.2], [94, 58, 2], [70, 6, 1.6], [36, 5.5, 1.9], [91, 84, 1.5], [95, 17, 1.3], [13, 9.5, 1.4]]) {
    glow(x, y, r * 1.5, "255,214,150", 0.8); g.fillStyle = "rgba(255,246,225,.95)"; g.beginPath(); for (let k = 0; k < 8; k++) { const q = k * 0.7854, d = k % 2 ? r * 0.13 : r; g.lineTo(x + Math.sin(q) * d * 0.75, y - Math.cos(q) * d); } g.fill();
  }
}
await render("bs-angithi", SCENE, { ...args(process.argv.slice(2)), exposure: 1.15, post: sparks });
