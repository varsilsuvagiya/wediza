// Art of the birth card "Meghdhanush": five painted wooden arches on a cream table, and a half sun that stands under them when there is no photo. Scene: bb-meghdhanush.scene.js
//   node scripts/render/birthcard/bb-meghdhanush.mjs [out folder] [all|arches|sun] [width] [lights]
import { mesh } from "./bb-pagla.kit.mjs";
const dir = process.argv[2] ?? "public/templates/birthcard/bb-meghdhanush", only = process.argv[3] ?? "all", W = Number(process.argv[4] ?? 1080), N = Number(process.argv[5] ?? 64);
if (only !== "sun") await mesh("bb-meghdhanush", { W, N, quality: 84, out: `${dir}/arches.webp` });
if (only !== "arches") await mesh("bb-meghdhanush", { W: Math.round(W * 0.36), N, part: "sun", quality: 86, out: `${dir}/sun.webp` });
