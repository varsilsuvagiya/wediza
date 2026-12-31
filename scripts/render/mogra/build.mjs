// Draws every picture of the Mogra design into public/templates/mogra.
//   node --experimental-strip-types scripts/render/mogra/build.mjs              everything
//   node --experimental-strip-types scripts/render/mogra/build.mjs moon cover   only these
// One process draws one picture. Pictures are cached for a week: when a published one changes, give it a new name here and in the design.
import { spawn } from "node:child_process";
import { mkdirSync, statSync } from "node:fs";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
import * as P from "./pieces.mjs";

const OUT = fileURLToPath(new URL("../../../public/templates/mogra/", import.meta.url));
/** name: [scales, webp quality, avif quality]. One scale gives <name>.webp, more give <name>-<width>.webp */
const JOBS = {
  sky: [[2], 78, 52],
  pearl: [[2], 80, 55],
  moon: [[2, 3], 84, 58],
  strand: [[3], 86, 60],
  tassel: [[3], 86, 60],
  swag: [[2, 3], 84, 56],
  foot: [[2, 3], 82, 54],
  wreath: [[2, 3], 84, 56],
  sprig: [[3], 86, 60],
  bloom: [[3], 86, 60],
};

const png = (name, u) => sharp(Buffer.from(P[name](u))).png({ compressionLevel: 1 }).toBuffer();

async function write(img, base, q, aq) {
  await img.clone().webp({ quality: q, alphaQuality: 90, effort: 6, smartSubsample: true }).toFile(`${base}.webp`);
  await img.clone().avif({ quality: aq, effort: 5 }).toFile(`${base}.avif`);
  const kb = (ext) => (statSync(`${base}.${ext}`).size / 1024).toFixed(1);
  const { width, height } = await sharp(`${base}.webp`).metadata();
  console.log(`${base.slice(OUT.length).padEnd(14)} ${`${width}x${height}`.padEnd(10)} webp ${kb("webp").padStart(6)} KB   avif ${kb("avif").padStart(6)} KB`);
}

/** preview for the list of designs: the first screen without its words */
async function cover() {
  const u = 480 / 390, W = 480, H = 853, px = (v) => Math.round(v * u);
  const layers = [];
  const sky = await png("sky", u);
  for (let y = 0; y < H; y += 480) layers.push({ input: sky, left: 0, top: y });
  layers.push({ input: await png("moon", u), left: 0, top: px(130) });
  const tile = await png("strand", u * 0.85), tassel = await png("tassel", u * 0.7);
  for (const [x, len] of [[2, 1.55], [30, 0.95], [334, 0.95], [362, 1.55]]) {
    const top = px(20), h = px(240 * 0.85 * len);
    const two = await sharp({ create: { width: px(32 * 0.85), height: px(240 * 0.85 * 2), channels: 4, background: "#0000" } }).composite([{ input: tile, left: 0, top: 0 }, { input: tile, left: 0, top: px(240 * 0.85) }]).png().toBuffer();
    const meta = await sharp(two).metadata();
    layers.push({ input: await sharp(two).extract({ left: 0, top: 0, width: meta.width, height: Math.min(h, meta.height) }).png().toBuffer(), left: px(x), top });
    layers.push({ input: tassel, left: px(x + 13.6 - 19.6), top: top + Math.min(h, meta.height) - px(6) });
  }
  layers.push({ input: await png("swag", u), left: 0, top: 0 });
  layers.push({ input: await png("foot", u), left: 0, top: H - px(170) });
  const flat = await sharp({ create: { width: W, height: H, channels: 4, background: "#0c2b31" } }).composite(layers).png().toBuffer();
  await write(sharp(flat), `${OUT}cover`, 80, 52);
}

const args = process.argv.slice(2);
mkdirSync(OUT, { recursive: true });
if (args[0] === "--one") {
  const [, name, u] = args;
  if (name === "cover") await cover();
  else {
    const [scales, q, aq] = JOBS[name], img = sharp(await png(name, Number(u)));
    const { width } = await img.metadata();
    await write(img, `${OUT}${name}${scales.length > 1 ? `-${width}` : ""}`, q, aq);
  }
} else {
  const wanted = (name) => !args.length || args.includes(name);
  const queue = Object.entries(JOBS).filter(([name]) => wanted(name)).flatMap(([name, [scales]]) => scales.map((u) => [name, String(u)]));
  if (wanted("cover")) queue.push(["cover", "1"]);
  let failed = 0;
  for (const job of queue) await new Promise((done) => spawn(process.execPath, [fileURLToPath(import.meta.url), "--one", ...job], { stdio: "inherit" }).on("exit", (code) => { if (code) { failed++; console.error("FAILED", job.join(" ")); } done(); }));
  process.exitCode = failed ? 1 : 0;
}
