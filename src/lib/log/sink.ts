import type { LogRow } from "./core";

export const LOG_COLUMNS = [
  "created_at", "level", "event", "message", "actor_type", "actor_id", "entity_type", "entity_id",
  "request_id", "route", "ip", "user_agent", "duration_ms", "meta", "stack", "digest",
] as const;

const cols = LOG_COLUMNS.join(", ");

/**
 * One multi-row insert. The batch goes as a single text parameter cast to jsonb.
 * Do not write `$1::jsonb` with a pre-stringified value: postgres.js then JSON-encodes the string
 * again, Postgres receives a JSON *string* scalar and jsonb_populate_recordset fails
 * ("cannot call jsonb_populate_recordset on a non-array"), which is how every row was lost before.
 */
export const INSERT_LOGS_SQL = `insert into activity_logs (${cols}) select ${cols} from jsonb_populate_recordset(null::activity_logs, $1::text::jsonb)`;

type Unsafe = { unsafe: (q: string, params: string[]) => PromiseLike<unknown> };

export async function insertLogRows(sql: Unsafe, rows: LogRow[]): Promise<void> {
  if (!rows.length) return;
  await sql.unsafe(INSERT_LOGS_SQL, [JSON.stringify(rows)]);
}
