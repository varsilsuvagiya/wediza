// Art of the birth card "Jhumar": a brass cradle mobile, every piece cut out on its own so that an empty fact takes its piece away.
//   node scripts/render/birthcard/bb-jhumar.mjs [all|moon|star|sun|flower|drop|ring|wall] [width] [samples] [out]
import { paint, trace } from "./bb-jhumar.kit.mjs";
const [which = "all", w, n, out] = process.argv.slice(2), want = (k) => which === "all" || which === k;

const LIGHT = `
#define EPS .012
#define FAR 700.
#define BOUNCES 5
#define STEPS 130
const vec3 SUN=normalize(vec3(-.5,.62,.62)); const float SUNR=.12; const vec3 SUNC=vec3(1.75,1.62,1.42);
float gobo(vec3 p,vec3 l){ return 1.; }
vec3 sky(vec3 d,int b){ float w=smoothstep(.12,.0,max(abs(d.x+.45)-.24,abs(d.y-.42)-.3))*step(0.,d.z); float v=smoothstep(.1,.0,abs(d.x-.66)-.1)*smoothstep(-.2,.3,d.z); float lo=smoothstep(.0,-.8,d.y); return mix(vec3(.56,.60,.60),vec3(.20,.17,.13),lo)*(.55+.45*d.z)+w*vec3(3.,2.8,2.5)+v*vec3(1.2,1.1,.95); }
M brass(vec3 p,inout vec3 n){ n+=.045*(vec3(n3(p*1.7),n3(p*1.7+5.),n3(p*1.7+9.))-.5)+.03*(n2(vec2(p.y*26.,p.x*1.4))-.5); float t=fbm(p*.5); return M(mix(vec3(.86,.60,.27),vec3(.70,.46,.19),smoothstep(.35,.62,t)),.20,1.,vec3(0)); }
M enamel(vec3 p,inout vec3 n){ n.xy+=.02*(vec2(n2(p.xy*.35),n2(p.xy*.35+4.))-.5); return M(vec3(.72,.68,.585)*(.97+.05*n2(p.xy*5.)),.22,.035,vec3(0)); }
// a small ghungroo on a ring, hanging from a
float bell(vec3 p,vec3 a){ vec3 q=p-a; float d=(length(vec2(length(q.xy-vec2(0,-.55))-.5,q.z))-.16)*.9; vec3 c=q-vec3(0,-2.55,0); float s=length(c)-1.5; s=max(s,-(max(abs(c.x)-.13,c.y+.35))); s=max(s,-(length(c-vec3(0,-.35,1.4))-.3)); s=min(s,length(vec2(length(c.xz)-1.5,c.y))-.14); return min(d,s*.8); }
float eye(vec3 p,vec3 a){ vec3 q=p-a; return (length(vec2(length(q.xy)-.95,q.z))-.27)*.9; }
`;
// A plate: outline o(q) (negative inside), ivory enamel of radius RE in the middle, bell below, ring above. Centre (15, 17).
const plate = (outline, RE, top, low) => `${LIGHT}
void cam(vec2 p,out vec3 o,out vec3 d){ o=vec3(15,17,260); d=normalize(vec3(p,0)-o); }
float outl(vec2 q){ ${outline} }
float map(vec3 p){ vec2 q=p.xy-vec2(15,17); float o=outl(q), r=length(q); id=1;
  float h=1.0+1.0*(1.-exp(min(o,0.)*.55)); float d=max(o+.25,abs(p.z)-h+.25); d=length(max(vec2(o+.3,abs(p.z)-h+.3),0.))+min(max(o+.3,abs(p.z)-h+.3),0.)-.3; d*=.72;
  d=max(d,-(max(r-RE,1.15-p.z))*.9); float e=max(r-RE+.02,abs(p.z)-1.25-.35*(1.-r*r/(RE*RE))); U(d,e*.8,2); id=d==e*.8?2:id;
  U(d,(length(vec2(r-RE-.1,p.z-1.9))-.26)*.9,1);
  float a=atan(q.y,q.x), N=40., k=(fract(a/6.2832*N)-.5)*6.2832/N*(RE+.95); U(d,(length(vec3(k,r-RE-.95,p.z-1.75))-.27)*.8,1);
  U(d,eye(p,vec3(15,17.+${top},0)),1); U(d,bell(p,vec3(15,17.-${low},0)),1); return d; }
M mat(int i,vec3 p,inout vec3 n){ if(i==2) return enamel(p,n); return brass(p,n); }`;
const star = (n, R, r, round) => `float an=3.14159/${n}., a=mod(atan(q.x,q.y)+an,2.*an)-an; vec2 s=length(q)*vec2(sin(abs(a)),cos(a)); vec2 A=vec2(0.,${R}), B=${r}*vec2(sin(an),cos(an)); vec2 e=B-A, w=s-A; float t=clamp(dot(w,e)/dot(e,e),0.,1.); float d=length(w-e*t); return -d*sign(w.x*e.y-w.y*e.x)-${round};`;
const shapes = {
  star: [star(5, "13.2", "9.5", "1.3"), 9.0, "14.6", "9.8"],
  sun: [star(10, "12.9", "10.5", "0.5"), 9.1, "13.2", "12.0"],
  flower: [`float an=3.14159/8., a=mod(atan(q.x,q.y)+an,2.*an)-an; vec2 s=length(q)*vec2(sin(a),cos(a)); return min(length(s-vec2(0,10.2))-2.9,length(q)-10.6);`, 9.1, "13.6", "12.4"],
  drop: [`float r=length(q)-11.; vec2 s=vec2(abs(q.x),q.y); vec2 a=vec2(8.6,5.5),b=vec2(0.,13.6); vec2 e=b-a,w=s-a; float l=(w.x*e.y-w.y*e.x)/length(e); float tri=max(l,-(q.y-2.)); return -log(exp(-r*1.6)+exp(-tri*1.6))/1.6;`, 9.1, "14.6", "11.3"],
};
for (const [k, [o, re, t, l]] of Object.entries(shapes)) if (want(k)) await trace("bb-jhumar", plate(o, `${re.toFixed(1)}`, t, l).replaceAll("RE", re.toFixed(1)), { name: k, size: [30, 34], cut: true, px: 360, w: 540, n: 60, exposure: 0.95, quality: 84, argv: [w, n, out] });

if (want("moon")) await trace("bb-jhumar", `${LIGHT}
void cam(vec2 p,out vec3 o,out vec3 d){ o=vec3(36,38,420); d=normalize(vec3(p,0)-o); }
const vec2 C=vec2(36,37); const vec2 C2=vec2(40.2,40.0);
float map(vec3 p){ vec2 q=p.xy-C; float r=length(q), r2=length(p.xy-C2); id=2;
  float d=max(r-32.,abs(p.z)-1.1-.5*(1.-r2*r2/900.)); d*=.9;
  // the crescent: what the smaller circle leaves of the large one, rounded like a beaten bowl
  float in2=27.6-r2, o=smax(r-33.,in2,.6); float wd=max(-o,0.); float h=1.5+3.6*(1.-exp(-wd*.36)); float c=length(max(vec2(o+.35,abs(p.z)-h+.35),0.))+min(max(o+.35,abs(p.z)-h+.35),0.)-.35;
  vec2 g=vec2(atan(q.y,q.x)*33.,r)*.42; vec2 ci=floor(g), f=fract(g)-.5-.35*(vec2(h2(ci),h2(ci+9.))-.5); if(wd>.8) c+=.14*smoothstep(.42,.1,length(f)); U(d,c*.66,1);
  U(d,(length(vec2(r-32.6,p.z-1.5))-.42)*.9,1); // thin rim all round
  float a=atan(p.y-C2.y,p.x-C2.x), N=120., k=(fract(a/6.2832*N)-.5)*6.2832/N*26.9; if(r<31.) U(d,(length(vec3(k,r2-26.9,p.z-1.55))-.30)*.8,1);
  U(d,eye(p,vec3(36,71.1,0)),1);
  for(int i=-2;i<=2;i++){ float t=-1.5708+float(i)*.27; vec2 e=C+33.1*vec2(cos(t),sin(t)); U(d,bell(p,vec3(e,0)),1); } return d; }
M mat(int i,vec3 p,inout vec3 n){ if(i==2) return enamel(p,n); return brass(p,n); }`, { name: "moon", size: [72, 76], cut: true, px: 800, w: 900, n: 44, exposure: 0.95, quality: 84, argv: [w, n, out] });

if (want("ring")) await trace("bb-jhumar", `${LIGHT}
void cam(vec2 p,out vec3 o,out vec3 d){ o=vec3(42,-40,300); d=normalize(vec3(p,0)-o); }
float map(vec3 p){ vec3 q=p-vec3(42,8,0); float r=length(q.xz); id=1; float d=(length(vec2((r-36.)*.72,q.y))-1.45)*.9;
  float a=atan(q.z,q.x); U(d,(length(vec2(r-36.,q.y))-1.72)*.8+max(0.,abs(sin(a*2.5+.0))-.06)*3.,2);
  for(int i=0;i<4;i++){ float t=.785+float(i)*1.5708; U(d,cap(q,vec3(36.*cos(t),1.,36.*sin(t)),vec3(0,20,0),.22)*.9,3); } return d; }
M mat(int i,vec3 p,inout vec3 n){ vec3 q=p-vec3(42,8,0); if(i==2) return brass(p,n); if(i==3) return M(vec3(.80,.74,.62),.9,0.,vec3(0)); float a=atan(q.z,q.x)*36.; float g=fb2(vec2(a*.12,(q.y+length(q.xz))*2.6)); float f=n2(vec2(a*.5,(q.y+length(q.xz)*.7)*14.)); return M(mix(vec3(.50,.31,.16),vec3(.68,.46,.27),smoothstep(.3,.65,g))*(.86+.2*f),.42,.04,vec3(0)); }`, { name: "ring", size: [84, 22], cut: true, px: 900, w: 1100, n: 50, exposure: 0.95, quality: 82, argv: [w, n, out] });

if (want("wall")) await paint("bb-jhumar", (g, K) => { // limewashed nursery wall, window light from the left
  const W = 100 * K, H = 200 * K, im = g.createImageData(W, H), d = im.data; let s = 7; const R = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const grid = (n, m) => { const a = Array.from({ length: (n + 2) * (m + 2) }, R); return (u, v) => { const x = u * n, y = v * m, i = x | 0, j = y | 0, f = x - i, e = y - j, a1 = f * f * (3 - 2 * f), b1 = e * e * (3 - 2 * e), q = (p, r) => a[r * (n + 2) + p]; return (q(i, j) * (1 - a1) + q(i + 1, j) * a1) * (1 - b1) + (q(i, j + 1) * (1 - a1) + q(i + 1, j + 1) * a1) * b1; }; };
  const A = grid(4, 9), B = grid(16, 22), C = grid(60, 50), D = grid(190, 300);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const u = x / W, v = y / H, i = (y * W + x) * 4; const sm = (a, b, t) => { t = Math.min(1, Math.max(0, (t - a) / (b - a))); return t * t * (3 - 2 * t); };
    const lit = sm(1.25, 0.1, u * 0.9 + v * 0.55), p = (A(u, v) - 0.5) * 0.05 + (B(u, v) - 0.5) * 0.035 + (C(u, v) - 0.5) * 0.022 + (D(u, v) - 0.5) * 0.02, k = 0.93 + lit * 0.085 + p, t = (A(v * 0.9, u) - 0.5) * 6;
    d[i] = 220 * k + t; d[i + 1] = 230 * k; d[i + 2] = 228 * k - t; d[i + 3] = 255; }
  g.putImageData(im, 0, 0);
}, { name: "wall", k: 10.8, quality: 80, argv: [undefined, out] });
