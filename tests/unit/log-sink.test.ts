import { afterAll, describe, expect, it } from "vitest";
import postgres from "postgres";
import { insertLogRows, INSERT_LOGS_SQL } from "@/lib/log/sink";
import { buildRow } from "@/lib/log/core";

const row = (event: string) =>
  buildRow("info", event, { entity: { type: "customers", id: "TEST-LOG-1" }, meta: { changes: { city: ["A", "B"] } }, durationMs: 12 }, { requestId: "TEST-LOG-req", route: "/admin", actorType: "admin", actorId: "u1" }, new Date());

describe("log sink", () => {
  it("casts the batch through text so a stringified array stays an array", () => {
    expect(INSERT_LOGS_SQL).toContain("$1::text::jsonb");
  });

  // Real database round trip. Runs when DATABASE_URL is set (e.g. `node --env-file=.env` / CI with a DB).
  const url = process.env.DATABASE_URL;
  const sql = url ? postgres(url, { prepare: false, max: 1 }) : null;
  afterAll(async () => {
    if (sql) {
      await sql`delete from activity_logs where request_id = 'TEST-LOG-req'`;
      await sql.end();
    }
  });
  it.skipIf(!sql)("writes rows that can be read back with every column", async () => {
    await insertLogRows(sql!, [row("test_log.sink_a"), row("test_log.sink_b")]);
    const got = await sql!`select event, level, actor_type, actor_id, entity_type, entity_id, route, duration_ms, meta from activity_logs where request_id = 'TEST-LOG-req' order by event`;
    expect(got.map((r) => r.event)).toEqual(["test_log.sink_a", "test_log.sink_b"]);
    expect(got[0]).toMatchObject({ level: "info", actor_type: "admin", actor_id: "u1", entity_type: "customers", entity_id: "TEST-LOG-1", route: "/admin", duration_ms: 12, meta: { changes: { city: ["A", "B"] } } });
  });
});
