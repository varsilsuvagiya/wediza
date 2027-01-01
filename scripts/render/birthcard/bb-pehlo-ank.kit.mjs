// Drawing kit of the birth cards bb-pehlo-ank, boganvel, patangiyu, komal, kumkum and akashganga: renders an export of <key>.scene.js in Chrome.
//   node scripts/render/birthcard/<key>.mjs [name] [quick]     quick: a small png in test-results/birthcard/e/art
// Scenes import "kit" (bb-gubbaro.kit3.js). Units everywhere: cqw of the card (100 x 200).
import { mkdirSync, readFileSync } from "node:fs";
import { chromium } from "playwright-core";
import sharp from "sharp";

const args = process.argv.slice(2), quick = args.includes("quick"), only = args.find((a) => a !== "quick");

/** W = pixels for 100 units, N = averaged frames. Draws one export, (W, N) => png data URL, and saves it as <name>.webp. */
export async function render(key, name, { W = 1080, N = 64, quality = 80, alphaQuality = 88, sharpen = false } = {}) {
  if (only && only !== name) return;
  const js = { "/three.module.js": "node_modules/three/build/three.module.js", "/three.core.js": "node_modules/three/build/three.core.js", "/base.js": "scripts/render/bizcard/go-shutter.kit3.js", "/kit.js": "scripts/render/birthcard/bb-gubbaro.kit3.js", "/scene.js": `scripts/render/birthcard/${key}.scene.js` };
  const b = await chromium.launch({ channel: "chrome", args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist"] }), t = Date.now();
  try {
    const p = await b.newPage(); p.on("console", (m) => console.log(m.text())); p.on("pageerror", (e) => console.log("error", e.message));
    await p.route("http://art.local/**", (r) => { const f = js[new URL(r.request().url()).pathname]; return r.fulfill(f ? { contentType: "text/javascript", body: readFileSync(f, "utf8") } : { contentType: "text/html", body: '<script type="importmap">{"imports":{"three":"/three.module.js","base":"/base.js","kit":"/kit.js"}}</script>' }); });
    await p.goto("http://art.local/");
    const data = await p.evaluate(async ([name, W, N]) => (await import("/scene.js"))[name](W, N), [name, quick ? 540 : W, quick ? 16 : N]);
    let img = sharp(Buffer.from(data.split(",")[1], "base64")); if (sharpen && !quick) img = img.sharpen({ sigma: 0.6, m1: 0.3, m2: 1 });
    const dir = quick ? "test-results/birthcard/e/art" : `public/templates/birthcard/${key}`; mkdirSync(dir, { recursive: true });
    const out = quick ? `${dir}/${key}-${name}.png` : `${dir}/${name}.webp`, i = await (quick ? img.png() : img.webp({ quality, alphaQuality, effort: 6, smartSubsample: true })).toFile(out);
    console.log(out, i.width, i.height, Math.round(i.size / 1024) + " KB", Math.round((Date.now() - t) / 1000) + " s");
  } finally { await b.close(); }
}
