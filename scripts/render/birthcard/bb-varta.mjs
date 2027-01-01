// Art of the birth card "Varta": an open pop-up book, a paper village stands on the fold.
//   node scripts/render/birthcard/bb-varta.mjs [book] [quick]
import { mesh } from "./bb-gubbaro.kit.mjs";

await mesh("bb-varta", "book", { W: 1080, N: 90, quality: 82 });
