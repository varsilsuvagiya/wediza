// Draws public/templates/ecard/ec-jharokha/wall.webp: the traced wall (ec-jharokha.scene.js) with a bougainvillea branch (ec-jharokha.branch.js, built with
// the flower helpers of ec-meadow) laid over it. Usage: node scripts/render/ecard/ec-jharokha.mjs [draftDir] [wall|branch]   (a draft is 540 px wide and not installed)
import { chromium } from "playwright-core";
import { existsSync, readFileSync } from "node:fs";
import { mkdir, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const [draft, only] = process.argv.slice(2), here = (p) => fileURLToPath(new URL(p, import.meta.url)), src = (f) => readFileSync(here(f), "utf8");
const dir = draft || tmpdir(), T = (n) => `${dir}/jharokha-${n}.png`, t0 = Date.now();
async function shoot(name, code) {
  const browser = await chromium.launch({ channel: "chrome", args: ["--ignore-gpu-blocklist", "--enable-gpu", "--use-angle=d3d11"] });
  try {
    const page = await browser.newPage(); let fail; page.on("pageerror", (e) => (fail = e)); page.on("console", (m) => console.log(m.text()));
    await page.setContent(`<body><script>(()=>{const DRAFT=${!!draft};${code}})()</script>`);
    for (let i = 0; i < 400 && !fail && !(await page.evaluate("!!window.done")); i++) await page.waitForTimeout(500);
    if (fail) throw fail;
    await writeFile(T(name), Buffer.from(await page.evaluate(() => document.getElementById("c").toDataURL("image/png").split(",")[1]), "base64"));
  } finally { await browser.close(); }
  console.log(name, Math.round((Date.now() - t0) / 1000), "s");
}
if (only !== "branch") await shoot("wall", src("ec-jharokha.figures.js") + src("ec-jharokha.scene.js"));
if (only !== "wall") await shoot("branch", src("ec-meadow.flora.js").replace("o=vec4(c,1.);", "float al=clamp(texture(acc0,u).a,0.,1.); o=vec4(c*al,al);") + "\n" + src("ec-jharokha.branch.js"));
if (existsSync(T("branch")) && existsSync(T("wall"))) {
  const { width: w, height: h } = await sharp(T("wall")).metadata(), k = w / 100, mask = await sharp(T("branch")).extractChannel(3).raw().toBuffer();
  // the branch throws its shadow down and to the right: near the wall sharp, and a wider soft one
  const shade = async (dx, dy, blur, a) => { const s = Buffer.alloc(w * h), X = Math.round(dx * k), Y = Math.round(dy * k); for (let y = Y; y < h; y++) for (let x = X; x < w; x++) s[y * w + x] = mask[(y - Y) * w + x - X] * a; const soft = await sharp(s, { raw: { width: w, height: h, channels: 1 } }).blur(blur * k).toColourspace("b-w").raw().toBuffer(); return { input: await sharp({ create: { width: w, height: h, channels: 3, background: "#0c1c40" } }).joinChannel(soft, { raw: { width: w, height: h, channels: 1 } }).png().toBuffer() }; };
  const img = sharp(await sharp(T("wall")).composite([await shade(3.4, 4.2, 0.5, 0.5), await shade(1, 1.4, 0.9, 0.25), { input: T("branch") }]).removeAlpha().png().toBuffer());
  if (draft) await img.toFile(T("card"));
  else { const out = here("../../../public/templates/ecard/ec-jharokha/"); await mkdir(out, { recursive: true }); console.log("wall.webp", Math.round((await img.webp({ quality: 80, effort: 6, smartSubsample: true }).toFile(out + "wall.webp")).size / 1024), "KB"); }
}
