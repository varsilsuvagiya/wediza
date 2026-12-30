// Draws every picture of the Abhla design into public/templates/abhla. All of it is our own: shapes and light are calculated here.
// The mirror places come from the page's own code, so run with type stripping:
//   node --experimental-strip-types scripts/render/abhla/build.mjs            everything
//   node --experimental-strip-types scripts/render/abhla/build.mjs chakla mor only these
// Pictures are cached for seven days: when a published one changes, give it a new name here and in the design.
import { spawn } from "node:child_process";
import { mkdirSync, statSync } from "node:fs";

import { fileURLToPath } from "node:url";
import sharp from "sharp";
import * as P from "./pieces.mjs";

const OUT = fileURLToPath(new URL("../../../public/templates/abhla/", import.meta.url));
/** name: [draw(scale), scales, webp quality, avif quality]. One scale gives <name>.webp, more give <name>-<width>.webp */
const JOBS = {
  indigo: [(u) => P.indigo(u), [2], 70, 44],
  maroon: [(u) => P.maroon(u), [2], 70, 44],
  band: [(u) => P.band(u), [3], 82, 55],
  toran: [(u) => P.toran(u), [3], 82, 55],
  edge: [(u) => P.edge(u), [2], 80, 52],
  chakla: [(u) => P.chakla(u), [2, 3], 80, 52],
  mor: [(u) => P.mor(u), [2, 3], 82, 55],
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

/** preview for the list of designs: the first screen on a short phone, no words */
async function cover() {
  const u = 480 / 390, px = (v) => Math.round(v * u), buf = (img) => img.png().toBuffer();
  const tile = await buf(P.indigo(u)), { width, height } = await sharp(tile).metadata();
  const board = await sharp({ create: { width: Math.ceil(480 / width) * width, height: Math.ceil(853 / height) * height, channels: 4, background: "#0000" } }).composite([{ input: tile, tile: true, gravity: "northwest" }]).png().toBuffer();
  const at = async (piece, x, y, k = 1) => ({ input: await buf(P[piece](u * k)), left: px(x), top: px(y) });
  const peacock = await buf(P.mor(u * 0.85));
  const layers = [
    await at("toran", 0, 0),
    await at("chakla", 0, 125),
    { input: peacock, left: px(24), top: 853 - px(160) },
    { input: await sharp(peacock).flop().png().toBuffer(), left: 480 - px(24 + 127.5), top: 853 - px(160) },
    { input: await buf(P.band(u)), left: 0, top: 853 - px(44) },
  ];
  const sky = await sharp(board).extract({ left: 0, top: 0, width: 480, height: 853 }).png().toBuffer();
  const flatImg = sharp(await sharp(sky).composite(layers).flatten({ background: "#1b1846" }).png().toBuffer());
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
  const worker = async () => { for (let job; (job = queue.shift());) await new Promise((done) => spawn(process.execPath, [...process.execArgv, fileURLToPath(import.meta.url), "--one", ...job], { stdio: "inherit" }).on("exit", (code) => { if (code) { failed++; console.error("FAILED", job.join(" ")); } done(); })); };
  await Promise.all(Array.from({ length: 2 }, worker));
  if (wanted("cover") && !failed) await cover();
  console.log(`${failed ? `${failed} failed, ` : ""}${Math.round((Date.now() - started) / 1000)} s`);
  process.exitCode = failed ? 1 : 0;
}
