// Draws public/templates/ecard/<card>/card.webp. Usage: node scripts/render/ecard/ec-meadow.mjs [draft.png]   (a draft is 540 px wide and not installed)
import { chromium } from "playwright-core";
import { readFileSync } from "node:fs";
import { mkdir } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

export async function draw(key, draft, quality = 82) {
  const here = (p) => fileURLToPath(new URL(p, import.meta.url));
  const browser = await chromium.launch({ channel: "chrome", args: ["--ignore-gpu-blocklist", "--enable-gpu", "--use-angle=d3d11"] });
  const page = await browser.newPage();
  page.on("pageerror", (e) => { console.error(e.message); process.exitCode = 1; browser.close(); });
  page.on("console", (m) => console.log(m.text()));
  const t0 = Date.now();
  await page.setContent(`<body><script>(()=>{const DRAFT=${!!draft};${readFileSync(here("ec-meadow.flora.js"), "utf8")}\n${readFileSync(here(`${key}.scene.js`), "utf8")}})()</script>`);
  await page.waitForFunction("window.done", null, { timeout: 200000 });
  const b64 = await page.evaluate(() => document.getElementById("c").toDataURL("image/png").split(",")[1]);
  await browser.close();
  const img = sharp(Buffer.from(b64, "base64")).removeAlpha();
  if (draft) await img.png().toFile(draft);
  else {
    const dir = here(`../../../public/templates/ecard/${key}/`);
    await mkdir(dir, { recursive: true });
    const info = await img.webp({ quality, effort: 6, smartSubsample: true }).toFile(`${dir}card.webp`);
    console.log("card.webp", Math.round(info.size / 1024), "KB");
  }
  console.log(Math.round((Date.now() - t0) / 1000), "s");
}
if (process.argv[1] === fileURLToPath(import.meta.url)) await draw("ec-meadow", process.argv[2]);
