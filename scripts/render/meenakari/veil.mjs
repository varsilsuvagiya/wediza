// Pearl veil (sehra): single strands, garnet hall behind it, and the name plaque that ties it together.
import * as K from "./studio.mjs";
import * as M from "./motifs.mjs";
import * as J from "./jewels.mjs";
import * as C from "./compose.mjs";
import { Relief, hex, mix, fbm, hash, smooth, clamp, T, S, chain } from "./studio.mjs";

/** one strand, u px per css px, len css px. kind 0..2 */
function strand(u, len, kind) {
  const w = Math.round(26 * u), h = Math.round((len + 40) * u), R = new Relief(w, h), x = w / 2;
  const p = 3.1 * u;
  let y = 2 * u, i = 0;
  const every = [9, 12, 7][kind];
  const end = len * u;
  while (y < end - 18 * u) {
    const n = i % (every * 2);
    if (n === every - 1) {
      y += p * 0.9;
      R.gem(x, y + p * 0.7, p * 0.92, p * 1.3, kind === 1 ? "#0f7a56" : "#a3163a");
      y += p * 2.7;
    }
    else if (n === every * 2 - 1) {
      M.bead(R, x, y + p * 0.4, p * 1.28, {});
      y += p * 2.35;
    }
    else if (n % every === 3 && kind !== 1) {
      M.bead(R, x, y, p * 0.62, {});
      y += p * 1.7;
    }
    else {
      M.bead(R, x, y, p * (0.92 + 0.08 * hash(i, kind)), J.PEARL);
      y += p * 1.92;
    }
    i++;
  }
  // end drop: small bell or pearl pear
  if (kind === 2) {
    J.jhumka(R, x, y - 2 * u, 19 * u, { strand: 3 * u, a: "#0f5a42", b: "#8a1734" });
  }
  else {
    M.bead(R, x, y, p * 0.8, {});
    R.puff("M0 -1 C0.3 -0.6 0.62 -0.1 0.62 0.3 C0.62 0.72 0.34 1 0 1 C-0.34 1 -0.62 0.72 -0.62 0.3 C-0.62 -0.1 -0.3 -0.6 0 -1 Z", {
      m: chain(T(x, y + 9.5 * u), S(7.4 * u)), high: 4 * u, fill: (a, b) => mix(hex("#fffaf0"), hex("#ecd3b4"), clamp(b * 0.5 + 0.3)), gloss: 1.2, shadow: { dx: 0, dy: 2 * u, r: 2 * u, a: 0.45 }
    });
    M.bead(R, x, y + 3 * u, p * 0.62, {});
  }
  return R.shade({ alpha: true });
}

/** hall behind the veil: garnet silk with a warm glow */
function hall(W, H, u) {
  const R = new Relief(W, H);
  const jl = C.jaal(34 * u, 58 * u);
  R.ground((x, y) => {
    const d = Math.hypot((x - W / 2) / (W * 0.5), (y - H * 0.42) / (H * 0.5));
    const n = fbm(x / (60 * u), y / (60 * u), 4);
    return mix(hex("#a3283f"), hex("#2c0610"), clamp(Math.pow(d, 0.9) * 0.95 + (n - 0.5) * 0.35)).map((c) => c * (1 + 0.22 * clamp(jl(x, y) * 0.5)));
  });
  R.engrave((x, y) => jl(x, y) * 0.55, { gloss: 0.2 });
  return R.shade();
}

/** the same hall for landscape screens, 1440 x 1000 */
function hallWide() {
  const W = 1440, H = 1000, u = 1.25;
  const R = new Relief(W, H);
  const jl = C.jaal(34 * u, 58 * u);
  R.ground((x, y) => {
    const d = Math.hypot((x - W / 2) / (W * 0.36), (y - H * 0.46) / (H * 0.52));
    const n = fbm(x / (60 * u), y / (60 * u), 4);
    return mix(hex("#a3283f"), hex("#2c0610"), clamp(Math.pow(d, 0.9) * 0.95 + (n - 0.5) * 0.35)).map((c) => c * (1 + 0.22 * clamp(jl(x, y) * 0.5)));
  });
  R.engrave((x, y) => jl(x, y) * 0.55, { gloss: 0.2 });
  return R.shade();
}

/** plaque: cusped cartouche, garnet enamel, gold and pearl rim, lotus crest above and lotus clasp below */
function plaque(u, w = 262, h = 292) {
  const W = Math.round((w + 44) * u);
  const H = Math.round((h + 150) * u);
  const R = new Relief(W, H);
  const cx = W / 2;
  const cy = (62 + h / 2) * u;
  const a = (w / 2) * u, b = (h / 2) * u;
  const q = [
    ["M", 0, -b], ["C", a * 0.2, -b * 0.93, a * 0.32, -b * 1.02, a * 0.5, -b * 0.93], ["C", a * 0.62, -b * 0.87, a * 0.74, -b * 0.9, a * 0.8, -b * 0.78], ["C", a * 0.98, -b * 0.76, a * 1.0, -b * 0.6, a * 0.95, -b * 0.48], ["C", a * 1.0, -b * 0.3, a, b * 0.3, a * 0.95, b * 0.48], ["C", a * 1.0, b * 0.6, a * 0.98, b * 0.76, a * 0.8, b * 0.78], ["C", a * 0.74, b * 0.9, a * 0.62, b * 0.87, a * 0.5, b * 0.93], ["C", a * 0.32, b * 1.02, a * 0.2, b * 0.93, 0, b]
  ];
  const all = [...q];
  const pts = [[0, -b], ...q.slice(1).map((c) => [c[5], c[6]])];
  for (let i = q.length - 1; i >= 1; i--) {
    const c = q[i], from = pts[i - 1];
    all.push(["C", -c[3], c[4], -c[1], c[2], -from[0], from[1]]);
  }
  all.push(["Z"]);
  const at = (s) => all.map((c) => (c[0] === "Z" ? c : [c[0], ...c.slice(1).map((v, i) => (i % 2 ? cy + v * s : cx + v * s))]));
  const P = at(1);
  R.draw(P, {
    bevel: 2, depth: 0, fill: "#0e4a48", gloss: 0.5, steps: 30, shadow: { dx: 0, dy: 12 * u, r: 16 * u, a: 0.7 }
  });
  R.mould(P, [-1 * u, 17 * u], (s) => {
    const r = s / u;
    if (r < 5)
      return { h: Math.sin(((r + 1) / 6) * Math.PI) * 2.8 * u, metal: 1 };
    if (r < 13) {
      const t = (r - 5) / 8;
      return {
        h: Math.sin(t * Math.PI) * 0.7 * u, metal: 0, col: mix(hex("#0b4240"), hex("#17756c"), Math.sin(t * Math.PI) * 0.7), gloss: 0.7
      };
    }
    return { h: Math.sin(((r - 13) / 4) * Math.PI) * 1.8 * u, metal: 1 };
  });
  const sd = R.lastSdf;
  const inner = (x, y) => sd[clamp(Math.round(y), 0, H - 1) * W + clamp(Math.round(x), 0, W - 1)];
  const fl = K.flatten(P, K.I, 60)[0];
  const put = [];
  for (const [x0, y0] of fl) {
    let x = x0, y = y0;
    for (let i = 0; i < 16; i++) {
      const s = inner(x, y) - 9 * u;
      const gx = (inner(x + 2, y) - inner(x - 2, y)) / 4;
      const gy = (inner(x, y + 2) - inner(x, y - 2)) / 4;
      const g = Math.hypot(gx, gy) || 1;
      x -= ((s * gx) / g) * 0.7;
      y -= ((s * gy) / g) * 0.7;
    }
    if (put.every((p) => Math.hypot(p[0] - x, p[1] - y) > 7.4 * u))
      put.push([x, y]);
  }
  for (const [x, y] of put)
    M.bead(R, x, y, 2.3 * u, J.PEARL);
  const jl = C.jaal(26 * u, 44 * u);
  return { R, P, at, cx, cy, W, H, jl, u, a, b };
}

function plaqueArt(u, w, h) {
  const o = plaque(u, w, h);
  const { R, cx, cy, W, H, jl, b } = o;
  const sd = R.lastSdf; // enamel field inside the rim
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const i = y * W + x, s = sd[i] / u;
      if (s < 16.4)
        continue;
      const c = smooth(16.4, 17.4, s);
      const n = fbm(x / (40 * u), y / (40 * u), 4);
      const d = Math.hypot((x - cx) / o.a, (y - cy) / o.b);
      const f = mix(hex("#8d1f3c"), hex("#560d20"), clamp(d * 0.85 + (n - 0.5) * 0.4)).map((q) => q * (0.66 + 0.34 * smooth(17, 40, s)) * (1 + 0.16 * clamp(jl(x, y) * 0.5)));
      R.put(i, c, f, 0, 0, 0, 0.5);
    }
  R.engrave((x, y) => {
    const s = sd[clamp(Math.round(y), 0, H - 1) * W + clamp(Math.round(x), 0, W - 1)] / u;
    return s > 18 ? jl(x, y) * 0.42 : 0;
  }, { gloss: 0.4 });
  M.lotus(R, cx, cy - b + 9 * u, 34 * u);
  for (const f of [-1, 1])
    M.bud(R, cx + f * 33 * u, cy - b + 5 * u, 22 * u, f * 54);
  return R;
}

export { strand, hall, hallWide, plaqueArt };
