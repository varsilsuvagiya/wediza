// Art of the birth card "Gulistan": a formal rose garden from straight above, and the small clipped bed that holds a fact.
//   node scripts/render/birthcard/bb-gulistan.mjs [garden|bed] [quick]
import { mesh } from "./bb-satrangi.kit.mjs";

await mesh("bb-gulistan", "garden", { N: 56, quality: 74 });
await mesh("bb-gulistan", "bed", { N: 56, quality: 80 });
