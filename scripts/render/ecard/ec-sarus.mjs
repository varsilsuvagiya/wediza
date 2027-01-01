// Sarus: two sarus cranes call together in a wetland at dawn. Rerun: node scripts/render/ecard/ec-sarus.mjs [width=1080] [out.webp]
// The birds are painted feather by feather on their own canvases, so the water can mirror them. Units: 1000 x 2000.
import { writeFileSync } from "node:fs";
import { chromium } from "playwright-core";

const W = Number(process.argv[2] ?? 1080);
const out = process.argv[3] ?? "public/templates/ecard/ec-sarus/card.webp";

const scene = async ({ W }) => {
  const S = W >= 1000 ? 1.6 : 2, CW = Math.round(W * S), CH = CW * 2, k = CW / 1000, TAU = Math.PI * 2;
  let seed = 11;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const rr = (a, b) => a + (b - a) * rnd(), cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), sm = (a, b, v) => { const t = cl((v - a) / (b - a)); return t * t * (3 - 2 * t); };
  const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * cl(t)), css = (c, a = 1) => `rgba(${c.map((v) => Math.round(cl(v, 0, 255))).join()},${a})`;
  const mk = () => { const c = document.createElement("canvas"); c.width = CW; c.height = CH; const x = c.getContext("2d"); x.scale(k, k); x.lineCap = "round"; x.lineJoin = "round"; return x; };
  const spline = (p, n = 16) => { const o = [], at = (i) => p[cl(i, 0, p.length - 1)]; for (let i = 0; i < p.length - 1; i++) { const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)]; for (let j = 0; j < n; j++) { const t = j / n; o.push(b.map((_, q) => 0.5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t * t + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t * t * t))); } } o.push(p.at(-1)); return o; };
  const poly = (c, p) => { c.beginPath(); p.forEach(([x, y], i) => c[i ? "lineTo" : "moveTo"](x, y)); c.closePath(); };

  const G = { light: [212, 217, 216], mid: [146, 157, 163], dark: [82, 97, 107], deep: [60, 72, 82], red: [196, 54, 38], redD: [126, 26, 24], redL: [226, 104, 76], crown: [188, 194, 172], leg: [203, 122, 108], legD: [134, 66, 64] };

  // ---- a sarus crane, facing right, feet at 0,0 --------------------------------------------------------------
  /** `sun`: +1 when the light falls on its front, -1 on its back. `neck`: centre line from the shoulder to the skull; `tilt`: how far the bill is raised. */
  const crane = (place, { neck, tilt, sun, legs }) => {
    const c = mk(); place(c);
    // legs: bare pinkish red, the joint is high and bends backwards; the feet stand under water
    const leg = (p, far) => {
      const q = spline(p, 14), n = q.length, L = [], R = [];
      q.forEach(([x, y], i) => { const t = i / (n - 1), joint = Math.exp(-(((t - 0.45) / 0.045) ** 2)), w = (t < 0.45 ? 8.2 - 6 * t : 5.4) + joint * 3.6; L.push([x - w, y]); R.push([x + w, y]); });
      poly(c, [...L, ...[...R].reverse()]); const [a, b] = far ? [G.legD, mix(G.legD, [80, 50, 54], 0.4)] : [G.leg, G.legD], x0 = p[1][0], g = c.createLinearGradient(x0 - 12, 0, x0 + 12, 0);
      g.addColorStop(0, css(sun < 0 ? mix(a, [255, 226, 205], 0.45) : b)); g.addColorStop(0.45, css(a)); g.addColorStop(1, css(sun < 0 ? b : mix(a, [255, 226, 205], 0.45))); c.fillStyle = g; c.fill();
      for (let i = 4; i < n; i += 1) { const [x, y] = q[i]; c.strokeStyle = css(G.legD, 0.28); c.lineWidth = 0.7; c.beginPath(); c.moveTo(x - 4, y); c.lineTo(x + 4, y + 1.4); c.stroke(); } // scutes
    };
    leg(legs[1], true); leg(legs[0], false);

    const feather = (x, y, a, L, B, col, { tipL = 0.35, al = 1, bend = 0, shaft = 0.3 } = {}) => {
      c.save(); c.translate(x, y); c.rotate(a); c.beginPath(); c.moveTo(0, -B * 0.3); c.bezierCurveTo(L * 0.3, -B, L * 0.78, -B * 0.9 + bend, L, bend); c.bezierCurveTo(L * 0.8, B * 0.85 + bend, L * 0.3, B, 0, B * 0.3); c.closePath();
      const g = c.createLinearGradient(0, 0, L, bend); g.addColorStop(0, css(mix(col, G.deep, 0.28), al)); g.addColorStop(0.6, css(col, al)); g.addColorStop(1, css(mix(col, G.light, tipL), al)); c.fillStyle = g; c.fill();
      c.lineWidth = 0.75; c.strokeStyle = css(mix(col, [250, 248, 240], 0.55), al * 0.75); c.beginPath(); c.moveTo(L * 0.5, -B * 0.84 + bend * 0.5); c.quadraticCurveTo(L * 0.86, -B * 0.66 + bend, L, bend); c.quadraticCurveTo(L * 0.86, B * 0.62 + bend, L * 0.55, B * 0.8 + bend * 0.5); c.stroke();
      c.strokeStyle = css(mix(col, G.deep, 0.6), shaft); c.lineWidth = 0.8; c.beginPath(); c.moveTo(L * 0.1, 0); c.quadraticCurveTo(L * 0.6, bend * 0.3, L * 0.95, bend); c.stroke(); c.restore();
    };
    // tail and the black primaries that show under the folded wing
    for (let i = 0; i < 6; i++) feather(-118 + i * 5, -366 + i * 5, Math.PI - 0.34 - i * 0.05, 92 - i * 3, 10, G.dark, { tipL: 0.1 });
    for (let i = 0; i < 6; i++) feather(-88 + i * 7, -350 + i * 4, Math.PI - 0.52 - i * 0.05, 112 - i * 7, 9, [46, 50, 56], { tipL: 0.12 });

    // body: an egg, deep at the breast, carried almost level
    const bx = -18, by = -396, br = -0.13, rx = 124, ry = 69;
    const onBody = (u, v) => { const X = u * rx, Y = v * ry * (1 + 0.1 * u); return [bx + X * Math.cos(br) - Y * Math.sin(br), by + X * Math.sin(br) + Y * Math.cos(br)]; };
    poly(c, Array.from({ length: 60 }, (_, i) => onBody(Math.cos((i / 60) * TAU), Math.sin((i / 60) * TAU))));
    const g = c.createLinearGradient(0, by - ry, 0, by + ry); g.addColorStop(0, css(G.light)); g.addColorStop(0.5, css(G.mid)); g.addColorStop(1, css(G.dark)); c.fillStyle = g; c.fill();
    // thigh feathering
    for (let i = 0; i < 90; i++) { const t = rnd(), s = rr(-1, 1), x = legs[i % 2][0][0] + s * 21 * (1 - t * 0.75), y = -352 + t * 50; feather(x, y, Math.PI / 2 + s * 0.12, 20, 4.5, mix(G.dark, G.mid, 0.25 + 0.5 * (s * sun + 1) / 2), { al: 0.9, shaft: 0.1 }); }
    // contour feathers, tail to breast, each row lying on the one behind it
    const lit = (u, v) => 0.56 - v * 0.44 + sun * u * 0.2;
    for (let u = -0.92; u <= 0.96; u += 0.085) for (let v = -0.96; v <= 0.97; v += 0.115) {
      if (u * u + v * v > 0.97) continue; const [x, y] = onBody(u + rr(-0.02, 0.02), v + rr(-0.03, 0.03)), l = lit(u, v) + rr(-0.05, 0.05);
      feather(x + 10, y, Math.PI - 0.16 - v * 0.24 + (u > 0.5 ? (u - 0.5) * 0.7 * v : 0), 30 - 7 * u, 9.5, l > 0.5 ? mix(G.mid, G.light, (l - 0.5) * 1.5) : mix(G.dark, G.mid, l * 2), { shaft: 0.16 });
    }
    // folded wing: coverts in rows, then the long pale tertials that droop over the tail
    for (let r = 4; r >= 0; r--) for (let i = 0; i < 12; i++) {
      const u = -0.62 + i * 0.1 + r * 0.02, v = -0.62 + r * 0.235 - 0.05 * i * (r - 1) * 0.3; if (r === 4 && i < 3) continue;
      const [x, y] = onBody(u, v + rr(-0.02, 0.02)), l = 0.66 - r * 0.09 + sun * u * 0.12 + rr(-0.05, 0.05); feather(x + 14, y, Math.PI - 0.3 - r * 0.045, 46 - i * 1.5, 11.5, mix(G.dark, G.light, l), { shaft: 0.34, tipL: 0.3 });
    }
    for (let i = 0; i < 17; i++) { const t = i / 16, [x, y] = onBody(-0.26 - 0.36 * (1 - t) + 0.1 * t, 0.34 - 0.98 * t * 0.9); const a = Math.PI - 0.62 + t * 0.34 + rr(-0.03, 0.03); feather(x, y, a, 128 + 36 * Math.sin(t * 3) + rr(-8, 8), 10.5, mix(G.mid, G.light, 0.28 + 0.62 * t + rr(-0.1, 0.1)), { bend: -20 - 14 * (1 - t), shaft: 0.42, tipL: 0.5 }); }

    // neck: short hair-like feathers laid along a turned column
    const q = spline(neck, 22), n = q.length, wide = (t) => 11.2 + 31 * Math.pow(1 - t, 2.5) + 2 * sm(0.9, 1, t);
    const frame = (t) => { const f = t * (n - 1), i = Math.min(n - 2, f | 0), a = q[i], b = q[i + 1], d = Math.hypot(b[0] - a[0], b[1] - a[1]), e = f - i; return [a[0] + (b[0] - a[0]) * e, a[1] + (b[1] - a[1]) * e, (b[0] - a[0]) / d, (b[1] - a[1]) / d]; };
    const L = [], R = []; for (let i = 0; i <= 60; i++) { const t = i / 60, [x, y, dx, dy] = frame(t), w = wide(t); L.push([x - dy * w, y + dx * w]); R.push([x + dy * w, y - dx * w]); }
    poly(c, [...L, ...R.reverse()]); c.fillStyle = css(G.mid); c.fill();
    const coat = (t) => t > 0.655 ? mix(G.red, G.redD, 0.1) : mix(mix(G.mid, [205, 210, 208], sm(0.1, 0.5, t)), [238, 236, 226], sm(0.5, 0.64, t));
    for (let i = 0; i < 5200; i++) {
      const t = Math.pow(rnd(), 0.9), jag = t + rr(-0.018, 0.018), v = rr(-1, 1), [x, y, dx, dy] = frame(t), w = wide(t) * 0.97, side = -v; // v=+1: the front of the neck
      const l = 0.58 + 0.42 * -side * sun * 1 - 0.34 * v * v, red = jag > 0.655, base = coat(jag), col = l > 0.5 ? mix(base, red ? G.redL : [250, 246, 236], (l - 0.5) * 1.1) : mix(base, red ? G.redD : G.dark, (0.5 - l) * 1.5);
      const px = x - dy * v * w, py = y + dx * v * w, len = red ? rr(2, 5) : rr(8, 17) * (1.3 - 0.6 * t);
      c.strokeStyle = css(mix(col, red ? G.redD : G.deep, rr(-0.12, 0.2)), 0.8); c.lineWidth = red ? rr(1.2, 2.2) : rr(0.8, 1.9); c.beginPath(); c.moveTo(px, py); c.lineTo(px - dx * len + rr(-0.6, 0.6) + v * (1 - t) * 1.4, py - dy * len); c.stroke();
    }
    // breast plumes cover the join
    for (let i = 0; i < 260; i++) { const t = rr(0, 0.16), v = rr(-1, 1), [x, y, dx, dy] = frame(t), w = wide(t) * 1.0, l = 0.55 + 0.4 * v * sun - 0.2 * v * v; feather(x - dy * v * w, y + dx * v * w, Math.atan2(-dy, -dx) - v * 0.1, rr(16, 27), 4.6, mix(G.dark, G.light, 0.28 + l * 0.62), { al: 0.85, shaft: 0.08 }); }

    // head
    const [hx, hy] = neck.at(-1); c.save(); c.translate(hx, hy); c.rotate(-tilt);
    const skull = () => { c.beginPath(); c.moveTo(-19, 11); c.bezierCurveTo(-26, 0, -20, -14, -4, -16.5); c.bezierCurveTo(10, -18, 22, -12, 30, -6.5); c.lineTo(30, 5.5); c.bezierCurveTo(20, 9, 8, 13, -2, 15); c.bezierCurveTo(-9, 16, -15, 15, -19, 11); c.closePath(); };
    // bill: as long as head and a half, straight, horn grey with a darker tip; slightly open when calling
    const bill = (up) => { c.beginPath(); if (up) { c.moveTo(25, -8.6); c.bezierCurveTo(50, -8, 88, -4.6, 112, 1.6); c.bezierCurveTo(84, 1, 50, 0.8, 24, 0.8); } else { c.moveTo(24, 0); c.bezierCurveTo(50, 1.4, 82, 2.6, 108, 4.4); c.bezierCurveTo(82, 7.4, 46, 8.4, 24, 7.4); } c.closePath(); const b = c.createLinearGradient(24, 0, 112, 0), A = up ? [170, 168, 140] : [136, 132, 108]; b.addColorStop(0, css(mix(A, G.red, 0.18))); b.addColorStop(0.3, css(A)); b.addColorStop(1, css([88, 84, 70])); c.fillStyle = b; c.fill(); };
    bill(false); bill(true); c.strokeStyle = css([232, 230, 205], 0.7); c.lineWidth = 1.1; c.beginPath(); c.moveTo(30, -6); c.quadraticCurveTo(66, -4.6, 96, -1.6); c.stroke(); c.strokeStyle = css([56, 50, 42], 0.8); c.lineWidth = 1.3; c.beginPath(); c.moveTo(42, -3.6); c.lineTo(53, -2.9); c.stroke();
    skull(); const hg = c.createLinearGradient(0, -16, 0, 16); hg.addColorStop(0, css(G.redL)); hg.addColorStop(0.5, css(G.red)); hg.addColorStop(1, css(G.redD)); c.fillStyle = hg; c.fill(); c.save(); skull(); c.clip();
    for (let i = 0; i < 420; i++) { const x = rr(-24, 30), y = rr(-17, 16), l = 0.5 - y / 30; c.fillStyle = css(mix(G.redD, G.redL, l + rr(-0.3, 0.3)), 0.5); c.beginPath(); c.arc(x, y, rr(0.6, 1.5), 0, TAU); c.fill(); }
    c.fillStyle = css(G.crown); c.beginPath(); c.moveTo(31, -4.6); c.bezierCurveTo(20, -7.5, 8, -9, -6, -10.5); c.bezierCurveTo(-12, -12, -14, -15, -10, -20); c.lineTo(32, -20); c.closePath(); c.fill();
    for (let i = 0; i < 90; i++) { c.fillStyle = css(mix(G.crown, rnd() > 0.5 ? [235, 236, 220] : [130, 136, 118], 0.5), 0.5); c.beginPath(); c.arc(rr(-10, 30), rr(-17, -9), rr(0.5, 1.1), 0, TAU); c.fill(); }
    for (let i = 0; i < 60; i++) { const a = rr(0, TAU), r = Math.sqrt(rnd()); c.strokeStyle = css(mix([222, 222, 212], [150, 152, 148], rnd()), 0.85); c.lineWidth = 0.9; const x = -9.5 + Math.cos(a) * r * 5.4, y = 1 + Math.sin(a) * r * 3.6; c.beginPath(); c.moveTo(x, y); c.lineTo(x - 3, y + 0.8); c.stroke(); } // grey ear patch
    c.restore();
    for (const [r, col] of [[4.5, [70, 18, 16]], [3.7, [232, 132, 40]], [2.1, [18, 12, 12]]]) { c.fillStyle = css(col); c.beginPath(); c.arc(8, -4.2, r, 0, TAU); c.fill(); } c.fillStyle = "#fff"; c.beginPath(); c.arc(7.1, -5.4, 0.8, 0, TAU); c.fill();
    c.restore();
    return c.canvas;
  };
  const FOOT = 1806;
  const A = crane((c) => { c.translate(330, FOOT); c.scale(0.92, 0.92); }, { sun: 1, tilt: 1.17, neck: [[62, -416], [98, -458], [103, -520], [90, -590], [88, -650], [97, -694]], legs: [[[-2, -350], [-8, -196], [6, -2]], [[22, -350], [30, -200], [52, -16]]] });
  const B = crane((c) => { c.translate(706, FOOT - 26); c.scale(-0.86, 0.86); }, { sun: 1, tilt: 0.72, neck: [[62, -416], [104, -446], [122, -506], [110, -580], [98, -640], [106, -690]], legs: [[[0, -350], [-6, -196], [10, -2]], [[24, -350], [20, -198], [-22, -14]]] });

  // ---- the wetland --------------------------------------------------------------------------------------------
  const c = mk(), HZ = 1508;
  let g = c.createLinearGradient(0, 0, 0, 2000); for (const [p, col] of [[0, "#e7ded0"], [0.3, "#f0e2d2"], [0.55, "#f4dcc8"], [0.7, "#f1d3bd"], [0.755, "#e6d5c6"], [0.85, "#c3c9c1"], [1, "#8fa3a0"]]) g.addColorStop(p, col); c.fillStyle = g; c.fillRect(0, 0, 1000, 2000);
  const soft = (b, f) => { c.save(); c.filter = `blur(${b * k}px)`; f(); c.restore(); };
  for (let i = 0; i < 26; i++) soft(34, () => { c.fillStyle = css(rnd() > 0.5 ? [250, 240, 226] : [206, 205, 198], 0.16); c.beginPath(); c.ellipse(rr(-100, 1100), rr(40, 1250), rr(160, 420), rr(14, 44), rr(-0.06, 0.06), 0, TAU); c.fill(); });
  // the sun, half drowned in mist
  const sx = 528, sy = 1322, sr = 168; soft(60, () => { c.fillStyle = "rgba(244,176,140,.5)"; c.beginPath(); c.arc(sx, sy, sr * 1.25, 0, TAU); c.fill(); });
  soft(1.2, () => { const q = c.createLinearGradient(0, sy - sr, 0, sy + sr); q.addColorStop(0, "#e2674c"); q.addColorStop(0.5, "#e98a6b"); q.addColorStop(1, "rgba(240,190,160,.25)"); c.fillStyle = q; c.beginPath(); c.arc(sx, sy, sr, 0, TAU); c.fill(); });
  // tree lines, far to near
  const trees = (y, h, col, b, step) => soft(b, () => { const q = c.createLinearGradient(0, y - h * 0.2, 0, y + 30); q.addColorStop(0, `rgba(${col})`); q.addColorStop(1, `rgba(${col.slice(0, col.lastIndexOf(","))},0)`); c.fillStyle = q; c.beginPath(); c.moveTo(-60, y + 90); let x = -60, ph = rr(0, 9); while (x < 1060) { const H = h * (0.35 + 0.65 * Math.pow(Math.abs(Math.sin(x * 0.0062 + ph)), 1.4)) * rr(0.72, 1.1); c.lineTo(x, y - H); x += step * rr(0.5, 1.4); } c.lineTo(1060, y + 90); c.fill(); });
  trees(HZ - 12, 96, "150,160,160,.42", 7, 15); trees(HZ - 2, 64, "112,128,128,.52", 3.4, 11);
  for (let i = 0; i < 420; i++) { const x = rr(-10, 1010), e = Math.abs(x - 500) / 500; if (rnd() > 0.25 + e) continue; c.strokeStyle = css([96, 112, 106], rr(0.14, 0.4)); c.lineWidth = rr(1, 2); c.beginPath(); c.moveTo(x, HZ + 14); c.quadraticCurveTo(x + rr(-4, 4), HZ - 20, x + rr(-16, 16), HZ + 8 - rr(24, 76)); c.stroke(); }
  const mist = (y, h, a) => soft(26, () => { for (let i = 0; i < 9; i++) { c.fillStyle = `rgba(247,233,218,${a * rr(0.5, 1)})`; c.beginPath(); c.ellipse(rr(0, 1000), y + rr(-h, h), rr(220, 460), h * rr(0.5, 1), 0, 0, TAU); c.fill(); } });
  mist(HZ + 16, 34, 0.5);
  // water: long flat ripples that carry the sky, and the path of the sun
  for (let i = 0; i < 900; i++) { const d = Math.pow(rnd(), 1.3), y = HZ + 22 + d * 480, w = (18 + 130 * d) * rr(0.5, 1.3), x = rr(-40, 1040); c.strokeStyle = css(rnd() > 0.45 ? [246, 232, 216] : [96, 124, 124], rr(0.05, 0.2)); c.lineWidth = 0.8 + d * 2.6; c.beginPath(); c.moveTo(x - w / 2, y); c.quadraticCurveTo(x, y + rr(-2, 2) * (1 + d), x + w / 2, y); c.stroke(); }
  for (let i = 0; i < 250; i++) { const d = rnd(), y = HZ + 20 + d * 470, sp = 44 + 66 * d, x = sx + (rr(-1, 1) + rr(-1, 1)) * sp * 0.5, w = rr(14, 56) * (0.5 + d); c.strokeStyle = css([236, 138, 104], rr(0.16, 0.46) * (1 - d * 0.5)); c.lineWidth = 1 + d * 3; c.beginPath(); c.moveTo(x - w / 2, y); c.lineTo(x + w / 2, y); c.stroke(); }
  // mirrored birds, broken by the ripples
  for (const [img, foot] of [[B, FOOT - 26], [A, FOOT]]) { c.save(); c.filter = `blur(${1.6 * k}px)`; for (let y = 2; y < 2000 - foot; y += 2) { const d = y / 200, dx = Math.sin(y * 0.33 + Math.sin(y * 0.11) * 2) * (1 + d * 7); c.globalAlpha = 0.5 * (1 - d * 0.35); c.drawImage(img, 0, (foot - y * 1.15) * k, CW, 2.3 * k, dx, foot + y, 1000, 2.2); } c.restore(); }
  mist(HZ + 40, 30, 0.3);
  c.drawImage(B, 0, 0, 1000, 2000); mist(1560, 20, 0.16); c.drawImage(A, 0, 0, 1000, 2000);
  // rings where the legs enter the water
  for (const [x, y, s] of [[336, FOOT, 1], [378, FOOT - 15, 0.9], [697, FOOT - 27, 0.86], [725, FOOT - 38, 0.8]]) for (let r = 1; r < 4; r++) { c.strokeStyle = css(r % 2 ? [250, 240, 226] : [84, 108, 108], 0.55 - r * 0.12); c.lineWidth = 2.2 - r * 0.35; c.beginPath(); c.ellipse(x, y + 3, 24 * r * s, 4.6 * r * s, 0, rr(0, 1), rr(4.6, TAU)); c.stroke(); }
  // foreground: bulrush and blades at both edges, a few blades broken over
  const blade = (x, y, h, lean, w, col, broken) => {
    const p = spline(broken ? [[x, y], [x + lean * 0.25, y - h * 0.5], [x + lean * 0.5, y - h * 0.82], [x + lean * 0.9, y - h * 0.72], [x + lean * 1.5, y - h * 0.5]] : [[x, y], [x + lean * 0.16, y - h * 0.4], [x + lean * 0.46, y - h * 0.75], [x + lean, y - h]], 12), n = p.length, l = [], r = [];
    p.forEach(([a, b], i) => { const t = i / (n - 1), v = (w / 2) * Math.pow(1 - t, 0.7); l.push([a - v, b]); r.push([a + v, b + v * 0.3]); });
    const q = c.createLinearGradient(0, y - h, 0, y); q.addColorStop(0, css(mix(col, [206, 190, 150], 0.5))); q.addColorStop(0.4, css(col)); q.addColorStop(1, css(mix(col, [34, 54, 54], 0.5))); c.fillStyle = q; poly(c, [...l, ...r.reverse()]); c.fill(); c.strokeStyle = css(mix(col, [236, 224, 190], 0.6), 0.5); c.lineWidth = 0.9; c.beginPath(); l.forEach(([a, b], i) => c[i ? "lineTo" : "moveTo"](a + 0.8, b)); c.stroke();
    return p;
  };
  const rush = (x, y, h, lean, s) => { const p = blade(x, y, h, lean, 6.5 * s, [112, 120, 84]), at = p[Math.round(p.length * 0.84)], e = p.at(-1), a = Math.atan2(e[1] - at[1], e[0] - at[0]); c.save(); c.translate(at[0], at[1]); c.rotate(a); const L = 74 * s, B = 9.5 * s, q = c.createLinearGradient(0, -B, 0, B); q.addColorStop(0, "#a5714a"); q.addColorStop(0.45, "#7b4a30"); q.addColorStop(1, "#472a20"); c.fillStyle = q; c.beginPath(); c.roundRect(-L, -B, L, 2 * B, B); c.fill(); for (let i = 0; i < 160; i++) { c.fillStyle = css(rnd() > 0.5 ? [190, 138, 96] : [60, 34, 26], 0.3); c.fillRect(rr(-L + 3, -3), rr(-B, B - 1), 2, 1); } c.restore(); };
  const clump = (x0, x1, n, hh, dir) => { for (let i = 0; i < n; i++) { const t = rnd(), x = x0 + (x1 - x0) * t, e = 1 - t, h = hh * rr(0.45, 1) * (0.35 + 0.65 * e); blade(x, 2020, h, dir * h * rr(-0.06, 0.34), rr(6, 13), mix([122, 136, 102], [66, 92, 84], rnd()), rnd() > 0.86); } };
  clump(-20, 190, 30, 520, 1); rush(40, 2020, 610, 46, 1); rush(98, 2020, 500, 62, 0.9); clump(-20, 250, 34, 300, 1);
  clump(1020, 850, 26, 470, -1); rush(962, 2020, 540, -44, 0.95); rush(916, 2020, 420, -40, 0.8); clump(1020, 790, 34, 270, -1);

  // ---- paper: fine grain, a little tooth, darker corners -----------------------------------------------------
  const H = W * 2, r = document.createElement("canvas"); r.width = W; r.height = H; const o = r.getContext("2d"); o.imageSmoothingQuality = "high"; o.drawImage(c.canvas, 0, 0, W, H); const im = o.getImageData(0, 0, W, H), d = im.data, row = new Float32Array(W);
  for (let y = 0, i = 0; y < H; y++) { let last = 0; for (let x = 0; x < W; x++, i += 4) { const z = rnd() - 0.5; last = last * 0.45 + z * 0.55; row[x] = row[x] * 0.5 + last * 0.5; const e = Math.min(x, W - x, y, H - y) / W, v = (1 + row[x] * 0.085 + z * 0.012) * (1 - 0.07 * Math.exp(-e * 11)); d[i] *= v; d[i + 1] *= v; d[i + 2] *= v; } }
  o.putImageData(im, 0, 0); return r.toDataURL("image/webp", 0.88);
};

const browser = await chromium.launch({ channel: "chrome" });
try {
  const page = await browser.newPage();
  const url = await page.evaluate(scene, { W });
  const buf = Buffer.from(url.split(",")[1], "base64");
  writeFileSync(out, buf);
  console.log(out, Math.round(buf.length / 1024) + " KB");
} finally {
  await browser.close();
}
