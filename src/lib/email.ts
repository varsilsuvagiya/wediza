import "server-only";
import { log } from "@/lib/log";
import nodemailer, { type Transporter } from "nodemailer";
import { sql } from "@/lib/db/sql";
import { LOGO_CID, logoAttachment } from "@/lib/email-templates/logo";

type Mail = { to: string; subject: string; text: string; html?: string; template: string; weddingId?: string | null; payload?: Record<string, unknown> };

/** True when Gmail SMTP credentials are set. */
export function emailConfigured(): boolean {
  return !!(process.env.GMAIL_USER && process.env.GMAIL_APP_PASSWORD);
}

// One pooled SMTP connection per server instance.
const g = globalThis as unknown as { __wzMailer?: Transporter };
function mailer(): Transporter {
  g.__wzMailer ??= nodemailer.createTransport({
    service: "gmail",
    pool: true,
    auth: { user: process.env.GMAIL_USER, pass: process.env.GMAIL_APP_PASSWORD?.replace(/\s+/g, "") },
  });
  return g.__wzMailer;
}

/**
 * Send a transactional email through Gmail (app password) and record it in `notifications`.
 * If Gmail isn't configured, the notification is stored as failed with a clear reason
 * instead of pretending it was sent.
 */
export async function sendEmail(mail: Mail): Promise<{ ok: boolean; error?: string }> {
  const configured = emailConfigured();
  // Gmail only sends as the signed-in address, so EMAIL_FROM_NAME sets the display name only.
  const from = { name: process.env.EMAIL_FROM_NAME || "Wediza", address: process.env.GMAIL_USER ?? "" };
  let result: { ok: boolean; error?: string };

  if (!configured) {
    result = { ok: false, error: "GMAIL_USER / GMAIL_APP_PASSWORD not configured" };
  } else {
    try {
      await mailer().sendMail({
        from,
        to: mail.to,
        subject: mail.subject,
        text: mail.text,
        ...(mail.html ? { html: mail.html } : {}),
        // The branded layout references the logo as cid:, so attach it inline.
        ...(mail.html?.includes(`cid:${LOGO_CID}`) ? { attachments: [logoAttachment()] } : {}),
      });
      result = { ok: true };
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
  if (!result.ok) log.error("email.send_failed", { message: result.error ?? "send failed", meta: { template: mail.template, configured }, entity: mail.weddingId ? { type: "weddings", id: mail.weddingId } : null });
  else log.info("email.sent", { meta: { template: mail.template }, entity: mail.weddingId ? { type: "weddings", id: mail.weddingId } : null });
  return result;
}
