// Draws the art of the baby card "Yaadein": a memory-book page (instant photo frame, paper tape, ticket, pressed flowers, pencil)
// and the picture that fills the frame when the family gives no photo: a pair of knitted booties.
//   node scripts/render/babycard/bs-yaadein.mjs [width=1080] [samples=20] [out.png] [picture]
import { args, render } from "./bs-panchang.mjs";

const page = {
  defs: { ZT: "8.", STEPS: "90", VIEW: "vec2(.1,.2)" },
  paint: (g) => {
    const at = (x, y, deg, f) => { g.save(); g.translate(x, y); g.rotate((deg * Math.PI) / 180); f(); g.restore(); };
    at(57, 11.5, 3, () => { g.fillStyle = "#eab63f"; g.fillRect(-14, -4, 28, 8); g.fillStyle = "#fff3d6"; for (let x = -14; x < 15; x += 2.4) for (let y = -1; y < 2; y++) { g.beginPath(); g.arc(x + (y & 1) * 1.2, y * 2.1, 0.45, 0, 7); g.fill(); } });
    at(63, 139, 2.5, () => { // ticket
      g.strokeStyle = "#1f6f6c"; g.lineWidth = 0.35; g.strokeRect(-26.5, -13.5, 53, 27); g.lineWidth = 0.14; g.strokeRect(-25.5, -12.5, 51, 25);
      g.setLineDash([0.9, 0.9]); g.lineWidth = 0.3; g.beginPath(); g.moveTo(-15, -13.5); g.lineTo(-15, 13.5); g.stroke(); g.setLineDash([]);
      g.fillStyle = "#c2506c"; g.save(); g.translate(-20.2, 0); for (let i = 0; i < 8; i++) { g.rotate(Math.PI / 4); g.beginPath(); g.ellipse(0, -2.3, 0.85, 1.6, 0, 0, 7); g.fill(); } g.fillStyle = "#1f6f6c"; g.beginPath(); g.arc(0, 0, 0.8, 0, 7); g.fill(); g.restore();
      g.fillStyle = "#1f6f6c"; for (const y of [-9.5, -7.9, 7.9, 9.5]) g.fillRect(-23.4, y - 0.25, 6.4, 0.5);
    });
  },
  glsl: `
vec2 loc(vec2 p,vec2 c,float deg){ return rot(-deg*.0174533)*(p-c); }
float cosmos(vec3 p,float R){ float r=length(p.xy); if(r>R+2.) return r-R-1.; float a=atan(p.y,p.x)/6.2832*8.; float id=floor(a),f=fract(a)-.5; float L=R*(.9+.12*h2(vec2(id,R))); float w=.5-.32*pow(abs(r/L*1.25-.85),2.); float e=max((abs(f)-w*.98)*r*.72,r-L+.35*cos(f*34.)*.3); e=min(e,r-R*.3); float h=.35+.18*cos(f*6.)+.1*mod(id,2.)+.06*cos(f*60.); return max(e,abs(p.z-h)-.07)*.65; }
float map(vec3 p){ float d; float x,e,k;
  // gutter: the page dips towards the sewn fold
  mat=0; d=p.z+1.6*exp(-p.x*p.x/9.); d*=.8;
  { float y=mod(p.y,21.)-10.5; x=seg(vec3(p.x,y,p.z),vec3(3.6,-5.,.05),vec3(3.6,5.,.05),k)-.36-.05*sin(y*9.+p.x*6.); x*=.8; if(x<d){d=x;mat=1;} }
  // instant photo
  vec2 q=loc(p.xy,vec2(57.,51.),-4.); e=box2(q,vec2(33.,40.),.8); float w=box2(q-vec2(0.,-5.),vec2(29.,29.),.3); float h=.5+.45*smoothstep(20.,40.,length(q)); x=ext(max(e,-w),p.z-h,.28,.12)*.9; if(x<d){d=x;mat=2;} x=ext(w-.6,p.z-h+.12,.1,.02)*.9; if(x<d){d=x;mat=3;}
  // ticket, torn along one side, with a punched hole
  q=loc(p.xy,vec2(63.,139.),2.5); e=box2(q,vec2(29.,16.),.4); float s=mod(q.y+1.4,2.8)-1.4; e=max(e,.85-length(vec2(abs(q.x)-29.,s))); e=max(e,1.3-length(q-vec2(-20.2,-5.6)*vec2(1.,1.1))); x=ext(e,p.z-.45-.5*smoothstep(8.,30.,q.x),.14,.05)*.85; if(x<d){d=x;mat=4;}
  // paper tape
  q=loc(p.xy,vec2(57.,11.5),3.); e=max(abs(q.x)-12.+.5*abs(fract(q.y*.9)-.5),abs(q.y)-3.4); x=ext(e,p.z-1.45-.06*ns(q*vec2(.4,1.2)),.05,.02)*.85; if(x<d){d=x;mat=5;}
  // pressed cosmos on thin stems
  vec3 A=vec3(12.5,132.,.3); x=seg(p,A,vec3(17.,164.,.2),k)-.24; x=min(x,seg(p,vec3(24.5,145.,.3),vec3(16.,157.,.2),k)-.2); x=min(x,seg(p,vec3(17.,164.,.2),vec3(15.,176.,.2),k)-.24); if(x<d){d=x*.9;mat=6;}
  if(p.x<36.&&p.y>122.){ x=cosmos(p-vec3(A.xy,.3),8.2); if(x<d){d=x;mat=7;} x=length((p-vec3(A.xy,.8))*vec3(1,1,1.6))-1.7-.12*sin(p.x*9.)*sin(p.y*9.); x*=.6; if(x<d){d=x;mat=8;}
    x=cosmos(p-vec3(25.5,143.,.3),5.6); if(x<d){d=x;mat=9;} x=length((p-vec3(25.5,143.,.8))*vec3(1,1,1.6))-1.2-.1*sin(p.x*9.)*sin(p.y*9.); x*=.6; if(x<d){d=x;mat=8;}
    for(int i=0;i<4;i++){ float f=float(i); vec3 l=p-vec3(15.6+.25*f,150.+f*5.5,.3); float sg=mod(f,2.)*2.-1.; l.xy=rot(sg*.75-1.57+.2*f*.3)*l.xy; l.x-=4.2; x=leaf(l,4.1,.85,.03); if(x<d){d=x;mat=6;} } }
  // pencil
  vec3 c=p-vec3(91.5,178.,1.9); c.xy=rot(-.13)*c.xy; vec2 hx=abs(c.xz); float hex=max(hx.x*.866+hx.y*.5,hx.y)-1.55; float tip=(length(c.xz)-(c.y+17.5)*.235)*.95; x=max(hex,tip); x=max(x,-c.y-17.3)*.9; if(x<d){d=x;mat=10;}
  return d; }
vec3 alb(vec3 p,int m,inout vec3 n,out float coat){ coat=0.; float f=fbm(p.xy*2.1),g=fbm(p.xy*.13+3.); vec4 t=tx(p.xy);
  if(m==0||m==3){ n=normalize(n+vec3(f-.48,fbm(p.yx*2.3)-.48,0.)*.07); float fl=smoothstep(.8,.9,ns(p.xy*vec2(1.5,7.)+20.))*.5; vec3 c=srgb(0xf3e2c2)*(.9+.14*g+.05*f); return m==3?c*.55:mix(c,c*vec3(.86,.78,.66),fl*.35); }
  if(m==1) return srgb(0xc2506c)*(.9+.2*f);
  if(m==2){ coat=.5; return srgb(0xfffcf4); }
  if(m==4){ n=normalize(n+vec3(f-.48,fbm(p.yx*2.3)-.48,0.)*.05); return mix(srgb(0xf8d6a2)*(.93+.12*g),t.rgb,t.a*.9*smoothstep(.2,.4,f+.1)); }
  if(m==5){ n=normalize(n+vec3(0.,ns(p.xy*vec2(.5,2.))-.5,0.)*.12); return mix(srgb(0xeab63f),t.rgb,t.a); }
  if(m==6) return srgb(0x6f7f45)*(.8+.35*f);
  if(m==7||m==9){ vec2 q=p.xy-(m==7?vec2(12.5,132.):vec2(25.5,143.)); float r=length(q)/(m==7?8.2:5.6),a=atan(q.y,q.x); float v=ns(vec2(a*26.,r*2.)); vec3 c=m==7?mix(srgb(0xa93558),srgb(0xdb8298),r):mix(srgb(0xe0a04a),srgb(0xf3d08c),r); return c*(.86+.24*v); }
  if(m==8) return srgb(0xd99a25)*(.7+.6*ns(p.xy*4.));
  vec3 c=p-vec3(91.5,178.,1.9); c.xy=rot(-.13)*c.xy; coat=.9; float e=-c.y-8.6+.5*abs(sin(atan(c.z,c.x)*3.)); if(e>0.){ coat=0.; return -c.y>14.3?srgb(0x1f6f6c):srgb(0xe8c08a)*(.85+.25*fbm(vec2(c.x*5.,c.y))); } return srgb(0x24807d); }
`,
};

const booties = {
  size: [60, 60],
  defs: { ZT: "26.", STEPS: "130", VIEW: "vec2(.12,-.42)", LD: "normalize(vec3(-.75,-.75,.72))", SKY: ".62", SOFT: ".1", LC: "(vec3(1.,.9,.74)*2.1)" },
  glsl: `
const float FY=47.; float stitch(vec2 u){ float a=abs(fract(u.x)-.5); float v=fract(u.y+a*1.1); return sqrt(max(0.,1.-pow(abs(v-.5)*2.,2.)))*smoothstep(0.,.14,a)*smoothstep(.5,.4,a); }
vec3 bl(vec3 p,int i){ p-=i==0?vec3(18.,FY+1.,9.):vec3(30.5,FY+1.,18.); p.xz=rot(i==0?.5:.28)*p.xz; return p/2.1; }
float bootie(vec3 p,out int part){ part=0; float k; if(length(p-vec3(1.,-5.,0.))>11.) return length(p-vec3(1.,-5.,0.))-10.; float d=seg(p*vec3(1.,1.,.96),vec3(-2.6,-2.5,0.),vec3(4.6,-2.1,0.),k)-2.6-.35*k; d=smin(d,length((p-vec3(4.9,-2.5,0.))*vec3(1.,1.06,.92))-3.,1.); float leg=max(length(p.xz-vec2(-2.4,0.))-2.75-.05*abs(p.y+4.),abs(p.y+6.)-4.2); d=smin(d,leg,2.2); d=max(d,(p.y+.25));
  vec2 u=vec2(atan(p.z,p.x+2.4)*3.4,p.y*1.15); if(p.x>.4&&p.y>-5.4) u=vec2(p.x*1.05,atan(p.z,-p.y-1.5)*2.9); d-=.14*stitch(u);
  vec2 c=vec2(length(p.xz-vec2(-2.4,0.))-3.15,p.y+9.6); float an=atan(p.z,p.x+2.4); float cu=box2(c,vec2(.62,1.75),.6)-.12*abs(sin(an*13.)); cu=max(cu,-(length(p.xz-vec2(-2.4,0.))-2.3)); if(cu<d){ d=cu; part=1; }
  float ho=length(p.xz-vec2(-2.4,0.))-2.3; if(p.y<-7.) d=max(d,-ho);
  vec2 rb=vec2(length(p.xz-vec2(-2.4,0.))-3.15,p.y+6.7); float r=length(rb)-.34; for(int s=-1;s<2;s+=2){ vec3 l=p-vec3(.95,-6.6,float(s)*1.55); l.yz=rot(float(s)*.35)*l.yz; r=min(r,length(vec2(length(l.yz*vec2(1.5,1.))-1.25,l.x-.25))-.3); r=min(r,seg(p,vec3(1.,-6.6,0.),vec3(1.9,-3.4,float(s)*1.7),k)-.28); } if(r<d){ d=r; part=2; } return d*.62; }
float map(vec3 p){ mat=0; float d=p.z; float x=FY-p.y; if(x<d){d=x;mat=1;} int q; for(int i=0;i<2;i++){ x=bootie(bl(p,i),q)*2.1; if(x<d){d=x;mat=2+q;} }
  float sh; vec3 m=p-vec3(53.5,FY-2.2,20.); m=vec3(m.x,m.z*.5+m.y*.86,-m.y*.5+m.z*.86); x=genda(vec3(m.xy,m.z+1.),4.3,sh); if(x<d){d=x;mat=6;}
  return d; }
float gobo(vec3 p){ vec2 q=p.xy+p.z*.9; vec2 f=abs(fract(rot(.16)*q/vec2(25.,24.)+vec2(.1,.22))-.5); return p.y>FY-.3?1.:mix(.45,1.1,smoothstep(.47,.42,max(f.x,f.y))); }
vec3 alb(vec3 p,int m,inout vec3 n,out float coat){ coat=0.; if(m==0) return srgb(0x3f908b)*(.9+.2*fbm(p.xy*.2));
  if(m==1){ coat=.3; float w=fbm(vec2(p.x*.22,p.z*2.4)); float b=step(.97,fract(p.z/7.)); return mix(srgb(0xb9824d),srgb(0xd9a871),w)*(1.-.5*b); }
  if(m==2) return srgb(0xf0b93f); if(m==3) return srgb(0xfff2dc); if(m==4) return srgb(0xc2506c);
  float sh; vec3 a=p-vec3(53.5,FY-2.2,20.); a=vec3(a.x,a.z*.5+a.y*.86,0.); gendaH(a.xy,4.3,sh); return mix(srgb(0xb8430a),srgb(0xf58a1c),smoothstep(.3,.95,sh)); }
`,
};

const [w, n, out] = args("bs-yaadein");
const only = process.argv[5];
if (only !== "picture") await render(out, page, w, n);
if (only === "picture") await render(out, booties, w, n);
if (!only && out.endsWith(".webp")) await render("public/templates/babycard/bs-yaadein/picture.webp", booties, Math.round(w * 0.6), n);
