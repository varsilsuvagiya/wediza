// Art of the grand opening card "Anavaran": gold silk slips off a black plinth in three beams of light. Scene: go-anavaran.scene.js
//   node scripts/render/bizcard/go-anavaran.mjs [width=1080] [lights=64] [out]
import { argv, mesh } from "./go-shutter.kit.mjs";
await mesh("go-anavaran", { ...argv(1080, 64), quality: 82 });
