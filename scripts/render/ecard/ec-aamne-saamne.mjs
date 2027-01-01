// Draws the scene of the eCard "Aamne Saamne": two lengths of silk come in from facing edges and meet in one ring.
//   node scripts/render/ecard/ec-aamne-saamne.mjs [out.webp] [width = 1080] [oversampling = 2]
// Real 3D geometry in WebGL2: pleated cloth meshes, a shadow map, and a diamond traced through its own facets.
// Units: cqw, x right, y down, z towards the viewer; the card is 100 x 200.
import { writeFileSync } from "node:fs";
import { chromium } from "playwright-core";

const out = process.argv[2] ?? "public/templates/ecard/ec-aamne-saamne/scene.webp", W = +(process.argv[3] ?? 1080), SS = +(process.argv[4] ?? 2);

function draw({ W, SS }) {
  const C = document.createElement("canvas"); C.width = W * SS; C.height = W * 2 * SS;
  const gl = C.getContext("webgl2", { antialias: true, preserveDrawingBuffer: true });
  gl.getExtension("EXT_color_buffer_float");
  const { sin, cos, exp, sqrt, PI, max, min, pow, abs, hypot } = Math;
  const sub = (a, b) => a.map((v, i) => v - b[i]), nrm = (a) => { const l = hypot(...a) || 1; return a.map((v) => v / l); };
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const O = [50, 79.5, 13.5];                            // centre of the ring
  const bez = (P, t) => { const u = 1 - t, b = [u * u * u, 3 * u * u * t, 3 * u * t * t, t * t * t]; return [0, 1].map((k) => b.reduce((s, w, i) => s + w * P[i][k], 0)); };

  const Td = nrm([.93, -.37, 0]);
  // --- cloth: pleats run along the length, pulled together where the cloth enters the ring ------------------------
  const NU = 640, NV = 620, WB = 9.3;
  const cloth = (P, seed, wide) => {
    let L = 0; const N = 400, line = []; for (let i = 0; i <= N; i++) { const p = bez(P, i / N); if (i) L += hypot(p[0] - line[i - 1][0], p[1] - line[i - 1][1]); line.push([...p, L]); }
    let k = 0; const at = (s) => { while (k < N - 1 && line[k + 1][2] < s) k++; const a = line[k], b = line[k + 1], t = (s - a[2]) / (b[2] - a[2] || 1); return { p: [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], d: nrm([b[0] - a[0], b[1] - a[1], 0]) }; };
    const pos = new Float32Array((NU + 1) * (NV + 1) * 3), nor = new Float32Array(pos.length), uv = new Float32Array((NU + 1) * (NV + 1) * 3);
    for (let i = 0; i <= NU; i++) {
      const d = L * pow(i / NU, 1.25), { p, d: t } = at(d), n = [-t[1], t[0]], pinch = exp(-d / 13), far = 1 - exp(-d / 24);
      const w = WB + (wide - WB) * pow(1 - exp(-d / 30), 1.15), zc = (O[2] - 2.5) * exp(-pow(d / 24, 1.35)) + 1.2;
      for (let j = 0; j <= NV; j++) {
        const v = j / NV * 2 - 1, vv = v + .075 * sin(3.1 * v + seed) + .03 * sin(7.3 * v + seed * 2.1 + d * .018);
        const f1 = PI * 7.2 * vv + seed * 1.7 + .5 * sin(d * .035 + v * 2.2 + seed), f2 = PI * 15.5 * vv + seed * 3.3 + .7 * sin(d * .05 - v * 3 + seed * 2), f3 = PI * 3.1 * v + seed + d * .03;
        const a1 = (1.25 + 2.1 * far * exp(-d / 95)) * (.75 + .35 * sin(v * 4.1 + seed * 5 + d * .02)), a2 = .62 * exp(-d / 34) + .16;
        const edge = 1 - pow(abs(v), 14);
        // trochoid pleats lean over each other: sideways shift follows the height
        const x = w * v * (1 - .1 * pinch * v * v) + (a1 * .95 * cos(f1) + a2 * .8 * cos(f2)) * edge;
        let z = zc + sqrt(max(0, 1 - v * v * .96)) * (7.6 * pinch + .6) + a1 * (sin(f1) + .25 * sin(2 * f1 + 1)) * (.9 + .1 * edge) + a2 * sin(f2) + .9 * far * sin(f3) + .16 * sin(d * .9 + v * 9 + 3 * sin(v * 5 + seed)) * exp(-pow((d - 16) / 13, 2)) + .28 * far * sin(d * .32 + 2.4 * sin(v * 6.5 + seed * 3) + v * 4) * (.5 + .5 * sin(v * 2.7 + d * .06));
        z = z < .8 ? .25 + .55 * exp((z - .8) / .9) : z;      // lies on the table
        const k = -(z - O[2]) * .86 * exp(-d / 9), o = (i * (NV + 1) + j) * 3; pos[o] = p[0] + n[0] * x + Td[0] * k; pos[o + 1] = p[1] + n[1] * x + Td[1] * k; pos[o + 2] = z;
        uv[o] = d; uv[o + 1] = v; uv[o + 2] = .5 + .5 * sin(f1) * .75 + .25 * sin(f2) * exp(-d / 34);
      }
    }
    const g = (i, j) => { const o = (max(0, min(NU, i)) * (NV + 1) + max(0, min(NV, j))) * 3; return [pos[o], pos[o + 1], pos[o + 2]]; };
    for (let i = 0; i <= NU; i++) for (let j = 0; j <= NV; j++) { let m = nrm(cross(sub(g(i + 1, j), g(i - 1, j)), sub(g(i, j + 1), g(i, j - 1)))); nor.set(m, (i * (NV + 1) + j) * 3); }
    return { pos, nor, uv, idx: gridIdx(NU, NV) };
  };
  const gridIdx = (a, b) => { const I = new Uint32Array(a * b * 6); let n = 0; for (let i = 0; i < a; i++) for (let j = 0; j < b; j++) { const q = i * (b + 1) + j, r = q + b + 1; I[n++] = q; I[n++] = r; I[n++] = q + 1; I[n++] = q + 1; I[n++] = r; I[n++] = r + 1; } return I; };

  // --- ring: a band that stands in the cloth, turned a little to the viewer ----------------------------------------
  const ax = nrm([Td[0] * .84, Td[1] * .84, .55]), up = nrm(cross(ax, [0, 0, 1]).map((v) => v)), e1 = up[1] > 0 ? up.map((v) => -v) : up, e2 = nrm(cross(ax, e1)), R0 = 13.4;
  const at3 = (r, th, h) => O.map((o, i) => o + (e1[i] * cos(th) + e2[i] * sin(th)) * r + ax[i] * h);
  const ring = (() => { const A = 720, B = 96, pos = new Float32Array((A + 1) * (B + 1) * 3), nor = new Float32Array(pos.length), uv = new Float32Array(pos.length);
    const prof = (b) => { const t = b / B * 2 * PI, c = cos(t), s = sin(t), e = .42; return [(s > 0 ? .62 : .5) * Math.sign(s) * pow(abs(s), e * 1.5), 2.05 * Math.sign(c) * pow(abs(c), e), s]; };
    for (let i = 0; i <= A; i++) for (let j = 0; j <= B; j++) { const th = i / A * 2 * PI, [r, h, s] = prof(j), o = (i * (B + 1) + j) * 3, p0 = prof((j + B - 1) % B), p1 = prof((j + 1) % B), nr = (p1[1] - p0[1]), nh = -(p1[0] - p0[0]), l = -(hypot(nr, nh) || 1);
      pos.set(at3(R0 + r, th, h), o); const q = at3(nr / l, th, nh / l); nor.set(nrm(sub(q, O)), o); uv.set([th, h, s > 0 ? 1 : 0], o); }
    return { pos, nor, uv, idx: gridIdx(A, B) }; })();
  // four claws and a small collar under the stone
  const GR = 5.3, TL = .62 * (e2[2] > 0 ? 1 : -1), g1 = e1.map((v, i) => v * cos(TL) + e2[i] * sin(TL)), g2 = e1.map((v, i) => -v * sin(TL) + e2[i] * cos(TL)), GC = at3(R0 + 4.9, TL, 0);
  const claws = (() => { const pos = [], nor = [], uv = [], idx = []; const tube = (f, rad, n = 26, m = 18) => { const b0 = pos.length / 3; for (let i = 0; i <= n; i++) { const t = i / n, p = f(t), d = nrm(sub(f(min(1, t + .01)), f(max(0, t - .01)))), s = nrm(cross(d, [.3, .2, .9])), q = cross(d, s); for (let j = 0; j <= m; j++) { const a = j / m * 2 * PI, N = [0, 1, 2].map((k) => s[k] * cos(a) + q[k] * sin(a)); pos.push(...p.map((v, k) => v + N[k] * rad(t))); nor.push(...N); uv.push(99, 0, 1); } } for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const q = b0 + i * (m + 1) + j, r = q + m + 1; idx.push(q, r, q + 1, q + 1, r, r + 1); } };
    const g = (a, r, h) => GC.map((c, i) => c + (ax[i] * cos(a) + g2[i] * sin(a)) * r + g1[i] * h);
    for (let k = 0; k < 6; k++) { const a = k * PI / 3 + .28; tube((t) => g(a, 1.1 + (GR * 1.02 - 1.1) * pow(min(1, t * 1.12), .8) - max(0, t - .9) * 9, -4.7 + 5.9 * t), (t) => .36 - .08 * t + (t > .93 ? .07 : 0)); }
    tube((t) => g(t * 2 * PI, 3.1, -2.6), () => .27, 60, 12);
    return { pos: new Float32Array(pos), nor: new Float32Array(nor), uv: new Float32Array(uv), idx: new Uint32Array(idx) }; })();
  // brilliant cut as planes (normal, distance) in the stone's own axes (x, z in the girdle plane, y up)
  const planes = []; const pl = (az, el, d) => planes.push([cos(el) * cos(az), sin(el), cos(el) * sin(az), d]);
  const cr = 34.5 * PI / 180, pv = 40.9 * PI / 180, T = PI / 8;
  planes.push([0, 1, 0, .325]);
  for (let i = 0; i < 8; i++) { const a = i * PI / 4; pl(a, PI / 2 - cr, .99 * sin(cr) + .0); pl(a + T, PI / 2 - .37, .535); pl(a, -(PI / 2 - pv), .985 * sin(pv)); }
  for (let i = 0; i < 16; i++) { const a = (i + .5) * T; pl(a, PI / 2 - .735, .675); pl(a, -(PI / 2 - .745), .68); }
  for (let i = 0; i < 32; i++) pl((i + .5) * PI / 16, 0, .992);

  // --- shaders ------------------------------------------------------------------------------------------------------
  const l = nrm([-.56, -.6, .72]), lx = nrm(cross([0, 1, 0], l)), ly = cross(l, lx);
  const LIGHT = `const vec3 L=vec3(${l}),LX=vec3(${lx}),LY=vec3(${ly});
  vec3 ls(vec3 p){p-=vec3(50.,90.,0.);return vec3(dot(p,LX)/120.,dot(p,LY)/120.,-dot(p,L)/160.);}`;
  const NOISE = `float h1(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
  float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
  float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*vn(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return s;}`;
  const VS = `#version 300 es
  layout(location=0)in vec3 P;layout(location=1)in vec3 N;layout(location=2)in vec3 U;out vec3 p,n,u;uniform bool sh;${LIGHT}
  void main(){p=P;n=N;u=U;if(sh){gl_Position=vec4(ls(P),1);}else gl_Position=vec4(P.x/50.-1.,1.-P.y/100.,-P.z/60.,1);}`;
  const FS = `#version 300 es
  precision highp float;precision highp int;in vec3 p,n,u;out vec4 o;uniform int M;uniform sampler2D S;uniform vec3 O,Td,Ax,E1,E2,GC;uniform float GR,PX;uniform vec4 pl[${planes.length}];
  ${LIGHT}${NOISE}
  float shadow(vec3 q,float r,float bias){vec3 c=ls(q)*.5+.5;float s=0.,a=h1(gl_FragCoord.xy)*6.28;for(int i=0;i<40;i++){float k=sqrt((float(i)+.5)/40.)*r/240.;a+=2.39996;s+=step(c.z-bias,texture(S,c.xy+vec2(cos(a),sin(a))*k).r);}return s/40.;}
  float box(vec3 d,vec3 c,vec2 s,float e){c=normalize(c);vec3 x=normalize(cross(c,vec3(0,1,.01))),y=cross(c,x);float t=dot(d,c);if(t<=0.)return 0.;vec2 q=abs(vec2(dot(d,x),dot(d,y))/t)-s;return smoothstep(e,-e,max(q.x,q.y));}
  // photo studio: big window upper left, strip on the right, warm table below, dark room
  vec3 env(vec3 d){float t=dot(d,Td);vec3 c=mix(vec3(.035,.028,.022),vec3(.62,.58,.52),smoothstep(-.1,1.,-d.y+d.z*.2));
    c+=vec3(4.2,4.1,3.9)*box(d,vec3(-.75,-.75,.55),vec2(.55,.42),.08)+vec3(3.0,2.9,2.8)*box(d,vec3(.9,-.25,.45),vec2(.16,.8),.05)+vec3(.9)*box(d,vec3(-.1,.5,.9),vec2(.7,.12),.1);
    c=mix(c,vec3(.10,.16,.15),.5*smoothstep(.45,.9,-t));c=mix(c,vec3(.62,.16,.07),.6*smoothstep(.45,.9,t));return c;}
  vec3 tone(vec3 c){c=max(c,0.);return pow(c,vec3(1./2.2));}
  float band(float x,float a,float b,float e){return smoothstep(a-e,a+e,x)*(1.-smoothstep(b-e,b+e,x));}
  // a small woven flower: eight petals round a dot
  float buta(vec2 q){float r=length(q),a=atan(q.y,q.x);return max(smoothstep(.06,-.02,r-.13),smoothstep(.08,-.04,abs(r-.52)-.30*pow(abs(cos(a*3.)),.7))*step(.2,r));}
  vec3 silk(bool left){
    vec3 N=normalize(n);if(N.z<0.)N=-N;vec3 V=vec3(0,0,1);float v=u.y,d=u.x,e=.035;
    float w=9.3+15.*(1.-exp(-d/30.)),y=v*w;
    // woven gold: wide border, fine lines, scattered flowers
    float av=abs(v),z=0.;float bw=.13;float x=(1.-av)/bw;
    z=max(band(x,.06,.16,.02),band(x,.92,1.0,.02));z=max(z,band(x,1.18,1.24,.018));
    vec2 q=vec2(fract(d/3.3)-.5,(x-.54)/.62);float leaf=abs(q.x*2.)+abs(q.y*2.)*.95;z=max(z,smoothstep(.05,-.05,abs(leaf-.78)-.10));z=max(z,smoothstep(.06,-.06,leaf-.36));
    vec2 q2=vec2(fract(d/3.3+.5)-.5,(x-.54)/.62);z=max(z,smoothstep(.05,-.05,length(vec2(q2.x*1.5,abs(q2.y)-.36))-.13));
    vec2 gv=vec2(dFdx(v),-dFdy(v))*PX;gv=vec2(gv.x,gv.y);float gs=sqrt(max(dot(gv,gv)-pow(dot(gv,N.xy),2.),1e-5));
    vec2 cell=vec2(d/4.6,v*9.);cell.x+=.5*mod(floor(cell.y),2.);vec2 c=fract(cell)-.5;c*=vec2(4.6,min(1./gs,60.)/9.);if(av<.80)z=max(z,buta(c*1.12)*.95);
    float thr=vn(vec2(d*1.3,v*420.))*.6+vn(vec2(d*9.,v*150.))*.4,wv=sin(d*55.)*.5+.5;
    vec3 T=normalize(vec3(Td.xy,0.)-N*dot(vec3(Td.xy,0.),N));
    N=normalize(N+cross(N,T)*(thr-.5)*.16);
    float dif=max(dot(N,L),0.),wrap=max((dot(N,L)+.35)/1.35,0.);vec3 H=normalize(L+V);float nh=max(dot(N,H),0.),fr=pow(1.-max(N.z,0.),2.);
    float s=shadow(p+N*.35,.9,.0022)*.75+.25*shadow(p+N*.4,2.6,.003),ao=mix(.30,1.,smoothstep(.0,.85,u.z))*mix(.55,1.,smoothstep(0.,7.,d));
    vec3 deep=left?vec3(.004,.075,.088):vec3(.42,.040,.018),lit=left?vec3(.016,.235,.25):vec3(.84,.155,.060),shot=left?vec3(.03,.30,.20):vec3(.95,.36,.10);
    vec3 alb=mix(deep,lit,smoothstep(.1,.9,wrap));alb=mix(alb,shot,fr*.55);alb*=.90+.2*thr;
    vec3 col=alb*(wrap*wrap*s*1.95+ao*.34*vec3(.95,1.,1.08));
    col+=(left?vec3(.30,.62,.62):vec3(1.,.55,.34))*(pow(nh,12.)*.40+pow(nh,55.)*.62)*s*(.65+.7*thr);
    vec3 R=reflect(-V,N);vec3 gold=vec3(1.0,.68,.25)*(.28*ao+1.5*dif*s+.35*env(R)*ao)+vec3(1.,.86,.55)*pow(nh,26.)*1.0*s;gold*=.72+.5*thr;gold*=.84+.16*wv;
    col=mix(col,gold,z*.93);
    return col*1.0;}
  vec3 goldRing(){vec3 N=normalize(n),V=vec3(0,0,1);float th=u.x,h=u.y;float carved=0.;
    if(th<90.&&u.z>.5){ // engraved leaf scroll between two rows of beads
      float cell=th*R0_/1.02;vec2 b=vec2(fract(cell)-.5,(abs(h)-1.52)*1.02/.62);float r=length(b);
      vec3 tang=normalize(cross(Ax,N));float in1=step(abs(abs(h)-1.52),.31);
      if(in1>.5){vec2 g=b*smoothstep(.5,.15,abs(r-.25)+.1)*1.9;N=normalize(N+tang*g.x+Ax*sign(h)*g.y);carved=smoothstep(.40,.54,r)*.8;}
      else if(abs(h)<1.1){float P=13.4*6.2832/24.,s=th*13.4/P;vec2 q=vec2(fract(s)-.5,h/1.05);float sg=mod(floor(s),2.)<1.?1.:-1.;float stem=q.y-sg*.42*cos(q.x*3.14159)*1.;
        float e=.02;
        #define HT(Q) (smoothstep(.16,.03,abs((Q).y-sg*.5*cos((Q).x*3.14159)))+smoothstep(.34,.1,length(((Q)-vec2(0.,-sg*.25))*vec2(2.6,1.)))+smoothstep(.2,.04,length(((Q)-vec2(.34,sg*.42))*vec2(2.4,1.2)))+smoothstep(.2,.04,length(((Q)+vec2(.34,-sg*.42))*vec2(2.4,1.2))))
        float a0=HT(q),gx=HT(q+vec2(e,0.))-a0,gy=HT(q+vec2(0.,e))-a0;N=normalize(N-(tang*gx/P*2.+Ax*gy/1.05)*.30/e*.35);carved=.45*(1.-smoothstep(0.,.7,a0));}
    }
    vec3 R=reflect(-V,N);float fr=pow(1.-max(dot(N,V),0.),5.);vec3 F=mix(vec3(1.,.70,.34),vec3(1.,.93,.8),fr);
    float s=shadow(p+N*.3,.7,.003);vec3 col=(env(R)*1.25+vec3(.16,.13,.10))*F*(.6+.4*s);col+=F*pow(max(dot(N,normalize(L+V)),0.),60.)*1.6*s+F*.34*max(dot(N,L),0.)*s;
    col*=1.-.7*carved;if(u.z<.5)col*=.62;return pow(col,vec3(1.22,1.26,1.34))*vec3(1.62,1.56,1.5);}
  // diamond: refract in, bounce inside the facets, leave
  bool hull(vec3 ro,vec3 rd,bool inside,out float t,out vec3 nn){float a=-1e9,b=1e9;vec3 na=vec3(0),nb=vec3(0);for(int i=0;i<${planes.length};i++){float dn=dot(rd,pl[i].xyz),ds=pl[i].w-dot(ro,pl[i].xyz);if(abs(dn)<1e-6){if(ds<0.)return false;continue;}float k=ds/dn;if(dn<0.){if(k>a){a=k;na=pl[i].xyz;}}else if(k<b){b=k;nb=pl[i].xyz;}}if(a>b)return false;t=inside?b:a;nn=inside?nb:na;return true;}
  vec4 stone(){vec3 ex=Ax,ey=E1,ez=E2;float cq=cos(.2),sq=sin(.2);ex=normalize(Ax*cq+E2*sq);ez=normalize(-Ax*sq+E2*cq);mat3 W2S=transpose(mat3(ex,ey,ez));vec3 ro=W2S*((vec3(p.xy,40.)-GC)/GR),rd=W2S*vec3(0,0,-1);float t;vec3 nn;if(!hull(ro,rd,false,t,nn)||t<-1e8)discard;
    vec3 q=ro+rd*t;gl_FragDepth=.5+.5*(-(40.-t*GR)/60.);mat3 S2W=mat3(ex,ey,ez);float c0=max(dot(-rd,nn),0.),F=.17+.83*pow(1.-c0,5.);
    vec3 col=env(S2W*reflect(rd,nn))*F*1.1;
    for(int k=0;k<3;k++){float ior=2.40+.022*float(k);vec3 d=refract(rd,nn,1./ior),x=q;float w=1.-F,acc=0.;for(int i=0;i<8;i++){float tt;vec3 m;if(!hull(x-d*1e-4,d,true,tt,m))break;x+=d*(tt-1e-4);vec3 o2=refract(d,-m,ior);if(dot(o2,o2)>.01){float c=max(dot(d,m),0.),f=.17+.83*pow(1.-max(dot(o2,m),0.),5.);acc+=w*(1.-f)*env(S2W*o2)[k]*1.25;w*=f;}d=reflect(d,m);if(w<.02)break;}col[k]+=acc+w*.25;}
    return vec4(pow(col,vec3(1.3))*1.5+.03,1);}
  // lime-plaster ground
  vec3 wall(){vec2 q=p.xy;float e=.12;
    #define HW(Q) (fbm((Q)*.16+3.)*.8+fbm((Q)*vec2(.5,.9)+9.)*.42+fbm((Q)*3.1)*.11)
    float a=HW(q),gx=HW(q+vec2(e,0))-a,gy=HW(q+vec2(0,e))-a;vec3 N=normalize(vec3(-gx,-gy,e*5.5));
    float s=.55*shadow(vec3(q,.05),3.2,.0016)+.25*shadow(vec3(q,.05),8.,.002)+.2*shadow(vec3(q,.05),1.2,.0014);
    vec3 alb=mix(vec3(.875,.80,.69),vec3(.95,.89,.79),smoothstep(.35,1.0,a));
    float fall=1.06-.16*smoothstep(0.,150.,length(q-vec2(20.,30.)));
    return alb*(.40*mix(.72,1.,s)*vec3(.95,1.,1.06)+.80*max(dot(N,L),0.)*s*vec3(1.04,1.,.94)*fall);}
  void main(){gl_FragDepth=gl_FragCoord.z;if(M==9){o=vec4(1);return;}vec3 c=M==0?wall():M==1?silk(true):M==2?silk(false):M==3?goldRing():vec3(0);if(M==4){vec4 s=stone();c=s.rgb;}o=vec4(tone(c),1);}`.replace(/R0_/g, "13.4");
  const prog = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]]) { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(h)); gl.attachShader(prog, h); }
  gl.linkProgram(prog); if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog)); gl.useProgram(prog);
  const U = (n) => gl.getUniformLocation(prog, n); gl.uniform3fv(U("O"), O); gl.uniform3fv(U("Td"), Td); gl.uniform3fv(U("Ax"), ax); gl.uniform3fv(U("E1"), g1); gl.uniform3fv(U("E2"), g2); gl.uniform3fv(U("GC"), GC); gl.uniform1f(U("GR"), GR); gl.uniform1f(U("PX"), W * SS / 100); gl.uniform4fv(U("pl"), planes.flat());
  const mesh = (m) => { const a = gl.createVertexArray(); gl.bindVertexArray(a); [m.pos, m.nor, m.uv].forEach((d, i) => { gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, d, gl.STATIC_DRAW); gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 3, gl.FLOAT, false, 0, 0); }); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, m.idx, gl.STATIC_DRAW); return { a, n: m.idx.length }; };
  const quad = (x0, y0, x1, y1, z) => ({ pos: new Float32Array([x0, y0, z, x1, y0, z, x0, y1, z, x1, y1, z]), nor: new Float32Array(12), uv: new Float32Array(12), idx: new Uint32Array([0, 1, 2, 2, 1, 3]) });
  const back = O.map((v, i) => v + Td[i] * 1.4), front = O.map((v, i) => v - Td[i] * .6);
  const items = [
    [1, mesh(cloth([back, [back[0] - 21, back[1] + 8.4], [22, 97], [-14, 92]], 1.3, 24))],
    [2, mesh(cloth([front, [front[0] + 21, front[1] - 8.4], [77, 69], [114, 77]], 4.1, 24))],
    [3, mesh(ring)], [3, mesh(claws)], [4, mesh(quad(GC[0] - 8, GC[1] - 8, GC[0] + 8, GC[1] + 8, 20))]];
  const wall = mesh(quad(0, 0, 100, 200, 0));
  const SZ = 4096, tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.DEPTH_COMPONENT32F, SZ, SZ, 0, gl.DEPTH_COMPONENT, gl.FLOAT, null); for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.NEAREST);
  const ball = (() => { const pos = []; for (let i = 0; i <= 20; i++) for (let j = 0; j <= 30; j++) { const a = i / 20 * PI, b = j / 30 * 2 * PI; pos.push(GC[0] + GR * .9 * sin(a) * cos(b), GC[1] + GR * .8 * cos(a), GC[2] + GR * .9 * sin(a) * sin(b)); } return mesh({ pos: new Float32Array(pos), nor: new Float32Array(pos.length), uv: new Float32Array(pos.length), idx: gridIdx(20, 30) }); })();
  const dr = (m) => { gl.bindVertexArray(m.a); gl.drawElements(gl.TRIANGLES, m.n, gl.UNSIGNED_INT, 0); };
  const fb = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, tex, 0); gl.enable(gl.DEPTH_TEST);
  gl.bindTexture(gl.TEXTURE_2D, null); gl.viewport(0, 0, SZ, SZ); gl.clear(gl.DEPTH_BUFFER_BIT); gl.uniform1i(U("sh"), 1); gl.uniform1i(U("M"), 9); for (const [k, m] of items) if (k < 4) dr(m); dr(ball);
  gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.bindTexture(gl.TEXTURE_2D, tex); gl.viewport(0, 0, C.width, C.height); gl.clearColor(1, 1, 1, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.uniform1i(U("sh"), 0);
  gl.enable(gl.SCISSOR_TEST);
  for (let y = 0; y < 20; y++) { gl.scissor(0, Math.round(C.height * y / 20), C.width, Math.ceil(C.height / 20) + 1); gl.uniform1i(U("M"), 0); dr(wall); for (const [k, m] of items) { gl.uniform1i(U("M"), k); dr(m); } gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4)); } // strips, so a busy GPU is never blocked for long
  if (gl.isContextLost()) throw new Error("GPU context lost: run again");
  const E = gl.getError(); const c2 = document.createElement("canvas"); c2.width = W; c2.height = W * 2; const x = c2.getContext("2d"); x.imageSmoothingQuality = "high"; x.drawImage(C, 0, 0, W, W * 2);
  return { E, url: c2.toDataURL("image/webp", .84) };
}

const browser = await chromium.launch({ channel: "chrome", args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist"] });
try { const page = await browser.newPage(); const r = await page.evaluate(draw, { W, SS }); const b = Buffer.from(r.url.split(",")[1], "base64"); writeFileSync(out, b); console.log(out, Math.round(b.length / 1024) + " KB", "gl error", r.E); } finally { await browser.close(); }
