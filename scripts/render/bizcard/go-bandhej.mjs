// Art of the grand opening card "Bandhej": a tie-dyed saree hung in the doorway and drawn to both sides.
//   node scripts/render/bizcard/go-bandhej.mjs [width=1080] [out] [samples]
import { LOOK, relief } from "./go-mithai.kit.mjs";

const WALL = `void surf(vec2 p){ H=0.; float n=fbm(p*.05),m=fbm(p*.9); C=mix(hx(0xf7e9cf),hx(0xf1dcb8),n*1.2)*(.985+.03*m); R=.95; H=.25*n+.05*m; }`;
// u.x = side (0 left, 1 right), u.y = how many pleats. The pleats keep the cloth's real size on their faces, so the dots stay round.
const DRAPE = `
float hem(float y,float side){ float t=y/200.; float L=mix(66.,15.,1.-pow(1.-ss(-.14,.50,t),1.25)); L+=10.*ss(.62,1.,t); float Rr=mix(37.,10.5,1.-pow(1.-ss(-.15,.42,t),1.2)); Rr+=12.*ss(.55,1.05,t); return side<.5?L:Rr; }
float dotp(vec2 q,float r){ vec2 a=abs(q); return pow(pow(a.x,3.)+pow(a.y,3.),1./3.)-r; }
float ring(vec2 q,float r,float n){ float a=atan(q.y,q.x),s=6.2832/n; a=mod(a+s*.5,s)-s*.5; float l=length(q); return dotp(vec2(l*cos(a)-r,l*sin(a)),.26); }
void tie(float d,vec3 c){ float in_=ss(.07,-.07,d); C=mix(C,c,in_); C=mix(C,hx(0x8e1030),ss(.05,-.05,d+.20)*.9); H+=.26*in_*(1.-ss(.06,.0,abs(d+.02))*.3); }
void surf(vec2 p){
  float side=u.x; float x=side<.5?p.x:100.-p.x; float N=u.y; float y=p.y; float e=hem(y,side)+.7*sin(y*.09+side*2.)+.5*sin(y*.23+side); if(x>e) return;
  float s=x/e; float ph=s*N+.35*sin(y*.021+s*3.+side)+.22*sin(y*.05+s*7.)+.5*(n2(vec2(s*3.,y*.03))-.5); float k=floor(ph),f=fract(ph); float wd=e/N; // one pleat is wd wide
  float edge=e-x,zone=edge/clamp(e/42.,.45,1.);
  float pf=mix(pow(sin(f*3.1416),.62),.8,ss(6.,2.,zone)); float deep=clamp(wd*.95,1.4,4.6); float h=1.2+deep*pf*(.8+.35*h1(k+side*9.))+.35*sin(y*.12+k*2.)*pf; h+=.5*(n2(vec2(ph*2.,y*.12))-.5)+1.6*s;
  h*=ss(0.,.55,edge)*.35+.65; H=h;
  vec2 q=vec2((f-.5)*wd*1.18+k*7.3,y+.9*sin(f*3.1)+k*3.7);
  vec3 red=mix(hx(0xb5123a),hx(0x8b0f34),.5+.5*sin(k*2.4)); C=red*(.9+.16*n2(q*.5)); R=.5;
  if(zone<9.5){ // border: green silk with zari temples, then a solid zari edge
    vec2 b=vec2(zone,y); float z=0.; C=hx(0x14583f)*(.9+.15*n2(q*.6));
    if(zone<2.3){ z=1.; C=hx(0xe0aa48)*(.86+.2*sin(y*9.)*.5+.12*sin(zone*14.)); H+=.10*sin(y*9.); }
    else if(zone<3.1) C=hx(0x8b0f34);
    else { float u1=mod(y,4.6)-2.3; float tri=(b.x-3.1)-(5.2-abs(u1)*2.3)*.95; z=ss(.12,-.12,tri)*(1.-ss(.1,-.1,abs(tri+1.1)-.18)); float st=ss(.12,-.12,abs(b.x-8.9)-.22); float fl=length(vec2(u1+2.3-4.6*step(0.,u1),b.x-6.8))-.5; z=max(z,max(st,ss(.1,-.1,fl))); C=mix(C,hx(0xe6b04c)*(.85+.22*sin(y*9.+b.x*9.)),z); H+=.12*z; }
    K=z*.85; R=mix(.5,.36,z); }
  else {
    vec2 c=vec2(11.5,13.); float row=floor(q.y/c.y); vec2 g=vec2(mod(q.x+row*c.x*.5,c.x)-c.x*.5,mod(q.y,c.y)-c.y*.5); vec3 wh=hx(0xfff3da),ye=hx(0xffc23d);
    float d1=ring(g,4.5,24.),d2=ring(g,3.3,18.),d3=min(ring(g,1.9,8.),dotp(g,.34)),d4=ring(g,1.05,5.); tie(d1,wh); tie(d2,ye); tie(d3,wh); tie(d4,ye);
    vec2 g2=vec2(mod(q.x+row*c.x*.5+c.x*.5,c.x)-c.x*.5,g.y); vec2 cl=vec2(mod(g2.x+.55,1.1)-.55,mod(g2.y+.55,1.1)-.55); if(abs(g2.x)+abs(g2.y)<2.3) tie(dotp(cl,.26),wh);
    vec2 g3=vec2(mod(q.x,1.45)-.725,mod(q.y+c.y*.5,c.y)-c.y*.5); tie(dotp(g3,.22),ye); }
  C*=.80+.25*pf; H+=.035*sin(p.x*19.)*sin(p.y*19.);
  // soft cast of the cloth on itself deep in the folds
  C*=mix(.55,1.,ss(0.,.28,min(f,1.-f)*min(1.,wd*.35)+.06+ss(6.,2.,zone))); }`;
await relief("go-bandhej", [WALL, { glsl: DRAPE, at: [[50, 0, 100, 200, [1, 6]], [0, 0, 72, 200, [0, 8]]] }], { N: 30, quality: 70, look: LOOK.replace("-.62,-.62,.85", "-.3,-.75,.85") });
