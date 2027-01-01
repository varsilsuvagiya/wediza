// Art of the grand opening card "Pagdi": a wound leheriya turban with a brooch on its stand, its tail falls past the words. Scene: go-pagdi.scene.js
//   node scripts/render/bizcard/go-pagdi.mjs [width=1080] [lights=64] [out]
import { argv, mesh } from "./go-shutter.kit.mjs";
await mesh("go-pagdi", { ...argv(1080, 64), quality: 80 });
