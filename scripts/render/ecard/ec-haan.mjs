// Draws the art of the eCard "Haan!": the word yes in Gujarati, Hindi and English as painted block letters, with luggage tags on twine.
//   node scripts/render/ecard/ec-haan.mjs [width=1080] [samples=64] [out=public/templates/ecard/ec-haan/scene.webp]
// ec-haan.scene.js path-traces distance fields in WebGL (letters come from the site's own fonts). Units: cqw, y goes down.
import { readFileSync } from "node:fs";
import { mkdir } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright-core";
import sharp from "sharp";

/** Draws the scene file of a card (also used by ec-kundan.mjs). */
export async function render(key, [W = 1080, N = 64, OUT = `public/templates/ecard/${key}/scene.webp`], quality = 84) {
  const browser = await chromium.launch({ channel: "chrome", args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist"] });
  try {
    const page = await browser.newPage();
    page.on("console", (m) => console.log(m.text())); page.on("pageerror", (e) => console.log("error", e.message));
    await page.route("http://art.local/**", (r) => {
      const p = new URL(r.request().url()).pathname;
      if (p.endsWith(".scene.js")) return r.fulfill({ contentType: "text/javascript", body: readFileSync(`scripts/render/ecard${p}`, "utf8") });
      if (p.startsWith("/fonts/")) return r.fulfill({ contentType: "font/woff2", body: readFileSync(`public${p}`) });
      return r.fulfill({ contentType: "text/html", body: "<body></body>" });
    });
    await page.goto("http://art.local/");
    const data = await page.evaluate(async ([key, W, N]) => (await import(`/${key}.scene.js`)).draw(W, N), [key, Number(W), Number(N)]);
    const img = sharp(Buffer.from(data.split(",")[1], "base64")).removeAlpha();
    if (!OUT.endsWith(".png")) await mkdir(`public/templates/ecard/${key}`, { recursive: true });
    const info = await (OUT.endsWith(".png") ? img.png() : img.webp({ quality, effort: 6, smartSubsample: true })).toFile(OUT);
    console.log(OUT, info.width, info.height, Math.round(info.size / 1024) + " KB");
  } finally { await browser.close(); }
}
if (process.argv[1] === fileURLToPath(import.meta.url)) await render("ec-haan", process.argv.slice(2));
