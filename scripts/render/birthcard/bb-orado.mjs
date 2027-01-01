// Art of the birth card "Orado": the nursery at bedtime as a stage set, front wall taken away.
//   node scripts/render/birthcard/bb-orado.mjs [room] [quick]
import { mesh } from "./bb-gubbaro.kit.mjs";

await mesh("bb-orado", "room", { W: 1080, N: 90, quality: 82 });
