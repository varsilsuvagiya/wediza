// Draws every picture of the Agni design into public/templates/agni. All of it is our own: shapes and light are calculated here.
//   node --experimental-strip-types scripts/render/agni/build.mjs            everything
//   node scripts/render/agni/build.mjs kund flame cover only these
// Pictures are cached for seven days: when a published one changes, give it a new name here and in the design.
import { spawn } from "node:child_process";
import { mkdirSync, statSync } from "node:fs";
import { cpus } from "node:os";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
import * as P from "./pieces.mjs";

const OUT = fileURLToPath(new URL("../../../public/templates/agni/", import.meta.url));
/** name: [draw(scale), scales, webp quality, avif quality]. One scale gives <name>.webp, more give <name>-<width>.webp */
const JOBS = {
  paper: [P.paper, [2], 74, 48],
  smoke: [P.smoke, [1], 60, 45],
  toran: [P.toran, [3], 82, 55],
  edge: [P.edge, [3], 82, 55],
  kund: [P.kund, [2, 3], 84, 56],
  flame: [P.flame, [2, 3], 84, 58],
  wick: [P.wick, [3], 86, 62],
  spark: [P.spark, [3], 86, 62],
  divider: [P.divider, [3], 86, 60],
  ...Object.fromEntries(P.EVENTS.map((k) => [`ev-${k}`, [(u) => P.event(k, u), [2, 3], 82, 55]])),
};

async function save(img, base, q, aq) {
  await Promise.all([
    img.clone().webp({ quality: q, alphaQuality: 90, effort: 6, smartSubsample: true }).toFile(`${base}.webp`),
    img.clone().avif({ quality: aq, effort: 5 }).toFile(`${base}.avif`),
  ]);
  const kb = (ext) => (statSync(`${base}.${ext}`).size / 1024).toFixed(1);
  console.log(`${base.slice(OUT.length).padEnd(18)} webp ${kb("webp").padStart(6)} KB   avif ${kb("avif").padStart(6)} KB`);
}

async function draw(name, u) {
  const [fn, scales, q, aq] = JOBS[name];
  const img = sharp(await (await fn(u)).png({ compressionLevel: 1 }).toBuffer());
  const { width } = await img.metadata();
  await save(img, `${OUT}${name}${scales.length > 1 ? `-${width}` : ""}`, q, aq);
}

/** preview for the list of designs: the fire lit and the seven sparks, no words. Reads the pictures already drawn. */
async function cover() {
  const u = 480 / 390, px = (v) => Math.round(v * u);
  const fit = async (file, w) => sharp(`${OUT}${file}.webp`).resize({ width: px(w) }).png().toBuffer();
  const bg = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="480" height="853"><radialGradient id="g" cx=".5" cy=".7" r=".75"><stop offset="0" stop-color="#8d2214"/><stop offset=".42" stop-color="#541310"/><stop offset="1" stop-color="#1e0d0a"/></radialGradient><rect width="480" height="853" fill="url(#g)"/></svg>`);
  const spark = await fit("spark", 40);
  const layers = [
    { input: await fit("toran", 390), left: 0, top: 0 },
    { input: await fit("kund-960", 320), left: px(35), top: px(463) },
    { input: await fit("flame-540", 180), left: px(105), top: px(330) },
    ...Array.from({ length: 7 }, (_, i) => ({ input: spark, left: px(195 + (i - 3) * 46 - 20), top: px(292 + (i - 3) ** 2 * 5 - 20) })),
  ];
  const flat = sharp(await sharp(bg).composite(layers).png().toBuffer());
  await save(flat, `${OUT}cover`, 78, 50);
}

const args = process.argv.slice(2);
mkdirSync(OUT, { recursive: true });
if (args[0] === "--one") {
  if (args[1] === "cover") await cover();
  else await draw(args[1], Number(args[2]));
} else {
  const wanted = (n) => !args.length || args.includes(n), started = Date.now();
  const queue = Object.entries(JOBS).filter(([n]) => wanted(n)).flatMap(([n, [, s]]) => s.map((v) => [n, String(v)]));
  queue.sort((a, b) => b[1] - a[1]);
  let failed = 0;
  const run = (job) => new Promise((done) => spawn(process.execPath, [fileURLToPath(import.meta.url), "--one", ...job], { stdio: "inherit" }).on("exit", (code) => { if (code) { failed++; console.error("FAILED", job.join(" ")); } done(); }));
  const worker = async () => { for (let job; (job = queue.shift());) await run(job); };
  await Promise.all(Array.from({ length: Math.max(2, Math.min(3, cpus().length >> 1)) }, worker));
  if (wanted("cover") && !failed) await run(["cover"]);
  console.log(`${failed ? `${failed} failed, ` : ""}${Math.round((Date.now() - started) / 1000)} s`);
  process.exitCode = failed ? 1 : 0;
}
