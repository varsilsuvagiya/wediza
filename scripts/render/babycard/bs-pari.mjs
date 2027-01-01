// Draws the art of the baby card "Pari": a tiny lit door in the root of an old tree, dandelion seeds drifting up into the mist.
//   node scripts/render/babycard/bs-pari.mjs [width=1080] [aa=2] [out=public/templates/babycard/bs-pari/door.webp]
// Units: 1 = 1% of the card width; the card is 100 x 200. Tree and ground: WebGL. Grass, dandelions and seeds: SVG on top.
import { mkdirSync } from "node:fs";
import { dirname } from "node:path";
import sharp from "sharp";
import { render } from "./bs-chhatri.mjs";

const W = Number(process.argv[2] ?? 1080), AA = Number(process.argv[3] ?? 2);
const OUT = process.argv[4] ?? "public/templates/babycard/bs-pari/door.webp";
const frag = `#version 300 es
precision highp float; precision highp int; uniform vec2 off; uniform float W; uniform int AA; out vec4 o;
const float SE=.259, CE=.966; const vec2 C=vec2(66.,172.); // foot of the tree on the card; camera looks 15 degrees down
const float DS=1.38; const vec3 DO=vec3(-5.,0.,19.5); // door
float h2(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
float vn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y); }
float fbm(vec2 p){ float s=0.,a=.5; for(int i=0;i<4;i++){ s+=a*vn(p); p=mat2(1.6,1.2,-1.2,1.6)*p+7.1; a*=.5; } return s; }
float smin(float a,float b,float k){ float h=max(k-abs(a-b),0.)/k; return min(a,b)-h*h*k*.25; }
mat2 rot(float a){ float c=cos(a),s=sin(a); return mat2(c,-s,s,c); }
float ell(vec3 p,vec3 r){ float k0=length(p/r),k1=length(p/(r*r)); return k0*(k0-1.)/max(k1,1e-4); }
float cap(vec3 p,vec3 a,vec3 b,float r0,float r1){ vec3 q=p-a,d=b-a; float h=clamp(dot(q,d)/dot(d,d),0.,1.); return length(q-d*h)-mix(r0,r1,h); }
float box(vec3 p,vec3 b,float r){ vec3 q=abs(p)-b+r; return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-r; }
float arch(vec2 p,float w,float h){ p.x=abs(p.x); return p.y>h?length(vec2(p.x,p.y-h))-w:max(p.x-w,-p.y); }
float ground(vec2 q){ return 1.5*vn(q*.07+3.)+.5*vn(q*.25)-1.2-.015*max(q.y-30.,0.)*0.; }
float mat; float bk;
float tree(vec3 p){ float r=length(p.xz),a=atan(p.x,p.z); float d=(r-(12.5+8.*exp(-max(p.y,0.)/9.)+1.2*sin(a*3.+p.y*.05)))*.8;
  for(int i=0;i<8;i++){ float t=float(i)*.785+.33+.22*sin(float(i)*5.); float L=27.+9.*sin(float(i)*3.7+1.); vec2 u=vec2(sin(t),cos(t)),w=vec2(u.y,-u.x)*(5.*sin(float(i)*2.3)); if(i==7) L*=.8;
    vec3 A=vec3(u*9.,12.).xzy,B=vec3(u*20.,3.).xzy,E=vec3(u*L+w,-1.2).xzy; float k=cap(p,A,B,5.,3.4); k=smin(k,cap(p,B,E,3.4,1.),3.); d=smin(d,k,5.); }
  return d; }
float bark(vec3 p){ float a=atan(p.x,p.z); vec2 q=vec2(a*9.+.9*sin(p.y*.13+a*3.),p.y*.10); float n=fbm(q*vec2(.9,1.)); float rd=1.-abs(2.*fbm(q*vec2(1.5,1.4)+11.)-1.); return n*1.1+rd*rd*1.5+.25*fbm(p.xy*1.1+p.z); }
float map(vec3 p){
  float d=tree(p); mat=1.; if(d<3.) d-=bark(p)-1.5;
  vec3 q=p-DO; q.xz=rot(.24)*q.xz; q/=DS; float ar=arch(q.xy,4.2,8.3);
  d=max(d,-DS*max(ar-.2,-(q.z+6.))); // hollow in front of and behind the door plane
  float fr=max(abs(ar-.55)-.75-.10*sin(atan(q.x,q.y-8.3)*19.),abs(q.z-.3)-1.35); fr=max(fr,-q.y)-.15; if(fr*DS<d){d=fr*DS;mat=2.;}
  vec3 l=q-vec3(-4.,0.,1.3); l.xz=rot(-1.12)*l.xz; l.x-=4.; float leaf=max(arch(l.xy,4.,8.3),abs(l.z)-.35); leaf=max(leaf,-(length(l.xy-vec2(0.,8.6))-1.55)); leaf+=.10*smoothstep(.12,.0,abs(fract(l.x/1.6+.5)-.5)*1.6); if(leaf*DS<d){d=leaf*DS;mat=3.;}
  float kn=length(l-vec3(3.,5.,.7))-.42; float hg=max(abs(l.y-2.4)-.3,max(abs(l.z)-.5,abs(l.x+1.)-3.)); hg=min(hg,max(abs(length(l.xy-vec2(0.,8.6))-1.65)-.22,abs(l.z)-.5)); kn=min(kn,hg); if(kn*DS<d){d=kn*DS;mat=4.;}
  float st=min(box(q-vec3(.3,-.1,3.6),vec3(5.4,.9,2.6),.5),box(q-vec3(.8,-.8,7.2),vec3(6.6,.9,2.6),.5)); st-=.25*vn(q.xz*.9); if(st*DS<d){d=st*DS;mat=5.;}
  vec3 m=p-vec3(-25.,0.,21.); for(int i=0;i<3;i++){ vec3 n=i==0?m:i==1?m-vec3(5.5,0.,4.):m-vec3(-4.6,0.,5.); float s=i==0?1.25:i==1?.8:.62; n/=s; n.x+=.12*n.y*(i==1?-1.:1.); float stp=cap(n,vec3(0,-1,0),vec3(0,6.,0),1.,.65); float c=ell(n-vec3(0,6.,0),vec3(3.6,2.7,3.6)); c=max(c,-ell(n-vec3(0,4.6,0),vec3(3.4,1.9,3.4))); if(stp*s<d){d=stp*s;mat=6.;} if(c*s<d){d=c*s;mat=7.;} }
  vec3 w=q-vec3(7.2,12.,1.6); float la=max(abs(length(w.xz)-.05)-.8,abs(w.y)-1.1); float lc=min(ell(w-vec3(0,1.4,0),vec3(1.3,.5,1.3)),ell(w-vec3(0,-1.3,0),vec3(1.1,.3,1.1))); lc=min(lc,cap(w,vec3(0,1.6,0),vec3(-.2,3.,-.8),.12,.12)); lc=min(lc,cap(w,vec3(-.2,3.,-.8),vec3(-.8,3.,-3.),.16,.2)); if(lc*DS<d){d=lc*DS;mat=4.;} if(la*DS<d){d=la*DS;mat=8.;}
  float g=(p.y-ground(p.xz)-.5*fbm(p.xz*1.3))*.75; if(g<d){d=g;mat=9.;}
  return d; }
vec3 nrm(vec3 p,float e1){ vec2 e=vec2(e1,-e1); return normalize(e.xyy*map(p+e.xyy)+e.yyx*map(p+e.yyx)+e.yxy*map(p+e.yxy)+e.xxx*map(p+e.xxx)); }
vec3 mist(vec2 s){ float n=fbm(s*vec2(.018,.03)+2.); vec3 a=vec3(.965,.855,.825),b=vec3(.74,.37,.32),c=vec3(.22,.105,.13); vec3 k=mix(a,b,smoothstep(102.,154.,s.y+10.*(n-.5))); k=mix(k,c,smoothstep(140.,176.,s.y)); k+=vec3(.16,.11,.07)*exp(-pow(length((s-vec2(18.,118.))/vec2(40.,34.)),2.));
  for(float i=0.;i<3.;i++){ float x=i==0.?14.:i==1.?33.:97.; float w=i==0.?4.:i==1.?2.4:5.; x+=1.5*sin(s.y*.03+i); float t=smoothstep(w+.8+i*.2,w-.8,abs(s.x-x)-4.*exp(-(168.-s.y)/7.)); k=mix(k,vec3(.36,.16,.17),t*smoothstep(104.,160.,s.y)*(.34-.07*i)); } return k; } // far trunks
vec3 shade(vec2 s){
  vec3 v=vec3(0.,SE,CE),bg=mist(s); float y=-(s.y-C.y); vec3 ro=vec3(s.x-C.x,0.,0.)+y*vec3(0.,CE,-SE)+v*150.; if(s.y<84.) return bg;
  float t=0.; bool hit=false; vec3 p; for(int i=0;i<150;i++){ p=ro-v*t; float d=map(p); if(d<.03){hit=true;break;} t+=d*.8; if(t>330.) break; }
  if(!hit) return bg;
  map(p); float m=mat; vec3 n=nrm(p,.06); vec3 wn=n; 
  vec3 q=p-DO; q.xz=rot(.24)*q.xz; q/=DS; float ar=arch(q.xy,4.2,8.3);
  if(m==1.&&ar<.3&&q.z<1.){ float g=exp(-length((q.xy-vec2(0.,5.))/vec2(5.5,7.))*1.1); return vec3(1.9,1.05,.34)*(.55+1.3*g)+vec3(.5,.4,.2)*smoothstep(1.,.2,length(q.xy-vec2(0.,6.)))*.6; }
  float ao=1.; for(float i=1.;i<4.;i++){ float h=i*i*.7; ao-=(h-min(map(p+n*h),h))/h*.26; } ao=clamp(ao,.12,1.);
  vec3 L=normalize(vec3(-.65,.55,.42)); float d=max(dot(n,L),0.),sk=.5+.5*n.y; 
  vec3 al; float gl=0.;
  if(m==1.){ float b=bark(p); al=mix(vec3(.13,.075,.062),vec3(.40,.285,.235),smoothstep(.7,2.2,b)); float ms=smoothstep(.25,.75,n.y*.7+.9*fbm(p.xy*.22+p.z*.2)-.15+.5*exp(-p.y/6.)-.3); al=mix(al,vec3(.17,.225,.065)*(.6+.9*fbm(p.xz*2.+p.y)),ms*.85); }
  else if(m==2.) al=vec3(.30,.165,.10)*(.7+.6*fbm(q.xy*vec2(2.,1.))); else if(m==3.) al=vec3(.50,.11,.145)*(.75+.5*fbm(vec2(q.x*4.+q.z*4.,q.y*.7)));
  else if(m==4.) al=vec3(.75,.47,.16); else if(m==5.) al=vec3(.36,.31,.30)*(.6+.7*fbm(p.xz*1.1)); else if(m==6.) al=vec3(.80,.70,.58);
  else if(m==7.){ vec3 k=p-vec3(-25.,0.,21.); float sp=vn(k.xy*1.35+k.z*.3+2.); al=mix(vec3(.62,.13,.17),vec3(.95,.86,.78),smoothstep(.72,.78,sp)); if(n.y<-.2) al=vec3(.85,.7,.6); }
  else if(m==8.) return vec3(2.,1.15,.42); 
  else { float g=fbm(p.xz*.9); al=mix(vec3(.10,.125,.045),vec3(.24,.27,.10),g); al=mix(al,vec3(.30,.20,.14),smoothstep(.5,.7,fbm(p.xz*.16+9.))*.6); float path=smoothstep(7.,2.5,abs(q.x-.5-3.*sin(q.z*.06)))*smoothstep(4.,9.,q.z); al=mix(al,vec3(.42,.31,.24)*(.7+.5*g),path*.8); }
  vec3 col=al*(d*vec3(1.2,.76,.56)*1.35+sk*vec3(.26,.17,.21))*ao;
  // warm light from the doorway and the lantern
  vec3 a=DO+vec3(0.,8.,5.)-p; float A=length(a); vec3 wl=vec3(1.9,.86,.25); float fan=mix(1.,smoothstep(1.05,.5,abs(q.x)/(4.5+max(q.z,0.)*.55)),step(8.5,m)); col+=al*wl*(.3+max(dot(n,a/A),0.))*135./(30.+A*A)*fan*step(-1.,q.z+step(m,1.5)*3.);
  a=DO+vec3(11.5,16.5,3.5)-p; A=length(a); col+=al*wl*(.25+max(dot(n,a/A),0.))*26./(4.+A*A);
  // mist swallows the trunk upward and the ground far away
  float f=smoothstep(22.,68.,p.y); f=max(f,smoothstep(0.,95.,-p.z-5.)); col=mix(col,bg,f); return col; }
void main(){ vec2 f=vec2(gl_FragCoord.x,gl_FragCoord.y)+off; vec3 c=vec3(0.);
  for(int i=0;i<AA*AA;i++){ vec2 j=(vec2(float(i%AA),float(i/AA))+.5)/float(AA); vec2 s=(floor(f)+j)*100./W; vec3 x=shade(s);
    x+=vec3(1.,.46,.13)*(.42*exp(-length((s-vec2(61.,160.))/vec2(1.,1.25))/7.)+.10*exp(-length(s-vec2(61.,165.))/20.)+.5*exp(-length(s-vec2(70.2,160.5))/2.4));
    x=s.y<84.?x:mix(x,1.-exp(-x*1.25),smoothstep(84.,130.,s.y)); x=mix(x,pow(max(x,0.),vec3(1.28))*1.16,smoothstep(112.,160.,s.y)); c+=clamp(x,0.,1.); }
  c/=float(AA*AA); c=mix(c*12.92,1.055*pow(max(c,1e-5),vec3(1./2.4))-.055,step(.0031,c)); c+=(h2(f)-.5)*.012; o=vec4(c,1.); }`;

let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, n2 = (x) => x.toFixed(2);
// one parachute: seed, stalk and a fan of hairs; (x, y) is the seed, a the direction of the stalk
const seedAt = (x, y, a, L, col, w = 0.13, o = 1, hairs = 15) => { const tx = x + Math.cos(a) * L, ty = y + Math.sin(a) * L; let h = "";
  for (let i = 0; i < hairs; i++) { const b = a + ((i / (hairs - 1)) - 0.5) * 2.5, l = L * (0.52 + 0.12 * rnd()); h += `M${n2(tx)} ${n2(ty)}Q${n2(tx + Math.cos(b) * l * 0.6)} ${n2(ty + Math.sin(b) * l * 0.6)} ${n2(tx + Math.cos(b * 0.9 + a * 0.1) * l)} ${n2(ty + Math.sin(b * 0.9 + a * 0.1) * l)}`; }
  return `<g fill="none" stroke="${col}" stroke-linecap="round" opacity="${o}"><path d="M${n2(x)} ${n2(y)}L${n2(tx)} ${n2(ty)}" stroke-width="${w * 1.2}"/><path d="${h}" stroke-width="${w * 0.62}"/><path d="M${n2(x)} ${n2(y)}L${n2(x - Math.cos(a) * L * 0.2)} ${n2(y - Math.sin(a) * L * 0.2)}" stroke="#7a4a35" stroke-width="${w * 3.4}"/></g>`; };
const clock = (x, y, R, gap = 0) => { let g = `<circle cx="${x}" cy="${y}" r="${R * 1.25}" fill="url(#puff)"/>`; const N = 120, all = [];
  for (let i = 0; i < N; i++) { const z = 1 - (2 * (i + 0.5)) / N, t = i * 2.39996, r = Math.sqrt(1 - z * z); all.push([r * Math.cos(t), r * Math.sin(t), z]); }
  for (const [a, b, z] of all.sort((p, q) => p[2] - q[2])) { const r = Math.hypot(a, b); if (gap && a > 0.1 && b < 0.25 && rnd() < gap) continue; const an = Math.atan2(b, a); g += seedAt(x + a * R * 0.16, y + b * R * 0.16, an, R * (0.25 + 0.47 * r), "#fff3df", 0.13, 0.35 + 0.28 * (z + 1), 11); }
  return `${g}<circle cx="${x}" cy="${y}" r="${R * 0.15}" fill="#8a5a3c"/>`; };
const stem = (x, y, bx, by, w) => `<path d="M${x} ${y}Q${(x + bx) / 2 + 2.5} ${(y + by) / 2} ${bx} ${by}" fill="none" stroke="url(#stem)" stroke-width="${w}" stroke-linecap="round"/>`;
let grass = ""; // blades in three depths, the nearest dark
for (const [y0, n, h, c] of [[186, 90, 7, ["#5d6738", "#79793f", "#48532c"]], [196, 110, 11, ["#3d4726", "#525a2e", "#6b4f3b"]], [204, 130, 15, ["#232b19", "#2d3520", "#38291f"]]]) for (let i = 0; i < n; i++) { const x = -3 + 106 * rnd(); const near = Math.abs(x - 62) < 15; const H = h * (0.45 + 0.75 * rnd()) * (near ? 0.5 : 1), l = (rnd() - 0.5) * H * 0.9, w = 0.35 + 0.35 * rnd(), y = y0 + rnd() * 4; grass += `<path d="M${n2(x - w)} ${n2(y)}Q${n2(x + l * 0.2 - w * 0.5)} ${n2(y - H * 0.6)} ${n2(x + l)} ${n2(y - H)}Q${n2(x + l * 0.35 + w * 0.6)} ${n2(y - H * 0.55)} ${n2(x + w)} ${n2(y)}Z" fill="${c[i % 3]}"/>`; }
// the trail: from the largest clock up the left edge and over the top
const bez = (t, P) => { const u = 1 - t; return [0, 1].map((k) => u * u * u * P[0][k] + 3 * u * u * t * P[1][k] + 3 * u * t * t * P[2][k] + t * t * t * P[3][k]); };
let trail = ""; const T = 26;
for (let i = 0; i < T; i++) { const t = i / (T - 1); const a = t < 0.6 ? bez(t / 0.6, [[22, 138], [2, 112], [3, 70], [7, 34]]) : bez((t - 0.6) / 0.4, [[7, 34], [12, 4], [58, 6], [93, 15]]); const x = a[0] + (rnd() - 0.5) * 5, y = a[1] + (rnd() - 0.5) * 6; if (x < 3) continue; const L = 3.4 + 2.2 * rnd() - 1.2 * t, dark = y < 112;
  trail += `<circle cx="${n2(x)}" cy="${n2(y)}" r="${n2(L * 1.5)}" fill="url(#glow)" opacity="${dark ? 0.7 : 0.55}"/>${seedAt(x, y, -1.2 + (rnd() - 0.5) * 1.1, L, dark ? "#b0705c" : "#fff0d8", 0.15, dark ? 0.9 : 1, 17)}`; }
for (let i = 0; i < 70; i++) { const t = rnd(), x = 58 - 40 * t + (rnd() - 0.5) * 9, y = 166 - 34 * t - 12 * Math.sin(t * 3.1) + (rnd() - 0.5) * 8, r = 0.16 + 0.3 * rnd(); trail += `<circle cx="${n2(x)}" cy="${n2(y)}" r="${n2(r * 4)}" fill="url(#glow)" opacity=".7"/><circle cx="${n2(x)}" cy="${n2(y)}" r="${n2(r)}" fill="#fff1c9"/>`; } // dust of light from the door
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 200" width="${W}" height="${W * 2}"><defs><radialGradient id="glow"><stop offset="0" stop-color="#ffcf7a" stop-opacity=".75"/><stop offset=".4" stop-color="#ffc97c" stop-opacity=".26"/><stop offset="1" stop-color="#ffc97c" stop-opacity="0"/></radialGradient><radialGradient id="puff"><stop offset="0" stop-color="#fff1da" stop-opacity=".5"/><stop offset=".7" stop-color="#ffe9cf" stop-opacity=".2"/><stop offset="1" stop-color="#ffe9cf" stop-opacity="0"/></radialGradient><linearGradient id="stem" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#b08a62"/><stop offset="1" stop-color="#3c4726"/></linearGradient></defs>
${stem(22, 146, 15, 205, 1.1)}${clock(22, 146, 11.5, 0.55)}${stem(8, 163, 9, 205, 0.9)}${clock(8, 163, 7)}${stem(91, 172, 94, 204, 0.8)}${clock(91, 172, 6, 0.2)}${grass}${trail}</svg>`;
const t0 = Date.now(); mkdirSync(dirname(OUT), { recursive: true });
const i = await sharp(await render(frag, W, W * 2, AA)).composite([{ input: Buffer.from(svg) }]).webp({ quality: 84, effort: 6 }).toFile(OUT);
console.log(OUT, Math.round(i.size / 1024), "KB", Date.now() - t0, "ms");
