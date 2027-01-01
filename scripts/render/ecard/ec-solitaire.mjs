// Draws the art of the eCard "Solitaire": one rose-gold wire, never cut, bent into an ampersand, a cut stone and its ring.
//   node scripts/render/ecard/ec-solitaire.mjs [width=1200] [frames=40] [out=public/templates/ecard/ec-solitaire/scene.webp]
// The scene (ec-solitaire.scene.js) is real geometry in three.js on watercolour paper. Every frame moves the lights and
// the sub-pixel a little; the average gives soft shadows and clean edges. Units: cqw, card coordinates (y goes down).
import { readFileSync } from "node:fs";
import { chromium } from "playwright-core";
import sharp from "sharp";

const W = Number(process.argv[2] ?? 1200), N = Number(process.argv[3] ?? 40), OUT = process.argv[4] ?? "public/templates/ecard/ec-solitaire/scene.webp";
const js = { "/three.module.js": "node_modules/three/build/three.module.js", "/three.core.js": "node_modules/three/build/three.core.js", "/scene.js": "scripts/render/ecard/ec-solitaire.scene.js" };
const browser = await chromium.launch({ channel: "chrome", args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist"] });
try {
  const page = await browser.newPage();
  page.on("console", (m) => console.log(m.text())); page.on("pageerror", (e) => console.log("error", e.message));
  await page.route("http://art.local/**", (r) => { const f = js[new URL(r.request().url()).pathname]; return r.fulfill(f ? { contentType: "text/javascript", body: readFileSync(f, "utf8") } : { contentType: "text/html", body: '<script type="importmap">{"imports":{"three":"/three.module.js"}}</script>' }); });
  await page.goto("http://art.local/");
  const data = await page.evaluate(async ([W, N]) => (await import("/scene.js")).draw(W, N), [W, N]);
  const img = sharp(Buffer.from(data.split(",")[1], "base64")).removeAlpha();
  const info = await (OUT.endsWith(".png") ? img.png() : img.webp({ quality: 88, effort: 6, smartSubsample: true })).toFile(OUT);
  console.log(OUT, info.width, info.height, Math.round(info.size / 1024) + " KB");
} finally { await browser.close(); }
