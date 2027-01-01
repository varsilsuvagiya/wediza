// Art of the grand opening card "Bhatti": a brick oven, its fire, loaves on a peel; the wall above and the board below hold the text.
//   node scripts/render/bizcard/go-bhatti.mjs [width] [samples] [out]
import { trace } from "./go-thali.kit.mjs";

const SCENE = `
#define EPS .03
#define FAR 600.
#define BOUNCES 4
#define STEPS 130
#define LPOS vec3(44,76,-24)
#define LR 7.
const vec3 LCOL=vec3(3000,1050,240);
const vec3 SUN=normalize(vec3(-.45,.6,.8)); const float SUNR=.3; const vec3 SUNC=vec3(.50,.42,.36);
void cam(vec2 p,out vec3 o,out vec3 d){ o=vec3(50,178,330); d=normalize(vec3(p.x,p.y-8.,0)-o); }
float gobo(vec3 p,vec3 l){ return 1.; }
vec3 sky(vec3 d,int b){ return vec3(.17,.15,.15)*(.9+.5*d.y); }
float arch(vec2 p){ p.x-=50.; p.y-=74.; return p.y<0.?abs(p.x)-31.:length(p*vec2(1.,1.06))-31.; } // opening, 62 wide
float brk(vec2 p,vec2 s,out vec2 cell){ float row=floor(p.y/s.y); p.x+=.5*s.x*mod(row,2.)+1.2*h1(row); cell=vec2(floor(p.x/s.x),row); vec2 f=abs(fract(p/s)-.5)*s; return max(f.x-s.x*.5,f.y-s.y*.5)+.5; } // <0 inside a brick
float loaf(vec3 p,vec3 r){ float d=ell(p,r); return d; }
vec3 L1(vec3 p){ p-=vec3(40,70.5,19); p.xz*=rot(.5); return p; }
vec3 L2(vec3 p){ p-=vec3(64,68.3,22); p.xz*=rot(-.35); return p; }
vec3 L3(vec3 p){ p-=vec3(52,67.,33); p.xz*=rot(.12); return p; }
float cut(float d,float a,float w){ return d+1.1*smoothstep(w,0.,abs(a)); }
float map(vec3 p){
  vec2 c; float a=arch(p.xy); id=1; float d;
  float g=brk(p.xy,vec2(15.5,5.6),c); float h=.55*smoothstep(.05,-.35,g)+.22*n3(p*.55)+.35*(h2(c)-.5)*step(g,0.);
  float wall=p.z-h-.2; if(a<9.5) wall=max(wall,-(a-7.8)); d=wall*.7; 
  // ring of bricks set on end
  { float y=p.y-74.; float s=y<0.?(p.y)/5.6:atan(y*1.06,abs(p.x-50.))*35./5.6+74./5.6; float f=abs(fract(s)-.5)*5.6; float k=max(f-2.45,abs(a-4.)-3.7); float rr=max(max(k-.1,p.z-2.6-.4*h1(floor(s)+step(50.,p.x)*40.)),-6.-p.z)+.25*n3(p*.7)-.1; float mort=max(max(-a-.2,a-7.9),max(p.z-1.4,-6.-p.z)); if(a<12.){ U(d,rr*.75,2); U(d,mort,3); } }
  // chamber
  { vec3 q=p-vec3(50,58,-2); float in_=max(ell(vec3(q.x,q.y,q.z+22.),vec3(44,50,46)),-40.); float sh=-in_; sh=max(sh,p.z+4.); if(a>8.) sh=max(sh,-(a-20.)*0.+p.z+4.); U(d,sh*.8,4); }
  // oven floor and ledge
  U(d,box(p-vec3(50,57.6,2),vec3(90,2.4,40),.8)+.12*n3(p*.5),5);
  // embers at the back left
  if(p.z<2.){ float e=ell(p-vec3(32,58,-34),vec3(22,13,13)); if(e<4.) e=e-2.6*n3(p*.32)-1.*n3(p*.9)+1.5; U(d,e*.6,6); float l=min(cap(p,vec3(18,66,-30),vec3(50,73,-38),3.2),cap(p,vec3(26,75,-36),vec3(52,62,-26),2.9)); U(d,(l+.4*n3(p*.8))*.8,7); }
  // front board: planks
  { float pl=mod(p.y+.3,18.5)-9.25; float b=box(vec3(p.x-50.,p.y-15.,p.z-39.),vec3(80,40.,1.4),.5); b=max(b,-(max(abs(abs(pl)-9.25)-.2,38.-p.z)*1.)); U(d,b-.0,8); }
  // peel with loaves
  if(p.y>58.&&p.y<90.&&p.z>-8.){ vec3 q=p-vec3(50,61.,20); float bl=box(q,vec3(27.,.75,17.),.6); bl=max(bl,length(q.xz*vec2(1.,1.))-30.); vec3 w=q-vec3(27,0,8); w.xz*=rot(.34); float hn=box(w-vec3(24,.2,0),vec3(26,1.3,1.7),1.1); U(d,smin(bl,hn,1.5),9);
    vec3 m=L1(p); float u=cut(loaf(m,vec3(14.5,10.2,12.5)),min(abs(m.x+m.z*.35-3.),min(abs(m.x+m.z*.35+4.),100.)),1.1); u=min(u,999.); U(d,(u-.25*n3(p*1.2))*.75,10);
    m=L2(p); u=loaf(m,vec3(11.5,7.8,11.)); u=cut(u,min(abs(m.x),abs(m.z)),1.); U(d,(u-.25*n3(p*1.2))*.75,11);
    m=L3(p); m.y+=.004*m.x*m.x; float t=clamp(m.x/19.,-1.,1.); u=length(vec3(max(abs(m.x)-19.,0.),m.yz*vec2(1.12,1.)))-5.3*pow(max(0.,1.-t*t*t*t),.5)-.05; float sl=mod(m.x+m.z*1.2+3.5,7.)-3.5; u=u*.8+.9*smoothstep(.9,0.,abs(sl))*step(0.,m.y); U(d,(u-.2*n3(p*1.2))*.7,12); }
  return d;
}
vec3 crust(vec3 p,vec3 m,float top,float sc){ float g=fbm(p*.22); vec3 c=mix(vec3(.62,.30,.085),vec3(.30,.095,.02),smoothstep(-.1,.75,top*.6+g*.5)); c=mix(c,vec3(.86,.66,.40),sc); float fl=smoothstep(.50,.72,fbm(p*.5+5.)+.16*top-.05+.1*n3(p*4.)); return mix(c,vec3(.86,.78,.66),fl*.6*step(0.,top)); }
M mat(int i,vec3 p,inout vec3 n){
  if(i==1){ vec2 c; float g=brk(p.xy,vec2(15.5,5.6),c); float soot=smoothstep(62.,8.,length((p.xy-vec2(50,112))*vec2(1.,.8))); vec3 b=mix(vec3(.17,.060,.038),vec3(.115,.046,.036),h2(c+3.)); b=mix(b,vec3(.085,.042,.036),step(.8,h2(c+8.))); b*=.72+.5*fbm(p*.3); vec3 m=vec3(.105,.085,.075); b=mix(b,m,smoothstep(-.12,.08,g)*.8); b*=1.-.55*soot; n.xy+=.12*(vec2(n3(p*1.1),n3(p*1.1+6.))-.5); return M(b,1.,0.,vec3(0)); }
  if(i==2){ vec3 b=mix(vec3(.36,.13,.065),vec3(.24,.085,.05),n3(p*.14+3.)); b*=.65+.6*fbm(p*.4); float a=arch(p.xy); b*=.4+.6*smoothstep(0.,6.,a); n+=.14*(vec3(n3(p*1.1),n3(p*1.1+6.),0)-.5); return M(b,1.,0.,vec3(0)); }
  if(i==3) return M(vec3(.10,.08,.07),1.,0.,vec3(0));
  if(i==4){ vec2 c; brk(vec2(p.x+p.z,p.y),vec2(13.,5.),c); float fx=p.x+5.*(n3(vec3(p.x*.09,p.y*.07,1.))-.5); float top=68.+30.*exp(-pow((fx-36.)/15.,2.))*(.55+.75*n2(vec2(fx*.26,2.))); float fl=smoothstep(top,top-16.,p.y)*(.55+.45*n3(vec3(p.x*.22,p.y*.06,5.))); return M(vec3(.16,.075,.045)*(.7+.6*h2(c)),1.,0.,(vec3(2.1,.62,.07)*fl+vec3(1.3,1.0,.38)*pow(fl,5.)+vec3(.16,.035,.004))*step(p.z,-8.)); }
  if(i==5){ float t=fbm(p*.16); vec3 c=mix(vec3(.17,.145,.125),vec3(.27,.23,.20),t); float fl=smoothstep(.52,.75,fbm(p*.24+3.)+.15*n3(p*3.))*step(p.y,62.)*smoothstep(0.,14.,p.z); c=mix(c,vec3(.82,.76,.68),fl*.6); return M(c,.7,.03,vec3(0)); }
  if(i==6){ float g=n3(p*.5)+.4*n3(p*1.7)-.4; float h=smoothstep(.15,.7,g); return M(vec3(.03),1.,0.,vec3(3.,.62,.05)*h+vec3(2.,1.4,.3)*h*h*h); }
  if(i==7){ float g=smoothstep(.45,.7,fbm(p*.5)); return M(vec3(.05,.035,.028),1.,0.,vec3(2.6,.55,.04)*g); }
  if(i==8){ float k=floor((p.y+.3)/18.5); vec2 q=vec2(p.x*.05+k*7.,p.y*1.1+1.6*fb2(vec2(p.x*.035+k*5.,p.y*.10))); float g=fb2(q)*.75+.25*n2(vec2(p.x*.4,p.y*7.)); float l=.5+.5*sin(q.y*3.+6.*fb2(vec2(p.x*.02+k*3.,p.y*.12))); vec3 c=mix(vec3(.060,.030,.017),vec3(.125,.066,.036),g*.9+.2*l); c*=.9+.25*h1(k+2.); n.y+=.12*(g-.5); return M(c,.5,.035,vec3(0)); }
  if(i==9){ float g=fb2(vec2(p.x*.1,p.z*1.2)); vec3 c=mix(vec3(.50,.31,.16),vec3(.68,.46,.26),g); float fl=smoothstep(.5,.7,fbm(p*.4+9.)+.1*n3(p*3.)); c=mix(c,vec3(.88,.82,.73),fl*.7); return M(c,.7,.02,vec3(0)); }
  vec3 m=i==10?L1(p):i==11?L2(p):L3(p); float sc=i==10?smoothstep(1.,.3,min(abs(m.x+m.z*.35-3.),abs(m.x+m.z*.35+4.))):i==11?smoothstep(.95,.3,min(abs(m.x),abs(m.z))):smoothstep(.9,.3,abs(mod(m.x+m.z*1.2+3.5,7.)-3.5)); sc*=step(0.,m.y);
  return M(crust(p,m,n.y,sc),.6,.03,vec3(0));
}`;
/** Flour in the air, lit by the fire. */
function dust(g) {
  let s = 5; const R = () => (s = (s * 16807) % 2147483647) / 2147483647, N = () => (R() + R() + R() - 1.5) / 1.5;
  g.globalCompositeOperation = "lighter";
  for (let i = 0; i < 330; i++) { const x = 52 + N() * 52, y = 118 + N() * 34, r = 0.07 + 0.22 * R() ** 4, a = 0.15 + 0.5 * R(); g.fillStyle = `rgba(255,214,160,${a * Math.exp(-(((x - 50) / 46) ** 2 + ((y - 118) / 30) ** 2))})`; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
  const f = g.createRadialGradient(44, 122, 6, 44, 122, 62); f.addColorStop(0, "rgba(255,140,50,.20)"); f.addColorStop(0.5, "rgba(255,110,30,.07)"); f.addColorStop(1, "rgba(255,90,20,0)"); g.fillStyle = f; g.fillRect(-20, 50, 140, 140);
}
await trace("go-bhatti", SCENE, { exposure: 1.1, post: dust });
