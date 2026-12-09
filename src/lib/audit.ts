import "server-only";
import { log } from "@/lib/log";

type AuditEntry = {
  actorId?: string | null;
  actorType: "admin" | "customer_token" | "guest" | "system" | "webhook";
  action: string;
  entity: string;
  entityId?: string | null;
  diff?: Record<string, unknown> | null;
};

const ACTOR = { admin: "admin", customer_token: "customer", guest: "guest", system: "system", webhook: "system" } as const;

/**
 * Record a business event in activity_logs (info level). Kept for existing call sites; new code
 * should call `log.info(event, { entity, meta })` from "@/lib/log" directly.
 * Admin and customer actors are picked up from the request; pass actorId only when the request
 * can't know it (login) or for system/webhook events. Never throws, never blocks.
 */
export async function audit(entry: AuditEntry): Promise<void> {
  const explicit = entry.actorId != null || entry.actorType === "system" || entry.actorType === "webhook";
  log.info(entry.action, {
    entity: { type: entry.entity, id: entry.entityId ?? null },
    meta: entry.diff ?? null,
    actor: explicit ? { type: ACTOR[entry.actorType], id: entry.actorId ?? null } : null,
  });
}
