// Art of the birth card "Rui": a needle-felted bear asleep on cotton clouds, seen from above, and a wooden star for the weight. Scene: bb-rui.scene.js
//   node scripts/render/birthcard/bb-rui.mjs [out folder] [scene|star] [width] [lights]
import { mesh } from "./bb-pagla.kit.mjs";
const dir = process.argv[2] ?? "public/templates/birthcard/bb-rui", only = process.argv[3], W = Number(process.argv[4] ?? 1080), N = Number(process.argv[5] ?? 48);
if (only !== "star") await mesh("bb-rui", { W, N, quality: 80, out: `${dir}/scene.webp` });
if (only !== "scene") await mesh("bb-rui", { W: Math.round(W / 2.7), N, part: "star", quality: 84, out: `${dir}/star.webp` });
