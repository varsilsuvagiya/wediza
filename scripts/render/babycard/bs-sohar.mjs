// Draws the art of the baby card "Sohar": a painted dholak on pink raw silk, and lacquered notes sitting on five threads of wool.
//   node scripts/render/babycard/bs-sohar.mjs [width=1080] [samples=20] [out.png]
import { args, render } from "./bs-panchang.mjs";

const scene = {
  defs: { ZT: "56.", STEPS: "130", VIEW: "vec2(.1,.3)", LD: "normalize(vec3(-.55,-.62,1.05))", NE: ".05", SOFT: ".13" },
  glsl: `
const float L=35.; // half length of the drum
vec3 drum(vec3 p){ p-=vec3(52.,180.,20.5); p.xy=rot(.16)*p.xy; p.xz=rot(.42)*p.xz; float a=-.5; p.yz=rot(a)*p.yz; return p; }
float prof(float x){ float t=x/L; return 13.2+4.6*(1.-t*t)*(1.+.25*t); }
float dholak(vec3 p,out int part){ part=0; float b=length(p)-42.; if(b>3.) return b; float r=length(p.yz), R=prof(p.x), ax=abs(p.x); float an=atan(p.z,p.y); float d=max(r-R,ax-L)*.9;
  float sk=max(r-R-.35,ax-L-.25); sk=max(sk,L-3.4-.25*sin(an*14.)-ax)*.9; if(sk<d){ d=sk; part=1; }
  vec2 h=vec2(r-R-.75,ax-L+2.2); float hp=(length(h)-.8-.08*sin(an*60.+h.y*3.))*.85; if(hp<d){ d=hp; part=2; } hp=(length(vec2(r-R-.45,ax-L+.3))-.62)*.9; if(hp<d){ d=hp; part=3; }
  // lacing: a zigzag from hoop to hoop, each pair drawn together by a brass ring
  float u=an/6.2832*13.; float f=fract(u)-.5; float w=3.1416*R/13.; float Lr=L-2.4; float q=clamp((p.x+Lr)/(2.*Lr),0.,1.); float fx=q<.3?mix(.06,.045,q/.3):mix(.045,.5,(q-.3)/.7); float cd=abs(abs(f)-fx)*2.*w; float ro=length(vec2(cd*.97,r-R-.35))-.42-.06*sin(p.x*5.+cd*4.); ro=max(ro,ax-Lr)*.8; if(ro<d){ d=ro; part=4; }
  vec3 k=vec3(f*2.*w,p.x+Lr-.3*2.*Lr,r-R-.45); float br=(length(vec2(length(k.xz*vec2(1.,1.15))-1.05,k.y*.42))-.38)*.8; if(br<d){ d=br; part=3; }
  return d; }
float staffY(float x){ return 10.5+3.4*sin(x*.052+.4)+.035*x; }
float note(vec2 q,int kind){ q.y=-q.y; vec2 e=rot(.42)*q; float d=(length(e/vec2(1.42,1.))-1.9)*.85; d=min(d,box2(q-vec2(2.1,6.2),vec2(.42,6.1),.3)); if(kind==1){ vec2 f=q-vec2(2.1,12.3); float y=-f.y; float x=.3+3.4*pow(clamp(y/6.5,0.,1.),.8)-2.1*pow(clamp(y/6.5,0.,1.),3.); float t=.85*(1.-clamp(y/7.,0.,1.))+.18; d=smin(d,max(abs(f.x-x)-t,max(-y-.1,y-6.6))*.7,.5); }
  if(kind==2){ vec2 g=q-vec2(9.4,1.1); vec2 e2=rot(.42)*g; d=min(d,(length(e2/vec2(1.42,1.))-1.9)*.85); d=min(d,box2(g-vec2(2.1,6.),vec2(.42,6.3),.3)); vec2 b=q-vec2(6.8,11.9); b.y-=b.x*.117; d=min(d,box2(b,vec2(5.1,.95),.3)); } return d; }
const vec4 NP[4]=vec4[4](vec4(14.,15.6,.05,1.),vec4(36.,20.5,-.12,2.),vec4(66.,20.,.1,0.),vec4(83.,26.,-.06,1.));
float map(vec3 p){ mat=0; float d=p.z*.95; float x; if(p.y<40.&&p.z>7.5) return p.z-5.;
  if(p.y<34.&&p.z<8.){ float s=(p.y-staffY(p.x)); float j=clamp(floor(s/3.3+.5),0.,4.); { float y=(s-3.3*j)*.96; float an=atan(p.z-.5,y); x=(length(vec2(y,p.z-.5))-.36-.05*cos(2.*an+p.x*4.5+j))*.8; if(x<d){d=x;mat=1;} }
    for(int k=0;k<4;k++){ vec2 q=rot(NP[k].z)*(p.xy-NP[k].xy); if(length(q-vec2(3.,-5.))<15.){ x=ext(note(q,int(NP[k].w)),p.z-1.75,.8,.35)*.8; if(x<d){d=x;mat=2+k;} } } }
  if(p.y>120.){ int part; x=dholak(drum(p),part); if(x<d){d=x;mat=10+part;} 
    for(int k=0;k<6;k++){ float fk=float(k); vec2 c=vec2(9.+fk*15.5+5.*h2(vec2(fk,2.)),k<3?159.-fk*2.3:150.+2.*h2(vec2(fk,5.))+(fk-3.)*1.); vec3 q=p-vec3(c,.35); q.xy=rot(fk*2.1)*q.xy; x=leaf(q,2.3,1.15,.12); if(x<d){d=x;mat=6;} } }
  return d; }
vec3 alb(vec3 p,int m,inout vec3 n,out float coat){ coat=0.; float f=fbm(p.xy*2.1);
  if(m==0){ float wx=ns(vec2(p.x*.5,p.y*6.)),wy=ns(vec2(p.x*6.,p.y*.5)); n=normalize(n+vec3(wy-.5,wx-.5,0.)*.16); float g=fbm(rot(.5)*p.xy*vec2(.05,.016)); return srgb(0xf7cdd9)*(.86+.22*g+.07*(wx+wy-1.)); }
  if(m==1) return srgb(0xfffaf0)*(.9+.15*f);
  if(m<6){ coat=1.; return m==2?srgb(0x8e2a6b):m==3?srgb(0x2f68a0):m==4?srgb(0xe9a23b):srgb(0x8e2a6b); }
  if(m==6) return mix(srgb(0xe8760f),srgb(0xffb52e),f);
  vec3 q=drum(p); float r=length(q.yz),an=atan(q.z,q.y),ax=abs(q.x);
  if(m==10){ coat=.9; vec3 mg=srgb(0x96245f),mu=srgb(0xe9a23b),bl=srgb(0x2f6a9c),cr=srgb(0xfff0dc); vec3 c=mg; float w=fbm(vec2(q.x*.5,an*22.)); if(ax>25.) c=bl; if(abs(ax-25.)<.7||abs(ax-29.)<.35) c=mu; 
    float u=an/6.2832*13.+.5; float fu=fract(u)-.5; vec2 k=vec2(fu*6.2832*prof(q.x)/13.,q.x); // row of painted lotuses round the middle, between the cords
    for(int s=-1;s<2;s++){ vec2 j=k-vec2(0.,float(s)*12.+5.); float R=length(j),A=atan(j.y,j.x); float pe=2.7*(.62+.38*abs(cos(A*3.))); if(R<pe) c=s==0?cr:mu; if(R<1.3) c=s==0?mu:cr; if(R<.55) c=mg; }
    vec2 dt=vec2(fract(an/6.2832*52.)-.5,ax-27.); if(length(dt*vec2(1.9,1.))<.55) c=cr; dt.y=ax-22.6; if(length(dt*vec2(1.9,1.))<.5) c=cr;
    return c*(.9+.18*w); }
  if(m==11){ vec3 c=srgb(0xf3dfbd)*(.88+.2*fbm(vec2(an*6.,r*.5))); if(ax>L-.1&&r<7.6){ coat=.6; c=srgb(0x2a2024); } else if(ax>L-.1&&r<8.3) c*=.8; return c; }
  if(m==12) return mix(srgb(0xb3225a),srgb(0xe9a23b),step(.5,fract(an*9.+ax*.6)));
  if(m==13){ coat=2.; return srgb(0xe2b25a); }
  return srgb(0xfff4e0)*(.88+.2*fbm(q.xy*3.)); }
`,
};
const [w, n, out] = args("bs-sohar");
await render(out, scene, w, n);
