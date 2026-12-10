import "server-only";

/**
 * Error-spike email to ADMIN_NOTIFY_EMAIL through Gmail SMTP.
 * Fires when more than LOG_ALERT_THRESHOLD (default 20) errors were logged in the last 15 minutes,
 * at most once per 15 minutes across all instances (checked against the notifications table).
 * Never throws.
 */
const WINDOW_MS = 15 * 60_000;
const g = globalThis as unknown as { __wzAlertCheckedAt?: number; __wzAlerting?: boolean };

export async function maybeAlertOnErrors(): Promise<void> {
  const to = process.env.ADMIN_NOTIFY_EMAIL;
  if (!to || !process.env.GMAIL_USER || !process.env.GMAIL_APP_PASSWORD || process.env.LOG_ALERTS === "off") return;
  // At most one DB check per instance per minute, and never re-enter while sending.
  const now = Date.now();
  if (g.__wzAlerting || (g.__wzAlertCheckedAt && now - g.__wzAlertCheckedAt < 60_000)) return;
  g.__wzAlertCheckedAt = now;
  g.__wzAlerting = true;
  try {
    const threshold = Number(process.env.LOG_ALERT_THRESHOLD ?? 20) || 20;
    const { sql } = await import("@/lib/db/sql");
    const since = new Date(now - WINDOW_MS).toISOString();
    const [{ errors, alerted }] = await sql<{ errors: number; alerted: number }[]>`
      select (select count(*)::int from activity_logs where level = 'error' and created_at >= ${since}) as errors,
             (select count(*)::int from notifications where template = 'log_error_spike' and created_at >= ${since}) as alerted`;
    if (errors < threshold || alerted > 0) return;
    const top = await sql<{ event: string; n: number }[]>`
      select event, count(*)::int as n from activity_logs where level = 'error' and created_at >= ${since}
      group by event order by n desc limit 5`;
    const { sendEmail } = await import("@/lib/email");
    const { site } = await import("@/lib/site");
    await sendEmail({
      to,
      template: "log_error_spike",
      subject: `Wediza: ${errors} errors in the last 15 minutes`,
      text: [`${errors} errors were logged in the last 15 minutes (threshold ${threshold}).`, "", "Top events:", ...top.map((t) => `• ${t.event} × ${t.n}`), "", `Logs: ${site.url}/admin/logs?level=error`].join("\n"),
    });
  } catch (e) {
    console.error("[log] alert check failed:", e instanceof Error ? e.message : e);
  } finally {
    g.__wzAlerting = false;
  }
}
