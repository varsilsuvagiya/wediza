// Art of the birth card "Gubbaro": striped fabric balloon, cane basket, sandbag, blanket bundle and the sky.
//   node scripts/render/birthcard/bb-gubbaro.mjs [balloon|basket|bag|bundle|sky] [quick]
import { mesh, paint } from "./bb-gubbaro.kit.mjs";

await mesh("bb-gubbaro", "balloon", { W: 1000, N: 60, quality: 80 });
await mesh("bb-gubbaro", "basket", { W: 1080, N: 60 });
await mesh("bb-gubbaro", "bag", { W: 1080, N: 60 });
await mesh("bb-gubbaro", "bundle", { W: 1080, N: 60 });
await paint("bb-gubbaro", "sky", (g, K) => {
  const f = g.createLinearGradient(0, 0, 0, 200); f.addColorStop(0, "#9cc9e8"); f.addColorStop(0.45, "#cfe6f5"); f.addColorStop(0.8, "#eef3ee"); f.addColorStop(1, "#fff1d8"); g.fillStyle = f; g.fillRect(0, 0, 100, 200);
  // high thin cloud, then soft banks at the foot, built up from many puffs lit from the upper left
  K.seed(21);
  const bank = (x0, x1, y, h, n, light, dark, a) => { for (let i = 0; i < n; i++) { const t = K.R(), x = x0 + (x1 - x0) * t, top = y - h * (0.35 + 0.65 * K.noise(x * 0.07 + y, 3)) * Math.sin(Math.PI * Math.min(1, Math.max(0, t))) ** 0.5, v = K.R(), yy = top + (y + 4 - top) * v, r = 2.2 + 6.5 * v * K.R() + 1.5; const q = g.createRadialGradient(x - r * 0.35, yy - r * 0.45, 0, x, yy, r); q.addColorStop(0, `rgba(${light},${a})`); q.addColorStop(0.6, `rgba(${dark},${a * 0.5})`); q.addColorStop(1, `rgba(${dark},0)`); g.fillStyle = q; g.fillRect(x - r, yy - r, 2 * r, 2 * r); } };
  bank(-10, 34, 122, 8, 260, "255,255,255", "236,243,249", 0.2); bank(70, 112, 134, 8, 260, "255,255,255", "236,243,249", 0.2);
  bank(-12, 60, 204, 26, 900, "255,253,247", "250,240,226", 0.28); bank(40, 114, 206, 20, 900, "255,252,244", "250,236,218", 0.28);
  K.grain(g, 0.02);
}, { quality: 70 });
