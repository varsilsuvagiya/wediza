import "server-only";
import { createServiceClient } from "@/lib/db/service";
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
 * Append an audit log entry. Written with the service client so it works for every actor type
 * (customers and webhooks have no session). Never throws: auditing must not break the action.
 */
export async function audit(entry: AuditEntry): Promise<void> {
  try {
    const { error } = await createServiceClient()
      .from("audit_logs")
      .insert({
        actor_id: entry.actorId ?? null,
        actor_type: entry.actorType,
        action: entry.action,
        entity: entry.entity,
        entity_id: entry.entityId ?? null,
        diff: entry.diff ?? null,
        ip: await clientIp(),
      });
    if (error) console.error("[audit] insert failed:", error.message);
  } catch (e) {
    console.error("[audit] failed:", e instanceof Error ? e.message : e);
  }
}
