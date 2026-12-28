// Final shading: champagne gold with a studio reflection, glossy enamel.
import { Relief, ramp, clamp, lerp, smooth, hash, sharp } from "./sculpt.mjs";
const gold = ramp([
  [0, "#1f1004"], [0.12, "#4a2c0c"], [0.27, "#845820"], [0.43, "#b98d47"], [0.58, "#d6b36c"], [0.72, "#ebd29a"], [0.86, "#fbedc8"], [1, "#fffdf4"]
]);

const env = (q) => (q < 0 ? lerp(0.6, 0.98, Math.pow(clamp(-q), 0.72)) : q < 0.34 ? lerp(0.6, 0.17, smooth(0, 0.34, q)) : lerp(0.17, 0.46, smooth(0.34, 1, q)));
const L = [-0.42, -0.64, 0.644];
Relief.prototype.shade = function (o = {}) {
  const { w, h } = this, out = Buffer.alloc(w * h * 4);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const i = y * w + x, me = this.metal[i];
      const g = me > 0.02 ? 0.035 : 0.014;
      let nx = this.nx[i] + (hash(x, y, 7) - 0.5) * g, ny = this.ny[i] + (hash(x, y, 9) - 0.5) * g;
      const l = 1 / Math.sqrt(nx * nx + ny * ny + 1), X = nx * l, Y = ny * l, Z = l;
      const d = Math.max(0, X * L[0] + Y * L[1] + Z * L[2]);
      const hz = L[2] + 1;
      const hl = 1 / Math.hypot(L[0], L[1], hz);
      const sp = Math.max(0, (X * L[0] + Y * L[1] + Z * hz) * hl);
      const sh = this.sh[i], cover = this.a[i];
      const a = o.alpha ? cover + (1 - cover) * (1 - sh) * 0.92 : 1;
      if (a <= 0.003)
        continue;
      const dark = o.alpha ? cover / a : 1;
      const k = 0.6 + 0.66 * d, gl = this.gl[i];
      const s1 = Math.pow(sp, 38) * gl * 0.85 + Math.pow(clamp(Z * -Y * 1.9 - 0.42 + X * -0.3), 1.6) * gl * 0.28;
      let r = [0, 0, 0];
      for (let q = 0; q < 3; q++)
        r[q] = this.col[i * 3 + q] * k * sh + s1 * (0.35 + 0.65 * sh);
      if (me > 0.01) {
        const ry = 2 * Z * Y, rx = 2 * Z * X, q0 = ry * 0.86 + rx * 0.46;
        const t = clamp(0.56 * env(q0) + 0.44 * (0.12 + 0.72 * Math.pow(d, 1.25)) + 0.4 * Math.pow(sp, 46));
        const c = gold(t * (0.5 + 0.5 * sh));
        for (let q = 0; q < 3; q++)
          r[q] = lerp(r[q], c[q] * (0.66 + 0.34 * sh), me);
      }
      for (let q = 0; q < 3; q++)
        out[i * 4 + q] = Math.round(clamp(r[q]) * dark * 255);
      out[i * 4 + 3] = Math.round(clamp(a) * 255);
    }
  return sharp(out, { raw: { width: w, height: h, channels: 4 } });
};

/** Contact shadow layer for pieces exported with alpha: black pixels whose alpha is the cast shadow. */
Relief.prototype.withShadow = function () {
  return this;
};

export * from "./sculpt.mjs";
