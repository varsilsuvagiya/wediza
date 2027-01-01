// Draws public/templates/ecard/ec-raat-rani/scene.webp (see ec-raat-rani.scene.js, Canvas 2D on the CPU).
//   node scripts/render/ecard/ec-raat-rani.mjs [draft.png]   a draft is 540 px wide and is not installed
import { chromium } from "playwright-core";
import { readFileSync } from "node:fs";
import { mkdir } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const draft = process.argv[2], here = (p) => fileURLToPath(new URL(p, import.meta.url)), t0 = Date.now();
const browser = await chromium.launch({ channel: "chrome", args: ["--disable-gpu"] });
let png;
try {
  const page = await browser.newPage(); let fail; page.on("pageerror", (e) => (fail = e));
  await page.setContent(`<body><script>(()=>{const DRAFT=${!!draft};${readFileSync(here("ec-raat-rani.scene.js"), "utf8")}})()</script>`);
  if (fail) throw fail;
  png = Buffer.from(await page.evaluate(() => document.getElementById("c").toDataURL("image/png").split(",")[1]), "base64");
} finally { await browser.close(); }
const img = sharp(png).removeAlpha().resize(draft ? 540 : 1080, null, { kernel: "lanczos3" });
if (draft) await img.toFile(draft);
else {
  const dir = here("../../../public/templates/ecard/ec-raat-rani/"); await mkdir(dir, { recursive: true });
  const info = await img.webp({ quality: 84, effort: 6, smartSubsample: true }).toFile(`${dir}scene.webp`);
  console.log("scene.webp", Math.round(info.size / 1024), "KB");
}
console.log(Math.round((Date.now() - t0) / 1000), "s");
