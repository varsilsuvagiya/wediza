// Art of the baby shower card "Achaar": a glazed pickle jar with a tied cloth cap, its blank label holds the text.
//   node scripts/render/babycard/bs-achaar.mjs [width=860] [samples=44] [out=public/templates/babycard/bs-achaar/scene.webp]
// Path-traces distance fields in WebGL. Units: cqw, y goes up (200 = top of the card). render() is shared by bs-angithi, bs-tokri and bs-teen-cup.
import { mkdir } from "node:fs/promises";
import { dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright-core";
import sharp from "sharp";

const COMMON = `#version 300 es
precision highp float; precision highp int;
uniform vec2 res; uniform float fr; out vec4 O;
uint sd; float rnd(){ sd=sd*747796405u+2891336453u; uint w=((sd>>((sd>>28)+4u))^sd)*277803737u; w=(w>>22)^w; return float(w)/4294967296.; }
float h1(float n){ return fract(sin(n*127.1)*43758.5453); }
float h2(vec2 p){ p=fract(p*vec2(.1031,.1030)); p+=dot(p,p.yx+33.33); return fract((p.x+p.y)*p.x*97.3); }
float h3(vec3 p){ p=fract(p*.1031); p+=dot(p,p.zyx+31.32); return fract((p.x+p.y)*p.z); }
float n3(vec3 p){ vec3 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z); }
float fbm(vec3 p){ return .5*n3(p)+.25*n3(p*2.03+7.)+.125*n3(p*4.1+3.)+.0625*n3(p*8.3+9.); }
float smin(float a,float b,float k){ float h=max(k-abs(a-b),0.)/k; return min(a,b)-h*h*k*.25; }
mat2 rot(float a){ float c=cos(a),s=sin(a); return mat2(c,-s,s,c); }
vec3 rs(){ float z=rnd()*2.-1.,a=rnd()*6.2832; return vec3(sqrt(1.-z*z)*vec2(cos(a),sin(a)),z); }
float cap(vec3 p,vec3 a,vec3 b,float r){ vec3 q=p-a,d=b-a; return length(q-d*clamp(dot(q,d)/dot(d,d),0.,1.))-r; }
float ell(vec3 p,vec3 r){ float k=length(p/r); return k*(k-1.)/length(p/(r*r)); }
float cyl(vec3 p,float r,float h,float b){ vec2 d=vec2(length(p.xz)-r,abs(p.y)-h)+b; return min(max(d.x,d.y),0.)+length(max(d,0.))-b; }
float box(vec3 p,vec3 s,float b){ vec3 d=abs(p)-s+b; return length(max(d,0.))+min(max(d.x,max(d.y,d.z)),0.)-b; }
struct M { vec3 c; float r; float k; vec3 e; }; // colour, roughness, mirror part (1 = metal), glow
int id; void U(inout float d,float e,int i){ if(e<d){ d=e; id=i; } }
`;
const TRACE = `
vec3 nor(vec3 p){ vec3 n=vec3(0); for(int i=0;i<4;i++){ vec3 e=.5773*(2.*vec3((((i+3)>>1)&1),((i>>1)&1),(i&1))-1.); n+=e*map(p+e*EPS*2.); } return normalize(n); }
float march(vec3 ro,vec3 rd,float mx,int st){ float t=0.; for(int i=0;i<st;i++){ float d=map(ro+rd*t); if(d<EPS*.5) return t; t+=d; if(t>mx) return -1.; } return st>90?t:-1.; }
void main(){
  sd=uint(gl_FragCoord.x)*1973u+uint(gl_FragCoord.y)*9277u+uint(fr)*26699u+1u; rnd(); rnd();
  vec2 px=(gl_FragCoord.xy+vec2(rnd(),rnd())+(vec2(rnd(),rnd())-.5)*.5)/res*vec2(100,200);
  vec3 ro,rd; cam(px,ro,rd); vec3 T=vec3(1),L=vec3(0);
  for(int b=0;b<BOUNCES;b++){
    float t=march(ro,rd,FAR,b==0?170:80);
    if(t<0.){ L+=T*sky(rd,b); break; }
    vec3 p=ro+rd*t; map(p); int m0=id; vec3 n=nor(p); if(dot(n,rd)>0.) n=-n;
    M m=mat(m0,p,n); L+=T*m.e; n=normalize(n);
    float F=m.k>.9?1.:m.k>0.?m.k+(1.-m.k)*pow(1.-clamp(dot(n,-rd),0.,1.),5.)*(1.-m.r):0.;
    if(rnd()<F){ rd=normalize(reflect(rd,n)+m.r*m.r*rs()); if(dot(rd,n)<0.) rd=reflect(rd,n); if(m.k>.9) T*=m.c; }
    else { T*=m.c;
#ifdef LPOS
      vec3 g=LPOS+LR*rs()-p; float D=length(g),c=dot(n,g)/D; if(c>0.&&march(p+n*EPS*4.,g/D,D-1.,60)<0.) L+=T*LCOL*c/(D*D);
#endif
      vec3 l=normalize(SUN+SUNR*rs()); float s=dot(n,l); if(s>0.&&SUNC.x>0.&&march(p+n*EPS*4.,l,FAR,70)<0.) L+=T*SUNC*s*gobo(p,l); rd=normalize(n+rs()*.999); }
    ro=p+n*EPS*4.;
  }
  O=vec4(min(L,vec3(6)),1);
}`;

/** Renders a GLSL scene (map, mat, sky, gobo, cam and the constants) and runs post(ctx, W, H) on the 2D canvas in the page. */
export async function render(key, scene, { W = 1080, N = 90, out, H = W * 2, exposure = 1, post = () => {}, quality = 84, size } = {}) {
  const browser = await chromium.launch({ channel: "chrome", args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist"] });
  try {
    const page = await browser.newPage();
    page.on("console", (m) => console.log(m.text())); page.on("pageerror", (e) => console.log("error", e.message));
    const data = await page.evaluate(async ([fs, W, H, N, exposure, post]) => {
      const c = new OffscreenCanvas(W, H), gl = c.getContext("webgl2"); gl.getExtension("EXT_color_buffer_float"); gl.getExtension("EXT_float_blend");
      const P = gl.createProgram();
      for (const [t, s] of [[gl.VERTEX_SHADER, "#version 300 es\nvoid main(){ gl_Position=vec4(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.,0,1); }"], [gl.FRAGMENT_SHADER, fs]]) { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); gl.attachShader(P, o); }
      gl.linkProgram(P); if (!gl.getProgramParameter(P, gl.LINK_STATUS)) throw new Error("link " + gl.getProgramInfoLog(P));
      gl.useProgram(P); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA32F, W, H);
      gl.bindFramebuffer(gl.FRAMEBUFFER, gl.createFramebuffer()); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, gl.getParameter(gl.TEXTURE_BINDING_2D), 0);
      gl.viewport(0, 0, W, H); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.enable(gl.SCISSOR_TEST);
      gl.uniform2f(gl.getUniformLocation(P, "res"), W, H); const fr = gl.getUniformLocation(P, "fr"), one = new Float32Array(4);
      for (let i = 0; i < N; i++, await new Promise((r) => setTimeout(r, 15))) for (let y = 0; y < H; y += 180) { gl.scissor(0, y, W, 180); gl.uniform1f(fr, i); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.readPixels(0, y, 1, 1, gl.RGBA, gl.FLOAT, one); }
      const a = new Float32Array(W * H * 4); gl.readPixels(0, 0, W, H, gl.RGBA, gl.FLOAT, a);
      for (let i = 0; i < a.length; i++) a[i] = Math.sqrt(a[i] / N); // then a small edge-keeping blur takes out the last grain
      const b = a.slice(), R = 2, q = -1 / (2 * (0.42 / Math.sqrt(N)) ** 2);
      for (let y = R; y < H - R; y++) for (let x = R; x < W - R; x++) { const o = (y * W + x) * 4; let r = 0, v = 0, u = 0, w = 0; for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) { const e = o + (j * W + i) * 4, d = (b[e] - b[o]) ** 2 + (b[e + 1] - b[o + 1]) ** 2 + (b[e + 2] - b[o + 2]) ** 2, k = Math.exp(d * q - (i * i + j * j) * 0.15); r += b[e] * k; v += b[e + 1] * k; u += b[e + 2] * k; w += k; } a[o] = r / w; a[o + 1] = v / w; a[o + 2] = u / w; }
      for (let i = 0; i < a.length; i++) a[i] *= a[i];
      const cv = document.createElement("canvas"); cv.width = W; cv.height = H; const g = cv.getContext("2d"), im = g.createImageData(W, H);
      const tone = (x) => { x *= exposure; x = x < 0.6 ? x : 0.6 + 0.4 * Math.tanh((x - 0.6) / 0.4) * 1; return 255 * (x <= 0.0031308 ? 12.92 * x : 1.055 * x ** (1 / 2.4) - 0.055); };
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const s = ((H - 1 - y) * W + x) * 4, d = (y * W + x) * 4; for (let k = 0; k < 3; k++) im.data[d + k] = tone(a[s + k]); im.data[d + 3] = 255; }
      g.putImageData(im, 0, 0); g.save(); g.scale(W / 100, W / 100); new Function("return " + post)()(g); g.restore();
      return cv.toDataURL("image/png");
    }, [COMMON + scene + TRACE, W, H, N, exposure, post.toString()]);
    out ??= `public/templates/babycard/${key}/scene.webp`; await mkdir(dirname(out), { recursive: true });
    let img = sharp(Buffer.from(data.split(",")[1], "base64")).removeAlpha(); if (!out.endsWith(".png")) img = img.resize(size ?? 1080).sharpen({ sigma: 0.7, m1: 0.3, m2: 1 });
    const info = await (out.endsWith(".png") ? img.png() : img.webp({ quality, effort: 6, smartSubsample: true })).toFile(out);
    console.log(out, info.width, info.height, Math.round(info.size / 1024) + " KB");
  } finally { await browser.close(); }
}
export const args = ([w, n, out]) => ({ W: Number(w ?? 860), N: Number(n ?? 44), out });

const SCENE = `
#define EPS .03
#define FAR 700.
#define BOUNCES 4
const vec3 SUN=normalize(vec3(-.62,.62,.75)); const float SUNR=.07; const vec3 SUNC=vec3(1.75,1.5,1.18);
void cam(vec2 p,out vec3 ro,out vec3 rd){ ro=vec3(50,118,420); rd=normalize(vec3(p,0)-ro); }
float gobo(vec3 p,vec3 l){ return 1.; }
vec3 sky(vec3 d,int b){ float w=smoothstep(.1,.0,abs(d.x+.62)-.16)*smoothstep(.1,.0,abs(d.y-.38)-.26)*step(0.,d.z)*step(.012,abs(d.x+.62))*step(.012,abs(d.y-.38)); return vec3(.50,.50,.54)*(.75+.35*d.y)+w*vec3(2.6,2.4,2.1); }
float prof(float y){ // jar radius at a height
  float r=41.-9.*pow(clamp((41.-y)/11.,0.,1.),2.2); float s=clamp((y-121.)/25.,0.,1.); return r-14.*s*s*(3.-2.*s)+1.5*smoothstep(143.,146.,y); }
float mango(vec3 p,float s){ p/=s; p.x+=3.; float d=smin(length(p*vec3(.9,1.04,1.12))-8.6,length(p-vec3(10.,-2.8,0))-4.6,9.); d=min(d,cap(p,vec3(-9,2.5,0),vec3(-11.8,4.6,0),.6)); return (d-.2*n3(p*.5))*s*.8; }
float chilli(vec3 p,float L){ p.z+=.012*p.x*p.x; p.y-=.006*p.x*p.x; float t=clamp(p.x/L*.5+.5,0.,1.); float r=mix(.15,2.3,pow(t,.55))*smoothstep(1.06,.9,p.x/L*.5+.5); return max(length(vec3(max(abs(p.x)-L,0.),p.y*1.05,p.z))-r-.12*n3(p*.5),-10.)*.7; }
float stem(vec3 p,float L){ p.z+=.012*p.x*p.x; p.y-=.006*p.x*p.x; return min(ell(p-vec3(L*.93,0,0),vec3(1.5,2.1,2.1)),cap(p,vec3(L,0,0),vec3(L+6.,1.5,-1.),.5)); }
vec3 mA(vec3 p){ p-=vec3(15,39,37); p.xy*=rot(.12); p.xz*=rot(-.5); return p; }
vec3 mB(vec3 p){ p-=vec3(86,37.6,40); p.x=-p.x; p.xy*=rot(-.1); p.xz*=rot(.9); return p; }
vec3 cA(vec3 p){ p-=vec3(47,32.2,62); p.xz*=rot(.22); return p; }
vec3 cB(vec3 p){ p-=vec3(60,32.1,54); p.x=-p.x; p.xz*=rot(.5); return p; }
float map(vec3 p){
  float d=p.y-30.; id=1; U(d,p.z+62.,2);
  vec3 q=p-vec3(50,0,0); float a=atan(q.x,q.z), r=length(q.xz);
  if(r<56.&&p.y<185.){
    float arc=41.*a, lab=max(abs(arc)-34.5,abs(p.y-81.5)-42.);
    float e=(r-prof(p.y)-.35*smoothstep(.25,-.25,lab))*.8; e=max(e,p.y-149.); U(d,e,lab<0.&&q.z>0.?4:3);
    // cloth cap: dome over the mouth, gathered by twine, a frilled skirt below
    float k=clamp((152.-p.y)/15.,0.,1.), f=sin(a*17.+1.6*sin(a*3.))*.62+sin(a*29.+2.)*.3;
    float top=168.5+1.2*n3(p*.12)-.0045*r*r;
    float rc=p.y>152.?29.4+.9*f*smoothstep(163.,152.,p.y)+1.5*sin(clamp((p.y-152.)/13.,0.,1.)*3.1):28.6+9.5*sqrt(k)+f*(.9+3.1*k);
    float hem=136.5+1.8*sin(a*6.+1.)+1.4*f;
    float o=length(max(vec2(r-rc+3.,p.y-top+3.),0.))-3.; o=max(o,min(max(r-rc+3.,p.y-top+3.),0.)+min(0.,o));
    float sh=p.y<151.?max(abs(r-rc+.4)-.45,hem-p.y):o; U(d,(sh-.1*sin(p.y*9.)*.3)*.42,5);
    float tw=min(length(vec2(r-29.9-.5*f,p.y-151.6))-.95,length(vec2(r-29.9-.5*f,p.y-153.3-.4*sin(a)))-.95); U(d,tw*.6,6);
    float bow=min(min(cap(q,vec3(8,152,30),vec3(13,140,38.5),.75),cap(q,vec3(8,152,30),vec3(5,137,38.8),.75)),length(q-vec3(8,152,31))-1.9);
    vec3 b1=q-vec3(13.4,154.,32.); b1.xy*=rot(-.35); bow=min(bow,length(vec2(length(b1.xy*vec2(.62,1.1))-3.,b1.z))-.72);
    vec3 b2=q-vec3(3.,154.3,32.5); b2.xy*=rot(.4); bow=min(bow,length(vec2(length(b2.xy*vec2(.62,1.1))-2.8,b2.z))-.72); U(d,bow*.6,6);
  } else d=min(d,max(max(r-54.,p.y-183.),.5));
  if(p.y<52.&&p.z>12.){ U(d,mango(mA(p),.98),7); U(d,mango(mB(p),.86),8); U(d,chilli(cA(p),12.),9); U(d,stem(cA(p),12.),10); U(d,chilli(cB(p),9.),9); U(d,stem(cB(p),9.),10); } else d=min(d,max(max(p.y-50.,14.-p.z),.5));
  return d;
}
M mat(int i,vec3 p,inout vec3 n){
  vec3 q=p-vec3(50,0,0); float a=atan(q.x,q.z);
  if(i==1){ float g=fbm(vec3(p.x*.05,p.z*.5,floor(p.z/26.)*9.)); float s=smoothstep(.35,.0,abs(fract(p.z/26.)-.5)*26.-12.6); return M(mix(vec3(.30,.155,.075),vec3(.50,.29,.15),g*1.3)*(.55+.45*s),.55,.03,vec3(0)); }
  if(i==2){ float g=fbm(p*.045)+.35*fbm(p*.5); n.xy+=.05*(vec2(n3(p*.9),n3(p*.9+9.))-.5); return M(vec3(.80,.655,.475)*(.84+.26*g),1.,0.,vec3(0)); }
  if(i==3){ float e=113.+1.*sin(a*5.+1.)+5.*pow(n3(vec3(a*9.,0,2)),2.)-5.*smoothstep(.62,.95,n3(vec3(a*7.,4,2))), w=smoothstep(-.5,.5,p.y-e);
    float sp=smoothstep(.74,.8,n3(p*1.5)); vec3 cream=vec3(.84,.765,.63)*(1.-.35*sp)*(.93+.13*fbm(p*.1)); vec3 br=mix(vec3(.30,.095,.03),vec3(.17,.045,.016),smoothstep(0.,9.,p.y-e))*(.75+.6*fbm(vec3(a*12.,p.y*.12,1)));
    n+=.035*(vec3(n3(p*.35),n3(p*.35+5.),n3(p*.35+9.))-.5); return M(mix(cream,br,w),.13,.05,vec3(0)); }
  if(i==4){ float g=n3(vec3(p.xy*vec2(3.,9.),1)); vec3 c=vec3(.925,.855,.735)*(.965+.05*g+.03*fbm(p*.08)); float x=41.*a,y=p.y-81.5; float d=max(abs(x)-32.3,abs(y)-39.8);
    vec2 cn=vec2(32.3,39.8)-abs(vec2(x,y)); d=max(d,6.-length(cn)); // scooped corners
    float ln=smoothstep(.12,.0,abs(d+.1)-.34)+.9*smoothstep(.1,.0,abs(d+1.5)-.1); float fl=6.; c=mix(c,vec3(.33,.07,.035),clamp(ln,0.,1.)*.92);
    float r=length(cn-1.2); float pet=smoothstep(.1,-.1,length(cn-2.)-1.3-.45*cos(5.*atan(cn.y-2.,cn.x-2.))); c=mix(c,vec3(.50,.09,.14),pet*.9); return M(c,.9,0.,vec3(0)); }
  if(i==5){ bool top=p.y>160.; vec2 u=top?q.xz*.42:vec2(a*12.,p.y*.42); vec2 s=step(.5,fract(u*.72)); vec3 c=mix(vec3(.90,.82,.72),vec3(.56,.055,.095),(s.x+s.y)*.5); c*=.9+.16*sin(u.x*40.)*sin(u.y*40.); return M(c,1.,0.,vec3(0)); }
  if(i==6){ float t=sin((a*60.+p.y*3.+p.x*2.)*1.); return M(vec3(.66,.47,.26)*(.75+.25*t),1.,0.,vec3(0)); }
  if(i==7||i==8){ vec3 m=i==7?mA(p):mB(p); vec3 c=mix(vec3(.07,.17,.02),vec3(.22,.33,.045),smoothstep(-8.,10.,m.y+m.x*.3+4.*n3(m*.2))); c=mix(c,vec3(.50,.30,.05),smoothstep(.45,.8,n3(m*.13+3.)+.03*m.y)*.45); c*=1.+.35*smoothstep(.72,.8,n3(m*2.2)); return M(c,.38,.04,vec3(0)); }
  if(i==9) return M(vec3(.56,.022,.014)*(.8+.4*n3(p*.4)),.16,.05,vec3(0));
  return M(vec3(.17,.27,.05),.5,.03,vec3(0));
}`;
if (process.argv[1] === fileURLToPath(import.meta.url)) await render("bs-achaar", SCENE, { ...args(process.argv.slice(2)), exposure: 0.7 });
