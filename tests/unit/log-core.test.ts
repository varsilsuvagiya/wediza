import { describe, expect, it, vi } from "vitest";
import { createLogger, wrapWithLogging, wasLogged, type LoggerConfig, type LogRow } from "@/lib/log/core";

function setup(over: Partial<LoggerConfig> = {}) {
  const rows: LogRow[] = [];
  const sink = vi.fn(async (r: LogRow[]) => {
    rows.push(...r);
  });
  const cfg: LoggerConfig = {
    minLevel: "debug",
    debugSampleRate: 1,
    sink,
    stdout: () => {},
    context: () => ({ requestId: "req-1", route: "/admin/projects/1", actorType: "admin", actorId: "u1" }),
    schedule: (t) => void t(),
    fallback: () => {},
    random: () => 0.5,
    now: () => new Date("2026-12-09T10:00:00Z"),
    ...over,
  };
  return { log: createLogger(() => cfg), rows, sink };
}

describe("logger", () => {
  it("batches rows from the same tick into one insert with request context", async () => {
    const { log, rows, sink } = setup();
    log.info("order.update", { entity: { type: "orders", id: "o1" }, meta: { changes: { city: ["A", "B"] } } });
    log.warn("order.slow");
    await log.flush();
    await log.flush();
    expect(sink).toHaveBeenCalledTimes(1);
    expect(rows).toHaveLength(2);
    expect(rows[0]).toMatchObject({ level: "info", event: "order.update", entity_type: "orders", entity_id: "o1", actor_type: "admin", actor_id: "u1", request_id: "req-1" });
  });

  it("gates by level and samples debug", async () => {
    const a = setup({ minLevel: "warn" });
    a.log.info("x.info");
    a.log.error("x.error");
    await a.log.flush();
    expect(a.rows.map((r) => r.event)).toEqual(["x.error"]);

    const b = setup({ debugSampleRate: 0.1, random: () => 0.5 });
    b.log.debug("x.debug");
    await b.log.flush();
    expect(b.rows).toHaveLength(0);
  });

  it("drops low-value (bot, prefetch) info but keeps errors", async () => {
    const { log, rows } = setup({ context: () => ({ lowValue: true }) });
    log.info("page.view");
    log.error("page.crash");
    await log.flush();
    expect(rows.map((r) => r.event)).toEqual(["page.crash"]);
  });

  it("never throws: failing sink, context, stdout, scheduler or config", async () => {
    const fallback = vi.fn();
    const { log } = setup({
      sink: async () => {
        throw new Error("db down");
      },
      context: () => {
        throw new Error("no request");
      },
      stdout: () => {
        throw new Error("stdout closed");
      },
      schedule: () => {
        throw new Error("after() unavailable");
      },
      fallback,
    });
    expect(() => log.error("x.fail", { meta: { a: 1 } })).not.toThrow();
    await expect(log.flush()).resolves.toBeUndefined();
    await expect(log.write("error", "x.direct")).resolves.toBeUndefined();
    expect(fallback).toHaveBeenCalled();

    const broken = createLogger(() => {
      throw new Error("bad config");
    });
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});
    expect(() => broken.info("x.y")).not.toThrow();
    await expect(broken.write("info", "x.y")).resolves.toBeUndefined();
    spy.mockRestore();
  });

  it("survives hostile meta (cycles, getters that throw)", async () => {
    const { log, rows } = setup();
    const meta: Record<string, unknown> = {};
    meta.self = meta;
    Object.defineProperty(meta, "boom", { enumerable: true, get: () => { throw new Error("getter"); } });
    expect(() => log.info("x.meta", { meta })).not.toThrow();
    await log.flush();
    expect(rows).toHaveLength(1);
  });
});

describe("withLogging", () => {
  it("records failures with message, stack and duration, then rethrows the same error", async () => {
    const { log, rows } = setup();
    let t = 0;
    const err = new Error("S3 upload failed for a@b.co");
    const action = wrapWithLogging(log, "upload.create", async () => {
      t = 42;
      throw err;
    }, { now: () => t });
    await expect(action()).rejects.toBe(err);
    await log.flush();
    const failed = rows.find((r) => r.event === "upload.create.failed")!;
    expect(failed).toMatchObject({ level: "error", duration_ms: 42 });
    expect(failed.message).toContain("S3 upload failed");
    expect(failed.message).not.toContain("a@b.co");
    expect(failed.stack).toBeTruthy();
    expect(wasLogged(err)).toBe(true);
    expect(rows.some((r) => r.event === "upload.create.start")).toBe(true);
  });

  it("logs success with duration and passes the result through", async () => {
    const { log, rows } = setup();
    const action = wrapWithLogging(log, "order.update", async (a: number, b: number) => a + b);
    await expect(action(2, 3)).resolves.toBe(5);
    await log.flush();
    expect(rows.find((r) => r.event === "order.update.ok")?.duration_ms).toBeGreaterThanOrEqual(0);
  });

  it("logs returned { error } as a warning with field names only", async () => {
    const { log, rows } = setup();
    const action = wrapWithLogging(log, "order.update", async () => ({ error: "Please fix the highlighted fields.", fieldErrors: { phone: "bad" }, values: { phone: "9876543210" } }));
    await action();
    await log.flush();
    const w = rows.find((r) => r.event === "order.update.rejected")!;
    expect(w.level).toBe("warn");
    expect(w.meta).toEqual({ fields: ["phone"] });
    expect(JSON.stringify(rows)).not.toContain("9876543210");
  });

  it("treats redirect/notFound control flow as success", async () => {
    const { log, rows } = setup();
    const redirect = Object.assign(new Error("NEXT_REDIRECT"), { digest: "NEXT_REDIRECT;replace;/admin;307;" });
    const action = wrapWithLogging(log, "auth.login", async () => {
      throw redirect;
    }, { isControlFlow: (e) => e === redirect });
    await expect(action()).rejects.toBe(redirect);
    await log.flush();
    expect(rows.some((r) => r.level === "error")).toBe(false);
  });

  it("still runs the action when the logger itself is broken", async () => {
    const broken = createLogger(() => {
      throw new Error("bad config");
    });
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});
    const action = wrapWithLogging(broken, "x.y", async () => "done");
    await expect(action()).resolves.toBe("done");
    spy.mockRestore();
  });
});

describe("security events", () => {
  it("keeps admin login events even for bot / headless traffic", async () => {
    const { log, rows } = setup({ context: () => ({ lowValue: true }) });
    log.info("admin.login_failed");
    log.info("admin.logout");
    log.info("preview.view");
    await log.flush();
    expect(rows.map((r) => r.event)).toEqual(["admin.login_failed", "admin.logout"]);
  });

  it("keeps system events (cron, webhooks) whose user agent looks like a bot", async () => {
    const { log, rows } = setup({ context: () => ({ lowValue: true }) });
    log.info("cron.daily", { actor: { type: "system" } });
    await log.flush();
    expect(rows.map((r) => r.event)).toEqual(["cron.daily"]);
  });
});
