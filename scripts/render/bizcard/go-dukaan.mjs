// Art of the grand opening card "Dukaan": a shop under a carved house in an old Ahmedabad pol, flat and sunny. The signboard and the counter front are left blank for text.
//   node scripts/render/bizcard/go-dukaan.mjs [K] [out]
import { paint } from "./go-thali.kit.mjs";

await paint("go-dukaan", (g) => {
  const C = { sky: "#8fd0dc", wall: "#f7b53c", lit: "#fcc95f", shade: "#e0922a", wood: "#8a4722", dark: "#5c2b16", deep: "#33170f", pale: "#b96b36", cream: "#fff3d9", teal: "#157a78", dteal: "#0c5557", red: "#cf3f27", green: "#3c7a43", blue: "#1d5f8f", pink: "#ec8a78" };
  let s = 17; const R = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const box = (x, y, w, h, c, r = 0) => { g.fillStyle = c; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); };
  const shape = (c, f) => { g.fillStyle = c; g.beginPath(); f(); g.fill(); };
  const dot = (x, y, r, c) => shape(c, () => g.arc(x, y, r, 0, 7));
  const line = (c, w, f) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); f(); g.stroke(); };
  const shadow = (x, y, w, h, a = 0.22) => { g.fillStyle = `rgba(70,25,10,${a})`; g.fillRect(x, y, w, h); };
  const both = (f) => { for (const k of [1, -1]) { g.save(); if (k < 0) { g.translate(100, 0); g.scale(-1, 1); } f(k); g.restore(); } };

  box(0, 0, 100, 200, C.wall); box(0, 0, 100, 8, C.sky);
  // Eave: round tiles on a beam
  for (let i = -1; i < 22; i++) { box(i * 4.9, 2.4, 4.6, 7.2, i % 3 ? "#c9542f" : "#b5452a", 2.2); box(i * 4.9 + 0.7, 2.8, 1.1, 5.6, "#e07a4d", 0.5); } box(0, 1.4, 100, 2, "#a33d24", 1); box(0, 9, 100, 2.2, C.dark); shadow(0, 11.2, 100, 3);
  for (let i = 0; i < 14; i++) { g.save(); g.translate(3.6 + i * 7.14, 11.2); shape(C.wood, () => { g.moveTo(-1.5, 0); g.lineTo(1.5, 0); g.lineTo(0.9, 2.6); g.lineTo(-0.9, 2.6); }); g.restore(); }
  // plaster that has seen some summers
  for (let i = 0; i < 16; i++) { g.globalAlpha = 0.35; const x = R() * 100, y = 14 + R() * 36; box(x, y, 3 + R() * 9, 0.5, R() > 0.5 ? C.lit : C.shade, 0.25); } g.globalAlpha = 1;

  // Three windows: shutters open outside, carved lintel, a railing of turned posts
  const win = (x, w, big) => {
    const y = 17.5, h = 25; box(x - 1.8, y - 2.4, w + 3.6, h + 4.8, C.dark, 0.5); box(x - 1, y - 1.6, w + 2, h + 3.2, C.wood, 0.3);
    shape(C.deep, () => { g.moveTo(x, y + h); g.lineTo(x, y + 6); g.bezierCurveTo(x, y + 2, x + w * 0.3, y + 3.2, x + w / 2, y); g.bezierCurveTo(x + w * 0.7, y + 3.2, x + w, y + 2, x + w, y + 6); g.lineTo(x + w, y + h); });
    box(x, y + h * 0.42, w, h * 0.58, "#4a2013"); // curtain in the lower half
    for (let i = 0; i < w / 1.5; i++) box(x + i * 1.5, y + h * 0.4, 1.15, h * 0.6, i % 2 ? "#e9604a" : "#d44a36");
    for (let i = 0; i < Math.round(w / 2.6); i++) { const px = x + (i + 0.5) * (w / Math.round(w / 2.6)); box(px - 0.5, y + h - 7.6, 1, 7.6, C.pale, 0.4); dot(px, y + h - 5.5, 0.85, C.pale); dot(px, y + h - 2.6, 0.85, C.pale); } box(x - 1, y + h - 8.6, w + 2, 1.3, C.pale, 0.4); box(x - 1.6, y + h, w + 3.2, 1.6, C.pale, 0.4);
    for (let i = 0; i < w / 2; i++) dot(x + 1 + i * 2, y - 0.9 + 0, 0.42, "#e0a05f");
    if (!big) return;
    for (const k of [-1, 1]) { const sx = k < 0 ? x - 10.4 : x + w + 2.2; shadow(sx + 0.9, y + 0.8, 8.2, h + 1, 0.2); box(sx, y - 0.6, 8.2, h + 1.2, C.teal, 0.4); box(sx + 0.8, y + 0.4, 6.6, h * 0.42, C.dteal, 0.3); box(sx + 0.8, y + h * 0.5, 6.6, h * 0.46, C.dteal, 0.3); for (let i = 0; i < 6; i++) { box(sx + 1.2, y + 1.3 + i * 1.6, 5.8, 0.9, "#2b9a95"); box(sx + 1.2, y + h * 0.5 + 0.9 + i * 1.7, 5.8, 0.95, "#2b9a95"); } }
  };
  win(39, 22, true); win(8.5, 13.5, false); win(78, 13.5, false);

  // Floor beam with carving, and four brackets that carry it
  box(0, 48, 100, 7.4, C.dark); box(0, 48, 100, 1.2, C.pale); box(0, 54.2, 100, 1.2, C.pale);
  for (let i = 0; i < 20; i++) { const x = 2.5 + i * 5; for (let k = 0; k < 6; k++) { const a = (k * Math.PI) / 3; shape("#c98046", () => g.ellipse(x + Math.cos(a) * 1.05, 51.7 + Math.sin(a) * 1.05, 0.9, 0.42, a, 0, 7)); } dot(x, 51.7, 0.45, C.lit); dot(x + 2.5, 51.7, 0.4, "#c98046"); }
  // Posts
  both(() => { box(0, 55.4, 7.4, 145, C.wood); box(1.2, 55.4, 1, 145, C.pale); box(6.2, 55.4, 1.2, 145, C.dark);
    for (const y of [94, 132.5, 186]) { box(-1, y, 9.4, 3.2, C.dark, 0.5); box(-1, y + 1, 9.4, 0.7, C.pale); }
    for (let i = 0; i < 9; i++) { const y = 102 + i * 3.3; shape("#c98046", () => { g.moveTo(3.9, y - 1.5); g.lineTo(5.2, y); g.lineTo(3.9, y + 1.5); g.lineTo(2.6, y); }); dot(3.9, y, 0.42, C.lit); } });

  // Shop opening: shelves of jars
  const top = 92, fl = 137; box(7.4, top, 85.2, fl - top, "#4b2115"); box(7.4, top, 85.2, 5, "#2c120b");
  const shelf = (y) => { box(7.4, y, 85.2, 1.5, C.pale); box(7.4, y + 1.5, 85.2, 1.4, "#2c120b"); };
  const jar = (x, y, w, h, c, lid, kind) => { const r = Math.min(1.5, w * 0.2); box(x, y - h, w, h, "#e9f3ee", r); g.save(); g.beginPath(); g.roundRect(x + 0.5, y - h + 2, w - 1, h - 2.5, r * 0.7); g.clip(); box(x, y - h * 0.8, w, h, c[0]);
    for (let i = 0; i < w * h * 0.42; i++) { const px = x + R() * w, py = y - R() * h * 0.78; if (kind === 0) dot(px, py, 0.62, c[1 + (i % 2)]); else if (kind === 1) { g.save(); g.translate(px, py); g.rotate(R() * 3); box(-1.3, -0.28, 2.6, 0.56, c[1 + (i % 2)], 0.28); g.restore(); } else line(c[1 + (i % 2)], 0.45, () => g.arc(px, py, 1, 0, 6.3)); }
    g.restore(); g.globalAlpha = 0.55; box(x + w * 0.14, y - h + 2.4, w * 0.11, h * 0.62, "#ffffff", 0.3); g.globalAlpha = 1; box(x - 0.3, y - h - 1.9, w + 0.6, 2.5, lid, 0.5); box(x - 0.3, y - h - 1.9, w + 0.6, 0.7, "rgba(255,255,255,.35)", 0.4); };
  const mix = [[["#e8a52c", "#f7c552", "#c87d17"], C.red, 1], [["#c4491f", "#e5702f", "#8f2c12"], C.teal, 0], [["#8fa33a", "#b7c65a", "#647a22"], C.red, 0], [["#f0c463", "#fbe09a", "#cf9630"], C.blue, 2], [["#a8401c", "#d4632c", "#7a2810"], C.lit, 1], [["#f5dfae", "#fff3d2", "#dcb877"], C.green, 2], [["#d98a1f", "#f5b744", "#a9610f"], C.pink, 0]];
  shelf(112.4); for (let i = 0; i < 9; i++) { const [c, l, k] = mix[i % 7]; jar(10.3 + i * 9.1, 112.4, 7.2, 9.6 + (i % 3 === 1 ? -1.6 : 0), c, l, k); }
  for (let i = 0; i < 7; i++) { const [c, l, k] = mix[(i + 4) % 7]; jar(10.6 + i * 11.6, 137, 9.4, 15.2 + (i % 2 ? -1.8 : 0), c, l, k); }
  // brass scales in the middle of the counter
  g.save(); g.translate(50, 137); shadow(-14.5, -22, 29, 22, 0.25); const B = "#f3c04a", D = "#b97a1c"; shape(D, () => { g.moveTo(-5.5, 0); g.lineTo(5.5, 0); g.lineTo(3, -2.6); g.lineTo(-3, -2.6); }); box(-0.9, -19.5, 1.8, 17.5, B, 0.5); box(-0.9, -19.5, 0.6, 17.5, "#ffe08c", 0.3); dot(0, -20, 1.7, B); dot(-0.4, -20.4, 0.6, "#ffe9ae");
  line(B, 1.2, () => { g.moveTo(-12, -17.2); g.quadraticCurveTo(0, -19.4, 12, -17.2); }); for (const k of [-1, 1]) { line("#ffe08c", 0.25, () => { g.moveTo(k * 12, -17.2); g.lineTo(k * 12 - 4.6, -7); g.moveTo(k * 12, -17.2); g.lineTo(k * 12 + 4.6, -7); g.moveTo(k * 12, -17.2); g.lineTo(k * 12, -7); }); shape(D, () => { g.moveTo(k * 12 - 5.4, -7); g.quadraticCurveTo(k * 12, -2, k * 12 + 5.4, -7); }); shape(B, () => g.ellipse(k * 12, -7, 5.4, 0.8, 0, 0, 7)); }
  for (const [x, y] of [[-13.6, -8], [-11.6, -8.3], [-10, -7.9], [-12.6, -9.6], [-11, -9.7]]) dot(x, y, 1.15, x < -12 ? "#e5702f" : "#f7b53c"); box(10.2, -9.6, 3.6, 2.6, "#6b6f73", 0.4); dot(12, -10.2, 0.8, "#6b6f73"); g.restore();

  // Signboard: blue enamel with a yellow line, on two iron hooks
  both(() => { line("#3a1a10", 0.8, () => { g.moveTo(16, 53); g.lineTo(16, 59); }); }); shadow(4.6, 60.4, 92.4, 34, 0.35); box(3, 57.5, 94, 34.5, C.cream, 1.6); box(3.9, 58.4, 92.2, 32.7, "#174f7c", 1.1); g.strokeStyle = "#f6bf3f"; g.lineWidth = 0.55; g.beginPath(); g.roundRect(5.7, 60.2, 88.6, 29.1, 1); g.stroke(); both(() => { dot(7.8, 62.3, 0.5, C.cream); dot(7.8, 87.2, 0.5, C.cream); });
  // Counter: board on top, cream panel with a green frame below, a stone step
  box(2.4, 136.6, 95.2, 3.6, C.pale, 0.5); box(2.4, 136.6, 95.2, 1, "#dc9456", 0.5); shadow(5, 140.2, 90, 2.4, 0.4);
  box(5, 140.2, 90, 53, C.dteal); box(6.5, 142, 87, 49.4, C.teal); box(8, 143.5, 84, 46.4, C.cream, 1); shadow(8, 143.5, 84, 1.1, 0.16);
  box(0, 193.2, 100, 7, "#c9a27c"); box(0, 193.2, 100, 1.2, "#e6c6a2"); for (const x of [22, 51, 77]) box(x, 194.4, 0.4, 6, "#a07b58");
  // Sun from the upper left: one light band over everything
  g.fillStyle = "rgba(255,236,170,.10)"; g.beginPath(); g.moveTo(0, 0); g.lineTo(62, 0); g.lineTo(0, 124); g.fill();
}, { k: 20, quality: 88 });
