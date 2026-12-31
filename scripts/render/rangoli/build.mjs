// Draws every picture of the Rangoli design into public/templates/rangoli. All of it is our own: shapes and light are calculated here.
//   node --experimental-strip-types scripts/render/rangoli/build.mjs            everything
//   node scripts/render/rangoli/build.mjs ring0 thali cover only these
// Pictures are cached for seven days: when a published one changes, give it a new name here and in the design.
import { spawn } from "node:child_process";
import { mkdirSync, statSync } from "node:fs";
import { cpus } from "node:os";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
import * as P from "./pieces.mjs";

const OUT = fileURLToPath(new URL("../../../public/templates/rangoli/", import.meta.url));
/** name: [draw(scale), scales, webp quality, avif quality]. One scale gives <name>.webp, more give <name>-<width>.webp */
const JOBS = {
  floor: [(u) => P.floor(u), [2], 74, 48],
  night: [(u) => P.night(u), [2], 72, 46],
  ...Object.fromEntries([0, 1, 2, 3, 4].map((i) => [`ring${i}`, [(u) => P[`ring${i}`](u), [2, 3], 80, 54]])),
  corner: [(u) => P.corner(u), [3], 82, 55],
  border: [(u) => P.border(u), [3], 82, 55],
  bloom: [(u) => P.bloom(u), [3], 84, 58],
  divider: [(u) => P.divider(u), [3], 86, 60],
  thali: [(u) => P.thali(u), [2, 3], 84, 56],
  halo: [(u) => P.halo(u), [2, 3], 82, 55],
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
  const tile = await buf(P.floor(u)), { width, height } = await sharp(tile).metadata();
  const board = await sharp({ create: { width: Math.ceil(480 / width) * width, height: Math.ceil(853 / height) * height, channels: 4, background: "#0000" } }).composite([{ input: tile, tile: true, gravity: "northwest" }]).png().toBuffer();
  const sky = await sharp(board).extract({ left: 0, top: 0, width: 480, height: 853 }).png().toBuffer();
  const piece = async (name, x, y, k = 1) => ({ input: await buf(P[name](u * k)), left: px(x), top: px(y) });
  const corner = await buf(P.corner(u * 0.85));
  const layers = [{ input: corner, left: 0, top: 0 }, { input: await sharp(corner).flop().png().toBuffer(), left: 480 - px(130 * 0.85), top: 0 }];
  for (const i of [4, 3, 2, 1, 0]) layers.push(await piece(`ring${i}`, 11, 120, 368 / 390));
  layers.push(await piece("thali", 59, 693 - 196, 0.85));
  const flat = sharp(await sharp(sky).composite(layers).flatten({ background: "#ead7b4" }).png().toBuffer());
  await Promise.all([flat.clone().webp({ quality: 78, effort: 6 }).toFile(`${OUT}cover.webp`), flat.clone().avif({ quality: 50, effort: 5 }).toFile(`${OUT}cover.avif`)]);
  console.log("cover");
}

const args = process.argv.slice(2);
mkdirSync(OUT, { recursive: true });
if (args[0] === "--one") await (args[1] === "cover" ? cover() : draw(args[1], Number(args[2])));
else {
  const wanted = (n) => !args.length || args.includes(n), started = Date.now();
  const queue = Object.entries(JOBS).filter(([n]) => wanted(n)).flatMap(([n, [, s]]) => s.map((v) => [n, String(v)]));
  queue.sort((a, b) => b[1] - a[1]);
  let failed = 0;
  const worker = async () => { for (let job; (job = queue.shift());) await new Promise((done) => spawn(process.execPath, [fileURLToPath(import.meta.url), "--one", ...job], { stdio: "inherit" }).on("exit", (code) => { if (code) { failed++; console.error("FAILED", job.join(" ")); } done(); })); };
  await Promise.all(Array.from({ length: Math.max(2, Math.min(3, cpus().length >> 1)) }, worker));
  if (wanted("cover") && !failed) await new Promise((done) => spawn(process.execPath, [fileURLToPath(import.meta.url), "--one", "cover"], { stdio: "inherit" }).on("exit", (code) => { if (code) failed++; done(); }));
  console.log(`${failed ? `${failed} failed, ` : ""}${Math.round((Date.now() - started) / 1000)} s`);
  process.exitCode = failed ? 1 : 0;
}
