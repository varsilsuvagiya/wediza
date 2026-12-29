// Draws every picture of the Gharcholu design into public/templates/aaras. All of it is our own: shapes and light are calculated here.
//   node scripts/render/gharcholu/build.mjs            everything
//   node scripts/render/gharcholu/build.mjs top crest only these
// Pictures are cached for seven days: when a published one changes, give it a new name here and in the design.
import { spawn } from "node:child_process";
import { mkdirSync, statSync } from "node:fs";
import { cpus } from "node:os";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
import * as P from "./pieces.mjs";

const OUT = fileURLToPath(new URL("../../../public/templates/gharcholu/", import.meta.url));
/** name: [draw(scale), scales, webp quality, avif quality]. One scale gives <name>.webp, more give <name>-<width>.webp */
const JOBS = {
  "cloth-m": [(u) => P.tied(u, 390, 844), [2, 3], 70, 42],
  "cloth-d": [(u) => P.tied(u, 1280, 900), [1, 1.6], 70, 42],
  "dots-m": [(u) => P.dotted(u, 390, 844), [2], 66, 40],
  "dots-d": [(u) => P.dotted(u, 1280, 900), [1], 66, 40],
  "field-m": [(u) => P.fieldMobile(u), [2, 3], 76, 48],
  "field-d": [(u) => P.fieldDesktop(u), [1, 1.6], 76, 48],
  top: [(u) => P.top(u), [3], 82, 55],
  crest: [(u) => P.crest(u), [2, 3], 84, 58],
  border: [(u) => P.border(u), [2, 3], 80, 52],
  weave: [(u) => P.weave(u), [2], 80, 55],
  frame: [(u) => P.frame(u), [2, 3], 82, 55],
  divider: [(u) => P.divider(u), [3], 86, 60],
  tie: [(u) => P.tie(u), [3], 86, 60],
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

/** preview for the list of designs: a short phone, no words */
async function cover() {
  const u = 480 / 390, px = (v) => Math.round(v * u), buf = (img) => img.png().toBuffer();
  const img = sharp({ create: { width: 480, height: 853, channels: 3, background: "#be1e1a" } }).composite([
    { input: await sharp(await buf(P.fieldMobile(u, 693))).extract({ left: px(130), top: 0, width: 480, height: 853 }).png().toBuffer(), left: 0, top: 0 },
    { input: await buf(P.top(u)), left: 0, top: 0 },
    { input: await buf(P.crest(u * 0.75)), left: px(195 - 50), top: px(382) },
    { input: await buf(P.border(u)), left: 0, top: 853 - px(120) },
  ]);
  const flat = sharp(await buf(img));
  await Promise.all([flat.clone().webp({ quality: 80, effort: 6 }).toFile(`${OUT}cover.webp`), flat.clone().avif({ quality: 52, effort: 5 }).toFile(`${OUT}cover.avif`)]);
}

const args = process.argv.slice(2);
mkdirSync(OUT, { recursive: true });
if (args[0] === "--one") await draw(args[1], Number(args[2]));
else {
  const wanted = (n) => !args.length || args.includes(n), started = Date.now();
  const queue = Object.entries(JOBS).filter(([n]) => wanted(n)).flatMap(([n, [, s]]) => s.map((v) => [n, String(v)]));
  queue.sort((a, b) => /^(cloth|field)/.test(b[0]) - /^(cloth|field)/.test(a[0]) || b[1] - a[1]);
  let failed = 0;
  const worker = async () => { for (let job; (job = queue.shift());) await new Promise((done) => spawn(process.execPath, [fileURLToPath(import.meta.url), "--one", ...job], { stdio: "inherit" }).on("exit", (code) => { if (code) { failed++; console.error("FAILED", job.join(" ")); } done(); })); };
  await Promise.all(Array.from({ length: Math.max(2, Math.min(4, cpus().length >> 1)) }, worker));
  if (wanted("cover") && !failed) await cover();
  console.log(`${failed ? `${failed} failed, ` : ""}${Math.round((Date.now() - started) / 1000)} s`);
  process.exitCode = failed ? 1 : 0;
}
