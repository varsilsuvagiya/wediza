// Art of the birth card "Kusum": one enormous coral flower in wet watercolour, computed as pigment on paper.
// Every wash is a density field (pools, hard drying edges, back-runs, dry brush); washes lie over each other as coloured glass does.
//   node scripts/render/birthcard/bb-kusum.mjs [quick <folder>]
import { dest, quick, shade } from "./bb-akshar.kit.mjs";

const scene = `
const vec2 C=vec2(79.,157.);
float tooth(vec2 p){ return .55*n2(p*3.1+2.)+.3*n2(p*6.3)+.15*n2(p*12.); } // the hills and hollows of cold-pressed paper
// pigment of one wash. d: distance inside its edge in cqw, wet: 0 dry brush .. 1 very wet, s: seed
float wash(vec2 p,float d,float wet,float s){
  float n=fbm(p*.09+s*7.), m=fbm(p*.3+s*3.); float in_=smoothstep(0.,mix(.16,1.6,smoothstep(.62,.78,n)*wet),d); // some edges stay crisp, some bleed out
  d=max(d,-.5); float e=exp(-d*1.7)*.85*smoothstep(.75,.35,n)+.5*exp(-d*.5)*smoothstep(.3,.6,m); // pigment carried to the drying edge
  float pool=.42+1.15*pow(fbm(p*.055+s*11.+.6*vec2(m,n)),1.5)+.3*(m-.5);
  float b=fbm(p*.075+s*5.)+.11*fbm(p*.9+s); float bk=b-.56; float run=smoothstep(0.,.012,bk)*exp(-bk*16.); pool+=.55*run*wet-.34*smoothstep(-.005,.09,bk)*wet; // back-run: a cauliflower edge with a pale inside
  float t=tooth(p); float gran=1.+.5*(t-.5)*wet; float dry=smoothstep(.0,.2,t-mix(.82,-.3,smoothstep(0.,.35,wet)));
  return max(0.,in_*(pool+e)*gran)*mix(dry,1.,step(.35,wet)); }
// one petal: direction a, length R, half width w (radians)
vec4 petal(vec2 p,float a,float R,float w,float s){
  vec2 q=p-C; q+=2.6*(vec2(fbm(p*.075+s),fbm(p*.075+s+20.))-.5)*2.+.5*(vec2(n2(p*.55+s),n2(p*.55+s+9.))-.5);
  float r=length(q), t=atan(q.y,q.x)-a; t=atan(sin(t),cos(t)); float u=t/w; if(abs(u)>1.25) return vec4(0);
  float lim=R*pow(max(0.,1.-pow(abs(u),3.2)),.42)*(1.+.05*sin(u*5.+s*9.)+.032*sin(u*11.+s*4.)+.018*sin(u*23.+s*2.)+.13*(n2(vec2(u*2.6,s*9.))-.5)) - R*.05*exp(-pow(u*5.+.6*sin(s*40.),2.)); // ruffled, with one dip
  float d=min(lim-r,(1.-abs(u))*w*r*.9+.3); if(d<-.5) return vec4(0);
  float x=r/R; float wet=.55+.45*n2(p*.03+s*2.); float D=wash(p,d,wet,s);
  float vein=n2(vec2(t*36.+1.5*n2(p*.1),r*.05+s*3.)); D*=.74+.5*mix(.5,vein,smoothstep(.1,.5,x)*.9); D+=.22*smoothstep(.72,.98,vein)*smoothstep(.05,.3,x)*(1.-smoothstep(.55,.9,x))*step(0.,d);
  D*=mix(1.5,.72,smoothstep(.08,.55,x))+.42*smoothstep(.66,.98,x); // deep throat, pale middle, charged rim
  return vec4(D,x,d,wet); }
vec3 K(vec3 c){ return -log(max(c,.004)); }
float leaf(vec2 p,vec2 a,float ang,float L,float W,float s,out float rib){ vec2 q=rot(ang)*(p-a); q+=1.1*(vec2(fbm(p*.12+s),fbm(p*.12+s+8.))-.5); float x=q.x/L; float c=.12*L*sin(x*2.6); float y=q.y-c; rib=abs(y)-.16-.3*x; float h=W*pow(max(0.,sin(3.1416*pow(sat(x),.8))),.85); float d=min(h-abs(y),min(q.x,L-q.x)); rib=abs(y)/max(W,.1); return d; }
float drop(vec2 p,vec2 c,float r,float s){ vec2 q=p-c; q+=.05*r*vec2(sin(atan(q.y,q.x)*3.+s*8.),cos(atan(q.y,q.x)*2.+s*5.)); return r-length(q); }
vec4 col(vec2 p){ p.y-=11.;
  vec3 A=vec3(0); // absorbance so far
  vec3 coral=K(vec3(.965,.43,.30)), rose=K(vec3(.90,.27,.30)), sun=K(vec3(.995,.66,.33)), green=K(vec3(.47,.60,.37)), olive=K(vec3(.62,.64,.30)), ink=K(vec3(.33,.12,.17));
  // petals, back ring then front ring
  float a0[8]=float[8](-2.78,-1.68,-.66,.4,1.5,2.48,-2.22,-1.12); float R0[8]=float[8](59.,60.,54.,50.,48.,57.,49.,50.); float w0[8]=float[8](.74,.72,.72,.7,.7,.72,.66,.68);
  float cover=0.;
  for(int i=0;i<8;i++){ float s=float(i)*1.37+.6; vec4 q=petal(p,a0[i],R0[i],w0[i],s); if(q.z>-.3) cover=max(cover,smoothstep(-.3,.25,q.z)); if(q.x<=0.) continue; float hue=fbm(p*.05+s*4.); vec3 k=mix(mix(coral,sun,smoothstep(.42,.72,hue)*.75),rose,smoothstep(.55,.25,hue)*.55+.55*(1.-smoothstep(.1,.4,q.y))); A+=k*q.x*(i>5?.72:.64); }
  // leaves, behind: the brush went round the flower and left a hair of white
  float keep=1.-cover;
  float rb; float d=leaf(p,vec2(97,128),1.95,46.,9.5,1.3,rb); if(d>-.4){ float D=wash(p,d,.8,3.3)*(.75+.35*smoothstep(0.,.5,rb)); A+=mix(green,olive,smoothstep(.35,.7,fbm(p*.07+4.)))*D*.95*keep; }
  d=leaf(p,vec2(40,178),-2.85,44.,8.5,4.1,rb); if(d>-.4){ float D=wash(p,d,.75,6.1)*(.75+.4*smoothstep(0.,.5,rb)); A+=mix(green,olive,smoothstep(.4,.7,fbm(p*.06+1.)))*D*.9*keep; }
  // the heart: dark pigment dropped into the wet throat, then stamens
  vec2 q=p-C; float r=length(q), t=atan(q.y,q.x); float hr=7.6+2.4*fbm(q*.16+9.)+1.1*n2(vec2(cos(t),sin(t))*5.+4.); float hd=hr-r; A+=ink*((.8*wash(p,hd,.9,9.1)+.75*smoothstep(0.,5.,hd))*step(0.,hd)+.42*exp(-max(0.,-hd)*.34)*fbm(p*.25)*step(hd,0.)*smoothstep(0.,.2,n2(vec2(t*14.,1.))));
  for(int i=0;i<46;i++){ float f=float(i); float a=f*2.39996+.3*h2(vec2(f,2.)), L=11.5+8.5*h2(vec2(f,5.)); vec2 e=C+L*vec2(cos(a),sin(a))*vec2(1,.97); vec2 m=C+6.*vec2(cos(a),sin(a)); vec2 v=e-m,g=p-m; float h=sat(dot(g,v)/dot(v,v)); float l=length(g-v*h+.5*sin(h*3.14)*vec2(-v.y,v.x)/L*(h2(vec2(f,8.))-.5)*4.); A+=ink*.62*smoothstep(.2,.07,l)*(.5+.8*tooth(p)); float o=drop(p,e,.55+.55*h2(vec2(f,9.)),f); A+=ink*1.25*smoothstep(0.,.12,o)*(.6+.8*exp(-max(o,0.)*3.)); }
  // runs of paint and spatter
  for(int i=0;i<5;i++){ float f=float(i); float x0=28.5+f*4.6, y0=170., L=14.+17.*h2(vec2(f,6.)); float x=x0+.5*sin(p.y*.22+f*2.)+.3*n2(vec2(p.y*.5,f)); float w=.34+.2*n2(vec2(p.y*.3,f*3.)); float dd=min(w-abs(p.x-x),min(p.y-y0,y0+L-p.y)); dd=max(dd,drop(p,vec2(x0+.5*sin((y0+L)*.22+f*2.)+.15,y0+L),.95,f)); if(f==1.||f==3.) A+=(1.-cover)*coral*smoothstep(0.,.1,dd)*(.34+.6*exp(-max(dd,0.)*5.)); }
  for(int i=0;i<64;i++){ float f=float(i); float a=-3.3+2.2*h2(vec2(f,11.)), L=44.+48.*pow(h2(vec2(f,12.)),1.7); vec2 c=C+L*vec2(cos(a),sin(a)); float z=pow(h2(vec2(f,13.)),5.)*1.7+.13; if(c.y<98.||(c.x<46.&&c.y<112.)) continue; float o=drop(p,c,z,f); if(o>0.) A+=mix(coral,f>50.?green:rose,step(.6,h2(vec2(f,14.))))*(.34+.75*exp(-o*3.4))*smoothstep(0.,.1,o); }
  vec3 paper=hex(0xfff9f4)*(1.-.035*(tooth(p*.8)-.45)); vec2 bl=p-vec2(70,120); paper=mix(paper,hex(0xfbe3d6),.5*exp(-dot(bl,bl)/2600.)*smoothstep(.25,.7,fbm(p*.03+3.))); // a faint first wash
  return vec4(paper*exp(-A),1);
}`;
await shade(scene, { W: quick ? 540 : 1080, N: quick ? 3 : 8, tile: 32, out: dest("bb-kusum", "bg"), quality: 72 });
