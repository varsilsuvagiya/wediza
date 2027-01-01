// Art of the grand opening card "Genda": a marigold garland across a carved door, brass scissors on a thali. Scene: go-genda.scene.js
//   node scripts/render/bizcard/go-genda.mjs [width=1080] [lights=64] [out]
import { argv, mesh } from "./go-shutter.kit.mjs";
await mesh("go-genda", { ...argv(1080, 64), quality: 80 });
