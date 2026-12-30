// Draws every picture of the Mor design into public/templates/mor. All of it is our own: every line is calculated in pieces.mjs.
//   node --experimental-strip-types scripts/render/mor/build.mjs              everything
//   node scripts/render/mor/build.mjs feather peacock                         only these
// Pictures are cached for seven days: when a published one changes, give it a new name here and in the design.
import { spawnSync } from "node:child_process";
import { mkdirSync, statSync } from "node:fs";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
import * as P from "./pieces.mjs";

const OUT = fileURLToPath(new URL("../../../public/templates/mor/", import.meta.url));
/** name: [draw(scale), scales, webp quality, avif quality]. One scale gives <name>.webp, more give <name>-<width>.webp */
const JOBS = {
  paper: [P.paper, [2], 74, 48],
  silk: [P.silk, [2], 72, 46],
  toran: [P.toran, [3], 84, 58],
  border: [P.border, [2, 3], 80, 52],
  feather: [P.feather, [2, 3], 78, 52],
  peacock: [P.peacock, [2, 3], 82, 55],
  medallion: [P.medallion, [2, 3], 84, 58],
  frame: [P.frame, [2, 3], 82, 55],
  divider: [P.divider, [3], 84, 58],
  mark: [P.mark, [3], 84, 58],
  ...Object.fromEntries(P.EVENTS.map((k) => [`ev-${k}`, [(u) => P.event(k, u), [2, 3], 82, 55]])),
};

async function save(img, base, q, aq) {
  await Promise.all([
    img.clone().webp({ quality: q, alphaQuality: 90, effort: 6, smartSubsample: true }).toFile(`${base}.webp`),
    img.clone().avif({ quality: aq, effort: 5 }).toFile(`${base}.avif`),
  ]);
  const { width, height } = await img.metadata();
  const kb = (ext) => (statSync(`${base}.${ext}`).size / 1024).toFixed(1);
  console.log(`${base.slice(OUT.length).padEnd(18)} ${`${width}x${height}`.padEnd(10)} webp ${kb("webp").padStart(6)} KB   avif ${kb("avif").padStart(6)} KB`);
}

async function draw(name, u) {
  // the preview for the list of designs: the finished first screen on a short phone, no words
  if (name === "cover") return save(sharp(await sharp(Buffer.from(P.coverScene(u))).flatten({ background: "#fbf5e6" }).png().toBuffer()), `${OUT}cover`, 80, 52);
  const [fn, scales, q, aq] = JOBS[name];
  const img = sharp(await sharp(Buffer.from(fn(u))).png({ compressionLevel: 1 }).toBuffer());
  const { width } = await img.metadata();
  await save(img, `${OUT}${name}${scales.length > 1 ? `-${width}` : ""}`, q, aq);
}

const args = process.argv.slice(2);
mkdirSync(OUT, { recursive: true });
if (args[0] === "--one") await draw(args[1], Number(args[2]));
else {
  // one process for each picture: the large drawings need a lot of memory
  const queue = [...Object.entries(JOBS).flatMap(([name, [, scales]]) => scales.map((u) => [name, u])), ["cover", 480 / 390]].filter(([name]) => !args.length || args.includes(name));
  let failed = 0;
  for (const [name, u] of queue) {
    const { status } = spawnSync(process.execPath, [fileURLToPath(import.meta.url), "--one", name, String(u)], { stdio: ["ignore", "inherit", "ignore"] });
    if (status) { failed++; console.error("FAILED", name, u); }
  }
  process.exitCode = failed ? 1 : 0;
}
