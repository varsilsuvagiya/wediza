// Art of the grand opening card "Mithai": an opened sweet box from above; the text goes on the inside of the lid.
//   node scripts/render/bizcard/go-mithai.mjs [width=1080] [out] [samples]
import { relief } from "./go-mithai.kit.mjs";

const SCENE = `
float worley(vec2 p,out float id){ vec2 i=floor(p),f=fract(p); float m=9.; for(int y=-1;y<2;y++) for(int x=-1;x<2;x++){ vec2 g=vec2(x,y),o=g+.5+.38*vec2(h2(i+g)-.5,h2(i+g+17.)-.5)*2.-f; float d=dot(o,o); if(d<m){ m=d; id=h2(i+g+5.); } } return sqrt(m); }
// Silver leaf: thin, torn at the edge, creased.
void leaf(vec2 p,float cover){ float n=fbm(p*.42)+.28*n2(p*2.1)+.1*n2(p*6.); float m=ss(.0,.05,n-cover); float cr=abs(n2(p*1.3+3.)-.5)+.6*abs(n2(p*2.9)-.5); H+=m*(.045*cr+.04); C=mix(C,vec3(.97,.97,.975),m); K=mix(K,.72,m); R=mix(R,.36,m); }
void laddu(vec2 q,vec2 cp,float r,vec3 a,vec3 b,float gr,float gs){ float d=length(q)/r; if(d>1.) return; float z=sqrt(1.-d*d*.98); vec2 s=q/r/(.55+.45*z); float id; float w=worley(s*gs+cp*3.1,id); float z2=z*r*.95+1.; H=max(H,z2+gr*(1.-w*w*2.2)); C=mix(a,b,id)*(.55+.45*ss(.75,.3,w)); R=.38; if(id>.94) C=mix(C,vec3(.93,.84,.62),.8); if(id<.045&&a.b<.5) C=vec3(.42,.55,.2); }
void peda(vec2 q,vec2 cp,float r){ float a=atan(q.y,q.x)+h2(cp)*6.,l=length(q),e=l-r-.12*sin(a*5.+cp.x)-.12*n2(q*2.); if(e>0.) return; float h=3.3*bev(e,2.); float ring=ss(.25,.0,abs(l-r*.62)-.12); h-=.35*ring; h-=.28*ss(.3,.0,abs(fract(a*12./6.2832)-.5)*6.2832/12.*l)*ss(r*.64,r*.7,l)*ss(r*.97,r*.85,l); h-=.9*ss(r*.42,0.,l); H=max(H,1.+h+.10*n2(q*5.));
  C=mix(vec3(.86,.67,.42),vec3(.74,.50,.27),fbm(q*.6+cp*7.)+.25*ring); R=.55;
  for(int i=0;i<7;i++){ float f=float(i); vec2 c=vec2(h1(f+cp.x*9.)-.5,h1(f+4.+cp.y*5.)-.5)*2.6; vec2 k=rot(h1(f+cp.x)*6.)*(q-c); float s=bx(k,vec2(.85,.24),.2); if(s<0.){ H=max(H,3.9+.4*bev(s,.25)); C=mix(vec3(.45,.60,.16),vec3(.66,.72,.30),h1(f+9.)); R=.5; } }
  float sf=min(abs(q.y+.3*sin(q.x*2.+cp.x*4.)-.5),abs(q.x*.8-q.y*.6+.2*sin(q.y*3.))); if(sf<.075&&l<r*.38){ C=vec3(.78,.22,.03); H+=.12; } }
void slab(vec2 p,vec2 id,vec2 s,vec3 a,vec3 b,float h,float cov,float speck){ float d=bx(p,s,.5); if(d>0.) return; H=max(H,1.+h*(.82+.18*bev(d,.6))+.16*fbm(p*1.7+id*9.)+.5*(h2(id)-.5)); C=mix(a,b,fbm(p*.9+id*5.)); float w=n2(p*5.+id*3.); C*=.94+.1*w; R=.6; if(speck>0.&&n2(p*2.7+id)>.80){ C=mix(C,vec3(.36,.5,.14),.75); H+=.14; } leaf(p+id*13.,cov); }
void surf(vec2 p){
  // pistachio cloth under the box
  float wv=sin(p.x*21.)*.5+sin(p.y*21.)*.5; float fold=1.1*sin(p.y*.06+p.x*.11+2.*n2(p*.03)); H=-1.+fold*.5+.05*wv; C=hx(0x8fae63)*(.93+.07*wv); R=.85;
  vec2 bt=mod(p+vec2(0,floor(p.x/11.)*5.5),11.)-5.5; bt.x=mod(p.x,11.)-5.5; float fl=length(bt)-1.5-.5*cos(5.*atan(bt.y,bt.x)); C=mix(C,hx(0xe9dfae),ss(.1,-.1,fl)*.8); C=mix(C,hx(0xc4315f),ss(.1,-.1,length(bt)-.6));
  // lid, lying open above the box
  vec2 lc=vec2(50,60.5); vec2 q=p-lc; float d=bx(q,vec2(47.3,57.),1.6);
  if(d<0.){ float in_=bx(q,vec2(44.4,54.1),.8);
    if(in_>0.){ H=5.; C=hx(0xc2225a); R=.45; C=mix(C,hx(0xf0c46a),ss(.06,-.06,abs(d+1.45)-.13)); K=ss(.06,-.06,abs(d+1.45)-.13); R-=K*.2; H-=.5*(1.-bev(d,.5)); H-=.5*ss(-.0,.5,.5-in_);
    } else { H=.35+.08*fbm(p*.3); C=hx(0xfff3df)*(.985+.03*n2(p*9.)); R=.8; H+=2.*ss(-1.1,0.,in_)*ss(-1.1,0.,in_);
      float ln=abs(in_+4.2)-.28; C=mix(C,hx(0xd98a1f),ss(.06,-.06,ln)); C=mix(C,hx(0xc2225a),ss(.06,-.06,abs(in_+5.1)-.1));
      // printed buti along the edge
      vec2 a=abs(q); float s=a.x-44.4>a.y-54.1?q.y:q.x, e=-in_; float L=a.x-44.4>a.y-54.1?52.:42.6; if(e<4.){ float u=mod(s+L,3.55)-1.775; vec2 f=vec2(u,e-2.05); float pt=length(f)-1.05-.35*cos(4.*atan(f.y,f.x)); C=mix(C,hx(0xe89a2b),ss(.08,-.08,pt)); C=mix(C,hx(0xfff3df),ss(.06,-.06,length(f)-.42)); C=mix(C,hx(0x6f9440),ss(.06,-.06,length(vec2(mod(s+L+1.775,3.55)-1.775,e-2.05))-.3)); }
      vec2 cn=vec2(44.4,54.1)-abs(q)-vec2(8.2,8.2); } }
  // hinge fold
  if(abs(p.y-119.)<1.9&&abs(p.x-50.)<46.6){ H=2.2-.7*ss(1.6,0.,abs(p.y-119.)); C=hx(0xa91a4c); R=.5; }
  // box
  vec2 bc=vec2(50,158.6); q=p-bc; d=bx(q,vec2(47.3,38.4),1.6);
  if(d<0.){ float in_=bx(q,vec2(45.,36.1),.8); if(in_>0.){ H=8.; H-=.6*(1.-bev(d,.6)); C=hx(0xc2225a); R=.45; K=ss(.06,-.06,abs(d+1.15)-.12); C=mix(C,hx(0xf0c46a),K); R-=K*.2; }
    else { H=.6; C=hx(0xfbe9cf); R=.8; C*=.95+.05*sin((p.x+p.y)*6.);
      float y0=122.5,rh=24.07; int r=int(clamp(floor((p.y-y0)/rh),0.,2.)); float cy=y0+rh*(float(r)+.5); float n=r==1?3.:2.; float cw=90./n; float ci=clamp(floor((p.x-5.)/cw),0.,n-1.); vec2 c=p-vec2(5.+cw*(ci+.5),cy); int t=r*3+int(ci);
      float wall=-bx(c,vec2(cw*.5-.35,rh*.5-.35),.3);
      if(wall<0.){ H=6.2; C=hx(0xfff1dc); R=.7; }
      else {
        // pleated liner paper
        vec2 a=vec2(cw*.5,rh*.5)-abs(c); float ed=min(a.x,a.y),al=a.x<a.y?c.y:c.x; H+=3.8*ss(2.,.3,ed)+.25*sin(al*5.)*ss(3.2,.5,ed); if(ed<2.2) C=mix(C,t==1||t==6?hx(0xf6c9d4):hx(0xfff8ea),.7);
        if(t==0){ vec2 g=c; float sh=.55; vec2 u=vec2(g.x-g.y*sh+2.,g.y); vec2 s=vec2(9.9,6.5); vec2 id=floor(u/s+vec2(.5,.5)+vec2(0,0)); if(abs(id.y)<=1.&&abs(id.x+.0)<=2.){ vec2 k=u-id*s; vec2 jj=(vec2(h2(id),h2(id+3.))-.5)*.5; k+=jj; float e=max(abs(k.x)*.87-3.85,abs(k.y)-2.95); vec2 ce=c; if(e<0.&&abs(u.x-2.+c.y*0.+id.x*0.)<99.&&abs(id.x*s.x-2.+id.y*s.y*sh)<16.){ float z=1.9*bev(e,.5); H=max(H,1.+z+.3*h2(id+7.)+.12*fbm(k)); C=mix(vec3(.93,.85,.68),vec3(.86,.74,.53),fbm(k*.5+id)); R=.5; leaf(k+id*11.,.60+.10*h2(id+2.)); } } }
        if(t==1){ vec2 s=vec2(10.3,10.2); vec2 id=floor(vec2(c.x/s.x+.0,c.y/s.y)); vec2 k=c-(id+.5)*s; if(abs(id.x+.5)<2.&&abs(id.y+.5)<1.) laddu(k+(vec2(h2(id),h2(id+1.))-.5)*.5,id,5.05,vec3(.97,.55,.06),vec3(.90,.36,.02),.34,5.2); }
        if(t==3){ vec2 s=vec2(12.6,10.4); vec2 id=floor(c/s); vec2 k=c-(id+.5)*s; if(abs(id.x+.5)<1.&&abs(id.y+.5)<1.) peda(k+(vec2(h2(id+2.),h2(id+1.))-.5)*.6,id+3.,5.); }
        if(t==4||t==5){ vec2 s=vec2(8.9,9.9); vec2 id=floor(c/s+.5*vec2(1,0)); vec2 k=c-(id+vec2(0,.5))*s; k=rot((h2(id+5.)-.5)*.09)*k; if(abs(id.x)<1.5&&abs(id.y+.5)<1.) { if(t==4) slab(k,id+4.,vec2(4.1,4.6),hx(0x9db653),hx(0x7f9c3a),4.,.70,1.); else slab(k,id+9.,vec2(4.1,4.6),hx(0xf0a0b4),hx(0xe27f9b),4.,.74,0.); 
            if(t==5){ vec2 v=rot(h2(id)*6.)*k; float pe=length(v*vec2(1.,1.7)-vec2(.2,0))-1.25; if(pe<0.){ H+=.3*bev(pe,.5); C=hx(0xb81f4a)*(.8+.3*n2(v*3.)); K=0.; R=.6; } } } }
        if(t==6){ vec2 s=vec2(10.3,10.2); vec2 id=floor(c/s); vec2 k=c-(id+.5)*s; if(abs(id.x+.5)<2.&&abs(id.y+.5)<1.) { laddu(k+(vec2(h2(id+6.),h2(id+8.))-.5)*.5,id+6.,4.95,vec3(.98,.95,.88),vec3(.93,.88,.78),.28,8.); if(length(k)<1.3){ float z=length(k); H+=.3*bev(z-1.3,.5); C=hx(0xa9c45a)*(.8+.3*n2(k*4.)); } } }
        if(t==7){ vec2 s=vec2(10.3,10.2); vec2 id=floor(c/s); vec2 k=c-(id+.5)*s; if(abs(id.x+.5)<2.&&abs(id.y+.5)<1.) peda(k+(vec2(h2(id+12.),h2(id+11.))-.5)*.5,id+13.,4.75); if(length(k)<4.6&&abs(id.x+.5)<2.&&abs(id.y+.5)<1.&&C.r>.6) C*=vec3(1.1,1.0,.5); }
      } } }
}`;
await relief("go-mithai", SCENE, { N: 36 });
