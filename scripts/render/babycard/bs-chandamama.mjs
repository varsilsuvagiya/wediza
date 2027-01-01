// Art of the baby card "Chandamama": a crescent moon made up as a cradle, hung on sheer cloth over evening clouds.
//   node scripts/render/babycard/bs-chandamama.mjs [scale=0.8] [samples=32]
// The moon is path traced; sky, clouds and the sheer cloth are painted by one shader (second half).
import { mkdirSync } from "node:fs";
import { chromium } from "playwright-core";
import sharp from "sharp";
import { march, png } from "./bs-ghughro.march.mjs";

const scale = Number(process.argv[2] ?? 0.8), samples = Number(process.argv[3] ?? 32);
const out = "public/templates/babycard/bs-chandamama"; mkdirSync(out, { recursive: true });
// Units: the moon's outer circle has radius 1, its middle is the origin; the horns point up.
const glsl = `
float cres(vec2 p){ float o=length(p)-1.,i=length(p-vec2(0,.50))-.80; return smax(o,-i,.05); }
float crater(vec2 q,float r){ float l=length(q)/r; return smoothstep(1.,.55,l)*-1.+.45*exp(-pow((l-1.05)/.16,2.)); }
float bumps(vec2 p){ return .020*crater(p-vec2(-.55,-.60),.085)+.026*crater(p-vec2(-.30,-.80),.11)+.014*crater(p-vec2(.10,-.90),.05)+.024*crater(p-vec2(.47,-.66),.10)+.014*crater(p-vec2(.68,-.48),.055)+.015*crater(p-vec2(-.79,-.30),.06)+.012*crater(p-vec2(.27,-.83),.04)+.012*crater(p-vec2(.86,-.14),.04); }
vec2 map(vec3 p){ vec2 h=vec2(1e3,0.);
  float d2=cres(p.xy); float in2=max(-d2,0.); float th=.50*sqrt(clamp(in2*1.1,0.,1.))+.0; // swelling, soft body
  float d=max(d2,abs(p.z)-th-.02); d=smax(d2,abs(p.z)-th,.06)*.55; d-=bumps(p.xy)*smoothstep(0.,.1,p.z)*.55; h=U(h,d,1.);
  // mattress, pillow and quilt lying in the curve of the moon
  { vec2 c=p.xy-vec2(0,.50); float r=length(c),a=atan(c.x,-c.y); float w=.80; float fold=.012*sin(a*26.+sin(p.z*9.))+.008*sin(a*11.-p.z*12.);
    float q=length(max(vec2(abs(r-.765)-.035,abs(p.z)-.27),0.))-.045-fold*smoothstep(-.1,.3,p.z); q=max(q,abs(a-.02)-.66); h=U(h,q*.6,2.);
    // the quilt's edge falls over the front of the moon
    float dz=p.z-.35-.02*sin(a*13.)-.012*sin(a*29.+1.); float len=.30+.035*cos(a*12.); float f=max(max(abs(dz)-.012,(r-.76)-len),max(.70-r,abs(a-.10)-.50)); h=U(h,f*.5,3.);
    vec3 b=p-vec3(-.50,-.055,.02); b.xy=rot(-.80)*b.xy; vec2 bq=abs(b.xz)/vec2(.235,.27); float pe=1.-pow(pow(bq.x,5.)+pow(bq.y,5.),.2); float pl=max(abs(b.y)-.022-.085*sqrt(clamp(pe*1.6,0.,1.)),-pe*.24)*.6; h=U(h,pl*.7,4.); 
  }
  // rings at the horns with ribbons tied on
  { vec3 s=vec3(abs(p.x),p.yz)-vec3(.845,.335,0); h=U(h,length(vec2(length(s.xy)-.060,s.z))-.016,5.); }
  return h; }
float fl(vec2 q,float r){ float a=atan(q.y,q.x); return length(q)-r*(.68+.32*cos(a*5.)); }
void mat(vec3 p,float id,inout vec3 n,inout M m){ vec3 cream=vec3(.93,.86,.70),vio=vec3(.28,.19,.52),pale=vec3(.50,.41,.74),grn=vec3(.14,.36,.31),gold=vec3(.86,.56,.18);
  vec2 c=p.xy-vec2(0,.50); float r=length(c),a=atan(c.x,-c.y); m.rough=.5;
  if(id>1.5&&id<2.5&&abs(a-.10)<.50) id=3.;
  if(id<1.5){ m.alb=mix(vec3(.90,.66,.30),vec3(.95,.82,.54),smoothstep(.3,.7,fbm(p.xy*3.))); m.alb*=.94+.12*fbm(p.xy*26.); m.alb*=1.+8.*min(bumps(p.xy),0.)*vec3(.8,1.1,1.5); }
  else if(id<2.5){ m.alb=vec3(.80,.77,.84); }
  else if(id<3.5){ vec2 g=n.z>.55?vec2(a*7.,r*8.):vec2(p.x*6.5,p.z*6.5); m.alb=pale; vec2 z=fract(g)-.5; if(fl(z,.24)<0.) m.alb=vec3(.95,.93,.97); if(length(z)<.07) m.alb=gold; 
    float e=.30+.035*cos(a*12.)-(r-.76); if(n.z>.3&&r>.79&&e<.075){ m.alb=grn*1.35; if(abs(e-.040)<.010&&fract(a*26.)<.6) m.alb=vec3(.95,.93,.9); } m.alb*=.93+.12*ns(p.xy*150.); }
  else if(id<4.5){ vec3 b=p-vec3(-.50,-.055,.02); b.xy=rot(-.80)*b.xy; m.alb=vec3(.84,.81,.87); if(fl(b.xz,.085)<0.) m.alb=pale; if(length(b.xz)<.022) m.alb=gold; if(abs(b.y)<.014) m.alb=grn*1.35; }
  else if(id<5.5){ m.alb=vec3(.95,.70,.32); m.metal=1.; m.rough=.2; } else m.alb=vec3(.75,.62,.42); }`;
const W = Math.round(1000 * scale), H = Math.round(1000 * scale);
const r = await march({ glsl, W, H, samples, width: 2.14, pitch: 0.20, target: [0, -0.46, 0], step: 0.8, key: 0.74, amb: 0.68, exposure: 0.86 });
await png(r).webp({ quality: 88, effort: 6 }).toFile(`${out}/moon.webp`);

// Sky, clouds and cloth in one WebGL pass each.
const head = `#version 300 es
precision highp float; uniform vec2 res; uniform int layer; out vec4 o;
float h1(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float ns(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+1.),f.x),f.y); }
float fbm(vec2 p){ float a=.5,s=0.; for(int i=0;i<7;i++){ s+=a*ns(p); p=mat2(1.6,1.2,-1.2,1.6)*p+3.1; a*=.5; } return s; }
// height of a heap of puffs: rounded tops, smaller puffs riding on larger ones
float puffs(vec2 p,float seed){ float m=-1.; for(int k=0;k<3;k++){ float sz=.15/pow(1.75,float(k)); for(int i=-1;i<=1;i++){ float c=floor(p.x/sz)+float(i); float q=h1(vec2(c,seed+float(k)*7.)); vec2 o=vec2((c+.2+.6*q)*sz,(.5-.5*q)*sz*.9+(k>0?.07*ns(vec2(c*sz*5.,seed)):0.)); float d=sz*(.62+.3*q); float v=d*d-dot(p-o,p-o); m=max(m,v>0.?o.y+sqrt(v):-1.); } } return m; }
vec4 cloud(vec2 p,float y,float seed,vec3 lo,vec3 hi,float soft){ vec2 w=p+.018*(vec2(fbm(p*9.+seed),fbm(p*9.-seed))-.5); float t=y+puffs(vec2(w.x+seed,0.),seed)*1.; float d=t-w.y; float a=smoothstep(0.,soft,d);
  float lit=exp(-d*7.); float b=fbm(p*5.+seed)*.6+fbm(p*17.)*.25; 
  // inner puffs: shade each heap again a little lower
  float t2=y-.085+puffs(vec2(w.x*1.1+seed*2.+.3,0.),seed+3.); float d2=t2-w.y; float in2=smoothstep(0.,.02,d2)*exp(-d2*8.); float sh=smoothstep(-.07,0.,d2)*smoothstep(.012,0.,d2);
  return vec4(mix(lo,hi,clamp(lit*.85+in2*.55-sh*.22+(b-.4)*.35,0.,1.)),a); }
float sheer(vec2 p,float x0,float x1,float yt,float yb,float w0,float w1,out float f){ float t=clamp((yt-p.y)/(yt-yb),0.,1.); float c=mix(x0,x1,t*t*(1.6-.6*t)); float w=mix(w0,w1,pow(t,.62)); float u=(p.x-c)/w; f=u; return (abs(u)<1.&&p.y<yt&&p.y>yb)?1.:0.; }
void main(){ vec2 p=gl_FragCoord.xy/res.x; // x 0..1, y 0..2, up
  if(layer==0){ vec3 c=mix(vec3(.985,.955,.965),vec3(.875,.845,.965),smoothstep(.15,1.9,p.y)); c=mix(c,vec3(1.,.975,.93),.75*exp(-pow(length((p-vec2(.5,1.02))*vec2(1.,.8))/.42,2.)));
    c+=(fbm(p*vec2(3.,7.))-.5)*.035; 
    vec2 g=p*17.; vec2 i=floor(g); float q=h1(i); if(q>.80&&p.y>.9){ vec2 s=(fract(g)-.2-.6*vec2(h1(i+3.),h1(i+9.)))/17.; float e=smoothstep(.0024,.0008,length(s)); float side=smoothstep(.34,.44,abs(p.x-.5)); c=mix(c,vec3(.80,.62,.30),e*.8*side); }
    vec4 k=cloud(p,.66,2.3,vec3(.80,.755,.93),vec3(.975,.94,.985),.02); c=mix(c,k.rgb,k.a*.75*smoothstep(.18,.5,abs(p.x-.5))); o=vec4(c,1.); }
  else if(layer==1){ vec4 a=cloud(p,.50,5.7,vec3(.70,.64,.88),vec3(1.,.965,.98),.008); vec4 b=cloud(p,.415,9.1,vec3(.81,.765,.935),vec3(1.,.992,.985),.006); vec3 c=mix(a.rgb,b.rgb,b.a); float al=max(a.a,b.a); c=mix(c,vec3(.985,.975,.995),smoothstep(.44,.30,p.y)); o=vec4(c*al,al); }
  else { vec3 c=vec3(0.); float al=0.; for(int s=0;s<2;s++){ vec2 q=p; if(s==1) q.x=1.-q.x; for(int k=0;k<2;k++){ float f; float K=float(k); float m=sheer(q,-.03+K*.02,.207,2.02,1.085,.165-.035*K,.015,f); if(m>0.){ float t=clamp((2.02-q.y)/.935,0.,1.); float fo=sin(f*9.+K*2.+t*3.+sin(t*7.)*.5)*.5+.3*sin(f*19.+1.+t*2.)+.2*sin(f*41.-t*3.); float dens=.26+.24*fo*fo+.18*smoothstep(.7,1.,abs(f)); dens=mix(dens,.92,smoothstep(.6,.97,t)); dens*=smoothstep(1.,.95,abs(f)); vec3 col=mix(vec3(.60,.52,.80),vec3(1.,.985,1.),clamp(.60+.42*fo,0.,1.)); col*=.97+.05*ns(q*700.); col=mix(col,vec3(.36,.64,.57),.75*smoothstep(.90,.93,abs(f))*smoothstep(.985,.96,abs(f))); c=c*(1.-dens)+col*dens; al=al*(1.-dens)+dens; } }
      // the cloth is tied round the horn: a flared end below a wound ribbon
      vec2 e=q-vec2(.209,1.085); float t=clamp(-e.y/.085,0.,1.); float w=.016+.030*pow(t,.8); float u=(e.x-.006*t)/w; if(e.y<0.&&e.y>-.085-.008*sin(u*6.)&&abs(u)<1.){ float fo=sin(u*8.+t*2.)*.6+.4*sin(u*17.); vec3 col=mix(vec3(.55,.47,.76),vec3(.98,.96,1.),clamp(.55+.45*fo,0.,1.)); if(t>.86) col=vec3(.36,.64,.57); float d=.94*smoothstep(1.,.93,abs(u)); c=c*(1.-d)+col*d; al=al*(1.-d)+d; }
      vec2 b=abs(e-vec2(0,-.002))-vec2(.0205,.0115); float bd=length(max(b,0.))+min(max(b.x,b.y),0.)-.003; float d=smoothstep(.0008,-.0008,bd); float cy=e.x/.0235; vec3 col=mix(vec3(.16,.40,.35),vec3(.55,.80,.73),clamp(1.-pow(abs(cy+.3),1.4),0.,1.))*(.86+.14*sin(e.y*1100.+e.x*160.)); c=c*(1.-d)+col*d; al=al*(1.-d)+d; } o=vec4(c,al); } }`;
const browser = await chromium.launch({ channel: "chrome" });
try {
  const page = await browser.newPage();
  for (const [layer, name] of [[0, "sky"], [1, "clouds"], [2, "cloth"]]) {
    const url = await page.evaluate(({ frag, layer }) => {
      const c = Object.assign(document.createElement("canvas"), { width: 1080, height: 2160 }), gl = c.getContext("webgl2", { preserveDrawingBuffer: true, antialias: false }); const pr = gl.createProgram();
      for (const [t, s] of [[gl.VERTEX_SHADER, "#version 300 es\nvoid main(){ gl_Position=vec4(vec2((gl_VertexID<<1)&2,gl_VertexID&2)*2.-1.,0.,1.); }"], [gl.FRAGMENT_SHADER, frag]]) { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(h)); gl.attachShader(pr, h); }
      gl.linkProgram(pr); gl.useProgram(pr); gl.viewport(0, 0, 1080, 2160); gl.uniform2f(gl.getUniformLocation(pr, "res"), 1080, 2160); gl.uniform1i(gl.getUniformLocation(pr, "layer"), layer); gl.drawArrays(gl.TRIANGLES, 0, 3); return c.toDataURL("image/png");
    }, { frag: head, layer });
    let img = sharp(Buffer.from(url.split(",")[1], "base64"));
    if (layer === 1) img = img.extract({ left: 0, top: 1360, width: 1080, height: 800 });
    await img.webp({ quality: 84, effort: 6 }).toFile(`${out}/${name}.webp`);
  }
} finally { await browser.close(); }
