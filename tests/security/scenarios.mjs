// Scraping and normal-visitor scenarios against a running Wediza server. Every scenario uses its own client address
// (X-Forwarded-For; honoured off Vercel) so they cannot affect each other. Never run it against production.
//   BASE=http://127.0.0.1:3111 CONTROL=http://127.0.0.1:54330 node tests/security/scenarios.mjs
// CONTROL is the pg-host.mjs control port, used to read events/blocks back and to pre-load the lists.
const BASE = process.env.BASE ?? "http://127.0.0.1:3111";
const CONTROL = process.env.CONTROL ?? "http://127.0.0.1:54330";
const BROWSER = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36";
const GOOGLEBOT = "Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)";
const DESIGNS = ["filmy", "safedrann", "sheeshmahal", "velvetbox", "ayodhya", "jannatbagh", "haveli", "times", "garba", "palace", "vrindavan", "kesar", "dakshin", "cathedral", "bellissimo", "andaaz", "sage", "mono", "terra", "minimal", "lavender", "glasshouse", "peony", "orchid", "rose", "velvet", "ivory", "midnight", "emerald", "patola", "toran", "mahal", "rajwada", "kesariya", "gulbahar", "shwet", "noor"];

const q = async (sql, params = []) => (await fetch(`${CONTROL}/query`, { method: "POST", body: JSON.stringify({ sql, params }) }).then((r) => r.json()));
const get = async (path, ip, ua = BROWSER, extra = {}) => {
  const headers = { "x-forwarded-for": ip, ...extra };
  if (ua !== null) headers["user-agent"] = ua; // "" really sends an empty header; null leaves node's default
  const t = performance.now();
  const r = await fetch(BASE + path, { headers, redirect: "manual" });
  await r.arrayBuffer();
  return { status: r.status, ms: performance.now() - t };
};
const browserHeaders = { "accept-language": "en-IN,en;q=0.9", "sec-fetch-mode": "navigate", "sec-fetch-site": "none" };
const results = [];
const check = (name, pass, detail) => { results.push({ name, pass, detail }); console.log(`${pass ? "PASS" : "FAIL"}  ${name}${detail ? "  — " + detail : ""}`); };
const tally = (list) => list.reduce((m, s) => ((m[s] = (m[s] ?? 0) + 1), m), {});
const fmt = (m) => Object.entries(m).map(([k, v]) => `${k}×${v}`).join(" ");

// Lists the proxy reads once a minute: load them before the first guarded request.
await q("insert into ip_allow (ip, note) values ('198.51.100.77', 'studio'), ('198.51.100.78', 'also studio')");
await q("insert into ip_blocks (ip, source, reason) values ('198.51.100.66', 'admin', 'scenario: copying designs')");

// 1. Normal visitors
{
  const ip = "192.0.2.11";
  const s = [];
  for (const d of DESIGNS.slice(0, 12)) s.push((await get(`/demo/${d}`, ip, BROWSER, browserHeaders)).status);
  check("1. a person looks at 12 designs", s.every((x) => x === 200), fmt(tally(s)));
  const m = [];
  for (const p of ["/", "/designs", "/pricing", "/gu/faq", "/contact"]) m.push((await get(p, ip, BROWSER, browserHeaders)).status);
  check("1b. marketing pages", m.every((x) => x === 200), fmt(tally(m)));
}
// 2. Scripted clients
{
  const ip = "192.0.2.21";
  const a = (await get("/demo/palace", ip, "curl/8.4.0")).status;
  const b = (await get("/demo/palace", ip, "python-requests/2.31.0")).status;
  const c = (await get("/demo/palace", ip, BROWSER, browserHeaders)).status;
  const blocked = await q("select ip, source from ip_blocks where ip = $1 and released_at is null", [ip]);
  check("2. curl then python-requests: refused, then blocked even with a browser UA", a === 403 && b === 403 && c === 403 && blocked.length === 1, `${a}, ${b}, then browser ${c}; blocks=${blocked.length}`);
  const ev = await q("select type from security_events where ip = $1 order by created_at", [ip]);
  check("2b. events recorded in order: scripted client, block, then the refused browser request", ev.map((e) => e.type).join() === "scraper_ua,ip_blocked,blocked_request", ev.map((e) => e.type).join());
  const empty = (await get("/demo/palace", "192.0.2.22", "")).status;
  const ai = (await get("/demo/palace", "192.0.2.23", "Mozilla/5.0 (compatible; GPTBot/1.1)")).status;
  check("2c. empty and AI user agents refused", empty === 403 && ai === 403, `empty ${empty}, GPTBot ${ai}`);
}
// 3. Burst
{
  const ip = "192.0.2.31";
  const s = [];
  for (let i = 0; i < 70; i++) s.push((await get("/demo/palace", ip, BROWSER, browserHeaders)).status);
  check("3. burst of 70 requests in a minute", s.slice(0, 60).every((x) => x === 200) && s.slice(60).every((x) => x === 429), `first 60 ok, then ${fmt(tally(s.slice(60)))}`);
  for (let i = 0; i < 120; i++) s.push((await get("/demo/palace", ip, BROWSER, browserHeaders)).status);
  const blocked = await q("select 1 from ip_blocks where ip = $1 and released_at is null", [ip]);
  check("3b. sustained hammering gets the address blocked", s.at(-1) === 403 && blocked.length === 1, `last status ${s.at(-1)}`);
}
// 4. Enumeration across designs
{
  const ip = "192.0.2.41";
  const s = [];
  for (let i = 0; i < 50; i++) s.push((await get(`/demo/${DESIGNS[i % 37]}${i >= 37 ? "-x" + i : ""}`, ip, BROWSER, browserHeaders)).status);
  const firstBlock = s.indexOf(403);
  check("4. walking through every design and then some", firstBlock > 15 && firstBlock <= 41, `refused from request ${firstBlock + 1}`);
}
// 5. Search engines and previews
{
  const ip = "203.0.113.50";
  const s = [];
  for (let i = 0; i < 70; i++) s.push((await get("/demo/palace", ip, GOOGLEBOT)).status);
  check("5. a Googlebot that fails DNS verification is rate limited like anyone", s.includes(429), fmt(tally(s)));
  const w = [];
  for (const ua of ["WhatsApp/2.24.1 A", "facebookexternalhit/1.1 (+http://www.facebook.com/externalhit_uatext.php)", "Twitterbot/1.0", "TelegramBot (like TwitterBot)"]) {
    for (let i = 0; i < 6; i++) w.push((await get("/demo/palace", `192.0.2.${60 + w.length % 4}`, ua)).status);
  }
  check("5b. WhatsApp, Facebook, Twitter and Telegram previews are served", w.every((x) => x === 200), fmt(tally(w)));
}
// 6. Allow list and block list
{
  const a = (await get("/demo/palace", "198.51.100.77", "curl/8.4.0")).status;
  const b = [];
  for (let i = 0; i < 75; i++) b.push((await get("/demo/palace", "198.51.100.78", BROWSER, browserHeaders)).status);
  check("6. an allow-listed address is never limited or blocked", a === 200 && b.every((x) => x === 200), `curl ${a}; 75 requests ${fmt(tally(b))}`);
  const blocked = await get("/demo/palace", "198.51.100.66", BROWSER, browserHeaders);
  const form = await get("/f/" + "a".repeat(43), "198.51.100.66", BROWSER, browserHeaders);
  const home = await get("/pricing", "198.51.100.66", BROWSER, browserHeaders);
  const admin = await get("/admin/login", "198.51.100.66", BROWSER, browserHeaders);
  check("6b. a block-listed address is refused on demos and customer links, but can still read the site and sign in", blocked.status === 403 && form.status === 403 && home.status === 200 && admin.status === 200, `demo ${blocked.status}, form ${form.status}, pricing ${home.status}, admin login ${admin.status}`);
  check("6c. webhook and cron are never refused by the guard", (await get("/api/webhooks/razorpay", "198.51.100.66", BROWSER)).status !== 403 && (await get("/api/cron/daily", "198.51.100.66", BROWSER)).status !== 403);
}
// 7. Artwork probing
{
  const ip = "192.0.2.71";
  const s = [];
  for (let i = 0; i < 20; i++) s.push((await get(`/templates/emerald/kankotri/guess-${i}.webp`, ip, BROWSER, browserHeaders)).status);
  const blocked = await q("select 1 from ip_blocks where ip = $1 and released_at is null", [ip]);
  check("7. probing artwork file names: always 404, then the address is blocked", s.every((x) => x === 404) && blocked.length === 1, `${fmt(tally(s))}; blocked=${blocked.length}`);
  check("7b. the blocked address is also refused on demos", (await get("/demo/palace", ip, BROWSER, browserHeaders)).status === 403);
  const real = (await get("/templates/emerald/kankotri/garden.webp", "192.0.2.72", BROWSER, browserHeaders)).status;
  check("7c. a real artwork file without credentials is still 404", real === 404, String(real));
}
// 8. Cost
{
  const ms = [];
  for (let i = 0; i < 40; i++) ms.push((await get("/demo/palace", `192.0.2.${100 + (i % 100)}`, BROWSER, browserHeaders)).ms);
  ms.sort((a, b) => a - b);
  console.log(`INFO  guarded request latency over 40 requests: p50 ${ms[20].toFixed(0)} ms, p95 ${ms[37].toFixed(0)} ms`);
}
// 9. Shared store down
if (process.env.OUTAGE !== "0") {
  await fetch(`${CONTROL}/stop`);
  await new Promise((r) => setTimeout(r, 500));
  const ok = (await get("/demo/palace", "192.0.2.201", BROWSER, browserHeaders)).status;
  const script = (await get("/demo/palace", "192.0.2.202", "curl/8.4.0")).status;
  const s = [];
  for (let i = 0; i < 70; i++) s.push((await get("/demo/palace", "192.0.2.203", BROWSER, browserHeaders)).status);
  check("9. database down: visitors still served, scripts still refused, floods still limited", ok === 200 && script === 403 && s.slice(60).includes(429), `visitor ${ok}, curl ${script}, burst ${fmt(tally(s))}`);
}
const failed = results.filter((r) => !r.pass);
console.log(`\n${results.length - failed.length}/${results.length} scenarios passed`);
process.exit(failed.length ? 1 : 0);
