// Draws every picture of the Pithi design into public/templates/pithi. All of it is our own: shapes and light are calculated here.
//   node --experimental-strip-types scripts/render/pithi/build.mjs            everything
//   node scripts/render/pithi/build.mjs ring bowl cover only these
// Pictures are cached for seven days: when a published one changes, give it a new name here and in the design.
import { spawn } from "node:child_process";
import { mkdirSync, statSync } from "node:fs";
import { cpus } from "node:os";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
import * as P from "./pieces.mjs";

const OUT = fileURLToPath(new URL("../../../public/templates/pithi/", import.meta.url));
/** name: [draw(scale), scales, webp quality, avif quality]. One scale gives <name>.webp, more give <name>-<width>.webp */
const JOBS = {
  paper: [(u) => P.paper(u), [2], 74, 48],
  cloth: [(u) => P.cloth(u), [2], 72, 46],
  toran: [(u) => P.toran(u), [3], 82, 55],
  string: [(u) => P.string(u), [3], 82, 55],
  border: [(u) => P.border(u), [2, 3], 78, 50],
  heap: [(u) => P.heap(u), [2, 3], 78, 50],
  ring: [(u) => P.ring(u), [2, 3], 80, 52],
  bowl: [(u) => P.bowl(u), [2, 3], 84, 56],
  frame: [(u) => P.frame(u), [2, 3], 82, 55],
  divider: [(u) => P.divider(u), [3], 86, 60],
  "bloom-orange": [(u) => P.orange(u), [3], 84, 58],
  "bloom-yellow": [(u) => P.yellow(u), [3], 84, 58],
  petal: [(u) => P.loose(u), [3], 84, 58],
  leaf: [(u) => P.looseLeaf(u), [3], 84, 58],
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

/** preview for the list of designs: the finished first screen on a short phone, no words */
async function cover() {
  const u = 480 / 390, px = (v) => Math.round(v * u), buf = async (img) => (await img).png().toBuffer();
  const tile = await buf(P.paper(u)), { width, height } = await sharp(tile).metadata();
  const board = await sharp({ create: { width: Math.ceil(480 / width) * width, height: Math.ceil(853 / height) * height, channels: 4, background: "#0000" } }).composite([{ input: tile, tile: true, gravity: "northwest" }]).png().toBuffer();
  const piece = async (name, x, y, k = 1) => ({ input: await buf(P[name](u * k)), left: px(x), top: px(y) });
  const H = 853 / u;
  const str = await buf(P.string(u * 0.85));
  const layers = [
    { input: str, left: 0, top: px(30) }, { input: str, left: 480 - px(34), top: px(20) },
    await piece("toran", 0, 0),
    await piece("ring", 13, 44, 364 / 390),
    await piece("heap", 0, H - 110),
    await piece("bowl", 59, H - 26 - 204, 0.85),
  ];
  const sky = await sharp(board).extract({ left: 0, top: 0, width: 480, height: 853 }).png().toBuffer();
  const flatImg = sharp(await sharp(sky).composite(layers).flatten({ background: "#fdf0c8" }).png().toBuffer());
  await Promise.all([flatImg.clone().webp({ quality: 78, effort: 6 }).toFile(`${OUT}cover.webp`), flatImg.clone().avif({ quality: 50, effort: 5 }).toFile(`${OUT}cover.avif`)]);
  console.log("cover");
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
  await Promise.all(Array.from({ length: Math.max(2, Math.min(3, cpus().length >> 1)) }, worker));
  if (wanted("cover") && !failed) await cover();
  console.log(`${failed ? `${failed} failed, ` : ""}${Math.round((Date.now() - started) / 1000)} s`);
  process.exitCode = failed ? 1 : 0;
}
