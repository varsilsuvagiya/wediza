// Art of the eCard "Gulabi": a rose-gold hand mirror on pink handmade paper, garden rose and petals.
//   node scripts/render/ecard/ec-gulabi.mjs [width=1080] [samples=96] [out=public/templates/ecard/ec-gulabi/scene.webp]
// Pass 1 writes one height map (card units, card = 100 x 200) with a material per pixel; pass 2 traces light over it
// in WebGL: one shadow ray and one bounce per sample. The mirror axis and sizes below are repeated in card.css.
import { chromium } from "playwright-core";
import sharp from "sharp";

const W = Number(process.argv[2] ?? 1080), SPP = Number(process.argv[3] ?? 96);
const OUT = process.argv[4] ?? "public/templates/ecard/ec-gulabi/scene.webp";

const common = `#version 300 es
precision highp float; precision highp int;
const float PI=3.14159265;
float h1(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
float vn(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y); }
float fbm(vec2 p){ float a=0., w=.5; for(int i=0;i<5;i++){ a+=w*vn(p); p=mat2(1.6,1.2,-1.2,1.6)*p; w*=.5; } return a; }
mat2 rot(float a){ float c=cos(a), s=sin(a); return mat2(c,s,-s,c); }
const vec2 C=vec2(42.,44.); const float TILT=.4712; // 27 degrees
const vec2 GL=vec2(26.5,31.5);                      // glass half axes
vec2 local(vec2 p){ p-=C; float c=cos(TILT), s=sin(TILT); return vec2(c*p.x-s*p.y, s*p.x+c*p.y); }
float ell(vec2 p, vec2 r){ float a=length(p/r), b=length(p/(r*r)); return b<1e-5? -min(r.x,r.y) : a*(a-1.)/b; }
`;
const heightFrag = common + `
uniform vec2 res; uniform vec2 off; layout(location=0) out float oh; layout(location=1) out vec4 om;
float H; vec4 M; // M: material/8, tint, cavity, extra
void put(float h, float m, float t){ if(h>H){ H=h; M=vec4(m/8.,t,0.,0.); } }
float dome(float d, float r){ return sqrt(max(0., r*r-d*d)); }
float sst(float a, float b, float x){ return smoothstep(a,b,x); }
float smx(float a, float b, float k){ float h=max(k-abs(a-b),0.)/k; return max(a,b)+h*h*k*.25; }
// Rose: rings of overlapping cupped petals with turned rims. Returns height 0..1 (x), petal tint (y), inside (z).
vec3 rose(vec2 p, float seed, int rings, float wob){
  vec3 o=vec3(0.); float ang=atan(p.y,p.x), L=length(p);
  for(int k=0;k<rings;k++){
    float f=float(k)/float(rings), R=mix(.66,.10,pow(f,.85)), sz=mix(.47,.20,pow(f,.9)); int n= k<2?6:(k<5?5:4);
    for(int j=0;j<n;j++){
      float r1=h1(vec2(seed+float(k)*7.3,float(j)*3.1)), r2=h1(vec2(seed+float(k)*2.7+40.,float(j)*5.9));
      float a=(float(j)+.5*float(k)+(r1-.5)*.5)*6.2832/float(n)+float(k)*1.9+seed;
      vec2 c=vec2(cos(a),sin(a)), q=p-c*R*(1.+.12*(r2-.5)); vec2 l=vec2(dot(q,c),dot(q,vec2(-c.y,c.x)));
      float s=sz*(1.+.16*(r2-.5)); float w=1.+wob*(.06*sin(atan(l.y,l.x)*5.+r1*20.)+.03*sin(atan(l.y,l.x)*11.+r2*30.));
      float e=length(l/vec2(s*.92,s*1.22))/w; if(e>1.) continue;
      float rim=smoothstep(.55,1.,e), roll=1.-smoothstep(.90,1.,e);
      float h=.16+.66*f + .20*smoothstep(-s,s,l.x)*mix(1.,.5,f) + .07*rim*roll - .05*(1.-e*e) + .018*float(j)/float(n);
      h-=.10*(1.-roll); h+=.006*sin(l.y/s*26.+r1*9.)*smoothstep(1.,.2,e)*wob;
      if(h>o.x) o=vec3(h, .25+.5*r1*.6+.35*smoothstep(-s,s,l.x), 1.);
    }
  }
  // bud: a tight spiral
  if(L<.17){ float sp=fract(ang/6.2832+L*11.); float h=.84+.07*smoothstep(0.,.35,sp)*(1.-smoothstep(.72,1.,sp))-.25*L; if(h>o.x) o=vec3(h,.3+.4*sp,1.); }
  return o;
}
// Garden rose seen from above: nested shells, each petal a wall that rises to a rolled rim. Height, tint, inside.
vec3 bloom(vec2 p, float seed){
  vec3 o=vec3(0.);
  for(int k=0;k<8;k++){
    float f=float(k)/7.; float R=k==0?.80:k==1?.66:k==2?.52:k==3?.40:k==4?.30:k==5?.21:k==6?.135:.07;
    float top=mix(.20,.98,pow(f,.62)), Wd=mix(.95,2.1,f), roll=mix(.26,.34,f); int n=k<2?5:(k<4?4:(k<7?3:1));
    for(int j=0;j<n;j++){
      float r1=h1(vec2(seed+float(k)*7.3,float(j)*3.1)), r2=h1(vec2(seed+float(k)*2.7+40.,float(j)*5.9));
      float a=(float(j)+(r1-.5)*.4)*6.2832/float(n)+float(k)*2.4+seed; vec2 dir=vec2(cos(a),sin(a));
      vec2 q=p-dir*R*mix(.30,.12,f); float L=length(q), d=mod(atan(q.y,q.x)-a+PI,2.*PI)-PI; float w=Wd*(1.05+.2*r2), t=d/w; if(abs(t)>1.) continue;
      float rr=R*mix(.84,1.,f)*(1.+.14*(r2-.5))*(1.-.30*t*t+.07*t)*(1.+.07*exp(-t*t*14.)*(1.-f)+.022*sin(d*5.+r1*30.)*(1.-f));
      float x=L/rr; if(x>1.+roll) continue;
      float h=top+.07*t-.10*pow(abs(t),3.)+.05*(r1-.5)*(1.-f);
      if(x<1.) h-=mix(.30,.62,f)*pow(1.-x,1.1); else h-=mix(.17,.13,f)*pow((x-1.)/roll,2.2);
      if(h>o.x) o=vec3(h, clamp(smoothstep(.35,1.08,x)*(.72+.3*r2)-.12*f-.10*pow(abs(t),4.),0.,1.),1.);
    }
  }
  float L0=length(p); if(L0<.10){ float h=.93-3.*L0*L0+.05*smoothstep(0.,.5,fract(atan(p.y,p.x)/6.2832+L0*16.)); if(h>o.x) o=vec3(h,.35,1.); }
  return o;
}
// Leaf with midrib and side veins: tip at +x. 0..1
float leaf(vec2 p, float len, float wd, float veins){
  float t=p.x/len; if(t<0.||t>1.) return 0.; float w=wd*pow(sin(PI*pow(t,.72)),.9)*(1.+.05*sin(t*40.)*veins); float e=abs(p.y)/max(w,1e-3); if(e>1.) return 0.;
  float h=sqrt(1.-e*e*.96); h-=.22*exp(-pow(p.y/(wd*.09),2.)); h-=.13*veins*pow(.5+.5*sin((t*9.-e*1.3)*6.2832),6.)*(1.-.4*e); return max(h,.02);
}
void metal(vec2 q, float base){
  vec2 O=GL; float d=ell(q,O); float th=atan(q.y/O.y,q.x/O.x);
  float kk=.085; float s=th-kk*sin(2.*th); // about even steps along the rim
  float v=q.y, u=q.x;
  // ---- handle first
  float hw=0., hb=base;
  if(v>36.&&v<121.){
    float belly=12.2*pow(max(0.,sin(PI*clamp((v-52.5)/51.,0.,1.))),.62);
    float neck=3.5+4.5*exp(-pow((v-40.)/4.2,2.)); float tail=3.1;
    hw= v<56. ? smx(neck,belly,2.5) : (v>100.? smx(tail,belly,2.5):max(belly,3.));
    if(v>108.) hw=0.;
    float e=abs(u)/max(hw,.01);
    if(e<1.){
      float h=base+2.3*pow(1.-pow(e,2.6),.5);
      float pd=ell(vec2(u,v-78.5),vec2(8.9,17.6));
      float ang=atan((v-78.5)/17.6,u/8.9);
      float gad=smoothstep(.5,1.1,pd)*(1.-smoothstep(.80,1.,e))*step(53.,v)*step(v,104.);
      // gadroon ribs round the plate, leaning like cut leaves
      float rb=abs(sin(ang*17.+pd*.55)); h+=gad*.62*pow(rb,.7)-gad*.22;
      // acanthus above and below the plate
      float flute=1.-gad; if(v<53.||v>104.) h+=.3*abs(cos(u*2.1))*(1.-e);
      if(pd<.35) h=base+2.02-.12*smoothstep(.35,-1.2,pd);
      float m=pd<.2?2.:1.; put(h,m,.5);
      // pearl row round the plate
      float n=46.; float ps=ang+.20*sin(2.*ang); float pi=(floor(ps/6.2832*n)+.5)*6.2832/n; float pa=pi-.20*sin(2.*pi);
      for(int i=-1;i<2;i++){ float ii=pi+float(i)*6.2832/n; float a2=ii-.20*sin(2.*ii)+.03*sin(4.*ii); vec2 bc=vec2(9.45*cos(a2),78.5+18.15*sin(a2)); float bd=length(vec2(u,v)-bc); if(bd<.52) put(base+2.0+dome(bd,.52)*1.1,1.,.6); }
    }
    // turned rings and the ball at the end
    for(int i=0;i<5;i++){ float c= i==0?47.2:i==1?50.0:i==2?52.0:i==3?105.6:107.6; float r=i==1?1.55:.85; float w= i==1?5.6:(i<3?4.7:4.4); float dv=abs(v-c); if(dv<r&&abs(u)<w){ float e2=u/w; float end=sqrt(max(0.,1.-e2*e2)); float g= i==1? .22*abs(cos(u*2.6)):0.; put(base+(1.1+dome(dv,r)*1.05+g)*mix(.35,1.,end)+.9*end,1.,.5);} }
    float bd=length(vec2(u,v-112.6)*vec2(1.,.94)); if(bd<4.7){ float a=atan(u,v-112.6); float h=base-.6+dome(bd,4.7)*.95; h+=.26*abs(sin(a*6.))*smoothstep(.6,2.2,bd)*smoothstep(4.7,3.9,bd); put(h,1.,.5);} 
    float td=length(vec2(u,v-118.1)); if(td<1.25) put(base+dome(td,1.25)*1.3,1.,.5);
  }
  if(d<9.6){
    // frame section: inner lip, pearl row, chased band, rope
    if(d>-.0){
      float h=base; 
      h=max(h, base+.9+1.15*dome(d-.7,.75)/.75*.9);
      if(d>1.1&&d<8.6) h=max(h, base+1.15+.75*sqrt(max(0.,1.-pow((d-4.9)/3.9,2.))));
      if(d<9.2){ float body=base+.9*sqrt(max(0.,1.-pow((d-4.6)/4.65,4.))); h=max(h,body); }
      float ground=(d>2.5&&d<7.3)?1.:0.;
      h+=ground*(-.14+.10*vn(q*9.)+.06*vn(q*17.)); // punched ground
      put(h,1.,ground*.2+.4);
      // pearls
      float n=124.; float st=6.2832/n; float si=(floor(s/st)+.5)*st;
      for(int i=-1;i<2;i++){ float ss=si+float(i)*st; float a=ss+kk*sin(2.*ss); vec2 bc=(O+1.95)*vec2(cos(a),sin(a)); float bd=length(q-bc); if(bd<.66) put(base+1.35+dome(bd,.66)*1.15,1.,.6); }
      // rope at the outside: twisted strands
      float rd=abs(d-8.1); if(rd<1.05){ float tw=s*118.+ (d-8.1)*1.7; float st2=abs(sin(tw*.5)); put(base+.75+dome(rd,1.05)*(.95+.42*pow(st2,.6)),1.,.55); }
      // vine: a wave with leaves and roses
      float N=15.; float cell=6.2832/N; float mid=33.9; float ci=floor(s/cell);
      float tc=d-4.9; float wave=1.05*sin(s*N); float vd=abs(tc-wave)*.86; if(vd<.30) put(base+1.95+dome(vd,.30),1.,.6);
      for(int i=-1;i<2;i++){
        float id=mod(ci+float(i)+N,N); float r1=h1(vec2(id,3.)), r2=h1(vec2(id,9.));
        float sc=(ci+float(i)+.5+(r1-.5)*.12)*cell; vec2 g=vec2((s-sc)*mid, tc); // local flat frame on the band
        float R=2.05+.5*r2; vec2 gp=g-vec2(0.,.15*(r1-.5)); float L=length(gp)/R;
        if(L<1.2){ vec3 ro=rose(gp/R,id*1.7+2.,5,.6); if(ro.z>0.) put(base+1.75+ro.x*1.75,1.,.7); }
        for(int k=0;k<6;k++){ float sg=k<3?1.:-1.; int kk2=k%3; float aa=sg*(kk2==0?.55:kk2==1?-.5:.05)+(r2-.5)*.3; vec2 b=vec2(sg*(kk2==2?2.6:1.6), (kk2==0?.5:kk2==1?-.5:0.)); vec2 lp=g-b; lp.x*=sg; lp=rot(-aa*sg)*lp; float len=kk2==2?3.1:3.0+.5*r1; float lh=leaf(lp,len,.92,1.); if(lh>0.) put(base+1.72+lh*.72,1.,.62); }
      }
    } else { // glass: bevel then flat
      float h=base+.55+ .35*smoothstep(-1.9,0.,d); put(h,3.,smoothstep(-1.9,0.,d));
    }
  }
  // crest at the top and the spray where the handle starts
  for(int i=0;i<5;i++){
    vec2 c= i==0?vec2(0.,40.2):i==1?vec2(-6.6,38.2):i==2?vec2(6.6,38.2):i==3?vec2(0.,-37.6):vec2(0.,56.9); float R= i==0?4.9:i==3?4.2:i==4?2.5:3.1;
    vec2 g=q-c;
    for(int k=0;k<7;k++){ float a=(float(k)+.3*h1(vec2(float(k),float(i))))*6.2832/7.+float(i)*.7; vec2 lp=rot(a)*g; lp.x-=R*.62; float lh=leaf(lp,R*(.95+.25*h1(vec2(float(k),8.))),R*.33,1.); if(lh>0.) put(base+2.1+lh*.9,1.,.62); }
    if(length(g)<R*1.15){ vec3 ro=rose(g/R,float(i)*3.3+1.,6,.7); if(ro.z>0.) put(base+2.2+ro.x*R*.62,1.,.72); }
  }
}
// a loose petal lying on the paper
void petal(vec2 p, vec2 c, float a, float s, float seed){
  vec2 q=rot(a)*(p-c)/s; float ang=atan(q.y,q.x); float y=q.y+.18*q.x*q.x; float w=.74*pow(max(0.,1.-pow(abs(q.x),2.2)),.5);
  float wd=w*(q.x>0.?1.05:.72+.28*(1.+q.x)); wd*=1.+.05*sin(q.x*9.+seed*5.); float e=max(abs(y)/max(wd,.01),0.); if(abs(q.x)>1.||e>1.) return;
  float E=max(e,abs(q.x)); float h=.35+.75*pow(E,2.4)+.35*q.x*sin(seed*7.)+.25*y*cos(seed*5.)+.5; h+=.02*sin(atan(y,q.x+1.5)*60.); h*=smoothstep(1.,.965,E)*.35+.65;
  put(h*s*.34,4.,.42+.3*smoothstep(-1.,1.,q.x)+.1*seed);
}
void main(){
  vec2 p=(gl_FragCoord.xy+off)/res*vec2(100.,200.); H=0.; M=vec4(0.);
  // handmade paper: soft fibre relief
  H=.10*fbm(p*.9)+.05*vn(p*5.)+.03*vn(p*13.)+.02*fbm(vec2(p.x*5.,p.y*1.2)+9.); M=vec4(0.,fbm(p*.35),0.,0.);
  vec2 q=local(p); if(abs(q.x)<37.&&q.y>-44.&&q.y<121.) metal(q,1.5);
  // garden rose at the upper right edge, its leaves under it
  vec2 rc=vec2(94.,13.); float R=17.5;
  for(int k=0;k<4;k++){ float a=k==0?2.15:k==1?1.35:k==2?3.0:-2.6; vec2 dir=vec2(cos(a),sin(a)); vec2 g=p-rc-dir*9.; vec2 lp=vec2(dot(g,dir),dot(g,vec2(-dir.y,dir.x))); lp.y+=.02*lp.x*lp.x; float lh=leaf(lp,20.-float(k)*1.6,5.6,1.); if(lh>0.) put(.5+lh*.9+.05*lp.x,5.,.5+.2*float(k)/4.); }
  if(length(p-rc)<R*1.2){ vec3 ro=bloom((p-rc)/R,4.2); if(ro.z>0.) put(1.2+ro.x*13.,4.,ro.y*.62); }
  petal(p,vec2(91.,48.),.5,5.2,.2); petal(p,vec2(95.5,64.),2.4,4.2,.7); petal(p,vec2(94.,164.),-.5,4.4,.45); petal(p,vec2(5.5,84.),1.1,4.4,.9);
  oh=H; om=M;
}`;
const lightFrag = common + `
uniform vec2 res; uniform int seed; uniform highp sampler2D TH; uniform sampler2D TM; out vec4 o;
uint st; float rnd(){ st=st*747796405u+2891336453u; uint w=((st>>((st>>28u)+4u))^st)*277803737u; return float((w>>22u)^w)/4294967295.; }
float ht(vec2 p){ return textureLod(TH,p/vec2(100.,200.),0.).r; }
// Studio: big window at the upper left, a thin strip at the right, pink room
vec3 env(vec3 d){
  vec3 c=mix(vec3(.20,.085,.085),vec3(.62,.44,.41),smoothstep(-.1,.95,d.z));
  vec2 a=d.xy; float win=smoothstep(-.98,-.90,a.x)*smoothstep(-.10,-.26,a.x)*smoothstep(-.95,-.86,a.y)*smoothstep(.12,-.06,a.y);
  win*=mix(1.,.25,smoothstep(.05,.02,abs(a.x+.55))); c+=vec3(3.5,3.2,2.9)*win;
  c+=vec3(1.5,1.0,.9)*smoothstep(.55,.66,a.x)*smoothstep(.86,.76,a.x)*smoothstep(.8,.4,abs(a.y));
  c*=mix(1.,.28,smoothstep(.25,.75,a.y)*smoothstep(.95,.3,abs(a.x))); return c;
}
float march(vec3 p, vec3 d, float maxz){ // 0 when blocked
  float t=.07+rnd()*.06; for(int i=0;i<34;i++){ vec3 q=p+d*t; if(q.z>maxz) return 1.; if(ht(q.xy)>q.z+.02) return 0.; t*=1.24; t+=.03; if(t>45.) break; } return 1.; }
vec3 cosd(vec3 n){ float a=rnd()*6.2832, z=rnd()*2.-1., r=sqrt(1.-z*z); return normalize(n+vec3(r*cos(a),r*sin(a),z)*.999); }
void main(){
  st=uint(gl_FragCoord.x)*1973u+uint(gl_FragCoord.y)*9277u+uint(seed)*26699u|1u; rnd();
  vec2 px=gl_FragCoord.xy+vec2(rnd(),rnd())-.5; vec2 p=px/res*vec2(100.,200.); float e=.05;
  float h=ht(p); vec2 uv=p/vec2(100.,200.); vec4 m=texelFetch(TM,ivec2(uv*vec2(textureSize(TM,0))),0); int mat=int(m.r*8.+.5);
  vec3 n=normalize(vec3(ht(p-vec2(e,0))-ht(p+vec2(e,0)), ht(p-vec2(0,e))-ht(p+vec2(0,e)), 2.*e));
  vec3 P=vec3(p,h+.03); vec3 L=normalize(vec3(-.62,-.60,.80)+.085*vec3(rnd()-.5,rnd()-.5,rnd()-.5)*2.);
  float sh=march(P,L,13.); vec3 key=vec3(2.15,1.98,1.80), sky=vec3(.62,.50,.50); vec3 c;
  vec2 q=local(p);
  if(mat==1||mat==2){
    float ro=mat==2?.34:.17; n=normalize(n+ro*vec3(rnd()-.5,rnd()-.5,0.)*1.1); if(mat==2) n=normalize(n+vec3(.05*(vn(vec2(q.x*2.,q.y*26.))-.5),0,0));
    vec3 r=reflect(vec3(0,0,-1),n); float v=r.z>0.02?march(P,r,13.):0.; vec3 F=mix(vec3(.96,.63,.52),vec3(1.),pow(1.-max(n.z,0.),5.)*.7);
    vec3 e1=r.z>-.2?env(normalize(r)):vec3(.15,.05,.05); c=F*mix(vec3(.16,.05,.045)+.18*e1*F,e1,v);
    c+=F*.16*max(dot(n,L),0.)*key*sh; vec3 dd=cosd(n); c*=mix(.42,1.,march(P,dd,13.)); if(mat==2) c=mix(c,vec3(1.10,.70,.58)*(.62+.34*smoothstep(-20.,16.,-q.x*1.6-(q.y-78.5))+.16*(vn(vec2(q.x*1.,q.y*18.))-.5)),.5)*mix(.8,1.,sh);
  } else if(mat==3){
    float d=ell(q,GL); float t=clamp((q.y+31.)/62.,0.,1.); vec2 w=rot(.5)*q;
    c=mix(vec3(.58,.20,.19),vec3(.20,.028,.045),smoothstep(0.,1.,t+.18*(fbm(q*.06)-.5)));
    c+=vec3(.55,.36,.34)*smoothstep(-26.,-8.,w.x)*smoothstep(6.,-7.,w.x)*.38*smoothstep(30.,-18.,q.y); c+=vec3(.5,.3,.3)*smoothstep(1.2,0.,abs(w.x-10.)-1.2)*.10*smoothstep(25.,-15.,q.y);
    if(m.g>.01){ vec2 nn=normalize(q/(GL*GL)); float k=dot(nn,normalize(vec2(-.5,-.85))); c=mix(c,mix(vec3(.20,.05,.07),vec3(1.5,1.1,1.05),smoothstep(-.3,1.,k)),.75); c+=vec3(.7,.5,.5)*pow(max(-k,0.),6.); }
    c*=mix(.72,1.,smoothstep(0.,-3.5,d)); 
  } else {
    vec3 al; float wrap=.0;
    if(mat==0){ al=mix(vec3(.715,.335,.315),vec3(.775,.405,.375),m.g); al*=.97+.06*vn(p*7.); float fib=smoothstep(.80,.86,vn(vec2(p.x*.9+2.*vn(p*.4),p.y*4.)))*smoothstep(.6,.8,vn(p*.7)); al=mix(al,vec3(.88,.58,.53),fib*.3); }
    else if(mat==4){ al=mix(vec3(.13,.002,.012),vec3(.60,.045,.085),m.g); al*=.9+.2*vn(p*3.); wrap=.3; }
    else { al=mix(vec3(.045,.085,.045),vec3(.10,.16,.08),m.g); wrap=.05; }
    float nl=max((dot(n,L)+wrap)/(1.+wrap),0.); vec3 d=cosd(n); float a=march(P,d,13.);
    c=al*(key*nl*sh*.62+ (a>.5?sky*(1.+.4*d.z):al*.35)); if(mat==4) c+=al*al*.35*sh; 
    if(mat==5||mat==4){ vec3 r=reflect(vec3(0,0,-1),normalize(n+.35*vec3(rnd()-.5,rnd()-.5,0.))); c+=env(r)*(mat==5?.05:.022); }
  }
  c*=mix(1.06,.86,smoothstep(20.,200.,p.y*.8+p.x*.5)); o=vec4(min(c,vec3(6.)),1.);
}`;
const toneFrag = `#version 300 es
precision highp float; uniform sampler2D T; uniform float N; out vec4 o;
float h(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
void main(){ vec3 c=texelFetch(T,ivec2(gl_FragCoord.xy),0).rgb/N; c*=.92; c=mix(c,c/(1.+max(c-.72,0.)*.9),1.); c=pow(clamp(c,0.,1.),vec3(1./2.2)); c=mix(c,c*c*(3.-2.*c),.22); c+=(h(gl_FragCoord.xy)-.5)*.018; o=vec4(c,1.); }`;

const b = await chromium.launch({ channel: "chrome", args: ["--ignore-gpu-blocklist", "--use-angle=d3d11"] });
const page = await b.newPage();
page.on("console", (m) => console.log(m.text()));
const data = await page.evaluate(async ({ W, SPP, heightFrag, lightFrag, toneFrag }) => {
  const H = W * 2, cv = new OffscreenCanvas(W, H), gl = cv.getContext("webgl2", { preserveDrawingBuffer: true });
  gl.getExtension("EXT_color_buffer_float"); gl.getExtension("OES_texture_float_linear"); gl.getExtension("EXT_float_blend");
  const prog = (fs) => { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, "#version 300 es\nvoid main(){ vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2); gl_Position=vec4(p*2.-1.,0,1); }"], [gl.FRAGMENT_SHADER, fs]]) { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x)); gl.attachShader(p, x); } gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p)); return p; };
  const tex = (w, h, f, filt) => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texStorage2D(gl.TEXTURE_2D, 1, f, w, h); for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, filt); for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE); return t; };
  const fbo = (...ts) => { const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); ts.forEach((t, i) => gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0 + i, gl.TEXTURE_2D, t, 0)); gl.drawBuffers(ts.map((_, i) => gl.COLOR_ATTACHMENT0 + i)); return f; };
  const sync = () => { const a = new Uint8Array(4); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.FLOAT, new Float32Array(4)); gl.getError(); return a; };
  const tiles = (w, h, n, f) => { const s = Math.ceil(h / n); gl.enable(gl.SCISSOR_TEST); for (let i = 0; i < n; i++) { gl.scissor(0, i * s, w, s); f(); gl.flush(); } gl.disable(gl.SCISSOR_TEST); };
  const t0 = performance.now(), u = (p, n) => gl.getUniformLocation(p, n);
  const hw = Math.max(1400, Math.min(W * 2, 2160)), hh = hw * 2, TH = tex(hw, hh, gl.R32F, gl.LINEAR), TM = tex(hw, hh, gl.RGBA8, gl.NEAREST);
  const P1 = prog(heightFrag); fbo(TH, TM); gl.viewport(0, 0, hw, hh); gl.useProgram(P1); gl.uniform2f(u(P1, "res"), hw, hh);
  tiles(hw, hh, 24, () => gl.drawArrays(gl.TRIANGLES, 0, 3)); gl.finish();
  const A = tex(W, H, gl.RGBA32F, gl.NEAREST), P2 = prog(lightFrag); fbo(A); gl.viewport(0, 0, W, H); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
  gl.useProgram(P2); gl.uniform2f(u(P2, "res"), W, H); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, TM); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, TH); gl.uniform1i(u(P2, "TH"), 0); gl.uniform1i(u(P2, "TM"), 1);
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE);
  for (let i = 0; i < SPP; i++) { gl.uniform1i(u(P2, "seed"), i + 1); tiles(W, H, 4, () => gl.drawArrays(gl.TRIANGLES, 0, 3)); if (i % 4 === 3) { sync(); await new Promise((r) => setTimeout(r, 0)); } }
  gl.disable(gl.BLEND); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  const P3 = prog(toneFrag); gl.useProgram(P3); gl.bindTexture(gl.TEXTURE_2D, A); gl.uniform1f(u(P3, "N"), SPP); gl.drawArrays(gl.TRIANGLES, 0, 3);
  const e = gl.getError(); console.log("gl", e, gl.getParameter(gl.RENDERER), Math.round(performance.now() - t0) + " ms");
  const buf = new Uint8Array(await (await cv.convertToBlob({ type: "image/png" })).arrayBuffer()); let s = ""; for (let i = 0; i < buf.length; i += 32768) s += String.fromCharCode(...buf.subarray(i, i + 32768)); return btoa(s);
}, { W, SPP, heightFrag, lightFrag, toneFrag }).finally(() => b.close());
const img = sharp(Buffer.from(data, "base64")).flip().removeAlpha(); // GL rows start at the bottom: y grew downward in the shader
const info = await (OUT.endsWith(".png") ? img.png() : img.webp({ quality: 80, effort: 6, smartSubsample: true })).toFile(OUT);
console.log(OUT, info.width, info.height, Math.round(info.size / 1024) + " KB");
