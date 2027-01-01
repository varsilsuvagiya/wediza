// Art of the baby shower card "Teen Cup": a balcony at blue hour, two cups of chai and one tiny silver cup between them.
//   node scripts/render/babycard/bs-teen-cup.mjs [width=860] [samples=44] [out=public/templates/babycard/bs-teen-cup/scene.webp]
// Path-traced with the kit in bs-achaar.mjs; the city is painted in sky(), the steam is drawn on top in 2D. Units: cqw, y goes up.
import { args, render } from "./bs-achaar.mjs";

const SCENE = `
#define EPS .025
#define FAR 700.
#define BOUNCES 4
#define LPOS vec3(15,57.5,-9)
#define LR 2.2
const vec3 LCOL=vec3(1150,560,190);
const vec3 SUN=normalize(vec3(.55,.55,.62)); const float SUNR=.35; const vec3 SUNC=vec3(.42,.50,.64);
const float G=38.;
void cam(vec2 p,out vec3 ro,out vec3 rd){ ro=vec3(50,172,420); rd=normalize(vec3(p,0)-ro); }
float gobo(vec3 p,vec3 l){ return 1.; }
vec3 city(vec3 c,vec2 p,float w,float base,float amp,vec3 col,float lit,float sd_){
  float i=floor(p.x/w), f=p.x-i*w; float h=base+amp*h1(i*1.7+sd_), k=h1(i*3.1+sd_); float in_=step(w*.03,f)*step(f,w*(.80+.2*k)); float top=h;
  if(k>.86) top=h+sqrt(max(0.,w*w*.13-pow(f-w*.45,2.))); // dome
  else if(k>.74) top=h+7.5*(1.-pow(min(abs(f-w*.45)/2.7,1.),1.7))+step(abs(f-w*.45),.13)*1.8+smoothstep(.55,.3,abs(f-w*.45))*.7; // temple spire
  else if(k>.45) top=h+(f>w*.2&&f<w*.42?2.1:0.)*step(.25,fract(k*9.))+step(abs(f-w*.62),.09)*4.5; // water tank, aerial
  float m=step(p.y,top); m*=max(in_,step(p.y,base-2.)); c=mix(c,col*(.92+.16*h1(i+sd_)),m);
  vec2 g=vec2(f/1.55,(p.y-h)/2.25), q=fract(g)-.5; float on=step(1.-lit,h2(floor(g)+i*7.+sd_)); float wn=smoothstep(.27,.2,abs(q.x))*smoothstep(.33,.27,abs(q.y))*step(p.y,h-.6)*in_*m; 
  return mix(c,mix(col*.80,vec3(1.05,.62,.24)*(.7+.5*h1(i+floor(g.y)*3.)),on),wn*(on>.5?.95:.5)); }
vec3 sky(vec3 d,int b){
  if(b>0) return mix(vec3(.50,.40,.36),vec3(.42,.58,.80),smoothstep(-.1,.5,d.y))*(.9+.2*d.z)*mix(1.,.22,smoothstep(.16,.0,abs(abs(d.x+.06)-.42)-.13)*smoothstep(-.1,.2,d.z));
  vec2 p=vec2(50.+420.*d.x/-d.z,172.+420.*d.y/-d.z);
  vec3 c=mix(vec3(.86,.70,.60),vec3(.73,.82,.91),smoothstep(74.,104.,p.y)); c=mix(c,vec3(.56,.72,.88),smoothstep(104.,200.,p.y));
  float cl=fbm(vec3(p.x*.022,p.y*.10,2.)); c=mix(c,vec3(.93,.86,.84),smoothstep(.47,.72,cl)*.42*smoothstep(190.,110.,p.y));
  c=city(c,p+vec2(3,0),9.,76.,13.,vec3(.44,.55,.70),.10,1.); c=city(c,p+vec2(7,0),12.5,66.,13.,vec3(.245,.345,.52),.20,5.); c=city(c,p,17.,52.,12.,vec3(.095,.155,.285),.30,9.);
  return c; }
float cup(vec3 p,float s,float side){ // p from the foot; side: where the handle points
  p/=s; float r=length(p.xz), y=p.y; float R=5.2+5.3*pow(clamp(y/21.,0.,1.),.55)+.35*smoothstep(19.,21.5,y); float o=max(abs(r-R+.55)-.5,abs(y-11.2)-10.2); o=length(max(vec2(abs(r-R+.55)-.25,abs(y-11.2)-9.9),0.))-.3; float fl=max(r-R+.4,abs(y-1.4)-.8); float ft=max(abs(r-4.7)-.7,abs(y-.6)-.6); float d=min(min(o,fl),ft-.1);
  vec3 h=p-vec3(side*10.1,11.8,0); float a=length(vec2(length(h.xy*vec2(1.,.82))-5.,h.z*.72))-.85; a=max(a,-(r-R+.3)); d=smin(d,a,1.1); return d*.8*s; }
float saucer(vec3 p,float s){ p/=s; float r=length(p.xz); float z=.5+.022*max(r-6.,0.)*max(r-6.,0.); return max(abs(p.y-z)-.34,r-15.5)*.8*s; }
const vec3 A=vec3(41,38,2), B=vec3(80,38,0), S=vec3(61,38,20), N=vec3(15,38,-9);
float map(vec3 p){
  float d=box(p-vec3(50,G-3.2,4),vec3(160,3.2,37),1.1); id=1; d=d*1.;
  U(d,box(p-vec3(50,G-34.,0),vec3(160,27.8,36),.4),2);
  U(d,cyl(p-vec3(50,G-7.2,0),1.,1.,.5)+1e3,2);
  if(p.y<36.8) return d; if(p.y>90.) return p.y-88.;
  float bd=max(p.z-36.,-p.z-24.); if(bd>4.) return min(d,bd-2.);
  U(d,cup(p-A-vec3(0,.9,0),1.,-1.),3); U(d,saucer(p-A,1.),4); U(d,cup(p-B-vec3(0,.9,0),1.,1.),3); U(d,saucer(p-B,1.),4);
  { vec3 q=p-A-vec3(0,20.1,0); float w=.10*sin(length(q.xz-vec2(2,1))*3.); U(d,max(length(q.xz)-9.75,abs(q.y-w)-.3)*.8,5); q=p-B-vec3(0,20.,0); U(d,max(length(q.xz)-9.75,abs(q.y)-.3)*.8,5); }
  { vec3 q=(p-S)/1.15; float r=length(q.xz),y=q.y; float R=3.6+1.5*smoothstep(1.,11.5,y)+.5*smoothstep(10.2,12.,y)-.5*smoothstep(3.2,1.4,y)*smoothstep(-.2,1.6,y); float o=length(max(vec2(abs(r-R)-.1,abs(y-6.1)-5.8),0.))-.22; o=min(o,max(r-R,abs(y-1.)-.8)); o=min(o,length(vec2(r-R-.15,y-12.))-.34); float a=mod(atan(q.x,q.z)+.1309,.2618)-.1309; o=min(o,length(vec3(a*R,y-9.,r-R-.2))-.36); o=min(o,length(vec2(r-R-.15,y-7.9))-.16); o=min(o,length(vec2(r-4.3,y-.35))-.35); U(d,o*.8,6); }
  { vec3 q=p-N; float r=length(q.xz),y=q.y; float o=cyl(q-vec3(0,1.6,0),8.4,1.6,.5); o=min(o,cyl(q-vec3(0,4.,0),7.,.9,.4)); float ro=clamp((y-29.)/9.,0.,1.); o=min(o,max(r-(8.2-6.4*sqrt(ro)),max(28.4-y,y-37.6))*.7); o=min(o,cyl(q-vec3(0,28.4,0),8.6,.8,.4)); o=min(o,length(q-vec3(0,39.,0))-1.7); o=min(o,length(vec2(length(q.xy-vec2(0,43.6))-3.4,q.z))-.5);
    float a=atan(q.x,q.z), m=mod(a+.5236,1.0472)-.5236; vec3 l=vec3(sin(m)*r,y,cos(m)*r); o=min(o,max(length(l.xz-vec2(0,6.6))-.62-.18*sin(y*2.),abs(y-16.)-12.)); o=min(o,length(vec2(length(vec2(l.x,y-25.))-2.9,l.z-6.5+.06*l.x*l.x))-.34); U(d,o*.85,7);
    U(d,cyl(q-vec3(0,8.5,0),3.3,4.,.5),8); vec3 f=q-vec3(.15*sin(y),17.,0); f.xz*=1.+.085*max(f.y+1.,0.)*2.; U(d,(length(f*vec3(1.,.42,1.))-1.55)*.5,9); }
  return d;
}
float tile(vec2 p){ // painted blue: a four-petal flower with leaves and a lattice border
  vec2 q=abs(p); if(q.y>q.x) q=q.yx; float a=atan(p.y,p.x), r=length(p); float pe=r-3.3*pow(abs(cos(a*2.)),.45)*(.75+.25*cos(a*4.)); float d=abs(pe+.3)-.28; d=min(d,r-.75); d=min(d,max(pe+1.3,1.3-r)); vec2 c=abs(p)-5.1; float k=length(c); d=min(d,abs(k-2.1)-.26); d=min(d,k-.85); float m=length((rot(.7854)*(abs(p)-3.35))*vec2(.5,1.3))-.72; return min(d,m); }
M mat(int i,vec3 p,inout vec3 n){
  if(i==1){ float v=fbm(vec3(p.x*.05,p.z*.09,p.y*.1)); float ve=smoothstep(.06,.0,abs(v-.47))*.4; vec3 c=vec3(.40,.44,.50)*(.86+.28*fbm(p*.2))*(1.-.35*ve); n+=.02*(vec3(n3(p*1.3),0,n3(p*1.3+4.))-.5); return M(c,.34,.045,vec3(0)); }
  if(i==2){ vec2 q=vec2(mod(p.x-50.+6.4,12.8)-6.4,mod(p.y-14.9+6.4,12.8)-6.4); float gr=max(abs(q.x),abs(q.y))-6.15; vec2 t=floor((p.xy-vec2(50.-6.4,8.5))/12.8); float w=.12*(n3(p*1.7)-.5); vec3 c=mix(vec3(.66,.72,.78),mix(vec3(.030,.095,.30),vec3(.07,.20,.46),n3(p*.5)),smoothstep(.12,-.12,tile(q)+w)); c*=.9+.14*h2(t+5.); n.xy+=.05*(vec2(h2(t),h2(t+9.))-.5); if(gr>0.){ c=vec3(.42,.43,.44); return M(c,1.,0.,vec3(0)); } return M(c,.18,.05,vec3(0)); }
  if(i==3||i==4){ vec3 q=p-(p.x<61.?A:B); float a=atan(q.x,q.z), r=length(q.xz), y=q.y-.9; vec3 w=vec3(.80,.80,.77), bl=mix(vec3(.022,.075,.26),vec3(.05,.15,.40),n3(p*.9)); float d=1.;
    if(i==3){ bool in_=dot(n.xz,q.xz)<0.; if(!in_&&r<11.6){ d=min(abs(y-20.)-.42,abs(y-4.4)-.28); d=min(d,abs(y-18.6)-.12); float m=mod(a+.2618,.5236)-.2618; vec2 u=vec2(m*9.,y-11.3); float k=atan(u.y,u.x); d=min(d,length(u)-1.5-.95*abs(cos(k*2.5))); d=max(d,-(length(u)-.55)); vec2 e=vec2((mod(a,.5236)-.2618)*9.,y-11.3); d=min(d,length(vec2(e.x,e.y*.36))-.52); d=min(d,length(vec2(abs(u.x)-1.3,(y-6.6)*1.))-.36); d=min(d,length(vec2(abs(u.x)-1.3,(y-16.5)*1.))-.36); } }
    else { d=min(abs(r-14.3)-.45,abs(r-12.9)-.12); float m=mod(a+.1309,.2618)-.1309; d=min(d,length(vec2(m*r,(r-10.9)*.55))-.6); }
    return M(mix(w,bl,smoothstep(.1,-.1,d)),.12,.05,vec3(0)); }
  if(i==5){ vec3 q=p-(p.x<61.?A:B); float r=length(q.xz); vec3 c=mix(vec3(.47,.215,.07),vec3(.62,.36,.16),smoothstep(7.6,9.,r)+.35*smoothstep(.5,.7,fbm(vec3(q.xz*.45,1.)))); return M(c,.12,.03,vec3(0)); }
  if(i==6){ n+=.05*(vec3(n3(p*.9),n3(p*.9+5.),n3(p*.9+9.))-.5); return M(vec3(.90,.90,.92),.22,1.,vec3(0)); }
  if(i==7){ n+=.05*(vec3(n3(p*1.1),n3(p*1.1+5.),n3(p*1.1+9.))-.5); return M(vec3(.72,.44,.15)*(.8+.3*n3(p*.5)),.36,1.,vec3(0)); }
  if(i==8) return M(vec3(.85,.72,.52),.7,.03,vec3(1.1,.48,.12)*smoothstep(3.,12.6,p.y-N.y));
  return M(vec3(0),1.,0.,mix(vec3(3.2,1.5,.4),vec3(3.6,2.7,1.5),smoothstep(3.,-2.,p.y-N.y-17.)));
}`;

/** Warm halo of the lantern and the steam of the two cups. */
function air(g) {
  let s = 5; const R = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const halo = (x, y, r, c, a) => { const f = g.createRadialGradient(x, y, 0, x, y, r); f.addColorStop(0, `rgba(${c},${a})`); f.addColorStop(0.35, `rgba(${c},${a * 0.35})`); f.addColorStop(1, `rgba(${c},0)`); g.fillStyle = f; g.fillRect(x - r, y - r, 2 * r, 2 * r); };
  halo(14.9, 144.5, 24, "255,188,110", 0.5); halo(14.9, 144.5, 8, "255,230,180", 0.45);
  for (const [cx, seed] of [[41, 1], [79.3, 4]]) for (let w = 0; w < 3; w++) {
    const x0 = cx + (w - 1) * 3.6, p1 = seed + w * 2.1 + R();
    for (let i = 0; i < 90; i++) { const t = i / 89, x = x0 + Math.sin(t * 5.2 + p1) * (0.6 + 2.6 * t), y = 138 - t * (17 + 4 * w), r = 0.8 + 2 * t, a = 0.075 * Math.sin(Math.PI * Math.min(1, t * 1.05)) ** 0.8; halo(x, y, r, "255,250,244", a); }
  }
}
await render("bs-teen-cup", SCENE, { ...args(process.argv.slice(2)), exposure: 0.95, post: air });
