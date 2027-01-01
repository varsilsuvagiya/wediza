// Art of the birth card "Jhablu": four hand-knitted baby clothes, folded and piled, seen from above; wooden buttons and a small wooden car.
//   node scripts/render/birthcard/bb-jhablu.mjs [width=1080] [out] [samples]
import { readFileSync } from "node:fs";
import sharp from "sharp";
import { LOOK, relief } from "./bb-neelambar.kit.mjs";
const look = LOOK.replace("LCOL=vec3(1.0,.93,.82)", "LCOL=vec3(1.22,1.12,.98)").replace("normalize(vec3(-.62,-.62,.85))", "normalize(vec3(-.66,-.60,.62))").replace("LSOFT .16", "LSOFT .13");
const knit = `
// one leg of a knitted stitch: a plump twisted yarn from a to b; x = height, y = place in the twist
vec2 leg(vec2 p,vec2 a,vec2 b,float r){ vec2 q=p-a,d=b-a; float L=length(d),t=dot(q,d)/(L*L); float s=(q.x*d.y-q.y*d.x)/L; float u=clamp(t,0.,1.); float e=length(q-d*u)/r; if(e>1.) return vec2(-1.,0.); return vec2(sqrt(1.-e*e),t*L*1.5+s*1.3); }
// stockinette in cells w x h: V over V. returns height 0..1, fibre pattern
vec2 stock(vec2 p,float w,float h){ vec2 best=vec2(-1.,0.); float c=floor(p.x/w); float x=p.x-(c+.5)*w; float j=floor(p.y/h); for(int k=-1;k<=2;k++){ float y=p.y-(j+float(k))*h; for(int s=0;s<2;s++){ float g=s==0?-1.:1.; vec2 l=leg(vec2(x,y),vec2(g*w*.13,h*.62),vec2(g*w*.33,-h*.62),w*.215); l.x+=.10*(y/h); if(l.x>best.x) best=l; } } return best; }
// purl side: rows of little bumps
vec2 purl(vec2 p,float w,float h){ vec2 best=vec2(-1.,0.); float j=floor(p.y/h); for(int k=-1;k<=1;k++){ float r=j+float(k); float y=p.y-(r+.5)*h; float c=floor(p.x/w+.5*mod(r,2.)); for(int i=-1;i<=1;i++){ float x=p.x-(c+float(i)+.5-.5*mod(r,2.))*w; vec2 l=leg(vec2(x,y),vec2(-w*.34,h*.16),vec2(w*.34,-h*.02),h*.42); if(l.x>best.x) best=l; } } return best; }
float fold(float d,float w){ return bev(-d,w); } // d > 0 is inside the garment
void wool(vec2 l,vec3 c,float base,float amp,vec2 p){ float fib=.5+.5*sin(l.y*6.28*1.35); float fz=n2(p*9.)+n2(p*21.); H=base+amp*max(l.x,-.15)+.06*fib*step(0.,l.x)+.07*(fz-1.); C=c*(.80+.16*fib+.12*(fz-1.))*(l.x<0.?.62:1.); R=.92; K=0.; E=vec3(0); }
`;
const scene = `${knit}
void surf(vec2 p){
  float wob=.9*sin(p.x*.06+1.)+.4*sin(p.x*.17); vec2 q; 
  // 4: bottom of the pile, ribbed cream wrap
  { q=p*vec2(1.,1.)+vec2(.6*n2(p*.08),.6*n2(p*.08+4.)); float col=mod(floor(q.x/2.3),4.); vec2 l=stock(q,2.3,2.0); float rb=col<2.?1.:0.; float rx=fract(q.x/9.2)*4.; float dip=ss(1.75,2.25,rx)-ss(3.75,4.,rx)+ss(.25,.0,rx)*0.; wool(l,hx(0xEFE8DA),1.2+.9*fbm(p*.05)-1.1*dip,.85,p); }
  // 3: sage cardigan, moss stitch
  float e3=156.+wob-p.y; if(e3>0.){ q=p+vec2(.7*n2(p*.07+2.),.5*n2(p*.07+7.)); vec2 l=purl(q,2.5,1.75); wool(l,hx(0xA9B89E),4.2+2.4*fold(e3,4.)+.9*fbm(p*.045+3.),.75,p);
    float b=p.x-19.-.5*sin(p.y*.09); if(b<0.){ float s=ss(0.,-1.6,b); vec2 m=stock(vec2(p.y,p.x*1.02)+vec2(0.,.4*n2(p*.1)),2.1,1.8); wool(m,hx(0xA2B296),4.9+2.4*fold(e3,4.)+1.1*s+.6*fbm(p*.05+3.),.75,p); } }
  // 2: mustard jumper, plain knit
  float e2=108.+.8*sin(p.x*.05+3.)-p.y; if(e2>0.){ q=p+vec2(.9*n2(p*.06+5.),.7*n2(p*.06+1.)); float y=e2<9.?1.:0.; vec2 l=stock(q,2.45,2.05); float rx=fract(q.x/4.9); float dip=e2<11.?.8*ss(.42,.5,rx)*(1.-ss(.92,1.,rx))*ss(11.,10.,e2):0.; wool(l,hx(0xD09330),8.0+2.6*fold(e2,4.2)+1.0*fbm(p*.045+6.)-dip-.35*exp(-pow((e2-11.)/.8,2.)),.85,p); }
  // 1: teal coat on top, with two cables
  float e1=47.+.9*sin(p.x*.055)-p.y; if(e1>0.){ q=p+vec2(.6*n2(p*.07+8.),.5*n2(p*.07)); vec3 tl=hx(0x47707F); vec2 l=purl(q,2.5,1.8); float base=11.6+2.6*fold(e1,4.2)+.9*fbm(p*.045+9.); wool(l,tl*.93,base-.3,.6,p);
    for(int i=0;i<5;i++){ float cx=10.+20.*float(i); float x=q.x-cx; if(abs(x)<6.2){ float ph=q.y*.2618+float(i)*1.3; float bz=-9.; vec2 bl=vec2(-1.,0.); 
        for(int s=0;s<2;s++){ float g=s==0?1.:-1.; float cc=g*2.35*sin(ph), z=g*cos(ph*1.)*1.0; float dx=(x-cc)/2.5; if(abs(dx)<1.){ float sl=g*2.35*.2618*cos(ph); vec2 m=stock(vec2(dx*2.3+4.6+2.3,q.y+dx*sl*0.),2.3,1.9); float zz=z+1.7*sqrt(1.-dx*dx); if(zz>bz&&m.x>-.5){ bz=zz; bl=m; } } }
        if(bz>-5.) wool(bl,tl*1.06,base+.7+bz,.7,p); for(int s=0;s<2;s++){ float g=s==0?1.:-1.; if(abs(x-g*5.4)<.95){ vec2 m=stock(vec2((x-g*5.4)+1.0,q.y),2.0,1.8); if(m.x>0.) wool(m,tl,base+.3,.8,p); } } } } }
  // wooden buttons on the cardigan's band
  for(int i=0;i<3;i++){ vec2 b=p-vec2(9.5+.4*float(i),117.+13.*float(i)); float r=length(b), d=r-3.9; if(d<0.){ float g=fbm(rot(.5+float(i))*b*vec2(.5,3.)+float(i)*9.); H=9.2+1.7*bev(d,1.1)-.5*ss(.35,-.35,r-2.5); C=mix(hx(0x8a5a33),hx(0xc08a55),g*1.25); R=.38; K=0.; vec2 h=abs(b)-vec2(.85); float hl=length(h)-.42; if(hl<0.){ H-=1.6; C*=.25; } float th=min(seg(b,vec2(-.85,-.85),vec2(.85,.85)),seg(b,vec2(.85,-.85),vec2(-.85,.85)))-.22; if(th<0.){ H=max(H,11.2+.3*bev(th,.2)); C=hx(0xefe6d2); R=.9; } } }
  // the car
  { vec2 c=rot(-.42)*(p-vec2(23.,176.)); float g=fbm(c*vec2(.22,2.6)+4.), g2=n2(c*vec2(.5,9.)); vec3 wd=mix(hx(0xb9854f),hx(0xe2b67e),g*1.2)*(.92+.14*g2);
    for(int i=0;i<4;i++){ vec2 w=vec2(i<2?-6.4:6.6,mod(float(i),2.)<.5?-6.2:6.2); float d=bx(c-w,vec2(2.9,1.5),1.); if(d<0.){ H=7.6+1.8*bev(d,1.1); C=mix(hx(0x5b3a24),hx(0x7c5233),fbm(c*vec2(3.,.5))); R=.45; K=0.; } }
    float wv=5.1-.35*cos(c.x*.5); float d=bx(c,vec2(12.,wv),3.6); if(d<0.){ H=10.6+2.6*bev(d,1.9); C=wd; R=.42; K=0.; float cb=bx(c+vec2(1.2,0.),vec2(5.0,3.9),1.9); if(cb<0.){ H=13.2+2.5*bev(cb,1.3); C=wd*1.05; float wn=min(bx(c+vec2(1.2,0.)-vec2(3.3,0.),vec2(.75,2.5),.4),bx(c+vec2(1.2,0.)+vec2(3.2,0.),vec2(.65,2.3),.4)); if(wn<0.){ C=hx(0x47707F)*.9; R=.3; H-=.35; } }
      for(int s=0;s<2;s++){ float l=length(c-vec2(10.3,s==0?-2.6:2.6))-.85; if(l<0.){ H+=.5*bev(l,.6); C=hx(0xe7c05a); R=.3; } } float st=abs(abs(c.y)-.0)-.5; if(st<0.&&cb>0.){ C=mix(C,hx(0xc9503a),.88); } } }
}`;
await relief("bb-jhablu", scene, { look, expo: 1.0, N: 48, quality: 97 });
if (!process.argv[3]) { // a knitted texture is heavy: a breath of softness first, then a stronger compression
  const f = "public/templates/birthcard/bb-jhablu/scene.webp", i = await sharp(readFileSync(f)).blur(0.6).webp({ quality: 25, effort: 6, smartSubsample: true }).toFile(f);
  console.log(f, Math.round(i.size / 1024) + " KB");
}
