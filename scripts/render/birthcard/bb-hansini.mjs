// Art of the birth card "Hansini": a cygnet between its mother's wings, and a string of pearls.   node scripts/render/birthcard/bb-hansini.mjs [wings|pearls] [quick]
import { mesh } from "./bb-satrangi.kit.mjs";

await mesh("bb-hansini", "wings", { N: 64, quality: 82 });
await mesh("bb-hansini", "pearls", { N: 48, quality: 84 });
