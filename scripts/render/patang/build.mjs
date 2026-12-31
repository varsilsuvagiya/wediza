// Draws every picture of the Patang design into public/templates/patang. All of it is our own: the shapes are written here.
//   node --experimental-strip-types scripts/render/patang/build.mjs            everything
//   node scripts/render/patang/build.mjs roofs frame cover                     only these
// Pictures are cached for seven days: when a published one changes, give it a new name here and in the design.
import { spawn } from "node:child_process";
import { mkdirSync, statSync } from "node:fs";
import { cpus } from "node:os";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
import * as P from "./pieces.mjs";

const OUT = fileURLToPath(new URL("../../../public/templates/patang/", import.meta.url));
/** name: [picture, scales, webp quality, avif quality]. One scale gives <name>.webp, more give <name>-<width>.webp */
const JOBS = {
  ...Object.fromEntries(["red", "yellow", "teal", "pink", "green", "violet"].map((c) => [`kite-${c}`, [() => P.smallKite(c), [2, 3], 86, 60]])),
  frame: [() => P.frame(), [2, 3], 84, 58],
  roofs: [() => P.roofs(false), [2, 3], 80, 52],
  "roofs-dusk": [() => P.roofs(true), [2, 3], 80, 52],
  flock: [() => P.flock(), [2], 82, 55],
  cloud: [() => P.cloud(), [2], 76, 48],
  bunting: [() => P.bunting(), [3], 84, 58],
  lantern: [() => P.lantern(), [3], 86, 60],
  firki: [() => P.firki(), [3], 86, 60],
  "bow-red": [() => P.bow("red"), [3], 86, 60],
  "bow-teal": [() => P.bow("teal"), [3], 86, 60],
};

/** one picture at u output px per design px */
const raster = ({ w, h, body }, u) => sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${Math.round(w * u)}" height="${Math.round(h * u)}" viewBox="0 0 ${w} ${h}">${body}</svg>`)).png().toBuffer();

async function draw(name, u) {
  const [fn, scales, q, aq] = JOBS[name];
  const img = sharp(await raster(fn(), u));
  const { width, height } = await img.metadata();
  const base = `${OUT}${name}${scales.length > 1 ? `-${width}` : ""}`;
  await Promise.all([
    img.clone().webp({ quality: q, alphaQuality: 90, effort: 6, smartSubsample: true }).toFile(`${base}.webp`),
    img.clone().avif({ quality: aq, effort: 5 }).toFile(`${base}.avif`),
  ]);
  const kb = (ext) => (statSync(`${base}.${ext}`).size / 1024).toFixed(1);
  console.log(`${base.slice(OUT.length).padEnd(18)} ${`${width}x${height}`.padEnd(10)} webp ${kb("webp").padStart(6)} KB   avif ${kb("avif").padStart(6)} KB`);
}

/** preview for the list of designs: the sky, the two kites and the rooftops, no words */
async function cover() {
  const u = 480 / 390, px = (v) => Math.round(v * u), H = Math.round(853 / u);
  const sky = `<svg xmlns="http://www.w3.org/2000/svg" width="480" height="853" viewBox="0 0 390 ${H}"><defs><linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8ccbf1"/><stop offset=".55" stop-color="#cfeafb"/><stop offset=".85" stop-color="#fdeccb"/></linearGradient></defs><rect width="390" height="${H}" fill="url(#s)"/><path d="M92 126L128 ${H - 120}M300 108L262 ${H - 130}" stroke="#31577a" stroke-width=".7" fill="none" opacity=".6"/></svg>`;
  const piece = async (pic, x, y, k = 1, turn = 0) => {
    const img = turn ? await sharp(await raster(pic, u * k)).rotate(turn, { background: "#0000" }).png().toBuffer() : await raster(pic, u * k);
    return { input: img, left: px(x), top: px(y) };
  };
  const layers = [
    await piece(P.cloud(), 20, 190, 0.9),
    await piece(P.cloud(), 200, 450, 0.75),
    await piece(P.smallKite("red"), 40, 50, 0.58, -14),
    await piece(P.smallKite("teal"), 242, 34, 0.54, 16),
    await piece(P.smallKite("yellow"), 182, 14, 0.2, 10),
    await piece(P.smallKite("pink"), 26, 420, 0.24, -20),
    await piece(P.smallKite("violet"), 316, 380, 0.2, 18),
    await piece(P.roofs(false), 0, H - 200),
  ];
  const flat = sharp(await sharp(Buffer.from(sky)).composite(layers).flatten({ background: "#cfeafb" }).png().toBuffer());
  await Promise.all([flat.clone().webp({ quality: 80, effort: 6 }).toFile(`${OUT}cover.webp`), flat.clone().avif({ quality: 52, effort: 5 }).toFile(`${OUT}cover.avif`)]);
  console.log("cover");
}

const args = process.argv.slice(2);
mkdirSync(OUT, { recursive: true });
if (args[0] === "--one") await (args[1] === "cover" ? cover() : draw(args[1], Number(args[2])));
else {
  const wanted = (n) => !args.length || args.includes(n), started = Date.now();
  const queue = Object.entries(JOBS).filter(([n]) => wanted(n)).flatMap(([n, [, s]]) => s.map((v) => [n, String(v)]));
  if (wanted("cover")) queue.push(["cover", "1"]);
  let failed = 0;
  const worker = async () => { for (let job; (job = queue.shift());) await new Promise((done) => spawn(process.execPath, [fileURLToPath(import.meta.url), "--one", ...job], { stdio: "inherit" }).on("exit", (code) => { if (code) { failed++; console.error("FAILED", job.join(" ")); } done(); })); };
  await Promise.all(Array.from({ length: Math.max(2, Math.min(3, cpus().length >> 1)) }, worker));
  console.log(`${failed ? `${failed} failed, ` : ""}${Math.round((Date.now() - started) / 1000)} s`);
  process.exitCode = failed ? 1 : 0;
}
