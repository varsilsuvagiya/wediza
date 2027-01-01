// Draws the art of the eCard "Locket": an opened silver locket with its chain on draped eucalyptus silk.
//   node scripts/render/ecard/ec-locket.mjs [scale=1] [samples=72] [out.png]
// A small WebGL2 path tracer in Chrome (signed distance field, soft boxes), tone mapped and saved as webp.
// World: 1 unit = 10cqw, card x -5..5, top y = 5, bottom y = -15, z towards the viewer (straight-down camera).
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright-core";

const scale = Number(process.argv[2] ?? 1), samples = Number(process.argv[3] ?? 72);
const W = Math.round(1080 * scale), H = W * 2;

const noise = `float h2(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float vn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*f*(f*(f*6.-15.)+10.); return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y); }
`;
const drape = `#version 300 es
precision highp float; uniform vec2 res; out vec4 o;
${noise}// silk: a few long soft folds that run down from the upper right and die out under the words
float cloth(vec2 p){
  float q=dot(p,normalize(vec2(.93,.36)))+.55*sin(p.y*.33+.6)+.35*vn(p*.42+3.)+.02*p.y*p.y*.3;
  float a=1.05*(.75+.45*vn(p*.28+9.));
  float f=pow(.5+.5*sin(q*1.75+1.1),1.5)*.66+pow(.5+.5*sin(q*3.1+1.6*vn(p*.25)),2.2)*.20;
  float low=smoothstep(3.2,5.0,length(p*vec2(.80,1.10)));                        // pressed flat under the locket
  float words=smoothstep(-4.2,-6.5,p.y);                                          // quiet under the text
  return f*a*mix(.30,1.,low)*mix(1.,.34-.10*smoothstep(4.5,1.5,abs(p.x)),words)+.03*vn(p*.8)*(1.-words*.6); }
void main(){ o=vec4(cloth(gl_FragCoord.xy/res*vec2(10.,20.)-vec2(5.,15.)),0.,0.,1.); }`;

const frag = `#version 300 es
precision highp float; precision highp int;
uniform vec2 res; uniform int seed; out vec4 o;
uint st; float rnd(){ st=st*747796405u+2891336453u; uint w=((st>>((st>>28u)+4u))^st)*277803737u; w=(w>>22u)^w; return float(w)/4294967296.; }
const float PI=3.14159265, TILT=.115, RHO=-.085; const vec2 AB=vec2(2.10,2.72); const float CX=2.27, Z0=.50;
mat2 rot(float a){ float c=cos(a),s=sin(a); return mat2(c,s,-s,c); }
${noise}uniform sampler2D folds; float cloth(vec2 p){ return texture(folds,(p+vec2(5.,15.))/vec2(10.,20.)).r; }
float ell(vec2 p,vec2 ab){ float k0=length(p/ab),k1=length(p/(ab*ab)); return k1<1e-4?-min(ab.x,ab.y):k0*(k0-1.)/k1; }
float rbox(vec2 p,vec2 b,float r){ vec2 q=abs(p)-b+r; return length(max(q,0.))+min(max(q.x,q.y),0.)-r; }
float smin(float a,float b,float k){ float h=max(k-abs(a-b),0.)/k; return min(a,b)-h*h*k*.25; }
float smax(float a,float b,float k){ return -smin(-a,-b,k); }
float link(vec3 p,float le,float r1,float r2){ vec3 q=vec3(max(abs(p.x)-le,0.),p.y,p.z); return length(vec2(length(q.xy)-r1,q.z))-r2; }
vec3 half_(vec3 p,float s){ p.x*=s; float c=cos(TILT),n=sin(TILT); p.z-=Z0; return vec3(c*p.x+n*p.z-CX,p.y,-n*p.x+c*p.z); } // s=-1 left, 1 right
int mat; // 0 silk, 1 polished silver, 2 plate
float shell(vec3 q){ // one half, lying with the inside up
  float d=max(ell(q.xy,AB),-1.2); float body=rbox(vec2(d+1.,q.z+.06),vec2(1.,.30),.24);
  float hole=-rbox(vec2(d+1.34,q.z-.5),vec2(1.,.56),.05); body=smax(body,hole,.05);
  float t=atan(q.y/AB.y,q.x/AB.x);
  // twisted rope on the rim, a plain step, a line of milgrain beads inside
  vec2 k=vec2(d+.155,q.z-.235); float ph=atan(k.y,k.x);
  float rope=length(k)-.098-.021*sin(t*84.+ph*2.); body=smin(body,rope*.8,.02);
  float n=150.; float u=(fract(t*n/(2.*PI))-.5)*2.*PI/n*length(vec2(AB.x*sin(t),AB.y*cos(t)))*.9;
  return min(body,length(vec3(u,d+.345,q.z-.195))-.040); }
float chain(vec3 p,vec2 c,float R,float a0,float a1,float ph){ // links along an arc, resting on the silk
  vec2 v=p.xy-c; float a=atan(v.y,v.x), r=length(v); float pit=.235/R; 
  if(a<min(a0,a1)-.1||a>max(a0,a1)+.1||abs(r-R)>.5) return max(abs(r-R)-.3,.12);
  float i=floor((a-a0)/pit), D=1e9;
  for(int k=-1;k<=1;k++){ float j=i+float(k)+.5; float am=a0+j*pit; if(am<min(a0,a1)||am>max(a0,a1)) continue;
    vec2 e=vec2(cos(am),sin(am)); vec3 q=vec3(dot(v,vec2(-e.y,e.x)),dot(v,e)-R,p.z); float w=mod(floor(j),2.)<.5?.72:-.72;
    q.yz=rot(w+.12*sin(j*5.))*q.yz; D=min(D,link(q,.062,.098,.034)); }
  return min(D,.4); }
vec2 BAIL;
float map(vec3 p){
  float g=(p.z-cloth(p.xy))*.72; mat=0; float d=g;
  vec3 l=p; l.xy=rot(-RHO)*l.xy;
  if(p.z<1.6&&abs(l.x)<5.&&abs(l.y)<3.9){
    float sd=l.x<0.?-1.:1.; vec3 h=half_(l,sd); float far=max(ell(h.xy,AB)-.25,abs(h.z)-.45);
    float m=far>.35?far:shell(h);
    // hinge: five knuckles on a pin
    vec3 q=l-vec3(0.,0.,Z0+.02); float ky=(fract((q.y+1.)/.4)-.5)*.4; float kn=max(length(q.xz)-.125,abs(q.y)-1.);
    kn=smax(kn,abs(ky)-.19,.03); m=min(m,kn); m=min(m,length(vec3(q.xz,max(abs(q.y)-1.03,0.)))-.07);
    for(float s=-1.;s<2.;s+=2.) m=min(m,rbox(vec2(length(max(abs(vec2(q.x-s*.2,q.y))-vec2(.16,.86),0.)),q.z+.06),vec2(.03,.05),.02));
    // clasp: a tongue on the left edge, a lip on the right edge
    vec3 a=half_(l,-1.); m=smin(m,rbox(a.xy-vec2(AB.x+.02,0.),vec2(.13,.30),.1)>0.?1e3:max(rbox(a.xy-vec2(AB.x+.02,0.),vec2(.13,.30),.1),abs(a.z-.02)-.07),.03);
    a=half_(l,1.); m=smin(m,length(vec3(a.x-AB.x-.03,max(abs(a.y)-.22,0.),a.z-.02))-.10,.05);
    // bail on the left half: a collar and a ring
    a=half_(l,-1.); a.y-=AB.y; m=smin(m,length(vec3(a.x,a.y-.05,a.z))-.17,.08);
    vec3 b=a-vec3(0.,.34,.06); b.yz=rot(.55)*b.yz; m=min(m,length(vec2(length(b.xy)-.215,b.z))-.052);
    if(m<d){ d=m; mat=1; } }
  if(p.y>2.){ vec3 c=vec3(p.xy,p.z-max(cloth(p.xy),.0)-.125); c.z-=.34*smoothstep(1.1,.1,length(p.xy-BAIL));
    float m=min(chain(c,vec2(1.55,-5.35),9.37,1.02,1.962,0.),chain(c,vec2(-6.35,3.15),4.36,.03,.55,0.))*.8;
    if(m<d){ d=m; mat=1; } }
  return d; }
vec3 nrm(vec3 p){ vec2 e=vec2(1.,-1.)*.0012; return normalize(e.xyy*map(p+e.xyy)+e.yyx*map(p+e.yyx)+e.yxy*map(p+e.yxy)+e.xxx*map(p+e.xxx)); }
// engraving on the plates: guilloche band between two lines, sunburst brushing in the field
float eng(vec2 p,float s){ float d=ell(p,AB); float t=atan(p.y/AB.y,p.x/AB.x); float w=-d-.44, z=0.;
  float band=smoothstep(.02,.05,w)*smoothstep(.40,.37,w); float r=(w-.21)/.17;
  float g=1e3; for(float k=0.;k<4.;k++) g=min(g,abs(r-.86*sin(t*24.+k*PI*.5))/sqrt(1.+pow(.86*24.*.17/2.4*cos(t*24.+k*PI*.5),2.))*.17);
  z-=band*.022*smoothstep(.020,.004,g); z-=.030*(smoothstep(.026,.006,abs(w-.015))+smoothstep(.026,.006,abs(w-.42))+.6*smoothstep(.018,.004,abs(w-.48)));
  return z; }
float boxl(vec3 d,vec3 c,vec3 u,vec2 s,float e){ vec3 w=normalize(c); u=normalize(u-w*dot(u,w)); vec3 v=cross(w,u); float k=dot(d,w); if(k<=0.) return 0.; vec2 q=abs(vec2(dot(d,v),dot(d,u))/k)-s; return smoothstep(e,-e,q.x)*smoothstep(e,-e,q.y); }
const vec3 KE=vec3(1.,.965,.90)*15.; const vec3 KD=vec3(-.95,1.05,1.0); const vec2 KS=vec2(.24,.30);
vec3 env(vec3 d,bool key){
  vec3 c=mix(vec3(.03,.04,.036),vec3(.27,.295,.285),smoothstep(-.1,1.,d.z));
  c+=vec3(.50,.51,.50)*boxl(d,vec3(-.30,.28,1.),vec3(0,1,0),vec2(.25,.30),.30);
  if(key) c+=KE*boxl(d,KD,vec3(0,1,0),KS,.05);
  c+=vec3(.95,.97,1.)*1.6*boxl(d,vec3(-.55,.5,1.),vec3(0,1,0),vec2(.20,.42),.25);   // window, upper left
  c+=vec3(.86,.94,1.)*1.5*boxl(d,vec3(1.3,.1,.55),vec3(0,1,0),vec2(.20,1.3),.10);         // strip, right
  c+=vec3(1.,.98,.95)*1.15*boxl(d,vec3(.10,-.55,1.),vec3(1,0,0),vec2(.22,1.2),.22);       // low card
  c-=vec3(.24)*boxl(d,vec3(.22,.34,1.),vec3(1,.3,0),vec2(.13,1.2),.12);                  // flag: the dark line in the silver
  return max(c,vec3(.02)); }
vec3 ball(){ float a=2.*PI*rnd(),z=2.*rnd()-1.; return sqrt(max(0.,1.-z*z))*vec3(cos(a),sin(a),0.)+vec3(0,0,z); }
vec3 trace(vec3 ro,vec3 rd){ vec3 T=vec3(1.),L=vec3(0.); bool key=true,dull=false;
  for(int b=0;b<6;b++){ float t=0.; bool hit=false; if(ro.z>1.45&&rd.z<0.) t=(1.45-ro.z)/rd.z;
    for(int i=0;i<120;i++){ vec3 p=ro+rd*t; if(p.z>1.5&&rd.z>=0.) break; float d=map(p); if(d<.0008){hit=true;break;} t+=d; if(t>40.) break; }
    if(!hit){ L+=T*min(env(normalize(rd*(b>0?3.2:1.)+vec3(ro.xy+vec2(0.,ro.y<-3.?-ro.y-3.:0.),0.)*.16),key)*(dull?.72:1.),vec3(6.)); break; }
    vec3 p=ro+rd*t; map(p); int m=mat; vec3 n=nrm(p); if(m==0){ vec2 e=vec2(.02,0.); n=normalize(vec3(cloth(p.xy-e.xy)-cloth(p.xy+e.xy),cloth(p.xy-e.yx)-cloth(p.xy+e.yx),2.*e.x)); }
    if(m==0){ float c=max(dot(n,-rd),0.); vec2 e=vec2(.004,0.);
      float tone=.5+.5*vn(p.xy*.5); vec3 al=mix(vec3(.255,.415,.340),vec3(.315,.475,.395),tone);
      n=normalize(n+vec3(.030*sin(p.x*95.+p.y*40.)*(.5+vn(p.xy*9.)),.018*sin(p.y*120.),0.)*.55);
      if(rnd()<.16+.5*pow(1.-c,4.)){ key=false; dull=true; T*=vec3(.78,.90,.84); rd=normalize(reflect(rd,n)+.42*ball()*sqrt(rnd())); if(dot(rd,n)<0.) rd=reflect(rd,n); }
      else { T*=al; key=false; dull=true; // direct light from the window, with its soft shadow
        vec3 w=normalize(KD),u=normalize(vec3(0,1,0)-w*w.y),v=cross(w,u),k=w+v*KS.x*(2.*rnd()-1.)+u*KS.y*(2.*rnd()-1.); float q=length(k); k/=q; float cs=dot(k,n);
        if(cs>0.){ vec3 a=p+n*.006; float s=.01; bool vis=true; for(int i=0;i<70;i++){ vec3 x=a+k*s; if(x.z>1.5) break; float d=map(x); if(d<.0008){vis=false;break;} s+=max(d,.004); }
          if(vis) L+=T*KE*cs/PI*4.*KS.x*KS.y/(q*q*q)+vec3(.80,.95,.88)*(b==0?1.:0.)*(.34*pow(max(dot(n,normalize(k-rd)),0.),26.)); }
        rd=normalize(n+ball()*.999); } }
    else { float ro_=.05; vec3 l=p; l.xy=rot(-RHO)*l.xy; float s=l.x<0.?-1.:1.; vec3 q=half_(l,s);
      if(ell(q.xy,AB)<-.38&&q.z<.1&&n.z>.9){ vec2 k=vec2(.006,0.); vec2 g=vec2(eng(q.xy+k.xy,s)-eng(q.xy-k.xy,s),eng(q.xy+k.yx,s)-eng(q.xy-k.yx,s))/(2.*k.x);
        float a=atan(q.y,q.x); vec2 td=vec2(-sin(a),cos(a)); float br=(vn(vec2(a*190.,length(q.xy)*1.6))-.5)*.07+(vn(vec2(a*50.,3.))-.5)*.035; float fld=smoothstep(-.92,-.97,ell(q.xy,AB));
        vec3 w=vec3(-g+td*br*fld,0.); w.x*=s; w.xy=rot(RHO)*w.xy; n=normalize(n+w); ro_=mix(.10,.17,fld); }
      else { n=normalize(n+.012*(vec3(vn(p.xy*3.),vn(p.yx*3.+5.),.5)-.5)); } // hand finished, never a perfect mirror
      float c=max(dot(n,-rd),0.); T*=mix(vec3(.925,.915,.895),vec3(1.),pow(1.-c,5.)); key=!dull; vec3 r=reflect(rd,n); rd=normalize(r+ro_*ball()*sqrt(rnd())); if(dot(rd,n)<=0.) rd=r; }
    ro=p+n*.004; if(b>2){ float k=max(T.x,max(T.y,T.z)); if(rnd()>k) break; T/=k; } }
  return L; }
void main(){ st=uint(gl_FragCoord.x)*1973u+uint(gl_FragCoord.y)*9277u+uint(seed)*26699u+1u; rnd(); BAIL=rot(RHO)*vec2(-CX,AB.y+.36);
  vec3 s=vec3(0.); for(int k=0;k<2;k++){ vec2 uv=(gl_FragCoord.xy+vec2(rnd()+rnd()-.5,rnd()+rnd()-.5))/res; s+=trace(vec3(uv.x*10.-5.,uv.y*20.-15.,5.),vec3(0.,0.,-1.)); }
  o=vec4(s,2.); }`;

const show = `#version 300 es
precision highp float; uniform sampler2D t; uniform vec2 res; out vec4 o;
float h(vec2 p){ p=fract(p*vec2(.1031,.1030)); p+=dot(p,p.yx+33.33); return fract((p.x+p.y)*p.x); }
void main(){ vec4 v=texelFetch(t,ivec2(gl_FragCoord.xy),0); float y=gl_FragCoord.y/res.y;
  if(y<.60){ v=vec4(0.); float k=smoothstep(.60,.55,y)*res.x/540.+.01; for(int j=-3;j<=3;j++) for(int i=-3;i<=3;i++) v+=exp(-float(i*i+j*j)/8.)*texelFetch(t,clamp(ivec2(gl_FragCoord.xy+vec2(i,j)*k),ivec2(0),ivec2(res)-1),0)*vec4(1.); v/=v.a; } /* the plain silk is smooth: average its noise away */ vec3 c=v.rgb/v.a*1.0; vec2 u=gl_FragCoord.xy/res; u.y=1.-u.y;
  c*=1.-.30*smoothstep(.55,1.15,length((u-vec2(.47,.46))*vec2(1.25,1.02)*1.45));
  c*=1.06; c=c*(1.+c*.09)/(1.+c*.40); c=min(c,1.); c=mix(c,c*c*(3.-2.*c),.38); c=pow(c,vec3(1./2.2)); c+=(h(gl_FragCoord.xy)-.5)*.014; o=vec4(c,1.); }`;

const browser = await chromium.launch({ channel: "chrome" });
const page = await browser.newPage(); const t0 = Date.now();
const url = await page.evaluate(async ({ frag, drape, show, W, H, samples, type }) => {
  const cv = Object.assign(document.createElement("canvas"), { width: W, height: H }), gl = cv.getContext("webgl2", { preserveDrawingBuffer: true });
  gl.getExtension("EXT_color_buffer_float"); gl.getExtension("EXT_float_blend"); gl.getExtension("OES_texture_float_linear");
  const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x)); return x; };
  const prog = (f) => { const p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, "#version 300 es\nvoid main(){ vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2); gl_Position=vec4(p*2.-1.,0,1); }")); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, f)); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p)); gl.useProgram(p); gl.uniform2f(gl.getUniformLocation(p, "res"), W, H); return p; };
  // heights of the silk, once, as a texture (unit 1)
  const ft = gl.createTexture(), ff = gl.createFramebuffer(); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, ft); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA32F, W, H);
  for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
  gl.bindFramebuffer(gl.FRAMEBUFFER, ff); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, ft, 0); gl.viewport(0, 0, W, H); prog(drape); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.activeTexture(gl.TEXTURE0);
  const tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA32F, W, H);
  for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.NEAREST);
  const fb = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
  const p = prog(frag); gl.uniform1i(gl.getUniformLocation(p, "folds"), 1); const seed = gl.getUniformLocation(p, "seed"), px = new Float32Array(4), T = 180;
  gl.viewport(0, 0, W, H); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.enable(gl.SCISSOR_TEST);
  const pass = async (s, y0) => { gl.uniform1i(seed, s); for (let y = y0; y < H; y += T) for (let x = 0; x < W; x += T) { gl.scissor(x, y, T, T); gl.drawArrays(gl.TRIANGLES, 0, 3); if (x + T >= W) gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.FLOAT, px); } if (gl.isContextLost()) throw new Error("The GPU was reset: run again"); await new Promise((r) => setTimeout(r)); };
  for (let s = 1; s <= samples / 2; s++) await pass(s, s % 4 ? Math.floor((H * 0.58) / T) * T : 0); // the plain silk needs fewer samples
  gl.disable(gl.BLEND); gl.disable(gl.SCISSOR_TEST); gl.bindFramebuffer(gl.FRAMEBUFFER, null); prog(show); gl.drawArrays(gl.TRIANGLES, 0, 3);
  return cv.toDataURL(type, 0.86);
}, { frag, drape, show, W, H, samples, type: process.argv[4] ? "image/png" : "image/webp" });
await browser.close();
const out = process.argv[4] ?? join(dirname(fileURLToPath(import.meta.url)), "../../../public/templates/ecard/ec-locket/card.webp");
mkdirSync(dirname(out), { recursive: true }); const buf = Buffer.from(url.split(",")[1], "base64"); writeFileSync(out, buf);
console.log(out, `${W}x${H}`, Math.round(buf.length / 1024), "KB", ((Date.now() - t0) / 1000).toFixed(1), "s");
