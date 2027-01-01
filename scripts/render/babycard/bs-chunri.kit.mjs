// Runs the three.js scenes of bs-chunri, bs-oti, bs-valaiyal, bs-kadali and bs-jodi in Chrome and saves the picture.
// Every frame moves the lights and the sub-pixel a little; the average gives soft shadows and clean edges.
import { readFileSync } from "node:fs";
import { chromium } from "playwright-core";
import sharp from "sharp";

export async function render(key, quality = 84) {
  const W = Number(process.argv[2] ?? 1080), N = Number(process.argv[3] ?? 72), OUT = process.argv[4] ?? `public/templates/babycard/${key}/scene.webp`;
  const js = { "/three.module.js": "node_modules/three/build/three.module.js", "/three.core.js": "node_modules/three/build/three.core.js", "/kit.js": "scripts/render/babycard/bs-chunri.kit.js", "/scene.js": `scripts/render/babycard/${key}.scene.js` };
  const browser = await chromium.launch({ channel: "chrome", args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist"] });
  try {
    const page = await browser.newPage();
    page.on("console", (m) => console.log(m.text())); page.on("pageerror", (e) => console.log("error", e.message));
    await page.route("http://art.local/**", (r) => { const f = js[new URL(r.request().url()).pathname]; return r.fulfill(f ? { contentType: "text/javascript", body: readFileSync(f, "utf8") } : { contentType: "text/html", body: '<script type="importmap">{"imports":{"three":"/three.module.js","kit":"/kit.js"}}</script>' }); });
    await page.goto("http://art.local/");
    const data = await page.evaluate(async ([W, N]) => (await import("/scene.js")).draw(W, N), [W, N]);
    const img = sharp(Buffer.from(data.split(",")[1], "base64")).removeAlpha();
    const info = await (OUT.endsWith(".png") ? img.png() : img.webp({ quality, effort: 6, smartSubsample: true })).toFile(OUT);
    console.log(OUT, info.width, info.height, Math.round(info.size / 1024) + " KB");
  } finally { await browser.close(); }
}
