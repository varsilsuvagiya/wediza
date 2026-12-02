import "server-only";
import postgres from "postgres";

/**
 * Direct Postgres connection (any provider: Supabase, Neon, RDS, self-hosted).
 * DATABASE_URL should be a pooled connection string in serverless deployments
 * (e.g. Supabase "Transaction pooler", port 6543). Prepared statements are off so
 * transaction-mode poolers work.
 *
 * Bypasses RLS like any direct connection: callers authorise first (requireAdmin() or a validated token).
 */
type Sql = ReturnType<typeof postgres>;

const g = globalThis as unknown as { __wzSql?: Sql };

function connect(): Sql {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL is not set");
  return postgres(url, {
    prepare: false,
    max: Number(process.env.DATABASE_POOL_MAX ?? 5),
    idle_timeout: 20,
    connect_timeout: 15,
    // Same value shapes the app got from the Supabase REST API before:
    // jsonb → objects, timestamptz → ISO strings, date/time → "YYYY-MM-DD"/"HH:MM:SS", int8 → number.
    types: {
      wzTimestamp: {
        to: 1184,
        from: [1114, 1184],
        serialize: (x: unknown) => (x instanceof Date ? x.toISOString() : String(x)),
        parse: (x: string) => new Date(x.replace(" ", "T").replace(/([+-]\d\d)$/, "$1:00")).toISOString(),
      },
      wzDateTime: { to: 1082, from: [1082, 1083], serialize: (x: unknown) => String(x), parse: (x: string) => x },
      wzInt8: { to: 20, from: [20], serialize: (x: unknown) => String(x), parse: (x: string) => Number(x) },
    },
    transform: { undefined: null },
  });
}

/** Lazily created so builds without a database (static pages) never connect. Reused across hot reloads. */
export const sql: Sql = new Proxy((() => {}) as unknown as Sql, {
  get(_t, prop) {
    g.__wzSql ??= connect();
    return Reflect.get(g.__wzSql, prop);
  },
  apply(_t, _this, args) {
    g.__wzSql ??= connect();
    return Reflect.apply(g.__wzSql as unknown as (...a: unknown[]) => unknown, undefined, args);
  },
});

export type { Sql };
export type TxSql = postgres.TransactionSql;

/** Message of a database error, for returning to the admin UI (same role as Supabase's `error.message`). */
export function dbError(e: unknown): string {
  return e instanceof Error ? e.message : "Database error";
}
