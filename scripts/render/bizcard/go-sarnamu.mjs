// Art of the grand opening card "Sarnamu" (address): an invented city map with one route that ends at a pin.
//   node scripts/render/bizcard/go-sarnamu.mjs [K] [out]
// Streets are a bent grid: W(u, v) turns a street corner into a place on the card, so the route always follows a real street.
import { paint } from "./go-thali.kit.mjs";

await paint("go-sarnamu", (g) => {
  let s = 31; const R = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const C = { paper: "#ffffff", block: "#e3e7e6", house: "#d3d9d8", park: "#cfe0d0", water: "#bcd6e4", road: "#ffffff", ink: "#15191c", route: "#f0431c" };
  const top = 66, end = 149, a = -0.32, cs = Math.cos(a), sn = Math.sin(a);
  const W = (u, v) => { const x = u * 9.4, y = v * 8.2, b = 2.6 * Math.sin(u * 0.52 + 0.4) + 1.6 * Math.sin(v * 0.6); return [50 + x * cs - (y + b) * sn, 106 + x * sn + (y + b) * cs]; };
  g.fillStyle = C.paper; g.fillRect(0, 0, 100, 200);
  g.save(); g.beginPath(); g.rect(0, top, 100, end - top); g.clip(); g.fillStyle = C.block; g.fillRect(0, top, 100, end - top);
  const poly = (...p) => { g.beginPath(); p.forEach((q, i) => (i ? g.lineTo(...q) : g.moveTo(...q))); g.closePath(); };
  const way = (pts, w, c) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); pts.forEach((q, i) => (i ? g.lineTo(...q) : g.moveTo(...q))); g.stroke(); };
  const row = (f, n = 90) => Array.from({ length: n + 1 }, (_, i) => f(i / n));
  const park = new Set(["-3,-2", "-2,-2", "2,2", "3,2", "-5,2", "4,-5", "-2,5"]);
  for (let u = -10; u < 10; u++) for (let v = -10; v < 10; v++) {
    if (park.has(`${u},${v}`)) { poly(W(u, v), W(u + 1, v), W(u + 1, v + 1), W(u, v + 1)); g.fillStyle = C.park; g.fill(); for (let k = 0; k < 9; k++) { const q = W(u + 0.16 + R() * 0.68, v + 0.18 + R() * 0.64); g.fillStyle = "#b4cfb8"; g.beginPath(); g.arc(q[0], q[1], 0.5 + R() * 0.45, 0, 7); g.fill(); } continue; }
    // buildings: each block split into lots round a yard
    const n = 2 + ((R() * 3) | 0); for (const [v0, v1] of [[0.13, 0.42], [0.56, 0.87]]) for (let k = 0; k < n; k++) { if (R() < 0.14) continue; const x0 = 0.11 + (k * 0.79) / n, x1 = x0 + 0.79 / n - 0.035, d = R() * 0.1; poly(W(u + x0, v + v0 + d * (v0 < 0.5 ? 1 : 0)), W(u + x1, v + v0 + d * (v0 < 0.5 ? 1 : 0)), W(u + x1, v + v1 - d * (v0 > 0.5 ? 1 : 0)), W(u + x0, v + v1 - d * (v0 > 0.5 ? 1 : 0))); g.fillStyle = C.house; g.globalAlpha = 0.55 + 0.45 * R(); g.fill(); g.globalAlpha = 1; }
  }
  for (let k = -10; k <= 10; k++) { const w = k % 3 === 0 ? 1.7 : 0.85; way(row((t) => W(k, -10 + 20 * t)), w, C.road); way(row((t) => W(-10 + 20 * t, k)), k % 4 === 0 ? 1.9 : 0.85, C.road); }
  // river with two bridges, a diagonal avenue, a ring
  const river = row((t) => { const y = top - 6 + (end - top + 12) * t; return [15 + 9 * Math.sin(t * 3.4 + 0.3) + 3 * t, y]; }); way(river, 15.4, C.road); way(river, 13.2, C.water);
  for (const o of [-3.4, 0.6, 4]) { g.save(); g.setLineDash([3 + o * 0.2, 7]); way(river.map(([x, y]) => [x + o, y]), 0.22, "#d9e9f1"); g.restore(); }
  for (const v of [-4, 0, 4]) way(row((t) => W(-9 + 8.5 * t, v)), 2.3, C.road);
  const av = row((t) => [22 + 90 * t, end + 4 - 74 * t - 7 * Math.sin(t * 3.1)]); way(av, 3.3, C.road); way(av, 0.22, "#c9d0cf");
  const c0 = W(2, -1); for (const r of [7.2, 4.4]) { g.beginPath(); g.arc(c0[0], c0[1], r, 0, 7); g.fillStyle = r > 5 ? C.road : C.park; g.fill(); }
  g.restore();

  // The route: out of the date below the map, over the streets, round the circle, to the pin
  const P = [[11.2, 161], [11.2, 152]], leg = (u0, v0, u1, v1) => row((t) => W(u0 + (u1 - u0) * t, v0 + (v1 - v0) * t), 20);
  const path = [...P, ...leg(-3, 5, -3, 4), ...leg(-3, 4, 0, 4), ...leg(0, 4, 0, 1), ...leg(0, 1, 2, 1), ...leg(2, 1, 2, -0.2), ...leg(3, -1, 4, -1)];
  const trace = () => { g.beginPath(); g.moveTo(...path[0]); for (let i = 1; i < path.length - 1; i++) { const [x, y] = path[i], n = path[i + 1]; if (Math.hypot(n[0] - x, n[1] - y) > 5) g.lineTo(x, y); else g.quadraticCurveTo(x, y, (x + n[0]) / 2, (y + n[1]) / 2); } g.lineTo(...path.at(-1)); };
  trace(); g.strokeStyle = "#ffffff"; g.lineWidth = 3.1; g.stroke(); trace(); g.strokeStyle = C.route; g.lineWidth = 1.75; g.stroke();
  const [px, py] = path.at(-1); console.log("pin", px.toFixed(1), py.toFixed(1));
  g.fillStyle = "rgba(20,30,35,.20)"; g.beginPath(); g.ellipse(px + 1.6, py + 0.3, 4.6, 1.5, -0.25, 0, 7); g.fill();
  g.fillStyle = C.route; g.beginPath(); g.moveTo(px, py); g.bezierCurveTo(px - 1.6, py - 4.5, px - 6.4, py - 7.2, px - 6.4, py - 12.4); g.arc(px, py - 12.4, 6.4, Math.PI, 0); g.bezierCurveTo(px + 6.4, py - 7.2, px + 1.6, py - 4.5, px, py); g.fill();
  g.fillStyle = "#fff"; g.beginPath(); g.arc(px, py - 12.4, 2.6, 0, 7); g.fill();
}, { quality: 88 });
