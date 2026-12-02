import "server-only";
import { sql } from "@/lib/db/sql";
import { clientIp } from "@/lib/request";

type AuditEntry = {
  actorId?: string | null;
  actorType: "admin" | "customer_token" | "guest" | "system" | "webhook";
  action: string;
  entity: string;
  entityId?: string | null;
  diff?: Record<string, unknown> | null;
};

/**
 * Append an audit log entry. Written directly so it works for every actor type
 * (customers and webhooks have no session). Never throws: auditing must not break the action.
 */
export async function audit(entry: AuditEntry): Promise<void> {
  try {
    await sql`
      insert into audit_logs (actor_id, actor_type, action, entity, entity_id, diff, ip)
      values (${entry.actorId ?? null}, ${entry.actorType}, ${entry.action}, ${entry.entity}, ${entry.entityId ?? null},
              ${entry.diff ? sql.json(entry.diff as never) : null}, ${await clientIp()})`;
  } catch (e) {
    console.error("[audit] failed:", e instanceof Error ? e.message : e);
  }
}
