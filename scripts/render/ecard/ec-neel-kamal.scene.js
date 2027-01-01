/* Neel Kamal: blue water lilies in morning mist; the lake under them is dark and mirrors them (the scene is drawn twice,
   upright and upside down, and the second picture is broken up by the ripples). Water is the plane y = 0. */
const C = { pale: lin("#dfe8ff"), sky: lin("#7fa2f0"), cobalt: lin("#2c55cf"), violet: lin("#4a3fc0"), yolk: lin("#f6bd2c"), gold: lin("#ffdf7a"), pad: lin("#2a6a55"), pad2: lin("#3f7f66"), pad3: lin("#1d4f55"), rust: lin("#7c4a4e"), stem: lin("#6d7f4a"), sep: lin("#5d7d55") };
function lily(O, A, r, open = 1) {
  const e = (a) => mix(82, a, open), k = (c) => vary(c, .05);
  whorl(O, A, 4, { len: r * .98, w: r * .2, prof: "lotus", e0: e(4), e1: e(34), cup: 60, c0: C.sep, c1: mixc(C.sep, C.sky, .45), streak: .25, trans: .5, nu: 18, nv: 10, ao: .5 }, .5);
  for (const [n, l, a, b, w, t] of [[8, 1, 12, 44, .185, 0], [8, .98, 27, 56, .18, .2], [7, .9, 42, 68, .17, .45], [6, .76, 56, 80, .155, .7]])
    whorl(add(O, norm(A), r * .03 * t), A, n, { r0: r * .05, len: r * l, w: r * w, prof: "lotus", e0: e(a), e1: e(b), cup: 62, cupEnd: .5, fold: .22, ruf: .006, rf: 3, c0: k(mixc(C.pale, C.sky, .12)), c1: k(mixc(C.cobalt, C.violet, .15 + .3 * t)), streak: .2, trans: .95, gloss: .25, nu: 24, nv: 14, ao: .52, aoTo: .4 }, .55);
  if (open > .5) for (const [n, l, a, b] of [[20, .4, 48, 74], [18, .36, 62, 92], [14, .3, 74, 108]]) whorl(add(O, norm(A), r * .05), A, n, { r0: r * .05, len: r * l, w: r * .022, prof: "strap", e0: a, e1: b, cup: 40, c0: C.yolk, c1: C.gold, streak: .08, trans: .8, nu: 9, nv: 4, ao: .5 }, .7);
}
const stalk = (O, dx = 2) => tube(bez([O[0] - dx, -26, O[2] - 1], [O[0] - dx, -8, O[2]], [O[0] - dx * .1, O[1] - 7, O[2]], O, 20), .62, .55, { c0: C.stem, c1: C.sep, gloss: .3 }, 9);
function pad(x, z, r, turn, c = 0) { const ph = rr(0, 6), a0 = .09 + rr(0, .05), lift = rr(.02, .07), up = rr(0, 6.3);
  const P = (k, dy) => (s, t) => { const a = turn * D + (t * (1 - a0) + 1) * Math.PI, q = Math.max(s, .004) * r * (1 + .018 * Math.sin(a * 7 + ph) + .012 * Math.sin(a * 13 + ph)), rim = sm(.8, 1, s);
    return [x + Math.cos(a) * q, .22 + dy + r * (.012 * Math.sin(a * 5 + ph) * s * s + .035 * rim * (.5 + .5 * Math.sin(a * 2 + up)) + lift * Math.pow(s, 3) * Math.max(0, Math.cos(a - up))) + .17 * Math.pow(Math.abs(Math.cos(t * 13 * Math.PI)), 6) * sm(.05, .3, s) * (1 - s), z - Math.sin(a) * q]; };
  grid(P(1, 0), 20, 200, { c0: vary(c ? C.pad3 : C.pad2, .1), c1: vary(c ? C.pad3 : C.pad, .12), streak: .5, trans: .22, gloss: .45, ao: 1 });
  grid(P(1, -.12), 8, 90, { c0: C.rust, c1: C.rust, streak: .2, trans: .2, ao: 1 }); }

srnd(23);
/* pads: near ones sharp, far ones lost in the mist */
for (const [x, z, r, t] of [[28, 6, 17, 200], [70, 16, 20, 325], [98, -6, 15, 120], [3, -16, 15, 20], [48, -28, 15, 250], [84, -52, 17, 60], [20, -62, 17, 140], [-12, 34, 15, 300], [112, 36, 14, 210], [57, 38, 8, 80]]) pad(x, z, r, t, rnd() < .3);
for (let i = 0; i < 15; i++) pad(rr(-60, 160), rr(-210, -84), rr(13, 21), rr(0, 360));
/* flowers */
const bloom = (x, y, z, A, r, open, dx) => { stalk([x, y, z], dx); lily([x, y, z], A, r, open); };
bloom(61, 10, 4, [-.2, 1, .66], 25, 1, 4);
bloom(22, 7, 0, [.28, 1, .55], 18, .95, -3);
bloom(93, 15, -22, [.1, 1, .1], 15, .34, 3);
bloom(6, 14, -26, [-.12, 1, .15], 12, .12, -3);
bloom(43, 6, -66, [0, 1, .35], 14, .85, 2);
bloom(104, 6, -84, [-.2, 1, .3], 14, .8, 2); bloom(-8, 6, -96, [.2, 1, .3], 14, .9, 2); bloom(72, 5, -130, [0, 1, .3], 14, .8, 2);
for (let i = 0; i < 7; i++) pad(rr(-10, 110), rr(-70, -20), rr(9, 15), rr(0, 360), rnd() < .4);
for (const [x, z, a] of [[41, 26, 30], [82, 34, 200]]) petal([x, .5, z], [Math.cos(a * D), 0, -Math.sin(a * D)], [0, 1, 0], { len: 8, w: 1.6, prof: "lotus", e0: -4, e1: 34, cup: 60, c0: mixc(C.sky, C.pale, .3), c1: C.cobalt, streak: .2, trans: .4, gloss: .25, nu: 18, nv: 10 }); // fallen petals

const W = DRAFT ? 540 : 1200, H = W * 2, d = 230, h = 62, Yh = 36, DOWN = 7, zf = 4, f = .016;
render({
  W, H, water: true, skyUp: true, passes: DRAFT ? 48 : 128, shadow: DRAFT ? 2048 : 4096, centre: [50, 4, -40], radius: 125, radiusZ: 200, eye: [50, h, d],
  cam: (lx, ly, jx, jy) => { const wn = .08, wf = 3, A = (wf + wn) / (wf - wn), B = -2 * wf * wn / (wf - wn), q = 1 - (Yh + DOWN) / 100; return new Float32Array([.02, 0, 0, 0, 0, .01, 0, 0, lx * f / 50 - jx / d, ly * f / 100 - (q + jy) / d, -A / d, -1 / d, -1 - lx * f * zf / 50 + jx, q - h / 100 - ly * f * zf / 100 + jy, A + B, 1]); },
  sun: { dir: [.55, .62, .1], col: [3.3, 2.75, 2.15], soft: .18 }, sky: (v) => { const t = v[1]; return [mix(.5, .62, t), mix(.64, .8, t), mix(.95, 1.2, t)]; },
  mist: lin("#c3d6e8"), mistZ: [-26, 130],
  final: `vec3 sky(float y){ vec3 c=mix(hex(0xeaf0f5),hex(0xd8e4ef),smoothstep(0.,70.,y)); return c; }
   float wave(vec2 w){ float v=fbm(w*vec2(.035,.11))*2.6+fbm(w*vec2(.11,.34)+9.)*.8; for(int i=0;i<3;i++){ vec3 q=i==0?vec3(59.,2.,1.):i==1?vec3(28.,-8.,.8):vec3(87.,-20.,.6); float r=length(w-q.xy); v+=q.z*.34*sin(r*1.15)*exp(-r*.05)*smoothstep(2.,8.,r); } return v; }
   vec4 refl(vec2 p){ return texture(acc1,vec2(p.x/100.,1.-(p.y+${DOWN}.)/200.)); }
   vec3 shade(vec2 p){ p.y-=${DOWN}.; vec3 c=sky(p.y); c=mix(c,hex(0xfbe6d3),.85*exp(-dot((p-vec2(88.,20.))*vec2(1.,1.2),p-vec2(88.,20.))/1500.));
     if(p.y>${Yh}.+.5){ float k=(p.y-${Yh}.)/${h}.; vec2 w=vec2(50.+(p.x-50.)/k,${d}.-${d}./k); float e=.35; float a=wave(w), nx=(wave(w+vec2(e,0))-a)/e, nz=(wave(w+vec2(0,e))-a)/e;
       vec2 q=vec2(nx*1.3,nz*4.2)*min(k,1.6); vec4 m=vec4(0); for(int i=0;i<7;i++){ float s=(float(i)-3.)/3.; m+=refl(p+q+vec2(.25*s,s*(.25+max(0.,p.y-104.)*.035))); } m/=7.;
       vec3 s=mix(sky(60.),hex(0xbcd2e8),smoothstep(60.,98.,p.y)); s=mix(s,hex(0x5f8fc6),smoothstep(92.,128.,p.y+nz*14.));
       float F=mix(1.,.035,smoothstep(88.,150.,p.y+nz*10.)); vec3 deep=mix(hex(0x15528f),hex(0x07234c),smoothstep(100.,178.,p.y+6.*fbm(w*.05)));
       vec3 wt=mix(deep,s,F); wt+=hex(0xcfe2ff)*pow(clamp(.5+nz*1.5,0.,1.),5.)*.16*smoothstep(84.,112.,p.y)*(1.-smoothstep(112.,140.,p.y)); wt=mix(wt,tone(m.rgb)/max(m.a,.01)*mix(.95,.5,smoothstep(98.,140.,p.y)),m.a*mix(.95,.5,smoothstep(104.,142.,p.y))); c=mix(c,wt,smoothstep(0.,40.,p.y-${Yh}.)); }
     c=mix(c,hex(0xf3f4f4),.5*exp(-pow((p.y-74.-4.*fbm(p*vec2(.03,.1)))/9.,2.))); vec4 a=texture(acc0,u);  c=c*(1.-a.a)+tone(a.rgb); return c; }`,
});
