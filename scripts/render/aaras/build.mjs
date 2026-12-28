// Draws every picture of the Aaras design into public/templates/aaras. All of it is our own: shapes and light are calculated here.
//   node scripts/render/aaras/build.mjs            everything
//   node scripts/render/aaras/build.mjs toran lamp only these
// Pictures are cached for seven days: when a published one changes, give it a new name here and in the design.
import { spawn } from "node:child_process";
import { mkdirSync, statSync } from "node:fs";
import { cpus } from "node:os";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
import * as P from "./pieces.mjs";

const OUT = fileURLToPath(new URL("../../../public/templates/aaras/", import.meta.url));
const crop = async (img, left, width, height) => sharp(await img.png({ compressionLevel: 1 }).toBuffer()).extract({ left, top: 0, width, height });
const middle = async (u) => sharp(await P.jaliTile(u).png().toBuffer()).extract({ left: 120 * u, top: 120 * u, width: 120 * u, height: 120 * u });

/** name: [draw(scale), scales, webp quality, avif quality]. One scale gives <name>.webp, more give <name>-<width>.webp */
const JOBS = {
  "door-l": [(u) => crop(P.doors(u), 0, 195 * u, 844 * u), [2, 4], 76, 46],
  "door-r": [(u) => crop(P.doors(u), 195 * u, 195 * u, 844 * u), [2, 4], 76, 46],
  "arch-m": [(u) => P.archMobile(u), [2, 3], 78, 50],
  "arch-d": [(u) => P.archDesktop(u), [1, 1.6], 78, 50],
  toran: [(u) => P.toran(u), [3], 82, 55],
  lamp: [(u) => P.lampArt(u), [2, 3], 84, 58],
  lotus: [(u) => P.lotusPool(u), [2, 3], 80, 52],
  jali: [middle, [2], 80, 55],
  frame: [(u) => P.frame(u), [2, 3], 82, 55],
  divider: [(u) => P.divider(u), [3], 86, 60],
  petal: [(u) => P.petalArt(u), [3], 86, 60],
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
  const arch = await buf(P.archMobile(u, 693));
  const img = sharp({ create: { width: 480, height: 853, channels: 3, background: "#f6f1e8" } }).composite([
    { input: arch, left: 0, top: 0 },
    { input: await buf(P.toran(u)), left: 0, top: 0 },
    { input: Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="480" height="853"><radialGradient id="g"><stop offset="0" stop-color="#ffcf75" stop-opacity=".55"/><stop offset="1" stop-color="#ffcf75" stop-opacity="0"/></radialGradient><circle cx="240" cy="${px(528)}" r="${px(64)}" fill="url(#g)"/></svg>`), left: 0, top: 0 },
    { input: await buf(P.lampArt(u)), left: px(195 - 66), top: px(478) },
    { input: await buf(P.lotusPool(u)), left: 0, top: 853 - px(120) },
  ]);
  const flat = sharp(await buf(img));
  await Promise.all([flat.clone().webp({ quality: 80, effort: 6 }).toFile(`${OUT}cover.webp`), flat.clone().avif({ quality: 52, effort: 5 }).toFile(`${OUT}cover.avif`)]);
  console.log(`cover              480x853    webp ${(statSync(`${OUT}cover.webp`).size / 1024).toFixed(1)} KB   avif ${(statSync(`${OUT}cover.avif`).size / 1024).toFixed(1)} KB`);
}

const args = process.argv.slice(2);
mkdirSync(OUT, { recursive: true });
if (args[0] === "--one") await draw(args[1], Number(args[2]));
else {
  const wanted = (n) => !args.length || args.includes(n), started = Date.now();
  const queue = Object.entries(JOBS).filter(([n]) => wanted(n)).flatMap(([n, [, s]]) => s.map((v) => [n, String(v)]));
  queue.sort((a, b) => /^(door|arch)/.test(b[0]) - /^(door|arch)/.test(a[0]) || b[1] - a[1]);
  let failed = 0;
  const worker = async () => { for (let job; (job = queue.shift());) await new Promise((done) => spawn(process.execPath, [fileURLToPath(import.meta.url), "--one", ...job], { stdio: "inherit" }).on("exit", (code) => { if (code) { failed++; console.error("FAILED", job.join(" ")); } done(); })); };
  await Promise.all(Array.from({ length: Math.max(2, Math.min(4, cpus().length >> 1)) }, worker));
  if (wanted("cover") && !failed) await cover();
  console.log(`${failed ? `${failed} failed, ` : ""}${Math.round((Date.now() - started) / 1000)} s`);
  process.exitCode = failed ? 1 : 0;
}
