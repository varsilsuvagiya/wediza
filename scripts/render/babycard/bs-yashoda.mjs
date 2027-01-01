// Draws the art of the baby card "Yashoda": a kadamb tree, a hanging butter pot, a flute and a calf looking up.
//   node scripts/render/babycard/bs-yashoda.mjs [width=1080] [aa=2] [out=public/templates/babycard/bs-yashoda/kadamb.webp]
// Units: 1 = 1% of the card width; the card is 100 x 200. Trunk, pot, flute and calf: WebGL. Leaves, flowers and grass: SVG on top.
import { mkdirSync } from "node:fs";
import { dirname } from "node:path";
import sharp from "sharp";
import { render } from "./bs-chhatri.mjs";

const W = Number(process.argv[2] ?? 1080), AA = Number(process.argv[3] ?? 2);
const OUT = process.argv[4] ?? "public/templates/babycard/bs-yashoda/kadamb.webp";
const frag = `#version 300 es
precision highp float; precision highp int; uniform vec2 off; uniform float W; uniform int AA; out vec4 o;
const float SE=.208, CE=.978; const float FY=185.; // ground line on the card; camera looks 12 degrees down
float h2(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
float vn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y); }
float fbm(vec2 p){ float s=0.,a=.5; for(int i=0;i<4;i++){ s+=a*vn(p); p=mat2(1.6,1.2,-1.2,1.6)*p+7.1; a*=.5; } return s; }
float smin(float a,float b,float k){ float h=max(k-abs(a-b),0.)/k; return min(a,b)-h*h*k*.25; }
mat2 rot(float a){ float c=cos(a),s=sin(a); return mat2(c,-s,s,c); }
float ell(vec3 p,vec3 r){ float k0=length(p/r),k1=length(p/(r*r)); return k0*(k0-1.)/max(k1,1e-4); }
float cap(vec3 p,vec3 a,vec3 b,float r0,float r1){ vec3 q=p-a,d=b-a; float h=clamp(dot(q,d)/dot(d,d),0.,1.); return length(q-d*h)-mix(r0,r1,h); }
float mat; 
const vec3 K=vec3(51.,0.,21.); // calf
float bark(vec3 p){ vec2 q=p.y>138.?vec2(p.x*.14,p.y*.8+p.z*.4):vec2(atan(p.x-5.,p.z)*6.+.6*sin(p.y*.1),p.y*.13); float n=fbm(q),r=1.-abs(2.*fbm(q*vec2(1.6,1.5)+11.)-1.); return n*.8+r*r*1.1+.2*fbm(p.xy*1.2+p.z); }
float tree(vec3 p){ float d=cap(p,vec3(4.,-2.,0.),vec3(6.5,60.,0.),9.4,7.4); d=smin(d,cap(p,vec3(6.5,60.,0.),vec3(3.5,122.,0.),7.4,6.4),4.);
  d=smin(d,cap(p,vec3(3.,112.,0.),vec3(26.,146.,2.),5.2,3.8),7.); d=smin(d,cap(p,vec3(26.,146.,2.),vec3(58.,153.,3.),3.8,2.7),3.); d=smin(d,cap(p,vec3(58.,153.,3.),vec3(106.,150.,1.),2.7,1.7),2.); d=smin(d,cap(p,vec3(3.5,120.,0.),vec3(-2.,190.,0.),6.,4.),5.);
  for(int i=0;i<5;i++){ float t=-.9+float(i)*.68; vec2 u=vec2(sin(t),cos(t)); d=smin(d,cap(p,vec3(4.+u.x*5.,7.,u.y*5.),vec3(4.+u.x*(18.+3.*sin(float(i)*4.)),-1.,u.y*18.),4.2,.8),5.); } return d; }
float calf(vec3 p){
  float b=1e3;
  b=ell(p-vec3(4.,17.2,0.),vec3(11.,5.9,5.3)); b=smin(b,ell(p-vec3(-4.2,17.6,0.),vec3(5.6,6.6,4.7)),3.); b=smin(b,ell(p-vec3(11.8,18.,0.),vec3(5.6,6.1,5.)),3.); b=smin(b,ell(p-vec3(-1.5,22.2,0.),vec3(4.2,2.,2.4)),3.);
  // legs: near pair a little forward of the far pair
  float hv=1e3; for(int j=0;j<2;j++){ float s=j==0?1.:-1.; vec3 m=vec3(p.xy,p.z*s);
  float o1=s>0.?-.9:1.3, o2=s>0.?1.:-1.9; vec3 f=m-vec3(-5.+o1,0.,2.7); float lg=cap(f,vec3(0.,15.,0.),vec3(-.1,8.,.1),2.9,1.45); lg=smin(lg,cap(f,vec3(-.1,8.,.1),vec3(.1,2.6,.1),1.4,1.05),.8); lg=smin(lg,length(f-vec3(.0,7.9,.1))-1.62,.6); lg=smin(lg,length(f-vec3(.05,2.3,.1))-1.25,.5);
  vec3 h=m-vec3(12.6+o2,0.,2.9); float hl=cap(h,vec3(-.6,16.,-.3),vec3(-.3,11.,.1),4.3,2.5); hl=smin(hl,cap(h,vec3(-.3,11.,.1),vec3(2.3,7.6,.1),2.4,1.45),1.5); hl=smin(hl,cap(h,vec3(2.3,7.6,.1),vec3(1.,2.5,.1),1.35,1.05),.8); hl=smin(hl,length(h-vec3(1.,2.3,.1))-1.25,.5);
  b=smin(b,lg,2.); b=smin(b,hl,2.2);
  hv=min(hv,min(cap(f,vec3(-.3,1.5,.1),vec3(-.6,.3,.1),1.15,1.45),cap(h,vec3(.8,1.5,.1),vec3(.5,.3,.1),1.15,1.45))); } hv=max(hv,-p.y);
  b=smin(b,cap(p,vec3(-6.5,19.5,0.),vec3(-11.5,29.,1.),4.5,3.),3.5);
  // head, turned a little to us, nose up
  vec3 q=p-vec3(-12.6,32.2,1.4); q.xz=rot(-.50)*q.xz; q.xy=rot(-.38)*q.xy; vec3 k=vec3(q.xy,abs(q.z)); // nose along -x
  float hd=ell(q-vec3(0.,.2,0.),vec3(3.9,3.5,3.15)); hd=smin(hd,cap(q,vec3(-1.5,-.5,0.),vec3(-6.6,-1.1,0.),2.7,1.75),2.2); hd=smin(hd,ell(q-vec3(-7.1,-1.1,0.),vec3(1.75,1.7,2.0)),1.); hd=smin(hd,ell(k-vec3(-1.7,1.,2.2),vec3(1.7,1.4,1.1)),.8); hd=smin(hd,ell(q-vec3(-4.6,-2.2,0.),vec3(2.8,1.,1.4)),1.);
  hd+=.28*smoothstep(.55,.1,length((k-vec3(-8.4,-.5,.85))*vec3(1.,1.3,1.)))+.13*smoothstep(.16,.0,abs(q.y+2.05-.12*q.x*0.))*smoothstep(-5.2,-6.,q.x);
  b=smin(b,hd,2.); mat=10.;
  if(hv<b){b=hv;mat=11.;}
  vec3 e=k-vec3(1.5,1.6,2.6); e.yz=rot(.62)*e.yz; e.xy=rot(-.25)*e.xy; float ear=ell(e-vec3(.4,0.,3.6),vec3(1.75,.55,3.9)); ear=max(ear,-ell(e-vec3(-.1,.5,3.9),vec3(1.2,.5,3.2))); if(ear<b){ b=smin(b,ear,.5); mat=12.; }
  float hn=cap(k,vec3(1.3,3.,1.5),vec3(1.5,4.5,2.),.75,.35); if(hn<b){b=smin(b,hn,.3);mat=11.;}
  float ey=ell(k-vec3(-2.35,1.15,2.62),vec3(.98,.95,.72)); if(ey<b){b=ey;mat=13.;}
  float tl=cap(p,vec3(16.6,21.,0.),vec3(19.2,15.,.6),.95,.6); tl=smin(tl,cap(p,vec3(19.2,15.,.6),vec3(18.6,8.5,1.),.6,.5),.8); b=mat==10.?smin(b,tl,1.2):min(b,tl); float tf=ell(p-vec3(18.5,6.3,1.),vec3(.95,2.7,.95))+.12*sin(p.x*9.+p.z*9.); if(tf<b){b=tf;mat=14.;}
  // marigold string and bell
  vec3 g=p-vec3(-8.3,23.,.4); g.xy=rot(-.50)*g.xy; float ga=atan(g.z,g.x); float gr=length(vec2(length(g.xz*vec2(.98,1.))-4.75,g.y+.5*cos(ga)))-.98; gr+=.16*sin(ga*22.)*1.; if(gr<b){b=gr*.8;mat=15.;}
  vec3 bl=p-vec3(-12.6,18.9,1.4); float be=max(length(bl*vec3(1.,.85,1.))-1.35-.25*smoothstep(-.2,-1.1,bl.y),-1.15-bl.y); be=min(be,length(bl-vec3(0.,-1.3,0.))-.42); if(be<b){b=be;mat=16.;}
  return b; }
float pot(vec3 p){ float r=length(p.xz); float d=ell(p,vec3(8.4,7.3,8.4)); d=smin(d,max(abs(r-4.2)-.55,abs(p.y-7.2)-1.7),1.2); d=smin(d,length(vec2(r-5.0,p.y-8.9))-.72,.5); d=max(d,-(length(p.xz)-3.9+step(p.y,5.)*9.)); mat=20.;
  float bu=ell(p-vec3(0.,8.7,0.),vec3(4.1,1.5,4.1)); bu=smin(bu,length(p-vec3(-1.3,10.,.6))-1.9,1.); bu=smin(bu,length(p-vec3(1.5,9.8,-.3))-1.8,.9); bu=smin(bu,length(p-vec3(.1,11.3,.2))-1.3,.9); bu=smin(bu,cap(p,vec3(-3.,9.4,4.),vec3(-3.5,5.9,5.2),.95,.7),.7); if(bu<d){d=bu;mat=21.;}
  float a=atan(p.z,p.x)+.35; float k=1.5707963; float aa=mod(a+k*.5,k)-k*.5; vec3 w=vec3(r*cos(aa),p.y,r*sin(aa)); // rope sling
  float ro=cap(w,vec3(5.6,9.,0.),vec3(.25,25.,0.),.34,.34); vec2 el=vec2(length(w.xy/vec2(8.75,7.65))-1.,w.z); ro=min(ro,w.x>0.&&w.y<6.?length(vec2(el.x*7.9,el.y))-.34:1e3); ro=min(ro,cap(w,vec3(7.2,4.8,0.),vec3(5.6,9.,0.),.34,.34)); ro=min(ro,length(vec2(r-8.45,p.y-1.3))-.34); ro=min(ro,cap(p,vec3(0.,24.5,0.),vec3(0.,45.,0.),.42,.42)); ro=min(ro,length(p-vec3(0.,25.,0.))-.9); ro=min(ro,ell(p-vec3(0.,-8.,0.),vec3(.9,1.,.9)));
  if(ro<d){d=ro;mat=22.;} float ts=max(r-.55-.10*(-8.5-p.y),abs(p.y+10.8)-2.3); if(ts<d){d=ts;mat=23.;} return d; }
const vec3 PC=vec3(81.,129.5,6.);
vec2 flu(vec3 p){ vec3 A=vec3(24.,0.,14.),B=vec3(13.4,37.,7.); vec3 d=normalize(B-A); float h=dot(p-A,d); float f=max(length(p-A-d*h)-.95,max(-h,h-38.5)); return vec2(f,h); }
float map(vec3 p){
  float d=tree(p),m=1.; if(d<3.) d-=bark(p)-1.2;
  vec2 f=flu(p); if(f.x<d){d=f.x;m=30.;} 
  vec3 c=p-K; c.x=-c.x; float bb=length((c-vec3(0.,18.,0.))*vec3(.8,1.,1.))-23.; if(bb<1.){ float k=calf(c); if(k<d){d=k;m=mat;} } else d=min(d,bb+.5);
  vec3 q=p-PC; bb=length(q.xz)-10.; if(bb<1.&&q.y<45.){ float k=pot(q); if(k<d){d=k;m=mat;} } else if(bb>=1.) d=min(d,bb+.4);
  float g=(p.y-.5*fbm(p.xz*.9)-.8*vn(p.xz*.12)+.9)*.8; if(g<d){d=g;m=9.;} mat=m; return d; }
vec3 nrm(vec3 p,float e1){ vec2 e=vec2(e1,-e1); return normalize(e.xyy*map(p+e.xyy)+e.yyx*map(p+e.yyx)+e.yxy*map(p+e.yxy)+e.xxx*map(p+e.xxx)); }
vec3 sky(vec2 s){ vec3 a=vec3(.93,.66,.46),b=vec3(.955,.77,.60); vec3 k=mix(a,b,smoothstep(20.,120.,s.y)); k=mix(k,vec3(.93,.60,.47),smoothstep(118.,165.,s.y)*.8);
  k=mix(k,vec3(.97,.83,.69),exp(-pow(length((s-vec2(60.,98.))/vec2(44.,48.)),2.))*.6);
  float h=158.-5.*sin(s.x*.045+.6)-2.*sin(s.x*.11); k=mix(k,vec3(.66,.42,.47),smoothstep(-.4,.4,s.y-h)*.42); h=164.-3.*sin(s.x*.06+2.6)-1.5*fbm(vec2(s.x*.3,2.)); k=mix(k,vec3(.44,.34,.30),smoothstep(-.4,.4,s.y-h)*.5); return k*(.985+.03*fbm(s*.5)); }
vec3 shade(vec2 s){
  vec3 v=vec3(0.,SE,CE),bg=sky(s); float y=-(s.y-FY); vec3 ro=vec3(s.x,0.,0.)+y*vec3(0.,CE,-SE)+v*90.; 
  float t=0.; bool hit=false; vec3 p; for(int i=0;i<140;i++){ p=ro-v*t; float d=map(p); if(d<.02){hit=true;break;} t+=d*.82; if(t>230.) break; }
  if(!hit) return bg; map(p); float m=mat; vec3 n=nrm(p,m>9.5?.035:.06); vec3 L=normalize(vec3(.42,.66,.62)),hv=normalize(L+v);
  float ao=1.; for(float i=1.;i<4.;i++){ float h=i*i*.45; ao-=(h-min(map(p+n*h),h))/h*.24; } ao=clamp(ao,.15,1.);
  float sh=1.; { float k=.9; for(int i=0;i<34;i++){ float d=map(p+n*.5+L*k); sh=min(sh,.25+6.*d/k); k+=clamp(d*.7,.25,3.); if(sh<.02||k>46.) break; } sh=smoothstep(.1,1.,sh); }
  float d=max(dot(n,L),0.)*sh,sk=.5+.5*n.y,sp=pow(max(dot(n,hv),0.),40.)*sh; vec3 al,ex=vec3(0.); float wr=.0;
  if(m==1.){ float b=bark(p); al=mix(vec3(.15,.085,.065),vec3(.50,.35,.27),smoothstep(.55,1.7,b)); al=mix(al,vec3(.25,.28,.11),smoothstep(.55,.8,fbm(p.xy*.14+p.z*.1))*.55); }
  else if(m==30.){ float h=flu(p).y; al=vec3(.78,.50,.20)*(.85+.3*fbm(vec2(h*.2,p.x*5.+p.z*3.))); float bd=min(abs(h-35.5),min(abs(h-2.6),abs(h-31.))); al=mix(al,vec3(.55,.06,.22),smoothstep(.95,.85,bd)); al=mix(al,vec3(.95,.72,.25),smoothstep(.18,.1,abs(bd-1.05))); vec3 A=vec3(24.,0.,14.),D=normalize(vec3(13.4,37.,7.)-A); vec3 c=p-A-D*h; vec3 fr=normalize(v-D*dot(v,D)); vec3 sd=cross(D,fr); float u=dot(c,sd); float hh=h-8.; float cell=abs(fract(hh/2.9)-.5)*2.9; if(hh>0.&&hh<17.4) al=mix(al,vec3(.05,.02,.01),smoothstep(.42,.34,length(vec2(u,1.45-cell)))); al=mix(al,vec3(.05,.02,.01),smoothstep(.5,.42,length(vec2(u,(h-29.)*.8)))); ex+=sp*.25; }
  else if(m==20.){ vec3 q=p-PC; float a=atan(q.z,q.x); al=vec3(.60,.205,.09)*(.86+.28*fbm(vec2(q.y*2.5,a*2.))); float w=0.; w=max(w,smoothstep(.16,.08,abs(q.y-4.6)-.12)); w=max(w,smoothstep(.16,.08,abs(q.y-2.9)-.12)); float z=abs(fract(a*26./6.2832)-.5)*2.; w=max(w,smoothstep(.2,.1,abs(q.y-3.2-z*1.1)-.10)); w=max(w,smoothstep(.16,.08,abs(q.y+1.0)-.12)); float c2=fract(a*12./6.2832)-.5; vec2 u=vec2(c2*4.2,q.y+3.1); float pt=length(u)-(.75+.42*cos(atan(u.x,u.y)*6.)); w=max(w,smoothstep(.1,0.,pt)); vec2 u2=vec2((fract(a*24./6.2832)-.5)*2.1,q.y-.1); float dt=smoothstep(.32,.24,length(u2)); al=mix(al,vec3(.93,.85,.70),w); al=mix(al,vec3(.92,.55,.08),dt); al=mix(al,vec3(.62,.07,.25),smoothstep(.36,.28,length(u))); ex+=sp*.18; }
  else if(m==21.){ al=vec3(.97,.90,.74); wr=.3; ex+=sp*.25; } else if(m==22.){ al=vec3(.70,.52,.30)*(.7+.5*abs(sin((p.x+p.y*1.2+p.z)*5.))); } else if(m==23.){ al=vec3(.62,.06,.26)*(.7+.5*abs(sin(p.x*9.))); }
  else if(m>=10.&&m<17.){ vec3 c=p-K; c.x=-c.x; vec3 q=c-vec3(-12.6,32.2,1.4); q.xz=rot(-.50)*q.xz; q.xy=rot(-.38)*q.xy; 
    vec3 cr=vec3(.90,.77,.61),br=vec3(.44,.175,.065); float pn=fbm(c.xy*.16+vec2(3.1,7.7)+c.z*.08); al=mix(cr,br,smoothstep(.535,.575,pn)*smoothstep(3.,7.,c.y)); al*=.93+.14*fbm(vec2(c.x*1.4+c.y*.6,c.y*4.)); wr=.22;
    if(length(q)<12.&&q.x<4.5&&c.y>25.&&c.x<-8.5){ float bl=abs(q.z)-.75-.10*(-q.x); vec3 hc=mix(cr*1.03,br,smoothstep(-.15,.4,bl)*smoothstep(-5.4,-4.2,q.x)); al=mix(al,hc,smoothstep(4.5,2.5,q.x)); al=mix(al,vec3(.80,.42,.36),smoothstep(-6.2,-7.1,q.x)); al=mix(al,vec3(.20,.07,.05),smoothstep(.42,.2,length((vec3(q.xy,abs(q.z))-vec3(-8.5,-.55,.85))*vec3(.6,1.2,1.))));
      vec3 k=vec3(q.xy,abs(q.z)); float er=length((k.xy-vec2(-2.35,1.15))/vec2(1.25,1.15)); al=mix(al,vec3(.10,.035,.02),smoothstep(1.12,.95,er)*step(1.6,k.z)); }
    if(m==11.) al=vec3(.17,.10,.075); if(m==12.){ al=mix(br,br*.8,.5); if(n.z>.15&&n.y>-.4) al=mix(al,vec3(.86,.50,.40),.55); } if(m==14.) al=vec3(.28,.11,.05);
    if(m==13.){ al=vec3(.022,.010,.008); vec3 r=reflect(-v,n); ex+=vec3(1.)*(smoothstep(.93,.97,dot(r,normalize(vec3(-.15,.62,.75))))*1.1+.35*smoothstep(.97,.985,dot(r,normalize(vec3(.25,-.35,.9)))))+vec3(.20,.09,.04)*pow(1.-max(dot(n,v),0.),1.5)*.6; wr=0.; }
    if(m==15.){ vec3 g=c-vec3(-8.3,23.,.4); g.xy=rot(-.5)*g.xy; float a=atan(g.z,g.x); al=mix(vec3(.96,.42,.02),vec3(.75,.05,.20),step(.5,fract(a*22./6.2832/2.+.1))); al*=.75+.5*fbm(c.xy*5.); } 
    if(m==16.){ al=vec3(.85,.52,.14); ex+=sp*1.1; } if(m==10.) ex+=vec3(1.,.85,.65)*.16*pow(1.-max(dot(n,v),0.),2.5)*sk; }
  else { float g=fbm(p.xz*vec2(1.1,.6)); al=mix(vec3(.17,.20,.05),vec3(.38,.37,.11),g); al=mix(al,vec3(.52,.36,.19),smoothstep(.45,.7,fbm(p.xz*.12+5.))*.6); }
  float wd=mix(d,max((dot(n,L)+wr)/(1.+wr),0.)*mix(sh,1.,wr*.5),step(.01,wr));
  vec3 col=al*(wd*vec3(1.28,1.06,.80)+(sk*vec3(.40,.34,.38)+max(-n.y,0.)*vec3(.16,.11,.04)+.06)*ao)+ex; if(m!=9.&&m!=1.) col+=al*vec3(.10,.05,.03)*(1.-ao)*2.;
  float f=smoothstep(10.,-60.,p.z)*step(m,9.5)*step(8.5,m); col=mix(col,bg,f); if(m==1.) col=mix(col,col*.72,smoothstep(128.,150.,p.y)); return col; }
void main(){ vec2 f=vec2(gl_FragCoord.x,gl_FragCoord.y)+off; vec3 c=vec3(0.);
  for(int i=0;i<AA*AA;i++){ vec2 j=(vec2(float(i%AA),float(i/AA))+.5)/float(AA); vec3 x=shade((floor(f)+j)*100./W); x=mix(x,x*(2.51*x+.03)/(x*(2.43*x+.59)+.14),.0); x=x/(1.+max(x-.97,0.)*.8); c+=clamp(x,0.,1.); }
  c/=float(AA*AA); c=mix(c*12.92,1.055*pow(max(c,1e-5),vec3(1./2.4))-.055,step(.0031,c)); c+=(h2(f)-.5)*.012; o=vec4(c,1.); }`;

let seed = 23; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, n2 = (x) => x.toFixed(2), pick = (a) => a[Math.floor(rnd() * a.length)];
const mix = (a, b, t) => `#${[1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, "0")).join("")}`;
// a kadamb leaf from (x, y) along angle a: broad, glossy, with strong side veins; k = 0 deep in the crown, 1 in front
const leaf = (x, y, a, L, k) => { const w = L * (0.25 + 0.05 * rnd()), c = (rnd() - 0.5) * L * 0.22, warm = rnd() < 0.12 && k > 0.5; const lo = warm ? "#9a6a2c" : mix("#26361a", "#4b6b22", k), hi = warm ? "#d8a050" : mix("#3b5224", pick(["#86a544", "#7b9c3a", "#98b155"]), k), ed = mix("#18240f", "#35501a", k);
  const top = `M0 0C${n2(L * 0.14)} ${n2(-w * 1.05)} ${n2(L * 0.62)} ${n2(-w * 1.1 + c)} ${n2(L)} ${n2(c)}`, mid = `C${n2(L * 0.66)} ${n2(c * 0.45)} ${n2(L * 0.3)} ${n2(c * 0.05)} 0 0Z`, bot = `M0 0C${n2(L * 0.14)} ${n2(w * 1.05)} ${n2(L * 0.62)} ${n2(w * 1.1 + c)} ${n2(L)} ${n2(c)}`; let v = "";
  for (let i = 1; i < 8; i++) { const t = i / 8.6, m = c * t * t, h = w * 0.86 * Math.sin(Math.PI * Math.min(1, t * 0.95 + 0.14)) ** 0.8; for (const s of [-1, 1]) v += `M${n2(L * t)} ${n2(m)}Q${n2(L * (t + 0.05))} ${n2(m + s * h * 0.55)} ${n2(L * (t + 0.13))} ${n2(m + s * h * 0.86)}`; }
  const up = Math.sin(a) > 0 === Math.cos(a) > 0; return `<g transform="translate(${n2(x)} ${n2(y)}) rotate(${n2((a * 180) / Math.PI)})"><path d="${top}${mid}" fill="${up ? hi : mix(hi, lo, 0.55)}"/><path d="${bot}${mid}" fill="${up ? mix(hi, lo, 0.6) : hi}"/><path d="${v}" fill="none" stroke="${mix(hi, "#f4f0b8", 0.35)}" stroke-opacity="${n2(0.3 + 0.4 * k)}" stroke-width=".16"/><path d="M${n2(-L * 0.1)} 0C${n2(L * 0.3)} ${n2(c * 0.05)} ${n2(L * 0.66)} ${n2(c * 0.45)} ${n2(L)} ${n2(c)}" fill="none" stroke="${mix(hi, "#fbf3c0", 0.55)}" stroke-opacity="${n2(0.45 + 0.5 * k)}" stroke-width=".3" stroke-linecap="round"/><path d="${top}${bot.replace("M0 0", "M0 0")}" fill="none" stroke="${ed}" stroke-width=".16" stroke-opacity=".7"/></g>`; };
// kadamb flower: an orange ball covered with cream pins
const ball = (x, y, R) => { let g = `<circle cx="${x}" cy="${y}" r="${R * 0.84}" fill="url(#orb)"/>`; const N = 230, a = []; for (let i = 0; i < N; i++) { const z = 1 - (2 * (i + 0.5)) / N, t = i * 2.39996, r = Math.sqrt(1 - z * z); if (z > -0.25) a.push([r * Math.cos(t), r * Math.sin(t), z]); }
  for (const [p, q, z] of a.sort((u, v) => u[2] - v[2])) { const l = Math.max(0, Math.min(1, 0.55 + 0.35 * z - 0.3 * p * -1 * 0.6 - 0.4 * q)), c = mix("#c05c0c", "#fbc14a", l); g += `<path d="M${n2(x + p * R * 0.72)} ${n2(y + q * R * 0.72)}L${n2(x + p * R)} ${n2(y + q * R)}" stroke="${c}" stroke-width="${n2(R * 0.07)}"/><circle cx="${n2(x + p * R * 1.02)}" cy="${n2(y + q * R * 1.02)}" r="${n2(R * 0.052)}" fill="${mix("#f2b964", "#fff6dc", l)}"/>`; } return g; };
const spray = (x, y, n, k, L, a0 = 0, da = 6.283) => { let g = ""; for (let i = 0; i < n; i++) g += leaf(x + rnd() - 0.5, y + rnd() - 0.5, a0 + (da * (i + 0.35 * rnd())) / n, L * (0.8 + 0.4 * rnd()), k); return g; };
const edge = (x) => 25 + 7 * Math.sin(x * 0.11 + 1) + (x < 22 ? (22 - x) * 0.75 : 0) + (x > 88 ? (x - 88) * 0.8 : 0); // lower edge of the crown
let back = "", midl = "", front = "", fl = "";
for (let i = 0; i < 62; i++) { const x = -4 + 108 * rnd(), y = (edge(x) + 1) * Math.sqrt(rnd()) - 4; back += leaf(x, y, 1.57 + (rnd() - 0.5) * 3.6, 12 + 5 * rnd(), 0.15 * rnd()); }
for (let i = 0; i < 17; i++) { const x = -2 + (i % 9) * 13 + 5 * rnd(), y = i < 9 ? 1 + 6 * rnd() : edge(x) - 10 + 4 * rnd(); midl += spray(x, y, 7, 0.42 + 0.15 * rnd(), 12.5, rnd() * 6); }
for (const [x, y, L] of [[6, 27, 13], [22, 14, 13], [37, 24, 12], [53, 12, 13], [66, 22, 11.5], [93, 24, 12.5], [84, 7, 12.5], [5, 6, 13]]) front += spray(x, y, 7, 0.82 + 0.18 * rnd(), L, rnd() * 6);
for (const [x, y, R] of [[22, 15, 5.2], [37.5, 26, 4.7], [66, 23.5, 4.5], [6, 30, 4.9], [53, 11, 4.8], [93.5, 26, 4.9], [84, 6, 4.5], [5, 6, 4.4]]) fl += `<ellipse cx="${x + 0.8}" cy="${y + 1.6}" rx="${R * 1.15}" ry="${R * 1.1}" fill="#1a2410" opacity=".38" filter="url(#b)"/>${ball(x, y, R)}`;
let grass = ""; for (const [y0, n, h, c] of [[186, 130, 4, ["#7c7f31", "#8d8a3b", "#69722a"]], [196, 130, 7, ["#5c6a25", "#717a2e", "#7d6b30"]], [204, 140, 11, ["#35441b", "#465622", "#55501f"]]]) for (let i = 0; i < n; i++) { const x = -3 + 106 * rnd(), H = h * (0.4 + 0.8 * rnd()), l = (rnd() - 0.5) * H * 0.9, w = 0.26 + 0.28 * rnd(), y = y0 + rnd() * 4; if (y0 < 190 && x < 22) continue; grass += `<path d="M${n2(x - w)} ${n2(y)}Q${n2(x + l * 0.2 - w * 0.5)} ${n2(y - H * 0.6)} ${n2(x + l)} ${n2(y - H)}Q${n2(x + l * 0.35 + w * 0.6)} ${n2(y - H * 0.55)} ${n2(x + w)} ${n2(y)}Z" fill="${pick(c)}"/>`; }
for (const [x, y, R] of [[80, 191.5, 2.9], [86.5, 194.5, 2.4], [30, 193.5, 2.7]]) grass += `<ellipse cx="${x - 0.8}" cy="${y + R * 0.85}" rx="${R * 1.2}" ry="${R * 0.35}" fill="#232b10" opacity=".5"/>${ball(x, y, R)}`;
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 200" width="${W}" height="${W * 2}"><defs><filter id="b"><feGaussianBlur stdDeviation=".7"/></filter><filter id="sh" x="-5%" y="-5%" width="110%" height="130%"><feDropShadow dx=".5" dy="1.3" stdDeviation=".9" flood-color="#141c0a" flood-opacity=".55"/></filter><radialGradient id="orb" cx=".62" cy=".3" r=".8"><stop offset="0" stop-color="#f6a52c"/><stop offset=".6" stop-color="#d9730f"/><stop offset="1" stop-color="#8f3f0a"/></radialGradient></defs>${back}<g filter="url(#sh)">${midl}</g><g filter="url(#sh)">${front}</g>${fl}${grass}</svg>`;
const t0 = Date.now(); mkdirSync(dirname(OUT), { recursive: true });
const i = await sharp(await render(frag, W, W * 2, AA)).composite([{ input: Buffer.from(svg) }]).webp({ quality: 82, effort: 6 }).toFile(OUT);
console.log(OUT, Math.round(i.size / 1024), "KB", Date.now() - t0, "ms");
