// Art of the birth card "Satrangi": seven satin ribbons falling from a cotton cloud.   node scripts/render/birthcard/bb-satrangi.mjs [quick]
import { mesh } from "./bb-satrangi.kit.mjs";

await mesh("bb-satrangi", "bg", { N: 72, quality: 84 });
