// Renders Monochrome Love artwork from the procedural black-and-white scene to public/templates/mono.
// Usage: node scripts/render/render-mono.mjs [shot ...]
// Needs Playwright's Chromium (software WebGL is fine; it is slow but deterministic).
import { createRequire } from "module";
import { mkdirSync, writeFileSync, mkdtempSync } from "fs";
import { tmpdir } from "os";
import { join, resolve } from "path";

const require = createRequire(import.meta.url);
const sharp = require("sharp");
const { chromium } = require("@playwright/test");
const root = resolve(new URL(".", import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1"), "../..");
const out = join(root, "public/templates/mono");
const file = (p) => "file:///" + p.split("\\").join("/");

const SHOTS = {
  hall: { w: 1920, h: 1200, mobile: true },
  doorway: { w: 1920, h: 1200, mobile: true },
  stairs: { w: 1920, h: 1200, mobile: true },
  window: { w: 1920, h: 1200, mobile: true },
};
/** Portrait crop centre for phones (fraction of width). */
const CROP = { stairs: 0.55, window: 0.45 };
const pick = process.argv.slice(2);
const list = Object.keys(SHOTS).filter((k) => !pick.length || pick.includes(k));

const dir = mkdtempSync(join(tmpdir(), "mono-"));
writeFileSync(
  join(dir, "index.html"),
  `<!doctype html><body style="margin:0"><script type="importmap">{"imports":{"three":"${file(join(root, "node_modules/three/build/three.module.js"))}","three/addons/":"${file(join(root, "node_modules/three/examples/jsm/"))}"}}</script>
<script type="module">
import * as THREE from "three";
import { buildScene } from "${file(join(root, "scripts/render/mono-scene.js"))}";
window.shoot = (shot, w, h, alpha) => {
  const r = new THREE.WebGLRenderer({ antialias: true, alpha, preserveDrawingBuffer: true });
  r.setPixelRatio(1); r.setSize(w, h);
  r.outputColorSpace = THREE.SRGBColorSpace; r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.0;
  
  if (alpha) r.setClearColor(0x000000, 0);
  const { scene, camera } = buildScene(r, shot);
  camera.aspect = w / h; camera.updateProjectionMatrix();
  r.render(scene, camera);
  return r.domElement.toDataURL("image/png");
};
window.ready = true;
</script></body>`,
);

const browser = await chromium.launch({ args: ["--allow-file-access-from-files", "--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
const page = await browser.newPage();
page.on("pageerror", (e) => console.error("page error:", e.message));
await page.goto(file(join(dir, "index.html")));
await page.waitForFunction(() => window.ready, null, { timeout: 60000 });
mkdirSync(out, { recursive: true });
for (const name of list) {
  const s = SHOTS[name];
  const url = await page.evaluate(([n, w, h, a]) => window.shoot(n, w, h, a), [name, s.w, s.h, !!s.alpha]);
  const buf = Buffer.from(url.split(",")[1], "base64");
  await sharp(buf).greyscale().linear(1.08, -6).webp({ quality: s.alpha ? 88 : 78, alphaQuality: 90 }).toFile(join(out, `${name}.webp`));
  if (s.mobile) {
    // Portrait crop for phones .
    await sharp(buf).greyscale().linear(1.08, -6).extract({ left: Math.round(s.w * (CROP[name] ?? 0.5) - s.h * 0.3215), top: 0, width: Math.round(s.h * 0.643), height: s.h }).resize(900, 1400).webp({ quality: 76, alphaQuality: 90 }).toFile(join(out, `${name}-m.webp`));
  }
  console.log("rendered", name);
}
await browser.close();
