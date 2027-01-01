// Art of the grand opening card "Vijli": an EV charger at night; its cable lights up and runs on as the line that carries the details.
//   node scripts/render/bizcard/go-vijli.mjs [width=860] [samples=100] [out]
import { argv, trace } from "./go-shutter.kit.mjs";

// The cable: out of the charger, down, over the floor, then up the wall. Rounded by a spline.
const K = [[66, 92, 24], [60.5, 89, 27], [56, 76, 31], [53, 58, 35], [51, 41, 38], [47, 29, 39], [40, 25.6, 36], [32, 25.4, 30], [24, 25.4, 22], [16, 25.5, 12], [10.5, 26.5, 5], [8.3, 30, 2.2], [8, 36, 1.6]];
const SEG = 2, path = [];
for (let i = 0; i < 12; i++) for (let j = 0; j < SEG; j++) { const t = j / SEG, [a, b, c, d] = [-1, 0, 1, 2].map((k) => K[Math.max(0, Math.min(12, i + k))]); path.push([0, 1, 2].map((k) => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t ** 3))); }
path.push(K[12]);
const glsl = path.map((v) => `vec3(${v.map((x) => x.toFixed(2))})`).join(",");

const SCENE = `
#define NB 24
#define EPS .03
#define FAR 900.
#define BOUNCES 3
const vec3 EYE=vec3(50,112,380);
const vec3 SUN=normalize(vec3(.4,.8,.5)); const float SUNR=.3; const vec3 SUNC=vec3(0);
#define GY 24.
vec3 env(vec3 d,int b){ return vec3(.006,.012,.016); }
vec3 pick(out vec3 e){ float r=rnd(); if(r<.45){ e=vec3(2500,2760,2900)/.45; return vec3(mix(84.,112.,rnd()),mix(150.,180.,rnd()),mix(84.,104.,rnd())); } if(r<.75){ e=vec3(14,250,150)/.3; return vec3(8.,mix(GY+8.,150.,rnd()),5.)+rs(); } if(r<.9){ e=vec3(6,90,55)/.15; return vec3(mix(14.,100.,rnd()),157.,5.)+rs(); } e=vec3(3,60,38)/.1; return vec3(mix(12.,40.,rnd()),GY+2.,24.)+rs(); }
// the cable: out of the charger, down, over the floor, then up the wall and away to the right. t grows along it.
const vec3 B[NB+1]=vec3[](${glsl});
float cable(vec3 p,out float t){ float d=6.; t=0.; if(p.z<46.&&(p.y<46.&&p.x<60.||p.y<100.&&p.x>44.&&p.x<72.&&p.z>16.)) for(int i=0;i<NB;i++){ vec3 a=B[i],b=B[i+1],q=p-a,e=b-a; float h=clamp(dot(q,e)/dot(e,e),0.,1.),k=length(q-e*h); if(k<d){ d=k; t=(float(i)+h)*12./float(NB); } } float v=length(vec2(length(vec2(p.x-8.,p.z-1.6)),max(0.,max(36.-p.y,p.y-149.)))); if(v<d){ d=v; t=12.; }
  vec3 c=p-vec3(16,149,1.6); float a=(c.x<0.&&c.y>0.)?length(vec2(length(c.xy)-8.,c.z)):1e3; float h=length(vec2(length(vec2(p.y-157.,p.z-1.6)),max(0.,16.-p.x))); a=min(a,h); if(a<d){ d=a; t=13.; } return d; }
float pill(vec2 p,vec2 s,float r){ vec2 d=abs(p)-s+r; return length(max(d,0.))+min(max(d.x,d.y),0.)-r; }
float map(vec3 p){
  float d=p.y-GY; id=1; U(d,p.z,2);
  float t; U(d,cable(p,t)-.62,3);
  // the charger: a slim white post with a dark glass face
  vec3 q=p-vec3(79,70,22); if(p.x>50.){
    float b=pill(q.xz,vec2(14.5,9.5),4.5); b=max(b,abs(q.y)-45.); vec2 w=vec2(pill(q.xz,vec2(14.5,9.5),4.5),abs(q.y)-44.)+1.6; b=min(max(w.x,w.y),0.)+length(max(w,0.))-1.6;
    float face=pill(q.xy-vec2(0,2),vec2(11.2,38.),3.); b=max(b,-max(face,8.9-q.z)); U(d,b,4); U(d,max(face+.15,abs(q.z-8.4)-.7),5);
    U(d,box(q-vec3(0,-45.4,0),vec3(16.5,1.2,11.5),.4),6); U(d,max(abs(length(q.xy-vec2(0,15))-6.4)-.42,abs(q.z-9.)-.35),7); // light ring
    U(d,max(pill(q.xy-vec2(0,-27.),vec2(7.,.55),.5),abs(q.z-9.)-.35),7);
    // plug in its holster on the left flank
    vec3 h=q-vec3(-15.2,20,3.); U(d,box(h,vec3(1.6,6.5,4.),.8),6); h.xy*=rot(.5); U(d,cap(h,vec3(-1,0,0),vec3(-4.5,-1,0),2.3),6); U(d,cap(h,vec3(-4.5,-1,0),vec3(-6.5,-7,0),1.35),6);
    U(d,box(p-vec3(79,206,40),vec3(21,1.,10),.4),8);
  }
  return d;
}
M mat(int i,vec3 p,inout vec3 n){
  float g=fbm(p*.07), f=fbm(p*.5);
  if(i==1){ float wet=smoothstep(.34,.58,fbm(vec3(p.xz*.045,4.))); n.xz+=(.16*(1.-wet)+.02)*(vec2(n3(p*1.6),n3(p*1.6+5.))-.5); float ln=step(abs(p.x-57.-.12*p.z),1.5)*step(30.,p.z); vec3 c=mix(vec3(.035,.040,.042)*(.6+.9*f),vec3(.55),ln*.8*smoothstep(.3,.5,f)); return M(c,mix(.45,.13,wet),mix(.05,.12,wet),vec3(0)); }
  if(i==2){ vec2 q=(p.xy-vec2(-8,GY))/vec2(58,44); vec2 a=abs(fract(q)-.5); float j=smoothstep(.492,.497,max(a.x,a.y)); vec2 h=(fract(q)-.5)*vec2(58,44); float hole=smoothstep(1.1,.8,length(abs(h)-vec2(22,15))); n.xy+=.05*(vec2(n3(p*.5),n3(p*.5+5.))-.5); return M(vec3(.058,.076,.080)*(.55+.9*g+.15*f)*(1.-.75*max(j,hole)),.7,.03,vec3(0)); }
  if(i==3){ float t; cable(p,t); float on=smoothstep(4.2,8.2,t); return M(mix(vec3(.02),vec3(.2),on),.35,.05*(1.-on),vec3(.10,1.15,.68)*on); }
  if(i==4) return M(vec3(.74,.77,.78)*(.94+.08*f),.22,.045,vec3(0));
  if(i==5){ vec2 q=p.xy-vec2(79,74.5); vec3 e=vec3(0); float bar=max(abs(q.x)-6.2,abs(q.y+14.)-.55); return M(vec3(.012,.016,.018),.06,.055,e); }
  if(i==6) return M(vec3(.022,.025,.027),.35,.05,vec3(0));
  if(i==7) return M(vec3(.2),1.,0.,vec3(.12,1.15,.70));
  return M(vec3(.03),.4,.05,n.y<-.5?vec3(1.1,1.25,1.3):vec3(0));
}`;
await trace("go-vijli", SCENE, { ...argv(860, 100), exposure: 1.3, clamp: 3, post: (g, K) => { K.bloom(g, 30, 0.35, 0.6); K.bloom(g, 8, 0.25, 0.6); } });
