// Art of the birth card "Neelambar": a newborn's swaddle in royal blue silk, closed with a gold safety pin.
//   node scripts/render/birthcard/bb-neelambar.mjs [width] [out] [samples]      the closed cloth
//   HOLE=1 node scripts/render/birthcard/bb-neelambar.mjs …                      the rolled edge around the photo, cut out by the last lines
import sharp from "sharp";
import { LOOK, relief } from "./bb-neelambar.kit.mjs";
const hole = !!process.env.HOLE, [, outArg] = process.argv.slice(2);
const look = LOOK.replace("LCOL=vec3(1.0,.93,.82)", "LCOL=vec3(1.12,1.05,.96)").replace("normalize(vec3(-.62,-.62,.85))", "normalize(vec3(-.58,-.70,.62))").replace("LSOFT .16", "LSOFT .11");

const scene = `
const vec2 P=vec2(33.,88.); // where the pin gathers the cloth
const vec2 Q=vec2(73.5,37.); // the opening
float edge(vec2 p){ float x=p.x-P.x; return (p.y-P.y)*.92+x*.40-.0016*x*x+1.1*sin(p.x*.085+.6)+.5*sin(p.x*.19); } // > 0: the broad lower fold
float edge2(vec2 p){ vec2 q=p-vec2(33.,82.); float s=dot(q,normalize(vec2(.98,.52))); return -s-6.5*sin(clamp(p.y/82.,0.,1.)*3.1)*.6-1.2*sin(p.y*.11); } // > 0: the left flap
// creases that run to a point: sharp on one side, soft on the other
float cre(vec2 p,vec2 c,float n,float sd,float r0,float r1){ vec2 q=p-c; float r=length(q),a=atan(q.y,q.x)/6.2832*n+.55*n2(q*.035+sd); float v=n2(vec2(a*1.0+sd*3.1,r*.012+sd))*.65+n2(vec2(a*2.3+sd,r*.022+5.))*.35; v=abs(v*2.-1.); return (1.-v)*ss(0.,r0,r)*exp(-r/r1); }
float buti(vec2 p){ // small woven flowers in a half-drop
  vec2 g=p/vec2(9.,9.); float c=floor(g.x); g.y+=.5*mod(c,2.); vec2 f=fract(g)-.5; f*=9.; float a=atan(f.y,f.x),r=length(f); float d=r-1.25-.42*cos(a*5.+1.57); d=max(d,.42-r); vec2 h=abs(fract(g+.5)-.5)*9.; d=min(d,length(h)-.28); return ss(.10,-.10,d); }
void surf(vec2 p){
  float e=edge(p), e2=edge2(p); vec2 w=p; float h; float tone=1.; vec2 uvw;
  // the cloth at the back, seen in the opening at the upper right
  h=1.2+3.4*cre(p,vec2(36.,92.),30.,1.,14.,70.)+1.1*fbm(p*.045+3.)+1.1*n2(vec2(dot(p,vec2(.10,.05)),p.y*.01)); uvw=rot(.35)*p; 
#ifdef HOLE
  { float r=length(p-Q), a=atan(p.y-Q.y,p.x-Q.x); float ring=exp(-pow((r-22.6)/2.1,2.)); h+=ring*(3.6+1.5*n2(vec2(a*6.+r*.12,2.))+.8*n2(vec2(a*17.-r*.2,7.)))+2.2*exp(-max(r-23.,0.)/4.)*(n2(vec2(a*7.,r*.1))-.3); if(r<20.8) h=-4.; }
#endif
  float seam=100.;
  if(e2>0.){ float b=bev(-e2,2.6); h=3.2+2.5*b+4.2*cre(p,vec2(35.,87.),34.,4.,16.,80.)+1.0*fbm(p*.05+9.)+.9*exp(-e2/3.5); uvw=rot(-.62)*p; seam=e2; }
  if(e>0.){ float b=bev(-e,3.0); h=6.0+3.0*b+1.1*exp(-e/4.)+5.0*cre(p,P+vec2(1.,-3.),30.,7.,12.,46.)*(1.-.0*e)+1.7*n2(vec2(dot(p,vec2(.055,.13)),dot(p,vec2(-.010,.004))+2.))*ss(8.,50.,e)+.8*fbm(p*.04); uvw=rot(-.40)*p; seam=e; }
  H=h; float m=buti(uvw)*(e>0.?1.-.72*ss(14.,26.,e):1.); float we=.5+.5*sin(uvw.x*34.); float fl=n2(uvw*vec2(1.2,16.));
  C=mix(hx(0x1E3A8A),hx(0x2F55B8),.45+.25*fl); C=mix(C,hx(0x4a72d2),m*.55); R=mix(.40,.30,m); K=.42;
  H+=.018*we+.05*m;
  // the hem: a gold running stitch inside the edge
  if(seam<30.){ float al=e>0.?p.x*1.07:p.y*1.1; float st=max(abs(seam-3.3)-.17,abs(fract(al/2.1)-.5)*2.1-.68); if(st<0.){ C=vec3(.90,.70,.34); R=.42; K=.5; H+=.28*bev(st,.17); } H-=.16*exp(-pow((seam-3.3)/.5,2.)); }
  // woven picture of a rattle, where no photo is given (drawn by draw(), here turned into threads)
  vec4 t=tx(p); if(t.a>.3&&e<0.&&e2<0.){ float th=.5+.5*sin(p.x*26.+p.y*26.); C=mix(C,mix(t.rgb*.72,t.rgb,th),t.a*.84); H+=.16+.07*th; R=.45; K=.35; }
  // the pin
  vec2 c=rot(.30)*(p-P-vec2(1.,3.)); c.x+=1.; float L=16.; float pin=1e3,ph=0.; float base=10.6;
  { float d1=abs(c.y+2.6+.35*cos(c.x*.19))-.62, x1=abs(c.x)-L; d1=max(d1,x1); float d2=abs(c.y-1.9)-.50; d2=max(d2,x1); bool under=c.x>-8.5&&c.x<7.; if(under) d2=1e3;
    float coil=abs(length(c-vec2(-L-1.2,-.35))-2.5)-.66; float cap=bx(c-vec2(L+.6,-.35),vec2(3.1,3.5),2.9);
    if(d1<0.){ C=vec3(1.,.74,.36);K=1.;R=.20;H=base+1.4*bev(d1,.62);E=vec3(0); } if(d2<0.){ C=vec3(1.,.74,.36);K=1.;R=.20;H=base-.6+1.2*bev(d2,.5); }
    if(coil<0.){ C=vec3(1.,.74,.36);K=1.;R=.20;H=base+.3+1.5*bev(coil,.66); } if(cap<0.){ C=vec3(1.,.74,.36);K=1.;R=.20;H=base+.6+2.2*bev(cap,2.2)+.25*ss(.3,.0,abs(length(c-vec2(L+.9,-.35))-1.5)-.1); }
    // the bell on its ring
    vec2 b=p-P-vec2(-16.3,6.6); float rg=abs(length(b-vec2(.4,-5.1))-1.6)-.34; if(rg<0.){ C=vec3(1.,.74,.36);K=1.;R=.2;H=base-1.+.8*bev(rg,.34); }
    float be=length(b)-3.7; if(be<0.){ float z=sqrt(max(3.7*3.7-dot(b,b),0.)); H=max(H,7.6)+z*.85; C=vec3(1.,.74,.36);K=1.;R=.17; float sl=max(abs(b.x)-.32,-(b.y-.2)); sl=min(sl,length(b-vec2(0,.5))-.62); if(sl<0.){ C=vec3(.12,.07,.02);K=.2;R=.9;H-=1.; } H+=.35*ss(.28,.0,abs(b.y+.5)-.1); } }
}`;
// the rattle, drawn flat: a ring, a handle and a round head with a star
const draw = hole ? null : (g) => {
  g.translate(73, 37); g.rotate(0.62); g.scale(0.92, 0.92); g.lineCap = "round"; const gold = "#e8c67a", pale = "#86a4ea", cream = "#fff3d4";
  g.strokeStyle = gold; g.lineWidth = 1.7; g.beginPath(); g.arc(0, 19.3, 4.1, 0, 7); g.stroke();
  g.fillStyle = gold; g.beginPath(); g.roundRect(-1.5, -2, 3, 17.6, 1.4); g.fill(); for (const y of [3.4, 11.4]) { g.beginPath(); g.ellipse(0, y, 2.9, 1.2, 0, 0, 7); g.fill(); }
  g.fillStyle = pale; g.beginPath(); g.arc(0, -9, 11, 0, 7); g.fill(); g.strokeStyle = gold; g.lineWidth = 1; g.beginPath(); g.arc(0, -9, 11, 0, 7); g.stroke();
  g.fillStyle = "#2745a0"; g.fillRect(-10.6, -11.6, 21.2, 5.2); g.fillStyle = gold; g.fillRect(-10.9, -12.5, 21.8, 0.9); g.fillRect(-10.9, -6.4, 21.8, 0.9);
  g.fillStyle = cream; for (let i = -2; i <= 2; i++) { g.beginPath(); for (let k = 0; k < 10; k++) { const r = k % 2 ? 0.75 : 1.7, a = (k * Math.PI) / 5 - Math.PI / 2; g.lineTo(i * 4.1 + r * Math.cos(a), -9 + r * Math.sin(a)); } g.fill(); }
  g.fillStyle = gold; for (const s of [-1, 1]) for (let i = -1; i <= 1; i++) { g.beginPath(); g.ellipse(i * 5, -9 + s * 6.6 - s * Math.abs(i) * 1.1, 0.8, 1.5, i * s * -0.5, 0, 7); g.fill(); }
  g.fillStyle = gold; g.beginPath(); g.arc(0, -20.7, 1.5, 0, 7); g.fill();
};
await relief("bb-neelambar", (hole ? "#define HOLE\n" : "") + scene, { look, draw, expo: 1.0, N: 40, quality: 80, name: hole ? "hole" : "scene" });
if (hole && !outArg) { // keep only the rolled rim: clear inside, fading into the cloth outside
  const f = "public/templates/birthcard/bb-neelambar/hole.webp", k = 10.8, r = 26.3, S = Math.round(2 * r * k), png = await sharp(f).extract({ left: Math.round((73.5 - r) * k), top: Math.round((37 - r) * k), width: S, height: S }).png().toBuffer();
  const mask = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${S}" height="${S}"><defs><radialGradient id="g" gradientUnits="userSpaceOnUse" cx="${S / 2}" cy="${S / 2}" r="${S / 2}"><stop offset=".785" stop-opacity="0"/><stop offset=".797"/><stop offset=".93"/><stop offset=".995" stop-opacity="0"/></radialGradient></defs><rect width="100%" height="100%" fill="url(#g)"/></svg>`);
  const b = await sharp(png).ensureAlpha().composite([{ input: mask, blend: "dest-in" }]).webp({ quality: 84 }).toBuffer(); (await import("node:fs")).writeFileSync(f, b); console.log("hole", S, Math.round(b.length / 1024) + " KB");
}
