// Draws every picture of the Diva design into public/templates/diva. All of it is our own: shapes and light are calculated here.
// The arch of lamps comes from the page's own list, so run with type stripping:
//   node --experimental-strip-types scripts/render/diva/build.mjs            everything
//   node --experimental-strip-types scripts/render/diva/build.mjs court cover   only these
// Pictures are cached for seven days: when a published one changes, give it a new name here and in the design.
import { spawn } from "node:child_process";
import { mkdirSync, statSync } from "node:fs";
import { cpus } from "node:os";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
import * as P from "./pieces.mjs";
import { ARCH } from "../../../src/templates/sections/diva/arch.ts";

const OUT = fileURLToPath(new URL("../../../public/templates/diva/", import.meta.url));
/** name: [draw(scale), scales, webp quality, avif quality]. One scale gives <name>.webp, more give <name>-<width>.webp */
const JOBS = {
  night: [(u) => P.night(u), [2], 74, 48],
  clay: [(u) => P.clay(u), [2], 72, 46],
  court: [(u) => P.court(u), [3], 80, 52],
  arch: [(u) => P.arch(u, ARCH), [2, 3], 82, 55],
  diya: [(u) => P.diya(u), [2, 3], 84, 58],
  flame: [(u) => P.flame(u), [3], 86, 60],
  bigdiya: [(u) => P.bigdiya(u), [2, 3], 82, 55],
  toran: [(u) => P.toran(u), [3], 84, 58],
  parapet: [(u) => P.parapet(u), [3], 82, 55],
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

/** preview for the list of designs: every lamp burning, no words */
async function cover() {
  const u = 480 / 390, W = 480, H = 853, px = (v) => Math.round(v * u);
  const png = async (img) => img.png().toBuffer();
  const sized = async (img, w) => sharp(await png(img)).resize({ width: px(w) }).png().toBuffer();
  const tile = await png(P.night(u)), { width, height } = await sharp(tile).metadata();
  const board = await sharp({ create: { width: Math.ceil(W / width) * width, height: Math.ceil(H / height) * height, channels: 4, background: "#1d1542" } }).composite([{ input: tile, tile: true, gravity: "northwest" }]).png().toBuffer();
  const sky = await sharp(board).extract({ left: 0, top: 0, width: W, height: H }).png().toBuffer();
  const glow = (r) => Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${px(2 * r)}" height="${px(2 * r)}"><radialGradient id="g"><stop offset="0" stop-color="#ffb545" stop-opacity=".55"/><stop offset=".45" stop-color="#ff8a2a" stop-opacity=".18"/><stop offset="1" stop-color="#ff8a2a" stop-opacity="0"/></radialGradient><rect width="100%" height="100%" fill="url(#g)"/></svg>`);
  const top = 853 / u - 740; // the board is a little shorter than the picture
  const lift = Math.round(top * 0.35);
  const layers = [
    { input: await sized(P.court(u), 390), left: 0, top: H - px(260) },
    { input: await sized(P.arch(u, ARCH), 390), left: 0, top: px(lift) },
  ];
  const bowlImg = await sized(P.diya(u), 44), flameImg = await sized(P.flame(u), 20);
  for (const s of ARCH) {
    const foot = s.y + lift;
    layers.push({ input: glow(34), left: Math.max(0, px(s.x - 34)), top: Math.max(0, px(foot - 34 - 34)), blend: "screen" });
    layers.push({ input: bowlImg, left: px(s.x - 22), top: px(foot - 25) });
    layers.push({ input: flameImg, left: px(s.x - 10), top: px(foot - 16 - 35) });
  }
  const bigTop = 853 / u - 30 - 130;
  layers.push({ input: glow(110), left: px(195 - 110), top: px(bigTop + 20 - 110), blend: "screen" });
  layers.push({ input: await sized(P.bigdiya(u), 220), left: px(85), top: px(bigTop) });
  layers.push({ input: await sized(P.flame(u), 36), left: px(177), top: px(bigTop + 45 - 55) });
  const flatImg = sharp(await sharp(sky).composite(layers).flatten({ background: "#1d1542" }).png().toBuffer());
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
  const worker = async () => { for (let job; (job = queue.shift());) await new Promise((done) => spawn(process.execPath, ["--experimental-strip-types", fileURLToPath(import.meta.url), "--one", ...job], { stdio: "inherit" }).on("exit", (code) => { if (code) { failed++; console.error("FAILED", job.join(" ")); } done(); })); };
  await Promise.all(Array.from({ length: Math.max(2, Math.min(3, cpus().length >> 1)) }, worker));
  if (wanted("cover") && !failed) await cover();
  console.log(`${failed ? `${failed} failed, ` : ""}${Math.round((Date.now() - started) / 1000)} s`);
  process.exitCode = failed ? 1 : 0;
}
