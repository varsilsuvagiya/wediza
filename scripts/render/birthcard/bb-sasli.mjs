// Art of the birth card "Sasli": a meadow with two rabbits above, soil with roots and pebbles below, the sleeping kit and two small things for the burrow.
// Gouache: every shape is a flat colour, then a few hundred short dry strokes in lighter and darker mixes. The rooms are drawn live in card.tsx.
//   node scripts/render/birthcard/bb-sasli.mjs [out folder] [bg|kit|carrots|lamp] [width]
import { paint } from "./bb-pagla.kit.mjs";
const dir = process.argv[2] ?? "public/templates/birthcard/bb-sasli", only = process.argv[3], W = Number(process.argv[4] ?? 1080);

/** Brushwork shared by all four pictures; sent to the page as text. */
function brush(g, K) {
  const { rr, noise } = K, { cos, sin } = Math;
  const hex = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)), mix = (a, b, t) => { const p = hex(a), q = hex(b); return "#" + p.map((v, i) => Math.round(v + (q[i] - v) * t).toString(16).padStart(2, "0")).join(""); };
  /** path(): builds the shape. box: [x, y, w, h]. dir(x, y): angle of the strokes. tone(x, y): -1 dark … 1 light. */
  const daub = (path, [x, y, w, h], [dark, mid, light], { n = 500, len = 1.6, wd = 0.28, dir = () => 0, tone = () => 0, a = 0.5, wild = 0.35 } = {}) => {
    g.save(); g.beginPath(); path(); g.fillStyle = mid; g.fill(); g.clip(); g.lineCap = "round";
    for (let i = 0; i < n; i++) { const px = x + rr(0, w), py = y + rr(0, h), t = tone(px, py) + rr(-wild, wild) + (noise(px * 0.5, py * 0.5) - 0.5) * 0.6, d = dir(px, py) + rr(-0.3, 0.3), l = len * rr(0.5, 1.3); g.strokeStyle = t > 0 ? mix(mid, light, Math.min(1, t)) : mix(mid, dark, Math.min(1, -t)); g.globalAlpha = a * rr(0.5, 1); g.lineWidth = wd * rr(0.5, 1.5); g.beginPath(); g.moveTo(px, py); g.quadraticCurveTo(px + cos(d) * l * 0.5 + rr(-0.1, 0.1), py + sin(d) * l * 0.5 + rr(-0.1, 0.1), px + cos(d + 0.12) * l, py + sin(d + 0.12) * l); g.stroke(); }
    g.restore();
  };
  const oval = (x, y, a, b, r = 0) => () => g.ellipse(x, y, a, b, r, 0, 7);
  const paper = (amount = 0.07) => K.grain(g, amount, (x, y) => 1 + 0.07 * (K.fbm(x * 0.02, y * 0.02) - 0.5) + 0.05 * (noise(x * 0.5, y * 0.5) - 0.5));
  return { daub, oval, mix, paper };
}

const bg = `async function(g, K, W) {
  const { rr, noise, fbm } = K, { sin, cos, PI } = Math, { daub, oval, mix, paper } = (${brush})(g, K);
  // sky and far meadow
  const s = g.createLinearGradient(0, 0, 0, 46); s.addColorStop(0, "#f4dfc0"); s.addColorStop(1, "#fbf1dc"); g.fillStyle = s; g.fillRect(0, 0, 100, 60);
  daub(() => g.rect(0, 0, 100, 50), [-4, 0, 104, 46], ["#eacfa8", "#f8e9cf", "#fffaf0"], { n: 900, len: 9, wd: 1.1, a: 0.3, tone: (x, y) => 0.2 * sin(x * 0.07 + y * 0.2) });
  g.fillStyle = "#fff7e4"; g.beginPath(); g.arc(52, 13, 6, 0, 7); g.fill();
  const land = (f, c, o) => daub(() => { g.moveTo(-1, 60); for (let x = -1; x <= 101; x++) g.lineTo(x, f(x)); g.lineTo(101, 60); g.closePath(); }, [-2, 18, 104, 34], c, { n: 1500, len: 2.6, wd: 0.5, a: 0.5, ...o });
  land((x) => 31 - 5.5 * sin(x * 0.045 + 0.4) - sin(x * 0.17), ["#a9bd8c", "#bccb9d", "#d6dcb2"], { dir: () => -0.15 });
  for (const [x, y, r] of [[8, 25, 4.6], [14.5, 26.5, 3.4], [92, 31, 4.4], [85.6, 32.4, 3]]) { g.fillStyle = "#7a6148"; g.fillRect(x - 0.35, y, 0.7, r * 1.9); daub(() => { g.ellipse(x, y - r * 0.35, r * 0.86, r * 1.1, 0, 0, 7); }, [x - r, y - r * 1.6, 2 * r, 2.6 * r], ["#6d8d58", "#8aa76c", "#b3c68a"], { n: 220, len: 0.9, wd: 0.5, a: 0.7, dir: () => 1.2, tone: (a, b) => (x - a + y - b) / r * 0.5 }); }
  land((x) => 38.5 - 2.6 * sin(x * 0.05 + 3.6), ["#7f9f5c", "#98b56f", "#bfd090"], { n: 1700, dir: () => -PI / 2 });
  // soil: layers that follow the ground, pebbles, roots
  const top = (x) => 47.5 - 1.7 * sin(x * 0.062 + 1.1) + 0.4 * sin(x * 0.4);
  daub(() => { g.moveTo(-1, 201); for (let x = -1; x <= 101; x++) g.lineTo(x, top(x)); g.lineTo(101, 201); g.closePath(); }, [-3, 44, 106, 157], ["#a67a4c", "#cfae80", "#e2c79d"], { n: 5200, len: 5, wd: 0.7, a: 0.34, dir: (x, y) => 0.05 * sin(x * 0.06 + 1), tone: (x, y) => 0.5 * sin(y * 0.32 + 1.4 * sin(x * 0.05) + 3 * fbm(x * 0.03, y * 0.03)) - 0.35 * Math.max(0, 1 - (y - 46) / 14) });
  for (let i = 0; i < 250; i++) { const x = rr(0, 100), y = rr(56, 199), r = rr(0.25, 1) * (i % 9 ? 0.8 : 1.9), a = rr(-0.4, 0.4), t = Math.floor(noise(i * 7.3, 3.1) * 3.99); g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = "rgba(96,62,32,.45)"; g.beginPath(); g.ellipse(0.12, 0.2, r * 1.25, r * 0.8, 0, 0, 7); g.fill(); g.fillStyle = ["#b98e5f", "#e6d3b2", "#b26a4a", "#d3b78d"][t]; g.beginPath(); g.ellipse(0, 0, r * 1.2, r * 0.75, 0, 0, 7); g.fill(); g.fillStyle = "rgba(255,248,230,.4)"; g.beginPath(); g.ellipse(-r * 0.3, -r * 0.25, r * 0.5, r * 0.2, 0, 0, 7); g.fill(); g.restore(); }
  const root = (x, y, a, w, n) => { for (let i = 0; i < n; i++) { const t = 1 - i / n, q = a + 0.9 * (noise(x * 0.25 + 50, y * 0.25) - 0.5); const nx = x + cos(q) * 0.7, ny = y + sin(q) * 0.7; g.lineCap = "round"; g.strokeStyle = "#8d6138"; g.lineWidth = w * t + 0.08; g.beginPath(); g.moveTo(x, y); g.lineTo(nx, ny); g.stroke(); g.strokeStyle = "rgba(240,214,170,.55)"; g.lineWidth = w * t * 0.3; g.beginPath(); g.moveTo(x - 0.1, y - 0.12); g.lineTo(nx - 0.1, ny - 0.12); g.stroke(); x = nx; y = ny; if (w > 0.3 && i % 9 === 6) root(x, y, a + (i % 2 ? 0.8 : -0.8), w * t * 0.5, Math.round((n - i) * 0.55)); } };
  for (const [x, a, w, n] of [[3, 1.5, 0.9, 44], [10, 1.2, 0.5, 20], [96, 1.66, 1, 52], [89, 1.9, 0.5, 20], [24, 1.6, 0.35, 12], [70, 1.5, 0.4, 13], [34, 1.7, 0.3, 9]]) root(x, top(x) + 1, a, w, n);
  // turf
  daub(() => { g.moveTo(-1, 37); for (let x = -1; x <= 101; x++) g.lineTo(x, 40.5 - 1.2 * sin(x * 0.06 + 1)); for (let x = 101; x >= -1; x -= 0.5) g.lineTo(x, top(x) + 1.2 + 0.9 * noise(x * 0.9, 4)); g.closePath(); }, [-1, 37, 102, 14], ["#4f6d35", "#7c9c52", "#aac476"], { n: 2600, len: 1.9, wd: 0.26, a: 0.7, dir: () => -PI / 2, tone: (x, y) => (45 - y) * 0.14 });
  // rabbits. local units: ground at y = 0, nose to the right
  const coat = ["#6e3320", "#a9603f", "#dba176"], coat2 = ["#5b4230", "#927055", "#cdb08e"], fur = (c, o) => ({ n: 420, len: 1.3, wd: 0.16, a: 0.62, ...o });
  const ear = (x, y, r, l, c) => { daub(oval(x, y, 1.5, l, r), [x - 4, y - l, 8, 2 * l], c, fur(c, { n: 130, dir: () => r - PI / 2, tone: (a) => (x - a) * 0.3 })); daub(oval(x + 0.25, y + 0.5, 0.75, l * 0.74, r), [x - 2, y - l, 4, 2 * l], ["#c98a74", "#e3ab94", "#f5cdb8"], { n: 40, wd: 0.16, dir: () => r - PI / 2 }); };
  const face = (x, y, c) => { daub(oval(x, y, 4.5, 3.8, 0.16), [x - 5, y - 4, 10, 8], c, fur(c, { n: 300, dir: (a, b) => PI + 0.08 * (b - y), tone: (a, b) => (y - b) * 0.24 })); daub(oval(x + 3.3, y + 1.1, 2.1, 1.7, 0.1), [x + 1, y - 1, 5, 4], [c[1], "#ecd0ae", "#fff2dd"], { n: 90, len: 0.8, wd: 0.14, dir: () => PI }); g.fillStyle = "#7d3b35"; g.beginPath(); g.ellipse(x + 5.1, y + 0.5, 0.48, 0.36, 0.3, 0, 7); g.fill(); g.fillStyle = "#f3dcc0"; g.beginPath(); g.ellipse(x + 1.2, y - 0.7, 1.05, 1.15, 0, 0, 7); g.fill(); g.fillStyle = "#24160f"; g.beginPath(); g.ellipse(x + 1.3, y - 0.7, 0.68, 0.84, 0, 0, 7); g.fill(); g.fillStyle = "#fff"; g.beginPath(); g.arc(x + 1.1, y - 1.05, 0.22, 0, 7); g.fill(); g.strokeStyle = "rgba(80,50,30,.5)"; g.lineWidth = 0.07; for (const q of [-0.16, 0.05, 0.25]) { g.beginPath(); g.moveTo(x + 4, y + 1.2); g.quadraticCurveTo(x + 6, y + 1 + q * 3, x + 7.4, y + 1.4 + q * 7); g.stroke(); } };
  const shade = (w) => { g.fillStyle = "rgba(52,74,30,.5)"; g.beginPath(); g.ellipse(1.5, 0.3, w, 1.3, 0, 0, 7); g.fill(); };
  const sit = (c) => { shade(13); daub(oval(-11.4, -4.2, 2.7, 2.6), [-15, -7, 6, 6], ["#d8bd9b", "#f2e0c6", "#fffdf6"], { n: 90, len: 0.9, wd: 0.2, dir: () => 2.4 }); ear(2.6, -26, -0.34, 6.2, c);
    daub(() => { g.moveTo(-8.6, 0); g.bezierCurveTo(-13.6, -4, -12, -13.4, -5, -15.4); g.bezierCurveTo(-1, -16.8, 1.4, -19, 4, -19.4); g.bezierCurveTo(9.6, -17, 7.6, -6, 7.4, 0); g.closePath(); }, [-13, -20, 22, 20], c, fur(c, { n: 1000, dir: (x, y) => 2.5 + 0.05 * x, tone: (x, y) => (-9 - y - x * 0.35) * 0.1 }));
    daub(oval(5.6, -9, 1.9, 5.4, 0.06), [3, -15, 7, 13], [c[1], "#e9cba6", "#fbeeda"], { n: 120, len: 1.2, wd: 0.18, dir: () => 1.5 });
    daub(oval(-4.8, -5.2, 6, 5.3, -0.2), [-11, -11, 13, 11], c, fur(c, { n: 420, dir: (x, y) => Math.atan2(y + 5.2, x + 4.8) + 1.7, tone: (x, y) => (-5.4 - y) * 0.16 + 0.06 })); daub(oval(0, -0.9, 5, 1.25), [-5, -2.4, 10, 3], c, fur(c, { n: 90, tone: () => 0.5 })); daub(oval(7.4, -1, 2.1, 1.1), [5, -2.4, 5, 3], c, fur(c, { n: 50, tone: () => 0.5 })); ear(5.4, -26.8, -0.06, 6.4, c); face(6.8, -18.4, c); };
  const stand = (c) => { shade(8); daub(oval(-6, -3, 2.3, 2.2), [-9, -6, 6, 6], ["#d8bd9b", "#f2e0c6", "#fffdf6"], { n: 70, len: 0.9, wd: 0.2, dir: () => 2.4 }); ear(-1, -34, -0.22, 6.6, c); daub(() => { g.moveTo(-6, 0); g.bezierCurveTo(-9.6, -8, -7, -20, -2, -27.5); g.lineTo(4.4, -24); g.bezierCurveTo(7, -16, 6.4, -6, 5, 0); g.closePath(); }, [-9, -28, 16, 28], c, fur(c, { n: 900, dir: () => 1.75, tone: (x) => -0.12 * (x + 1) })); daub(oval(2.6, -12, 2.9, 9), [-1, -21, 7, 19], [c[1], "#e9cba6", "#fbeeda"], { n: 200, len: 1.2, wd: 0.18, dir: () => 1.5 }); daub(oval(-2.6, -4.6, 4.6, 4.6), [-7, -9, 9, 9], c, fur(c, { n: 220, dir: () => 2, tone: (x, y) => (-5 - y) * 0.2 })); daub(oval(2, -0.9, 5, 1.3), [-3, -2.4, 10, 3], c, fur(c, { n: 80, tone: () => 0.5 })); for (const d of [0, 1.7]) daub(oval(4.2 + d * 0.5, -15.4 + d, 2.9, 1.15, 0.5), [1, -18, 8, 7], c, fur(c, { n: 60, tone: () => 0.35 - d * 0.1 })); ear(2, -34.6, 0.08, 6.6, c); face(2.4, -26.6, c); };
  g.save(); g.translate(23, 46.4); g.scale(0.96, 0.96); sit(coat); g.restore(); g.save(); g.translate(76.5, 46); g.scale(-0.9, 0.9); stand(coat2); g.restore();
  // grass blades, clover and field flowers in front
  const blade = (x, y, h, c) => { const b = rr(-0.9, 0.9); g.fillStyle = c; g.beginPath(); g.moveTo(x - 0.22, y); g.quadraticCurveTo(x + b * 0.2, y - h * 0.6, x + b, y - h); g.quadraticCurveTo(x + b * 0.3 + 0.25, y - h * 0.5, x + 0.25, y); g.fill(); };
  for (let i = 0; i < 520; i++) { const x = rr(-1, 101); if (x > 43 && x < 57) continue; const y = top(x) + rr(-3.4, 0.9); blade(x, y, rr(1.2, 3.6), mix("#5a7a3b", "#a9c474", rr(0, 1))); }
  const flower = (x, h, c, r) => { const y = top(x) + 0.3; g.strokeStyle = "#5a7a3b"; g.lineWidth = 0.24; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 0.6, y - h * 0.5, x, y - h); g.stroke(); for (let i = 0; i < 7; i++) { const a = i / 7 * 2 * PI; g.fillStyle = i % 2 ? c : mix(c, "#ffffff", 0.3); g.beginPath(); g.ellipse(x + cos(a) * r * 0.6, y - h + sin(a) * r * 0.5, r * 0.55, r * 0.32, a, 0, 7); g.fill(); } g.fillStyle = "#e5a93a"; g.beginPath(); g.arc(x, y - h, r * 0.34, 0, 7); g.fill(); };
  for (const [x, h, c, r] of [[3, 7, "#d9694d", 1.3], [6.2, 5, "#fff6e6", 1.1], [40, 4, "#fff6e6", 1], [61, 5.4, "#d9694d", 1.2], [64, 3.6, "#fff6e6", 0.9], [91, 6, "#fff6e6", 1.2], [95, 8, "#d9694d", 1.4], [97.4, 4.4, "#eebc6a", 1]]) flower(x, h, c, r);
  const clover = (x, h) => { const y = top(x) + 0.5; g.strokeStyle = "#4f6d35"; g.lineWidth = 0.2; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y - h); g.stroke(); for (const a of [-PI / 2, 0.45, PI - 0.45]) { g.fillStyle = a < 0 ? "#86a862" : "#6f9350"; g.beginPath(); g.ellipse(x + cos(a) * 0.8, y - h + sin(a) * 0.7, 0.9, 0.72, a, 0, 7); g.fill(); } }; for (const [x, h] of [[9, 2.6], [11, 1.8], [36.4, 2.4], [38, 1.6], [58.6, 2], [67, 2.2], [87, 2.6], [89, 1.7]]) clover(x, h);
  paper(0.07);
}`;
/** The kit asleep in its nest, 100 x 70. */
const kit = `async function(g, K) {
  const { rr } = K, { sin, cos, PI } = Math, { daub, oval, mix, paper } = (${brush})(g, K), c = ["#8a4a30", "#c27d57", "#efc39c"];
  g.fillStyle = "rgba(120,80,40,.28)"; g.beginPath(); g.ellipse(50, 61, 45, 6, 0, 0, 7); g.fill();
  const straw = (n, y0, y1, s) => { for (let i = 0; i < n; i++) { const a = rr(0, 2 * PI), x = 50 + cos(a) * rr(0.55, 1) * 42, y = (y0 + y1) / 2 + sin(a) * (y1 - y0) / 2, d = rr(-0.45, 0.45) + sin(a) * cos(a) * -0.5, l = rr(5, 12); g.strokeStyle = mix(rr(0, 1) > 0.5 ? "#a9803f" : "#d9b266", "#f3dc9f", rr(0, 1)); g.lineWidth = rr(0.35, 0.95) * s; g.lineCap = "round"; g.beginPath(); g.moveTo(x - cos(d) * l, y - sin(d) * l); g.quadraticCurveTo(x, y + rr(-1.4, 1.4), x + cos(d) * l, y + sin(d) * l); g.stroke(); } };
  straw(260, 46, 60, 1);
  const f = (o) => ({ n: 900, len: 3.4, wd: 0.42, a: 0.6, ...o });
  daub(oval(84, 46, 6, 5.6), [77, 39, 14, 14], ["#d8bd9b", "#f5e6cf", "#ffffff"], { n: 130, len: 2, wd: 0.5, dir: () => 0.4 });
  daub(() => { g.moveTo(26, 56); g.bezierCurveTo(26, 34, 40, 21, 58, 21); g.bezierCurveTo(78, 21, 88, 36, 85, 56); g.closePath(); }, [24, 20, 64, 38], c, f({ n: 2200, dir: (x, y) => 0.25 + (x - 50) * 0.022, tone: (x, y) => (33 - y) * 0.05 - (x - 50) * 0.004 }));
  daub(oval(28, 47, 15.5, 11.6, -0.1), [11, 34, 34, 26], c, f({ n: 1000, dir: (x, y) => -0.35 + (y - 47) * 0.05, tone: (x, y) => (46 - y) * 0.075 }));
  daub(oval(17, 51, 7, 5.4), [9, 45, 16, 12], [c[1], "#f0d5b4", "#fff4e0"], { n: 220, len: 2, wd: 0.4, dir: () => -0.1 });
  for (const [x, y, r] of [[46, 31.5, 0.2], [48, 37.5, 0.34]]) { daub(oval(x, y, 15, 4, r), [x - 16, y - 9, 32, 18], c, f({ n: 420, dir: () => r, tone: (a, b) => (y - b + (a - x) * r) * 0.14 + 0.1 })); daub(oval(x + 1, y + 0.9, 11, 2, r), [x - 13, y - 6, 28, 13], ["#d2917a", "#e8b5a0", "#f8d6c4"], { n: 120, len: 3, wd: 0.4, dir: () => r }); }
  g.strokeStyle = "#4a2416"; g.lineWidth = 0.9; g.lineCap = "round"; g.beginPath(); g.moveTo(21.4, 45.6); g.quadraticCurveTo(25, 49, 29, 46.4); g.stroke(); for (const [a, b] of [[22.6, 47.4], [25, 48.2], [27.3, 47.9]]) { g.lineWidth = 0.4; g.beginPath(); g.moveTo(a, b); g.lineTo(a - 0.7, b + 1.3); g.stroke(); }
  g.fillStyle = "#9a4a40"; g.beginPath(); g.ellipse(11.4, 49.4, 1.5, 1.1, 0.2, 0, 7); g.fill(); g.strokeStyle = "rgba(90,45,30,.7)"; g.lineWidth = 0.45; g.beginPath(); g.moveTo(11.8, 50.6); g.quadraticCurveTo(13, 53.4, 16.4, 53); g.stroke();
  g.fillStyle = "rgba(226,120,92,.34)"; g.beginPath(); g.ellipse(24, 52.4, 3.6, 2.2, 0, 0, 7); g.fill();
  // a small quilt over the back
  const quilt = () => { g.moveTo(56, 23); g.bezierCurveTo(68, 17.6, 84, 27, 87.4, 45); g.bezierCurveTo(88, 51, 84, 57, 82, 58); g.bezierCurveTo(74, 54, 68, 57, 61, 55); g.bezierCurveTo(56, 46, 52, 33, 56, 23); g.closePath(); };
  daub(quilt, [46, 17, 44, 42], ["#82351f", "#b65a3c", "#dd8a63"], { n: 1300, len: 2.6, wd: 0.5, a: 0.5, dir: (x) => 0.5 + (x - 60) * 0.02, tone: (x, y) => (37 - y) * 0.045 });
  g.save(); g.beginPath(); quilt(); g.clip();
  for (let i = 0; i < 9; i++) for (let j = 0; j < 9; j++) { const x = 48 + i * 5 + (j % 2) * 2.5, y = 18 + j * 4.6 + 0.02 * (x - 64) ** 2; for (let k = 0; k < 5; k++) { const a = k / 5 * 2 * PI; g.fillStyle = "#f7e3c4"; g.beginPath(); g.arc(x + cos(a) * 0.72, y + sin(a) * 0.72, 0.5, 0, 7); g.fill(); } g.fillStyle = "#e5a93a"; g.beginPath(); g.arc(x, y, 0.42, 0, 7); g.fill(); } g.restore();
  straw(150, 55, 63, 1); paper(0.06);
}`;
/** A bunch of carrots, 100 x 70. */
const carrots = `async function(g, K) {
  const { rr } = K, { sin, cos } = Math, { daub, mix, paper } = (${brush})(g, K);
  g.fillStyle = "rgba(120,80,40,.28)"; g.beginPath(); g.ellipse(52, 60, 40, 5, 0, 0, 7); g.fill();
  const one = (x, y, a, k) => { g.save(); g.translate(x, y); g.rotate(a); g.scale(k, k); for (let i = 0; i < 46; i++) { const t = rr(-0.55, 0.55), l = rr(14, 30); g.strokeStyle = mix("#4f6d35", "#a9c474", rr(0, 1)); g.lineWidth = rr(0.6, 1.3); g.lineCap = "round"; g.beginPath(); g.moveTo(-1, 0); g.quadraticCurveTo(-l * 0.5, sin(t) * 4, -l * cos(t), l * sin(t) * 0.7 - 2); g.stroke(); for (let q = 0.5; q < 1; q += 0.16) { g.beginPath(); g.ellipse(-l * cos(t) * q, l * sin(t) * 0.7 * q - 1.6 * q, 1.5, 0.8, rr(0, 3), 0, 7); g.fillStyle = g.strokeStyle; g.fill(); } }
    daub(() => { g.moveTo(0, -7); g.bezierCurveTo(8, -9, 30, -4, 46, 1); g.bezierCurveTo(30, 6, 8, 9, 0, 7); g.bezierCurveTo(-4, 4, -4, -4, 0, -7); g.closePath(); }, [-4, -9, 52, 18], ["#a34a1c", "#dd7a35", "#f8b36c"], { n: 620, len: 3, wd: 0.6, a: 0.6, dir: () => 0.05, tone: (p, q) => -q * 0.13 }); g.strokeStyle = "rgba(140,60,20,.5)"; g.lineWidth = 0.5; for (let i = 3; i < 40; i += 5) { g.beginPath(); g.moveTo(i, -6 + i * 0.13); g.quadraticCurveTo(i + 1.4, -3, i + 0.6, -0.5); g.stroke(); } g.restore(); };
  one(40, 53, -0.08, 1); one(38, 41, 0.1, 1); one(42, 47, 0.02, 1.05); g.strokeStyle = "#a9533a"; g.lineWidth = 2; g.beginPath(); g.moveTo(40, 33); g.quadraticCurveTo(45, 47, 41, 60); g.stroke(); paper(0.06);
}`;
/** A small lantern, 100 x 190, hangs from the ceiling of the first room. */
const lamp = `async function(g, K) {
  const { daub, paper } = (${brush})(g, K), { PI } = Math;
  const q = g.createRadialGradient(50, 118, 4, 50, 118, 50); q.addColorStop(0, "rgba(255,196,92,.75)"); q.addColorStop(0.5, "rgba(255,196,92,.22)"); q.addColorStop(1, "rgba(255,196,92,0)"); g.fillStyle = q; g.fillRect(0, 60, 100, 120);
  g.strokeStyle = "#6b4226"; g.lineWidth = 3; g.beginPath(); g.moveTo(50, 0); g.lineTo(50, 54); g.stroke(); g.beginPath(); g.ellipse(50, 78, 22, 26, 0, PI, 2 * PI); g.stroke();
  daub(() => { g.moveTo(30, 84); g.lineTo(40, 72); g.lineTo(60, 72); g.lineTo(70, 84); g.closePath(); }, [28, 70, 44, 16], ["#5e2c1a", "#a9533a", "#d88b66"], { n: 120, len: 5, wd: 1.4, tone: (x) => (46 - x) * 0.04 });
  daub(() => g.roundRect(32, 84, 36, 58, 12), [32, 84, 36, 58], ["#e79a3a", "#ffd583", "#fff4cf"], { n: 160, len: 9, wd: 2, dir: () => 1.57, tone: (x, y) => 0.8 - Math.hypot(x - 50, (y - 116) * 0.7) * 0.05 });
  daub(() => { g.moveTo(50, 98); g.bezierCurveTo(60, 112, 58, 124, 50, 126); g.bezierCurveTo(42, 124, 40, 112, 50, 98); g.closePath(); }, [40, 98, 20, 28], ["#f08a2a", "#ffb648", "#ffffff"], { n: 40, len: 5, wd: 1.6, dir: () => 1.57 });
  g.strokeStyle = "#6b4226"; g.lineWidth = 2; for (const x of [32, 68]) { g.beginPath(); g.moveTo(x, 84); g.lineTo(x, 142); g.stroke(); }
  daub(() => g.roundRect(28, 140, 44, 12, 4), [28, 140, 44, 12], ["#5e2c1a", "#a9533a", "#d88b66"], { n: 90, len: 6, wd: 1.6, tone: (x) => (46 - x) * 0.04 }); paper(0.06);
}`;
const jobs = { bg: [bg, { W, quality: 74 }], kit: [kit, { W: 560, H: 392, quality: 78 }], carrots: [carrots, { W: 300, H: 210, quality: 76 }], lamp: [lamp, { W: 130, H: 247, quality: 76 }] };
for (const [name, [draw, o]] of Object.entries(jobs)) if (!only || only === name) await paint("", draw, { ...o, out: `${dir}/${name}.webp` });
