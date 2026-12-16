// Throwaway REAL Postgres for the scraper scenarios (embedded-postgres: the genuine server, no Docker needed),
// with the step 3 migration and the log table applied. Reachable over the normal protocol so the app's own client code
// is exercised, plus a tiny control port used by scenarios.mjs to read results back.
//   node tests/security/pg-host.mjs   -> postgresql://postgres:postgres@127.0.0.1:54329/wediza , control http://127.0.0.1:54330
import { readFileSync, rmSync } from "node:fs";
import http from "node:http";
import EmbeddedPostgres from "embedded-postgres";

const dir = "test-results/pg-scenario-data";
rmSync(dir, { recursive: true, force: true });
const pg = new EmbeddedPostgres({ databaseDir: dir, user: "postgres", password: "postgres", port: 54329, persistent: false, initdbFlags: ["--encoding=UTF8", "--locale=C"] });
await pg.initialise();
await pg.start();
await pg.createDatabase("wediza");

const connect = async () => {
  const c = pg.getPgClient("wediza");
  await c.connect();
  return c;
};
let admin = await connect();
await admin.query("create role anon nologin; create role authenticated nologin;");
for (const f of ["supabase/migrations/20261209000001_activity_logs.sql", "supabase/migrations/20261211000001_security_step3.sql"]) {
  await admin.query(readFileSync(f, "utf8"));
}

http.createServer(async (req, res) => {
  const body = await new Promise((r) => { let s = ""; req.on("data", (c) => (s += c)); req.on("end", () => r(s)); });
  try {
    if (req.url === "/stop") { await admin.end().catch(() => {}); await pg.stop(); res.end("stopped"); return; }
    if (req.url === "/start") { await pg.start(); admin = await connect(); res.end("started"); return; }
    const { sql, params } = JSON.parse(body || "{}");
    res.setHeader("content-type", "application/json");
    res.end(JSON.stringify((await admin.query(sql, params ?? [])).rows));
  } catch (e) {
    res.statusCode = 500;
    res.end(String(e?.message ?? e));
  }
}).listen(54330, "127.0.0.1");
console.log("READY");
