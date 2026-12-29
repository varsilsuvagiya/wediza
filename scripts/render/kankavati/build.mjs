// Draws every picture of the Kankavati design into public/templates/kankavati. All of it is our own: shapes and light are calculated here.
//   node scripts/render/kankavati/build.mjs            everything
//   node scripts/render/kankavati/build.mjs top crest only these
// Pictures are cached for seven days: when a published one changes, give it a new name here and in the design.
import { spawn } from "node:child_process";
import { mkdirSync, statSync } from "node:fs";
import { cpus } from "node:os";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
import * as P from "./pieces.mjs";

const OUT = fileURLToPath(new URL("../../../public/templates/kankavati/", import.meta.url));
/** name: [draw(scale), scales, webp quality, avif quality]. One scale gives <name>.webp, more give <name>-<width>.webp */
const JOBS = {
  paper: [(u) => P.paper(u), [2], 72, 46],
  cloth: [(u) => P.cloth(u), [2], 72, 46],
  flap: [(u) => P.flap(u), [2, 3], 78, 50],
  corner: [(u) => P.corner(u), [3], 84, 58],
  thread: [(u) => P.thread(u), [3], 84, 58],
  knot: [(u) => P.knot(u), [3], 84, 58],
  chandlo: [(u) => P.chandlo(u), [3], 84, 58],
  grain: [(u) => P.grain(u), [3], 86, 60],
  thali: [(u) => P.thali(u), [2, 3], 82, 55],
  pot: [(u) => P.pot(u), [2, 3], 84, 58],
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

/** preview for the list of designs: the open letter on a short phone, no words */
async function cover() {
  const u = 480 / 390, px = (v) => Math.round(v * u), buf = (img) => img.png().toBuffer();
  /** the tile repeated over w x h: laid on a board of whole tiles, then cut */
  const tiled = async (tile, w, h) => {
    const input = await buf(tile), { width, height } = await sharp(input).metadata();
    const board = await sharp({ create: { width: Math.ceil(w / width) * width, height: Math.ceil(h / height) * height, channels: 4, background: "#0000" } }).composite([{ input, tile: true, gravity: "northwest" }]).png().toBuffer();
    return sharp(board).extract({ left: 0, top: 0, width: w, height: h }).png().toBuffer();
  };
  const sheetW = px(346), sheetH = px(622);
  const lines = Buffer.from(`<svg width="${sheetW}" height="${sheetH}"><rect x="${px(5)}" y="${px(5)}" width="${sheetW - px(10)}" height="${sheetH - px(10)}" fill="none" stroke="#a02018" stroke-width="${px(9)}"/><rect x="${px(11)}" y="${px(11)}" width="${sheetW - px(22)}" height="${sheetH - px(22)}" fill="none" stroke="#d8ad4a" stroke-width="${px(3)}"/></svg>`);
  const corner = await buf(P.corner(u * 0.84)), c = px(76);
  const layers = [
    { input: await sharp(await tiled(P.paper(u), sheetW, sheetH)).composite([
      { input: lines, left: 0, top: 0 },
      { input: corner, left: px(14), top: px(14) },
      { input: await sharp(corner).flop().png().toBuffer(), left: sheetW - px(14) - c, top: px(14) },
      { input: await buf(P.chandlo(u * 0.8)), left: Math.round(sheetW / 2) - px(32), top: px(28) },
    ]).png().toBuffer(), left: px(22), top: px(18) },
    { input: await sharp(await buf(await P.thali(u))).resize(px(300)).png().toBuffer(), left: px(45), top: px(700 - 178) },
  ];
  const flatImg = sharp(await sharp(await tiled(P.cloth(u), 480, 853)).composite(layers).flatten({ background: "#7d1a14" }).png().toBuffer());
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
