// Art of the grand opening card "Addo": a tea counter in one line weight, a hanging lamp as its only colour.
//   node scripts/render/bizcard/go-addo.mjs [K] [out]
import { paint } from "./go-thali.kit.mjs";

await paint("go-addo", (g) => {
  const INK = "#2a2420", PAPER = "#f6f0e5", AMB = "#f2a71b", TOP = 146;
  let s = 9; const R = () => (s = (s * 16807) % 2147483647) / 2147483647;
  g.fillStyle = PAPER; g.fillRect(0, 0, 100, 200);
  // Light: one flat cone, then the paper grain
  const q = g.createLinearGradient(0, 44, 0, TOP); q.addColorStop(0, "rgba(250,196,84,.50)"); q.addColorStop(1, "rgba(250,206,120,.20)");
  g.fillStyle = q; g.beginPath(); g.moveTo(67.5, 41); g.lineTo(92.5, 41); g.lineTo(113, TOP); g.lineTo(35, TOP); g.fill();
  const line = (w, f, fill) => { g.beginPath(); f(); if (fill) { g.fillStyle = fill; g.fill(); } if (w) { g.strokeStyle = INK; g.lineWidth = w; g.stroke(); } };
  const L = 0.46, T = 0.26; // the two line weights
  const M = (...p) => g.moveTo(...p), N = (...p) => g.lineTo(...p), B = (...p) => g.bezierCurveTo(...p), Q = (...p) => g.quadraticCurveTo(...p);

  // Lamp
  line(L, () => { M(80, 0); N(80, 25); });
  line(L, () => { M(78.2, 29); N(78.2, 26); Q(78.2, 25, 80, 25); Q(81.8, 25, 81.8, 26); N(81.8, 29); g.closePath(); }, PAPER);
  line(L, () => { M(76.6, 29); N(83.4, 29); B(84.5, 33, 91, 35.5, 93, 41); N(67, 41); B(69, 35.5, 75.5, 33, 76.6, 29); }, AMB);
  line(0, () => { M(77.6, 30); B(77, 33.5, 71.2, 36, 69.6, 39.8); N(72, 39.8); B(73.6, 36, 78.4, 34, 79, 30); }, "rgba(255,236,178,.75)");
  line(L, () => { g.arc(80, 41.2, 3.1, 0, Math.PI); }, "#ffe9a8");

  // Counter: a stone top, then planks
  line(L, () => { M(0, TOP); N(100, TOP); }); line(L, () => { M(0, TOP + 3.4); N(100, TOP + 3.4); }); line(T, () => { M(0, TOP + 4.7); N(100, TOP + 4.7); });
  line(T, () => { for (const [x, l] of [[6, 9], [27, 5], [58, 12], [83, 6]]) { M(x, TOP + 1.7); N(x + l, TOP + 1.7); } });
  line(T, () => { for (const x of [3.2, 96.8]) { M(x, TOP + 4.7); N(x, 200); } M(3.2, 195.6); N(96.8, 195.6); });

  // Three cutting glasses and one waiting upside down
  const glass = (x, y, h, tea, flip) => { const a = h * 0.34, b = h * 0.245; g.save(); g.translate(x, y); if (flip) { g.translate(0, -h); g.scale(1, -1); }
    line(L, () => { M(-a, -h); N(-b, -0.7); Q(-b, 0, -b + 0.8, 0); N(b - 0.8, 0); Q(b, 0, b, -0.7); N(a, -h); }, PAPER);
    const at = (t) => b + (a - b) * t; if (tea) { line(T, () => { for (let k = 0; k < h * 0.66; k += 0.62) { const w = at((k + 1.3) / h) - 0.35; M(-w, -1.3 - k); N(w, -1.3 - k); } }); line(L, () => { const w = at((h * 0.66 + 1.3) / h); M(-w, -h * 0.66 - 1.3); N(w, -h * 0.66 - 1.3); }); }
    line(L, () => g.ellipse(0, -h, a, 0.75, 0, 0, 7), PAPER);
    line(T, () => { for (let i = -2; i <= 2; i++) { M((i / 2.7) * at(0.12), -1.6); N((i / 2.7) * at(0.5), -h * 0.52); } }); g.restore(); };
  glass(10.5, TOP, 11.5, true); glass(20.2, TOP, 11.5, true); glass(29.9, TOP, 11.5, true);

  // Stove and kettle
  line(L, () => { M(45.5, TOP); N(46.6, TOP - 5.4); N(74.4, TOP - 5.4); N(75.5, TOP); }, PAPER); line(L, () => g.arc(60.5, TOP - 2.7, 1.3, 0, 7), PAPER); line(T, () => { M(60.5, TOP - 2.7); N(61.3, TOP - 3.5); M(48, TOP - 2.7); N(57, TOP - 2.7); M(64, TOP - 2.7); N(73, TOP - 2.7); });
  line(L, () => { for (const x of [51, 60.5, 70]) { M(x - 2.4, TOP - 7.4); N(x + 2.4, TOP - 7.4); M(x, TOP - 7.4); N(x, TOP - 5.4); } });
  const y = TOP - 7.6;
  line(L, () => { M(71.2, y - 5.6); B(76.5, y - 6.4, 76.2, y - 13.6, 81.4, y - 16.4); N(83.3, y - 14.4); B(79.6, y - 11.5, 80.2, y - 3.4, 71.6, y - 1.6); }, PAPER);
  line(L, () => { M(48.6, y); B(44.2, y - 8.4, 50.6, y - 17.2, 60.5, y - 17.2); B(70.4, y - 17.2, 76.8, y - 8.4, 72.4, y); g.closePath(); }, PAPER);
  line(L, () => { M(53.6, y - 15.5); Q(60.5, y - 13.4, 67.4, y - 15.5); B(66.4, y - 18.4, 54.6, y - 18.4, 53.6, y - 15.5); }, PAPER); line(L, () => g.arc(60.5, y - 19, 1.25, 0, 7), PAPER);
  line(L, () => { M(50, y - 14.2); B(45.5, y - 31, 75.5, y - 31, 71, y - 14.2); }); line(L, () => { M(51.6, y - 15); B(48.2, y - 28.9, 72.8, y - 28.9, 69.4, y - 15); });
  line(T, () => { for (let i = 0; i < 11; i++) { const a = -2.05 + i * 0.095; M(60.5 + Math.cos(a) * 11.4, y - 12.2 + Math.sin(a) * 13.8); N(60.5 + Math.cos(a) * 11.4 + 0.0, y - 12.2 + Math.sin(a) * 12.4); } });
  line(T, () => { M(50.2, y - 2.2); B(47.6, y - 8, 50.6, y - 12.4, 54, y - 14); for (let i = 0; i < 5; i++) { const k = i / 4; M(63.5 + k * 6.6, y - 1.6 - k * 0.6); B(66 + k * 7, y - 5, 66 + k * 6.6, y - 9, 63 + k * 5.4, y - 12.6 + k * 1.2); } });

  // Steam, one line, from the spout towards the lamp
  line(T * 1.3, () => { M(83.6, y - 17.4); B(90, y - 24, 79, y - 30, 84.5, y - 38); B(90, y - 46, 81, y - 52, 84.6, y - 60); });
  line(T, () => { M(81.6, y - 18.6); B(85.4, y - 23.4, 78.4, y - 27.6, 80.8, y - 33.6); });

  // Jar of toast
  line(L, () => { M(84.4, TOP - 16); B(82.2, TOP - 14.8, 82.2, TOP - 13.6, 82.2, TOP - 12); N(82.2, TOP - 1); Q(82.2, TOP, 83.2, TOP); N(96, TOP); Q(97, TOP, 97, TOP - 1); N(97, TOP - 12); B(97, TOP - 13.6, 97, TOP - 14.8, 94.8, TOP - 16); g.closePath(); }, PAPER);
  line(L, () => g.roundRect(83.4, TOP - 19.2, 12.4, 3.2, 0.6), PAPER); line(L, () => g.arc(89.6, TOP - 20.2, 1, 0, 7), PAPER);
  for (let j = 0; j < 4; j++) for (let i = 0; i < 2; i++) { g.save(); g.translate(86.3 + i * 6.5, TOP - 1.9 - j * 2.7); g.rotate((R() - 0.5) * 0.16); line(T, () => { g.roundRect(-2.9, -1.1, 5.8, 2.2, 0.6); M(-1.5, -0.3); N(-0.5, 0.3); M(0.6, -0.4); N(1.6, 0.2); }, PAPER); g.restore(); }
}, { k: 20, quality: 90 });
