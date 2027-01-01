// Art of the birth card "Chandrika": a pearl moon, a backdrop of lilac organza sewn with zari stars, and a second length of organza hung in front of the moon.
//   node scripts/render/birthcard/bb-chandrika.mjs [quick <folder>] [bg|moon|veil]
import { dest, only, quick, shade } from "./bb-akshar.kit.mjs";
const K = "bb-chandrika";

// A hanging sheer cloth is a height field. Where it turns edge-on we look through more thread, so folds are denser; the silk shines along its slopes.
const cloth = `
float fold(vec2 p,float seed){ // soft pleats that gather and open, with a few sharp ones
  float s=0.; float w=p.x+14.*n2(vec2(p.y*.014+seed,p.x*.016))+2.*n2(vec2(p.y*.03+seed*2.,p.x*.04));
  for(int i=0;i<3;i++){ float k=.034*pow(1.95,float(i)), u=w*k+seed*3.1*float(i+1)+.8*n2(vec2(p.y*.014*float(i+1),seed+float(i))); float q=abs(fract(u)-.5)*2.; q=mix(q*q*(3.-2.*q),1.-pow(1.-q,2.6),.5); s+=q*7.2/pow(2.25,float(i))*(.35+.95*n2(vec2(w*.03+float(i)*9.,p.y*.012+seed))); }
  return s; }
vec2 slope(vec2 p,float seed){ float e=.22; return vec2(fold(p+vec2(e,0),seed)-fold(p-vec2(e,0),seed),fold(p+vec2(0,e),seed)-fold(p-vec2(0,e),seed))/(2.*e); }
// a = how much cloth is in the way, l = its light
vec2 sheer(vec2 p,float seed,float thin){ vec2 g=slope(p,seed); float nz=1./sqrt(1.+dot(g,g)*1.6); vec2 q=p+g*.35; float weave=.5+.5*sin(q.x*15.)*sin(q.y*15.);
  float a=1.-pow(1.-thin,1./max(nz*nz,.1)); a*=.93+.1*weave; vec3 n=normalize(vec3(-g*1.1,1)); float dif=.5+.5*dot(n,normalize(vec3(-.5,-.45,.74)));
  float sp=pow(sat(dot(n,normalize(vec3(.34,-.2,.92)))),22.)+.7*pow(sat(dot(n,normalize(vec3(-.52,-.1,.85)))),40.); return vec2(a,.52*dif+.42*sp+.1); }
float star(vec2 p,float r,float k){ float a=atan(p.y,p.x),s=6.2832/k; a=mod(a+s*.5,s)-s*.5; vec2 q=length(p)*vec2(cos(a),abs(sin(a))); vec2 A=vec2(r,0),B=.42*r*vec2(cos(s*.5),sin(s*.5)); vec2 e=B-A,w=q-A; return (e.x*w.y-e.y*w.x)/length(e); } // >0 inside
// small stars of gold thread: rays of stitches that catch the light one by one. Returns premultiplied colour and cover.
vec4 stars(vec2 p,float cell,float keep,float seed,float top){ vec4 o=vec4(0); vec2 c=floor(p/cell);
  for(int j=-1;j<2;j++)for(int i=-1;i<2;i++){ vec2 k=c+vec2(i,j); float h=h2(k+seed*17.); vec2 m=(k+.5)*cell; if(h>keep||(m.x<85.&&m.y>top)||(top>60.&&m.x<48.&&m.y<25.)||(top<60.&&m.x<95.&&m.y>top&&m.y<42.)||(m.x<52.&&m.y>top-62.&&m.y<top-36.)) continue; // no stars under the words
    vec2 q=p-(k+.5+.7*(vec2(h2(k+3.1+seed),h2(k+9.7+seed))-.5))*cell; float big=step(h,keep*.3); float r=mix(.8,1.95,big)*(.85+.4*h2(k+1.3)); float a0=6.28*h2(k+5.5); vec2 z=rot(a0)*q;
    float n=big>.5?8.:5.; float d=star(z,r,n); float sh=smoothstep(-.16,.3,star(rot(a0)*(q-vec2(.16,.26)),r,n)); float al=smoothstep(0.,.07,d);
    float an=atan(z.y,z.x); float st=.5+.5*sin(length(z)*26.+3.*sin(an*n)); float lit=.5+.5*cos(floor((an/6.2832+.5)*n*2.)*2.4+a0*3.); lit=mix(lit,1.,.25); vec3 g=mix(hex(0x6d5020),hex(0xe9c983),lit*.75+.25*st); g=mix(g,vec3(1,.97,.86),pow(lit,6.)*.75*st); g*=.72+.28*smoothstep(0.,.25,d);
    vec4 s=vec4(hex(0x54466f)*sh*.4,sh*.4); s=vec4(s.rgb*(1.-al)+g*al,s.a*(1.-al)+al); o=vec4(s.rgb+o.rgb*(1.-s.a),s.a+o.a*(1.-s.a)); }
  return o; }
vec3 over(vec3 a,vec4 b){ return a*(1.-b.a)+b.rgb; }
`;
const bg = cloth + `
vec4 col(vec2 p){
  float d=length((p-vec2(68,50))*vec2(1,.86)); vec3 c=mix(hex(0xbbb2d2),hex(0xe3deec),exp(-d*d/3400.)); // light behind the cloth comes from the moon
  vec2 q=rot(-.1)*p; vec2 a=sheer(q,2.3,.2); c=mix(c,mix(hex(0x9085b6),hex(0xfcf8fc),a.y),a.x);
  c=over(c,stars(p,13.,.8,1.,82.)); vec2 b=sheer(rot(.07)*p+40.,5.1,.17); c=mix(c,mix(hex(0x968cbc),hex(0xfaf5fb),b.y),b.x*.9);
  c*=1.-.1*smoothstep(60.,150.,length(p-vec2(50,95)));
  return vec4(c,1);
}`;
// moon: 100 units = its picture, radius 43
const moon = cloth + `
vec4 col(vec2 p){ vec2 q=(p-50.)/43.; float r=length(q);
  float halo=.6*pow(1.-sat((r-1.)/.162),2.4); vec4 o=vec4(hex(0xfffaf0)*halo,halo);
  float al=smoothstep(1.,.994,r); if(r<1.){ vec3 n=vec3(q,sqrt(1.-r*r)); vec3 L=normalize(vec3(-.55,-.6,.6));
    vec2 m=q*(1.+.16*r*r)*2.1; float sea=smoothstep(.42,.72,fbm(m+vec2(3.2,1.7)+.5*fbm(m*2.)))*.55+.3*smoothstep(.5,.75,fbm(m*2.7+8.));
    float w=dot(n,L), dif=.55+.45*w; vec3 c=mix(hex(0xa79ac4),hex(0xf9f4ec),smoothstep(.16,1.02,dif)); c=mix(c,hex(0xb5a9c8),sea*.55);
    float nac=n.z*5.+1.6*fbm(m*1.3+2.)+.5*w; vec3 ir=.5+.5*cos(6.2832*(nac*.34+vec3(0.,.33,.62))); c=mix(c,c*(.86+.28*ir),.34*(1.-n.z*.7)); // layers of nacre
    c+=vec3(1,.98,.95)*(.2*pow(sat(dot(n,normalize(L+vec3(0,0,1)))),90.)+.06*pow(sat(dot(n,normalize(L+vec3(0,0,1)))),9.)); c+=hex(0xf2d5dd)*.16*pow(1.-n.z,3.);
    o=vec4(mix(o.rgb,min(c,1.),al),mix(o.a,1.,al)); }
  return vec4(o.rgb/max(o.a,.001),o.a);
}`;
// veil: 100 wide, 150 high, its upper hem hangs in a curve
const veil = cloth + `
float hem(float x){ return 19.-.17*x+9.*sin(3.1416*sat(x/104.))+.9*sin(x*.13+1.)+.25*sin(x*.37); }
vec4 col(vec2 p){ float h=p.y-hem(p.x); vec2 q=rot(.24)*p; q.x+=3.*sin(h*.03); vec2 a=sheer(q+vec2(0,60),8.4,.3);
  float on=smoothstep(0.,.12,h), low=smoothstep(24.,90.,h); float al=mix(a.x,.35*a.x,low)*on; vec3 c=mix(hex(0x7d70a8),hex(0xfffbff),a.y); vec4 o=vec4(c*al,al);
  float fade=1.-smoothstep(100.,148.,p.y); o*=fade;
  float sh=(1.-on)*exp(-max(0.,-h)*.9)*.28*fade; o=vec4(o.rgb+hex(0x54466f)*sh*(1.-o.a),o.a+sh*(1.-o.a));
  // the hem: a rolled edge and a line of zari running stitch
  float e=on*(1.-smoothstep(.55,.75,h)); o=mix(o,vec4(mix(hex(0xa79cc6),hex(0xfffaff),.35+.6*a.y)*.86,.86),e);
  float u=p.x*.62; float st=smoothstep(.16,.07,abs(h-1.5))*smoothstep(.0,.1,fract(u))*smoothstep(.72,.62,fract(u)); vec3 g=mix(hex(0x7a5f2e),hex(0xf0d79a),.35+.65*n2(vec2(floor(u)*3.7,2.))); o=mix(o,vec4(g,1),st);
  vec4 s=stars(p+3.,14.,.85,4.,24.); s*=smoothstep(3.2,4.6,h)*(1.-smoothstep(44.,62.,h)); o=vec4(s.rgb+o.rgb*(1.-s.a),s.a+o.a*(1.-s.a));
  return vec4(o.rgb/max(o.a,.001),o.a);
}`;
const S = quick ? 0.5 : 1;
if (!only || only === "bg") await shade(bg, { W: 1080 * S, N: 10, out: dest(K, "bg"), quality: 84 });
if (!only || only === "moon") await shade(moon, { W: 1000 * S, H: 1000 * S, N: 8, out: dest(K, "moon"), quality: 82 });
if (!only || only === "veil") await shade(veil, { W: 1080 * S, H: 1620 * S, N: 10, out: dest(K, "veil"), quality: 62, alphaQuality: 62 });
