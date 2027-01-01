// Art of the birth card "Timi": a great whale rises with her calf from deep blue to the sunlit surface.
//   node scripts/render/birthcard/bb-timi.mjs [all|whale|calf|scene] [width or K] [samples] [out]     the animals are traced first, then painted into the water
import { readFileSync } from "node:fs";
import { paint, trace } from "./bb-jhumar.kit.mjs";
const [which = "all", w, n, out] = process.argv.slice(2), want = (k) => which === "all" || which === k, T = "test-results/birthcard/a";
// Body: x from the tail (-40) to the snout (40), y up the back, z to the sides. CALF: rounder, shorter flippers.
const beast = (calf) => `
#define EPS .02
#define FAR 400.
#define BOUNCES 3
#define STEPS 200
#define LMAX 2.5
const vec3 SUN=normalize(vec3(.12,.86,.42)); const float SUNR=.12; const vec3 SUNC=vec3(1.55,1.75,1.65);
const mat3 RT=mat3(1.,0.,0., 0.,${calf ? ".91,.415, 0.,-.415,.91" : ".885,.466, 0.,-.466,.885"}); // roll: some of the belly shows
void cam(vec2 p,out vec3 o,out vec3 d){ o=vec3(50,35,300); d=normalize(vec3(p,0)-o); }
vec3 loc(vec3 p){ vec3 q=p-vec3(50,35,0); q.xy=rot(${calf ? ".50" : ".53"})*q.xy; q.xz=rot(${calf ? ".26" : ".30"})*q.xz; q=RT*q; q.y-=${calf ? "4.0*sin(q.x*.055+.9)-2.6" : "4.4*sin(q.x*.052+.75)-2.7"}; q.z-=2.2*sin(q.x*.045); return q; }
float caus(vec2 p){ float v=0.; vec2 q=p*.16; for(int i=0;i<3;i++){ q+=vec2(sin(q.y*1.7+float(i)*2.1),cos(q.x*1.5+float(i)*1.3))*.62; v+=1./(.28+abs(sin(q.x+q.y*.6)+.25*sin(q.y*2.3))); } return v/3.; }
float gobo(vec3 p,vec3 l){ float c=caus(p.xz+vec2(0.,p.y*.25)); return .52+.42*smoothstep(1.1,3.2,c)*1.5; }
vec3 sky(vec3 d,int b){ return mix(vec3(.03,.14,.19),vec3(.42,.78,.80),smoothstep(-.7,.95,d.y))*.95; }
float prof(float t){ float a=pow(smoothstep(0.,.66,t),1.15), h=sqrt(max(1.-pow(max((t-.60)/.3985,0.),2.35),0.)); return mix(1.15,${calf ? "10.6" : "9.6"},a)*h; }
float fin(vec3 q,float L,float W,float sw,float th){ // q.x outwards, q.y along the chord
  float t=clamp(q.x/L,0.,1.); float c=W*(1.-.50*t)*sqrt(max(1.-pow(t,5.),0.)); float y=q.y+sw*t*t*L; float e=y/c; float h=th*(1.-.65*t)*sqrt(max(1.-e*e,.02)); vec2 k=vec2(abs(y)-c-.10*sin(q.x*2.2)*step(y,0.)*0.,abs(q.z)-h); float d=length(max(k,0.))+min(max(k.x,k.y),0.)-.18; return max(max(d,-q.x-1.5),q.x-L); }
float map(vec3 p){ vec3 q=loc(p); float t=(q.x+40.)/80.; float r=prof(clamp(t,0.,1.)); id=1;
  float up=q.y>0.?.94:1.04; float ry=max(r*up,.05), rz=max(r*mix(.72,1.02,smoothstep(.15,.6,t))*mix(1.,.86,smoothstep(.8,1.,t)),.05);
  float g=length(vec2(q.z/rz,q.y/ry)); float sl=(prof(min(t+.006,1.))-prof(max(t-.006,0.)))/.96, d=(g-1.)*min(ry,rz)*.85/sqrt(1.+min(sl*sl,9.)); if(t>1.||t<0.) d=length(vec3(max(abs(q.x)-40.,0.),max(length(q.yz)-r,0.),0.))+.2;
  d=smin(max(d,q.x-37.),ell(q-vec3(33.2,-.15,0.),vec3(6.1,prof(.915)*.99,prof(.915)*.86))*.8,.8); // a round snout
  // pleats of the throat
  float a=atan(q.z,-q.y); float pl=smoothstep(1.35,1.05,abs(a))*smoothstep(.40,.56,t)*smoothstep(1.0,.93,t); d+=pl*.28*(.5+.5*cos(a*19.))-pl*.10;
  // closed mouth: a long line that turns down before the eye
  float ml=-.35*r+ (t<.80?(.80-t)*26.:0.)*-1. + .6; float mo=smoothstep(.34,.0,abs(q.y-ml))*smoothstep(.735,.76,t)*step(0.,g-.6); d+=mo*.34;
  // rostrum: a low ridge and small bumps
  if(t>.70){ for(int i=0;i<4;i++){ vec3 b=vec3(25.+3.6*float(i),0.,0.); float rb=prof((b.x+40.)/80.); d=min(d,length(q-vec3(b.x,rb*.80,rb*.42*(mod(float(i),2.)<.5?1.:.6)))-.55); } d=smin(d,length((q-vec3(20.5,r*.92,0.))*vec3(.55,1.,1.))-.9,1.2); }
  // small fin far back
  vec3 f=q-vec3(-13.,prof(.34)*.80,0.); float df=max(length(vec2(f.x*.62+f.y*.5,f.y*.95))-${calf ? "2.5" : "3.1"},abs(f.z)-.5*(1.-f.y*.2)); d=smin(d,df*.8,1.4);
  // flippers, held out and back
  for(int s=0;s<2;s++){ float si=s==0?1.:-1.; vec3 k=q-vec3(13.,-prof(.66)*.42,si*prof(.66)*.80); k.z*=si; vec3 u=vec3(dot(k,normalize(vec3(-.52,-.42,.74))),0.,0.); vec3 ax=normalize(vec3(-.52,-.42,.74)), ch=normalize(vec3(.82,-.05,.56)), no=normalize(cross(ax,ch)); ch=cross(no,ax); u=vec3(dot(k,ax),dot(k,ch),dot(k,no)); d=smin(d,fin(u,${calf ? "15." : "25."},${calf ? "3.3" : "3.9"},.16,.85)*.8,1.6); }
  // flukes
  for(int s=0;s<2;s++){ float si=s==0?1.:-1.; vec3 k=q-vec3(-38.2,0.,0.); k.z*=si; k.y-=.10*k.z*k.z*.18-.3; float z=k.z, L=${calf ? "12." : "15.5"}; float tt=clamp(z/L,0.,1.); float lead=2.9-.30*z-.035*z*z, tra=-2.0+1.0*exp(-z*z*.8)*1.6-.10*z-.042*z*z*.9; float mid=.5*(lead+tra), c=max(.5*(lead-tra)*sqrt(max(1.-pow(tt,5.),0.)),.03); vec2 b=vec2(abs(k.x-mid)-c,abs(k.y)-.62*(1.-tt*.7)); float df2=length(max(b,0.))+min(max(b.x,b.y),0.)-.14; df2=max(df2,max(z-L*.97,-z-.6)); d=smin(d,df2*.5,1.3); }
  // the eye
  U(d,length(q-vec3(20.2,-prof(.7525)*.20,prof(.7525)*.90))-.80,2);
  return d*.86; }
M mat(int i,vec3 p,inout vec3 n){ if(i==2) return M(vec3(.012,.016,.02),.05,.06,vec3(0)); vec3 q=loc(p); float t=(q.x+40.)/80., r=max(prof(clamp(t,0.,1.)),.5);
  float v=q.y/r+.34*(fbm(q*.16)-.5)+.25*(fbm(q*.5+3.)-.5); float b=smoothstep(-.05,-.55,v)*smoothstep(.22,.5,t); if(abs(q.z)>r*1.08&&t>.3) b=max(b,.55*smoothstep(.35,.6,fbm(q*.22+7.)));
  float sp=fbm(q*.9+5.), sc=smoothstep(.66,.72,n3(q*1.5))*.5; vec3 c=mix(vec3(.055,.115,.155),vec3(.10,.185,.23),smoothstep(.3,.65,sp)); c=mix(c,vec3(.60,.70,.70)*(.82+.25*sp),b); c+=sc*.10*(1.-b); c=mix(c,vec3(.55,.62,.60),smoothstep(.79,.83,n3(q*.8+9.))*smoothstep(.72,.9,t)*.5);
  n+=.10*(vec3(n3(q*2.3),n3(q*2.3+4.),n3(q*2.3+8.))-.5); return M(c,.42,.035,vec3(0)); }`;
for (const k of ["whale", "calf"]) if (want(k)) await trace("bb-timi", beast(k === "calf"), { name: k, size: [100, 70], cut: true, px: k === "calf" ? 620 : 1500, w: k === "calf" ? 620 : 1400, n: 40, exposure: 1.0, quality: 95, argv: [w, n, out ?? `${T}/${k}.webp`] });
if (want("scene")) { const src = (k) => `data:image/webp;base64,${readFileSync(`${T}/${k}.webp`).toString("base64")}`;
  await paint("bb-timi", (g, K, im) => {
    let sd = 77; const R = () => (sd = (sd * 48271) % 2147483647) / 2147483647, rr = (a, b) => a + (b - a) * R(), W = 100 * K, H = 200 * K;
    const bg = g.createLinearGradient(0, 0, 0, 200); for (const [t, c] of [[0, "#1f8296"], [0.06, "#14707f"], [0.24, "#0f5c73"], [0.5, "#0c4a61"], [0.75, "#0a3a4e"], [1, "#062635"]]) bg.addColorStop(t, c); g.fillStyle = bg; g.fillRect(0, 0, 100, 200);
    g.globalCompositeOperation = "screen"; const s = g.createRadialGradient(66, -16, 2, 66, -16, 92); s.addColorStop(0, "rgba(150,235,225,.70)"); s.addColorStop(0.28, "rgba(80,180,180,.34)"); s.addColorStop(1, "rgba(20,90,100,0)"); g.fillStyle = s; g.fillRect(0, 0, 100, 120);
    const rays = (N, a, blur) => { g.globalCompositeOperation = "screen"; g.filter = `blur(${K * blur}px)`; for (let i = 0; i < N; i++) { const t = rr(-0.78, 0.5), L = rr(85, 165), w = rr(0.008, 0.05), x = 66, y = -38; const q = g.createLinearGradient(0, 0, 0, L * 0.95); q.addColorStop(0, `rgba(170,240,230,${a * rr(0.5, 1)})`); q.addColorStop(0.35, `rgba(110,205,205,${a * 0.5})`); q.addColorStop(1, "rgba(60,150,160,0)"); g.fillStyle = q; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.tan(t - w) * (L + 40), L); g.lineTo(x + Math.tan(t + w) * (L + 40), L); g.fill(); } g.filter = "none"; g.globalCompositeOperation = "source-over"; };
    rays(20, 0.16, 1.1);
    // the surface from below: broken light along the top edge
    g.globalCompositeOperation = "screen"; g.filter = `blur(${K * 0.16}px)`; for (let i = 0; i < 260; i++) { const y = 7 * R() ** 2.2 - 0.6, x = rr(-5, 105), w = rr(2, 9) * (1 - y / 12); g.fillStyle = `rgba(215,255,246,${rr(0.05, 0.34) * Math.exp(-Math.abs(x - 66) / 50) * (1 - y / 8)})`; g.beginPath(); g.ellipse(x, y, w, 0.16 + 0.05 * y, rr(-0.08, 0.08), 0, 7); g.fill(); } g.filter = "none"; g.globalCompositeOperation = "source-over";
    // an animal, tinted by the water between it and us: more with depth, more in the distance
    const put = (img, x, y, w, near, blur = 0) => { const h = w * 0.7, c = document.createElement("canvas"); c.width = w * K; c.height = h * K; const q = c.getContext("2d"); if (blur) q.filter = `blur(${blur * K}px)`; q.drawImage(img, 0, 0, c.width, c.height); q.filter = "none"; q.globalCompositeOperation = "source-atop"; const t = q.createLinearGradient(c.width * 0.75, 0, c.width * 0.15, c.height); t.addColorStop(0, `rgba(20,112,128,${near * 0.55})`); t.addColorStop(0.5, `rgba(13,82,102,${near})`); t.addColorStop(1, `rgba(10,62,82,${Math.min(1, near * 1.55)})`); q.fillStyle = t; q.fillRect(0, 0, c.width, c.height); g.drawImage(c, x, y, w, h); };
    // far fish
    const fish = (x, y, l, a, col) => { g.save(); g.translate(x, y); g.rotate(a); g.scale(l, l); g.fillStyle = col; g.beginPath(); g.moveTo(1, 0); g.quadraticCurveTo(0.45, -0.36, -0.35, -0.07); g.lineTo(-0.8, -0.3); g.quadraticCurveTo(-0.62, 0, -0.8, 0.3); g.lineTo(-0.35, 0.07); g.quadraticCurveTo(0.45, 0.36, 1, 0); g.fill(); g.restore(); };
    for (let i = 0; i < 64; i++) { const t = R(), u = rr(-1, 1), x = 2 + t * 30 + u * 3, y = 126 + Math.sin(t * 3.2) * 9 + u * (4 + 6 * t * (1 - t)); fish(x, y, rr(0.7, 1.25), -0.42 + Math.cos(t * 3.2) * 0.4 + rr(-0.15, 0.15), `rgba(${i % 3 ? "120,200,200" : "190,235,225"},${rr(0.22, 0.5)})`); }
    put(im.whale, -9, 57, 110, 0.22); put(im.calf, 28, 108, 45, 0.28);
    // a calm dark eye over each corner of the mouth, with a pale lid and one spark of light
    for (const [x, y, r] of [[-9 + 110 * 0.653, 57 + 77 * 0.286, 0.95], [28 + 45 * 0.648, 108 + 31.5 * 0.311, 0.55]]) { g.save(); g.translate(x, y); g.rotate(-0.42); g.filter = `blur(${K * 0.05}px)`; g.fillStyle = "rgba(165,205,205,.55)"; g.beginPath(); g.ellipse(0, 0, r * 1.6, r * 1.15, 0, 0, 7); g.fill(); g.fillStyle = "#06161d"; g.beginPath(); g.ellipse(0, 0, r, r * 0.74, 0, 0, 7); g.fill(); g.fillStyle = "rgba(235,255,250,.95)"; g.beginPath(); g.arc(r * 0.3, -r * 0.3, r * 0.2, 0, 7); g.fill(); g.restore(); }
    rays(9, 0.13, 0.7);
    // breath: bubbles in strings from the two blowholes, and dust in the light
    const bub = (x, y, r, a) => { const q = g.createRadialGradient(x - r * 0.3, y - r * 0.35, r * 0.1, x, y, r); q.addColorStop(0, `rgba(235,255,250,${a * 0.55})`); q.addColorStop(0.55, `rgba(150,225,222,${a * 0.10})`); q.addColorStop(0.88, `rgba(190,245,238,${a * 0.35})`); q.addColorStop(1, `rgba(220,255,248,${a * 0.75})`); g.fillStyle = q; g.beginPath(); g.ellipse(x, y, r, r * 0.9, 0, 0, 7); g.fill(); g.fillStyle = `rgba(255,255,255,${a * 0.9})`; g.beginPath(); g.ellipse(x - r * 0.38, y - r * 0.42, r * 0.17, r * 0.11, -0.7, 0, 7); g.fill(); };
    for (const [x, y, N, h] of [[76, 66, 24, 32], [61, 114, 8, 9]]) for (let i = 0; i < N; i++) { const t = R(); bub(x + 9 * t + Math.sin(t * 7) * 1.6 + rr(-2, 2) * (0.5 + t), y - h * t, rr(0.25, 1.35) * (0.5 + 0.7 * t), rr(0.5, 0.95)); }
    for (let i = 0; i < 260; i++) { const y = rr(4, 200), b = R() < 0.06; g.fillStyle = `rgba(200,245,238,${rr(0.05, 0.3) * (1 - y / 260)})`; g.beginPath(); g.arc(rr(0, 100), y, b ? rr(0.25, 0.5) : rr(0.05, 0.14), 0, 7); g.fill(); }
    const I = g.getImageData(0, 0, W, H), d = I.data; for (let i = 0; i < d.length; i += 4) { const z = (R() - 0.5) * 3; d[i] += z; d[i + 1] += z; d[i + 2] += z; } g.putImageData(I, 0, 0);
  }, { k: 10.8, quality: 84, pics: { whale: src("whale"), calf: src("calf") }, argv: [which === "scene" ? w : undefined, which === "scene" ? n : undefined] }); }
