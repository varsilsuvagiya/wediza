// Published-media gateway under load, on the production build (the /media fallback runs the same rules as the Worker),
// with an S3-compatible server standing in for R2. Concurrent visitors, unpublish under load, republish and caches,
// byte ranges on a large file, storage failure, and a throttled mobile page load.
//   node tests/security/media-gateway.mjs      (needs a build in .next-test)
import { execSync, spawn } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import http from "node:http";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const S3rver = require("s3rver");
const { S3Client, PutObjectCommand, DeleteObjectCommand } = require("@aws-sdk/client-s3");
const sharp = require("sharp");
const { chromium } = require("playwright-core");

const results = [];
const check = (name, pass, detail) => { results.push(pass); console.log(`${pass ? "PASS" : "FAIL"}  ${name}${detail ? "  — " + detail : ""}`); };
const pct = (a, p) => [...a].sort((x, y) => x - y)[Math.min(a.length - 1, Math.floor(a.length * p))];

const dir = mkdtempSync(join(tmpdir(), "wz-gw-"));
const s3srv = new S3rver({ port: 0, address: "127.0.0.1", silent: true, directory: dir, configureBuckets: [{ name: "gw-published-test", configs: [] }, { name: "gw-private-test", configs: [] }] });
const addr = await s3srv.run();
const s3 = new S3Client({ endpoint: `http://127.0.0.1:${addr.port}`, region: "us-east-1", forcePathStyle: true, credentials: { accessKeyId: "S3RVER", secretAccessKey: "S3RVER" }, requestChecksumCalculation: "WHEN_REQUIRED" });
const put = (Key, Body, ContentType) => s3.send(new PutObjectCommand({ Bucket: "gw-published-test", Key, Body, ContentType }));

const W = "11111111-1111-4111-8111-111111111111", SLUG = "rahul-weds-priya";
const ids = Array.from({ length: 25 }, (_, i) => `aaaaaaaa-aaaa-4aaa-8aaa-${String(i).padStart(12, "0")}`);
const noise = (w, h) => { const b = Buffer.alloc(w * h * 3); for (let i = 0; i < b.length; i += 4) b.writeUInt32LE((Math.random() * 2 ** 32) >>> 0, Math.min(i, b.length - 4)); return b; };
// photo-like: smooth gradient plus light noise, so the JPEG is a realistic few hundred KB
const photo = async (w, h, q) => { const raw = Buffer.alloc(w * h * 3); const n = noise(w, h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) for (let c = 0; c < 3; c++) raw[(y * w + x) * 3 + c] = ((x * (c + 1) + y * 2) & 255) * 0.85 + (n[(y * w + x) * 3 + c] & 31); return sharp(raw, { raw: { width: w, height: h, channels: 3 } }).jpeg({ quality: q, mozjpeg: true, progressive: true }).toBuffer(); };
const derivative = await photo(2000, 1333, 80);
const original = await photo(3000, 2000, 88);
const video = Buffer.alloc(30 * 1048576, 7); video.writeUInt32BE(24, 0); Buffer.from("ftypisom").copy(video, 4);
const assets = {};
for (const id of ids) { const key = `published/${W}/${id}-3.jpg`; await put(key, derivative, "image/jpeg"); assets[id] = { key, type: "image/jpeg", size: derivative.length }; }
await put(`published/${W}/clip-3.mp4`, video, "video/mp4"); assets.clip = { key: `published/${W}/clip-3.mp4`, type: "video/mp4", size: video.length };
const manifest = (epoch, extra = {}) => ({ v: 1, weddingId: W, slug: SLUG, epoch, visibility: "public", assets, ...extra });
const publish = (m) => put(`state/${SLUG}.json`, Buffer.from(JSON.stringify(m)), "application/json");
await publish(manifest(3));
console.log(`fixture: 25 photos of ${(derivative.length / 1024).toFixed(0)} KB (an original of the same photo is ${(original.length / 1024).toFixed(0)} KB), a ${video.length / 1048576} MB video`);

const PORT = 3113;
function killPort(port) {
  const pids = new Set(execSync("netstat -ano", { encoding: "utf8" }).split("\n").filter((l) => l.includes("LISTENING") && l.includes(`:${port} `)).map((l) => l.trim().split(/\s+/).pop()));
  for (const pid of pids) { try { execSync(`taskkill /PID ${pid} /T /F`, { stdio: "ignore" }); } catch {} }
}
if (await fetch(`http://127.0.0.1:${PORT}/`).then(() => true, () => false)) { console.error(`Port ${PORT} is already in use: stop whatever is listening there first (a leftover test server would make these results meaningless).`); process.exit(2); }
const app = spawn("npx", ["next", "start", "-p", String(PORT)], { shell: true, env: { ...process.env, NEXT_DIST_DIR: ".next-test", STORAGE_LAYOUT: "r2", S3_ENDPOINT: `http://127.0.0.1:${addr.port}`, S3_REGION: "us-east-1", S3_ACCESS_KEY_ID: "S3RVER", S3_SECRET_ACCESS_KEY: "S3RVER", R2_PRIVATE_BUCKET: "gw-private-test", R2_PUBLISHED_BUCKET: "gw-published-test", TOKEN_SECRET: "gateway-test-secret-0123456789abcdef", DATABASE_URL: "" }, stdio: "ignore" });
const base = `http://127.0.0.1:${PORT}/media/w/${SLUG}`;
for (let i = 0; i < 60; i++) { try { await fetch(`${base}/x`); break; } catch { await new Promise((r) => setTimeout(r, 1000)); } }
const get = async (id, h = {}, slug = SLUG) => { const t = performance.now(); const r = await fetch(`http://127.0.0.1:${PORT}/media/w/${slug}/${id}`, { headers: h }); const b = Buffer.from(await r.arrayBuffer()); return { status: r.status, ms: performance.now() - t, body: b, headers: r.headers }; };

try {
  // 1. correctness
  const first = await get(ids[0]);
  check("1. a published photo is served exactly, with safe headers", first.status === 200 && first.body.equals(derivative) && first.headers.get("content-type") === "image/jpeg" && first.headers.get("x-content-type-options") === "nosniff" && /max-age=60/.test(first.headers.get("cache-control")), `${first.body.length} bytes, ${first.headers.get("etag")}`);
  const revalidated = await get(ids[0], { "If-None-Match": first.headers.get("etag") });
  check("2. a revalidation costs no bytes (304)", revalidated.status === 304 && revalidated.body.length === 0);

  // 3. 200 concurrent visitors each loading all 25 photos
  const visitors = 200, lat = []; let bad = 0; const t0 = performance.now();
  await Promise.all(Array.from({ length: visitors }, async () => { for (const id of ids) { const r = await get(id); lat.push(r.ms); if (r.status !== 200 || r.body.length !== derivative.length) bad++; } }));
  const secs = (performance.now() - t0) / 1000;
  check("3. 200 concurrent visitors x 25 photos (5,000 requests): none fail or return wrong bytes", bad === 0, `${(lat.length / secs).toFixed(0)} req/s, p50 ${pct(lat, 0.5).toFixed(0)} ms, p95 ${pct(lat, 0.95).toFixed(0)} ms, p99 ${pct(lat, 0.99).toFixed(0)} ms, ${(lat.length * derivative.length / 1048576 / secs).toFixed(0)} MB/s`);

  // 4. byte ranges on a 30 MB video
  const r1 = await get("clip", { Range: "bytes=1000000-1999999" });
  const r2 = await get("clip", { Range: "bytes=-1024" });
  const r3 = await get("clip", { Range: "bytes=99999999-" });
  check("4. a 30 MB video seeks by byte range without being read whole", r1.status === 206 && r1.body.equals(video.subarray(1000000, 2000000)) && r2.status === 206 && r2.body.length === 1024 && r3.status === 416 && r1.ms < 1500, `206 in ${r1.ms.toFixed(0)} ms, suffix ok, out of range 416`);

  // 5. republish: new epoch, old ETag no longer matches
  const key4 = (id) => `published/${W}/${id}-4.jpg`;
  const assets4 = {}; for (const id of ids) { await put(key4(id), original, "image/jpeg"); assets4[id] = { key: key4(id), type: "image/jpeg", size: original.length }; }
  await publish({ ...manifest(4), assets: assets4 });
  const after = await get(ids[0], { "If-None-Match": first.headers.get("etag") });
  check("5. after a republish the old ETag stops matching and the new file is served", after.status === 200 && after.body.equals(original) && after.headers.get("etag") !== first.headers.get("etag"), after.headers.get("etag"));

  // 6. unpublish while visitors keep loading: no 200 after the manifest is gone
  let unpublishedAt = 0; let stop = false; const late200 = []; const statuses = {};
  const hammer = (async () => { while (!stop) { const r = await get(ids[Math.floor(Math.random() * 25)]); statuses[r.status] = (statuses[r.status] ?? 0) + 1; if (unpublishedAt && performance.now() > unpublishedAt && r.status === 200) late200.push(r.ms); } })();
  const hammers = Array.from({ length: 20 }, () => hammer);
  await new Promise((r) => setTimeout(r, 800));
  await s3.send(new DeleteObjectCommand({ Bucket: "gw-published-test", Key: `state/${SLUG}.json` }));
  unpublishedAt = performance.now();
  await new Promise((r) => setTimeout(r, 1200));
  stop = true; await Promise.all(hammers);
  const post = await get(ids[0]);
  check("6. unpublish under load: not one photo served after the manifest was deleted", late200.length === 0 && post.status === 404 && post.body.length < 20, `statuses ${JSON.stringify(statuses)}; 200s after deletion: ${late200.length}`);
  check("6b. the files still exist but nothing opens them, and unknown weddings look identical", (await get(ids[1], {}, "nobody")).status === 404 && (await get("not-an-asset")).status === 404 && (await get(ids[2])).body.equals(post.body));

  // 7. mobile: a 25-photo page over throttled Fast 3G
  await publish({ ...manifest(5), assets }); // back to the small display copies
  const srv = http.createServer((req, res) => { res.setHeader("content-type", "text/html"); res.end(`<!doctype html><meta name=viewport content="width=device-width"><body style="margin:0">${ids.map((id, i) => `<img ${i > 5 ? 'loading="lazy"' : ""} src="${base}/${id}" width="390" height="260" style="display:block">`).join("")}`); });
  await new Promise((r) => srv.listen(0, "127.0.0.1", r));
  const browser = await chromium.launch(); const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  const pg = await ctx.newPage(); const cdp = await ctx.newCDPSession(pg);
  await cdp.send("Network.enable"); await cdp.send("Network.emulateNetworkConditions", { offline: false, latency: 150, downloadThroughput: (1.6 * 1024 * 1024) / 8, uploadThroughput: (750 * 1024) / 8 });
  let bytes = 0;
  cdp.on("Network.loadingFinished", (e) => { bytes += e.encodedDataLength; });
  const t1 = performance.now();
  await pg.goto(`http://127.0.0.1:${srv.address().port}/`, { waitUntil: "load" });
  const above = performance.now() - t1; // the load event: everything near the top of the page
  const topBytes = bytes;
  // scroll the way a person does: a screen at a time, pausing, until every photo has had its turn
  for (let y = 0; y < 25 * 260 + 844; y += 500) { await pg.evaluate((top) => window.scrollTo(0, top), y); await new Promise((r) => setTimeout(r, 400)); }
  await pg.waitForFunction(() => [...document.images].every((i) => i.complete && i.naturalWidth > 0), null, { timeout: 240000 }).catch(() => {});
  const all = performance.now() - t1;
  const broken = await pg.evaluate(() => [...document.images].filter((i) => !(i.complete && i.naturalWidth > 0)).length);
  check("7. a 25-photo page on Fast 3G (1.6 Mbps, 150 ms): every photo loads, none broken", broken === 0, `top of page ready after ${(above / 1000).toFixed(1)} s (${(topBytes / 1048576).toFixed(1)} MB), all 25 after ${(all / 1000).toFixed(1)} s (${(bytes / 1048576).toFixed(1)} MB); the same photos at original size would be ${(25 * original.length / 1048576).toFixed(1)} MB`);
  await browser.close(); srv.close();

  // 8. storage failure: no detail leaks, no crash
  await s3srv.close();
  const down = await get(ids[0]);
  check("8. when storage is down the answer is a bare 502 with no detail", down.status === 502 && down.body.length === 0, `${down.status}`);
} finally {
  try { await s3srv.close(); } catch {}
  // `npx` starts the server through a shell: stop whatever is listening on our port, not just the wrapper
  killPort(PORT);
  app.kill();
  rmSync(dir, { recursive: true, force: true });
}
const failed = results.filter((x) => !x).length;
console.log(`\n${results.length - failed}/${results.length} gateway checks passed`);
process.exit(failed ? 1 : 0);
