// The peacock feather with its eye, used in the crest, the train and the brooch.
import { T, S, chain, clamp, ramp } from "./relief.mjs";

const trainC = ramp([[0, "#123f2c"], [0.4, "#1d6a45"], [0.75, "#5d9a4a"], [1, "#b9b75a"]]);

/** rounded train feather: base 0,0, round tip 0,-1, eye near the tip */
const FE = (w) => `M0 0 C${w * 0.3} -0.16 ${w * 1.02} -0.4 ${w} -0.68 C${w * 0.96} -0.92 ${w * 0.5} -1 0 -1 C${-w * 0.5} -1 ${-w * 0.96} -0.92 ${-w} -0.68 C${-w * 1.02} -0.4 ${-w * 0.3} -0.16 0 0 Z`;
const EYE = "M0 0.5 C0.3 0.46 0.52 0.2 0.5 -0.08 C0.48 -0.36 0.26 -0.5 0 -0.5 C-0.26 -0.5 -0.48 -0.36 -0.5 -0.08 C-0.52 0.2 -0.3 0.46 0 0.5 Z";
const HEART = "M0 0.46 C0.3 0.36 0.5 0.1 0.46 -0.18 C0.42 -0.44 0.14 -0.46 0 -0.24 C-0.14 -0.46 -0.42 -0.44 -0.46 -0.18 C-0.5 0.1 -0.3 0.36 0 0.46 Z";

function plume(R, m, L, o = {}) {
  const w = o.w ?? 0.34, rim = Math.max(0.6, L * 0.012);
  R.draw(FE(w), {
    m, bevel: L * w * 0.6, depth: 0.55, gloss: 0.3, shadow: { dx: 0, dy: L * 0.03, r: L * 0.05, a: 0.55 }, rim: { w: rim }, fill: (u, v) => {
      const t = clamp(-v), b = Math.sin((t * 1.0 - Math.abs(u) * 1.7) * 70) * 0.5 + 0.5;
      const c = trainC(clamp(0.1 + t * 0.5 + (Math.abs(u) / w) * 0.32));
      return c.map((q) => q * (0.74 + 0.36 * b));
    }
  });
  const D = (s, fill, metal, p = EYE, y = -0.66) => R.draw(p, { m: chain(m, T(0, y), S(s * 0.92, s)), bevel: L * s * 0.2, depth: 0.8, fill, metal, gloss: 0.6 });
  D(0.5, "#c99b3f", 1);
  D(0.44, "#7d4a1a", 0);
  D(0.38, "#c8a23c", 0);
  D(0.32, "#1fa394", 0);
  D(0.225, "#1b3f9b", 0, HEART, -0.65);
  D(0.1, "#0a1033", 0, HEART, -0.645);
}

export { plume };
