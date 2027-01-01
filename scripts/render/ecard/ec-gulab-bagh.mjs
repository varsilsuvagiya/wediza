// Draws the "Gulab Bagh" scene (ec-gulab-bagh.html) in Chrome and writes public/templates/ecard/ec-gulab-bagh/scene.webp.
// Run: node scripts/render/ecard/ec-gulab-bagh.mjs [draft.png]     (with a path: a quick half-size PNG instead)
import { writeFileSync, mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { chromium } from "playwright-core";

const here = dirname(fileURLToPath(import.meta.url));
const draft = process.argv[2];
const out = draft ?? resolve(here, "../../../public/templates/ecard/ec-gulab-bagh/scene.webp");
mkdirSync(dirname(out), { recursive: true });
const browser = await chromium.launch({ channel: "chrome", args: ["--use-angle=default", "--ignore-gpu-blocklist"] });
const page = await browser.newPage();
let lines = 0;
page.on("console", (m) => lines++ < 6 && console.log(m.text()));
page.on("pageerror", (e) => console.log("ERROR", e.message));
await page.goto(pathToFileURL(resolve(here, "ec-gulab-bagh.html")).href);
const url = await page.evaluate((d) => window.draw(d ? { W: 720, ss: 1, type: "image/png" } : { W: 1200, ss: 2, type: "image/webp", q: 0.84 }), !!draft);
await browser.close();
const buf = Buffer.from(url.split(",")[1], "base64");
writeFileSync(out, buf);
console.log(out, Math.round(buf.length / 1024) + " KB");
