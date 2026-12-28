// Jewellery motifs: ear-drop with a bell, small flowers, scrolls with leaves.
import * as M from "./motifs.mjs";
import { T, S, Rot, chain, smooth, clamp } from "./studio.mjs";
const PEARL = { metal: 0, fill: "#fff4e2", gloss: 1.1 };

/** Jhumka (bell ear-drop). Hook at x,y. s = width of the bell. Returns total height. */
function jhumka(R, x, y, s, o = {}) {
  const sh = { dx: 0, dy: s * 0.05, r: s * 0.06, a: 0.5 };
  const a = o.a || "#8a1734", b = o.b || "#0f5a42";
  const top = o.strand ?? s * 1.1;
  const n = Math.max(1, Math.round(top / (s * 0.105)));
  for (let i = 0; i < n; i++)
    M.bead(R, x, y + (i + 0.5) * (top / n), s * (i % 5 === 4 ? 0.062 : 0.044), i % 5 === 4 ? {} : PEARL);
  let cy = y + top + s * 0.17;
  for (let i = 0; i < 8; i++)
    R.draw(M.petal(0.34, 0.5, 0.3), {
      m: chain(T(x, cy), Rot(i * 45), T(0, -s * 0.05), S(s * 0.15)), bevel: s * 0.03, depth: 0.9, fill: (u, v) => M.pink(clamp(-v)), gloss: 0.4, rim: { w: Math.max(0.7, s * 0.012) }, shadow: sh
    });
  R.gem(x, cy, s * 0.062, s * 0.062, a);
  cy += s * 0.2;
  R.draw(M.circ(s * 0.055), { m: T(x, cy), bevel: s * 0.05, depth: 1.3, metal: 1, shadow: sh });
  cy += s * 0.045;
  const w = s * 0.5, H = s * 0.52;
  const bell = `M${-s * 0.08} 0 C${-w * 0.62} ${H * 0.06} ${-w * 0.98} ${H * 0.42} ${-w} ${H} C${-w * 0.5} ${H * 1.1} ${w * 0.5} ${H * 1.1} ${w} ${H} C${w * 0.98} ${H * 0.42} ${w * 0.62} ${H * 0.06} ${s * 0.08} 0 Z`;
  R.puff(bell, {
    m: T(x, cy), high: s * 0.24, metal: 1, shadow: sh, bump: (u, v) => {
      const k = clamp(v / H);
      const q = u / (w * Math.sqrt(clamp(1 - Math.pow(1 - k, 2) * 0.96) + 0.02));
      return Math.cos(Math.asin(clamp(q, -0.999, 0.999)) * 9) * s * 0.013 * smooth(0.12, 0.5, k) * (1 - smooth(0.82, 0.9, k));
    }
  });
  // enamel drops on the bell
  for (const q of [-0.72, -0.38, 0, 0.38, 0.72])
    R.draw(M.petal(0.3, 0.4, 0.3), {
      m: chain(T(x + q * w * 0.93, cy + H * (0.84 + 0.055 * (1 - q * q))), Rot(q * 20), S(s * 0.2 * (1 - 0.35 * q * q), s * 0.25)), bevel: s * 0.03, depth: 0.7, fill: Math.abs(q) === 0.38 ? b : a, gloss: 0.8, rim: { w: Math.max(0.6, s * 0.01) }
    });
  const band = [], low = [];
  for (let i = 0; i <= 40; i++) {
    const t = i / 40;
    const px = x - w * 1.02 + 2.04 * w * t;
    const py = cy + H + s * 0.02 + 0.075 * H * (1 - Math.pow(2 * t - 1, 2));
    band.push([px, py]);
    low.push([px, py + s * 0.055]);
  }
  R.draw(M.ribbon(band, s * 0.062, s * 0.062), { bevel: s * 0.03, depth: 1.3, metal: 1, shadow: sh });
  const m = Math.round(w * 2 / (s * 0.092));
  for (let i = 0; i <= m; i++) {
    const t = i / m, q = 2 * t - 1, px = x + q * w * 0.97, py = cy + H + s * 0.085 + 0.075 * H * (1 - q * q);
    M.bead(R, px, py, s * 0.034, PEARL);
    M.bead(R, px, py + s * 0.062, s * 0.026, {});
    if (i % 2 === 0) {
      R.draw(M.petal(0.42, 0.62, 0.5), {
        m: chain(T(px, py + s * 0.085), Rot(180), S(s * 0.1)), bevel: s * 0.03, depth: 1, fill: i % 4 ? b : a, gloss: 0.9, rim: { w: Math.max(0.5, s * 0.008) }, shadow: { dx: 0, dy: 1, r: 2, a: 0.4 }
      });
    }
  }
  return cy + H + s * 0.25 - y;
}

/** small five petal flower */
function blossom(R, x, y, r, rot = 0, o = {}) {
  const pal = o.pal || M.cream;
  for (let i = 0; i < (o.n || 6); i++)
    R.draw(M.petal(0.4, 0.56, 0.42), {
      m: chain(T(x, y), Rot(rot + (i * 360) / (o.n || 6)), S(r)), bevel: r * 0.2, depth: 0.7, fill: M.petalFill(0.4, pal, 0.08), gloss: 0.3, rim: { w: Math.max(0.7, r * 0.035) }, shadow: { dx: 0, dy: r * 0.05, r: r * 0.08, a: 0.4 }
    });
  M.bead(R, x, y, r * 0.17, {});
  for (let i = 0; i < 7; i++)
    M.bead(R, x + Math.cos((i / 7) * 6.283) * r * 0.25, y + Math.sin((i / 7) * 6.283) * r * 0.25, r * 0.052, {});
}

/** Islimi scroll: a stem that spirals inwards round a flower, leaves on the outside. */
function scroll(R, x, y, r, a0, dir, o = {}) {
  const turns = o.turns ?? 1.18, pts = [], N = 46;
  for (let i = 0; i <= N; i++) {
    const t = i / N, a = ((a0 + dir * t * turns * 360) * Math.PI) / 180, q = r * (1 - 0.6 * Math.pow(t, 1.15));
    pts.push([x + Math.cos(a) * q, y + Math.sin(a) * q]);
  }
  const w = o.w ?? Math.max(2.2, r * 0.075);
  R.draw(M.ribbon(pts, w, w * 0.5), { bevel: w * 0.55, depth: 1.25, metal: 1, shadow: { dx: 0, dy: w * 0.7, r: w * 0.9, a: 0.5 } });
  const lf = o.leaves ?? 7;
  for (let i = 0; i < lf; i++) {
    const k = Math.round(((i + 0.55) / lf) * N * 0.86), p = pts[k], q = pts[Math.min(N, k + 1)];
    const tan = (Math.atan2(q[1] - p[1], q[0] - p[0]) * 180) / Math.PI;
    const out = (Math.atan2(p[1] - y, p[0] - x) * 180) / Math.PI;
    const L = r * (0.46 - 0.2 * (k / N));
    let d = out - tan;
    while (d > 180)
      d -= 360;
    while (d < -180)
      d += 360;
    const ang = tan + d * 0.52 + 90;
    M.leaf(R, p[0], p[1], L, ang, { w: 0.27, veins: 6 });
    if (i % 2 === 0) {
      const p2 = pts[Math.min(N, k + 3)];
      const inn = ang - d * 1.02;
      M.leaf(R, p2[0], p2[1], L * 0.55, inn, { w: 0.26, veins: 5 });
    }
  }
  const c = pts[N];
  const f = o.flower || "lotus";
  const fr = o.fr ?? r * 0.46;
  if (f === "lotus")
    M.lotus(R, x, y + fr * 0.36, fr, o.rot || 0);
  else if (f === "bud")
    M.bud(R, c[0], c[1], fr * 1.1, o.rot || 0);
  else
    blossom(R, x, y, fr * 0.86, 12, f === "pink" ? { pal: M.pink } : {});
  return pts;
}

export { jhumka, blossom, scroll, PEARL };
