// Art of the eCard "Kamalini": neon lines draw a mother in a sari, one hand on her belly, seated in a lotus of light.
//   node scripts/render/babycard/bs-kamalini.mjs [scale=2] [out=public/templates/babycard/bs-kamalini/scene.webp]
import { fileURLToPath } from "node:url";
import { draw } from "./bs-jasud.mjs";

function scene(E, scale) {
  const { curve, rnd } = E;
  const W = 1080 * scale, H = W * 2, k = W / 100, cv = new OffscreenCanvas(W, H), g = cv.getContext("2d", { willReadFrequently: true });
  g.scale(k, k); g.lineCap = g.lineJoin = "round";
  // Night: deep plum with a warm breath of light behind her and haze over water.
  g.fillStyle = "#22031a"; g.fillRect(0, 0, 100, 200);
  const glow = (x, y, r, c, a) => { const q = g.createRadialGradient(x, y, 0, x, y, r); for (let i = 0; i <= 8; i++) q.addColorStop(i / 8, `rgba(${c},${a * Math.pow(1 - i / 8, 2.2)})`); g.fillStyle = q; g.fillRect(0, 0, 100, 200); };
  glow(56, 54, 80, "140,18,86", 0.6); glow(56, 104, 46, "190,40,110", 0.3);
  const T = ([x, y]) => [56.5 + (x - 50) * 0.57, 6 + (y - 25) * 0.57];
  const hand = (p, n = 24) => curve(p.map(T), n);
  // Head: throat, face looking down, crown, knot of hair.
  const C = [[47.6, 61.3], [44.4, 62.9], [41.2, 63.4], [38.8, 62.2], [37.9, 60.2], [38, 58.5], [36.9, 57.5], [36.6, 56.3], [37.3, 55.4], [36.4, 54.9], [36.1, 54], [37, 52.9], [36.9, 52.1], [35.1, 51.5], [34.6, 50.4], [35.9, 48.6], [37.9, 45.2], [38.8, 42.6], [38.4, 39.4], [39.6, 34.2], [43.6, 29.2], [50.5, 26.6], [58.5, 27.8], [64.6, 32.6], [67.4, 38.6]], D = [[72.6, 37.8], [77, 41.6], [77.6, 47.4], [74, 52.2], [68.6, 52.6], [65.4, 48.8], [66.6, 44.2], [70.6, 42.9], [73.4, 45.8], [71.8, 48.8]], head = hand([[48.5, 75], [49.9, 70], [50.3, 65], [49.4, 60.8], ...C, ...D]);
  // Body, in profile to the left: bust, rounded belly, lap; then the nape, the hollow of the back and the hip.
  const front = hand([[48.5, 75], [44, 80], [37.6, 87], [32.6, 94.6], [31.6, 101], [34, 106.6], [32.8, 111], [26.4, 117], [20, 125], [17, 135], [18.4, 145.5], [24.4, 154.5], [31.6, 160], [31, 166], [25, 172], [20, 180], [18, 190]]);
  const back = hand([[65.6, 50.6], [62.6, 55.4], [61, 61.4], [61.4, 67.4], [65, 72.4], [70.4, 78], [74.6, 88], [75.4, 100], [72.6, 112], [70.6, 122], [72.4, 133], [77.4, 145], [80.4, 158], [80, 172], [78, 190]]);
  // Near arm: shoulder, elbow, and the hand lying on the belly.
  const armBack = [[59.4, 77.4], [65.4, 80], [68.6, 87], [69.4, 98], [69.4, 110], [67.4, 119.5], [61, 126], [51.4, 130.6], [42.4, 134.4], [36.4, 137.4]], palm = [[30.6, 139.6], [25.4, 140], [22.6, 138.2], [24, 136.4], [28, 135.6], [24, 134.6], [22.4, 132.8], [24.4, 131.2], [28.8, 131.2], [26, 129], [27.4, 127.2], [32, 127.4], [37.4, 126.4]], armFront = [[44, 122.4], [51.6, 117.4], [56, 111], [56.4, 101], [54.6, 91.6]];
  const arm = hand([...armBack, ...palm, ...armFront]), sleeve = hand([[55.6, 99.6], [62, 102.2], [69.4, 100.6]]), sleeve2 = hand([[55.9, 101.8], [62, 104.4], [69.4, 102.8]]);
  const bangles = [0, 1, 2].map((i) => hand([[41.4 + i * 2.3, 123.8 - i * 1.4], [43.6 + i * 2.3, 128.4 - i * 1.1], [43.4 + i * 2.3, 134 - i * 1]]));
  // The sari: its pallu crosses the bust to the near shoulder and falls behind her; folds run round the belly and over the lap.
  const pallu = [[[33.6, 108.6], [40.4, 101], [47, 91], [53.4, 82.4], [60, 77.2]], [[32.2, 98], [39, 91.4], [47.4, 83.4], [57.6, 76.4]]].map((q) => hand(q));
  const folds = [[[33, 104.6], [40, 97.6], [47, 88.6], [55.4, 80]], [[32, 101.4], [39.4, 94.6], [47, 86.2], [56.6, 78]], [[72, 118], [60, 131], [47, 141.6], [33, 147.6], [19.4, 147]], [[73, 131], [62, 142], [49, 150.6], [36, 154.4], [25.4, 154.6]], [[77.4, 145], [66, 153], [52, 159.6], [40, 161.6], [31.6, 160]], [[79.6, 158], [64, 166], [46, 170.6], [30, 172]], [[80, 170], [62, 178], [42, 182], [24, 184]]].map((q) => hand(q));
  const fall = [[[61, 77], [70, 78.6], [78.4, 87], [83, 101], [84, 117], [87, 133], [91, 148], [91.6, 164], [87, 192]], [[66, 77.6], [74.6, 83], [79.4, 95], [80.4, 112], [82, 129], [85.4, 147], [86, 168], [83, 190]]].map((q) => hand(q));
  const sweep = [[[42.6, 30.6], [45.2, 36.6], [50.4, 42.4], [57.6, 47.4], [65.6, 49.6]], [[46.6, 28], [50, 33.4], [56, 39.4], [65.2, 45]], [[52, 26.6], [56, 31], [61, 35.6], [67, 40.4]]].map((q) => hand(q, 16));
  // The lotus: every petal leaves the heart of the flower and returns to it.
  const [cx, cy] = [56, 117], petals = [[78, 33, 5.2], [57, 32, 6.8], [34, 31, 7.6], [12, 30, 7.6], [-12, 30, 7.6], [-34, 31, 7.6], [-57, 32, 6.8], [-78, 33, 5.2]];
  const petal = ([deg, L, w]) => { const a = (deg * Math.PI) / 180, b = deg > 0 ? 1 : -1, bow = Math.abs(deg) / 78; return Array.from({ length: 61 }, (_, i) => { const t = i / 60, up = t < 0.5 ? t * 2 : 2 - t * 2, side = t < 0.5 ? 1 : -1, W = w * Math.pow(Math.sin(Math.PI * Math.pow(up, 1.15)), 0.9), r = up * L, tilt = a - b * bow * 0.42 * up * up; return [cx + Math.sin(tilt) * r + Math.cos(tilt) * W * side, cy - 2 - Math.cos(tilt) * r * 0.78 + Math.sin(tilt) * W * side * 0.9]; }); };
  const P = petals.map(petal);
  const tail = curve([[cx, cy - 2], [47, 118.6], [33, 120.4], [18, 119], [6, 120.6], [-6, 119.5]], 24);
  const tail2 = curve([[cx, cy - 2], [65, 118.4], [78, 120.6], [91, 118.8], [106, 120]], 24);
  // Soft colour inside the line, as if the light had filled the glass.
  const fill = (p, stops, a) => { g.save(); g.globalCompositeOperation = "lighter"; g.globalAlpha = a; const q = g.createLinearGradient(...stops[0], ...stops[1]); stops[2].forEach((c, i, l) => q.addColorStop(i / (l.length - 1), c)); g.fillStyle = q; E.trace(g, p, true); g.fill(); g.restore(); };
  /** Draws only outside these shapes, so a line passes behind the arm and the petals. */
  const behind = (shapes, fn) => { g.save(); for (const q of shapes) { g.beginPath(); g.rect(-5, -5, 110, 210); q.forEach((c, i) => (i ? g.lineTo(c[0], c[1]) : g.moveTo(c[0], c[1]))); g.closePath(); g.clip("evenodd"); } fn(); g.restore(); };
  const tone = ["rgba(240,90,150,.42)", "rgba(206,40,120,.30)", "rgba(130,10,80,.10)"], a0 = T([40, 30]), b0 = T([70, 185]);
  behind(P, () => { fill([...head.slice(0, -5 * 24), ...back, ...[...front].reverse()], [a0, b0, tone], 0.8); fill([...fall[0], ...[...back.slice(4 * 24)].reverse()], [a0, b0, tone], 0.55); fill([...pallu[0], ...[...pallu[1]].reverse()], [a0, b0, tone], 0.7); fill(arm, [a0, b0, tone], 0.6); });
  P.forEach((p, i) => { const t = p[30]; fill(p, [[cx, cy], t, ["rgba(250,190,110,.30)", "rgba(226,50,130,.30)", "rgba(255,150,196,.46)"]], 0.8);
    g.save(); E.trace(g, p, true); g.clip(); for (let v = -4; v <= 4; v++) { const e = curve([[cx, cy - 2], [(cx + t[0]) / 2 + v * 1.5 * Math.cos((petals[i][0] * Math.PI) / 180), (cy + t[1]) / 2 + v * 1.3 * Math.sin((petals[i][0] * Math.PI) / 180)], t], 14); E.trace(g, e); g.strokeStyle = "rgba(255,190,220,.17)"; g.lineWidth = 0.14; g.stroke(); } g.restore(); });
  const stroke = (p, w, col, blur, glowCol, a = 1) => { g.save(); g.globalCompositeOperation = "lighter"; g.globalAlpha = a; g.shadowBlur = blur * k; g.shadowColor = glowCol; g.strokeStyle = col; g.lineWidth = w; E.trace(g, p); g.stroke(); g.restore(); };
  const light = (p, w = 0.42, warm = 0) => { stroke(p, w * 2.6, "rgba(240,90,160,.13)", 5, warm ? "rgba(255,170,90,.8)" : "rgba(255,80,160,.85)"); stroke(p, w * 1.5, warm ? "rgba(244,190,110,.35)" : "rgba(250,140,186,.35)", 1.4, "rgba(255,130,180,.9)"); stroke(p, w, warm ? "#fff0cf" : "#ffeaf2", 0.4, "rgba(255,225,200,1)"); };
  light(head); sweep.forEach((q, i) => light(q, 0.24 - i * 0.04));
  behind([...P, arm], () => { light(front); light(back.slice(0, 5 * 24)); light(back.slice(5 * 24), 0.3); pallu.forEach((q) => light(q, 0.32, 1)); folds.forEach((q) => light(q, 0.13)); fall.forEach((q, i) => light(q, i ? 0.18 : 0.36)); });
  light(arm, 0.4); [sleeve, sleeve2].forEach((q) => light(q, 0.22, 1)); bangles.forEach((q) => light(q, 0.24, 1));
  P.forEach((p) => light(p, 0.36)); light(tail, 0.34); light(tail2, 0.34);
  // Stamens of gold light, sparks along the line, motes in the air.
  const spark = (x, y, r, a = 1) => { g.save(); g.globalCompositeOperation = "lighter"; const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, `rgba(255,246,220,${a})`); q.addColorStop(0.16, `rgba(250,200,110,${a * 0.75})`); q.addColorStop(1, "rgba(240,120,90,0)"); g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2); g.restore(); };
  for (let i = 0; i < 15; i++) { const a = -0.9 + (i / 14) * 1.8, r = 8 + (i % 3) * 1.6, e = [cx + Math.sin(a) * r, cy - 2 - Math.cos(a) * r * 0.8]; light(curve([[cx, cy - 2], [cx + Math.sin(a * 0.7) * r * 0.55, cy - 2 - Math.cos(a) * r * 0.48], e], 10), 0.16, 1); spark(...e, 1.1); }
  spark(...T([40.9, 40.4]), 0.9); const [ex, ey] = T([52.5, 53.5]); for (let i = 0; i < 4; i++) spark(ex, ey + i * 0.8, 1.05 - i * 0.1); // brow mark and ear drop
  for (let i = 0; i < 120; i++) { const x = rnd(0, 100), y = 8 + Math.pow(rnd(), 1.1) * 112; spark(x, y, rnd(0.25, 0.9), rnd(0.15, 0.6)); }
  g.save(); g.globalCompositeOperation = "lighter"; for (let i = 0; i < 26; i++) { const y = 120.5 + i * 0.42, w = rnd(4, 26) * (1 - i / 34), x = 56 + rnd(-22, 22); g.strokeStyle = `rgba(250,130,180,${0.2 * (1 - i / 26)})`; g.lineWidth = 0.2; E.trace(g, curve([[x - w / 2, y], [x, y + 0.25], [x + w / 2, y]], 8)); g.stroke(); } g.restore();
  return cv;
}
if (process.argv[1] === fileURLToPath(import.meta.url)) await draw("bs-kamalini", scene);
