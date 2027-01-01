// Art of the birth card "Phugga": a felt bear carried off by nine glossy balloons.
//   node scripts/render/birthcard/bb-phugga.mjs [scene] [quick]
import { mesh } from "./bb-gubbaro.kit.mjs";

await mesh("bb-phugga", "scene", { W: 1080, N: 72, quality: 84 });
