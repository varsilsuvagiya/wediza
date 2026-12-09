import { beforeEach, describe, expect, it, vi } from "vitest";
import { readFileSync } from "node:fs";

const requireAdmin = vi.fn();
const sqlCalls: unknown[] = [];
const sqlFn = Object.assign(
  vi.fn((...a: unknown[]) => {
    sqlCalls.push(a);
    return Promise.resolve([]);
  }),
  { unsafe: vi.fn(), json: (v: unknown) => v },
);

vi.mock("@/lib/auth", () => ({ requireAdmin: () => requireAdmin() }));
vi.mock("@/lib/db/sql", () => ({ sql: sqlFn }));

const q = await import("@/features/logs/queries");
const { parseLogFilters, decodeCursor, encodeCursor } = await import("@/features/logs/filters");

describe("logs data is admin-only", () => {
  beforeEach(() => {
    sqlCalls.length = 0;
    requireAdmin.mockReset();
    requireAdmin.mockRejectedValue(Object.assign(new Error("NEXT_REDIRECT"), { digest: "NEXT_REDIRECT;replace;/admin/login;307;" }));
  });

  it("every query rejects without an admin session and never touches the database", async () => {
    const calls = [
      () => q.listLogs(parseLogFilters({})),
      () => q.getLog(1),
      () => q.logStats(),
      () => q.entityHistory([{ type: "weddings", ids: ["x"] }]),
      () => q.knownEvents(),
    ];
    for (const c of calls) await expect(c()).rejects.toThrow("NEXT_REDIRECT");
    expect(sqlCalls).toHaveLength(0);
    expect(requireAdmin).toHaveBeenCalledTimes(calls.length);
  });

  it("queries run once requireAdmin passes", async () => {
    requireAdmin.mockResolvedValue({ userId: "u1" });
    await expect(q.listLogs(parseLogFilters({ level: "error" }))).resolves.toEqual({ rows: [], next: null });
    expect(sqlCalls.length).toBeGreaterThan(0);
  });

  it("the logs page and entity history call requireAdmin", () => {
    const page = readFileSync("src/app/admin/(dash)/logs/page.tsx", "utf8");
    expect(page).toMatch(/await requireAdmin\(\)/);
    const mig = readFileSync("supabase/migrations/20261209000001_activity_logs.sql", "utf8");
    expect(mig).toMatch(/enable row level security/);
    expect(mig).not.toMatch(/create policy/i);
  });
});

describe("log filters", () => {
  it("parses and sanitises search params", () => {
    const f = parseLogFilters({ level: "warn,error,bogus", event: "order.*; drop", actorType: "hacker", from: "2026-12-01", to: "2026-12-09" });
    expect(f.levels).toEqual(["warn", "error"]);
    expect(f.event).toBe("order.*drop");
    expect(f.actorType).toBeNull();
    expect(f.from).toBe("2026-11-30T18:30:00.000Z");
    expect(f.to).toBe("2026-12-09T18:30:00.000Z");
  });

  it("round-trips cursors and rejects junk", () => {
    const c = encodeCursor("2026-12-09T10:00:00.123Z", 42);
    expect(decodeCursor(c)).toEqual({ at: "2026-12-09T10:00:00.123Z", id: 42 });
    expect(decodeCursor("1;drop table")).toBeNull();
  });
});

describe("changePair", async () => {
  const { changePair } = await import("@/features/logs/filters");
  it("handles redacted fields stored as one string", () => {
    expect(changePair(["Surat", "Rajkot"])).toEqual(["Surat", "Rajkot"]);
    expect(changePair("[REDACTED]")).toEqual(["[REDACTED]", "[REDACTED]"]);
  });
});
