// Draws every picture of the Gaja design into public/templates/gaja. All of it is our own: the shapes are written out in this folder.
//   node --experimental-strip-types scripts/render/gaja/build.mjs              everything
//   node scripts/render/gaja/build.mjs body trunks cover                       only these
// Pictures are cached for seven days: when a published one changes, give it a new name here and in the design.
import { spawn } from "node:child_process";
import { mkdirSync, statSync } from "node:fs";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
import * as P from "./pieces.mjs";

const OUT = fileURLToPath(new URL("../../../public/templates/gaja/", import.meta.url));
/** name: [draw(scale), scales, webp quality, avif quality]. One scale gives <name>.webp, more give <name>-<width>.webp */
const JOBS = {
  paper: [P.paper, [2], 76, 50],
  brocade: [P.brocade, [2], 76, 50],
  canopy: [P.canopy, [3], 84, 58],
  carpet: [P.carpet, [3], 82, 55],
  divider: [P.divider, [3], 86, 60],
  parasol: [P.parasol, [3], 84, 58],
  knot: [P.knot, [3], 84, 58],
  body: [P.body, [2, 3], 82, 56],
  trunks: [P.trunks, [2, 3], 82, 56],
  "garland-tall": [P.garlandTall, [2, 3], 80, 52],
  "garland-wide": [P.garlandWide, [2, 4], 80, 52],
};

const picture = (svg) => sharp(Buffer.from(svg), { limitInputPixels: false });
async function save(img, base) {
  await img.clone().webp({ quality: img.q, alphaQuality: 90, effort: 6, smartSubsample: true }).toFile(`${base}.webp`);
  await img.clone().avif({ quality: img.aq, effort: 5 }).toFile(`${base}.avif`);
  const kb = (ext) => (statSync(`${base}.${ext}`).size / 1024).toFixed(1);
  console.log(`${base.slice(OUT.length).padEnd(22)} webp ${kb("webp").padStart(6)} KB   avif ${kb("avif").padStart(6)} KB`);
}

async function draw(name, u) {
  const [fn, scales, q, aq] = JOBS[name];
  const img = picture(await fn(u));
  const { width } = await img.metadata();
  await save(Object.assign(img, { q, aq }), `${OUT}${name}${scales.length > 1 ? `-${width}` : ""}`);
}

/** preview for the list of designs: the finished first screen on a short phone, no words. 480 x 853 */
async function cover() {
  const u = 480 / 390, px = (v) => Math.round(v * u), H = 853 / u, lift = 740 - H;
  const png = (svg) => sharp(Buffer.from(svg)).png().toBuffer();
  const tile = await png(P.paper(u));
  const s = 0.72, k = u * s;
  const elephant = await sharp(await png(P.body(k))).composite([{ input: await sharp(await png(P.trunks(k))).extract({ left: Math.round(120 * k) * 7, top: 0, width: Math.round(120 * k), height: Math.round(280 * k) }).toBuffer(), left: Math.round(140 * k), top: 0 }]).png().toBuffer();
  const meta = await sharp(elephant).metadata(), top = px(740 - 30 - 280 * s - lift);
  const half = await png(P.garlandTall(u)), hm = await sharp(half).metadata();
  const flop = (b) => sharp(b).flop().png().toBuffer();
  const tiles = [];
  for (let y = 0; y < 3; y++) for (let x = 0; x < 1; x++) tiles.push({ input: tile, left: 0, top: y * 390 });
  const paperAll = await sharp({ create: { width: 480, height: 1170, channels: 4, background: "#fbf3e2" } }).composite([0, 1, 2].map((i) => ({ input: tile, left: 0, top: i * px(390) }))).png().toBuffer();
  const sheet = await sharp(paperAll).extract({ left: 0, top: 0, width: 480, height: 853 }).png().toBuffer();
  const canopy = await sharp(await png(P.canopy(u))).png().toBuffer();
  const carpet = await png(P.carpet(u)), cm = await sharp(carpet).metadata();
  const flat = await sharp(sheet).composite([
    { input: carpet, left: 0, top: 853 - cm.height },
    { input: canopy, left: 0, top: 0 },
    { input: elephant, left: px(-6), top },
    { input: await flop(elephant), left: 480 - meta.width + px(6), top },
    { input: half, left: 0, top: px(125 - lift) },
    { input: await flop(half), left: 480 - hm.width, top: px(125 - lift) },
    { input: await png(P.knot(u)), left: px(165), top: px(132 - lift) },
  ]).flatten({ background: "#fbf3e2" }).png().toBuffer();
  await save(Object.assign(sharp(flat), { q: 80, aq: 52 }), `${OUT}cover`);
}

const args = process.argv.slice(2);
mkdirSync(OUT, { recursive: true });
if (args[0] === "--one") await (args[1] === "cover" ? cover() : draw(args[1], Number(args[2])));
else {
  const wanted = (n) => !args.length || args.includes(n);
  const queue = Object.entries(JOBS).filter(([n]) => wanted(n)).flatMap(([n, [, s]]) => s.map((v) => [n, String(v)]));
  if (wanted("cover")) queue.push(["cover", "0"]);
  let failed = 0;
  // one picture per process
  for (const job of queue) await new Promise((done) => spawn(process.execPath, [fileURLToPath(import.meta.url), "--one", ...job], { stdio: "inherit" }).on("exit", (code) => { if (code) { failed++; console.error("FAILED", job.join(" ")); } done(); }));
  if (failed) console.log(`${failed} failed`);
  process.exitCode = failed ? 1 : 0;
}
