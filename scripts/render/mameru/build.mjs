// Draws every picture of the Mameru design into public/templates/mameru. All of it is our own: shapes and light are calculated here.
//   node scripts/render/mameru/build.mjs            everything
//   node scripts/render/mameru/build.mjs top crest only these
// Pictures are cached for seven days: when a published one changes, give it a new name here and in the design.
import { spawn } from "node:child_process";
import { mkdirSync, statSync } from "node:fs";
import { cpus } from "node:os";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
import * as P from "./pieces.mjs";

const OUT = fileURLToPath(new URL("../../../public/templates/mameru/", import.meta.url));
/** name: [draw(scale), scales, webp quality, avif quality]. One scale gives <name>.webp, more give <name>-<width>.webp */
const JOBS = {
  ivory: [(u) => P.ivory(u), [2], 74, 48],
  cloth: [(u) => P.cloth(u), [2], 72, 46],
  swag: [(u) => P.swag(u), [2, 3], 82, 55],
  toran: [(u) => P.toran(u), [3], 84, 58],
  hang: [(u) => P.hang(u), [3], 84, 58],
  kada: [(u) => P.kada(u), [3], 84, 58],
  trunk: [(u) => P.trunk(u), [2, 3], 84, 56],
  lid: [(u) => P.lid(u), [2, 3], 84, 56],
  lidup: [(u) => P.lidup(u), [2, 3], 82, 55],
  goods: [(u) => P.goods(u), [2, 3], 84, 56],
  latch: [(u) => P.latch(u), [3], 84, 58],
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

/** preview for the list of designs: the open trunk under the silk on a short phone, no words */
async function cover() {
  const u = 480 / 390, px = (v) => Math.round(v * u), buf = (img) => img.png().toBuffer();
  const tile = await buf(P.ivory(u)), { width, height } = await sharp(tile).metadata();
  const board = await sharp({ create: { width: Math.ceil(480 / width) * width, height: Math.ceil(853 / height) * height, channels: 4, background: "#0000" } }).composite([{ input: tile, tile: true, gravity: "northwest" }]).png().toBuffer();
  const at = async (piece, x, y, k = 1) => ({ input: await buf(P[piece](u * k)), left: px(x), top: px(y) });
  const y = 335; // the top of the trunk's own 390 x 300 board
  const layers = [
    await at("swag", 0, 0),
    await at("hang", 12, 70, 0.8), await at("hang", 330, 70, 0.8),
    await at("border", 0, 593),
    await at("lidup", 15, y + 30), await at("goods", 30, y + 35), await at("trunk", 15, y + 148), await at("kada", 4, y + 266), await at("kada", 316, y + 268),
  ];
  const sky = await sharp(board).extract({ left: 0, top: 0, width: 480, height: 853 }).png().toBuffer();
  const flatImg = sharp(await sharp(sky).composite(layers).flatten({ background: "#fbf1dc" }).png().toBuffer());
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
