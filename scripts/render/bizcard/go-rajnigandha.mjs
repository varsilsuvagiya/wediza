// Art of the grand opening card "Rajnigandha": tuberose stems painted like a botanical plate on pale paper.
//   node scripts/render/bizcard/go-rajnigandha.mjs [K] [out]
// Every petal is a shaded surface drawn as thin strips from its root to its tip, so light and veins follow its form.
import { paint } from "./go-thali.kit.mjs";

await paint("go-rajnigandha", (g, K) => {
  let s = 23; const R = () => (s = (s * 16807) % 2147483647) / 2147483647, J = (a) => (R() - 0.5) * a, { sin, cos, PI, max, min, pow, hypot } = Math;
  const hex = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)), mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * max(0, min(1, t))), css = (c, a = 1) => `rgba(${c.map((v) => v | 0).join()},${a})`;
  // Paper: laid texture, a pale green wash behind the flowers
  g.fillStyle = "#f4f4e9"; g.fillRect(0, 0, 100, 200);
  g.save(); g.filter = `blur(${5 * K}px)`; for (const [x, y, r, a] of [[88, 48, 24, 0.5], [84, 96, 26, 0.55], [70, 150, 22, 0.35], [94, 160, 24, 0.5], [96, 10, 16, 0.3]]) { g.fillStyle = `rgba(176,199,163,${a})`; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); } g.restore();
  const grain = document.createElement("canvas"); grain.width = grain.height = 256; { const q = grain.getContext("2d"), im = q.createImageData(256, 256); for (let i = 0; i < im.data.length; i += 4) { const v = 120 + R() * 40; im.data[i] = im.data[i + 1] = im.data[i + 2] = v; im.data[i + 3] = 7; } q.putImageData(im, 0, 0); }

  const WHITE = hex("#fffef8"), SHADE = hex("#bfcbb0"), DEEP = hex("#8b9d7c"), ROSE = hex("#eed3c8"), LEAF = hex("#4f7a45"), LIT = hex("#a5c283"), DARK = hex("#2c5233");
  /** A petal from (0,0) along +x: l long, w wide, lift = how far it curls to the eye (-1 back .. 1 front), twist = shade side. */
  const petal = (l, w, lift, twist, bend, tint = 0) => {
    const n = 22, half = (t) => w * pow(sin(PI * pow(min(1, t * 0.94 + 0.045), 0.82)), 0.75) * 0.5, mid = (t) => bend * l * t * t;
    const path = () => { g.beginPath(); for (let i = 0; i <= 24; i++) { const t = i / 24; g.lineTo(l * t, mid(t) - half(t)); } for (let i = 24; i >= 0; i--) { const t = i / 24; g.lineTo(l * t, mid(t) + half(t)); } g.closePath(); };
    g.save(); g.shadowColor = "rgba(70,92,60,.42)"; g.shadowBlur = 0.9 * K; g.shadowOffsetX = 0.25 * K; g.shadowOffsetY = 0.45 * K; path(); g.fillStyle = css(WHITE); g.fill(); g.restore();
    g.save(); path(); g.clip();
    for (let k = 0; k < n; k++) { const v = (k + 0.5) / n * 2 - 1, cup = v * v, lum = 0.5 + 0.5 * (v * twist) - 0.35 * cup * (lift > 0 ? 1 : 0.5); // across
      const q = g.createLinearGradient(0, 0, l, 0), base = mix(SHADE, WHITE, 0.48 + lum * 0.95); q.addColorStop(0, css(mix(base, DEEP, 0.55))); q.addColorStop(0.22, css(mix(base, SHADE, 0.35))); q.addColorStop(0.55, css(base)); q.addColorStop(0.9, css(mix(base, WHITE, 0.65))); q.addColorStop(1, css(mix(mix(base, WHITE, 0.4), ROSE, tint)));
      g.strokeStyle = q; g.lineWidth = (w / n) * 1.5; g.beginPath(); for (let i = 0; i <= 14; i++) { const t = i / 14; g.lineTo(l * t, mid(t) + half(t) * v); } g.stroke(); }
    g.lineWidth = 0.05; for (let k = -3; k <= 3; k++) { g.strokeStyle = css(DEEP, k ? 0.16 : 0.34); g.beginPath(); for (let i = 1; i <= 13; i++) { const t = i / 15; g.lineTo(l * t, mid(t) + half(t) * k * 0.24); } g.stroke(); }
    g.restore(); path(); g.strokeStyle = css(DEEP, 0.38); g.lineWidth = 0.07; g.stroke();
  };
  const tube = (x0, y0, x1, y1, w0, w1, bow) => { // the long neck of a floret
    const nx = y0 - y1, ny = x1 - x0, L = hypot(nx, ny), ux = nx / L, uy = ny / L, at = (t) => { const b = sin(t * PI) * bow; return [x0 + (x1 - x0) * t + ux * b, y0 + (y1 - y0) * t + uy * b]; };
    for (let k = 0; k < 13; k++) { const v = (k / 12) * 2 - 1, lum = 0.55 - 0.45 * v - 0.25 * v * v; g.lineWidth = 0.34; for (let i = 0; i < 12; i++) { const t = i / 12, t2 = (i + 1.2) / 12, a = at(t), b = at(min(1, t2)), w = w0 + (w1 - w0) * pow(t, 1.5); g.strokeStyle = css(mix(mix(LEAF, LIT, 0.55 + lum * 0.5), mix(SHADE, WHITE, lum + 0.25), pow(t, 0.7) * 1.1)); g.beginPath(); g.moveTo(a[0] + ux * v * w, a[1] + uy * v * w); g.lineTo(b[0] + ux * v * w, b[1] + uy * v * w); g.stroke(); } }
  };
  const bloom = (x, y, r, face, side) => { // open flower; face = direction it looks to
    g.save(); g.translate(x, y); const sq = 0.62 + 0.3 * R(); g.rotate(face); const back = [], front = []; const off = R() * 1;
    for (let i = 0; i < 6; i++) { const a = off + (i * PI) / 3 + J(0.16); (i % 2 ? back : front).push(a); }
    const put = (a, k, lift) => { g.save(); g.scale(sq, 1); g.rotate(a); petal(r * k * (0.96 + R() * 0.1), r * 0.56, lift, cos(a + face + 2.2) * 0.9, J(0.22), 0.25); g.restore(); };
    back.forEach((a) => put(a, 1, -0.5)); front.forEach((a) => put(a, 0.93, 0.6));
    g.scale(sq, 1); const q = g.createRadialGradient(0, 0, 0, 0, 0, r * 0.26); q.addColorStop(0, "rgba(96,118,72,.95)"); q.addColorStop(0.55, "rgba(150,168,116,.55)"); q.addColorStop(1, "rgba(200,212,176,0)"); g.fillStyle = q; g.beginPath(); g.arc(0, 0, r * 0.26, 0, 7); g.fill();
    for (let i = 0; i < 6; i++) { const a = (i * PI) / 3 + 0.3, d = r * 0.13; g.save(); g.translate(cos(a) * d, sin(a) * d); g.rotate(a + 0.6); g.fillStyle = "#c79a3a"; g.beginPath(); g.ellipse(0, 0, r * 0.065, r * 0.026, 0, 0, 7); g.fill(); g.fillStyle = "#f0d27c"; g.beginPath(); g.ellipse(-r * 0.01, -r * 0.008, r * 0.04, r * 0.012, 0, 0, 7); g.fill(); g.restore(); } g.restore();
  };
  const bud = (x0, y0, x1, y1, w, open) => { tube(x0, y0, x0 + (x1 - x0) * 0.55, y0 + (y1 - y0) * 0.55, w * 0.34, w * 0.42, 0.3); const a = Math.atan2(y1 - y0, x1 - x0), l = hypot(x1 - x0, y1 - y0) * 0.6; g.save(); g.translate(x0 + (x1 - x0) * 0.42, y0 + (y1 - y0) * 0.42); g.rotate(a); petal(l, w * 1.5, 0.4, -0.7, 0.05 + open, 0.7); petal(l * 0.97, w * 1.5, 0.4, 0.8, -0.05 - open, 0.7); petal(l * 0.95, w * 1.15, 0.8, -0.35, 0, 0.8); g.restore(); };
  const bract = (x, y, a, l) => { g.save(); g.translate(x, y); g.rotate(a); const q = g.createLinearGradient(0, 0, l, 0); q.addColorStop(0, css(LEAF)); q.addColorStop(1, css(LIT)); g.fillStyle = q; g.beginPath(); g.moveTo(0, -0.5); g.quadraticCurveTo(l * 0.5, -0.9, l, 0); g.quadraticCurveTo(l * 0.5, 0.9, 0, 0.5); g.fill(); g.strokeStyle = css(DARK, 0.5); g.lineWidth = 0.07; g.stroke(); g.restore(); };
  const leaf = (pts, w) => { // long grass leaf along a curve
    const [a, b, c, d] = pts, P = (t) => [0, 1].map((k) => (1 - t) ** 3 * a[k] + 3 * (1 - t) ** 2 * t * b[k] + 3 * (1 - t) * t * t * c[k] + t ** 3 * d[k]), N = 60;
    for (let k = 0; k < 17; k++) { const v = (k / 16) * 2 - 1; const col = mix(mix(DARK, LEAF, 0.35 + 0.5 * (1 - v)), LIT, v < 0.05 ? 0.42 + 0.2 * v : 0.05); g.strokeStyle = css(Math.abs(v) < 0.08 ? mix(LIT, WHITE, 0.25) : col); g.lineWidth = (w / 17) * 2.5; g.beginPath(); for (let i = 0; i <= N; i++) { const t = i / N, p = P(t), q = P(min(1, t + 0.01)), o = P(max(0, t - 0.01)), dx = q[0] - o[0], dy = q[1] - o[1], L = hypot(dx, dy), h = w * sin(PI * pow(min(1, t * 0.96 + 0.03), 0.6)) * v; g.lineTo(p[0] - (dy / L) * h, p[1] + (dx / L) * h); } g.stroke(); }
  };
  /** One stem: curve, then florets in pairs from the top (buds) down (open flowers). */
  const stem = ([a, b, c, d], n, size, t0) => {
    const P = (t) => [0, 1].map((k) => (1 - t) ** 3 * a[k] + 3 * (1 - t) ** 2 * t * b[k] + 3 * (1 - t) * t * t * c[k] + t ** 3 * d[k]);
    for (let k = 0; k < 9; k++) { const v = k / 4 - 1; g.strokeStyle = css(mix(mix(LEAF, LIT, 0.75 - 0.5 * v), DARK, v > 0.4 ? 0.3 : 0)); g.lineWidth = 0.28; g.beginPath(); for (let i = 0; i <= 50; i++) { const t = i / 50, p = P(t), q = P(t + 0.01), dx = q[0] - p[0], dy = q[1] - p[1], L = hypot(dx, dy), w = 0.95 - 0.6 * t; g.lineTo(p[0] - (dy / L) * w * v, p[1] + (dx / L) * w * v); } g.stroke(); }
    const list = []; for (let i = 0; i < n; i++) list.push(i);
    for (const i of list) { const u = i / (n - 1), t = 1 - (1 - t0) * u, p = P(t), q = P(t - 0.01), dir = Math.atan2(p[1] - q[1], p[0] - q[0]), sd = i % 2 ? 1 : -1, spread = 0.25 + 0.8 * pow(u, 0.6), a = dir + sd * spread + J(0.18), len = size * (0.42 + 0.72 * u);
      const x = p[0] + cos(a) * len, y = p[1] + sin(a) * len;
      if (u < 0.5) { bract(p[0], p[1], a + sd * 0.35, 2 + 2 * u); bud(p[0], p[1], x, y, size * (0.1 + 0.16 * u), u > 0.36 ? 0.14 : 0); }
      else { bract(p[0], p[1], a + sd * 0.4, 3.4); tube(p[0], p[1], x, y, 0.55, 1.15, sd * 0.9); bloom(x + cos(a) * 0.7, y + sin(a) * 0.7, size * (0.36 + 0.34 * u), a, sd); } }
  };
  leaf([[97, 206], [90, 176], [80, 150], [61, 139]], 2.3); leaf([[88, 206], [76, 186], [60, 178], [43, 180]], 2);
  stem([[99, 205], [99, 160], [101, 110], [91, 62]], 12, 10.5, 0.46);
  leaf([[92, 206], [93, 176], [99, 150], [105, 130]], 2.3);
  stem([[86, 206], [84, 170], [82, 140], [67, 113]], 12, 12, 0.42);
  stem([[101, 120], [97, 80], [95, 40], [79, 12]], 15, 12.5, 0.3);
  leaf([[80, 206], [70, 196], [56, 192], [34, 196]], 1.9); leaf([[96, 206], [84, 196], [78, 186], [71, 168]], 2.1);
  g.fillStyle = g.createPattern(grain, "repeat"); g.save(); g.scale(1 / K, 1 / K); g.fillRect(0, 0, 100 * K, 200 * K); g.restore();
}, { k: 18, quality: 86 });
