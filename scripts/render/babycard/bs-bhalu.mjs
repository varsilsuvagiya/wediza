// Draws the art of the baby card "Bhalu": a patchwork khadi teddy on a window sill, seen from behind, looking at the moon.
//   node scripts/render/babycard/bs-bhalu.mjs [scale=1] [samples=40]
import { run } from "./bs-bhalu.render.mjs";

const scene = `
#define STEP .85
#define NEAR 48.
#define FAR 76.
#define KEY vec3(.55,.62,-.34)
#define KEYC vec3(1.05,1.16,1.35)
#define KEYR .09
const vec3 HC=vec3(-1.35,6.62,.1);
vec3 headP(vec3 p){ p-=HC; p.yz*=rot(-.42); p.xy*=rot(.16); return p; } // tipped back and toward the moon
vec2 map(vec3 p){
  vec2 r=vec2(1e9,-1.);
  put(r,box(p-vec3(0,2.55,-.3),vec3(6.,.26,2.1),.1),1.);           // sill
  put(r,box(p-vec3(0,.9,1.1),vec3(6.,1.5,.25),.03),1.);            // board under it
  put(r,box(p-vec3(-4.99,12.,-1.),vec3(.34,11.,.4),.06),1.);
  put(r,box(p-vec3(4.99,12.,-1.),vec3(.34,11.,.4),.06),1.);
  vec3 q=p-vec3(-1.35,4.3,0.);
  float b=length(q-vec3(0,.6,.3))-4.4;
  if(b>.4) put(r,b,2.); else {
    float d=ell(q-vec3(0,-.1,0),vec3(1.5,1.62,1.25)); d=smin(d,ell(q-vec3(0,.85,0),vec3(1.1,1.1,.95)),.5);
    vec3 a=vec3(abs(q.x),q.yz); 
    float seam=min(abs(q.x+.04*sin(q.y*3.)),abs(q.y-.1-.12*sin(q.x*1.4)));
    d+=.045*exp(-seam*seam*260.); d-=.008*noise(p*vec3(5.));
    put(r,d,2.);
    put(r,ell(q-vec3(0,-1.1,1.24),vec3(.3)),6.);                                   // tail
    float s=q.x>0.?1.:0.;
    put(r,smin(cap(a,vec3(1.02,.95,-.05),vec3(1.66,-.25,.05),.36,.42),length(a-vec3(1.7,-.62,.02))-.43,.3),3.+s); // arms
    put(r,smin(cap(a,vec3(.95,-1.02,-.1),vec3(1.95,-1.12,-.75),.5,.5),ell(a-vec3(2.15,-.92,-1.),vec3(.52,.62,.36)),.2),7.); // legs
    vec3 h=headP(p); float hd=ell(h,vec3(1.28,1.14,1.12)); 
    float hs=min(abs(h.x),abs(h.y+.1)); hd+=.04*exp(-hs*hs*260.); put(r,hd,5.);
    vec3 e=vec3(abs(h.x)-.98,h.y-.9,h.z+.05); e.xy*=rot(.7);
    float ea=ell(e,vec3(.52,.5,.24)); put(r,ea,6.);
    // muslin scarf with a knot on the side
    vec3 n=q-vec3(0,1.52,.02); n.yz*=rot(.12); n.y+=.04*sin(atan(n.x,n.z)*5.);
    put(r,length(vec2(length(n.xz*vec2(1.,1.08))-.96,n.y*.72))-.17,8.);
    vec3 k=q-vec3(.55,1.42,.98); put(r,ell(k,vec3(.24,.2,.17)),8.);
    vec3 t=k-vec3(.1,-.55,.1); t.xy*=rot(-.22); put(r,box(t,vec3(.15+.1*(-t.y),.52,.05+.02*sin(t.x*22.)),.04),8.);
    vec3 t2=k-vec3(-.2,-.45,.12); t2.xy*=rot(.32); put(r,box(t2,vec3(.13+.1*(-t2.y),.42,.05+.02*sin(t2.x*22.)),.04),8.);
  }
  // brass lota and a few jasmine flowers
  vec3 c=p-vec3(2.95,3.4,.1); if(length(c)<2.){ float cu=ell(c-vec3(0,-.02,0),vec3(.78,.6,.78)); cu=smin(cu,cyl(c-vec3(0,.6,0),.4,.16,.05),.18); cu=smax(cu,-cyl(c-vec3(0,.9,0),.34,.5,.02),.03);
  cu=min(cu,tor(c-vec3(0,.8,0),.5,.075)); cu=smin(cu,cyl(c-vec3(0,-.56,0),.42,.07,.03),.1); cu=min(cu,tor(c-vec3(0,.12,0),.765,.022)); cu=min(cu,tor(c-vec3(0,.0,0),.775,.022)); put(r,cu*.9,9.); } else put(r,length(c)-1.4,9.);
  for(int i=0;i<3;i++){ vec3 f=(p-vec3(1.45+float(i)*.62-float(i/2)*.98,2.84,.75+.5*float(i/2)))/1.5; float an=atan(f.z,f.x)+float(i),l=length(f.xz);
    if(l<.6){ float pe=.2+.1*cos(an*5.); put(r,max(abs(f.y-l*l*.9)-.025,l-pe)*.9,11.); put(r,(length(f-vec3(0,.05,0))-.055)*1.5,12.);} }
  return r; }
vec3 weave(vec2 u,vec3 c,float k){ vec2 g=u*26.; float a=sin(g.x*3.14159)*sin(g.y*3.14159); float s=noise(vec3(u.x*9.,u.y*90.,k))*.5+noise(vec3(u.x*90.,u.y*9.,k+4.))*.5; return c*(.78+.34*s+.1*a); }
vec3 cloth(vec2 u,int k){ vec3 in_=hexc(0x3c5878),cr=hexc(0xeee2cd),ta=hexc(0xb98255),sk=hexc(0x8ea9c4),ho=hexc(0xe3bf8d),ru=hexc(0xa85f4c); vec3 c;
  if(k==0){ c=in_; vec2 g=fract(u*3.4)-.5; c=mix(cr,c,smoothstep(.085,.11,length(g))); }
  else if(k==1){ c=mix(cr,sk,.75*smoothstep(.1,.02,abs(fract(u.x*4.)-.5)-.1)); }
  else if(k==2) c=ta;
  else if(k==3){ float a=step(.5,fract(u.x*3.2)),b=step(.5,fract(u.y*3.2)); c=mix(cr,in_,.38*(a+b)); }
  else if(k==4) c=ho;
  else if(k==5){ c=ru; vec2 g=abs(fract(u*2.6)-.5); c=mix(cr,c,smoothstep(.02,.05,abs(g.x+g.y-.22))); }
  else c=sk;
  return weave(u,c,float(k)); }
void mat(vec3 p,float id,inout vec3 n,out vec3 a,out float gl,out float fz){ gl=0.; fz=0.; a=vec3(.5);
  if(id<1.5){ float side=step(4.6,abs(p.x)); vec2 u=side>.5?p.yx:p.xy; if(side<.5&&n.y>.6) u=p.xz+7.; float g=fbm(vec3(u.x*.55,u.y*9.,2.)); a=hexc(0xf6f7f9)*(.98+.16*g); a=mix(a,hexc(0xb89f84),.5*smoothstep(.62,.72,fbm(vec3(u.x*1.1,u.y*14.,9.)))*smoothstep(.45,.6,noise(vec3(u*1.3,3.)))); gl=.25; n=normalize(n+.05*(vec3(noise(vec3(u.x*2.,u.y*40.,1.)))-.5)); return; }
  fz=.55;
  vec3 q=p-vec3(-1.35,4.3,0.);
  if(id==2.){ float sx=q.x+.04*sin(q.y*3.),sy=q.y-.1-.12*sin(q.x*1.4); int k=sx<0.?(sy>0.?4:0):(sy>0.?3:5); a=cloth(q.xy+float(k),k);
    float dash=smoothstep(.16,.22,abs(fract(q.y*5.)-.5)),w=abs(abs(sx)-.085); float dash2=smoothstep(.16,.22,abs(fract(q.x*5.)-.5)),w2=abs(abs(sy)-.085);
    a=mix(a,hexc(0xfff6e6),.9*max(smoothstep(.028,.014,w)*dash,smoothstep(.028,.014,w2)*dash2)); }
  else if(id==3.) a=cloth(q.yx,2); else if(id==4.) a=cloth(q.yx,1); else if(id==7.) a=cloth(q.xy,q.x<0.?6:4);
  else if(id==5.){ vec3 h=headP(p); int k=h.x<0.?(h.y>-.1?1:2):(h.y>-.1?2:6); k=h.x<0.&&h.y>-.1?6:k; k=h.x>0.&&h.y<-.1?4:k; a=cloth(h.xy+3.,k);
    float d1=smoothstep(.16,.22,abs(fract(h.y*5.)-.5)),d2=smoothstep(.16,.22,abs(fract(h.x*5.)-.5)); a=mix(a,hexc(0xfff6e6),.9*max(smoothstep(.028,.014,abs(abs(h.x)-.085))*d1,smoothstep(.028,.014,abs(abs(h.y+.1)-.085))*d2)); }
  else if(id==6.) a=cloth(p.xy,p.x<-1.5?2:0);
  else if(id==8.){ a=weave(p.xy,hexc(0xc46a4c),3.); }
  else if(id==9.){ a=hexc(0xc79a4e)*.55; gl=6.5; fz=0.; } else if(id==10.){ a=hexc(0xfffaf0); fz=0.; }
  else if(id==11.){ a=hexc(0xfdfdfa); fz=.2; } else if(id==12.) a=hexc(0xe8b94e);
  if(id<9.) n=normalize(n+.16*(vec3(noise(p*34.),noise(p*34.+9.),noise(p*34.+21.))-.5)); }
vec3 sky(vec3 d){ vec3 c=mix(vec3(.16,.2,.28),vec3(.42,.52,.68),smoothstep(-.4,.8,d.y)); c+=vec3(1.,.78,.5)*1.25*smoothstep(.45,1.,dot(d,normalize(vec3(-.55,.35,.85)))); return c; }
vec3 back(vec2 u){ float y=u.y/20.; vec3 c=mix(hexc(0xf1ddcb),hexc(0xe3e8f0),smoothstep(.14,.42,y)); c=mix(c,hexc(0xd3dfec),smoothstep(.42,.72,y)); c=mix(c,hexc(0xe4ebf4),smoothstep(.7,1.,y));
  float cl=fbm(vec3(u.x*.34+2.,u.y*1.1,4.)); c=mix(c,hexc(0xfbf4ee),.7*smoothstep(.5,.72,cl)*smoothstep(.5,.3,y));
  for(int i=0;i<3;i++){ float f=float(i); float h=4.1-.42*f+.5*noise(vec3(u.x*(.5+.2*f)+f*7.,f,1.))+.24*noise(vec3(u.x*3.+f*3.,f,2.)); c=mix(c,mix(hexc(0xb9c8da),hexc(0x8da3bd),f*.5),smoothstep(.03,-.03,u.y-h)*.9); }
  vec2 m=u-vec2(2.1,10.55); float R=2.25,l=length(m); c+=vec3(.5,.48,.4)*exp(-max(l-R,0.)*1.1)*.42;
  vec3 mo=hexc(0xfffaee); float cr=fbm(vec3(m*.9+5.,3.))+.12*(l/R)-.06; mo=mix(mo,hexc(0xe2dfdd),.6*smoothstep(.42,.68,cr)); mo*=1.-.09*smoothstep(.5,1.,l/R); 
  c=mix(mo,c,smoothstep(R-.02,R+.02,l)); return c; }
`;
await run("bs-bhalu", { scene, pitch: 0.17, midY: 3 });
