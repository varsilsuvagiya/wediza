// Draws the art of the baby card "Antariksh": a capsule over a cratered moon, star figures of a rattle, a bottle and booties.
//   node scripts/render/babycard/bs-antariksh.mjs [width=1080] [aa=2] [out=public/templates/babycard/bs-antariksh/space.webp]
// Units: 1 = 1% of the card width; the card is 100 x 200. Moon, capsule and sky: WebGL. Star figures: SVG on top.
import { mkdirSync } from "node:fs";
import { dirname } from "node:path";
import sharp from "sharp";
import { render } from "./bs-chhatri.mjs";

const W = Number(process.argv[2] ?? 1080), AA = Number(process.argv[3] ?? 2);
const OUT = process.argv[4] ?? "public/templates/babycard/bs-antariksh/space.webp";
const frag = `#version 300 es
precision highp float; precision highp int; uniform vec2 off; uniform float W; uniform int AA; out vec4 o;
const vec2 MC=vec2(62.,245.); const float MR=84.; const vec2 CC=vec2(25.,154.);
float h2(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
vec3 h3(vec3 p){ p=fract(p*vec3(.1031,.1030,.0973)); p+=dot(p,p.yxz+33.33); return fract((p.xxy+p.yxx)*p.zyx); }
float vn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y); }
float fbm(vec2 p){ float s=0.,a=.5; for(int i=0;i<5;i++){ s+=a*vn(p); p=mat2(1.6,1.2,-1.2,1.6)*p+7.1; a*=.5; } return s; }
float smin(float a,float b,float k){ float h=max(k-abs(a-b),0.)/k; return min(a,b)-h*h*k*.25; }
mat2 rot(float a){ float c=cos(a),s=sin(a); return mat2(c,-s,s,c); }
float craters(vec3 p,float keep){ vec3 i=floor(p); float h=0.; for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++)for(int z=-1;z<=1;z++){ vec3 c=i+vec3(x,y,z),r=h3(c); if(r.x>keep) continue; vec3 q=c+.5+(h3(c+17.)-.5)*.8; float R=.16+.34*r.y*r.y,d=length(p-q)/R; if(d>2.) continue;
  float bowl=min(d*d*1.1-1.,0.)*.95, rim=.34*exp(-pow((d-1.)/.17,2.)), ej=.12*exp(-(d-1.)*3.)*step(1.,d); h+=(bowl+rim+ej)*R*(.55+.45*r.z); } return h; }
float moonH(vec3 n){ float h=craters(n*3.3+1.3,.5)*.30+craters(n*7.+5.,.5)*.14+craters(n*15.+9.,.55)*.066+craters(n*32.,.6)*.030; h+=.016*fbm(n.xy*26.)+.007*fbm(n.xy*80.); return h; }

// capsule, local units: nose +y, window +z
float cmat;
float cyl(vec3 p,float r,float h){ vec2 d=vec2(length(p.xz)-r,abs(p.y)-h); return min(max(d.x,d.y),0.)+length(max(d,0.)); }
float caps(vec3 p){
  float r=length(p.xz); float t=clamp((p.y+.75)/1.75,0.,1.); float prof=mix(1.06,.40,pow(t,1.35)); 
  float a=max((r-prof)*.9,max(p.y-.95,-.75-p.y)); float b=length(p-vec3(0,3.,0))-3.92; float body=-smin(-a,-b,.14); body-=.03; cmat=1.;
  float seam=min(abs(p.y-.52),abs(p.y+.38)); body+=.022*smoothstep(.03,.0,seam);
  float d=body; float ring=length(vec2(r-1.06,p.y+.78))-.12; if(ring<d){d=ring;cmat=2.;}
  float nose=cyl(p-vec3(0,1.1,0),.30,.09)-.05; if(nose<d){d=nose;cmat=2.;} float kn=length(p-vec3(0,1.33,0))-.15; if(kn<d){d=kn;cmat=4.;}
  vec3 w=p-vec3(0.,-.0,.93); w.yz=rot(-.40)*w.yz; float wr=length(w.xy); float fr=length(vec2(wr-.50,w.z))-.10; if(fr<d){d=fr;cmat=2.;} float gl=max(wr-.5,abs(w.z+.02)-.03); if(gl<d){d=gl;cmat=3.;}
  float bell=max(abs(r-(.34+.25*(-.95-p.y)))-.04,max(p.y+.85,-1.28-p.y)); if(bell<d){d=bell;cmat=2.;}
  vec3 k=p; k.xz=rot(.95)*k.xz; k.x=abs(k.x); vec3 f=k-vec3(1.02,-.66,0.); float fin=length(vec3(f.x*.8,max(abs(f.y+.1)-.28,0.),f.z))-.17; fin=smin(fin,1e3,.01); if(fin<d){d=smin(d,fin,.04);cmat=4.;}
  return d; }
mat3 CM(){ mat3 m=mat3(1.); float a=.92,c=cos(a),s=sin(a); mat3 z=mat3(c,-s,0., s,c,0., 0.,0.,1.); float b=-.32; mat3 y=mat3(cos(b),0.,sin(b),0.,1.,0.,-sin(b),0.,cos(b)); return y*transpose(z); }
vec3 cn(vec3 p){ vec2 e=vec2(.004,-.004); return normalize(e.xyy*caps(p+e.xyy)+e.yyx*caps(p+e.yyx)+e.yxy*caps(p+e.yxy)+e.xxx*caps(p+e.xxx)); }

vec3 sky(vec2 s){ float n=fbm(s*.022+vec2(3.,1.)),m=fbm(s*.04+vec2(n*2.,8.)); vec3 c=mix(vec3(.0028,.0058,.027),vec3(.012,.022,.085),smoothstep(.25,.75,n)); float band=exp(-pow((s.y-26.+.34*(s.x-50.)-14.*(m-.5))/22.,2.));
  c+=band*m*m*vec3(.045,.050,.15)+band*pow(m,4.)*vec3(.16,.07,.12);
  for(float k=0.;k<3.;k++){ float g=k==0.?1.5:k==1.?3.6:8.; vec2 q=s/g,i=floor(q); vec2 r=vec2(h2(i+k*9.),h2(i+31.+k)); float b=h2(i+77.); if(b<(k==2.?.72:.66)-band*.14) continue; float d=length(fract(q)-.2-.6*r)*g; float z=mix(.05,.16,k*.5)*(.6+b*.5); c+=mix(vec3(.65,.78,1.),vec3(1.,.86,.66),r.x)*exp(-d*d/(z*z))*(k==2.?1.5:.55)*b*mix(1.,.28,smoothstep(44.,50.,s.y)*smoothstep(146.,138.,s.y)); if(k==2.) c+=vec3(.25,.35,.7)*.05*exp(-d*1.6); }
  return c; }
vec3 shade(vec2 s){
  vec2 m=(s-MC)/MR; float r=length(m); vec3 L=normalize(vec3(-.72,-.52,.36)); vec3 c=sky(s);
  float rim=(r-1.)*MR; c+=vec3(.10,.16,.34)*exp(-max(rim,0.)*.16)*.35*smoothstep(.9,-.6,m.x); // moonlight in the dust
  float od=abs(length(s-MC)-101.5); float an=atan(s.y-MC.y,s.x-MC.x); float dash=smoothstep(.25,.32,abs(fract(an*58.)-.5)); // orbit
  float past=smoothstep(-1.87,-1.8,an); c+=vec3(.95,.72,.28)*smoothstep(.20,.06,od)*dash*.5*past;
  if(r<1.){ vec3 n=vec3(m,sqrt(1.-r*r)); vec3 u=normalize(cross(n,vec3(.1,.2,1.))),v=cross(n,u); float e=.0022,h=moonH(n); vec3 g=u*(moonH(normalize(n+u*e))-h)/e+v*(moonH(normalize(n+v*e))-h)/e; vec3 b=normalize(n-g*.95);
    float d=max(dot(b,L),0.)*smoothstep(-.12,.3,dot(n,L)); float mare=smoothstep(.42,.62,fbm(n.xy*3.1+4.)); vec3 al=mix(vec3(.60,.585,.56),vec3(.30,.31,.35),mare*.8)*(.8+.4*fbm(n.xy*40.)); al*=1.+h*3.;
    vec3 mo=al*(d*vec3(.80,.74,.65)+vec3(.016,.028,.072)+vec3(.02,.05,.09)*pow(1.-n.z,2.)); c=mix(c,mo,smoothstep(1.,1.-.10/MR*2.,r)); }
  // engine glow
  vec2 q=s-CC; vec2 dir=vec2(.795,-.606); float al=dot(q,-dir),ac=dot(q,vec2(dir.y,-dir.x)); float S=9.2; float f=al-S*1.22; if(f>-1.){ float w=.9+.10*f; float fl=exp(-ac*ac/(w*w*2.))*exp(-max(f,0.)*.16)*smoothstep(-1.,.6,f); c+=vec3(1.,.55,.18)*fl*1.1+vec3(1.,.92,.75)*exp(-ac*ac/.5)*exp(-max(f,0.)*.32)*smoothstep(-1.,.4,f)*1.3; c+=vec3(.35,.22,.16)*.22*exp(-ac*ac/(w*w*12.))*exp(-max(f,0.)*.045); }
  if(length(q)<S*1.75){ mat3 M=CM(); vec3 ro=M*vec3(q.x/S,-q.y/S,3.),rd=M*vec3(0,0,-1.); float t=0.; bool hit=false; vec3 p; for(int i=0;i<90;i++){ p=ro+rd*t; float d=caps(p); if(d<.002){hit=true;break;} t+=d*.75; if(t>6.) break; }
    if(hit){ caps(p); float mt=cmat; vec3 n=cn(p),l=M*normalize(vec3(-.62,.62,.55)),v=-rd,h=normalize(l+v),rf=reflect(rd,n); vec3 wr=transpose(M)*rf,wn=transpose(M)*n; float d=max(dot(n,l),0.); float bounce=max(-wn.y*.8+wn.x*.2,0.);
      float env=.25+.9*smoothstep(-.1,.8,wr.y-wr.x*.5)+.35*smoothstep(-.3,-.9,wr.y); vec3 al=vec3(.84,.82,.77); if(mt==1.){ float a=atan(p.x,p.z); al*=.93+.07*step(.5,fract(a*1.91)); if(p.y<-.38) al=mix(vec3(.10,.42,.47),al,0.); if(abs(p.y+.33)<.03) al=vec3(.9,.55,.12); al*=.9+.1*vn(p.xy*30.); }
      vec3 k=al*(d*1.05+vec3(.035,.05,.11)+bounce*vec3(.20,.19,.19))+.35*pow(max(dot(n,h),0.),50.)+vec3(.25,.4,.8)*.16*pow(1.-max(dot(n,v),0.),3.);
      if(mt==2.||mt==4.){ vec3 g=mt==2.?vec3(.98,.62,.20):vec3(.93,.34,.16); k=mt==2.?g*env*(.25+.75*d)+g*bounce*.2+vec3(1.,.9,.6)*pow(max(dot(n,h),0.),40.):g*(d*.9+.06+bounce*.25)+.3*pow(max(dot(n,h),0.),40.); }
      if(mt==3.){ vec3 w=p-vec3(0.,-.0,.93); w.yz=rot(-.40)*w.yz; vec2 b=rot(.92)*w.xy; b.y+=.16; float be=min(length(b/vec2(1.05,1.))-.235,min(length(vec2(abs(b.x)-.175,b.y-.19))-.095,length(b-vec2(0.,-.42))-.26)); k=mix(vec3(1.3,.70,.22),vec3(.9,.36,.08),length(w.xy)*2.); 
        float in2=min(length(b-vec2(0,-.07))-.095,length(vec2(abs(b.x)-.175,b.y-.19))-.045); vec3 fur=vec3(.24,.10,.035)*(1.1+.9*smoothstep(-.2,.25,b.y-b.x)); fur=mix(fur,vec3(.62,.36,.17),smoothstep(.015,-.015,in2)); fur=mix(fur,vec3(.02,.01,.01),smoothstep(.01,-.01,min(length(vec2(abs(b.x)-.085,b.y-.055))-.026,length((b-vec2(0,-.035))/vec2(1.4,1.))-.026)));
        k=mix(k,fur,smoothstep(.012,-.012,be)); k+=vec3(.7,.8,1.)*.35*smoothstep(.05,.0,abs(dot(w.xy,vec2(.7,-.7))+.28)-.05)*step(.0,.46-length(w.xy)); }
      c=k; } }
  return c; }
void main(){ vec2 f=vec2(gl_FragCoord.x,gl_FragCoord.y)+off; vec3 c=vec3(0.);
  for(int i=0;i<AA*AA;i++){ vec2 j=(vec2(float(i%AA),float(i/AA))+.5)/float(AA); vec3 x=shade((floor(f)+j)*100./W); x=x*(2.51*x+.03)/(x*(2.43*x+.59)+.14); c+=clamp(x,0.,1.); }
  c/=float(AA*AA); c=mix(c*12.92,1.055*pow(max(c,1e-5),vec3(1./2.4))-.055,step(.0031,c)); c+=(h2(f)-.5)*.014; o=vec4(c,1.); }`;

// Star figures in the manner of an old star atlas: a pale engraved picture with its stars and lines over it.
const star = ([x, y, r = 0.55]) => `<circle cx="${x}" cy="${y}" r="${r * 3.4}" fill="url(#halo)"/><path d="M${x} ${y - r * 2.3}L${x + r * 0.3} ${y - r * 0.3}L${x + r * 2.3} ${y}L${x + r * 0.3} ${y + r * 0.3}L${x} ${y + r * 2.3}L${x - r * 0.3} ${y + r * 0.3}L${x - r * 2.3} ${y}L${x - r * 0.3} ${y - r * 0.3}Z" fill="#fff6dc"/><circle cx="${x}" cy="${y}" r="${r * 0.62}" fill="#fff"/>`;
const figure = (tf, ghost, pts, lines) => `<g transform="${tf}"><g fill="url(#ghost)" stroke="#a9bdf5" stroke-opacity=".5" stroke-width=".22" stroke-linejoin="round" stroke-linecap="round">${ghost}</g><g stroke="#f5c451" stroke-width=".26" stroke-opacity=".85">${lines.map(([a, b]) => { const [x1, y1] = pts[a], [x2, y2] = pts[b], l = Math.hypot(x2 - x1, y2 - y1), k = 1.3 / l; return `<line x1="${x1 + (x2 - x1) * k}" y1="${y1 + (y2 - y1) * k}" x2="${x2 - (x2 - x1) * k}" y2="${y2 - (y2 - y1) * k}"/>`; }).join("")}</g>${pts.map(star).join("")}</g>`;
const rattle = figure("translate(19 22) rotate(28)", `<circle r="8"/><ellipse rx="8" ry="2.5" fill="none"/><ellipse rx="3.2" ry="8" fill="none"/><path d="M-1 8.6h2l.5 10.5h-3z"/><circle cy="21.6" r="2.9"/><circle cy="21.6" r="1.5" fill="none"/><path d="M-1.2 8.2c-4 .6-5.6 2.6-5.4 4.2 2 .6 4.6-1 5.6-3.4M1.2 8.2c4 .6 5.6 2.6 5.4 4.2-2 .6-4.6-1-5.6-3.4"/>`,
  [[0, -8, 0.7], [7, -3.6], [6.2, 5], [0, 8.6, 0.6], [-6.2, 5], [-7, -3.6], [0, 18.7], [0, 24.5, 0.65]], [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 0], [3, 6], [6, 7]]);
const bottle = figure("translate(52 24) rotate(-9)", `<path d="M-4.6-6.5C-6.6-4.6-6.6-3-6.6-1v13.5c0 2 1 3 3 3h7.2c2 0 3-1 3-3V-1c0-2 0-3.6-2-5.5z"/><path d="M-6.6 3.4c3-1 5 1 7.4.2s4-.6 5.8 0v9c0 2-1 3-3 3h-7.2c-2 0-3-1-3-3z" fill="#cfdcff" fill-opacity=".16"/><rect x="-5.5" y="-9.6" width="11" height="3.1" rx=".9"/><path d="M-3.8-9.6c0-2 2.1-2.2 2.3-4 .1-2.4.5-3.2 1.5-3.2s1.4.8 1.5 3.2c.2 1.8 2.3 2 2.3 4z"/><path d="M3.4 1.2h2M3.9 4h1.5M3.4 6.8h2M3.9 9.6h1.5" fill="none"/>`,
  [[0, -16.8, 0.7], [-5.2, -8], [5.2, -8], [-6.6, 0], [6.6, 0, 0.6], [-5.8, 15, 0.6], [5.8, 15]], [[0, 1], [0, 2], [1, 2], [1, 3], [2, 4], [3, 5], [4, 6], [5, 6]]);
const boot = `<path d="M-5.2-8.5c2.6-1 5.4-1 8 0 .2 3.2-.2 5.6.2 7.4 3 .8 6.8 1.8 7 5.4.1 2.3-1 3.4-3.4 3.4H-3c-2.6 0-3.6-1.4-3.4-4 .2-3.6 1.4-7.4 1.2-12.2z"/><path d="M-5.4-5.8c2.8-1 5.600-1 8.200 0M-6.200 5.200c5 1.200 11 1.200 16.100 0" fill="none"/><path d="M1-2.600c-1.600-2.600-4.400-2.200-4-.6.3 1.200 2.400 1.200 4 .6 1.400-2.800 4.400-2.800 4.200-1 0 1.300-2.400 1.600-4.200 1zM.8-2.400-.6.800M1.200-2.400 3 .6"/>`;
const booties = figure("translate(80 23) rotate(6)", `<g transform="translate(3.500 -5) rotate(-6)">${boot}</g><g transform="translate(-3 6.500) rotate(5)">${boot}</g>`,
  [[-1, -13.2, 0.6], [6.8, -13.6], [6.8, -5.8], [12.8, -1.400, 0.7], [-7.600, -2], [0, -2.200], [0.2, 5.300], [6.8, 11.200, 0.65], [5, 14.600], [-9.200, 13.200, 0.6]], [[0, 1], [1, 2], [2, 3], [0, 5], [4, 5], [5, 6], [6, 7], [7, 8], [8, 9], [9, 4]]);
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 200" width="${W}" height="${W * 2}"><defs><radialGradient id="halo"><stop offset="0" stop-color="#ffe9b0" stop-opacity=".6"/><stop offset="1" stop-color="#8fb0ff" stop-opacity="0"/></radialGradient><linearGradient id="ghost" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#b9c8ff" stop-opacity=".26"/><stop offset="1" stop-color="#5068c8" stop-opacity=".07"/></linearGradient></defs>${rattle}${bottle}${booties}</svg>`;

const t = Date.now(); mkdirSync(dirname(OUT), { recursive: true });
const i = await sharp(await render(frag, W, W * 2, AA)).composite([{ input: Buffer.from(svg) }]).webp({ quality: 86, effort: 6 }).toFile(OUT);
console.log(OUT, Math.round(i.size / 1024), "KB", Date.now() - t, "ms");
