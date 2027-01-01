// Art of the birth card "Akshar": black cotton paper and a sheet of silver-blue foil. The letters themselves are live text.
//   node scripts/render/birthcard/bb-akshar.mjs [quick <folder>] [bg|foil]
import { dest, only, quick, shade } from "./bb-akshar.kit.mjs";
const K = "bb-akshar";

const paper = `
float H(vec2 p){ vec2 q=p+.5*vec2(n2(p*1.3),n2(p*1.3+9.)); return .5*fbm(q*2.2)+.34*n2(q*vec2(5.,6.5))+.2*n2(q*11.); }
vec4 col(vec2 p){
  float e=.12; vec2 g=vec2(H(p+vec2(e,0))-H(p-vec2(e,0)),H(p+vec2(0,e))-H(p-vec2(0,e)))/e;
  float l=dot(normalize(vec3(-g*.16,1)),normalize(vec3(-.62,-.66,.5)));
  // light falls from a window at the upper left and dies away to the lower right
  float d=length((p-vec2(18,26))*vec2(1,.62)); float w=.16+.95*exp(-d*d/3600.);
  vec3 c=mix(vec3(.066,.068,.082),vec3(.16,.166,.196),w)*(.52+1.0*l);
  // a few pale fibres
  float a=6.28*n2(p*.17); vec2 f=rot(a)*p; float s=smoothstep(.985,1.,n2(vec2(f.x*.55,f.y*7.))); c+=.022*s;
  return vec4(c,1);
}`;
const foil = `
float H(vec2 p){ p+=6.*vec2(fbm(p*.03+2.),fbm(p*.03+8.)); return 9.*fbm(p*vec2(.026,.034))+.5*n2(p*vec2(.12,.2))+.1*n2(p*.6); }
float env(float u){ u=fract(u); float b=smoothstep(.0,.16,u)*(1.-smoothstep(.2,.52,u)); float c=smoothstep(.6,.66,u)*(1.-smoothstep(.7,.8,u)); return .3+.7*b+.5*c; }
vec4 col(vec2 p){
  float e=.4; vec2 g=vec2(H(p+vec2(e,0))-H(p-vec2(e,0)),H(p+vec2(0,e))-H(p-vec2(0,e)))/(2.*e);
  float u=p.x*.0062+p.y*.011+g.x*.34+g.y*.46; float v=env(u);
  v*=.97+.06*n2(vec2(p.x*9.,p.y*.6)); // brushed by the press
  vec3 c=mix(hex(0x74839a),hex(0xbfcfe0),smoothstep(.25,.72,v)); c=mix(c,hex(0xf7fbff),smoothstep(.72,1.02,v));
  c=mix(c,hex(0xd9d3ea),.28*smoothstep(.35,.6,n2(p*.05+4.))*(1.-v)); return vec4(c,1);
}`;
if (!only || only === "bg") await shade(paper, { W: quick ? 540 : 1080, N: 6, out: dest(K, "bg"), quality: 62 });
if (!only || only === "foil") await shade(foil, { W: quick ? 500 : 900, H: quick ? 500 : 900, N: 6, out: dest(K, "foil"), quality: 80 });
