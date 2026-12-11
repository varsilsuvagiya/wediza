// Real-browser tests for src/lib/image-upload.ts: photo compression and upload with progress.
//   node tests/browser/image-upload.mjs
// Starts a stub server (imitating our upload route and Vercel's rejections), serves the transpiled module, drives headless Chromium.
import http from "node:http";
import { readFileSync } from "node:fs";
import sharp from "sharp";
import ts from "typescript";
import { chromium } from "playwright-core";

const src = readFileSync("src/lib/image-upload.ts", "utf8");
const linksJs = ts.transpileModule(readFileSync("src/lib/signed-links.ts", "utf8"), { compilerOptions: { module: ts.ModuleKind.ES2022, target: ts.ScriptTarget.ES2022 } }).outputText;
const moduleJs = ts.transpileModule(src, { compilerOptions: { module: ts.ModuleKind.ES2022, target: ts.ScriptTarget.ES2022 } }).outputText;

const noise = (w, h, ch) => { const b = Buffer.alloc(w * h * ch); for (let i = 0; i < b.length; i += 4) b.writeUInt32LE((Math.random() * 2 ** 32) >>> 0, Math.min(i, b.length - 4)); return b; };
const t0 = Date.now();
const files = {
  // Camera-like: 4032x3024, noisy so it is big like a real photo
  big: await sharp(noise(4032, 3024, 3), { raw: { width: 4032, height: 3024, channels: 3 } }).jpeg({ quality: 90 }).toBuffer(),
  // Portrait phone photo stored as landscape pixels + EXIF orientation 6 (displays 2000x3000)
  rotated: await sharp(noise(3000, 2000, 3), { raw: { width: 3000, height: 2000, channels: 3 } }).jpeg({ quality: 95 }).withMetadata({ orientation: 6 }).toBuffer(),
  // PNG with a transparent left half
  alpha: await (async () => { const w = 2600, h = 1800, b = noise(w, h, 4); for (let y = 0; y < h; y++) for (let x = 0; x < w / 2; x++) b[(y * w + x) * 4 + 3] = 0; for (let y = 0; y < h; y++) for (let x = w / 2; x < w; x++) b[(y * w + x) * 4 + 3] = 255; return sharp(b, { raw: { width: w, height: h, channels: 4 } }).png({ compressionLevel: 1 }).toBuffer(); })(),
  small: await sharp({ create: { width: 800, height: 600, channels: 3, background: "#c33" } }).jpeg({ quality: 80 }).toBuffer(),
  huge: await sharp(noise(6000, 4000, 3), { raw: { width: 6000, height: 4000, channels: 3 } }).jpeg({ quality: 88 }).toBuffer(),
  fake: Buffer.from("this is not an image ".repeat(300_000)),
};
console.log(`generated test photos in ${((Date.now() - t0) / 1000).toFixed(1)}s:`, Object.entries(files).map(([k, v]) => `${k} ${(v.length / 1048576).toFixed(1)} MB`).join(", "));

const puts = [];
const partHits = {};
let lastComplete = null;
const calls = [];
const server = http.createServer((req, res) => {
  const url = new URL(req.url, "http://x");
  if (req.method === "GET" && url.pathname === "/") return res.end('<!doctype html><meta charset="utf-8"><title>t</title>');
  if (req.method === "GET" && url.pathname === "/signed-links.js") { res.setHeader("content-type", "text/javascript"); return res.end(linksJs); }
  if (req.method === "GET" && url.pathname.startsWith("/px/")) { res.setHeader("content-type", "image/png"); return res.end(Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==", "base64")); }
  if (req.method === "GET" && url.pathname === "/image-upload.js") { res.setHeader("content-type", "text/javascript"); return res.end(moduleJs); }
  if (req.method === "GET" && url.pathname.startsWith("/img/")) { const f = files[url.pathname.slice(5)]; if (f) { res.setHeader("content-type", "application/octet-stream"); return res.end(f); } }
  if (req.method === "POST" && url.pathname.startsWith("/up/")) {
    let size = 0;
    req.on("data", (c) => (size += c.length));
    req.on("end", () => {
      const json = (s, o) => { res.statusCode = s; res.setHeader("content-type", "application/json"); res.end(JSON.stringify(o)); };
      switch (url.pathname) {
        case "/up/ok": return json(200, { id: "abc", url: "https://example/x.jpg", received: size });
        case "/up/413": res.statusCode = 413; res.setHeader("content-type", "text/plain"); return res.end("Request Entity Too Large\n\nFUNCTION_PAYLOAD_TOO_LARGE");
        case "/up/429": return json(429, { error: "rate_limited" });
        case "/up/heic": return json(415, { error: "heic" });
        case "/up/500": res.statusCode = 500; res.setHeader("content-type", "text/html"); return res.end("<h1>oops</h1>");
        case "/up/drop": return req.socket.destroy();
        case "/up/slow": return; // never answers
      }
      res.statusCode = 404; res.end();
    });
    return;
  }
  if (req.method === "PUT" && url.pathname.startsWith("/put/")) {
    let size = 0;
    req.on("data", (c) => (size += c.length));
    req.on("end", () => { puts.push({ type: req.headers["content-type"], length: size, declared: req.headers["content-length"] }); res.statusCode = url.pathname === "/put/403" ? 403 : 200; res.end(url.pathname === "/put/403" ? "<Error><Code>SignatureDoesNotMatch</Code></Error>" : ""); });
    return;
  }
  const part = /^\/part\/(ok|flaky|noetag)\/(\d+)$/.exec(url.pathname);
  if (req.method === "PUT" && part) {
    let size = 0;
    req.on("data", (c) => (size += c.length));
    req.on("end", () => {
      const key = `${part[1]}/${part[2]}`;
      partHits[key] = (partHits[key] ?? 0) + 1;
      if (part[1] === "flaky" && part[2] === "2" && partHits[key] === 1) return req.socket.destroy();
      if (part[1] !== "noetag") res.setHeader("ETag", `"etag-${part[2]}-${size}"`);
      res.end();
    });
    return;
  }
  const admin = /^\/api\/admin\/projects\/(single|multi|flaky|noetag|unavailable)\/media\/(init|complete)$/.exec(url.pathname);
  if (req.method === "POST" && admin) {
    let raw = "";
    req.on("data", (c) => (raw += c));
    req.on("end", () => {
      const json = (s, o) => { res.statusCode = s; res.setHeader("content-type", "application/json"); res.end(JSON.stringify(o)); };
      const [, which, step] = admin;
      if (which === "unavailable") return json(404, { error: "direct_upload_unavailable" });
      if (step === "complete") { lastComplete = JSON.parse(raw); return json(200, { path: "w/x/music-1.mp3", url: "https://signed", size: 1 }); }
      if (which === "single") return json(200, { id: "i", kind: "music", claim: "c.l.m", single: { url: `${base}/put/ok`, headers: { "Content-Type": "audio/mpeg" } }, multipart: null });
      const sub = which === "multi" ? "ok" : which;
      return json(200, { id: "i", kind: "video", claim: "c.l.m", single: null, multipart: { partBytes: 1_000_000, urls: [1, 2, 3].map((n) => `${base}/part/${sub}/${n}`) } });
    });
    return;
  }
  const direct = /^\/api\/f\/(direct|legacy|limit|badput)\/upload(\/init|\/complete)?$/.exec(url.pathname);
  if (req.method === "POST" && direct) {
    calls.push(url.pathname);
    let size = 0;
    req.on("data", (c) => (size += c.length));
    req.on("end", () => {
      const json = (s, o) => { res.statusCode = s; res.setHeader("content-type", "application/json"); res.end(JSON.stringify(o)); };
      const [, which, step] = direct;
      if (which === "legacy") return step === "/init" ? json(404, { error: "direct_upload_unavailable" }) : json(200, { id: "legacyrow", url: "u" });
      if (which === "limit") return json(400, { error: "too_many" });
      if (step === "/init") return json(200, { id: "i1", url: `${base}/put/${which === "badput" ? "403" : "ok"}`, headers: { "Content-Type": "image/jpeg" }, claim: "c.l.m" });
      return json(200, { id: "row1", url: "https://signed" });
    });
    return;
  }
  res.statusCode = 404; res.end();
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const base = `http://127.0.0.1:${server.address().port}`;

const browser = await chromium.launch({ headless: true });
const page = await browser.newPage();
const pageErrors = [];
page.on("pageerror", (e) => pageErrors.push(e.message));
await page.goto(base + "/");

const results = [];
const check = (name, pass, detail) => { results.push(pass); console.log(`${pass ? "PASS" : "FAIL"}  ${name}${detail ? "  — " + detail : ""}`); };

const run = (fn, arg) => page.evaluate(`(async () => { const m = await import("/image-upload.js"); const load = async (n, type = "image/jpeg", name = "IMG_1.jpg") => new File([await (await fetch("/img/" + n)).blob()], name, { type }); const arg = ${JSON.stringify(arg ?? null)}; return (${fn.toString()})(m, load, arg); })()`);

// ---- photo preparation
const prep = async (n, type, name) => run(async (m, load, a) => {
  const f = await load(a.n, a.type, a.name);
  const t = performance.now();
  try {
    const out = await m.prepareImage(f);
    const bmp = await createImageBitmap(out);
    const c = document.createElement("canvas"); c.width = bmp.width; c.height = bmp.height; const ctx = c.getContext("2d"); ctx.drawImage(bmp, 0, 0);
    const px = (x, y) => Array.from(ctx.getImageData(x, y, 1, 1).data.slice(0, 3));
    return { same: out === f, size: out.size, type: out.type, name: out.name, w: bmp.width, h: bmp.height, inSize: f.size, ms: Math.round(performance.now() - t), left: px(8, Math.floor(bmp.height / 2)), right: px(bmp.width - 8, Math.floor(bmp.height / 2)) };
  } catch (e) { return { error: e.code ?? String(e) }; }
}, { n, type, name });

const MB = 1048576;
let r = await prep("big", "image/jpeg", "IMG_4032.jpg");
check("1. a 4032x3024 camera photo is shrunk to under 3.8 MB as a JPEG", !r.error && !r.same && r.size <= 3_800_000 && r.type === "image/jpeg" && r.inSize > 4.5 * MB, `${(r.inSize / MB).toFixed(1)} MB -> ${(r.size / MB).toFixed(2)} MB, ${r.w}x${r.h}, ${r.ms} ms`);
check("1b. aspect ratio kept and no upscaling", Math.abs(r.w / r.h - 4032 / 3024) < 0.01 && Math.max(r.w, r.h) <= 2800, `${r.w}x${r.h}`);
r = await prep("rotated", "image/jpeg", "IMG_ROT.jpg");
check("2. a portrait phone photo stays portrait (EXIF rotation applied)", !r.error && r.h > r.w && Math.abs(r.w / r.h - 2 / 3) < 0.01, `${r.w}x${r.h}, ${(r.size / MB).toFixed(2)} MB`);
r = await prep("alpha", "image/png", "scan.png");
check("3. a large PNG becomes a JPEG; transparency turns white, not black", !r.error && r.type === "image/jpeg" && r.name === "scan.jpg" && r.left.every((v) => v > 240) && r.size <= 3_800_000, `left px ${r.left}, right px ${r.right}, name ${r.name}`);
r = await prep("small", "image/jpeg", "small.jpg");
check("4. a small photo is sent untouched", !r.error && r.same === true, `${(r.inSize / 1024).toFixed(0)} KB`);
r = await prep("huge", "image/jpeg", "IMG_6000.jpg");
check("5. a 6000x4000 photo (about 25 MB) is handled in reasonable time", !r.error && r.size <= 3_800_000 && r.ms < 15000, `${(r.inSize / MB).toFixed(1)} MB -> ${(r.size / MB).toFixed(2)} MB in ${r.ms} ms`);
r = await prep("fake", "image/jpeg", "evil.jpg");
check("6. a file that is not an image is refused with a clear code", r.error === "unreadable", r.error);
r = await run(async (m) => { const f = new File([new Uint8Array(31 * 1048576)], "x.jpg", { type: "image/jpeg" }); try { await m.prepareImage(f); return "no error"; } catch (e) { return e.code; } });
check("7. an original over 30 MB is refused before decoding", r === "too_large", r);
r = await run(async (m) => { const f = new File([await (await fetch("/img/big")).blob()], "noext", { type: "" }); const o = await m.prepareImage(f); return { type: o.type, size: o.size }; });
check("8. a photo with no type (some Android browsers) is still converted", r.type === "image/jpeg" && r.size <= 3_800_000, JSON.stringify(r));

// ---- upload with progress
const post = (path, bytes = 200_000, timeout) => run(async (m, load, a) => {
  const body = new FormData(); body.set("field", "photos"); body.set("file", new File([new Uint8Array(a.bytes)], "p.jpg", { type: "image/jpeg" }));
  const seen = []; const res = await m.postWithProgress(a.path, body, (p) => seen.push(p), a.timeout);
  return { res, seen };
}, { path, bytes, timeout });
let u = await post("/up/ok", 3_000_000);
check("9. upload succeeds and reports progress up to 100%", u.res.ok && u.res.json.id === "abc" && u.seen.at(-1) === 100 && u.seen.every((p, i) => i === 0 || p >= u.seen[i - 1]), `progress ${u.seen.join(",")} server got ${(u.res.json.received / MB).toFixed(2)} MB`);
u = await post("/up/413");
check("10. Vercel's plain-text 413 becomes a helpful 'too large'", !u.res.ok && u.res.code === "too_large", u.res.code);
u = await post("/up/429");
check("11. rate limit, HEIC and server errors keep their codes", (await post("/up/429")).res.code === "rate_limited" && (await post("/up/heic")).res.code === "heic" && (await post("/up/500")).res.code === "server");
u = await post("/up/drop");
check("12. a dropped connection is reported as a network problem", !u.res.ok && u.res.code === "network", u.res.code);
u = await post("/up/slow", 1000, 600);
check("13. an unanswered upload times out cleanly", !u.res.ok && u.res.code === "timeout", u.res.code);
// ---- direct-to-storage upload
const photo = (token, bytes = 1_500_000) => run(async (m, load, a) => {
  const seen = [];
  const res = await m.uploadPhoto(a.token, "couple_photos", new File([new Uint8Array(a.bytes)], "p.jpg", { type: "image/jpeg" }), (p) => seen.push(p));
  return { res, seen };
}, { token, bytes });
const reset = () => page.evaluate(`import("/image-upload.js").then((m) => m.resetDirectUploadProbe())`);
await reset();
let d = await photo("direct");
check("14. direct upload: init, PUT with the signed headers, complete; progress reaches 100%", d.res.ok && d.res.json.id === "row1" && d.seen.at(-1) === 100 && puts.at(-1)?.type === "image/jpeg" && puts.at(-1)?.length === 1_500_000, `PUT carried ${puts.at(-1)?.type}, ${puts.at(-1)?.length} bytes; progress ${d.seen.join(",")}`);
await reset(); calls.length = 0;
d = await photo("legacy");
const d2 = await photo("legacy");
check("15. when the server has no direct upload, the old route is used, and the probe is asked only once", d.res.ok && d.res.json.id === "legacyrow" && d2.res.ok && calls.filter((c) => c.endsWith("/init")).length === 1, calls.join(" "));
await reset(); puts.length = 0;
d = await photo("limit");
check("16. a refusal at init is reported and nothing is uploaded", !d.res.ok && d.res.code === "too_many" && puts.length === 0, d.res.code);
await reset(); calls.length = 0;
d = await photo("badput");
check("17. a rejected PUT is reported and the upload is not completed", !d.res.ok && d.res.code === "upload_failed" && !calls.some((c) => c.endsWith("/complete")), d.res.code);
// ---- admin music and video
const media = (which, kind, bytes) => run(async (m, load, a) => {
  const seen = [];
  const res = await m.uploadAdminMedia(a.which, a.kind, new File([new Uint8Array(a.bytes)], "song.mp3", { type: a.kind === "music" ? "audio/mpeg" : "video/mp4" }), (p) => seen.push(p));
  return { res, seen };
}, { which, kind, bytes });
puts.length = 0;
let mres = await media("single", "music", 2_000_000);
check("19. admin music, one PUT: completes with the stored path", mres.res.ok && mres.res.json.path === "w/x/music-1.mp3" && puts.at(-1)?.type === "audio/mpeg" && puts.at(-1)?.length === 2_000_000 && mres.seen.at(-1) === 100, `progress ${mres.seen.join(",")}`);
mres = await media("multi", "video", 2_500_000);
check("20. admin video, multipart: three parts of the right sizes, ETags returned in order", mres.res.ok && lastComplete.parts.length === 3 && lastComplete.parts.map((p) => p.partNumber).join() === "1,2,3" && lastComplete.parts.map((p) => p.etag).join() === "etag-1-1000000,etag-2-1000000,etag-3-500000" && mres.seen.at(-1) === 100, JSON.stringify(lastComplete.parts.map((p) => p.etag)));
mres = await media("flaky", "video", 2_500_000);
check("21. a part whose connection drops is retried and the upload still completes", mres.res.ok && partHits["flaky/2"] === 2 && lastComplete.parts.length === 3, `part 2 sent ${partHits["flaky/2"]} times`);
mres = await media("noetag", "video", 2_500_000);
check("22. a store that hides the ETag is reported instead of sending a broken completion", !mres.res.ok && mres.res.code === "upload_failed", mres.res.code);
mres = await media("unavailable", "music", 1000);
check("23. 'direct upload unavailable' is passed back so the editor can use the old route", !mres.res.ok && mres.res.code === "direct_upload_unavailable", mres.res.code);
// ---- refreshing short-lived links on a page that stays open
const refresh = await page.evaluate(`(async () => {
  const L = await import("/signed-links.js");
  const stamp = (d) => d.toISOString().replace(/[-:]/g, "").replace(/\\.\\d{3}/, "");
  const old = new Date(Date.now() - 600_000), now = new Date();
  const mk = (name, when) => location.origin + "/px/" + name + ".png?X-Amz-Date=" + stamp(when) + "&X-Amz-Expires=300&X-Amz-Signature=s";
  document.body.innerHTML = "";
  const shown = new Image(); shown.src = mk("shown", old); document.body.append(shown);          // loads fine although its link is "old"
  await shown.decode();
  const broken = document.createElement("img"); broken.src = location.origin + "/nope/lazy.png?X-Amz-Date=" + stamp(old) + "&X-Amz-Expires=300"; document.body.append(broken); // never loads
  const freshImg = new Image(); freshImg.src = mk("fresh", now); document.body.append(freshImg);
  const bg = document.createElement("div"); bg.setAttribute("style", "background-image: url('" + mk("bg", old) + "')"); document.body.append(bg);
  const unknown = document.createElement("img"); unknown.setAttribute("src", mk("unknown", old)); document.body.append(unknown);
  const map = L.toFreshMap([mk("shown", now), location.origin + "/nope/lazy.png?X-Amz-Date=" + stamp(now) + "&X-Amz-Expires=300", mk("fresh", new Date(now.getTime() + 1000)), mk("bg", now)]);
  const before = { shown: shown.src, broken: broken.src, fresh: freshImg.src, bg: bg.getAttribute("style") };
  const swapped = L.applyFreshLinks(document, map);
  await new Promise((r) => setTimeout(r, 400));
  return { swapped, shownKept: shown.src === before.shown, brokenSwapped: broken.src !== before.broken && broken.src.includes(stamp(now).slice(0, 8)), freshKept: freshImg.src === before.fresh, bgSwapped: bg.getAttribute("style") !== before.bg && bg.getAttribute("style").includes(stamp(now).slice(0, 8)), unknownKept: unknown.src.includes(stamp(old).slice(0, 13)) };
})()`);
check("25. an expired link on an image that has not loaded is replaced", refresh.brokenSwapped, JSON.stringify(refresh));
check("26. an image that is already showing is left alone (no flicker)", refresh.shownKept);
check("27. a background image is swapped after the new one has loaded", refresh.bgSwapped);
check("28. fresh links and links the server did not renew are untouched", refresh.freshKept && refresh.unknownKept);
check("29. no JavaScript errors in the page", pageErrors.length === 0, pageErrors.join("; "));

await browser.close();
server.close();
const failed = results.filter((x) => !x).length;
console.log(`\n${results.length - failed}/${results.length} browser checks passed`);
process.exit(failed ? 1 : 0);
