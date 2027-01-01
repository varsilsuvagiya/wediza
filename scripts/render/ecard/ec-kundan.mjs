// Draws the art of the eCard "Kundan": a gold bangle set with polki stones and rubies on ink-black paper, rose petals at the foot.
//   node scripts/render/ecard/ec-kundan.mjs [width=1080] [samples=64] [out=public/templates/ecard/ec-kundan/scene.webp]
import { render } from "./ec-haan.mjs";

await render("ec-kundan", process.argv.slice(2), 84);
