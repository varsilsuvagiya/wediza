// Draws public/templates/ecard/ec-neel-kamal/card.webp. Usage: node scripts/render/ecard/ec-neel-kamal.mjs [draft.png]
import { draw } from "./ec-meadow.mjs";

await draw("ec-neel-kamal", process.argv[2], 84);
