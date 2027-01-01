// Art of the birth card "Ramtu Ghar": the front of a doll's house in gouache. House, shutters, flower box and cat are separate, so windows come and go with the facts.
//   node scripts/render/birthcard/bb-ramtu-ghar.mjs [quick <folder>] [bg|attic|shutter|box|cat|wreath]
import { dest, only, paint, quick } from "./bb-akshar.kit.mjs";
const K = "bb-ramtu-ghar";

function draw(g, K, part) {
  const { rr, R, seed, fbm, noise, pixels } = K, { PI, sin, cos, min, max, abs, hypot } = Math;
  const C = { sky: "#fce8b8", wall: "#fffdf6", plum: "#4b2e3a", rose: "#c2505a", teal: "#4f8e92", roseD: "#a33d49", tealD: "#37696f", rosL: "#d9757a", tealL: "#7db0ae", green: "#6d8a4f", greenD: "#4f6b3c", butter: "#f3c766" };
  const box = (x, y, w, h, c, r = 0) => { g.fillStyle = c; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); };
  const poly = (pts, c) => { g.fillStyle = c; g.beginPath(); pts.forEach((p, i) => g[i ? "lineTo" : "moveTo"](...p)); g.closePath(); g.fill(); };
  const shade = (x, y, w, h, a, c = "75,46,58") => { const q = g.createLinearGradient(x, y, x, y + h); q.addColorStop(0, `rgba(${c},${a})`); q.addColorStop(1, `rgba(${c},0)`); g.fillStyle = q; g.fillRect(x, y, w, h); };
  // gouache: brush streaks, a chalky grain and a little unevenness in every flat colour
  const gouache = (k = 1) => pixels(g, (x, y, d, o) => { if (!d[o + 3]) return; const q = 1 + k * (0.05 * (fbm(x * 0.35, y * 1.6) - 0.5) + 0.05 * (fbm(x * 0.08 + 9, y * 0.08) - 0.5) + 0.05 * (noise(x * 6, y * 6) - 0.5)); for (let i = 0; i < 3; i++) d[o + i] = min(255, d[o + i] * q); });
  const bloom = (x, y, r, c, cD) => { g.fillStyle = c; for (let i = 0; i < 5; i++) { const a = i * 1.257 + x; g.beginPath(); g.arc(x + cos(a) * r * 0.52, y + sin(a) * r * 0.52, r * 0.52, 0, 7); g.fill(); } g.fillStyle = cD; g.beginPath(); g.arc(x, y, r * 0.28, 0, 7); g.fill(); };
  const leaf = (x, y, a, l, c) => { g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = c; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(l * 0.5, -l * 0.36, l, 0); g.quadraticCurveTo(l * 0.5, l * 0.36, 0, 0); g.fill(); g.restore(); };

  if (part === "bg") {
    box(0, 0, 100, 200, C.sky);
    // a low sun and long flat clouds, paler than the sky
    for (const [x, y, w] of [[-8, 13, 34], [74, 21, 40], [-14, 33, 22], [90, 40, 24]]) { g.fillStyle = "#fff4d6"; for (const [a, b, c2, h] of [[0, 1.6, 1, 2.2], [0.2, 0, 0.55, 2.4], [0.1, 3, 0.66, 1.8]]) { g.beginPath(); g.roundRect(x + w * a, y + b, w * c2, h, h / 2); g.fill(); } }
    // ground
    box(0, 189, 100, 11, "#c9cf96"); box(0, 189, 100, 0.7, "#dbe0ad"); poly([[36, 189.6], [64, 189.6], [76, 200], [24, 200]], "#f0d9a6");
    seed(11); for (let i = 0; i < 240; i++) { const x = rr(0, 100), y = rr(190, 199); if (x > 26 && x < 74) continue; g.strokeStyle = i % 3 ? "#a9b574" : "#dfe4b4"; g.lineWidth = 0.22; g.beginPath(); g.moveTo(x, y); g.lineTo(x + rr(-0.3, 0.3), y - rr(0.5, 1.2)); g.stroke(); }
    // chimney
    box(73, 9, 9, 22, C.rosL); g.save(); g.beginPath(); g.rect(73, 9, 9, 22); g.clip(); for (let y = 10; y < 30; y += 1.9) for (let x = 73 + (y * 10 % 38 > 18 ? 0 : 1.6); x < 81.6; x += 3.2) { g.strokeStyle = "rgba(163,61,73,.45)"; g.lineWidth = 0.18; g.strokeRect(max(73.1, x), y, 3.2, 1.9); } g.restore(); box(72, 7.6, 11, 2, C.plum, 0.4); shade(73, 9.6, 9, 2.4, 0.4);
    // wall
    box(8, 46, 84, 143.4, C.wall); for (let y = 50; y < 188; y += 3.3) { g.fillStyle = "rgba(75,46,58,.055)"; g.fillRect(8, y, 84, 0.22); g.fillStyle = "rgba(75,46,58,.02)"; g.fillRect(8, y - 1.1, 84, 1.1); }
    for (const x of [8, 88.6]) { box(x, 46, 3.4, 143.4, "#f6ead2"); g.fillStyle = "rgba(75,46,58,.13)"; g.fillRect(x + (x < 50 ? 3.4 : -0.3), 46, 0.3, 143.4); for (let y = 52; y < 188; y += 6.6) { g.fillStyle = "rgba(75,46,58,.1)"; g.fillRect(x, y, 3.4, 0.25); } }
    const e = g.createLinearGradient(8, 0, 92, 0); e.addColorStop(0, "rgba(75,46,58,0)"); e.addColorStop(0.8, "rgba(75,46,58,.015)"); e.addColorStop(1, "rgba(75,46,58,.08)"); g.fillStyle = e; g.fillRect(8, 46, 84, 143);
    box(6.6, 186.6, 86.8, 3, "#d8b7a4"); box(6.6, 186.6, 86.8, 0.6, "#ead2bf");
    // roof: gable with rows of round shingles, each painted a little differently
    const apex = [50, 3.6], L = [1.5, 50], Rr = [98.5, 50]; g.save(); g.beginPath(); g.moveTo(...apex); g.lineTo(...Rr); g.lineTo(...L); g.closePath(); g.clip(); box(0, 0, 100, 52, C.roseD);
    for (let y = 51.5, k = 0; y > 0; y -= 3.1, k++) for (let x = -2 + (k % 2) * 2.35; x < 102; x += 4.7) { const t = rr(0, 1); g.fillStyle = t < 0.14 ? C.rosL : t < 0.3 ? "#b4454f" : t < 0.36 ? "#cf6a63" : C.rose; g.strokeStyle = "rgba(120,36,50,.55)"; g.lineWidth = 0.22; g.beginPath(); g.moveTo(x - 2.3, y - 4.6); g.lineTo(x + 2.3, y - 4.6); g.lineTo(x + 2.3, y - 1.9); g.arc(x, y - 1.9, 2.3, 0, PI); g.closePath(); g.fill(); g.stroke(); g.strokeStyle = "rgba(255,220,205,.22)"; g.beginPath(); g.arc(x, y - 2.1, 1.75, 0.5, 1.9); g.stroke(); }
    g.restore();
    // carved bargeboards, as on an old wooden house: a plain rail with a row of cut-out drops
    for (const s of [-1, 1]) { const ex = s < 0 ? L : Rr, dx = ex[0] - apex[0], dy = ex[1] - apex[1], l = hypot(dx, dy), ux = dx / l, uy = dy / l, nx = uy * -s, ny = -ux * -s; // n points into the gable
      const at = (d, n) => [apex[0] + ux * d + nx * n, apex[1] + uy * d + ny * n]; const sh = [at(3, 3.4), at(l, 3.4), at(l, 6), at(6, 6)]; poly(sh, "rgba(90,24,40,.28)");
      for (let d = 7; d < l - 2; d += 3.25) { const c = at(d, 3.9); g.fillStyle = C.wall; g.beginPath(); g.arc(...c, 1.55, 0, 7); g.fill(); g.fillStyle = C.roseD; g.beginPath(); g.arc(...at(d, 3.95), 0.5, 0, 7); g.fill(); }
      poly([at(-1.6, -0.9), at(l + 1, -0.9), at(l + 1, 3.3), at(1.8, 3.3)], C.wall); g.strokeStyle = C.teal; g.lineWidth = 0.55; g.beginPath(); g.moveTo(...at(1.6, 1.7)); g.lineTo(...at(l + 0.8, 1.7)); g.stroke(); g.strokeStyle = "rgba(75,46,58,.2)"; g.lineWidth = 0.2; g.beginPath(); g.moveTo(...at(1.8, 3.3)); g.lineTo(...at(l + 1, 3.3)); g.stroke(); }
    box(49, 0.9, 2, 5, C.tealD, 0.5); g.fillStyle = C.butter; g.beginPath(); g.arc(50, 1.6, 1.5, 0, 7); g.fill();
    // eaves over the wall
    box(1.2, 49.4, 97.6, 2.6, C.wall, 0.4); box(1.2, 51.2, 97.6, 0.8, C.teal); for (let x = 9.6; x < 91; x += 3.1) { g.fillStyle = C.teal; g.beginPath(); g.arc(x, 52, 1.2, 0, PI); g.fill(); } shade(8, 52, 84, 5, 0.2);
    // attic window: surround, sill and the dim room behind the glass
    const arch = (m, c) => { g.fillStyle = c; g.beginPath(); g.moveTo(37 - m, 47.4 + m * 0.4); g.lineTo(37 - m, 32); g.arc(50, 32, 13 + m, PI, 0); g.lineTo(63 + m, 47.4 + m * 0.4); g.closePath(); g.fill(); };
    arch(3, "rgba(80,20,36,.3)"); arch(2.4, C.wall); arch(1.1, C.teal); arch(0, "#33505a"); g.strokeStyle = "rgba(75,46,58,.25)"; g.lineWidth = 0.22; box(33, 47.2, 34, 2.4, C.wall, 0.4); g.strokeRect(33, 47.2, 34, 2.4);
    // clipped bushes in pots, half hidden by the edge of the card
    for (const x of [3.5, 96.5]) { box(x - 3.6, 184.4, 7.2, 1.6, C.roseD, 0.4); poly([[x - 3, 186], [x + 3, 186], [x + 2.2, 193], [x - 2.2, 193]], C.rose); box(x - 0.5, 172, 1, 13, "#7a5138"); for (const [y, r] of [[177, 5.6], [167.6, 4.4], [160.4, 3.1]]) { g.fillStyle = C.greenD; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); seed(x * 7 + y); for (let i = 0; i < 90; i++) { const a = rr(0, 7), q = r * Math.sqrt(R()) * 0.96; leaf(x + cos(a) * q, y + sin(a) * q, rr(0, 7), 1.5, ["#5f7c46", "#789455", "#88a463", "#557141"][i % 4]); } } }
    gouache();
  }
  if (part === "attic") { // closed shutters, 26 x 28.5 units, arched: unit = 1 cqw * 3.846
    const s = 100 / 26; g.scale(s, s); g.beginPath(); g.moveTo(0, 28.5); g.lineTo(0, 13); g.arc(13, 13, 13, PI, 0); g.lineTo(26, 28.5); g.closePath(); g.clip(); box(0, 0, 26, 29, C.teal);
    for (const x of [0.9, 13.5]) { g.save(); g.beginPath(); if (x < 5) { g.moveTo(0.9, 27.6); g.lineTo(0.9, 13); g.arc(13, 13, 12.1, PI, PI * 1.5); g.lineTo(12.5, 27.6); } else { g.moveTo(13.5, 27.6); g.lineTo(13.5, 0.9); g.arc(13, 13, 12.1, PI * 1.5, 0); g.lineTo(25.1, 27.6); } g.closePath(); g.fillStyle = "#5f9b9e"; g.fill(); g.clip(); for (let y = 2; y < 27; y += 1.25) { box(x + 1.1, y, 9.4, 0.95, "#4a878b"); box(x + 1.1, y, 9.4, 0.3, "#8abcb9"); box(x + 1.1, y + 0.95, 9.4, 0.25, "#2f5e64"); } box(x, 15.4, 11.6, 1.5, "#5f9b9e"); box(x, 27, 11.6, 1, "#5f9b9e"); g.restore(); }
    box(12.6, 0, 0.8, 29, C.tealD); for (const x of [6.4, 19.6]) { const y = 9; box(x - 2.4, y - 2.4, 4.8, 4.8, "#5f9b9e", 2.4); g.fillStyle = "#27484f"; g.beginPath(); g.moveTo(x, y + 1.6); g.bezierCurveTo(x - 2.8, y - 0.5, x - 1.3, y - 2.3, x, y - 0.8); g.bezierCurveTo(x + 1.3, y - 2.3, x + 2.8, y - 0.5, x, y + 1.6); g.fill(); } // a heart sawn out of each leaf
    for (const x of [11.4, 14.6]) { g.fillStyle = C.butter; g.beginPath(); g.arc(x, 18.6, 0.55, 0, 7); g.fill(); } gouache(1.4);
  }
  if (part === "shutter") { // one leaf, 100 wide x 250 high
    box(0, 0, 100, 250, C.tealD, 3); box(2, 2, 96, 246, "#5f9b9e", 3); for (const [a, b] of [[16, 118], [134, 236]]) { box(13, a - 2, 74, b - a + 4, C.tealD); for (let y = a; y < b - 4; y += 12.6) { box(15, y, 70, 9.6, "#4f8e92"); box(15, y, 70, 3, "#8abcb9"); box(15, y + 9.6, 70, 2.4, "#2f5e64"); } } for (const y of [34, 210]) box(-4, y, 16, 7, C.plum, 2); gouache(1.2);
  }
  if (part === "box") { // flower box, 100 x 30
    seed(23); for (let i = 0; i < 46; i++) { const x = rr(4, 96); leaf(x, rr(13, 19), rr(-2.7, -0.4), rr(5, 9), [C.green, C.greenD, "#85a05f"][i % 3]); } for (let i = 0; i < 17; i++) { const x = 5 + i * 5.6 + rr(-1, 1), y = rr(5.5, 13.5); g.strokeStyle = C.greenD; g.lineWidth = 0.5; g.beginPath(); g.moveTo(x, y); g.lineTo(x + rr(-1, 1), 18); g.stroke(); bloom(x, y, rr(3.1, 4.3), [C.rose, "#f0a7a0", C.butter, "#fff6e6"][i % 4], i % 4 === 2 ? C.roseD : C.butter); } for (let i = 0; i < 9; i++) leaf(rr(4, 96), 18, rr(0.6, 2.5), rr(4, 8), C.green);
    box(1, 17, 98, 11.5, C.roseD, 1); box(1, 17, 98, 2, C.rosL, 1); box(3, 20.4, 94, 6.4, C.rose, 0.6); for (let x = 8; x < 96; x += 7) { g.fillStyle = "#f6ead2"; g.beginPath(); g.arc(x, 23.6, 1.05, 0, 7); g.fill(); } gouache(1.2);
  }
  if (part === "cat") { // a cat on the sill, seen from behind, looking back into the room. 100 x 110
    const body = () => { g.beginPath(); g.moveTo(24, 92); g.bezierCurveTo(14, 66, 24, 44, 38, 38); g.bezierCurveTo(30, 30, 29, 20, 31, 6); g.lineTo(42, 14.5); g.bezierCurveTo(47, 12.6, 53, 12.6, 58, 14.5); g.lineTo(69, 6); g.bezierCurveTo(71, 20, 70, 30, 62, 38); g.bezierCurveTo(78, 46, 86, 68, 76, 92); g.closePath(); };
    g.strokeStyle = C.plum; g.lineWidth = 9; g.lineCap = "round"; g.beginPath(); g.moveTo(70, 87); g.bezierCurveTo(92, 88, 96, 98, 84, 105); g.stroke(); g.fillStyle = C.plum; body(); g.fill(); g.save(); body(); g.clip(); g.strokeStyle = "#6d4a56"; g.lineWidth = 3.2; for (const [y, w] of [[50, 9], [59, 12], [68, 13]]) { g.beginPath(); g.moveTo(51 - w, y + 2); g.quadraticCurveTo(51, y - 4, 51 + w, y + 2); g.stroke(); } g.fillStyle = "#6d4a56"; for (const x of [37, 63]) { poly([[x - 3.4, 11.5], [x + 3, 15.5], [x - (x < 50 ? 2 : -2), 20]], "#8a6470"); } g.restore(); g.strokeStyle = C.butter; g.lineWidth = 2.6; g.beginPath(); g.moveTo(37.5, 38.6); g.quadraticCurveTo(50, 43.5, 62.5, 38.6); g.stroke(); gouache(1.6); void abs;
  }
  if (part === "wreath") { // for a door without a notice. 100 x 120
    seed(5); g.strokeStyle = "#7a5138"; g.lineWidth = 4; g.beginPath(); g.arc(50, 50, 33, 0, 7); g.stroke(); for (let i = 0; i < 150; i++) { const a = i * 0.0838 * 1.5, r = 33 + rr(-6, 6); leaf(50 + cos(a) * r, 50 + sin(a) * r, a + PI / 2 + rr(-0.9, 0.9), rr(9, 14), [C.green, C.greenD, "#85a05f", "#9bb273"][i % 4]); } for (let i = 0; i < 15; i++) { const a = i * 0.419 + 0.2, r = 33 + rr(-4, 4); bloom(50 + cos(a) * r, 50 + sin(a) * r, rr(4, 6.4), ["#fff6e6", "#f0a7a0", C.butter][i % 3], C.roseD); }
    poly([[48, 82], [36, 116], [43, 113], [47, 118], [53, 84]], "#fff6e6"); poly([[52, 82], [64, 116], [57, 113], [53, 118], [47, 84]], "#f6ead2"); for (const s of [-1, 1]) { g.fillStyle = "#fff6e6"; g.beginPath(); g.moveTo(50, 83); g.bezierCurveTo(50 + s * 10, 70, 50 + s * 26, 72, 50 + s * 24, 83); g.bezierCurveTo(50 + s * 26, 93, 50 + s * 10, 94, 50, 83); g.fill(); g.strokeStyle = "rgba(75,46,58,.25)"; g.lineWidth = 0.7; g.stroke(); } box(45.5, 78.5, 9, 9, "#f6ead2", 3); gouache(1.3);
  }
}
const parts = { bg: [1080, 2160, 74], attic: [420, 460, 80], shutter: [160, 400, 78], box: [500, 150, 82], cat: [220, 242, 82], wreath: [330, 396, 80] };
for (const [name, [W, H, quality]] of Object.entries(parts)) if (!only || only === name) { const s = quick && name === "bg" ? 0.5 : 1; await paint(draw, { W: W * s, H: H * s, arg: name, out: dest(K, name), quality }); }
