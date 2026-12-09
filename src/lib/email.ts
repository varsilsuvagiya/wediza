import "server-only";
import { log } from "@/lib/log";
import { Resend } from "resend";
import { sql } from "@/lib/db/sql";

type Mail = { to: string; subject: string; text: string; template: string; weddingId?: string | null; payload?: Record<string, unknown> };

/**
 * Send a transactional email and record it in `notifications`.
 * If Resend isn't configured, the notification is stored as failed with a clear reason
 * instead of pretending it was sent.
 */
export async function sendEmail(mail: Mail): Promise<{ ok: boolean; error?: string }> {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM || "Wediza <onboarding@resend.dev>";
  let result: { ok: boolean; error?: string };

  if (!apiKey) {
    result = { ok: false, error: "RESEND_API_KEY not configured" };
  } else {
    try {
      const { error } = await new Resend(apiKey).emails.send({ from, to: mail.to, subject: mail.subject, text: mail.text });
      result = error ? { ok: false, error: error.message } : { ok: true };
    } catch (e) {
      result = { ok: false, error: e instanceof Error ? e.message : "send failed" };
    }
  }

  try {
    await sql`
      insert into notifications (channel, recipient, template, subject, payload, wedding_id, status, error, sent_at)
      values ('email', ${mail.to}, ${mail.template}, ${mail.subject}, ${sql.json((mail.payload ?? {}) as never)}, ${mail.weddingId ?? null},
              ${result.ok ? "sent" : "failed"}, ${result.error ?? null}, ${result.ok ? new Date().toISOString() : null})`;
  } catch (e) {
    log.error("db.notification_insert_failed", { error: e, meta: { template: mail.template } });
  }
  if (!result.ok) log.error("email.send_failed", { message: result.error ?? "send failed", meta: { template: mail.template, configured: !!apiKey }, entity: mail.weddingId ? { type: "weddings", id: mail.weddingId } : null });
  else log.info("email.sent", { meta: { template: mail.template }, entity: mail.weddingId ? { type: "weddings", id: mail.weddingId } : null });
  return result;
}
