// Draws every picture of the Mandvo design into public/templates/mandvo. All of it is our own: shapes and light are calculated here.
//   node scripts/render/mandvo/build.mjs            everything
//   node scripts/render/mandvo/build.mjs top crest only these
// Pictures are cached for seven days: when a published one changes, give it a new name here and in the design.
import { spawn } from "node:child_process";
import { mkdirSync, statSync } from "node:fs";
import { cpus } from "node:os";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
import * as P from "./pieces.mjs";

const OUT = fileURLToPath(new URL("../../../public/templates/mandvo/", import.meta.url));
/** name: [draw(scale), scales, webp quality, avif quality]. One scale gives <name>.webp, more give <name>-<width>.webp */
const JOBS = {
  post: [(u) => P.post(u), [2, 3], 80, 52],
  canopy: [(u) => P.canopy(u), [3], 80, 54],
  toran: [(u) => P.toran(u), [3], 82, 55],
  pots: [(u) => P.pots(u), [3], 82, 55],
  ground: [(u) => P.ground(u), [3], 78, 50],
  chowk: [(u) => P.chowk(u), [2, 3], 82, 55],
  kalash: [(u) => P.kalash(u), [2, 3], 84, 58],
  leaves: [(u) => P.leafTile(u), [2], 70, 45],
  petal: [(u) => P.petalPiece(u), [3], 86, 60],
  border: [(u) => P.border(u), [2, 3], 80, 52],
  frame: [(u) => P.frame(u), [2, 3], 82, 55],
  divider: [(u) => P.divider(u), [3], 86, 60],
  ...Object.fromEntries(P.EVENTS.map((k) => [`ev-${k}`, [(u) => P.event(k, u), [2, 3], 82, 55]])),
};

async function draw(name, u) {
  const [fn, scales, q, aq] = JOBS[name];
  const img = sharp(await (await fn(u)).png({ compressionLevel: 1 }).toBuffer());
  const { width, height } = await img.metadata();
  const base = `${OUT}${name}${scales.length > 1 ? `-${width}` : ""}`;
  await Promise.all([
    img.clone().webp({ quality: q, alphaQuality: 90, effort: 6, smartSubsample: true }).toFile(`${base}.webp`),
    img.clone().avif({ quality: aq, effort: 5 }).toFile(`${base}.avif`),
  ]);
  const kb = (ext) => (statSync(`${base}.${ext}`).size / 1024).toFixed(1);
  console.log(`${base.slice(OUT.length).padEnd(18)} ${`${width}x${height}`.padEnd(10)} webp ${kb("webp").padStart(6)} KB   avif ${kb("avif").padStart(6)} KB`);
}

/** preview for the list of designs: the mandvo on a short phone, no words */
async function cover() {
  const u = 480 / 390, px = (v) => Math.round(v * u), buf = (img) => img.png().toBuffer();
  const W = 480, H = 853;
  const sky = Buffer.from(`<svg width="${W}" height="${H}"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fdf3d2"/><stop offset=".55" stop-color="#fdf9ec"/><stop offset="1" stop-color="#e3efd2"/></linearGradient></defs><rect width="${W}" height="${H}" fill="url(#g)"/></svg>`);
  const fit = async (img, w, h) => sharp(await buf(img)).resize(px(w), px(h)).png().toBuffer();
  const post = await buf(P.post(u)), flip = await sharp(post).flop().png().toBuffer(), pots = await buf(P.pots(u * 0.85));
  const slice = async (input) => sharp(input).extract({ left: 0, top: 0, width: px(170), height: px(590) }).png().toBuffer();
  // posts run past the screen edge: a wider board is composed, then cut to the screen
  const pad = px(100), foot = 696;
  const layers = [
    { input: await buf(P.ground(u)), left: pad, top: px(foot - 130) + px(20) },
    { input: await slice(post), left: pad + px(-62), top: px(30) },
    { input: await slice(flip), left: pad + px(282), top: px(30) },
    { input: await fit(P.canopy(u), 390, 100), left: pad, top: px(-14) },
    { input: await fit(P.toran(u), 390, 110), left: pad, top: px(52) },
    { input: pots, left: pad + px(2), top: px(470) },
    { input: pots, left: pad + px(390 - 84), top: px(470) },
    { input: await fit(P.kalash(u), 70, 77), left: pad + px(160), top: px(560) },
  ];
  const board = await sharp(sky).extend({ left: pad, right: pad, background: "#fdf7e4" }).composite(layers).png().toBuffer();
  const flatImg = sharp(await sharp(board).extract({ left: pad, top: 0, width: W, height: H }).png().toBuffer());
  await Promise.all([flatImg.clone().webp({ quality: 80, effort: 6 }).toFile(`${OUT}cover.webp`), flatImg.clone().avif({ quality: 52, effort: 5 }).toFile(`${OUT}cover.avif`)]);
}

const args = process.argv.slice(2);
mkdirSync(OUT, { recursive: true });
if (args[0] === "--one") await draw(args[1], Number(args[2]));
else {
  const wanted = (n) => !args.length || args.includes(n), started = Date.now();
  const queue = Object.entries(JOBS).filter(([n]) => wanted(n)).flatMap(([n, [, s]]) => s.map((v) => [n, String(v)]));
  queue.sort((a, b) => b[1] - a[1]);
  let failed = 0;
  const worker = async () => { for (let job; (job = queue.shift());) await new Promise((done) => spawn(process.execPath, [fileURLToPath(import.meta.url), "--one", ...job], { stdio: "inherit" }).on("exit", (code) => { if (code) { failed++; console.error("FAILED", job.join(" ")); } done(); })); };
  await Promise.all(Array.from({ length: Math.max(2, Math.min(4, cpus().length >> 1)) }, worker));
  if (wanted("cover") && !failed) await cover();
  console.log(`${failed ? `${failed} failed, ` : ""}${Math.round((Date.now() - started) / 1000)} s`);
  process.exitCode = failed ? 1 : 0;
}
