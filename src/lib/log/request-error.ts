import "server-only";
import { createHash } from "node:crypto";
import { log } from "@/lib/log";
import { wasLogged, type ActorType } from "./core";

type Req = { path: string; method: string; headers: Record<string, string | string[] | undefined> };
type Ctx = { routePath: string; routeType: string; renderSource?: string };

const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? null;

/** Called from instrumentation.ts onRequestError. Uses the request info Next passes, not headers(). */
export async function recordRequestError(err: unknown, request: Req, context: Ctx): Promise<void> {
  if (wasLogged(err)) return;
  const h = request.headers;
  const path = one(h["x-wz-path"]) ?? request.path;
  const token = path.match(/^\/(?:api\/)?[fp]\/([A-Za-z0-9_-]{16,})/)?.[1];
  let actorType: ActorType = "guest";
  let actorId: string | null = null;
  if (token) {
    actorType = "customer";
    actorId = `tok_${createHash("sha256").update(token, "utf8").digest("hex").slice(0, 16)}`;
  } else {
    const session = (one(h.cookie) ?? "").match(/(?:^|;\s*)wz_admin=([A-Za-z0-9_-]{43})/)?.[1];
    if (session) {
      actorType = "admin";
      actorId = await adminIdForSession(session);
    }
  }
  const kind = context.routeType === "route" ? "route" : context.routeType === "action" ? "action" : context.routeType === "proxy" ? "proxy" : "render";
  await log.write(
    "error",
    `error.${kind}`,
    { error: err, meta: { method: request.method, routePath: context.routePath, renderSource: context.renderSource ?? null } },
    {
      requestId: one(h["x-request-id"]) ?? one(h["x-vercel-id"]),
      route: path,
      ip: one(h["x-forwarded-for"])?.split(",")[0]?.trim() ?? one(h["x-real-ip"]),
      userAgent: one(h["user-agent"]),
      actorType,
      actorId,
    },
  );
}

/** Admin user id behind a session token (same lookup as readAdminSession, without cookies()). */
async function adminIdForSession(token: string): Promise<string | null> {
  try {
    const { sql } = await import("@/lib/db/sql");
    const [row] = await sql<{ user_id: string }[]>`
      select s.user_id from admin_sessions s
       where s.token_hash = ${createHash("sha256").update(token, "utf8").digest("hex")} and s.expires_at > now()`;
    return row?.user_id ?? null;
  } catch {
    return null;
  }
}
