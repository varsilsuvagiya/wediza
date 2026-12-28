// Event picture inside its own arched enamel tile, and the same arch left open for a couple's own photo.
import * as M from "./motifs.mjs";
import * as C from "./compose.mjs";
import * as E from "./events.mjs";
import { Relief, hex, mix, clamp } from "./studio.mjs";
const COL = {
  haldi: ["#8a6206", "#dba520"], mehndi: ["#0c4634", "#1f7d59"], dandiya: ["#5b1450", "#a8346f"], dhol: ["#0a4644", "#17827c"], mandap: ["#5c0f22", "#a3234a"], varmala: ["#0f3a5c", "#22709f"], diya: ["#3a1450", "#7a3a96"]
};

const arch = (W, H, u) => M.archPath(W / 2, 14 * u, 58 * u, W / 2 - 15 * u, H - 16 * u, 3, { bulge: 0.36, shoulder: 0.85 });

function tile(kind, u, w = 132, h = 166) {
  const W = w * u, H = h * u, R = new Relief(W, H), cx = W / 2, [c1, c2] = COL[kind].map(hex);
  const p = arch(W, H, u);
  const jl = C.jaal(20 * u, 34 * u);
  R.draw(p, {
    bevel: 2, depth: 0, gloss: 0.4, steps: 26, fill: (x, y) => {
      const q = Math.hypot((x - cx) / (W * 0.6), (y - H * 0.5) / (H * 0.55));
      return mix(c2, c1, clamp(q * 1.05)).map((c) => c * (1 + 0.14 * clamp(jl(x, y) * 0.5)));
    }
  });
  R.engrave((x, y) => jl(x, y) * 0.55, { path: p, gloss: 0.3 });
  moulding(R, p, u);
  E[kind](R, cx, H * 0.555, W * 0.7);
  return R.shade({ alpha: true });
}

function moulding(R, p, u) {
  R.mould(p, [-10 * u, 2.6 * u], (s) => {
    const r = -s / u;
    if (r < 3.4)
      return C.gold(Math.sin(((r + 2.6) / 6) * Math.PI) * 2.6 * u);
    if (r < 6.6)
      return { h: 0, metal: 0, col: hex("#0d4a48"), gloss: 0.6 };
    return C.gold(Math.sin(((r - 6.6) / 3.4) * Math.PI) * 1.5 * u);
  }, { shadow: { r: 5 * u, a: 0.5, dy: 3 * u } });
}

/** only the gold and peacock moulding, see-through in the middle */
function tileFrame(u, w = 132, h = 166) {
  const W = w * u, H = h * u, R = new Relief(W, H);
  moulding(R, arch(W, H, u), u);
  return R.shade({ alpha: true });
}

export { tile, tileFrame };
