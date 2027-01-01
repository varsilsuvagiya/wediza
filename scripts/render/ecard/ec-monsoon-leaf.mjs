// Draws public/templates/ecard/ec-monsoon-leaf/card.webp. Usage: node scripts/render/ecard/ec-monsoon-leaf.mjs [preview.png]
import { chromium } from "playwright-core";
import { fileURLToPath, pathToFileURL } from "node:url";
import sharp from "sharp";

const here = (p) => fileURLToPath(new URL(p, import.meta.url));
const browser = await chromium.launch({ channel: "chrome", args: ["--allow-file-access-from-files", "--ignore-gpu-blocklist", "--enable-gpu"] });
const page = await browser.newPage();
page.on("pageerror", (e) => console.error(e.message));
page.on("console", (m) => console.log(m.text()));
await page.goto(pathToFileURL(here("ec-monsoon-leaf.html")).href);
await page.waitForFunction("window.done", null, { timeout: 55000 });
const b64 = await page.evaluate(() => new Promise((ok) => document.getElementById("c").toBlob((b) => { const r = new FileReader(); r.onload = () => ok(r.result.split(",")[1]); r.readAsDataURL(b); }, "image/png")));
await browser.close();
const full = sharp(Buffer.from(b64, "base64"), { limitInputPixels: false }).removeAlpha();
if (process.argv[2]) await full.clone().resize(1200).png().toFile(process.argv[2]);
const info = await full.resize(1200, 2400, { kernel: "lanczos3" }).webp({ quality: 80, effort: 6, smartSubsample: true }).toFile(here("../../../public/templates/ecard/ec-monsoon-leaf/card.webp"));
console.log("card.webp", Math.round(info.size / 1024), "KB");
