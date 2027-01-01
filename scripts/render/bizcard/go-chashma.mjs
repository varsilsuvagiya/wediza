// Art of the grand opening card "Chashma": tortoise spectacles held up to a night city. Everything is soft bokeh except what the lenses show.
//   node scripts/render/bizcard/go-chashma.mjs [width=1080] [out] [samples]
import { relief } from "./go-mithai.kit.mjs";

function draw(g) {
  const K = g.canvas.width / 100, { sin, cos, PI, max, min, hypot, abs } = Math; let sd = 5; const R = () => (sd = (sd * 16807) % 2147483647) / 2147483647, rr = (a, b) => a + (b - a) * R(), pick = (a) => a[Math.floor(R() * a.length)];
  const lin = (y0, y1, st) => { const q = g.createLinearGradient(0, y0, 0, y1); st.forEach(([t, c]) => q.addColorStop(t, c)); return q; }, rect = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
  const HY = 68, WARM = ["#ffc66e", "#ffd892", "#ffb04d", "#ffe7b8"], lights = [];
  // One list of buildings and lights; drawn once soft and once sharp.
  const far = Array.from({ length: 20 }, (_, i) => [i * 6 - 10 + rr(-1, 1), rr(5, 8), rr(55.5, 60)]), near = [[-14, 15, 54], [2, 9, 60], [12, 8.5, 57.5], [21.5, 9, 59.5], [31, 8, 56.5], [40, 7, 52], [47.5, 7, 46], [55, 6.5, 54], [62.5, 9, 58.5], [72, 8, 56.8], [81, 9, 60], [91, 9, 53], [101, 12, 57]];
  const wins = []; near.forEach(([x, w, y], b) => { const nx = Math.floor((w - 0.8) / 1.35), pal = b % 3 === 1 ? ["#bfe6ff", "#e9f6ff", "#ffe2ac"] : WARM; for (let r = 0; y + 1.2 + r * 1.55 < HY - 3.6; r++) for (let c = 0; c < nx; c++) if (R() < 0.46) { const c0 = pick(pal), X = x + 0.75 + c * ((w - 0.9) / nx), Y = y + 1.1 + r * 1.55; wins.push([X, Y, c0, rr(0.55, 1)]); if (R() < 0.34) lights.push([X, Y, c0, rr(1, 2.1), rr(0.12, 0.34)]); } });
  const shops = near.map(([x, w], i) => [x + 0.4, w - 0.8, ["#ffd48a", "#8ff0e0", "#ff8a5c", "#ffe3a8", "#9fd0ff", "#ffb35c"][i % 6]]); shops.forEach(([x, w, c]) => { for (let i = 0; i < 3; i++) lights.push([x + w * rr(0.1, 0.9), HY - 2, c, rr(1.8, 3.4), rr(0.2, 0.42)]); });
  const lamps = [4, 15.5, 27, 38.5, 50, 61.5, 73, 84.5, 96]; lamps.forEach((x) => lights.push([x, HY - 7.4, "#ffe2a6", 3.1, 0.6]));
  const cars = [[7, 73, 1], [18, 71.4, 0], [31.5, 72.6, 1], [44, 74.5, 0], [57, 72, 1], [68, 71.6, 0], [79.5, 73, 1], [93, 74, 0]]; cars.forEach(([x, y, f]) => [-1, 1].forEach((s) => lights.push([x + s * 1.5, y, f ? "#fff3d6" : "#ff3f2e", 2.5, f ? 0.62 : 0.6])));
  const city = (sharp) => {
    rect(-20, -20, 140, 240, lin(0, HY, [[0, "#070d20"], [0.45, "#0e1a38"], [0.8, "#2a2c52"], [1, "#6d4657"]])); far.forEach(([x, w, y]) => rect(x, y, w, 30, "#232746"));
    near.forEach(([x, w, y], i) => { rect(x, y, w, HY - y, lin(y, HY, [[0, ["#121a33", "#161c38", "#10172c"][i % 3]], [1, "#2b2436"]])); if (sharp) { rect(x, y, w, 0.25, "#3d4a72"); rect(x + w - 0.3, y, 0.3, HY - y, "rgba(120,140,200,.25)"); if (i % 2) { rect(x + w * 0.4, y - 2.2, 0.18, 2.2, "#2a345a"); rect(x + w * 0.4 - 0.15, y - 2.4, 0.45, 0.4, "#ff5a48"); } else rect(x + w * 0.2, y - 1, w * 0.3, 1, "#161d38"); } });
    wins.forEach(([x, y, c, a]) => { g.globalAlpha = a; rect(x, y, 0.72, 0.9, c); }); g.globalAlpha = 1;
    shops.forEach(([x, w, c], i) => { rect(x, HY - 3.4, w, 3.4, lin(HY - 3.4, HY, [[0, c], [1, "#ffe9c4"]])); if (sharp) { rect(x, HY - 3.9, w, 0.9, ["#20463f", "#7a2a1c", "#274a78"][i % 3]); for (let k = 1; k < 4; k++) rect(x + (w * k) / 4, HY - 3, 0.16, 3, "#3a2a24"); for (let k = 0; k < 5; k++) rect(x + w * rr(0.05, 0.85), HY - rr(0.7, 1.7), rr(0.3, 0.7), 1.7, "rgba(60,34,30,.6)"); } });
    rect(-20, HY, 140, 140, lin(HY, 200, [[0, "#3a2c38"], [0.05, "#1b1a2c"], [0.2, "#131a36"], [1, "#0e1530"]]));
    g.save(); g.globalCompositeOperation = "screen"; // light lying on the wet road
    const fl = (x, y, w, h, c, a) => { const q = g.createLinearGradient(0, y, 0, y + h); q.addColorStop(0, c); q.addColorStop(1, "rgba(0,0,0,0)"); g.globalAlpha = a; g.fillStyle = q; if (sharp) for (let k = 0; k < h; k += 0.42) { const j = w * (0.55 + 0.6 * R()); g.fillRect(x + (w - j) / 2 + rr(-0.2, 0.2), y + k, j, 0.3); } else g.fillRect(x, y, w, h); };
    shops.forEach(([x, w, c]) => fl(x, HY, w, 9, c, 0.4)); lamps.forEach((x) => fl(x - 0.5, HY, 1, 14, "#ffdf9e", 0.6)); cars.forEach(([x, y, f]) => [-1, 1].forEach((s) => fl(x + s * 1.5 - 0.5, y + 0.8, 1, sharp ? 6 : 24, f ? "#ffeec8" : "#ff3a2a", 0.55))); g.restore();
    if (!sharp) return;
    const glow = (x, y, r, c, a) => { const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, c); q.addColorStop(1, "rgba(0,0,0,0)"); g.save(); g.globalCompositeOperation = "screen"; g.globalAlpha = a; g.fillStyle = q; g.fillRect(x - r, y - r, 2 * r, 2 * r); g.restore(); };
    lamps.forEach((x) => { rect(x - 0.13, HY - 7.2, 0.26, 7.8, "#0b1020"); rect(x - 0.13, HY - 7.5, 1.5, 0.22, "#0b1020"); g.fillStyle = "#fff3d2"; g.beginPath(); g.ellipse(x + 1.2, HY - 7.1, 0.6, 0.32, 0, 0, 7); g.fill(); glow(x + 1.2, HY - 7, 3.2, "#ffcf80", 0.7); });
    cars.forEach(([x, y, f], i) => { g.fillStyle = ["#2b3350", "#3a2030", "#23404a"][i % 3]; g.beginPath(); g.roundRect(x - 2.3, y - 1, 4.6, 1.9, 0.6); g.fill(); g.beginPath(); g.moveTo(x - 1.9, y - 0.9); g.lineTo(x - 1.3, y - 2.3); g.lineTo(x + 1.3, y - 2.3); g.lineTo(x + 1.9, y - 0.9); g.fill(); g.fillStyle = "#7f93b8"; g.beginPath(); g.moveTo(x - 1.5, y - 1); g.lineTo(x - 1.1, y - 2); g.lineTo(x + 1.1, y - 2); g.lineTo(x + 1.5, y - 1); g.fill(); rect(x - 2, y + 0.8, 0.8, 0.5, "#05070e"); rect(x + 1.2, y + 0.8, 0.8, 0.5, "#05070e"); for (const s of [-1, 1]) { g.fillStyle = f ? "#fffbe8" : "#ff5340"; g.beginPath(); g.ellipse(x + s * 1.6, y - 0.1, 0.5, 0.36, 0, 0, 7); g.fill(); glow(x + s * 1.6, y, 2, f ? "#ffe9b8" : "#ff3320", 0.75); } });
  };
  g.save(); g.filter = `blur(${1.9 * K}px)`; city(false); g.restore();
  // Out of focus lights: even discs with a slightly brighter rim
  g.save(); g.globalCompositeOperation = "screen";
  for (let i = 0; i < 34; i++) lights.push([rr(0, 100), 64 - 34 * R() ** 1.6, pick([...WARM, "#ff9a5c", "#8fe0dc", "#a9c4ff"]), rr(1.6, 4), rr(0.1, 0.32)]);
  for (const l of [[3, 84, "#ffb04d", 7.5, 0.2], [92, 86, "#ff5a3c", 6.5, 0.2], [99, 78, "#ffd892", 5, 0.3], [14, 79, "#ffe7b8", 4.4, 0.24], [50, 80, "#ffc66e", 5.2, 0.2], [60, 84, "#8fe0dc", 4, 0.14], [36, 82.5, "#ff5a3c", 4.6, 0.2], [78, 80, "#ffe7b8", 4.2, 0.2], [97, 190, "#ffb04d", 9, 0.07], [88, 197, "#8fe0dc", 7, 0.06], [95, 12, "#a9c4ff", 5, 0.07]]) lights.push(l);
  for (const [x, y, c, r, a] of lights) { const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, c + "b8"); q.addColorStop(0.8, c + "d0"); q.addColorStop(0.93, c); q.addColorStop(1, c + "00"); g.globalAlpha = a; g.fillStyle = q; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
  g.restore();
  const dark = g.createLinearGradient(0, 84, 0, 108); dark.addColorStop(0, "rgba(6,10,22,0)"); dark.addColorStop(1, "rgba(10,16,36,.35)"); g.fillStyle = dark; g.fillRect(0, 84, 100, 116);
  // The lenses: the same street in focus, a touch smaller, as a minus lens shows it
  const sdf = (x, y) => { const px = x * (1 - 0.0045 * y), dx = abs(px) - 18.5 + 12.5, dy = abs(y) - 20 + 12.5; return hypot(max(dx, 0), max(dy, 0)) + min(max(dx, dy), 0) - 12.5; };
  for (const cx of [26, 74]) {
    g.save(); g.beginPath(); for (let i = 0; i < 240; i++) { const a = (i / 240) * 2 * PI; let lo = 5, hi = 30; for (let k = 0; k < 24; k++) { const m = (lo + hi) / 2; if (sdf(m * cos(a), m * sin(a)) < 0.35) lo = m; else hi = m; } g.lineTo(cx + lo * cos(a), 52 + lo * sin(a)); } g.closePath(); g.clip();
    g.save(); g.translate(cx, 60); g.scale(0.92, 0.92); g.translate(-cx, -60); sd = 77; city(true); g.restore();
    const q = g.createRadialGradient(cx, 52, 15, cx, 52, 26); q.addColorStop(0, "rgba(4,8,20,0)"); q.addColorStop(1, "rgba(4,8,20,.55)"); g.fillStyle = q; g.fillRect(cx - 25, 25, 50, 55);
    g.globalCompositeOperation = "screen"; g.filter = `blur(${0.5 * K}px)`; g.lineWidth = 1.1; g.strokeStyle = "rgba(120,235,205,.2)"; g.beginPath(); g.arc(cx + 2, 54, 19.6, PI * 1.08, PI * 1.4); g.stroke(); g.strokeStyle = "rgba(190,130,255,.2)"; g.beginPath(); g.arc(cx - 1, 50, 18.4, PI * 0.08, PI * 0.3); g.stroke();
    g.restore();
  }
}

const LOOK = `#define TOP 12.
#define REACH 40.
#define LSOFT .2
const vec3 LDIR=normalize(vec3(-.5,-.75,.8)),LCOL=vec3(.95,.95,1.05);
vec3 env(vec3 d,float r){ float sky=smoothstep(.5+.4*r,.2,length(d.xy-vec2(-.35,-.6))),street=smoothstep(.5+.4*r,.1,abs(d.y-.62))*(.55+.45*sin(d.x*17.)*(1.-r)); return vec3(.13,.15,.24)+sky*vec3(1.1,1.2,1.45)+street*vec3(1.35,.8,.38); }
`;
const back = `void surf(vec2 p){ H=0.;R=1.;K=1.;C=vec3(0);E=pow(tx(p).rgb,vec3(2.2)); }`;
const frame = `
float lens(vec2 q){ q.x*=1.-.0045*q.y; return bx(q,vec2(18.5,20.),12.5); }
float smn(float a,float b,float k){ float h=max(k-abs(a-b),0.)/k; return min(a,b)-h*h*k*.25; }
void surf(vec2 p){
  vec2 q=vec2(abs(p.x-50.)-24.,p.y-52.); float L=lens(q),o=L-2.5-1.1*ss(-4.,-19.,q.y);
  float br=seg(vec2(abs(p.x-50.),p.y),vec2(0,40.6),vec2(5.,43.))-2.1; o=smn(o,br,3.); float en=bx(q-vec2(20.4,-12.4),vec2(3.2,3.1),1.2); o=smn(o,en,2.);
  float d=max(o,-L);
  // nose pads
  vec2 n=(vec2(abs(p.x-50.),p.y)-vec2(4.1,56.))*rot(-.28); float np=length(n/vec2(1.2,3.6))-1.;
  if(np<0.&&d>0.){ H=1.6+.9*sqrt(-np); R=.12; C=vec3(.5,.42,.34); E=E*.55; }
  if(d<0.){ H=2.4+1.7*bev(d,1.5); vec2 w=p+3.*vec2(fbm(p*.16+4.),fbm(p*.16+9.)); float t=ss(.4,.66,fbm(w*vec2(.2,.26)+1.)),s=ss(.5,.62,fbm(w*.5+20.));
    C=mix(mix(hx(0x2a1009),hx(0x6e2c10),s*.7),mix(hx(0x98500f),hx(0xcf8430),s),t); R=.14; E=C*C*vec3(.1,.07,.04)*t;
    vec2 v=q-vec2(20.6,-12.4); float pin=min(length(v-vec2(0,-1.)),length(v-vec2(0,1.)))-.55; if(pin<0.){ C=vec3(.86,.85,.82);K=1.;R=.2;H+=.2*bev(pin,.3);E=vec3(0); } }
}`;
await relief("go-chashma", [back, frame], { draw, look: LOOK, quality: 82 });
