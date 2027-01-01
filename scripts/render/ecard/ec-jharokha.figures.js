/* Two bust silhouettes on canvases. R = shape, G = soft shape (for the rim of lamp light), B = fine inner drawing. Both are drawn facing right, 100 x 130. */
function figure(draw, lines, mirror) {
  const S = 8, W = 100 * S, H = 130 * S, mk = () => { const c = Object.assign(document.createElement("canvas"), { width: W, height: H }), x = c.getContext("2d"); x.fillStyle = "#000"; x.fillRect(0, 0, W, H); if (mirror) { x.translate(W, 0); x.scale(-1, 1); } x.scale(S, S); x.fillStyle = x.strokeStyle = "#fff"; x.lineCap = x.lineJoin = "round"; return [c, x]; };
  const [a, ax] = mk(); draw(ax); const [b, bx] = mk(); lines(bx);
  const s = document.createElement("canvas"); s.width = W; s.height = H; const sx = s.getContext("2d"); sx.fillRect(0, 0, W, H); sx.filter = `blur(${S * 1.5}px)`; sx.drawImage(a, 0, 0);
  const g = (c) => c.getContext("2d").getImageData(0, 0, W, H).data, o = g(a), p = g(s), q = g(b), n = new Uint8Array(W * H * 4);
  for (let i = 0; i < n.length; i += 4) { n[i] = o[i]; n[i + 1] = p[i]; n[i + 2] = q[i]; n[i + 3] = 255; }
  return { data: n, W, H };
}
// closed curve through points (Catmull-Rom); a point with a third value is a corner
function curve(x, P, close = true) { const n = P.length, at = (i) => P[close ? (i + n) % n : Math.min(n - 1, Math.max(0, i))]; x.beginPath(); x.moveTo(P[0][0], P[0][1]); for (let i = 0; i < (close ? n : n - 1); i++) { const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2), k = 1 / 6, kb = b[2] ? 0 : k, kc = c[2] ? 0 : k; x.bezierCurveTo(b[0] + (c[0] - a[0]) * kb, b[1] + (c[1] - a[1]) * kb, c[0] - (d[0] - b[0]) * kc, c[1] - (d[1] - b[1]) * kc, c[0], c[1]); } if (close) x.closePath(); }
const wrap = (x, L, w) => { for (const l of L) { x.lineWidth = w; curve(x, l, false); x.stroke(); } };

const groom = figure((x) => {
  curve(x, [[65.5, 37, 1], [66.4, 41], [65.6, 44.4], [68.6, 49], [70.6, 52.2], [69.6, 53.8], [66.8, 54.4], [67.2, 56], [68.3, 57.4], [66.8, 58.7], [67.6, 60.2], [66.3, 62], [66.8, 65], [65.2, 68.6], [60.6, 70.2], [56.6, 71.4], [55.6, 75], [56.4, 79.6, 1], [59.4, 81.4], [63, 86], [71, 91.5], [77, 100], [80, 114], [82, 131, 1], [12, 131, 1], [14, 112], [18, 98], [25, 90], [34, 85.5], [38.6, 80.6, 1], [39.4, 74], [38.4, 66], [36, 58, 1], [36, 40]]); x.fill();
  // safa: a full wound turban, its loose end down the back, a plume in front
  curve(x, [[67.6, 39.2], [69.4, 34], [68.4, 26.5], [62, 20], [52, 16.2], [41, 16.6], [32, 21.4], [27.4, 30], [27.4, 40], [30.6, 48], [35.6, 54.4], [39, 57.4], [41.6, 54], [44, 48.6], [51, 43.4], [60, 40.4]]); x.fill();
  curve(x, [[33, 48], [29, 56], [27.6, 68], [24, 80], [21, 94], [25, 96], [30, 93.6], [34, 95], [36.4, 82], [38, 68], [39.6, 55]]); x.fill();
  curve(x, [[60.2, 23, 1], [56.6, 17], [54.6, 11], [55.4, 6], [58.6, 2.6], [63, 1.2], [68, 2], [72.4, 5.4], [74.6, 10.6, 1], [71.4, 9.4], [70.6, 12.6, 1], [68, 11.8], [67, 15.4, 1], [65, 15], [63.8, 22.4, 1]]); x.fill();
}, (x) => {
  wrap(x, [[[66.4, 36.4], [55, 33], [44, 36], [33, 47]], [[68, 31], [56, 26.4], [42, 29], [30, 42]], [[65, 24], [54, 21], [41, 23.4], [29.4, 35]], [[60, 40], [50, 39.6], [42, 44], [37.6, 53]]], .75);
  wrap(x, [[[35, 58], [32, 72], [28, 92]], [[31.6, 60], [28.6, 76], [24.6, 92]], [[56.6, 80.4], [48, 83.4], [39, 81.6]], [[60.4, 84], [61.6, 100], [62.4, 130]], [[25, 91], [30, 104], [31, 130]]], .6);
  for (let y = 88; y < 130; y += 7.5) { x.beginPath(); x.arc(64.6 + (y - 88) * .03, y, .8, 0, 7); x.fill(); }
  wrap(x, [[[61.8, 21], [61, 13], [64, 5.4]], [[61.4, 16], [58.4, 10.4]], [[61.4, 13], [68.4, 7.6]]], .5); x.beginPath(); x.ellipse(62, 24.4, 1.9, 2.7, .2, 0, 7); x.fill();
});
const bride = figure((x) => {
  curve(x, [[63.6, 36, 1], [64.6, 40.4], [63.8, 44], [66.2, 48.4], [68, 51], [66.9, 52.6], [64.6, 53.1], [65.2, 54.8], [66.2, 56.2], [64.8, 57.5], [65.4, 59], [64, 60.6], [64.2, 63.2], [62.4, 66.2], [58, 67.4], [54.4, 68.8], [53, 73], [53.6, 79], [57.6, 84.6], [64.4, 91], [67.6, 99], [67, 107], [66, 118], [68, 131, 1], [30, 131, 1], [32, 90], [39, 78], [38.4, 64], [36, 50], [40, 36], [52, 30]]); x.fill();
  // odhni over the hair, falling in front of the shoulder and down the back
  curve(x, [[65.4, 37, 1], [64.8, 30.6], [59.6, 24.4], [51, 20.6], [41, 21.6], [32.6, 27.8], [28, 38], [26.6, 50], [25.4, 62], [20.4, 76], [13.4, 90], [9, 108], [6, 131, 1], [55, 131, 1], [57, 116], [57.4, 102], [54, 92], [48.8, 84], [46.8, 74], [47.6, 62], [49.6, 50], [55, 42.4]]); x.fill();
}, (x) => {
  wrap(x, [[[64.4, 36.4], [54.4, 41.4], [48.8, 50], [46.6, 62], [46, 74], [48.4, 84], [54, 92.6], [57, 104], [56, 130]], [[62.4, 33.4], [52, 38.4], [46, 48.6], [43.8, 62], [43, 76], [46, 88], [51.4, 98], [53.4, 112], [52, 130]]], .6);
  wrap(x, [[[48, 23], [37, 36], [33.6, 54], [31, 72], [23, 92], [18, 130]], [[56, 25.4], [44, 36], [39, 52], [37.4, 70], [33, 88], [29, 130]], [[40, 26], [31.4, 40], [29.6, 56], [25, 74], [16, 96], [12, 130]], [[39, 82], [42, 100], [41, 130]]], .5);
  x.beginPath(); x.ellipse(51.4, 58.6, 1.5, 1.9, 0, 0, 7); x.fill(); x.beginPath(); x.moveTo(49.4, 64.4); x.quadraticCurveTo(51.4, 58, 53.4, 64.4); x.fill();
  x.beginPath(); x.arc(63.6, 38.2, 1.2, 0, 7); x.fill(); wrap(x, [[[62.6, 30], [63.8, 37]]], .5);
  for (let i = 0; i < 7; i++) { const t = i / 6; x.beginPath(); x.arc(53.6 + 5.6 * t, 80 + 7 * t + 2.4 * Math.sin(t * 3.1), .8, 0, 7); x.fill(); }
}, true);
