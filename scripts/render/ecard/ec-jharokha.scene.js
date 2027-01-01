/* A lime-washed blue wall with two carved sandstone balconies, traced as one solid (signed distances) with sun, sky and lamp light.
   Units: 1 = 1% of the card width; x right, y up (card y = -y), z out of the wall. The eye stands in the street, so the undersides show. */
const FS = `#version 300 es
precision highp float; precision highp int; uniform vec2 R; uniform int pass; uniform sampler2D fa,fb; out vec4 o;
const float D=13., W=17., K=16.97;
uint sd; float rn(){ sd=sd*747796405u+2891336453u; uint w=((sd>>((sd>>28)+4u))^sd)*277803737u; w=(w>>22)^w; return float(w)/4294967296.; }
float h(vec2 p){ p=fract(p*vec2(.1031,.1030)); p+=dot(p,p.yx+33.33); return fract((p.x+p.y)*p.x*7.13); } float vn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y); }
float fbm(vec2 p){ float a=.5,s=0.; for(int i=0;i<5;i++){ s+=a*vn(p); p=mat2(.8,.6,-.6,.8)*p*2.03+7.1; a*=.5; } return s; }
float box2(vec2 p,vec2 b){ vec2 q=abs(p)-b; return length(max(q,0.))+min(max(q.x,q.y),0.); }
float smin(float a,float b,float k){ float x=max(k-abs(a-b),0.)/k; return min(a,b)-x*x*k*.25; }
/* cusped arch: w half width, s spring height, a rise */
float arch(vec2 p,float w,float s,float a){ p.x=abs(p.x); float d=box2(p-vec2(0,s-20.),vec2(w,20.)); float r=w*.30;
  for(int i=0;i<4;i++){ float t=(float(i)+.25)/3.55; vec2 c=vec2((w-r*.92)*(1.-pow(t,1.75)),s+(a-r*1.25)*pow(t,.86)); d=min(d,length(p-c)-r); }
  d=min(d,box2(p-vec2(0,s+a*.3),vec2(w*.46,a*.42))); d=min(d,max(p.x*.86+(p.y-s-a)*.5,-(p.y-s-a*.55))); return d; }
float foot(vec2 q){ q.x=abs(q.x); return max(max(q.y-D,(q.x+q.y)*.70711-K),q.x-W); }
/* face coordinates: x along the face from its middle, y half length, z distance to its plane */
vec3 face(vec2 q){ q.x=abs(q.x); float a=q.y-D,b=(q.x+q.y)*.70711-K,c=q.x-W; if(a>=b&&a>=c) return vec3(q.x,11.,a); if(b>=c) return vec3((q.x-q.y)*.70711-2.83,4.24,b); return vec3(q.y-3.5,3.5,c); }
float prof(float y){ // outline of the stone: how far it stands out from the footprint
  if(y<0.){ float t=-y/15.; float s=-13.5*pow(t,1.5); return s*.92+.62*pow(abs(sin(t*13.8)),.8)-.1; }
  if(y<1.4) return .95*sqrt(1.-pow((y-.7)/.75,2.))+.2; 
  float r=mix(.15,-.55,smoothstep(2.,2.6,y)); return mix(r,.42+.6*sqrt(max(0.,1.-pow((y-10.6)/.92,2.))),smoothstep(9.,9.9,y)); }
float col(vec3 p,vec2 c){ float y=p.y, a=atan(p.z-c.y,p.x-c.x), r=.92; r+=.07*cos(a*10.)*smoothstep(14.,15.,y)*(1.-smoothstep(26.,26.6,y)); r-=.12*smoothstep(15.,26.,y);
  r+=.75*(1.-smoothstep(11.2,13.4,y))+.34*exp(-pow((y-13.9)/.35,2.))+.3*exp(-pow((y-26.9)/.3,2.))+.95*smoothstep(27.2,29.6,y)+.15*exp(-pow((y-20.)/.4,2.)); return max(length(p.xz-c)-r,abs(y-21.)-10.); }
int mid; // 0 wall, 1 stone, 2 brass
float jhar(vec3 p){
  float y=p.y,F=foot(p.xz); vec3 f=face(p.xz); vec2 u=vec2(f.x,y); float d;
  float rel=0.; // carving
  if(y<0.&&y>-15.){ float n=3.1415926/2.1; rel=.16*cos(f.x*n)*smoothstep(0.,-1.,y); }
  if(y>9.9&&y<11.3) rel=.12*cos(f.x*3.1416/1.1);
  d=max((F-prof(y)-rel)*(y<0.?.5:.85),max(y-11.45,-15.-y)); d=max(d,-(F+1.9+30.*step(y,.8)));
  /* parapet panels: framed, pierced star lattice */
  { float hx=f.y-1.5; float pn=box2(u-vec2(0,5.9),vec2(hx,2.9)); d=max(d,-max(pn,-(f.z+1.15))); // sunk field
    vec2 g=u-vec2(0,5.9); float s=2.05; vec2 c=mod(g+s*.5,s)-s*.5, e=mod(g,s)-s*.5; float st=min(length(c)-.55,length(e)-.55); vec2 ac=abs(c); st=min(st,abs(ac.x+ac.y-s*.5)>.0?max(ac.x+ac.y-.78,0.-1.):1.); st=max(st,pn+.25); d=max(d,-max(st,-(f.z+3.))); 
    float fr=abs(pn)-.18; d=min(d,max(fr,abs(f.z+.62)-.32)); }
  /* columns, arch plate */
  vec3 q=vec3(abs(p.x),p.yz); d=min(d,col(q,vec2(10.6,12.3))); d=min(d,col(q,vec2(16.2,6.8)));
  if(f.y<4.) d=min(d,col(q,vec2(16.2,1.)));
  { float w=f.y-(f.y>9.?1.35:1.05); float rise=f.y>9.?8.6:4.9, sp=f.y>9.?28.4:29.8; float A=arch(u,w,sp,rise); float pl=max(abs(f.z+.95)-.5,max(y-40.4,28.-y)); pl=max(pl,-A); pl=max(pl,-max(abs(A-.72)-.16,-(f.z+.62))); // plate with an incised line
    vec2 sp2=vec2(abs(f.x)-f.y*.66,y-36.9); if(f.y>9.){ float ro=length(sp2)-1.35+.22*cos(atan(sp2.y,sp2.x)*8.); pl=min(pl,max(ro,abs(f.z+.45)-.3+.12*length(sp2))); } d=min(d,pl); }
  /* cornice, deep sloping eave with a scalloped hem, brackets */
  { float c1=max(F-.35-.5*smoothstep(39.8,41.6,y)-.1*cos(f.x*5.7),abs(y-40.9)-.95); d=min(d,c1);
    float t=clamp((F+1.)/6.5,0.,1.), yy=y-(44.8-2.9*t-.5*sin(t*3.14)); float ea=max(abs(yy)-.34,max(F-5.2,-F-1.5)); ea=max(ea,-(max(abs(mod(f.x,1.5)-.75)-.12,-(abs(yy)+.0))+.0+ (yy<.2?9.:0.))); 
    float hem=max(abs(F-5.)-.16,max(y-42.,41.15+.55*abs(cos(f.x*3.1416/1.5))-y)); d=min(d,min(ea,hem)*.8);
    float bx=f.y>9.?mod(f.x+2.1,4.2)-2.1:f.x; float br=max(abs(bx)-.42,max(F-3.6,-F-.5)); br=max(br,max(y-44.,(39.6+.17*F*F+.3*sin(F*3.))-y)); d=min(d,br*.75); }
  /* low roof: a petalled drum and a ribbed dome */
  { float dr=max(F+.6-.3*abs(cos(f.x*3.1416/1.9)),abs(y-46.)-1.1); d=min(d,dr); float t=clamp((y-46.9)/11.,0.,1.); float R0=1.25*sin(t*2.5+.45)*9.6*pow(1.-t,.34)*(1.+.08*(1.-t)); vec2 pc=p.xz-vec2(0,1.); float a=atan(pc.y,pc.x); float rr=length(pc*vec2(1.,1.12)); float dm=max(rr-R0*(1.+.028*abs(cos(a*8.)))*1.17,max(46.8-y,y-57.9)); d=min(d,dm*.62);
    float ll=length(pc), kn=ll-.35-1.9*exp(-pow((y-57.6)/.55,2.))-1.25*exp(-pow((y-59.6)/.85,2.))-.72*exp(-pow((y-61.7)/.6,2.))+.06*max(0.,y-61.); float kd=max(kn,max(57.-y,y-65.2))*.6; if(kd<d){ d=kd; mid=2; return d; } }
  mid=1; return d; }
float pick_(vec3 p,out vec3 q){ float s=p.x<50.?0.:1.; q=p-(s<.5?vec3(26.,-75.,0.):vec3(74.5,-86.,0.)); return s; }
float bump;
float map(vec3 p){ vec3 q; pick_(p,q); float w=p.z+.10*fbm(p.xy*.22)+.03*vn(p.xy*1.3);
  /* the room behind the opening */
  float ro=max(max(abs(q.x)-16.8,abs(q.y-22.)-21.6),-p.z-16.); w=max(w,-ro); float d=w; mid=0; int m=0;
  float bb=max(max(abs(q.x)-23.,max(q.y-66.,-16.-q.y)),q.z-20.); if(bb>1.5){ d=min(d,bb); } else { float j=jhar(q); if(j<d){ d=j; m=mid; } }
  mid=m; d=min(d,abs(p.x-50.)+2.2); return d; }
vec3 nrm(vec3 p){ const vec2 e=vec2(.02,-.02); return normalize(e.xyy*map(p+e.xyy)+e.yyx*map(p+e.yyx)+e.yxy*map(p+e.yxy)+e.xxx*map(p+e.xxx)); }
float march(vec3 o,vec3 d,float tm,int N){ float t=0.; for(int i=0;i<N;i++){ vec3 p=o+d*t; float s=map(p); if(s<.004*(1.+t*.002)) return t; t+=max(s*.8,.006); if(t>tm||p.z>24.&&d.z>0.) return -1.; } return t<tm?t:-1.; }
vec3 hex(int c){ return pow(vec3(c>>16&255,c>>8&255,c&255)/255.,vec3(2.2)); }
vec3 albedo(vec3 p,vec3 n,int m){ vec3 q; pick_(p,q);
  if(m==2) return hex(0xd9a441);
  if(m==1){ vec2 u=p.xy+p.z*vec2(.7,.3); float f=fbm(u*.35),g=fbm(u*2.6); vec3 c=mix(hex(0xe9c795),hex(0xd59f68),smoothstep(.3,.72,f)); c*=.84+.32*g; c=mix(c,hex(0x9a6a48),.45*smoothstep(.55,.78,fbm(vec2(p.x*1.6,p.y*.16)+3.))); return c; }
  if(p.z<-1.) return hex(0xe2b070)*(.75+.4*fbm(p.xy*.4));
  /* limewash laid on with a wide brush, old coats showing through where the sun has worn it */
  float f=fbm(p.xy*.05),w=fbm(p.xy*.12+4.)*6.3,g=fbm(vec2(p.x*cos(w)+p.y*sin(w),(p.y*cos(w)-p.x*sin(w))*7.)*.16),k=fbm(p.xy*3.1); vec3 c=mix(hex(0x2b62a8),hex(0x3a7cbf),smoothstep(.3,.7,f)); c*=.80+.40*g; c*=.92+.15*k;
  float pl=smoothstep(.64,.70,fbm(p.xy*.13+vec2(3.,40.))+.10*(k-.5)); c=mix(c,hex(0x6c9fcb),.34*pl*smoothstep(-100.,-70.,p.y));
  c*=1.-.22*smoothstep(.5,.8,fbm(vec2(p.x*.9,p.y*.05)))*smoothstep(-120.,-60.,p.y); return c; }
const vec3 SUN=normalize(vec3(-.62,.78,.72));
vec3 sky(vec3 d){ float t=clamp(d.y*.5+.5,0.,1.); return mix(vec3(.50,.40,.36),vec3(.62,.80,1.12),t)*.62; }
vec3 lamp(vec3 p,vec3 n){ vec3 q; pick_(p,q); vec3 L=vec3(0,31.5,-7.)-q; if(q.z>12.8||abs(q.x)>17.) return vec3(0); float r=dot(L,L); return vec3(2.5,1.02,.30)*105.*max(dot(n,L)/sqrt(r),0.)/(r+30.); }
vec3 cosd(vec3 n){ float z=1.-2.*rn(),a=6.2832*rn(); return normalize(n*1.001+vec3(sqrt(1.-z*z)*vec2(cos(a),sin(a)),z)); }
void main(){ ivec2 px=ivec2(gl_FragCoord.xy); sd=uint(px.x)*1973u+uint(px.y)*9277u+uint(pass)*26699u+7u; rn();
  vec2 uv=(gl_FragCoord.xy-.5+vec2(rn(),rn())*1.15)/R; vec3 T=vec3((uv.x*100.-50.)/.9+50.,(uv.y*200.-200.-4.5)/.9,0.), E=vec3(50.,-148.,235.), rd=normalize(T-E), ro=E; float t0=(24.-E.z)/rd.z; ro=E+rd*t0;
  vec3 col=vec3(0),th=vec3(1);
  for(int b=0;b<3;b++){ float t=march(ro,rd,160.,b==0?150:70);
    if(b==0){ vec3 q; float s=pick_(ro,q); float tf=(5.2-ro.z)/rd.z; vec3 P=ro+rd*tf; pick_(P,q); vec2 u=vec2((q.x+(s<.5?.3:-.3))/22.+.5,1.-(q.y-6.6)/28.6); if((t<0.||tf<t)&&all(greaterThan(u,vec2(0)))&&all(lessThan(u,vec2(1)))){ vec4 a=s<.5?texture(fa,u):texture(fb,u); if(a.r>.5){ float e=smoothstep(1.,.55,a.g); vec3 c=s<.5?vec3(.030,.016,.030):vec3(.055,.010,.022); c+=vec3(1.5,.62,.16)*(.75*e*e*(.35+.65*smoothstep(1.,.2,u.y))); c+=vec3(.62,.27,.08)*a.b*.42; col=c; break; } } }
    if(t<0.){ col+=th*sky(rd); break; } vec3 p=ro+rd*t,n=nrm(p); map(p); int m=mid; vec3 al=albedo(p,n,m);
    if(m<2&&b==0){ vec2 e=vec2(.06,0); vec2 u=p.xy+p.z*.7; float k=m==1?.055:.05,f=m==1?3.:1.5; float a=fbm(u*f); n=normalize(n-k*vec3((fbm((u+e)*f)-a)/e.x,(fbm((u+e.yx)*f)-a)/e.x,0.)*.5); }
    vec3 x=p+n*.03, sn=normalize(SUN+.035*vec3(rn()-.5,rn()-.5,rn()-.5)*2.); float nl=dot(n,sn);
    if(m==2&&b==0){ col+=.25*th*al*sky(reflect(rd,n))*2.; col+=th*vec3(1.,.8,.5)*pow(max(dot(reflect(rd,n),sn),0.),24.)*1.6; }
    if(nl>0.&&march(x,sn,70.,90)<0.) col+=th*al*nl*vec3(2.55,2.02,1.42);
    col+=min(th*al*lamp(p,n),vec3(b==0?6.:.9)); th*=al; if(b==2){ break; } rd=cosd(n); ro=x; }
  o=vec4(min(col,vec3(6.)),1.); }`;
const SHOW = `#version 300 es
precision highp float; uniform sampler2D t; uniform vec2 R; out vec4 o; float h(vec2 p){ p=fract(p*vec2(.1031,.1030)); p+=dot(p,p.yx+33.33); return fract((p.x+p.y)*p.x*7.13); }
void main(){ vec3 c=texelFetch(t,ivec2(gl_FragCoord.xy),0).rgb; c/=texelFetch(t,ivec2(gl_FragCoord.xy),0).a; vec2 u=gl_FragCoord.xy/R; float y=200.-u.y*200.; c*=1.05*mix(1.,.345,smoothstep(64.,98.,y)); c*=1.-.22*smoothstep(.25,.62,abs(u.x-.5))*smoothstep(80.,120.,y); c*=1.-.25*smoothstep(170.,204.,y);
  c=c*(1.+c*.10)/(1.+c*.55)*1.28; c=pow(max(c,0.),vec3(1./2.2)); c=mix(c,c*c*(3.-2.*c),.22); c+=(h(gl_FragCoord.xy)-.5)*.012; o=vec4(c,1.); }`;
const W = DRAFT ? 540 : 1080, H = W * 2, N = DRAFT ? 12 : 36, cv = Object.assign(document.createElement("canvas"), { width: W, height: H, id: "c" }); document.body.append(cv);
const gl = cv.getContext("webgl2", { preserveDrawingBuffer: true, antialias: false }); gl.getExtension("EXT_color_buffer_float"); gl.getExtension("EXT_float_blend");
const QV = `#version 300 es
const vec2 v[3]=vec2[3](vec2(-1),vec2(3,-1),vec2(-1,3)); void main(){ gl_Position=vec4(v[gl_VertexID],0,1); }`;
const prog = (fs) => { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, QV], [gl.FRAGMENT_SHADER, fs]]) { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(h)); gl.attachShader(p, h); } gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(p)); return p; };
const tex = (u, i, w, h, f, t, d, l) => { gl.activeTexture(gl.TEXTURE0 + u); const x = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, x); gl.texImage2D(gl.TEXTURE_2D, 0, i, w, h, 0, f, t, d); for (const k of ["MIN_FILTER", "MAG_FILTER"]) gl.texParameteri(gl.TEXTURE_2D, gl["TEXTURE_" + k], l); for (const k of ["S", "T"]) gl.texParameteri(gl.TEXTURE_2D, gl["TEXTURE_WRAP_" + k], gl.CLAMP_TO_EDGE); return x; };
(async () => {
  const acc = tex(0, gl.RGBA32F, W, H, gl.RGBA, gl.FLOAT, null, gl.NEAREST), fb = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, acc, 0); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
  [groom, bride].forEach((g, i) => tex(1 + i, gl.RGBA8, g.W, g.H, gl.RGBA, gl.UNSIGNED_BYTE, g.data, gl.LINEAR));
  const p = prog(FS), s = prog(SHOW), u = (q, n) => gl.getUniformLocation(q, n); gl.bindVertexArray(gl.createVertexArray()); gl.useProgram(p); gl.uniform2f(u(p, "R"), W, H); gl.uniform1i(u(p, "fa"), 1); gl.uniform1i(u(p, "fb"), 2);
  gl.viewport(0, 0, W, H); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.enable(gl.SCISSOR_TEST); const Q = W / 3 | 0; // small tiles keep the screen of the PC responsive
  for (let i = 0; i < N; i++) { gl.uniform1i(u(p, "pass"), i); for (let y = i % 4 ? Q * 3 : 0; y < H; y += Q) for (let x = 0; x < W; x += Q) { gl.scissor(x, y, Q, Q); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.finish(); } await new Promise((r) => setTimeout(r, 4)); }
  gl.disable(gl.SCISSOR_TEST); gl.disable(gl.BLEND); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, acc); gl.useProgram(s); gl.uniform1i(u(s, "t"), 0); gl.uniform2f(u(s, "R"), W, H); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.finish(); console.log("gl error", gl.getError()); window.done = true;
})();
