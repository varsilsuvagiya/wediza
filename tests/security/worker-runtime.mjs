// The published-media Worker in Cloudflare's real Worker runtime (workerd, via `wrangler dev`) against a LOCAL R2 simulation.
// Proves the Worker behaves the same in its real environment as in the unit tests. Does not touch any Cloudflare account.
//   node tests/security/worker-runtime.mjs
import { execSync, spawn } from "node:child_process";
import { createHmac } from "node:crypto";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const PORT = 8799;
const results = [];
const check = (name, pass, detail) => { results.push(pass); console.log(`${pass ? "PASS" : "FAIL"}  ${name}${detail ? "  — " + detail : ""}`); };
function killPort(port) {
  const pids = new Set(execSync("netstat -ano", { encoding: "utf8" }).split("\n").filter((l) => l.includes("LISTENING") && l.includes(`:${port} `)).map((l) => l.trim().split(/\s+/).pop()));
  for (const pid of pids) { try { execSync(`taskkill /PID ${pid} /T /F`, { stdio: "ignore" }); } catch {} }
}
if (await fetch(`http://127.0.0.1:${PORT}/`).then(() => true, () => false)) { console.error(`Port ${PORT} is busy: stop whatever is listening there first.`); process.exit(2); }

const dir = mkdtempSync(join(tmpdir(), "wz-worker-"));
const persist = join(dir, "state");
const W = "11111111-1111-4111-8111-111111111111", A = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa", V = "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb";
const photo = Buffer.alloc(300_000); for (let i = 0; i < photo.length; i++) photo[i] = (i * 31 + 7) & 255;
const video = Buffer.alloc(5 * 1048576); for (let i = 0; i < video.length; i++) video[i] = (i * 17 + 3) & 255;
const manifest = (slug, epoch, visibility, assets) => ({ v: 1, weddingId: W, slug, epoch, visibility, assets });
const r2 = (cmd, file, type) => execSync(`npx wrangler r2 object ${cmd} wediza-published/${file.key} ${cmd === "put" ? `--file "${file.path}" --content-type ${type}` : ""} --local --persist-to "${persist}"`, { cwd: "workers/media", stdio: "ignore" });
const seed = (key, body, type) => { const path = join(dir, key.replace(/[/]/g, "_")); writeFileSync(path, body); r2("put", { key, path }, type); };
const publish = (slug, epoch, visibility = "public") => seed(`state/${slug}.json`, JSON.stringify(manifest(slug, epoch, visibility, {
  [A]: { key: `published/${W}/${A}-${epoch}.jpg`, type: "image/jpeg", size: photo.length }, [V]: { key: `published/${W}/${V}-${epoch}.mp4`, type: "video/mp4", size: video.length },
})), "application/json");

console.log("seeding the local R2 …");
seed(`published/${W}/${A}-3.jpg`, photo, "image/jpeg"); seed(`published/${W}/${V}-3.mp4`, video, "video/mp4");
publish("rahul-weds-priya", 3); publish("private-family", 3, "password");

const worker = spawn("npx", ["wrangler", "dev", "--local", "--ip", "127.0.0.1", "--port", String(PORT), "--persist-to", persist, "--var", "MEDIA_SIGNING_SECRET:runtime-test-secret"], { cwd: "workers/media", shell: true, stdio: "ignore" });
for (let i = 0; i < 90; i++) { if (await fetch(`http://127.0.0.1:${PORT}/w/x/y`).then(() => true, () => false)) break; await new Promise((r) => setTimeout(r, 1000)); }
const get = async (path, init = {}) => { const r = await fetch(`http://127.0.0.1:${PORT}${path}`, init); return { status: r.status, headers: r.headers, body: Buffer.from(await r.arrayBuffer()) }; };
const token = (slug, exp) => `${exp}.${createHmac("sha256", "runtime-test-secret").update(`media:${slug}:${exp}`).digest("base64url")}`;

try {
  const r = await get(`/w/rahul-weds-priya/${A}`);
  check("1. serves the published photo exactly, with the right headers", r.status === 200 && r.body.equals(photo) && r.headers.get("content-type") === "image/jpeg" && r.headers.get("x-content-type-options") === "nosniff" && r.headers.get("etag") === `"3-${A}"` && /max-age=60/.test(r.headers.get("cache-control")), `${r.body.length} bytes, ${r.headers.get("etag")}`);
  check("2. answers a matching ETag with 304 and no body", (await get(`/w/rahul-weds-priya/${A}`, { headers: { "if-none-match": `"3-${A}"` } })).status === 304);
  const h = await get(`/w/rahul-weds-priya/${A}`, { method: "HEAD" });
  check("3. HEAD returns the size without a body", h.status === 200 && h.body.length === 0 && h.headers.get("content-length") === String(photo.length));
  const rg = await get(`/w/rahul-weds-priya/${V}`, { headers: { range: "bytes=1000000-1999999" } });
  const sf = await get(`/w/rahul-weds-priya/${V}`, { headers: { range: "bytes=-512" } });
  const bad = await get(`/w/rahul-weds-priya/${V}`, { headers: { range: "bytes=99999999-" } });
  check("4. video byte ranges: exact slice, suffix, and 416 when out of range", rg.status === 206 && rg.body.equals(video.subarray(1000000, 2000000)) && rg.headers.get("content-range") === `bytes 1000000-1999999/${video.length}` && sf.body.equals(video.subarray(video.length - 512)) && bad.status === 416);
  check("5. unknown wedding, unlisted asset and other wedding's asset are the same plain 404", (await get("/w/nobody/" + A)).status === 404 && (await get("/w/rahul-weds-priya/not-listed")).status === 404 && (await get("/w/rahul-weds-priya/state")).status === 404);
  const junk = [(await get("/")).status, (await get("/w/rahul-weds-priya")).status, (await get(`/w/rahul-weds-priya/${A}/extra`)).status, (await get("/state/rahul-weds-priya.json")).status];
  check("6. anything that is not /w/<slug>/<asset> is 404, and writes are refused", junk.every((s) => s === 404) && (await get(`/w/rahul-weds-priya/${A}`, { method: "PUT", body: "x" })).status === 405 && (await get(`/w/rahul-weds-priya/${A}`, { method: "DELETE" })).status === 405, junk.join());

  // password site: needs a token minted with the shared secret (computed here independently of the app's code)
  const now = Math.floor(Date.now() / 1000);
  const good = await get(`/w/private-family/${A}?t=${token("private-family", now + 3600)}`);
  check("7. a password site serves only with a valid token (signed independently), privately cached", good.status === 200 && good.body.equals(photo) && /^private/.test(good.headers.get("cache-control")));
  const refused = [await get(`/w/private-family/${A}`), await get(`/w/private-family/${A}?t=${token("private-family", now - 10)}`), await get(`/w/private-family/${A}?t=${token("rahul-weds-priya", now + 3600)}`), await get(`/w/private-family/${A}?t=${token("private-family", now + 3600).slice(0, -2)}xx`)];
  check("8. no token, expired, another site's token and a tampered token are all refused", refused.every((x) => x.status === 404), refused.map((x) => x.status).join());

  // unpublish: delete the manifest, the very next request must fail
  r2("delete", { key: "state/rahul-weds-priya.json" });
  const gone = [await get(`/w/rahul-weds-priya/${A}`), await get(`/w/rahul-weds-priya/${V}`, { headers: { range: "bytes=0-9" } })];
  check("9. after the manifest is deleted the very next requests are 404 (the files are still there)", gone.every((x) => x.status === 404 && x.body.length < 20));

  // republish with a new epoch
  seed(`published/${W}/${A}-4.jpg`, Buffer.concat([photo, Buffer.from("v2")]), "image/jpeg");
  seed("state/rahul-weds-priya.json", JSON.stringify(manifest("rahul-weds-priya", 4, "public", { [A]: { key: `published/${W}/${A}-4.jpg`, type: "image/jpeg", size: photo.length + 2 } })), "application/json");
  const again = await get(`/w/rahul-weds-priya/${A}`, { headers: { "if-none-match": `"3-${A}"` } });
  check("10. after a republish the old ETag no longer matches and the new file is served", again.status === 200 && again.headers.get("etag") === `"4-${A}"` && again.body.length === photo.length + 2);

  // a damaged manifest fails closed
  seed("state/broken.json", "{ not json", "application/json");
  check("11. a damaged manifest is treated as unpublished", (await get(`/w/broken/${A}`)).status === 404);
} finally {
  // wrangler restarts the runtime whenever it dies, so stop wrangler itself first (found by its command line), then anything still listening
  try {
    const rows = execSync(`wmic process where "name='node.exe'" get ProcessId,CommandLine`, { encoding: "utf8" }).split("\n").filter((l) => /wrangler/i.test(l) && l.includes(`--port ${PORT}`));
    for (const l of rows) { try { execSync(`taskkill /PID ${l.trim().split(/\s+/).pop()} /T /F`, { stdio: "ignore" }); } catch {} }
  } catch {}
  killPort(PORT);
  try { rmSync(dir, { recursive: true, force: true }); } catch {}
}
const failed = results.filter((x) => !x).length;
console.log(`\n${results.length - failed}/${results.length} Worker-runtime checks passed`);
process.exit(failed ? 1 : 0);
