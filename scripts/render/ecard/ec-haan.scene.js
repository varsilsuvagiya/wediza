// Scene of ec-haan.mjs. Everything is a distance field: three extruded words, three paper tags, baker's twine, a painted table.

/** Words: text, font, left, top, width of the ink box in cqw, and a turn in degrees. */
const WORDS = [
  ["હા!", "Shrikhand", 4, 4.5, 58, -4, -5],
  ["हाँ!", "Rozha One", 60, 7, 36, 5, 0],
  ["Yes!", "Rozha One", 20, 42, 75, -3, -3],
];
/** Twine: [x, y, height] from a tag's hole, up, behind something, and back to the hole. */
const TWINE = [
  [[11.8, 97.8, 0.6], [11.0, 95, 3.2], [7.4, 88, 2.9], [5.6, 79, 1.1], [6.5, 72, 0.5], [11, 65.5, 0.5], [18, 62, 0.5], [25, 61, 0.5], [28, 66, 0.5], [22, 71, 1.5], [16.5, 78, 3.1], [13.4, 88, 3.1], [12.6, 95, 3.2], [12.2, 97.8, 0.6]],
  [[23.80, 133.4, 0.4], [23.20, 131, 1.6], [20.00, 125, 0.7], [18.50, 118, 0.45], [24.50, 112, 0.45], [29.50, 117, 0.45], [27.10, 125, 0.7], [24.50, 131, 1.6], [24.20, 133.4, 0.4]],
  [[70.10, 134.9, 0.4], [69.70, 132.4, 1.6], [67.10, 126, 0.7], [66.70, 118, 0.45], [71.70, 112, 0.45], [76.70, 117, 0.45], [74.10, 126, 0.7], [70.90, 132.4, 1.6], [70.50, 134.9, 0.4]],
];

const edt = (g, w, h) => { // squared distance transform (Felzenszwalb)
  const n = Math.max(w, h), f = new Float64Array(n), v = new Int32Array(n), z = new Float64Array(n + 1);
  const line = (o, st, len) => {
    let k = 0; v[0] = 0; z[0] = -1e20; z[1] = 1e20; f[0] = g[o];
    for (let q = 1; q < len; q++) { f[q] = g[o + q * st]; let s; do { const r = v[k]; s = (f[q] - f[r] + q * q - r * r) / (q - r) / 2; } while (s <= z[k] && --k > -1); k++; v[k] = q; z[k] = s; z[k + 1] = 1e20; }
    k = 0; for (let q = 0; q < len; q++) { while (z[k + 1] < q) k++; const r = v[k]; g[o + q * st] = f[r] + (q - r) ** 2; }
  };
  for (let x = 0; x < w; x++) line(x, w, h);
  for (let y = 0; y < h; y++) line(y * w, 1, w);
};
const R = 10, SW = 1000, SH = 900; // letter field: 10 texels per cqw
function letterField() {
  const out = new Float32Array(SW * SH * 4);
  WORDS.forEach(([t, font, x, y, w, rot, ls], i) => {
    const c = new OffscreenCanvas(SW, SH), g = c.getContext("2d", { willReadFrequently: true });
    g.font = `200px "${font}", "Rozha One"`; g.letterSpacing = `${ls}px`; const m = g.measureText(t), mw = m.actualBoundingBoxLeft + m.actualBoundingBoxRight, k = (w * R) / mw, mh = (m.actualBoundingBoxAscent + m.actualBoundingBoxDescent) * k;
    console.log(t, "height", (mh / R).toFixed(1));
    g.translate(x * R + (w * R) / 2, y * R + mh / 2); g.rotate((rot * Math.PI) / 180); g.scale(k, k);
    g.fillText(t, -mw / 2 + m.actualBoundingBoxLeft, -mh / k / 2 + m.actualBoundingBoxAscent);
    const a = g.getImageData(0, 0, SW, SH).data, n = SW * SH, o = new Float64Array(n), q = new Float64Array(n);
    for (let j = 0; j < n; j++) { const v = a[j * 4 + 3] / 255; o[j] = v === 1 ? 0 : v === 0 ? 1e20 : Math.max(0, 0.5 - v) ** 2; q[j] = v === 1 ? 1e20 : v === 0 ? 0 : Math.max(0, v - 0.5) ** 2; }
    edt(o, SW, SH); edt(q, SW, SH);
    let e = new Float32Array(n); for (let j = 0; j < n; j++) e[j] = (Math.sqrt(o[j]) - Math.sqrt(q[j])) / R;
    for (const st of [1, SW, 1, SW]) { const b = e.slice(); for (let j = SW; j < n - SW; j++) b[j] = (e[j - st] + 2 * e[j] + e[j + st]) / 4; e = b; } // takes the pixel steps out of the edges
    for (let j = 0; j < n; j++) out[j * 4 + i] = e[j];
  });
  return out;
}
const TR = 5, TW = 500, TH = 1000; // twine field: distance, length along, height
function twineField() {
  const out = new Float32Array(TW * TH * 4).fill(30);
  TWINE.forEach((pts, ti) => {
    let px, py, pz, s = ti * 50; const at = (i) => pts[Math.max(0, Math.min(pts.length - 1, i))];
    for (let i = 0; i < pts.length - 1; i++) for (let k = 0; k <= 24; k++) {
      const t = k / 24, [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
      const e = (j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t ** 3);
      const x = e(0), y = e(1), z = e(2);
      if (px !== undefined) {
        const dx = x - px, dy = y - py, L = Math.hypot(dx, dy) || 1e-6, m = 4;
        for (let v = Math.max(0, ((Math.min(y, py) - m) * TR) | 0); v < Math.min(TH, (Math.max(y, py) + m) * TR); v++) for (let u = Math.max(0, ((Math.min(x, px) - m) * TR) | 0); u < Math.min(TW, (Math.max(x, px) + m) * TR); u++) {
          const qx = (u + 0.5) / TR - px, qy = (v + 0.5) / TR - py, h = Math.max(0, Math.min(1, (qx * dx + qy * dy) / (L * L))), D = Math.hypot(qx - dx * h, qy - dy * h), o = (v * TW + u) * 4;
          if (D < out[o]) { out[o] = D; out[o + 1] = s + h * L; out[o + 2] = pz + (z - pz) * h; out[o + 3] = Math.sign(dx * qy - dy * qx) * D; }
        }
        s += L;
      }
      px = x; py = y; pz = z;
    }
    px = undefined;
  });
  return out;
}

const FS = `#version 300 es
precision highp float; precision highp sampler2D;
uniform sampler2D L, T; uniform vec2 res, org; uniform float fr; out vec4 o;
uint sd; float rnd(){ sd = sd*747796405u+2891336453u; uint w=((sd>>((sd>>28u)+4u))^sd)*277803737u; return float((w>>22u)^w)/4294967296.; }
float h2(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
float ns(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+1.),f.x),f.y); }
float fbm(vec2 p){ float a=.5,s=0.; for(int i=0;i<5;i++){ s+=a*ns(p); p=mat2(1.6,1.2,-1.2,1.6)*p; a*=.5; } return s; }
const vec3 HW = vec3(8.5,7.,8.);
// tags: centre, half size, turn, hole end (0 left, 1 top)
const vec4 TG[3] = vec4[3](vec4(50.,98.,44.,23.5),vec4(23.5,150.2,18.2,22.6),vec4(70.6,151.6,24.8,22.6));
const float TA[3] = float[3](-.022,.03,-.026);
vec2 loc(vec2 p,int i){ float a=TA[i],c=cos(a),s=sin(a); p-=TG[i].xy; return vec2(c*p.x+s*p.y,-s*p.x+c*p.y); }
float tag2(vec2 q,int i){ vec2 b=TG[i].zw; vec2 d=abs(q)-b; float r=max(d.x,d.y); r=length(max(d+.8,0.))+min(max(d.x,d.y)+.8,0.)-.8;
  float ch = i==0 ? (-q.x-b.x+abs(q.y)-b.y+9.)*.7071 : (-q.y-b.y+abs(q.x)-b.x+8.)*.7071; r=max(r,ch);
  return r; }
vec2 hole(int i){ return i==0?vec2(-38.2,0.):vec2(0.,-17.4); }
float lift(vec2 q,int i){ vec2 b=TG[i].zw; float u=i==0?q.x/b.x:q.y/b.y; float v=i==0?q.y/b.y:q.x/b.x; return (i==0?.75:.5)+ .55*u*u*(1.-.6*u) + .5*max(0.,u*v)+.25*v*v; }
float twine(vec3 p,out vec4 t){ t=texture(T,p.xy/vec2(100,200)); float a=atan(p.z-t.z,t.w); float r=.44+.05*cos(3.*a+t.y*4.2); return length(vec2(t.x,p.z-t.z))-r; }
int mat; // 0 table 1..3 words 4..6 tags 7 twine 8 gold ring
float words(vec3 p,out int m){ vec3 d=texture(L,p.xy/vec2(100,90)).xyz; if(p.y>90.)d+=p.y-90.; 
  vec3 dz=abs(p.z-HW*.5)-HW*.5; float r=.42; vec3 A=max(d+r,0.),B=max(dz+r,0.); vec3 e=sqrt(A*A+B*B)+min(max(d+r,dz+r),0.)-r;
  // engraved line that follows the edge of each letter
  vec3 g=smoothstep(.42,.12,abs(d+1.55))*.34*step(HW-1.,vec3(p.z)); e+=g;
  m=1; float x=e.x; if(e.y<x){x=e.y;m=2;} if(e.z<x){x=e.z;m=3;} return x; }
float map(vec3 p){ float d=p.z; mat=0; int m; 
  if(p.y<92.){ float w=p.y>88.?p.y-80.:words(p,m); if(w<d){d=w;mat=m;} }
  for(int i=0;i<3;i++){ vec2 q=loc(p.xy,i); float e=tag2(q,i); if(e<3.){ e=max(e,.95-length(q-hole(i))); float z=abs(p.z-lift(q,i))-.11; float t=length(max(vec2(e,z)+.06,0.))+min(max(e,z)+.06,0.)-.06; t*=.93; if(t<d){d=t;mat=4+i;} } else if(e*.9<d){ d=max(e*.9,.0); mat=4+i; } }
  vec4 t; float w=twine(p,t)*.8; if(w<d){d=w;mat=7;} vec3 g=p-vec3(10.,69.,1.15); if(length(g)<10.){ g.z-=.07*g.x; float e=length(vec2(length(g.xy)-5.7,g.z*.6))-.58; e*=.95; if(e<d){d=e;mat=8;} } return d; }
bool march(vec3 ro,vec3 rd,float tm,out vec3 p){ float t=.03; for(int i=0;i<90;i++){ p=ro+rd*t; if(p.z>10.&&rd.z>0.) return false; float d=map(p); if(d<.006) return true; t+=d*.92; if(t>tm) return false; } return rd.z<.0; }
vec3 nrm(vec3 p){ vec2 e=vec2(.035,0); return normalize(vec3(map(p+e.xyy)-map(p-e.xyy),map(p+e.yxy)-map(p-e.yxy),map(p+e.yyx)-map(p-e.yyx))); }
vec3 srgb(int h){ vec3 c=vec3((h>>16)&255,(h>>8)&255,h&255)/255.; return pow(c,vec3(2.2)); }
float line(float d,float w){ return smoothstep(w+.06,w-.06,abs(d)); }
vec3 alb(vec3 p,int m,inout vec3 n,out float coat){ coat=0.;
  if(m==0){ float f=fbm(p.xy*2.3),g=fbm(p.xy*vec2(.13,.11)+3.); vec3 c=srgb(0xbfd0ae)*(.93+.1*g+.05*f); n=normalize(n+vec3(fbm(p.xy*9.)-.48,fbm(p.xy*9.+40.)-.48,0.)*.12); return c; }
  if(m<4){ float d=texture(L,p.xy/vec2(100,90))[m-1]; bool top=p.z>HW[m-1]-.9; coat=1.;
    vec3 c = m==1?srgb(0xd8391f):m==2?srgb(0x1f3f86):srgb(0xf0a81c); vec3 i = m==1?srgb(0xffe3c0):m==2?srgb(0xf5b9ac):srgb(0xb52a1c);
    float w=fbm(p.xy*vec2(1.2,7.)); n=normalize(n+vec3(0.,w-.5,0.)*.035*float(top)); c*=.95+.09*w;
    if(top) c=mix(c,i,smoothstep(.5,.38,abs(d+1.55))); else c*=m==3?vec3(.9,.72,.6):vec3(.84);
    return c; }
  if(m<7){ int i=m-4; vec2 q=loc(p.xy,i); float e=tag2(q,i); float f=fbm(q*3.1+float(i)*9.),g=fbm(q*vec2(1.1,13.)+float(i)*30.);
    vec3 c=i==0?srgb(0xfbf1dc):i==1?srgb(0xf6cdbb):srgb(0xe2bd88); vec3 ink=i==0?srgb(0xc8341d):i==1?srgb(0xa5281a):srgb(0x1f3f86);
    c*=.95+.05*f+.04*g; c*=1.-.35*smoothstep(.74,.9,g)*.25; n=normalize(n+vec3(f-.48,g-.48,0.)*.05);
    c=mix(c,ink,.9*max(line(e+1.9,.2),line(e+2.75,.07))*smoothstep(.25,.5,f+.12));
    float h=length(q-hole(i)); float ring=smoothstep(3.1,3.,h); c=mix(c,ink*(.95+.1*f),ring); return c; }
  if(m==8){ coat=2.; return srgb(0xe9b04a); }
  vec4 t; twine(p,t); float a=atan(p.z-t.z,t.w); float s=sin(a*1.+t.y*1.4); return mix(srgb(0xfaf3e6),srgb(0xcf2f22),smoothstep(-.15,.15,s-.25)); }
const vec3 LD=normalize(vec3(-.62,-.72,1.18)); const vec3 LC=vec3(1.,.93,.82)*1.95;
vec3 sky(vec3 d){ return mix(vec3(.50,.52,.56),vec3(.86,.91,1.),clamp(.5-.5*d.y-.2*d.x,0.,1.))*.72; }
vec3 env(vec3 d){ float b=smoothstep(.8,.95,dot(d,LD)); float s=smoothstep(.16,.1,abs(d.x-.35*d.y-.28))*smoothstep(-.2,.2,-d.y+.3); return sky(d)*.8+b*vec3(5.,4.7,4.2)+s*vec3(.9); }
void main(){ vec2 fc=gl_FragCoord.xy+org; sd=uint(fc.x)*1973u+uint(fc.y)*9277u*7u+uint(fr)*26699u; rnd();rnd();
  vec2 px=vec2(fc.x-.5+rnd(),res.y-fc.y-.5+rnd())/res.x*100.; vec2 of=vec2(.2,.34);
  vec3 rd=normalize(vec3(-of,-1.)), ro=vec3(px+of*10.,10.),p; march(ro,rd,60.,p); map(p); int m=mat; vec3 n=m==0?vec3(0,0,1):nrm(p),g=n; float coat; vec3 c=alb(p,m,n,coat);
  vec3 ld=normalize(LD+.16*(vec3(rnd(),rnd(),rnd())-.5)*2.),q; vec3 s=p+g*.03; float nl=max(0.,dot(n,ld)); vec3 col=vec3(0.);
  if(nl>0.&&!march(s,ld,40.,q)) col+=c*LC*nl;
  float u=6.2832*rnd(),v=rnd(); vec3 tt=normalize(abs(n.z)<.9?cross(n,vec3(0,0,1)):cross(n,vec3(1,0,0))),bb=cross(n,tt); vec3 hd=normalize(sqrt(v)*(cos(u)*tt+sin(u)*bb)+sqrt(1.-v)*n);
  if(march(s,hd,26.,q)){ map(q); int m2=mat; vec3 n2=m2==0?vec3(0,0,1):nrm(q); float cc; vec3 c2=alb(q,m2,n2,cc); vec3 r; float l2=max(0.,dot(n2,LD)); if(l2>0.&&march(q+n2*.05,LD,26.,r)) l2=0.; col+=c*c2*(LC*l2+.24); } else if(hd.z>0.) col+=c*sky(hd);
  if(coat>1.5){ vec3 rf=reflect(rd,n); vec3 e=.5*env(rf)+.5*env(normalize(rf+.25*(vec3(rnd(),rnd(),rnd())-.5))); if(march(s,rf,20.,q)){ map(q); int k=mat; vec3 a; float cc; vec3 nn=vec3(0,0,1); e=k==8?vec3(.5,.33,.12):alb(q,k,nn,cc)*.9; } col=mix(vec3(1.),c,.9)*e*1.25+col*.12; }
  else if(coat>0.){ vec3 rf=reflect(rd,normalize(n+.05*(vec3(rnd(),rnd(),rnd())-.5))); float F=.035+.965*pow(1.-max(0.,dot(n,-rd)),5.); if(!march(s,rf,20.,q)) col+=F*min(env(rf),vec3(3.))*.8; else col+=F*.1; }
  o=vec4(col,1.); }`;
const SHOW = `#version 300 es
precision highp float; uniform sampler2D A; uniform vec2 res; out vec4 o;
float h(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
void main(){ vec4 a=texelFetch(A,ivec2(gl_FragCoord.xy),0); vec3 c=a.rgb/a.a*.56; c=c*(2.51*c+.03)/(c*(2.43*c+.59)+.14)*.0+ (1.-exp(-c*1.55))*1.12; vec2 u=gl_FragCoord.xy/res-.5; c*=1.-.28*dot(u,u); c=pow(clamp(c,0.,1.),vec3(1./2.2)); c+=(h(gl_FragCoord.xy)-.5)*.012; o=vec4(c,1.); }`;

export async function draw(W, N) {
  for (const [n, f] of [["Shrikhand", "shrikhand/gujarati.woff2"], ["Rozha One", "rozha-one/devanagari-0d4fc06e.woff2"], ["Rozha One", "rozha-one/latin-9f9c9b9c.woff2"]]) {
    const r = f.includes("latin") ? "U+0000-00FF" : f.includes("guj") ? "U+0A80-0AFF,U+200C-200D" : "U+0900-097F,U+200C-200D";
    document.fonts.add(await new FontFace(n, `url(/fonts/${f})`, { unicodeRange: r }).load());
  }
  return trace(W, N, FS, SHOW, [[SW, SH, letterField()], [TW, TH, twineField()]]);
}

/** Path-traces a fragment shader N times per pixel in strips and returns the tone-mapped picture as a data URL. */
export function trace(W, N, fs, show, fields = []) {
  const H = W * 2, c = document.createElement("canvas"); c.width = W; c.height = H;
  const gl = c.getContext("webgl2", { preserveDrawingBuffer: true }); gl.getExtension("EXT_color_buffer_float"); gl.getExtension("OES_texture_float_linear"); gl.getExtension("EXT_float_blend");
  const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(x)); return x; };
  const prog = (f) => { const p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, "#version 300 es\nvoid main(){ vec2 p=vec2(gl_VertexID&1,gl_VertexID>>1)*4.-1.; gl_Position=vec4(p,0,1); }")); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, f)); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(p)); return p; };
  const tex = (u, w, h, d, int, f) => { const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + u); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, int, w, h, 0, gl.RGBA, gl.FLOAT, d); for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, f); for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE); return t; };
  fields.forEach(([w, h, d], i) => tex(i, w, h, d, gl.RGBA32F, gl.LINEAR));
  const acc = tex(2, W, H, null, gl.RGBA32F, gl.NEAREST), fb = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, acc, 0);
  const P = prog(fs), S = prog(show), U = (p, n) => gl.getUniformLocation(p, n), t0 = performance.now();
  gl.useProgram(P); gl.uniform1i(U(P, "L"), 0); gl.uniform1i(U(P, "T"), 1); gl.uniform2f(U(P, "res"), W, H); gl.uniform2f(U(P, "org"), 0, 0);
  gl.viewport(0, 0, W, H); gl.enable(gl.SCISSOR_TEST); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, null);
  const B = 120, one = new Float32Array(4);
  for (let i = 0; i < N; i++) { gl.uniform1f(U(P, "fr"), i); for (let y = 0; y < H; y += B) { gl.scissor(0, y, W, B); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.readPixels(0, y, 1, 1, gl.RGBA, gl.FLOAT, one); } }
  gl.disable(gl.BLEND); gl.disable(gl.SCISSOR_TEST); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.bindTexture(gl.TEXTURE_2D, acc);
  gl.useProgram(S); gl.uniform1i(U(S, "A"), 2); gl.uniform2f(U(S, "res"), W, H); gl.drawArrays(gl.TRIANGLES, 0, 3);
  console.log("drawn in", Math.round((performance.now() - t0) / 1000), "s");
  return c.toDataURL("image/png");
}
