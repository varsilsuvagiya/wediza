// Draws the art of the baby card "Chhatri": a silk umbrella with jasmine strings, ray-marched in Chrome.
//   node scripts/render/babycard/bs-chhatri.mjs [width=1080] [aa=3] [out=public/templates/babycard/bs-chhatri/chhatri.webp]
// Units: 1 = 1% of the card width; the card is 100 x 200, the art 100 x 214 (crowded cards slide it up). Orthographic camera looking 48 degrees down.
import { mkdirSync } from "node:fs";
import { dirname } from "node:path";
import { chromium } from "playwright-core";
import sharp from "sharp";

const W = Number(process.argv[2] ?? 1080), AA = Number(process.argv[3] ?? 3);
const OUT = process.argv[4] ?? "public/templates/babycard/bs-chhatri/chhatri.webp";
const frag = `#version 300 es
precision highp float; precision highp int; uniform vec2 off; uniform float W; uniform int AA; out vec4 o;
const float PI=3.14159265, R=44., H=17., SE=.743, CE=.669; const vec2 C=vec2(40.,35.);
float h1(float n){ return fract(sin(n*127.1+3.7)*43758.5453); }
float h2(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
float vn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y); }
float fbm(vec2 p){ float s=0.,a=.5; for(int i=0;i<4;i++){ s+=a*vn(p); p=p*2.03+7.1; a*=.5; } return s; }
float smin(float a,float b,float k){ float h=max(k-abs(a-b),0.)/k; return min(a,b)-h*h*k*.25; }
mat2 rot(float a){ float c=cos(a),s=sin(a); return mat2(c,-s,s,c); }
float ell(vec3 p,vec3 r){ float k0=length(p/r),k1=length(p/(r*r)); return k0*(k0-1.)/max(k1,1e-4); }

// --- canopy ---
const float N=16.;
float sector(float a){ float s=fract(a/(2.*PI)*N); return abs(2.*s-1.); } // 1 on a rib, 0 mid panel
float rimR(float u){ return R*(1.-.05*(1.-u*u)); }
float top(float r,float u){ float t=r/R; return H*(1.-pow(t,2.2))-3.1*(1.-pow(u,1.5))*t*t; }
float mat;
float umb(vec3 p){
  float r=length(p.xz), a=atan(p.z,p.x), u=sector(a), Rr=rimR(u), t=top(min(r,Rr),u);
  float d=max(abs(p.y-t)*.62-.12, r-Rr); mat=1.;
  float fr=sin(a*N*9.)*.45+sin(a*N*4.+1.)*.3; float low=-7.2-1.1*abs(sin(a*N*2.)); // frill under the rim
  float v=max(abs(r-Rr-fr*smoothstep(0.,-4.,p.y-t)-.25)*.6-.1, max(p.y-t, t-5.4-.9*abs(sin(a*N*2.))-p.y)); if(v<d){ d=v; mat=2.; }
  float rib=max(length(vec2((1.-u)*r*PI/N, p.y-t))-.26, r-R-.9); if(rib<d){ d=rib; mat=3.; }
  vec3 q=p-vec3(0.,H,0.); // finial
  float f=ell(q-vec3(0,.3,0),vec3(4.,.9,4.)); f=smin(f,length(q-vec3(0,2.4,0))-1.9,.5); f=smin(f,ell(q-vec3(0,4.6,0),vec3(1.1,.6,1.1)),.4); f=smin(f,ell(q-vec3(0,6.4,0),vec3(.8,1.7,.8)),.5);
  if(f<d){ d=f; mat=3.; } return d; }
vec3 nU(vec3 p){ vec2 e=vec2(.03,-.03); return normalize(e.xyy*umb(p+e.xyy)+e.yyx*umb(p+e.yyx)+e.yxy*umb(p+e.yxy)+e.xxx*umb(p+e.xxx)); }

// --- jasmine strings: x position i*5.7+2, hang straight down in screen space ---
const float SP=5.7;
float sx(float i){ return 3.+i*SP+(h1(i)-.5)*.8; }
float sTop(float x){ float q=clamp((x-C.x)/R,-.999,.999); return C.y+R*sqrt(1.-q*q)*SE+1.6; }
float sEnd(float i){ float e=193.; if(i>.5)e=181.; if(i>1.5)e=160.; if(i>2.5)e=129.; if(i>3.5)e=99.; if(i>4.5)e=86.+4.*sin(i*2.); if(i>9.5)e=79.-2.*(i-10.); return e; }
float flower(vec3 q,float s){ // open jasmine facing +z
  float r=length(q.xy),a=atan(q.y,q.x); float k=2.*PI/6.; a=mod(a+k*.5,k)-k*.5; vec3 w=vec3(r*cos(a),r*sin(a),q.z);
  w.z-=.16*w.x*w.x/s; float d=ell(w-vec3(1.02*s,0,0),vec3(.86*s,.4*s,.16*s)); return smin(d,length(q-vec3(0,0,.05))-.28*s,.15); }
float bud(vec3 q,float s){ return smin(ell(q-vec3(0,-.55*s,0),vec3(.42,.95,.42)*s),ell(q-vec3(0,.6*s,0),vec3(.17,.75,.17)*s),.25); }
float jmat;
float jas(vec3 p,float i,float yt,float ye){ // p: x right, y down, z to viewer, relative to the string
  float d=max(length(p.xz)-.14,max(yt-p.y,p.y-ye)); jmat=4.; float c=floor((p.y-yt)/2.35);
  for(float j=-1.;j<=1.;j++){ float n=c+j; float y=yt+(n+.5)*2.35; if(n<0.||y>ye-1.5) continue; float h=h1(n*1.7+i*31.); vec3 q=p-vec3(0,y,0);
    float period=mod(n+i*3.,9.);
    if(period<1.){ float m=length(q)-1.22+.13*sin(9.*atan(q.x,q.z))*sin(q.y*6.); if(m*.7<d){ d=m*.7; jmat=6.; } continue; }
    vec3 w=q; w.x+=(h-.5)*.7; w.z-=.75; w.xy=rot(h*6.)*w.xy; w.yz=rot((h1(n+i*7.)-.5)*.9)*w.yz; w.xz=rot((h-.5)*1.3)*w.xz; float f=flower(w,1.06)*.8; if(f<d){d=f;jmat=5.;}
    float sd=h>.5?1.:-1.; for(float b=-1.;b<=1.;b+=2.){ vec3 v=q-vec3(b*.95,.5*b*sd,0.); v.xy=rot(b*(1.15+.5*h))*vec2(v.x,-v.y); v.y=v.y; float e=bud(v,.85); if(e<d){d=e;jmat=5.;} }
  }
  vec3 q=p-vec3(0,ye,0); float m=length(q)-1.75+.2*sin(11.*atan(q.x,q.z)+q.y*2.)*sin(q.y*4.5); m*=.6; if(m<d){ d=m; jmat=6.; }
  float g=ell(q-vec3(0,2.5,0),vec3(.5,.9,.5)); if(g<d){ d=g; jmat=3.; } return d; }
vec3 nJ(vec3 p,float i,float a,float b){ vec2 e=vec2(.02,-.02); return normalize(e.xyy*jas(p+e.xyy,i,a,b)+e.yyx*jas(p+e.yyx,i,a,b)+e.yxy*jas(p+e.yxy,i,a,b)+e.xxx*jas(p+e.xxx,i,a,b)); }
bool hitJ(vec2 s,out vec3 hp,out float hi,out float t0,out float t1){ float c=floor((s.x-3.)/SP+.5); float best=-1e9; bool ok=false;
  for(float k=-1.;k<=1.;k++){ float i=c+k; if(i<0.||i>14.) continue; float x=sx(i); if(abs(s.x-x)>2.9) continue; float a=sTop(x),b=sEnd(i); if(s.y<a-1.5||s.y>b+4.) continue; 
    float z=3.; for(int n=0;n<46;n++){ vec3 p=vec3(s.x-x,s.y,z); float d=jas(p,i,a,b); if(d<.012){ if(z>best){best=z;hp=p;hi=i;t0=a;t1=b;ok=true;} break; } z-=d*.85; if(z<-3.) break; } } return ok; }

vec3 gold(vec3 n,vec3 v,vec3 l){ vec3 r=reflect(-v,n); float e=.25+.75*smoothstep(-.3,.9,r.y)+.5*smoothstep(.6,.95,dot(r,l)); e*=.75+.25*sin(r.x*6.+r.y*4.); return vec3(.78,.43,.10)*e+vec3(1.,.85,.5)*pow(max(dot(r,l),0.),30.)*1.3; }
float dia(vec2 p,float s){ return smoothstep(.08,-.08,abs(p.x)+abs(p.y)-s); }
vec3 silk(vec3 p,vec3 n,vec3 v,vec3 l,out float zari){
  float r=length(p.xz),a=atan(p.z,p.x),t=r/R,u=sector(a); float s=fract(a/(2.*PI)*N)*2.-1.; float id=floor(a/(2.*PI)*N); float w=r*PI/N; // half width
  vec2 m=vec2(s*w,r); zari=0.;
  vec3 c=mod(id,2.)<1.?vec3(.80,.20,.012):vec3(.90,.33,.02);
  for(float k=0.;k<4.;k++){ float rr=R*(.33+.105*k); vec2 q=m-vec2(0.,rr); float z=.75+.16*k; float l1=length(q); // florets on the panels
    float pet=l1-z*(.62+.42*cos(atan(q.x,q.y)*6.)); zari=max(zari,smoothstep(.1,-.1,pet)*smoothstep(.12,.26,l1)); }
  for(float k=0.;k<3.;k++){ float rr=R*(.385+.105*k); vec2 q=vec2(abs(m.x)-w*.52,m.y-rr); zari=max(zari,dia(q,.5)); }
  float med=R*.235; if(r<med){ float pa=cos(a*16.)*.5+.5; c=vec3(.03,.30,.34); zari=max(zari,smoothstep(.5,.35,abs(r-med*(.62+.22*pa)))+smoothstep(.45,.3,abs(r-med*.5))); }
  float edge=rimR(u)-r; // border follows the scalloped edge
  if(edge<7.6){ c=vec3(.025,.27,.31); float k=a*N*8./(2.*PI); float tri=abs(fract(k)-.5)*2.; zari=max(zari,smoothstep(.1,-.1,(edge-2.1)-(1.-tri)*3.6)*step(1.9,edge)); zari=max(zari,smoothstep(.35,.2,length(vec2((fract(k+.5)-.5)*2.*PI*r/(N*8.),edge-5.5))));}
  zari=max(zari,smoothstep(.1,-.05,abs(edge-7.6)-.42)); zari=max(zari,smoothstep(.1,-.05,abs(edge-8.9)-.14)); zari=max(zari,smoothstep(.1,-.05,abs(edge-.8)-.8)); zari=max(zari,smoothstep(.1,-.05,abs(r-med)-.35));
  float th=.92+.08*sin(m.x*26.)*sin(r*9.); 
  float dif=max(dot(n,l),0.); float sh=pow(1.-max(dot(n,v),0.),2.2); vec3 hv=normalize(l+v); float sp=pow(max(dot(n,hv),0.),14.);
  vec3 col=c*(.12+.92*dif)*th+c*sh*.55*vec3(1.,.55,.9)+mix(c,vec3(1.,.8,.5),.3)*sp*.35;
  vec3 g=vec3(1.,.66,.22)*(.22+.8*dif)+vec3(1.,.85,.5)*pow(max(dot(n,hv),0.),40.)*1.1; g*=.8+.35*h2(floor(vec2(m.x*9.,r*9.)));
  col=mix(col,g,zari*.92); col*=mix(.55,1.,smoothstep(0.,.55,1.-u)*.5+.5*smoothstep(.98,.9,u)+.0); return col; }

float umbShadow(vec2 s){ vec2 q=(s-C-vec2(7.,15.))/vec2(R,R*SE); return smoothstep(1.28,.72,length(q)); }
vec3 ground(vec2 s){ // aubergine silk with slow folds
  vec2 q=s*.02; q+=.3*vec2(vn(q*1.1+3.),vn(q*1.1+9.)); float f=0.; vec2 e=vec2(.01,0.);
  #define HT(P) (sin(dot(P,vec2(3.1,-1.7))+1.3*vn(P*.8))*.5+.16*sin(dot(P,vec2(8.,-4.6))+1.6*vn(P*1.1+4.)))
  float h=HT(q); vec2 g=vec2(HT(q+e.xy)-h,HT(q+e.yx)-h)/.01; vec3 n=normalize(vec3(-g*.17,1.)); vec3 l=normalize(vec3(-.55,-.6,.75));
  float d=max(dot(n,l),0.),sp=pow(max(dot(n,normalize(l+vec3(0,0,1))),0.),22.);
  vec3 c=vec3(.055,.009,.090)*(.4+.8*d)+vec3(.20,.045,.30)*sp*.34; c*=.94+.06*sin(s.x*30.)*sin(s.y*30.);
  c*=1.-.6*umbShadow(s); for(float i=0.;i<15.;i++){ float x=sx(i); if(abs(s.x-1.6-x)>3.4) continue; float a=sTop(x),b=sEnd(i); c*=1.-.5*smoothstep(2.4,.2,abs(s.x-1.7-x))*smoothstep(a,a+4.,s.y)*smoothstep(b+5.,b+1.,s.y); }
  return c*(1.-.35*smoothstep(40.,75.,abs(s.x-50.)+.12*abs(s.y-110.))); }

vec3 shade(vec2 s){
  vec3 l=normalize(vec3(-.55,.78,.45)), v=vec3(0.,SE,CE);
  vec3 col=ground(s);
  vec3 hp; float hi,a,b; 
  // umbrella
  float y=-(s.y-C.y); vec3 ro=vec3(s.x-C.x,0.,0.)+y*vec3(0.,CE,-SE)+v*60.; bool hit=false; vec3 p; float t=0.;
  if(length((s-C+vec2(0,4.))/vec2(R+3.,R*SE+15.))<1.1) { t=20.; for(int i=0;i<150;i++){ p=ro-v*t; float d=umb(p); if(d<.02){hit=true;break;} t+=d*.8; if(t>110.) break; } }
  bool jh=hitJ(s,hp,hi,a,b);
  if(hit){ umb(p); float m=mat; vec3 n=nU(p); if(dot(n,v)<0.) n=-n; float z;
    if(m==1.) col=silk(p,n,v,l,z);
    else if(m==2.){ float d=max(dot(n,l),0.),u=sector(atan(p.z,p.x)),yy=p.y-top(rimR(u),u); vec3 c=vec3(.78,.27,.03); float zz=smoothstep(-3.7,-4.,yy)+smoothstep(.2,.1,abs(yy+1.5)-.15); col=mix(c*(.14+.95*d),vec3(1.,.66,.22)*(.18+.95*d),clamp(zz,0.,1.)); col*=.6+.4*smoothstep(0.,-2.,yy); if(p.z<0.)col*=.5; }
    else col=gold(n,v,l); }
  if(jh && !(hit&&s.y<a+1.)){ jas(hp,hi,a,b); float m=jmat; vec3 n=nJ(hp,hi,a,b); vec3 L=normalize(vec3(-.55,-.65,.65)); float d=dot(n,L); vec3 V=vec3(0,0,1);
    float ao=clamp(.45+.55*smoothstep(-.6,1.1,hp.z),0.,1.); float sh=mix(.45,1.,smoothstep(a-1.,a+7.,s.y));
    if(m==5.){ vec3 c=mix(vec3(.62,.72,.38),vec3(.86,.80,.68),smoothstep(-.1,.75,length(hp.xy-vec2(0,floor((hp.y-a)/2.35)*2.35+a+1.175))*.5+.35*hp.z)); col=c*(.20+.78*max(d*.6+.4,0.)*ao)*sh+vec3(.16,.05,.22)*.35*(1.-ao); col+=.12*pow(max(dot(n,normalize(L+V)),0.),20.); }
    else if(m==6.) col=vec3(.98,.34,.02)*(.14+.95*max(d*.7+.3,0.))*sh*(.75+.35*n.z)+vec3(1.,.7,.2)*.25*pow(max(dot(n,normalize(L+V)),0.),8.);
    else if(m==4.) col=vec3(.35,.45,.2)*.4; else col=gold(vec3(n.x,-n.y,n.z),V,vec3(L.x,-L.y,L.z)); }
  return col; }
void main(){ vec2 f=vec2(gl_FragCoord.x,gl_FragCoord.y)+off; vec3 c=vec3(0.); 
  for(int i=0;i<AA*AA;i++){ vec2 j=(vec2(float(i%AA),float(i/AA))+.5)/float(AA); vec3 x=shade((floor(f)+j)*100./W); x=x*(2.51*x+.03)/(x*(2.43*x+.59)+.14); c+=clamp(x,0.,1.); }
  c/=float(AA*AA); c=mix(c*12.92,1.055*pow(max(c,1e-5),vec3(1./2.4))-.055,step(.0031,c)); c+=(h2(f)-.5)*.012; o=vec4(c,1.); }`;

export async function render(src, w, h, aa) { // draws in tiles (row 0 = top of the card) and returns raw RGB
  const b = await chromium.launch({ channel: "chrome", args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist"] });
  try {
    const page = await b.newPage();
    const r = await page.evaluate(async ([src, w, h, aa]) => {
      const T = 180, cv = Object.assign(document.createElement("canvas"), { width: T, height: T }), g = cv.getContext("webgl2", { preserveDrawingBuffer: true });
      const mk = (t, s) => { const x = g.createShader(t); g.shaderSource(x, s); g.compileShader(x); if (!g.getShaderParameter(x, g.COMPILE_STATUS)) throw Error(g.getShaderInfoLog(x)); return x; };
      const p = g.createProgram(); g.attachShader(p, mk(g.VERTEX_SHADER, "#version 300 es\nvoid main(){ gl_Position=vec4(vec2(gl_VertexID==1?3:-1,gl_VertexID==2?3:-1),0,1); }")); g.attachShader(p, mk(g.FRAGMENT_SHADER, src)); g.linkProgram(p);
      if (!g.getProgramParameter(p, g.LINK_STATUS)) throw Error(g.getProgramInfoLog(p));
      g.useProgram(p); const U = (n) => g.getUniformLocation(p, n); g.uniform1f(U("W"), w); g.uniform1i(U("AA"), aa);
      const out = Object.assign(document.createElement("canvas"), { width: w, height: h }), c = out.getContext("2d"), img = c.createImageData(w, h), px = new Uint8Array(T * T * 4);
      for (let y = 0; y < h; y += T) for (let x = 0; x < w; x += T) { g.uniform2f(U("off"), x, y); g.drawArrays(g.TRIANGLES, 0, 3); g.readPixels(0, 0, T, T, g.RGBA, g.UNSIGNED_BYTE, px);
        for (let j = 0; j < T && y + j < h; j++) img.data.set(px.subarray(j * T * 4, j * T * 4 + Math.min(T, w - x) * 4), ((y + j) * w + x) * 4); await new Promise((r) => setTimeout(r)); }
      c.putImageData(img, 0, 0); const d = g.getExtension("WEBGL_debug_renderer_info"); return [out.toDataURL("image/png"), d && g.getParameter(d.UNMASKED_RENDERER_WEBGL)];
    }, [src, w, h, aa]);
    console.log(r[1]); return Buffer.from(r[0].split(",")[1], "base64");
  } finally { await b.close(); }
}
if (process.argv[1].endsWith("bs-chhatri.mjs")) {
  const t = Date.now(); mkdirSync(dirname(OUT), { recursive: true });
  const i = await sharp(await render(frag, W, Math.round(W * 2.14), AA)).webp({ quality: 84, effort: 6 }).toFile(OUT); console.log(OUT, Math.round(i.size / 1024), "KB", Date.now() - t, "ms");
}
