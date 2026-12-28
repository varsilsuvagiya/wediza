// wall pieces around the door: niche with kalash, repeating frieze, large jaal tile
import * as M from "./motifs.mjs";
import * as J from "./jewels.mjs";
import * as C from "./compose.mjs";
import * as S from "./scene.mjs";
import { Relief, hex, mix, fbm, hash, smooth, clamp } from "./studio.mjs";

function niche(u) {
  const W = 170 * u, H = 770 * u, R = new Relief(W, H), nx = W / 2, dy = -60;
  const np = M.archPath(nx, (84 + dy) * u, (200 + dy) * u, 47 * u, (800 + dy) * u, 3, { bulge: 0.4, shoulder: 0.84 });
  R.draw(np, {
    bevel: 2, depth: 0, gloss: 0.35, fill: (x, y, d) => mix(hex("#5c0f22"), hex("#8f1f3e"), clamp(fbm(x / (40 * u), y / (40 * u), 4) * 1.1 - 0.1)).map((c) => c * (0.62 + 0.38 * smooth(0, 26 * u, d)))
  });
  R.engrave(C.jaal(24 * u, 42 * u), { path: np, gloss: 0.3 });
  R.mould(np, [-9 * u, 3 * u], (s) => {
    const r = -s / u;
    return r < 5 ? C.gold(Math.sin(((r + 3) / 8) * Math.PI) * 3 * u) : C.gold(Math.sin(((r - 5) / 4) * Math.PI) * 1.4 * u);
  }, { shadow: { r: 7 * u, a: 0.6, dy: 4 * u } });
  S.plant(R, nx, (712 + dy) * u, 330 * u, 38 * u);
  S.kalash(R, nx, (786 + dy) * u, 80 * u);
  J.jhumka(R, nx, (100 + dy) * u, 40 * u, { strand: 84 * u, a: "#0f5a42", b: "#8a1734" });
  return R.shade({ alpha: true });
}

function wallTile(u) {
  const P = 44 * u, Q = 76 * u, W = P * 4, H = Q * 2, R = new Relief(W, H), jl = C.jaal(P, Q);
  R.ground((x, y) => mix(hex("#063a3c"), hex("#0d5654"), clamp(jl(x, y) * 0.5)).map((c) => c * (0.985 + 0.03 * hash(Math.round(x), Math.round(y), 3))));
  R.engrave((x, y) => jl(x, y) * 0.8, { gloss: 0.32 });
  return R.shade();
}

export { niche, wallTile };
