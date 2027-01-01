// Art of the grand opening card "Nankhatai": cardamom biscuits in rows on creased brown paper, tied with baker's twine.
//   node scripts/render/bizcard/go-nankhatai.mjs [width=1080] [out] [samples]
// The empty places of the grid are where the card stamps its text.
import { relief } from "./go-mithai.kit.mjs";

const PAPER = `
float crease(vec2 p){ float h=0.; for(int i=0;i<9;i++){ float f=float(i); vec2 c=vec2(h1(f+1.)*100.,h1(f+20.)*200.); float a=h1(f+40.)*3.1416; float x=dot(p-c,vec2(cos(a),sin(a))); h+=(h1(f+60.)-.5)*.22*abs(x+2.*n2(p*.05+f)); } return h; }
void surf(vec2 p){
  // creased kraft paper
  float cr=crease(p); H=cr*.55+.10*fbm(p*.9)+.05*n2(p*7.); C=hx(0xcda474)*(.93+.12*fbm(p*.5)); C*=1.-.10*ss(.72,.9,n2(p*vec2(3.5,11.)))-.05*n2(p*9.); R=.88;
  // crumbs
  vec2 ci=floor(p/3.1); vec2 cq=fract(p/3.1)-.5-.6*(vec2(h2(ci),h2(ci+4.))-.5); if(h2(ci+9.)>.86){ float r=.03+.13*h2(ci+2.); float e=length(cq*vec2(1.,1.+h2(ci)))-r; if(e<0.){ H+=r*3.1*bev(e,r); C=vec3(.86,.62,.33); } }
}`;
const BISCUIT = `void surf(vec2 p){
  vec2 id=u.zw,q=p-u.xy; float s=h2(id+3.); q-=(vec2(h2(id),h2(id+1.))-.5)*1.1; q=rot(s*6.3)*q; float a=atan(q.y,q.x),l=length(q);
    float r=9.9+.45*s+.28*sin(a*3.+s*9.)+.18*sin(a*7.+s*20.)+.35*n2(q*.9+id*5.); float e=l-r;
    if(e<0.){ float t=clamp(l/r,0.,1.); float z=6.4*pow(1.-.95*t*t,.6)+.3;
      // cracks run out from the middle and widen to the edge
      float cn=9.+floor(s*4.); float ca=a*cn/6.2832+1.1*n2(vec2(l*.5,s*40.))+.9*(n2(vec2(a*2.5+9.,s*9.))-.5); float cd=abs(fract(ca)-.5)*6.2832/cn*l; float on2=step(.3,h1(floor(ca)+s*50.)); float wd=.05+.34*ss(.42,.95,t); float k=on2*ss(wd+.3,wd*.3,cd)*ss(.36,.6,t); z-=.85*k;
      float k2=ss(.16,.02,abs(n2(q*.62+id*9.)-.5))*ss(.4,.75,t)*.5; z-=.3*k2;
      z+=.34*(fbm(q*1.5+id*7.)-.4)+.10*n2(q*6.); H+=z;
      vec3 top=vec3(.93,.74,.46),edge=vec3(.72,.42,.17); C=mix(top,edge,ss(.55,1.02,t+.25*(fbm(q*.45+id*3.)-.4))); C=mix(C,vec3(.97,.83,.60),max(k,k2)*.6*ss(1.,.8,t)); C*=.93+.12*n2(q*4.); R=.78;
      if(l<4.4){ // pressed middle with pistachio and cardamom
        H-=.95*ss(4.2,1.,l); for(int i=0;i<11;i++){ float f=float(i); vec2 c=(vec2(h1(f+s*70.),h1(f+s*31.+5.))-.5)*5.2; vec2 v=rot(h1(f+s*12.)*6.3)*(q-c); float b=bx(v,vec2(1.15-.5*h1(f),.5-.2*h1(f+8.)),.28); if(b<0.){ H+=.85*bev(b,.35); C=mix(vec3(.47,.58,.17),vec3(.72,.74,.34),h1(f+s*3.)); if(i>8){ C=vec3(.20,.13,.08); } R=.6; } } } }
}`;
const TWINE = `
void twine(vec2 p,float d,float al,float w){ if(d>w) return; float z=sqrt(max(0.,1.-d*d/(w*w))); float tw=sin(al*5.2+d*3.); H+=w*(.8+z*1.1)+.12*tw; float red=step(.0,sin(al*1.3+d*1.2)); C=mix(vec3(.94,.90,.82),vec3(.70,.14,.12),red)*(.86+.14*tw); R=.9; }
void surf(vec2 p){
  // baker's twine: two turns across the parcel, tied in a bow
  float y1=123.2+.5*sin(p.x*.07+1.),y2=y1+1.15+.25*sin(p.x*.13); twine(p,abs(p.y-y1),p.x,.52); twine(p,abs(p.y-y2),p.x+2.,.52);
  for(int k=0;k<4;k++){ float best=9.,al=0.,lz=0.; vec2 pr=vec2(0); float len=0.; for(int i=0;i<=40;i++){ float t=float(i)/40.; vec2 c; float s=mod(float(k),2.)*2.-1.;
      if(k<2){ float a=t*6.2832; c=vec2(s*(sin(a*.5)*(7.6+float(k))),-sin(a)*(3.4)+s*sin(a*.5)*1.3-1.2*sin(a*.5)); } else c=vec2(s*(t*7.5+1.2*sin(t*5.)),t*(7.5+2.*float(k-2))+.9*sin(t*6.+float(k)));
      c+=vec2(76.,123.9); if(i>0){ float d=seg(p,pr,c); if(d<best){ best=d; al=len; } len+=length(c-pr); } pr=c; } if(best<.55){ H+=.5; twine(p,best,al,.55); } }
  float kn=length((p-vec2(76.,123.8))*vec2(1.,1.15))-1.35; if(kn<0.){ H=max(H,1.8+1.1*bev(kn,1.)); float s=step(0.,sin((p.x+p.y)*3.4)); C=mix(vec3(.94,.90,.82),vec3(.70,.14,.12),s); R=.9; }
}`;
// 4 to a row; the places left out hold the stamps.
const at = [];
for (let y = -1; y < 9; y++) for (let x = 0; x < 4; x++) if (y < 1 || y > 6 || (y < 3 && x > 2) || (y > 2 && y < 5 && x < 1)) { const c = [2.8 + 23.6 * (x + 0.5), 6.4 + 23.4 * (y + 0.5)]; at.push([c[0] - 13, c[1] - 13, c[0] + 13, c[1] + 13, [...c, x, y]]); }
await relief("go-nankhatai", [PAPER, { glsl: BISCUIT, at }, { glsl: TWINE, at: [[0, 110, 100, 142]] }], { N: 36, quality: 66 });
