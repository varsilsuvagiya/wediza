// Draws every picture of the Kamal design into public/templates/kamal. All of it is our own: the shapes are written in pieces.mjs.
// The list cover places the petals with the page's own numbers, so run with type stripping:
//   node --experimental-strip-types scripts/render/kamal/build.mjs              everything
//   node --experimental-strip-types scripts/render/kamal/build.mjs petal cover  only these
// Pictures are cached for seven days: when a published one changes, give it a new name here and in the design.
import { spawnSync } from "node:child_process";
import { mkdirSync, statSync } from "node:fs";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
import * as P from "./pieces.mjs";

const OUT = fileURLToPath(new URL("../../../public/templates/kamal/", import.meta.url));
/** name: [piece, scales, webp quality, avif quality]. One scale gives <name>.webp, more give <name>-<width>.webp */
const JOBS = {
  water: [P.water, [2], 74, 48],
  paper: [P.paper, [2], 74, 48],
  garland: [P.garland, [3], 84, 58],
  shore: [P.shore, [2, 3], 82, 55],
  petal: [P.petal, [3], 86, 60],
  "petal-pale": [P.petalPale, [3], 86, 60],
  pod: [P.pod, [3], 86, 60],
  pad: [P.pad, [3], 82, 55],
  bud: [P.bud, [3], 84, 58],
  bloom: [P.bloom, [3], 84, 58],
  frame: [P.frame, [2, 3], 82, 55],
  divider: [P.divider, [3], 86, 60],
  ...Object.fromEntries(P.EVENTS.map((k) => [`ev-${k}`, [() => P.event(k), [2, 3], 82, 55]])),
};

const svg = (w, h, body, u) => Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${Math.round(w * u)}" height="${Math.round(h * u)}" viewBox="0 0 ${w} ${h}">${body}</svg>`);

/** the grain of painted cloth: the same for every run; on a repeating tile only fine grain, which cannot show a seam */
function grain(x, y) {
  const h = (a, b) => { let v = (a * 374761393 + b * 668265263) | 0; v = Math.imul(v ^ (v >>> 13), 1274126177); return ((v ^ (v >>> 16)) >>> 0) / 4294967295; };
  return (h(x, y) - 0.5) * 9 + (h(x >> 2, y >> 2) - 0.5) * 6;
}

async function paint(piece, u) {
  const { w, h, body } = piece;
  const { data, info } = await sharp(svg(w, h, body, u)).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  for (let y = 0; y < info.height; y++)
    for (let x = 0; x < info.width; x++) {
      const i = (y * info.width + x) * 4, k = grain(x, y);
      if (!data[i + 3]) continue;
      for (let c = 0; c < 3; c++) data[i + c] = Math.max(0, Math.min(255, Math.round(data[i + c] + k)));
    }
  return sharp(data, { raw: { width: info.width, height: info.height, channels: 4 } });
}

async function save(img, base, q, aq) {
  await Promise.all([
    img.clone().webp({ quality: q, alphaQuality: 90, effort: 6, smartSubsample: true }).toFile(`${base}.webp`),
    img.clone().avif({ quality: aq, effort: 5 }).toFile(`${base}.avif`),
  ]);
  const kb = (ext) => (statSync(`${base}.${ext}`).size / 1024).toFixed(1);
  console.log(`${base.slice(OUT.length).padEnd(18)} webp ${kb("webp").padStart(6)} KB   avif ${kb("avif").padStart(6)} KB`);
}

async function draw(name) {
  const [fn, scales, q, aq] = JOBS[name];
  for (const u of scales) {
    const piece = fn(), img = await paint(piece, u);
    await save(img, `${OUT}${name}${scales.length > 1 ? `-${Math.round(piece.w * u)}` : ""}`, q, aq);
  }
}

/** the pond of the first screen on a board 390 wide and 693 high (the shape of the preview), no words; `open` false gives the bud */
async function scene(open = true) {
  const { PETALS, FLOWER } = await import("../../../src/templates/sections/kamal/flower.ts");
  const at = (piece, x, y, width, extra = "") => `<g transform="translate(${x} ${y}) scale(${width / piece.w})"><g ${extra}>${piece.body}</g></g>`;
  const petals = { petal: P.petal(), "petal-pale": P.petalPale() };
  const [fx, fy] = FLOWER.foot, [px, py] = FLOWER.petalFoot;
  const one = (p) => {
    const a = open ? p.a : p.c, sy = open ? p.s : p.z, sx = open ? p.s * p.w : p.z * p.w * 0.8;
    return `<g transform="translate(${fx} ${fy}) rotate(${a}) scale(${sx} ${sy}) translate(${-px} ${-py})">${petals[p.art].body}</g>`;
  };
  // the preview is a little shorter than the page's board, so the pond sits higher
  const dy = -30, fl = `<g transform="translate(45 ${390 + dy})">${PETALS.back.map(one).join("")}${at(P.pod(), FLOWER.pod.x, FLOWER.pod.y, FLOWER.pod.width)}${PETALS.front.map(one).join("")}</g>`;
  const water = P.water().body, ripple = [[1, 0.5], [1.35, 0.3], [1.75, 0.16]].map(([k, o]) => `<ellipse cx="195" cy="${578 + dy}" rx="${120 * k}" ry="${28 * k}" fill="none" stroke="#a9d6cd" stroke-width="1.5" opacity="${o}"/>`).join("");
  let s = `<g>${water}</g><g transform="translate(0 390)">${water}</g>${ripple}`;
  s += at(P.garland(), 0, 0, 390) + at(P.shore(), 0, 693 - 130, 390);
  s += at(P.pad(), -42, 548 + dy, 170) + at(P.pad(), 262, 565 + dy, 170) + at(P.pad(), 92, 540 + dy, 206);
  s += at(P.bud(), 6, 430 + dy, 56) + `<g transform="translate(384 ${462 + dy}) scale(-1 1)">${at(P.bud(), 0, 0, 56)}</g>`;
  return { w: 390, h: 693, body: s + fl };
}

const one = async (name) => {
  if (name !== "cover") return draw(name);
  const img = await paint(await scene(true), 480 / 390);
  await save(img.flatten({ background: "#0f3d46" }).resize(480, 853, { fit: "cover" }), `${OUT}cover`, 80, 52);
};

const args = process.argv.slice(2);
mkdirSync(OUT, { recursive: true });
if (args[0] === "--one") await one(args[1]);
else {
  // one picture to a process, one after the other: the renderer keeps little memory that way
  const started = Date.now();
  let failed = 0;
  for (const name of args.length ? args : [...Object.keys(JOBS), "cover"]) {
    const { status } = spawnSync(process.execPath, ["--experimental-strip-types", fileURLToPath(import.meta.url), "--one", name], { stdio: "inherit" });
    if (status) { failed++; console.error("FAILED", name); }
  }
  console.log(`${failed ? `${failed} failed, ` : ""}${Math.round((Date.now() - started) / 1000)} s`);
  process.exitCode = failed ? 1 : 0;
}
