// Art of the grand opening card "Thaan": bolts of cloth on a shop shelf, seen from their folded sides.
//   node scripts/render/bizcard/go-thaan.mjs [width=1080] [out] [samples]
import { LOOK, relief } from "./go-mithai.kit.mjs";

const SHELF = `void surf(vec2 p){ H=0.; C=hx(0x2a1a12)*(.8+.4*fbm(vec2(p.x*.1,p.y*1.6))); R=.7; }`;
// One bolt: u = centre x, centre y, half width, half height; v = kind, colour a, colour b, seed. Folded layers run along it, both ends are rounded.
const BOLT = `
vec3 hx2(float h){ return hx(int(h+.5)); }
void surf(vec2 p){ vec2 q=p-u.xy; float sd_=v.w; q.y-=.35*sin(q.x*.06+sd_*3.)+.22*sin(q.x*.17+sd_*7.); float w=u.z+.5*sin(sd_*9.); float d=bx(q,vec2(w,u.w),u.w*.72); if(d>0.) return;
  float t=q.y/u.w; float body=sqrt(max(0.,1.-pow(abs(t),2.6))); float ends=bev(d,3.4);
  float n=max(3.,floor(u.w*.85)); float l=(t*.5+.5)*n; float lay=abs(fract(l+.10*sin(q.x*.07+sd_*4.)+.0*n2(q))-.5)*2.; // layers of the fold
  float h=3.+5.2*body*(.55+.45*ends); h-=.95*pow(lay,3.)*(.65+.35*n2(vec2(q.x*.08,floor(l)*3.+sd_))); h+=.22*n2(vec2(q.x*.16+sd_*9.,q.y*.5));
  vec2 f=vec2(q.x,(l+sd_*3.)*u.w*2./n); vec3 a=hx2(v.y),b=hx2(v.z),c=a; float k=v.x; float tx_=sin(f.x*12.)*sin(f.y*12.); R=.85; K=0.; vec3 gold=vec3(.90,.68,.30);
  if(k<.5){ // suiting twill
    float tw=.5+.5*sin((f.x+f.y)*7.5); c=mix(a*.86,a*1.1,tw); h+=.07*tw; c=mix(c,b,ss(.06,-.06,abs(mod(f.x,5.2)-2.6)-.07)*.75); }
  else if(k<1.5){ // silk with zari stripes
    R=.34; c=a*(.86+.3*n2(vec2(f.x*2.,f.y*14.))); float m=mod(f.x,9.); float z=ss(.05,-.05,abs(m-4.5)-.75)+ss(.05,-.05,abs(abs(m-4.5)-1.5)-.14); c=mix(c,gold*(.8+.35*sin(f.y*20.)),min(z,1.)); K=min(z,1.)*.9; R=mix(R,.36,z); h+=.06*z; }
  else if(k<2.5){ // ikat: stepped diamonds with feathered edges
    vec2 g=vec2(mod(f.x,8.)-4.,mod(f.y+4.,5.4)-2.7); g.x+=.45*(n2(vec2(f.x*1.2,f.y*9.))-.5)*2.; float m=abs(g.x)*.65+abs(g.y); c=mix(a,b,ss(.12,-.12,abs(m-1.6)-.38)); c=mix(c,vec3(.95,.90,.78),ss(.1,-.1,m-.55)); c=mix(c,gold*.95,ss(.1,-.1,abs(m-2.7)-.12)*.8); R=.55; }
  else if(k<3.5){ // block print buti
    float row=floor(f.y/3.6); vec2 g=vec2(mod(f.x+row*2.6,5.2)-2.6,mod(f.y,3.6)-1.8); float s=length(g*vec2(1.,.9)+vec2(0,.1))-.62-.2*cos(5.*atan(g.y,g.x)); c=mix(a,b,ss(.08,-.08,s)); c=mix(c,a,ss(.07,-.07,length(g)-.2)); float st=seg(g,vec2(0,.5),vec2(.25,1.4))-.09; c=mix(c,b,ss(.06,-.06,st)); c=mix(c,b,ss(.06,-.06,length((g-vec2(.7,1.05))*vec2(1.,1.7))-.3)); }
  else if(k<4.5){ // checks
    float x=ss(.06,-.06,abs(mod(f.x,4.4)-2.2)-.8),y=ss(.06,-.06,abs(mod(f.y,3.4)-1.7)-.6); c=mix(a,b,(x+y)*.45); c=mix(c,gold,ss(.05,-.05,abs(mod(f.x+2.2,4.4)-2.2)-.06)*.8); }
  else if(k<5.5){ // velvet
    c=a*(.72+.5*n2(vec2(f.x*.25,f.y*.7))); R=.95; float rim=ss(.25,1.,abs(t)); c=mix(c,a*1.6+.06,rim*.55); h+=.10*n2(f*14.); }
  else { // brocade: gold vine on silk
    float row=floor(f.y/4.4); vec2 g=vec2(mod(f.x+row*3.3,6.6)-3.3,mod(f.y,4.4)-2.2); float an=atan(g.y,g.x),r=length(g); float z=ss(.07,-.07,abs(r-1.2-.35*cos(6.*an))-.13)+ss(.07,-.07,r-.42)+ss(.07,-.07,abs(g.y-.55*sin(g.x*1.9+1.5)-1.75*sign(g.y)*step(99.,r))-.08)*ss(1.6,1.9,r); z=min(z,1.); c=mix(a*(.85+.25*n2(vec2(f.x*3.,f.y*12.))),gold*(.82+.3*sin(f.x*18.)),z); K=z*.9; R=mix(.42,.34,z); h+=.08*z; }
  // selvedge along the open end, fine weave, dust-dark folds
  c*=.96+.07*tx_; h+=.035*tx_; c*=1.-.30*pow(lay,5.); C=c; H=h; }`;
// The woven label: cream satin cotton, turned edges, running stitch in red.
const LABEL = `void surf(vec2 p){ vec2 q=p-u.xy; q.y+=.25*sin(q.x*.09+1.); float d=bx(q,u.zw,.9); if(d>0.){ return; } float w=sin(p.x*17.)*.5+.5*sin(p.y*17.); H=9.6+.35*bev(d,.8)+.18*fbm(p*.12)*2.+.02*w; R=.8; K=0.; C=hx(0xf4ead6)*(.97+.02*w+.03*fbm(p*.5)); H-=.22*ss(.25,.0,abs(d+2.6)-.1);
  vec2 a=abs(q); bool side=a.x-u.z>a.y-u.w; float s=side?q.y:q.x; float st=mod(s,2.1)-1.05; float b=bx(vec2(st,d+2.6),vec2(.66,.2),.2); if(b<0.){ H+=.42*bev(b,.2); C=hx(0xa8192e)*(.85+.25*sin(s*14.)); R=.6; } }`;
const P = { ink: 0x1e2a44, grey: 0x5d6470, rani: 0xb8164f, sky: 0x8fb1cf, mari: 0xd98412, teal: 0x0e6a6a, ivory: 0xefe2c6, red: 0xa3191f, green: 0x2c5f38, plum: 0x4d1640, choc: 0x4a2c1e, ind: 0x24407a, rose: 0xe2a0a0, black: 0x1b1a20 };
const rows = [[4.6, 1, P.teal, 0], [7.2, 6, P.rani, 0], [5, 0, P.ink, P.sky], [6.4, 3, P.ivory, P.red], [4.4, 5, P.plum, 0], [6.8, 2, P.red, P.black], [5.2, 4, P.mari, P.red], [4.6, 1, P.green, 0], [6.8, 3, P.ind, P.ivory], [5.2, 0, P.grey, P.rose], [7.2, 6, P.plum, 0], [5, 4, P.ivory, P.teal], [4.6, 5, P.choc, 0], [6.8, 2, P.teal, P.mari], [5.4, 1, P.rani, 0], [5, 0, P.choc, P.ivory], [6.2, 3, P.mari, P.red], [5, 5, P.ink, 0], [7, 6, P.red, 0]];
let y = -3.5;
const at = rows.map(([h, kind, a, b], i) => { const c = y + h; y += h * 2 - 0.5; const x = 50 + [1.5, -1, 0.5, -2, 2][i % 5]; return [-4, c - h - 1, 104, c + h + 1, [x, c, 50.5 + [0, -2.2, 0.6, -1][i % 4], h], [kind, a, b, i * 0.37 + 0.2]]; });
console.log("stack ends at", y);
await relief("go-thaan", [SHELF, { glsl: BOLT, at }, { glsl: LABEL, at: [[8, 52, 92, 170, [50, 111, 38.5, 55.5]]] }], { N: 30, quality: 70, look: LOOK.replace("-.62,-.62,.85", "-.45,-.85,.8") });
