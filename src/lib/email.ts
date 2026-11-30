import "server-only";
import { Resend } from "resend";
import { createServiceClient } from "@/lib/db/service";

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

  const { error: logError } = await createServiceClient().from("notifications").insert({
    channel: "email",
    recipient: mail.to,
    template: mail.template,
    subject: mail.subject,
    payload: mail.payload ?? {},
    wedding_id: mail.weddingId ?? null,
    status: result.ok ? "sent" : "failed",
    error: result.error ?? null,
    sent_at: result.ok ? new Date().toISOString() : null,
  });
  if (logError) console.error("[email] could not record notification:", logError.message);
  if (!result.ok) console.warn(`[email] ${mail.template} not sent: ${result.error}`);
  return result;
}
