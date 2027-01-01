// Draws the art of the baby card "Champ": a little towel cape and two socks drying on a line in front of a block-printed sun.
//   node scripts/render/babycard/bs-champ.mjs [width=1080] [samples=20] [out.png]
import { args, render } from "./bs-panchang.mjs";

const scene = {
  defs: { ZT: "15.", STEPS: "110", VIEW: "vec2(.1,.16)", LC: "(vec3(1.,.95,.86)*1.95)" },
  paint: (g) => {
    // the block print: a sun with three rows of carved rays
    const X = 62, Y = 56, fan = (n, r0, r1, w, c, off = 0) => { g.fillStyle = c; for (let i = 0; i < n; i++) { g.save(); g.translate(X, Y); g.rotate(((i + off) / n) * Math.PI * 2); g.beginPath(); g.moveTo(-w * 0.55, -r0); g.quadraticCurveTo(-w * 1.15, -(r0 + r1) / 2, 0, -r1); g.quadraticCurveTo(w * 1.15, -(r0 + r1) / 2, w * 0.55, -r0); g.closePath(); g.fill(); g.restore(); } };
    const disc = (r, c) => { g.fillStyle = c; g.beginPath(); g.arc(X, Y, r, 0, 7); g.fill(); };
    fan(28, 31, 44, 2.1, "#e2951c"); fan(28, 30.5, 36.5, 1, "#d8432b", 0.5);
    disc(29.3, "#e2951c"); g.strokeStyle = "#f6e7c9"; g.lineWidth = 0.9; for (const r of [27, 19.5]) { g.beginPath(); g.arc(X, Y, r, 0, 7); g.stroke(); }
    for (let i = 0; i < 36; i++) { const a = (i / 36) * 6.2832; g.fillStyle = "#d8432b"; g.beginPath(); g.arc(X + 23.3 * Math.cos(a), Y + 23.3 * Math.sin(a), i % 2 ? 0.75 : 1.35, 0, 7); g.fill(); }
    // the blue block at the foot of the poster
    g.fillStyle = "#163b70"; g.beginPath(); g.moveTo(-2, 143.4); for (let x = -2; x <= 102; x += 1.5) g.lineTo(x, 143 + 0.35 * Math.sin(x * 1.7) * Math.sin(x * 0.43)); g.lineTo(102, 202); g.lineTo(-2, 202); g.fill();
    g.fillStyle = "#e2951c"; for (let i = 0; i < 26; i++) { g.beginPath(); g.moveTo(i * 4, 141.6); g.lineTo(i * 4 + 2, 138.6); g.lineTo(i * 4 + 4, 141.6); g.fill(); }
  },
  glsl: `
float ly(float x){ float t=(x-52.)/54.; return 21.-5.*t*t-.02*x; } // the line
const float CX=36.;
vec2 cuv(vec2 p){ float v=clamp((p.y-20.)/74.,0.,1.1); float c=CX+3.*v*v, hw=mix(11.5,29.,pow(v,.72))-2.*sin(v*3.1); return vec2((p.x-c)/hw,v); }
float capeZ(vec2 uv){ float u=uv.x,v=uv.y; float a=.3+2.3*v; float s=sin(u*8.5+v*1.3+.5)+.45*sin(u*15.+2.-v*2.); float drape=.9*sin(length(vec2(u,(v+.05)*3.2))*7.5)*smoothstep(.42,.05,v)*.55; return 3.5+a*s*.85+drape+1.6*v; }
float neck(vec2 p){ float u=(p.x-CX)/11.; return ly(p.x)-.3+7.5*sqrt(max(0.,1.-u*u*.98)); }
float outline(vec2 p){ vec2 uv=cuv(p); float u=uv.x, hem=93.-3.5*u*u+1.3*sin(u*8.5+2.2); vec2 w=vec2(max(neck(p)-p.y,p.y-hem),(abs(u)-1.)*22.); w.y=max(w.y,ly(p.x)-p.y-.3); return length(max(w+1.5,0.))+min(max(w.x,w.y)+1.5,0.)-1.5; }
// the wind folds one lower corner over and shows the lining
const vec2 FN=vec2(.766,.643); float fc(vec2 p){ return dot(p-vec2(53.5,87.),FN)+.35*sin(dot(p,vec2(-.643,.766))*.3); }
float cape(vec3 p,out int part){ part=0; vec2 uv=cuv(p.xy); float z=capeZ(uv), c=fc(p.xy); float d=max(max(outline(p.xy),c),abs(p.z-z)-.32)*.45; vec2 q=p.xy-2.*c*FN; float zl=z+.75+1.5*smoothstep(0.,-6.,c)*smoothstep(-16.,-6.,c); float l=max(max(outline(q),c-.15),abs(p.z-zl)-.3)*.45; if(l<d){ d=l; part=1; } return d; }
// neck ribbons, hanging loose from both corners
float ties(vec3 p){ float d=1e3,k; for(int i=0;i<2;i++){ float g=i==0?-1.:1.; vec3 a=vec3(CX+g*10.6,20.,4.4),b=a; for(int j=1;j<6;j++){ float t=float(j)/5.; vec3 c=vec3(CX+g*(10.6+9.5*t-2.5*t*t)+1.1*sin(t*7.+g),20.+19.*t*(.75+.25*t)+(i==0?3.*t:0.),4.4-1.2*t+.5*sin(t*9.)); vec3 q=p; float e=seg(q,b,c,k); d=min(d,e); b=c; } } return (d-.62)*.8; }
float sock(vec2 q){ float d=box2(q-vec2(0.,8.),vec2(3.1,8.),1.); vec2 f=q-vec2(3.6,16.2); d=smin(d,box2(rot(-.12)*f,vec2(6.2,3.2),3.),2.2); return d; }
vec3 SO(int i){ return i==0?vec3(74.5,0.,-.07):vec3(88.,0.,.05); }
vec2 sl(vec2 p,int i){ vec3 s=SO(i); return rot(-s.z)*(p-vec2(s.x,ly(s.x)-.6)); }
float peg(vec3 p,out int part){ part=0; float b=box3(p,vec3(1.6,4.6,2.)*1.,.3); if(b>2.) return b; float sp=.06*max(0.,-p.y)+.28; vec3 q=vec3(abs(p.x)-sp-.62+.05*max(0.,p.y-2.),p.y,p.z); float d=box3(q,vec3(.62,4.4,1.1),.22); d=max(d,-(length(vec2(abs(p.x),p.y-.6))-.55)); float s=box3(p-vec3(0.,-.9,1.1),vec3(1.5,.55,.22),.2)-.07*sin(p.y*26.); if(s*.7<d){ d=s*.7; part=1; } return d*.85; }
float map(vec3 p){ mat=0; float d=p.z,x; if(p.y>104.) return d;
  float an=atan(p.z-3.6,p.y-ly(p.x)); x=(length(vec2(p.y-ly(p.x),p.z-3.6))-.5-.06*cos(3.*an+p.x*4.))*.8; if(x<d){d=x;mat=1;}
  if(p.x<72.){ int pt; x=cape(p,pt); if(x<d){d=x;mat=pt==1?8:2;} x=ties(p); if(x<d){d=x;mat=7;} }
  for(int s=0;s<2;s++){ vec2 q=sl(p.xy,s); float e=sock(q); float h=1.15+.25*ns(q*.45+float(s)*9.)+.25*sin(q.y*.9+float(s))*smoothstep(3.,12.,q.y); x=ext(e,p.z-3.2,h,1.)*.8; if(x<d){d=x;mat=3+s;} }
  for(int i=0;i<4;i++){ vec2 c=i==0?vec2(CX-9.6,.05):i==1?vec2(CX+9.6,-.06):i==2?vec2(SO(0).x,-.05):vec2(SO(1).x,.06); int pt; vec3 q=p-vec3(c.x,ly(c.x)-.4,4.2); if(abs(q.x)>6.||abs(q.y)>8.) continue; q.xy=rot(c.y)*q.xy; x=peg(q,pt); if(x<d){d=x;mat=5+pt;} }
  return d; }
vec3 alb(vec3 p,int m,inout vec3 n,out float coat){ coat=0.; float f=fbm(p.xy*2.1),g=fbm(p.xy*.13+3.);
  if(m==0){ vec3 pa=srgb(0xf7e8cb)*(.93+.08*g+.05*f); n=normalize(n+vec3(f-.48,fbm(p.yx*2.3)-.48,0.)*.05); vec4 t=tx(p.xy+.12*(vec2(ns(p.xy*2.),ns(p.yx*2.))-.5)); float foot=smoothstep(142.,144.,p.y); float miss=mix(smoothstep(.27,.40,fbm(p.xy*3.1)+.16*g),1.,foot*.93); return mix(pa,t.rgb*(.94+.14*fbm(p.xy*1.1)),t.a*miss*.97); }
  if(m==1) return srgb(0xf3ead6)*(.85+.3*f);
  if(m==2){ vec2 uv=cuv(p.xy); float hem=93.-3.5*uv.x*uv.x+1.3*sin(uv.x*8.5+2.2)-p.y; float terry=ns(p.xy*7.)*.6+ns(p.xy*15.)*.4; n=normalize(n+vec3(ns(p.xy*9.)-.5,ns(p.xy*9.+30.)-.5,0.)*.38); vec3 c=srgb(0xbd3623); float ny=p.y-neck(p.xy); if(ny<4.2) c=srgb(0x1b4680); if(ny>4.2&&ny<4.9) c=srgb(0xfff2da); if(hem>4.&&hem<8.5) c=srgb(0xe2a02a); if(hem>9.6&&hem<10.6) c=srgb(0xfff2da); if(hem<1.) c=srgb(0x1f4e8c); float sd2=(1.-abs(uv.x))*22.; if(sd2<1.1&&p.y>27.) c=srgb(0x1f4e8c); return c*(.84+.3*terry); }
  if(m<5){ vec2 q=sl(p.xy,m-3); float rib=.5+.5*sin(q.x*9.); n=normalize(n+vec3(cos(q.x*9.)*.28,(ns(q*vec2(3.,9.))-.5)*.3,0.)); vec3 c=srgb(0xfff2dc); if(q.y<3.2) c=srgb(0x1f4e8c); else if(mod(q.y,4.2)<1.9&&q.y<13.) c=srgb(0x2a5f9f); if(q.x>6.8||(q.x<-.9&&q.y>14.6)) c=srgb(0xf2b632); return c*(.88+.14*rib); }
  if(m==5){ float w=fbm(vec2(p.x*5.,p.y*.5)); coat=.15; return srgb(0xe0b57c)*(.82+.3*w); }
  if(m==8){ float t=ns(p.xy*9.); n=normalize(n+vec3(t-.5,ns(p.xy*9.+30.)-.5,0.)*.3); return srgb(0x24589a)*(.84+.3*t); }
  if(m==7) return srgb(0x1b4680)*(.8+.4*ns(p.xy*5.));
  coat=3.; return srgb(0xc9ccd0); }
`,
};
const [w, n, out] = args("bs-champ");
await render(out, scene, w, n);
