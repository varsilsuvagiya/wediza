// Art of the grand opening card "Dava": an old apothecary chest; its brass label frames hold the card's text.
//   node scripts/render/bizcard/go-dava.mjs [width=1080] [out] [samples]
import { LOOK, relief } from "./go-mithai.kit.mjs";

// Drawer fronts: [x, y, half width, half height, label half width, label half height, label dy, pulls]; the same numbers are in card.css.
const D = [
  [50, 32, 46, 24.5, 40, 16.5, -3.2, 2],
  [26.5, 75, 22.5, 16.5, 17.5, 9.6, -2.6, 1], [73.5, 75, 22.5, 16.5, 17.5, 9.6, -2.6, 1],
  [50, 117, 46, 23.5, 40, 16.5, -2.4, 2],
];
const WOOD = `
vec3 wood(vec2 p,float s,float dark){ float g=fbm(vec2(p.x*.10+s*7.+.8*fbm(p*.07+s),p.y*1.1+2.4*fbm(vec2(p.x*.045,p.y*.12)+s*3.))); float r=n2(vec2(p.x*.5+s,p.y*9.)); float ring=.5+.5*sin(g*34.+s*4.); vec3 c=mix(vec3(.33,.17,.075),vec3(.60,.35,.165),.35*ring+.75*g); c*=.90+.14*r; H+=.03*ring+.03*r; return c*dark; }
`, BRASS = `
void brass(vec2 p){ C=vec3(.86,.64,.30)*(.9+.2*fbm(p*1.3)); K=1.; R=.27+.16*fbm(p*.8+3.); }
void screw(vec2 p,vec2 c){ vec2 q=p-c; float d=length(q)-.62; if(d<0.){ H+=.28*bev(d,.35); brass(p); q=rot(h2(c)*3.)*q; if(abs(q.y)<.11) H-=.25; } }
`;
// Carcass: painted green rails round the drawers, crown and foot mouldings, the hollow of the open drawer.
const CHEST = `${WOOD}
void surf(vec2 p){
  H=3.; vec3 gcol=hx(0x24543f); C=gcol*(.93+.12*fbm(p*.4)); C=mix(C,hx(0x8a5a30),ss(.72,.80,fbm(p*.33+4.)+.25*n2(p*3.))*.5); H+=.05*n2(vec2(p.x*.5,p.y*5.)); R=.42;
  if(p.y<5.4){ H=6.+1.2*sin(p.y*1.4); C=gcol*.95; } if(p.y>196.5) H=5.5;
  vec2 q=p-vec2(50.,164.5); float d=bx(q,vec2(46.7,21.5),.8);
  if(d<0.){ H=.1; C=vec3(.05,.03,.02); R=.8; float in_=bx(p-vec2(50.,161.),vec2(45.6,17.),.5);
    if(in_<0.){ H=-.6; C=wood(p+vec2(0,90.),.3,.55+.45*ss(144.,164.,p.y)); R=.7; if(abs(p.x-34.5)<.7||abs(p.x-68.)<.7){ H=5.2; C=wood(p.yx,.7,.95); } } else { H=5.; C=wood(p.yx,.9,.8); } }
}`;
const FRONT = `${WOOD}
void surf(vec2 p){ vec2 q=p-u.xy; if(bx(q,u.zw+.7,.8)<0.){ H=.2; C=vec3(.05,.03,.02); R=.8; } float d=bx(q,u.zw,.6); if(d>0.) return; H=v.x; C=wood(p+vec2(h2(u.xy)*60.,0),h2(u.xy+3.),v.y); R=.38; H-=.9*(1.-bev(d,1.)); float gr=abs(d+2.3)-.28; if(gr<0.){ H-=.4; C*=.6; } if(v.z>0.&&q.y<-u.w+2.1){ C*=1.15; H-=.6*ss(-u.w+2.1,-u.w,q.y); } }`;
const LABEL = `${BRASS}void label(vec2 p,vec2 c,vec2 s){ vec2 q=p-c; float d=bx(q,s+vec2(1.5),.7); if(d<0.){ float in_=bx(q,s,.35); if(in_>0.){ H+=.9*min(bev(d,.45),bev(-in_,.45)); brass(p); } else { H+=.12; C=hx(0xf6ecd2)*(.965+.05*fbm(p*.6)+.02*n2(p*8.)); C=mix(C,hx(0xd9b679),.45*ss(1.6,0.,-in_)*n2(p*.9)); R=.9; K=0.; float ln=abs(in_+1.25)-.13; C=mix(C,hx(0x1d4b36),ss(.05,-.05,ln)*.9); } }
}
void surf(vec2 p){ if(bx(p-u.xy,u.zw+1.5,.7)<0.) H=v.x; label(p,u.xy,u.zw); }`;
const PULL = `${BRASS}void pull(vec2 p,vec2 c){ // cup pull: half a shell
  vec2 q=p-c; float d=max(length(q*vec2(1.,1.22)-vec2(0,-1.6))-4.5,-(q.y+2.6)); float pl=bx(q-vec2(0,-2.9),vec2(5.6,.85),.5); if(pl<0.){ H=v.x+.5*bev(pl,.3); brass(p); } if(d<0.){ float z=3.4*sqrt(max(0.,1.-dot(q*vec2(.215,.0),q*vec2(.215,.0))))*ss(-3.2,-.6,q.y)*(.75+.25*bev(d,.9)); H=v.x+.4+z; brass(p); if(d>-.5) R=.2; } screw(p,c+vec2(-4.9,-2.9)); screw(p,c+vec2(4.9,-2.9)); }
void surf(vec2 p){ pull(p,u.xy); }`;
const BOTTLE = `void bottle(vec2 p,vec2 c,vec2 s,vec3 g,float lab){ // lying on its back in the drawer, neck up
  vec2 q=p-c; float body=bx(q,s,1.6); float nk=bx(q-vec2(0,-s.y-2.),vec2(s.x*.42,2.6),.3); float ck=bx(q-vec2(0,-s.y-5.4),vec2(s.x*.5,1.5),.4); float w=q.x/s.x;
  if(nk<0.){ float x=q.x/(s.x*.42); H=max(H,1.5+2.2*sqrt(max(0.,1.-x*x))); C=g; R=.1; K=0.; } if(body<0.){ H=max(H,1.+4.4*sqrt(max(0.,1.-w*w*.97))*(.6+.4*bev(body,1.4))); C=g*(.65+.6*(1.-abs(w))); R=.09; K=0.; E=g*g*.05*ss(.2,.9,w); if(abs(q.y-1.)<s.y*.52&&lab>0.){ C=hx(0xf3e8cc)*(1.-.0*w); R=.85; E=vec3(0); H+=.06; float l=abs(abs(q.y-1.)-s.y*.42)-.12; C=mix(C,hx(0x1d4b36),ss(.05,-.05,l)); float lf=length(vec2(abs(q.x)*1.9-.55,q.y-1.+.3*abs(q.x)))-1.1; C=mix(C,hx(0x3f7d4f),ss(.06,-.06,lf)); } }
  if(ck<0.){ float x=q.x/(s.x*.5); H=max(H,1.8+2.5*sqrt(max(0.,1.-x*x))); C=hx(0xc39a66)*(.75+.4*n2(p*3.)); R=.9; K=0.; } }
void surf(vec2 p){ bottle(p,u.xy,u.zw,v.rgb,v.a); }`;
const HERB = `void herb(vec2 p,vec2 c,float a,float L,vec3 a1,vec3 a2,float z,float lw){ vec2 q=rot(a)*(p-c); float st=abs(q.y-.02*q.x*q.x*.5); if(q.x>-L*.2&&q.x<L&&st<.22){ H=max(H,z+.4); C=vec3(.35,.38,.16); R=.8; K=0.; }
  for(int i=0;i<12;i++){ float t=float(i)/11.*L; float sd_=i%2==0?-1.:1.; vec2 v=q-vec2(t,.01*t*t); v=rot(sd_*(-.85+.3*h1(float(i)+a)))*v; float ll=(2.9-.9*t/L)*lw; v.x-=ll; float e=abs(v.y)-.42*lw*ll*.55*(1.-pow(abs(v.x/ll),2.)); if(abs(v.x)<ll&&e<0.){ float zz=z+.5+.5*h1(float(i)*3.+a)+.35*v.x/ll-.5*ss(.25,.0,abs(v.y)); if(zz>H){ H=zz; C=mix(a1,a2,h1(float(i)+a*3.)*.6+.4*v.x/ll); C*=1.-.25*ss(.14,.02,abs(v.y)); R=.65; K=0.; } } } }
void surf(vec2 p){ if(p.x<35.4||p.x>67.1||p.y<144.2||p.y>172.) return; herb(p,u.xy,u.z,8.5,vec3(.20,.36,.13),vec3(.50,.62,.27),u.w,1.1); }`;
const FLOOR = `void surf(vec2 p){ if(p.x<68.7||p.x>95.4||p.y<144.2||p.y>173.) return; H=.4+2.2*fbm(p*.35); C=vec3(.28,.15,.08); }`;
// star anise, cardamom and cloves
const SPICE = `void surf(vec2 p){ if(p.x<68.7||p.x>95.4||p.y<144.2||p.y>173.) return; int i=int(u.w); float f=u.w; vec2 w=rot(h1(f+5.)*6.28)*(p-u.xy); float z=.8+f*.045;
if(i%4==0){ float a=atan(w.y,w.x),l=length(w); float pt=cos(a*4.); float e=l-3.1*pow(abs(pt),.55); if(e<0.&&l<3.2){ float zz=z+1.3*sqrt(max(0.,-e/3.))+.5-.5*ss(.0,.12,.1-abs(sin(a*4.))*l*.2); if(zz>H){ H=zz; C=vec3(.47,.24,.10)*(.8+.4*abs(pt)); R=.55; if(abs(l-1.9)<.5&&abs(sin(a*4.))<.25){ C=vec3(.80,.42,.16); R=.2; H+=.2; } } } } else if(i%4<3){ float e=length(w*vec2(.52,1.15))-1.; if(e<0.){ float zz=z+1.5*sqrt(-e)+.12*sin(atan(w.y,w.x*.4)*9.); if(zz>H){ H=zz; C=mix(vec3(.55,.66,.34),vec3(.73,.76,.48),h1(f)); R=.6; } } } else { float e=seg(w,vec2(-1.8,0),vec2(1.4,0))-.3; float hd=length(w-vec2(1.7,0))-.62; if(min(e,hd)<0.){ float zz=z+1.; if(zz>H){ H=zz+(hd<0.?.5:0.); C=vec3(.27,.13,.08); R=.6; } } }
}`;
const h1 = (n) => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); };
const near = (x, y, r, u, v) => [x - r, y - r, x + r, y + r, [x, y, ...u], v], box = (x, y, w, h, v) => [x - w - 2, y - h - 2, x + w + 2, y + h + 2, [x, y, w, h], v];
const pulls = D.flatMap(([x, y, w, , , lh, dy, n]) => (n > 1 ? [x - w / 2, x + w / 2] : [x]).map((a) => [a, y + dy + lh + 6])).concat([[12.6, 184.6], [87.4, 184.6]]);
await relief("go-dava", [
  CHEST,
  { glsl: FRONT, at: D.map(([x, y, w, h]) => box(x, y, w, h, [4.2, 1])) },
  { glsl: FLOOR, at: [[68, 142, 96, 174]] },
  { glsl: BOTTLE, at: [[11, 162, 4.7, 8.2, 0.62, 0.27, 0.05, 1], [21, 161.4, 3.9, 8.9, 0.1, 0.38, 0.24, 1], [29.8, 163, 3.4, 7.4, 0.62, 0.27, 0.05, 0]].map(([x, y, w, h, ...v]) => [x - w, y - h - 8, x + w, y + h, [x, y, w, h], v]) },
  { glsl: HERB, at: Array.from({ length: 26 }, (_, i) => near(37.5 + h1(i + 1) * 26, 148 + h1(i + 33) * 24, 13, [h1(i + 7) * 6.28, 1 + i * 0.18])) },
  { glsl: SPICE, at: Array.from({ length: 72 }, (_, i) => near(69.5 + h1(i + 2) * 25, 145 + h1(i + 77) * 28, 4, [0, i])) },
  { glsl: FRONT, at: [box(50, 183, 47.3, 11.4, [9, 1.05, 1])] },
  { glsl: LABEL, at: [...D.map(([x, y, , , w, h, dy]) => box(x, y + dy, w, h, [4.2])), box(50, 183, 27, 7.4, [9])] },
  { glsl: PULL, at: pulls.map(([x, y]) => near(x, y, 8, [], [y > 150 ? 9 : 4.2])) },
], { N: 36, look: LOOK.replace("-.62,-.62,.85", "-.5,-.8,.9") });
