// Art of the baby card "Kaathi": a lacquered Sankheda toy horse on turned rockers, and layered paper clouds.
//   node scripts/render/babycard/bs-kaathi.mjs [scale=0.8] [samples=32]
import { mkdirSync } from "node:fs";
import sharp from "sharp";
import { march, png } from "./bs-ghughro.march.mjs";

const scale = Number(process.argv[2] ?? 0.8), samples = Number(process.argv[3] ?? 32);
const out = "public/templates/babycard/bs-kaathi"; mkdirSync(out, { recursive: true });
const glsl = `
float leg(vec3 p,vec2 top,vec2 foot){ vec3 a=vec3(top,.2),b=vec3(foot,.27); vec3 d=b-a; float t=clamp(dot(p-a,d)/dot(d,d),0.,1.); float r=mix(.155,.072,smoothstep(0.,.55,t))+.035*exp(-pow((t-.5)/.07,2.))+.028*exp(-pow((t-.84)/.05,2.))+.035*smoothstep(.9,.97,t);
  return (length(p-a-d*t)-r)*.75; }
vec2 map(vec3 p){
  vec3 s=vec3(p.xy,abs(p.z)); vec2 h=vec2(1e3,0.);
  // body: barrel, chest and rump
  float d=ell(p-vec3(-.03,.12,0),vec3(.66,.33,.30)); d=smin(d,ell(p-vec3(.42,.20,0),vec3(.31,.36,.29)),.16); d=smin(d,ell(p-vec3(-.50,.19,0),vec3(.33,.345,.31)),.16);
  // neck and head
  d=smin(d,cap(p,vec3(.53,.36,0),vec3(.80,.98,0),.235,.135),.2);
  float hd=cap(p,vec3(.84,1.07,0),vec3(1.21,.80,0),.158,.088); hd=smin(hd,ell(p-vec3(1.22,.79,0),vec3(.115,.098,.093)),.06); hd=smin(hd,ell(p-vec3(.89,.98,0),vec3(.17,.17,.125)),.07);
  d=smin(d,hd,.09);
  vec3 e=s-vec3(.79,1.235,.082); e.xy=rot(-.22)*e.xy; float ear=ell(e,vec3(.05,.125,.04)); ear=smax(ear,-ell(e-vec3(.035,-.005,.03),vec3(.03,.085,.03)),.015); d=smin(d,ear,.03);
  h=U(h,d,1.);
  h=U(h,min(leg(s,vec2(.46,.04),vec2(.60,-.80)),leg(s,vec2(-.50,.04),vec2(-.66,-.80))),2.);
  // mane: a row of turned beads down the neck, forelock
  float m=1e3; for(int i=0;i<8;i++){ float t=float(i)/7.; vec2 c=mix(vec2(.72,1.22),vec2(.30,.56),t)+vec2(-.05,.02)*sin(t*3.14); m=min(m,length(p-vec3(c,0))-(.085-.012*abs(t-.4))); }
  h=U(h,m,3.);
  // tail: tapering turned plume
  vec2 tq=p.xy-vec2(-1.02,.02); float ta=atan(tq.y,tq.x+.0); vec3 A=vec3(-.80,.34,0),B=vec3(-1.08,.24,0),C=vec3(-1.19,-.28,0); float tl=smin(cap(p,A,B,.06,.095),cap(p,B,C,.10,.035),.1); tl+=.006*sin((p.y*1.+p.x*.4)*70.); h=U(h,tl*.8,3.);
  // saddle cloth and saddle
  float sd=max(ell(p-vec3(-.03,.12,0),vec3(.72,.365,.335)),max(abs(p.x+.06)-.27,-p.y-.02)); sd=smax(sd,abs(p.x+.06)-.27,.02); h=U(h,sd*.9,4.);
  h=U(h,min(length(vec3(p.x+.06,abs(p.y+.02),0.))+1.,smin(ell(p-vec3(-.06,.47,0),vec3(.20,.07,.17)),min(cap(s,vec3(.12,.50,0),vec3(.13,.60,0),.05,.045),cap(s,vec3(-.24,.50,0),vec3(-.27,.60,0),.05,.05)),.06)),5.);
  // bridle
  vec2 br=rot(-.63)*(p.xy-vec2(1.09,.90)); h=U(h,max(length(max(vec2(abs(br.x)-.012,abs(d-.006)-.006),0.))-.008,abs(br.y)-.3),6.);
  vec2 b2=rot(.42)*(p.xy-vec2(.66,.66)); h=U(h,max(length(max(vec2(abs(b2.y)-.022,abs(d-.008)-.008),0.))-.008,abs(b2.x)-.36),6.);
  h=U(h,length(p-vec3(.855,.535,0))-.066,6.);
  h=U(h,length(s-vec3(.945,1.06,.125))-.029,7.);
  // rockers, two arcs joined by turned rungs
  vec2 rc=p.xy-vec2(0,2.15); float rl=length(rc),ra=atan(rc.x,-rc.y); float k=max(abs(rl-3.07)-.055,abs(s.z-.29)-.05); k=length(max(vec2(abs(rl-3.07)-.035,abs(s.z-.29)-.03),0.))-.02; k=max(k,abs(ra)-.415);
  h=U(h,k,8.);
  vec2 tip=vec2(sin(.415),-cos(.415))*3.07+vec2(0,2.15); vec3 tp=vec3(abs(p.x)-tip.x,p.y-tip.y,s.z-.29); h=U(h,length(tp-vec3(.02,.02,0))-.088,5.);
  float cr=1e3; for(int i=0;i<3;i++){ float a=(float(i)-1.)*.26; vec2 c=vec2(sin(a),-cos(a))*3.07+vec2(0,2.15); float z=p.z; cr=min(cr,max(length(p.xy-c)-.032-.02*exp(-pow(abs(z)/.06,2.)),abs(z)-.3)); } h=U(h,cr*.8,5.);
  return h; }
float petal(vec2 q,float n,float r){ float a=atan(q.y,q.x); return length(q)-r*(.62+.38*cos(a*n)); }
void mat(vec3 p,float id,inout vec3 n,inout M m){
  vec3 red=vec3(.50,.028,.014),gold=vec3(.86,.47,.07),cream=vec3(.90,.78,.52),grn=vec3(.03,.16,.11),brown=vec3(.17,.045,.018);
  m.coat=1.1; m.rough=.05; m.alb=red*(.86+.3*fbm(vec2(p.x*3.,p.y*14.)));
  if(id<1.5){
    // tinfoil painting under the lacquer: flowers, vines and dots
    vec2 f=p.xy-vec2(-.50,.17); float q=petal(f,8.,.135); if(q<0.) m.alb=gold; if(length(f)<.05) m.alb=grn; if(length(f)<.026) m.alb=cream; if(abs(length(f)-.175)<.010) m.alb=gold; { float a=atan(f.y,f.x),u=(fract(a*16./6.28318)-.5)*.39*.205; if(length(vec2(u,length(f)-.205))<.014) m.alb=cream; }
    f=p.xy-vec2(.44,.18); q=petal(f,6.,.12); if(q<0.) m.alb=cream; if(petal(f,6.,.07)<0.) m.alb=gold; if(length(f)<.024) m.alb=grn; if(abs(length(f)-.155)<.008) m.alb=gold;
    { float a=atan(f.y,f.x),u=(fract(a*14./6.28318)-.5)*.449*.185; if(length(vec2(u,length(f)-.185))<.012) m.alb=gold; }
    // three rows of dots on the neck
    vec2 nv=rot(.40)*(p.xy-vec2(.60,.50)); vec2 g=vec2(nv.x*13.+.5*mod(floor(nv.y*11.),2.),nv.y*11.); if(nv.y>.27&&nv.y<.55&&nv.x<.12){ vec2 c=(fract(g)-.5)/vec2(13.,11.); if(length(c)<.014) m.alb=gold; }
    if(p.x>1.24&&length(vec2(p.x-1.285,p.y-.80))<.022) m.alb=brown; // nostril
    { vec2 mo=rot(.63)*(p.xy-vec2(1.24,.745)); if(abs(mo.y)<.006&&abs(mo.x)<.055) m.alb=brown; }
    if(p.y>1.16&&p.x>.795) m.alb=mix(m.alb,gold,.9);
    vec2 ey=p.xy-vec2(.945,1.06); if(length(ey*vec2(.8,1.2))<.052) m.alb=cream; if(abs(length((ey-vec2(0,-.01))*vec2(.72,1.))-.062)<.006&&ey.y>.0) m.alb=gold;
  } else if(id<2.5){ float y=-p.y; if(abs(y-.40)<.045) m.alb=gold; if(abs(y-.33)<.012||abs(y-.47)<.012) m.alb=cream; if(y>.66&&y<.72) m.alb=gold; if(y>.74) m.alb=brown; }
  else if(id<3.5){ m.alb=p.x<-.7?mix(gold,brown,smoothstep(-.35,.45,sin((p.y*1.+p.x*.4)*70.))*.5):gold; if(p.x<-.7&&p.y<-.20) m.alb=red; }
  else if(id<4.5){ m.alb=grn*1.25; float x=p.x+.06; float ed=min(.27-abs(x),p.y+.02); if(ed<.075) m.alb=gold; if(ed<.062&&ed>.014){ m.alb=red; float u=abs(x)>.205?p.y:x; if(length(vec2(fract(u*15.)-.5,(ed-.038)*15.))<.25) m.alb=cream; }
    if(ed>.085){ vec2 g=vec2(x,p.y+.02)*9.; vec2 c=fract(g)-.5; if(petal(c,4.,.24)<0.) m.alb=gold; if(length(c)<.07) m.alb=red; } }
  else if(id<5.5){ m.alb=gold; }
  else if(id<6.5){ m.alb=vec3(.95,.70,.28); m.metal=1.; m.rough=.12; }
  else if(id<7.5){ m.alb=vec3(.012,.008,.006); m.rough=.01; }
  else { vec2 rc=p.xy-vec2(0,2.15); float rl=length(rc),a=atan(rc.x,-rc.y); m.alb=red; if(abs(rl-3.07)<.034&&abs(p.z)>.3){ m.alb=grn; float u=a*3.07*7.5; vec2 c=vec2(fract(u)-.5,(rl-3.07)*7.5); if(length(c)<.17) m.alb=gold; if(length(vec2(abs(c.x)-.5,c.y))<.07) m.alb=cream; } }
}`;
const W = Math.round(1000 * scale), H = Math.round(980 * scale);
const r = await march({ glsl, W, H, samples, width: 2.86, target: [0.0, 0.17, 0], yaw: 0.3, pitch: 0.12, step: 0.8, key: 0.95, amb: 0.7, exposure: 1.0 });
await png(r).webp({ quality: 88, effort: 6 }).toFile(`${out}/horse.webp`);

// Paper clouds: every sheet is a run of arcs with a cut edge, its own shadow and a fine paper grain.
const S = 1080, T = 2160;
const sheet = (d, fill, edge) => `<g filter="url(#lift)"><path fill="${fill}" stroke="${edge}" stroke-width="3" d="${d}"/></g>`;
const bank = (pts) => { let d = `M-40 ${T + 40}V${pts[0][1]}`; for (let i = 1; i < pts.length; i++) { const [x, y] = pts[i], [a, b] = pts[i - 1]; const r = Math.hypot(x - a, y - b) * 0.53; d += `A${r} ${r} 0 0 1 ${x} ${y}`; } return `${d}V${T + 40}Z`; };
const puff = (x, y, k) => { const p = [[-150, 0], [-96, -62], [-10, -98], [92, -58], [150, 0]].map(([a, b]) => [x + a * k, y + b * k]); let d = `M${p[0]}`; for (let i = 1; i < p.length; i++) { const r = Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]) * 0.56; d += `A${r} ${r} 0 0 1 ${p[i]}`; } return `${d}Q${x} ${y + 16 * k} ${p[0]}Z`; };
const rays = Array.from({ length: 32 }, (_, i) => { const a = (i * Math.PI) / 16, q = (r, t) => `${540 + r * Math.cos(t)} ${1085 + r * Math.sin(t)}`; return `M${q(370, a - 0.055)}L${q(i % 2 ? 412 : 446, a)}L${q(370, a + 0.055)}Z`; }).join("");
const defs = `<defs><filter id="lift" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur in="SourceAlpha" stdDeviation="16" result="b"/><feOffset in="b" dx="8" dy="-4" result="o"/><feFlood flood-color="#3d6f8d" flood-opacity=".30"/><feComposite in2="o" operator="in" result="s"/><feGaussianBlur in="SourceAlpha" stdDeviation="4" result="b2"/><feOffset in="b2" dx="3" dy="3" result="o2"/><feFlood flood-color="#2f5f7d" flood-opacity=".28"/><feComposite in2="o2" operator="in" result="s2"/><feMerge><feMergeNode in="s"/><feMergeNode in="s2"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e6f4fa"/><stop offset=".62" stop-color="#bfe0ee"/></linearGradient></defs>`;
const grain = Buffer.alloc(S * T * 3); let seed = 7; for (let i = 0; i < S * T; i++) { seed = (Math.imul(seed, 1103515245) + 12345) & 0x7fffffff; grain.fill(128 + (((seed >> 12) & 31) - 15) * 0.55, i * 3, i * 3 + 3); }
const soft = await sharp(grain, { raw: { width: S, height: T, channels: 3 } }).blur(0.7).png().toBuffer();
const back = `<svg xmlns="http://www.w3.org/2000/svg" width="${S}" height="${T}">${defs}<rect width="${S}" height="${T}" fill="url(#sky)"/>
${sheet(rays, "#f9dd94", "#fdeec2")}<g filter="url(#lift)"><circle cx="540" cy="1085" r="370" fill="#fbe7b0" stroke="#fff4d2" stroke-width="3"/></g><g filter="url(#lift)"><circle cx="540" cy="1085" r="292" fill="#fdf1cd" stroke="#fffaea" stroke-width="3"/></g>
${sheet(puff(120, 800, 0.8), "#f3fafd", "#fff")}${sheet(puff(968, 730, 0.7), "#fbfeff", "#fff")}
${sheet(bank([[-40, 1330], [110, 1240], [290, 1270], [420, 1345], [640, 1350], [800, 1270], [985, 1225], [1130, 1310]]), "#a9d2e5", "#d3e9f3")}
${sheet(bank([[-40, 1400], [60, 1350], [215, 1385], [330, 1455], [560, 1470], [760, 1455], [900, 1385], [1040, 1350], [1130, 1400]]), "#cfe7f2", "#eaf6fb")}</svg>`;
const front = `<svg xmlns="http://www.w3.org/2000/svg" width="${S}" height="${T}">${defs}${sheet(bank([[-40, 1520], [75, 1465], [200, 1490], [330, 1535], [520, 1520], [700, 1535], [880, 1490], [1000, 1462], [1130, 1530]]), "#fdfdfb", "#fff")}</svg>`;
await sharp(Buffer.from(back)).composite([{ input: soft, blend: "soft-light" }]).webp({ quality: 86, effort: 6 }).toFile(`${out}/sky.webp`);
await sharp(Buffer.from(front)).extract({ left: 0, top: 1380, width: S, height: T - 1380 }).webp({ quality: 88, effort: 6 }).toFile(`${out}/cloud.webp`);
