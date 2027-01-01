// Scene of ec-kundan.mjs, path-traced with the tracer of ec-haan.scene.js. Units: cqw, y goes down, z towards the viewer.
import { trace } from "./ec-haan.scene.js";

/** Petals: x, y, height, size, turn, tilt x, tilt y, cup. */
const PETALS = [
  [83, 131, 5.3, 8.6, 0.7, 0.1, -0.15, 0.5], [93, 122, 5.2, 6.4, 2.5, -0.15, 0.1, 0.62], [95, 141, 0.5, 7.4, -0.5, 0.12, 0.1, 0.5], [72, 140.5, 2.2, 5.4, 1.7, 0.2, -0.3, 0.7],
  [4, 196.5, 0.5, 9.6, 0.5, 0.05, 0.2, 0.5], [17, 200, 0.9, 8.6, -0.9, 0.2, -0.1, 0.55], [29, 196.5, 0.4, 6.4, 1.9, -0.1, 0.15, 0.66], [14, 192.5, 1.6, 5.4, 2.8, 0.1, 0.2, 0.7],
  [42, 201, 0.5, 8.8, 0.2, 0.15, 0.1, 0.48], [55, 198, 0.5, 6.8, -2.2, 0.1, -0.2, 0.62], [68, 200, 1.0, 9.6, 0.9, -0.12, 0.12, 0.5], [47.5, 194, 1.5, 4.8, 1.2, 0.2, 0.1, 0.75],
  [80, 196, 0.5, 8.6, -0.5, 0.1, 0.16, 0.56], [92, 198.5, 1.4, 10, 0.3, 0.1, -0.12, 0.5], [96, 189.5, 0.9, 6.2, 2.2, -0.1, -0.1, 0.62], [70, 192.5, 1.8, 4.8, -1.6, 0.15, 0.2, 0.7],
];

const FS = `#version 300 es
precision highp float;
uniform vec2 res; uniform float fr; out vec4 o;
uint sd; float rnd(){ sd = sd*747796405u+2891336453u; uint w=((sd>>((sd>>28u)+4u))^sd)*277803737u; return float((w>>22u)^w)/4294967296.; }
float h2(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
float ns(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+1.),f.x),f.y); }
float fbm(vec2 p){ float a=.5,s=0.; for(int i=0;i<5;i++){ s+=a*ns(p); p=mat2(1.6,1.2,-1.2,1.6)*p; a*=.5; } return s; }
const int NP=${PETALS.length}; const vec4 PA[NP]=vec4[NP](${PETALS.map((p) => `vec4(${p.slice(0, 4).map((v) => v.toFixed(3))})`)}); const vec4 PB[NP]=vec4[NP](${PETALS.map((p) => `vec4(${p.slice(4).map((v) => v.toFixed(3))})`)});
const vec2 BC=vec2(58.,80.); const float BR=56., NU=38.;
int mat; // 0 paper 1 gold 2 polki 3 ruby 4 petal
int pid;
vec3 ring(vec3 p){ vec2 q=p.xy-BC; return vec3(length(q)-BR, atan(q.y,q.x)*NU/6.2831853, p.z); } // across, units along, height
float stone(vec2 q,float z,float n,float h,float sl,float r){ float a=atan(q.y,q.x),k=6.2831853/n; a=mod(a+k*.5,k)-k*.5; float x=length(q)*cos(a),x2=length(q)*cos(abs(a)-k*.5);
  return max(-z-.3,max(max(z-h,(x-r)*sl+z*sqrt(1.-sl*sl)), (x2-r*1.0)*.93+(z-h*.35)*.37)); }
float bangle(vec3 p){ vec3 c=ring(p); float U=6.2831853*(BR+c.x)/NU; float u=c.x,z=c.z; float id=floor(c.y+.5), w=(c.y-id)*U;
  float fl=.13*abs(sin(c.y*3.14159*6.))*smoothstep(4.2,2.6,z)*smoothstep(.3,1.2,z);
  vec2 b=vec2(abs(u)-4.3+fl,abs(z-2.1)-2.1); float d=length(max(b+.5,0.))+min(max(b.x,b.y)+.5,0.)-.5; mat=1;
  // chased ground between the settings
  d+=.05*sin(u*7.)*sin(c.y*3.14159*14.)*step(4.,z);
  float bw=U/6., bx=(fract(c.y*6.)-.5)*bw; d=min(d,length(vec3(abs(u)-4.25,bx,z-4.3))-.66);
  d=min(d,length(vec2(abs(u)-3.25,z-4.25+.07*sin(c.y*3.14159*36.+u*6.)))-.27);
  vec2 q=vec2(w,u); float oz=z-4.15; 
  vec2 qe=q/vec2(1.28,1.); float rim=length(vec2(length(qe)-2.5,(oz-.35)*.8))-.34; d=min(d,rim);
  float pw=w-sign(w)*U*.5; vec2 q2=vec2(pw,u); float r2=length(vec2(length(q2)-1.02,oz-.25))-.25; d=min(d,r2);
  d=min(d,length(vec3(pw,abs(u)-1.95,oz-.1))-.5); d=min(d,length(vec3(abs(pw)-.78,abs(u)-2.55,oz))-.3);
  float s=stone(qe,oz,8.,1.05,.55,2.8)*.95; if(s<d){d=s;mat=2;}
  float t=stone(q2,oz,6.,.8,.6,1.25); if(t<d){d=t;mat=3;} return d*.9; }
vec3 ploc(vec3 p,int i){ vec4 a=PA[i],b=PB[i]; p-=a.xyz; float c=cos(b.x),s=sin(b.x); p.xy=vec2(c*p.x+s*p.y,-s*p.x+c*p.y); return p/a.w; }
float ph(vec2 q,int i){ vec4 b=PB[i]; float r=dot(q,q); float a=atan(q.x,q.y+1.1); return b.w*(.62*q.x*q.x+.34*q.y*q.y+.1) - .36*b.w*smoothstep(.45,1.2,r)*min(r,1.15)*.55*(1.+.5*sin(a*5.+float(i)*2.)) + .035*sin(a*9.+float(i))*r + b.y*q.x+b.z*q.y + .1; }
float pout(vec2 q,int i){ float y=q.y+.05*sin(float(i)*3.); float w=.93*sqrt(max(0.,1.-pow(abs((y-.12)/1.02),2.6)))*(1.-.5*smoothstep(.1,-1.05,y)); float notch=.12*exp(-q.x*q.x*14.)*smoothstep(.5,1.,y); w+=.025*sin(y*11.+float(i)*1.7); return max((abs(q.x)-w)*.72, max(y-1.1+notch+.18*q.x*q.x,-y-.86)); }
float petals(vec3 p){ if(p.y<108.) return 110.-p.y; float d=1e3; for(int i=0;i<NP;i++){ float R=PA[i].w; float bs=length(p-PA[i].xyz)-R*1.35; if(bs>1.){ d=min(d,bs); continue; } vec3 q=ploc(p,i); float e=max(pout(q.xy,i),abs(q.z-ph(q.xy,i))*.66-.008)*R*.8; if(e<d){ d=e; pid=i; } } return d; }
float map(vec3 p){ float d=p.z; int m=0; vec2 q=p.xy-BC; float bb=max(abs(length(q)-BR)-5.4,p.z-5.9); if(bb>.6){ if(bb<d){d=bb;m=1;} } else { float b=bangle(p); if(b<d){d=b;m=mat;} } float e=petals(p); if(e<d){d=e;m=4;} mat=m; return d; }
bool march(vec3 ro,vec3 rd,float tm,out vec3 p){ float t=.03; for(int i=0;i<110;i++){ p=ro+rd*t; if(p.z>11.&&rd.z>0.) return false; float d=map(p); if(d<.005) return true; t+=d*.9; if(t>tm) return false; } return rd.z<.0; }
vec3 nrm(vec3 p){ vec2 e=vec2(.022,0); return normalize(vec3(map(p+e.xyy)-map(p-e.xyy),map(p+e.yxy)-map(p-e.yxy),map(p+e.yyx)-map(p-e.yyx))); }
vec3 srgb(int h){ vec3 c=vec3((h>>16)&255,(h>>8)&255,h&255)/255.; return pow(c,vec3(2.2)); }
const vec3 LD=normalize(vec3(-.6,-.7,1.05)); const vec3 LC=vec3(1.,.92,.8)*2.3;
// studio: dark room, a big softbox upper left, a strip on the right, a low warm card in front
vec3 env(vec3 d){ vec3 c=mix(vec3(.05,.045,.045),vec3(.30,.27,.24),smoothstep(-.3,1.,d.z)); c+=smoothstep(.84,.93,dot(d,LD))*vec3(4.6,4.1,3.4)+smoothstep(.4,.9,dot(d,LD))*vec3(.42,.36,.3); c+=smoothstep(.13,.05,abs(d.x-.62))*smoothstep(-.9,-.2,d.y)*smoothstep(.8,.3,d.y)*vec3(1.9,1.8,1.7); c+=smoothstep(.16,.06,abs(d.y-.66))*smoothstep(.75,.3,abs(d.x))*vec3(1.1,.75,.45); return c; }
vec3 paper(vec3 p,inout vec3 n){ float f=fbm(p.xy*3.1),g=fbm(p.xy*vec2(.9,7.)),k=fbm(p.xy*.06+2.); n=normalize(n+vec3(fbm(p.xy*7.)-.48,fbm(p.xy*7.+50.)-.48,0)*.34); return srgb(0x10151f)*(.2+.5*f+.55*g+.5*k)*(.22+.85*exp(-dot(p.xy-vec2(40.,66.),p.xy-vec2(40.,66.))/3200.)); }
vec3 petal(vec3 p,int i){ vec2 q=ploc(p,i).xy; float a=atan(q.x,q.y+1.25),r=length(q+vec2(0,1.25)); float v=ns(vec2(a*34.,r*1.5+float(i)*7.))*.5+ns(vec2(a*70.,r*2.5))*.3; vec3 c=mix(srgb(0x9c0d20),srgb(0x6a0817),smoothstep(.9,2.3,r)); c=mix(c,srgb(0xd98a68),.7*smoothstep(.72,.22,r)); c*=.62+.85*v; c*=.72+.5*fract(float(i)*.37); return c; }
void main(){ vec2 fc=gl_FragCoord.xy; sd=uint(fc.x)*1973u+uint(fc.y)*64939u+uint(fr)*26699u; rnd();rnd();
  vec2 px=vec2(fc.x-.5+rnd(),res.y-fc.y-.5+rnd())/res.x*100.; vec2 of=vec2(.1,.36); vec3 rd=normalize(vec3(-of,-1.)),ro=vec3(px+of*8.,8.),p; vec3 col=vec3(0.),T=vec3(1.);
  for(int b=0;b<4;b++){ bool hit=march(ro,rd,90.,p); if(!hit){ col+=T*(b==0?vec3(0):env(rd)); break; } map(p); int m=mat,i=pid; vec3 n=m==0?vec3(0,0,1):nrm(p); if(dot(n,rd)>0.) n=-n; vec3 g=n,q; vec3 s=p+g*.03;
    if(m==0||m==4){ vec3 c=m==0?paper(p,n):petal(p,i); vec3 ld=normalize(LD+.13*(vec3(rnd(),rnd(),rnd())-.5)*2.); float nl=dot(n,ld); 
      if(nl>0.){ if(!march(s,ld,40.,q)) col+=T*c*LC*nl; } else if(m==4){ if(!march(p-g*.12,ld,40.,q)) col+=T*c*LC*vec3(.9,.28,.25)*(-nl)*.55; }
      float F=pow(1.-max(0.,dot(n,-rd)),4.); if(m==4) col+=T*vec3(.55,.16,.16)*F*.35; else { vec3 hv=normalize(LD-rd); col+=T*.0035*pow(max(0.,dot(n,hv)),10.)*LC; }
      float u=6.2832*rnd(),v=rnd(); vec3 tt=normalize(abs(n.z)<.9?cross(n,vec3(0,0,1)):cross(n,vec3(1,0,0))),bb=cross(n,tt); T*=c*.95; rd=normalize(sqrt(v)*(cos(u)*tt+sin(u)*bb)+sqrt(1.-v)*n); if(b>1) { col+=T*.25; break; } ro=s; }
    else if(m==1){ col+=T*vec3(.42,.22,.06)*(.10+.2*max(0.,dot(n,normalize(vec3(.2,.9,.4))))); n=normalize(n+.05*(vec3(fbm(p.xy*5.),fbm(p.yx*5.+9.),fbm(p.xy*5.+19.))-.48)); rd=reflect(rd,normalize(n+.09*(vec3(rnd(),rnd(),rnd())-.5))); T*=vec3(1.,.66,.27); ro=s; }
    else { vec3 c=ring(p); float id=floor(c.y+.5); vec3 R=reflect(rd,n); float F=.09+.9*pow(1.-max(0.,dot(n,-rd)),5.); 
      // foil behind the stone: light goes in, bounces off silver foil at a facet angle and comes back tinted
      float U=6.2831853*(BR+c.x)/NU, w=(c.y-id)*U; vec2 fq=m==2?vec2(w/1.28,c.x)/2.8:vec2(w-sign(w)*U*.5,c.x)/1.25; float fa=atan(fq.y,fq.x)/6.2831853+.5,fr2=length(fq); float ringId=step(.56,fr2); float nf=ringId>.5?16.:8.; float sec=floor(fa*nf+ringId*.5);
      vec2 key=vec2(sec+ringId*40.,id+float(m)*90.); vec2 rj=vec2(h2(key),h2(key+7.))-.5; vec3 jn=normalize(vec3(n.xy*.55+rj*.75,1.)); vec3 I=env(reflect(rd,jn)); float cut=smoothstep(.0,.05,abs(fract(fa*nf+ringId*.5)-.5)*-1.+.5)*smoothstep(0.,.03,abs(fr2-.56));
      vec3 foil = m==2? mix(vec3(.90,.80,.62),vec3(.96,.97,1.),h2(key+3.))*(.2+.62*I+.35*h2(key+11.)) : vec3(.66,.012,.035)*(.3+1.3*I+.5*h2(key+5.));
      foil*=.55+.45*cut; col+=T*foil*(1.-F); T*=F; rd=R; ro=s; }
  }
  o=vec4(min(col,vec3(9.)),1.); }`;
const SHOW = `#version 300 es
precision highp float; uniform sampler2D A; uniform vec2 res; out vec4 o;
float h(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
void main(){ vec4 a=texelFetch(A,ivec2(gl_FragCoord.xy),0); vec3 c=a.rgb/a.a; c=1.-exp(-c*1.05); vec2 u=gl_FragCoord.xy/res-vec2(.42,.6); c*=1.-.5*dot(u,u); c=pow(clamp(c*1.04,0.,1.),vec3(1./2.2)); c+=(h(gl_FragCoord.xy)-.5)*.014; o=vec4(c,1.); }`;

export const draw = (W, N) => trace(W, N, FS, SHOW);
