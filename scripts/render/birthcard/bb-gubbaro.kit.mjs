// Drawing kit of the birth cards bb-gubbaro, yuvraj, orado, nakshatra, varta, chokdi, phugga.
//   mesh(): three.js scene <key>.scene.js (bb-gubbaro.kit3.js). trace(): path-traced distance field. paint(): canvas 2D.
// Units everywhere: cqw of the card (100 x 200). A name on the command line renders only that picture; "quick" makes a small png in test-results.
import { readFileSync, mkdirSync } from "node:fs";
import { chromium } from "playwright-core";
import sharp from "sharp";
import { paint as paintBase } from "../bizcard/go-shutter.kit.mjs";
import { trace as traceBase } from "../bizcard/go-thali.kit.mjs";

const args = process.argv.slice(2);
export const quick = args.includes("quick");
const only = args.find((a) => a !== "quick");
const file = (key, name) => (mkdirSync(quick ? "test-results/birthcard/c/art" : `public/templates/birthcard/${key}`, { recursive: true }), quick ? `test-results/birthcard/c/art/${key}-${name}.png` : `public/templates/birthcard/${key}/${name}.webp`);
const skip = (name) => only && only !== name;

/** draw(g, helpers, W). view w x h in cqw; the canvas is scaled so that 1 unit = 1cqw. */
export async function paint(key, name, draw, { w = 100, h = 200, k = 10.8, quality = 82 } = {}) {
  if (skip(name)) return;
  const W = Math.round(w * (quick ? 5.4 : k)), K = W / w;
  // paintBase scales by W / 100, so a narrower picture is rescaled inside the drawing
  const src = `function(g,K,W){ g.setTransform(${K},0,0,${K},0,0); (${draw.toString()})(g,K,W); }`;
  await paintBase(key, { toString: () => src }, { W, H: Math.round(h * K), size: W, quality, out: file(key, name) });
}
export async function trace(key, name, scene, { w = 756, n = 40, ...o } = {}) {
  if (skip(name)) return;
  await traceBase(key, scene, { ...o, argv: quick ? [400, 14, file(key, name)] : [w, n, file(key, name)] });
}
/** Runs the export `name` of <key>.scene.js: (W, N) => png data URL. W = pixels for 100 units. */
export async function mesh(key, name, { W = 1080, N = 64, quality = 82, sharpen, out } = {}) {
  if (skip(name) && !out) return;
  out ??= file(key, name);
  const js = { "/three.module.js": "node_modules/three/build/three.module.js", "/three.core.js": "node_modules/three/build/three.core.js", "/base.js": "scripts/render/bizcard/go-shutter.kit3.js", "/kit.js": "scripts/render/birthcard/bb-gubbaro.kit3.js", "/scene.js": `scripts/render/birthcard/${key}.scene.js` };
  const b = await chromium.launch({ channel: "chrome", args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist"] }), t = Date.now();
  try {
    const p = await b.newPage(); p.on("console", (m) => console.log(m.text())); p.on("pageerror", (e) => console.log("error", e.message));
    await p.route("http://art.local/**", (r) => { const f = js[new URL(r.request().url()).pathname]; return r.fulfill(f ? { contentType: "text/javascript", body: readFileSync(f, "utf8") } : { contentType: "text/html", body: '<script type="importmap">{"imports":{"three":"/three.module.js","base":"/base.js","kit":"/kit.js"}}</script>' }); });
    await p.goto("http://art.local/");
    const data = await p.evaluate(async ([name, W, N]) => (await import("/scene.js"))[name](W, N), [name, quick ? 480 : W, quick ? 14 : N]);
    let img = sharp(Buffer.from(data.split(",")[1], "base64")); if (sharpen && !quick) img = img.sharpen({ sigma: 0.7, m1: 0.2, m2: 1 });
    const i = await (quick ? img.png() : img.webp({ quality, alphaQuality: 90, effort: 6, smartSubsample: true })).toFile(out);
    console.log(out, i.width, i.height, Math.round(i.size / 1024) + " KB", Math.round((Date.now() - t) / 1000) + " s");
  } finally { await b.close(); }
}
