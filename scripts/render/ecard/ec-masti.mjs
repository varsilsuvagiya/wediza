// Draws public/templates/ecard/ec-masti/scene.webp (see ec-masti.scene.js). Usage: node scripts/render/ecard/ec-masti.mjs [draft.png]   (a draft is 540 px wide and not installed)
import { chromium } from "playwright-core";
import { readFileSync } from "node:fs";
import { mkdir } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const draft = process.argv[2], here = (p) => fileURLToPath(new URL(p, import.meta.url));
const browser = await chromium.launch({ channel: "chrome" });
let png;
try {
  const page = await browser.newPage(); let fail; page.on("pageerror", (e) => (fail = e));
  await page.setContent(`<body><script>(()=>{const DRAFT=${!!draft};${readFileSync(here("ec-masti.scene.js"), "utf8")}})()</script>`);
  for (let i = 0; i < 200 && !fail && !(await page.evaluate("!!window.done")); i++) await page.waitForTimeout(200);
  if (fail) throw fail;
  png = Buffer.from(await page.evaluate(() => document.getElementById("c").toDataURL("image/png").split(",")[1]), "base64");
} finally { await browser.close(); }
if (draft) await sharp(png).removeAlpha().toFile(draft);
else {
  const dir = here("../../../public/templates/ecard/ec-masti/"); await mkdir(dir, { recursive: true });
  const info = await sharp(png).removeAlpha().resize(1080, 2160, { kernel: "lanczos3" }).webp({ quality: 76, effort: 6, smartSubsample: true }).toFile(`${dir}scene.webp`);
  console.log("scene.webp", Math.round(info.size / 1024), "KB");
}
