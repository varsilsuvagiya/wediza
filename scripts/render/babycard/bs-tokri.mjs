// Art of the baby shower card "Tokri": a cane basket from above, lined with leaves and a folded quilt, still empty and waiting.
//   node scripts/render/babycard/bs-tokri.mjs [width=860] [samples=44] [out=public/templates/babycard/bs-tokri/scene.webp]
// Path-traced with the kit in bs-achaar.mjs. The camera looks straight down: x right, y up the card, z towards the eye.
import { args, render } from "./bs-achaar.mjs";

const SCENE = `
#define EPS .025
#define FAR 700.
#define BOUNCES 4
const vec3 SUN=normalize(vec3(-.62,.55,.72)); const float SUNR=.10; const vec3 SUNC=vec3(1.75,1.58,1.28);
const vec2 C=vec2(56,146), E=vec2(39,43);
void cam(vec2 p,out vec3 ro,out vec3 rd){ ro=vec3(50,120,420); rd=normalize(vec3(p,0)-ro); }
float gobo(vec3 p,vec3 l){ vec3 q=p+l*((60.-p.z)/l.z); return 1.-.28*smoothstep(.42,.64,fbm(vec3(q.xy*.042,3.)))*smoothstep(20.,0.,p.z-2.); } // soft tree shade on the cloth
vec3 sky(vec3 d,int b){ return vec3(.52,.55,.58)*(.55+.55*max(d.z,0.)); }
// ring space of the oval: angle-length along the rim, signed distance outwards
vec2 ring(vec2 p){ vec2 q=(p-C)/E; float a=atan(q.y,q.x), k=length(q); float d=(k-1.)*length(p-C)/max(k,.01); return vec2(a,d); }
float quiltH(vec2 q){ // puffed squares between the stitches
  vec2 g=q*mat2(.7071,-.7071,.7071,.7071)/7.6; vec2 f=abs(fract(g)-.5); float e=.5-max(f.x,f.y); return 1.5*(1.-exp(-e*9.)); }
vec2 qs(vec2 p){ p-=C+vec2(0,-1); return rot(.16)*p; }
// Leaves tucked between quilt and wall, their tips hanging over the rim
vec4 LV(int i){ float f=float(i); float a=f*.5236+.35*h1(f+4.); return vec4(a,(.5+.5*h1(f+9.))*5.+18.,6.6+1.8*h1(f+2.),h1(f+7.)); }
vec3 lq(vec3 p,int i){ vec4 v=LV(i); vec2 o=C+E*vec2(cos(v.x),sin(v.x))*.77; p.xy-=o; float a=atan(sin(v.x)*E.y,cos(v.x)*E.x)+(v.w-.5)*1.3; p.xy*=rot(-a); p.xy=vec2(p.x,p.y); return p; }
float leafD(vec3 p,int i){ vec4 v=LV(i); p=lq(p,i); float L=v.y,t=clamp(p.x/L,0.,1.); float hw=v.z*pow(sin(3.1416*pow(t,.68)),.9)*(1.15-.4*t)+.01; float z=11.6+1.2*float(i%2)+12.5*sin(t*1.9)-4.*t*t+.045*p.y*p.y; float vein=abs(p.y)<.28?.18:-.10*smoothstep(.55,.95,sin((p.x-abs(p.y)*.9)*1.5)); return max(max(abs(p.z-z-vein)-.13,abs(p.y)-hw),max(-p.x,p.x-L))*.5; }
float map(vec3 p){
  float d=p.z-1.5*n3(vec3(p.x*.035+p.y*.02,p.y*.045,1.))-.5*n3(vec3(p.xy*.11,2.)); d=min(d,p.z+3.)*.8; id=1;
  if(p.z>36.) return min(d,p.z-31.);
  vec2 r=ring(p.xy); if(r.y>26.) return min(d,r.y-20.);
  float s=r.x*41., w=p.z;
  // coiled wall: three stacked cane coils, each wound over with flat strips
  for(int i=0;i<3;i++){ float z=3.+float(i)*4.6, R=2.75, o=float(i)*.9-1.; vec2 q=vec2(r.y-o,w-z); float c=atan(q.y,q.x), u=s*1.15+c*.9+float(i)*1.9; float k=length(q)-R-.34*sqrt(abs(sin(u))); U(d,k*.72,i==0?3:4); }
  // braided rim: two strands round each other
  { float u=s*.62; vec2 q=vec2(r.y-1.7,w-17.1); for(int j=0;j<3;j++){ float h=u+float(j)*2.0944; vec2 o=vec2(1.9*sin(h),1.05*sin(h*2.)); float st=abs(sin((r.y*1.6+s*.9+float(j))*2.4)); U(d,(length((q-o)*vec2(1.,1.15))-1.25-.10*st)*.62,5); } }
  // quilt inside: soft cushion, its edge turned up, with a fold across the top
  if(r.y<2.){ vec2 q=qs(p.xy); float k=clamp(-r.y/37.,0.,1.); float z=4.5+5.5*smoothstep(0.,.35,k)-3.2*smoothstep(.25,1.,k)+quiltH(q)+.8*n3(vec3(q*.09,4.)); U(d,max(w-z,r.y+2.4)*.5,6);
    vec2 f=rot(-.10)*(p.xy-C-vec2(1.,19.)); float ed=f.y+1.2*sin(f.x*.13+.6)+.5*sin(f.x*.31); float in_=r.y+4.6+1.*sin(s*.35); float fz=z-quiltH(q)+1.2+2.3*smoothstep(0.,5.,ed)+.9*n3(vec3(f*.16,8.))*1.3+.35*sin(f.x*.5+2.*sin(f.y*.2)); float b=max(w-fz,max(-ed,in_)); U(d,(length(max(vec2(max(-ed,in_)+1.3,w-fz+1.3),0.))-1.3+min(max(max(-ed,in_)+1.3,w-fz+1.3),0.))*.5,7); }
  for(int i=0;i<12;i++) if(i!=3) U(d,leafD(p,i),8+i);
  return d;
}
M mat(int i,vec3 p,inout vec3 n){
  if(i==1||i==2){ float w=sin(p.x*9.)*sin(p.y*9.); float sl=n3(vec3(p.x*.6,p.y*7.,1))+n3(vec3(p.x*7.,p.y*.6,5)); n.xy+=.05*vec2(cos(p.x*9.),cos(p.y*9.)); return M(vec3(.875,.855,.72)*(.93+.05*w+.05*sl),1.,0.,vec3(0)); }
  if(i>=3&&i<=5){ float g=n3(vec3(p.xy*.5,p.z))*.6+.4*n3(p*3.); vec3 c=mix(vec3(.47,.255,.10),vec3(.74,.48,.22),g); if(i==5) c*=vec3(.86,.78,.68); return M(c,.42,.035,vec3(0)); }
  if(i==6){ vec2 q=qs(p.xy); vec2 g=q*mat2(.7071,-.7071,.7071,.7071)/7.6, f=fract(g)-.5, e=.5-abs(f); float al=min(e.x,e.y)*7.6; float run=(e.x<e.y?f.y:f.x)*7.6; float st=smoothstep(.20,.12,al)*step(.35,fract(run*.9)); // running stitch in the seams
    vec2 m=floor(g); vec2 k=f*7.6; float a=atan(k.y,k.x), rr=length(k); float fl=smoothstep(.08,-.08,rr-1.15-.55*abs(cos(a*2.5))); float ce=smoothstep(.1,-.1,rr-.42); bool on=mod(m.x+m.y,2.)<.5; vec3 c=vec3(.93,.885,.78); if(on){ c=mix(c,vec3(.70,.28,.27),fl*.9); c=mix(c,vec3(.82,.56,.16),ce); } else { float lf=smoothstep(.1,-.1,length(k*vec2(1.,.45))-.55); float l2=smoothstep(.1,-.1,length((rot(1.57)*k)*vec2(1.,.45))-.55); c=mix(c,vec3(.30,.38,.13),max(lf,l2)*.75); } c=mix(c,vec3(.62,.30,.24),st*.85); return M(c*(.95+.06*n3(p*4.)),1.,0.,vec3(0)); }
  if(i==7){ vec2 f=rot(-.10)*(p.xy-C-vec2(1.,19.)); float ed=f.y+1.2*sin(f.x*.13+.6)+.5*sin(f.x*.31); vec3 c=vec3(.70,.32,.30); vec2 b=mod(f+vec2(0,2.6*mod(floor(f.x/5.2),2.)*.5),5.2)-2.6; float bu=smoothstep(.1,-.1,length(b)-.62); c=mix(c,vec3(.93,.86,.74),bu*.85); float bd=smoothstep(.1,-.1,abs(ed-1.9)-.9); c=mix(c,vec3(.92,.86,.73),bd); c=mix(c,vec3(.33,.40,.15),smoothstep(.1,-.1,abs(ed-1.9)-.22)*step(.4,fract(f.x*.55))); return M(c*(.94+.08*n3(p*4.)),1.,0.,vec3(0)); }
  int j=i-8; vec3 q=lq(p,j); vec4 v=LV(j); float ve=smoothstep(.26,.08,abs(q.y))+.35*smoothstep(.8,1.,sin((q.x-abs(q.y)*.9)*1.5)); vec3 c=mix(vec3(.085,.17,.045),vec3(.20,.31,.085),v.w*.7+.5*n3(p*.25)); c=mix(c,vec3(.42,.50,.22),ve*.6); return M(c,.45,.04,vec3(0));
}`;
await render("bs-tokri", SCENE, { ...args(process.argv.slice(2)), exposure: 0.72 });
