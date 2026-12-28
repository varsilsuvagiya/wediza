// Draws every picture of the Meenakari design and writes it to public/templates/meenakari.
// All of it is our own: shapes come from formulas in this folder, light and shadow are calculated (see relief.mjs).
//   node scripts/render/meenakari/build.mjs              everything, about three minutes
//   node scripts/render/meenakari/build.mjs door-m haar  only these
// Pictures are cached for seven days: when a published one changes, give it a new name here and in art.ts.
import { spawn } from "node:child_process";
import { mkdirSync, statSync, writeFileSync } from "node:fs";
import { cpus } from "node:os";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
import * as X from "./crest.mjs";
import * as E from "./extras.mjs";
import * as L from "./lines.mjs";
import * as P from "./parts.mjs";
import * as SC from "./scene.mjs";
import * as V from "./veil.mjs";
import * as W from "./wall.mjs";
import { tile, tileFrame } from "./tiles.mjs";
import { Relief } from "./studio.mjs";

const OUT = fileURLToPath(new URL("../../../public/templates/meenakari/", import.meta.url));
const belt = (u, o) => { const R = new Relief(90 * u, 96 * u); X.belt(R, 6 * u, u, 90, o); return R.shade({ alpha: true }); };
const EVENTS = ["haldi", "mehndi", "dandiya", "dhol", "mandap", "varmala", "diya"];

/** name: [draw(scale), scales, crop in css px (left, top, width, height) or null, webp quality]. One scale gives <name>.webp, more give <name>-<width>.webp */
const JOBS = {
  "door-m": [(u) => SC.frame("mobile", u, "door"), [2, 3], [0, 0, 390, 940], 80],
  "door-d": [(u) => SC.frame("desktop", u, "door"), [1.25, 2], [157, 17.6, 1126, 902.4], 80],
  "figures-m": [(u) => SC.frame("mobile", u, "figures"), [2, 3], [0, 582, 390, 190], 82],
  "figures-d": [(u) => SC.frame("desktop", u, "figures"), [1.25, 2], [212, 590, 1016, 320], 82],
  "belt": [(u) => belt(u), [3], null, 84],
  "belt-peacock": [(u) => belt(u, { c1: "#06363a", c2: "#0f5f5e" }), [3], null, 84],
  "flame": [() => X.flame(4), [4], null, 86],
  "wall": [(u) => W.wallTile(u), [1.5], null, 80],
  "niche": [(u) => W.niche(u), [1.5], null, 82],
  "hall-m": [(u) => V.hall(390 * u, 844 * u, u), [2], [40, 0, 310, 844], 78],
  "hall-d": [() => V.hallWide(), [1], [227, 0, 986, 1000], 78],
  "plaque": [(u) => V.plaqueArt(u, 262, 268).shade({ alpha: true }), [2, 3], [0, 36, 306, 324], 84],
  "plaque-d": [(u) => V.plaqueArt(u, 540, 214).shade({ alpha: true }), [1.5, 2.5], [0, 36, 584, 270], 84],
  "strand-0": [(u) => V.strand(u, 560, 0), [3], null, 82],
  "strand-1": [(u) => V.strand(u, 560, 1), [3], null, 82],
  "strand-2": [(u) => V.strand(u, 560, 2), [3], null, 82],
  "haar": [(u) => P.haar(u), [2, 3], [0, 0, 390, 180], 84],
  "portrait-a": [(u) => P.portrait(u), [2, 3.4], null, 84],
  "portrait-b": [(u) => P.portrait(u, 150, 190, { crest: "kalgi" }), [2, 3.4], null, 84],
  "letter-a": [(u) => P.portrait(u, 150, 190, { letter: 1 }), [2, 3.4], null, 84],
  "letter-b": [(u) => P.portrait(u, 150, 190, { letter: 1, cols: ["#06363a", "#14716e"], crest: "kalgi" }), [2, 3.4], null, 84],
  "armlet": [(u) => P.armlet(u), [2, 3], null, 84],
  "drop-0": [(u) => P.drop(u, 22, 0), [3], null, 84],
  "drop-1": [(u) => P.drop(u, 40, 1), [3], null, 84],
  "swag": [(u) => P.swag(u, 356, 18), [3], [0, 0, 356, 36], 84],
  "swag-d": [(u) => P.swag(u, 1200, 74, 3.6, 1), [1.5, 2], [0, 0, 1200, 94], 84],
  "frame": [(u) => P.portrait(u, 236, 286), [2, 3], null, 84],
  "frame-s": [(u) => P.portrait(u, 104, 128), [3], null, 84],
  "medallion": [(u) => P.medallion(u), [2.4], null, 84],
  "divider": [(u) => P.divider(u), [3], null, 86],
  // three periods are drawn and the middle one is kept, so shadows run on across the join
  "rail": [(u) => P.rail(u, 117), [3], [39, 0, 39, 32], 86],
  "hem-garnet": [(u) => P.hem(u, 390, "garnet"), [3], [130, 0, 130, 74], 84],
  "hem-peacock": [(u) => P.hem(u, 390, "peacock"), [3], [130, 0, 130, 74], 84],
  "lattice": [(u) => P.lattice(u), [2], null, 80],
  "ground-garnet": [(u) => P.tile(u, "garnet"), [2], null, 80],
  "ground-peacock": [(u) => P.tile(u, "peacock"), [2], null, 80],
  "jharokha": [(u) => E.jharokha(u), [2, 3.2], null, 84],
  "setting": [(u) => E.setting(u), [3], null, 86],
  "coin-peacock": [(u) => E.coin(u, "peacock"), [3], null, 84],
  "coin-garnet": [(u) => E.coin(u, "garnet"), [3], null, 84],
  "coin-gold": [(u) => E.coin(u, "gold"), [3], null, 84],
  "pearls": [(u) => E.pearlLine(u), [3], null, 86],
  "stone-ruby": [(u) => E.stone(u), [3], null, 86],
  "stone-emerald": [(u) => E.stone(u, "#0f7a56"), [3], null, 86],
  "event-frame": [(u) => tileFrame(u), [2, 3], null, 84],
  ...Object.fromEntries(EVENTS.map((k) => [`event-${k}`, [(u) => tile(k, u), [2, 3], null, 84]])),
};
const LINES = ["mandala", "lotus", "paisley"];

/** Pieces that lie alone on a ground: their cast shadow has to end before the picture does, or its edge shows as a line. */
const ALONE = /^(portrait|letter|frame|event|coin|drop|jharokha|setting|stone)/;
async function fadeShadow(img, u) {
  const { data, info: { width: w, height: h } } = await img.ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const ease = (d) => { const t = Math.min(1, d / (9 * u)); return t * t * (3 - 2 * t); };
  for (let y = 0, i = 3; y < h; y++) for (let x = 0; x < w; x++, i += 4) {
    if (!data[i] || data[i] === 255) continue;
    const metal = Math.min(1, Math.max(data[i - 3], data[i - 2], data[i - 1]) / 90); // a shadow is black, metal is not
    data[i] = Math.round(data[i] * (metal + (1 - metal) * ease(Math.min(x, w - 1 - x)) * ease(h - 1 - y)));
  }
  return sharp(data, { raw: { width: w, height: h, channels: 4 } });
}

async function draw(name, u) {
  const [fn, scales, crop, q] = JOBS[name];
  let img = sharp(await (await fn(u)).png({ compressionLevel: 1 }).toBuffer());
  const full = await img.metadata();
  let width = full.width;
  if (crop) {
    const [x, y, w, h] = crop.map((v) => Math.round(v * u));
    width = Math.min(w, full.width - x);
    img = sharp(await img.extract({ left: x, top: y, width, height: Math.min(h, full.height - y) }).png({ compressionLevel: 1 }).toBuffer());
  }
  if (ALONE.test(name)) img = await fadeShadow(img, u);
  const base = `${OUT}${name}${scales.length > 1 ? `-${width}` : ""}`;
  await Promise.all([
    img.clone().webp({ quality: q, alphaQuality: 90, effort: 6, smartSubsample: true }).toFile(`${base}.webp`),
    img.clone().avif({ quality: 58, effort: 5 }).toFile(`${base}.avif`),
  ]);
  const { width: w, height: h } = await img.metadata(), kb = (ext) => (statSync(`${base}.${ext}`).size / 1024).toFixed(1);
  console.log(`${base.slice(OUT.length).padEnd(22)} ${`${w}x${h}`.padEnd(10)} webp ${kb("webp").padStart(6)} KB   avif ${kb("avif").padStart(6)} KB`);
}

/** Small picture for the list of designs: the finished pieces put together as on a short phone, without words (mock.tsx writes them on top). */
async function cover() {
  const u = 480 / 390, W = 480, H = 853, px = (v) => Math.round(v * u), at = (name) => sharp(`${OUT}${name}.webp`);
  const piece = async (img, left, top) => ({ input: await img.png().toBuffer(), left: px(left), top: Math.round(top) });
  const svg = (body) => ({ input: Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">${body}</svg>`), left: 0, top: 0 });
  const L = 106, x = 195, y = H / u - 173.86; // the lamp, as in meenakari.css
  const flames = [[-0.2, 0.18529, -0.17506], [0.2, 0.18529, -0.17506], [0, 0.23471, -0.20654]].map(([q, h, top]) => piece(at("flame").resize(px((h * L * 26) / 42), px(h * L), { fit: "fill" }), x + q * L - (h * L * 13) / 42, (y + top * L) * u));
  const img = sharp({ create: { width: W, height: H, channels: 3, background: "#fbf3e2" } }).composite([
    svg(`<defs><radialGradient id="c" cy=".45" r=".75"><stop offset="0" stop-color="#fffaec"/><stop offset="1" stop-color="#f7ecd4"/></radialGradient></defs><rect width="${W}" height="${px(60)}" fill="#073c3e"/><rect x="${px(40)}" y="${px(60)}" width="${px(310)}" height="${H - px(120)}" fill="url(#c)"/>`),
    await piece(sharp(await at("door-m-780").resize(W).png().toBuffer()).extract({ left: 0, top: 0, width: W, height: H - px(56) }), 0, 0),
    { input: await at("belt").resize(px(90), px(96), { fit: "fill" }).png().toBuffer(), left: Math.round(W / 2 - px(45)) - 2 * px(90), top: H - px(94), tile: false },
    ...(await Promise.all([-1, 0, 1, 2].map(async (i) => ({ input: await at("belt").resize(px(90), px(96), { fit: "fill" }).extract({ left: 0, top: 0, width: i === 2 ? W - (Math.round(W / 2 - px(45)) + 2 * px(90)) : px(90), height: px(94) }).png().toBuffer(), left: Math.round(W / 2 - px(45)) + i * px(90), top: H - px(94) })))),
    await piece(at("figures-m-780").resize(W), 0, H - px(72) - px(190)),
    svg(`<defs><radialGradient id="g" cy=".48"><stop offset="0" stop-color="#ffd678" stop-opacity=".62"/><stop offset=".55" stop-color="#ffbe5a" stop-opacity=".22"/><stop offset="1" stop-color="#ffbe5a" stop-opacity="0"/></radialGradient></defs><ellipse cx="${px(x)}" cy="${px(y)}" rx="${px(0.5 * L)}" ry="${px(0.36 * L)}" fill="url(#g)"/>`),
    ...(await Promise.all(flames)),
  ]);
  const flat = sharp(await img.png().toBuffer());
  await Promise.all([flat.clone().webp({ quality: 80, effort: 6 }).toFile(`${OUT}cover.webp`), flat.clone().avif({ quality: 55, effort: 5 }).toFile(`${OUT}cover.avif`)]);
  console.log(`cover                  ${W}x${H}    webp ${(statSync(`${OUT}cover.webp`).size / 1024).toFixed(1)} KB   avif ${(statSync(`${OUT}cover.avif`).size / 1024).toFixed(1)} KB`);
}

const args = process.argv.slice(2);
mkdirSync(OUT, { recursive: true });
if (args[0] === "--one") await draw(args[1], Number(args[2]));
else {
  const wanted = (n) => !args.length || args.includes(n), started = Date.now();
  for (const n of LINES.filter(wanted)) writeFileSync(`${OUT}${n}.svg`, L[n]());
  // the largest pictures first, so the last worker does not wait for one of them
  const queue = Object.entries(JOBS).filter(([n]) => wanted(n)).flatMap(([n, [, scales]]) => scales.map((s) => [n, String(s)])).sort((a, b) => (b[0].startsWith("door-d") - a[0].startsWith("door-d")) || b[1] - a[1]);
  let failed = 0;
  const worker = async () => { for (let job; (job = queue.shift());) await new Promise((done) => spawn(process.execPath, [fileURLToPath(import.meta.url), "--one", ...job], { stdio: "inherit" }).on("exit", (code) => { if (code) { failed++; console.error("FAILED", job.join(" ")); } done(); })); };
  await Promise.all(Array.from({ length: Math.max(2, Math.min(6, cpus().length >> 1)) }, worker));
  if (wanted("cover") && !failed) await cover();
  console.log(`${failed ? `${failed} failed, ` : ""}${Math.round((Date.now() - started) / 1000)} s`);
  process.exitCode = failed ? 1 : 0;
}
