import { purgeStaging } from "@/features/media/retention";
import { isR2 } from "@/lib/storage-layout";
import { reconcilePublishedMedia } from "@/features/site/media";
import { NextResponse, type NextRequest } from "next/server";
import { revalidateTag } from "next/cache";
import { timingSafeEqual } from "node:crypto";
import { sql } from "@/lib/db/sql";
import { sendEmail } from "@/lib/email";
import { site } from "@/lib/site";
import { siteTag } from "@/features/site/published";
import { planDigest } from "@/features/ops/digest";
import { log } from "@/lib/log";

export const maxDuration = 60;

function authorized(req: NextRequest): boolean {
  const secret = process.env.CRON_SECRET;
  const header = req.headers.get("authorization") ?? "";
  if (!secret) return false;
  const expected = Buffer.from(`Bearer ${secret}`);
  const given = Buffer.from(header);
  return given.length === expected.length && timingSafeEqual(given, expected);
}

const title = (w: { groom_name: string | null; bride_name: string | null; code: string }) => (w.groom_name && w.bride_name ? `${w.groom_name} & ${w.bride_name}` : w.code);

/**
 * Daily job (Vercel Cron, see vercel.json). Vercel sends `Authorization: Bearer $CRON_SECRET`.
 * - Refreshes cached pages of sites that just expired (the page also checks expiry per request).
 * - Emails the owner one digest; expiry reminders are sent once per 14-day / 3-day window.
 * - Deletes expired activity_logs rows (retention).
 */
export async function GET(req: NextRequest) {
  if (!authorized(req)) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const now = new Date();
  const today = new Date(now.getTime() + 330 * 60_000).toISOString().slice(0, 10); // IST date
  const in15 = new Date(now.getTime() + 15 * 86_400_000).toISOString();
  const in8 = new Date(now.getTime() + 8 * 86_400_000).toISOString().slice(0, 10);

  type W = { code: string; groom_name: string | null; bride_name: string | null };
  const nowIso = now.toISOString();
  const [expiring, justExpired, weddings, deadlines, previews, links, sent] = await Promise.all([
    sql<(W & { id: string; slug: string | null; expires_at: string | null })[]>`
      select id, code, groom_name, bride_name, slug, expires_at from weddings
      where deleted_at is null and published_at is not null and expires_at >= ${nowIso} and expires_at <= ${in15}`,
    sql<{ slug: string | null }[]>`
      select slug from weddings
      where deleted_at is null and published_at is not null and expires_at < ${nowIso} and expires_at >= ${new Date(now.getTime() - 2 * 86_400_000).toISOString()}`,
    sql<(W & { id: string; wedding_date: string | null })[]>`
      select id, code, groom_name, bride_name, wedding_date from weddings
      where deleted_at is null and status::text <> 'cancelled' and wedding_date >= ${today} and wedding_date <= ${in8}`,
    sql<(W & { id: string; delivery_deadline: string | null })[]>`
      select id, code, groom_name, bride_name, delivery_deadline from weddings
      where deleted_at is null and status::text not in ('completed', 'cancelled') and delivery_deadline is not null and delivery_deadline <= ${in8}`,
    sql<{ number: number; sent_at: string | null; wedding: (W & { id: string; deleted_at: string | null }) | null }[]>`
      select r.number, r.sent_at, (select json_build_object('id', w.id, 'code', w.code, 'groom_name', w.groom_name, 'bride_name', w.bride_name, 'deleted_at', w.deleted_at) from weddings w where w.id = r.wedding_id) as wedding
      from design_revisions r where r.status::text = 'sent' and r.revoked_at is null`,
    sql<{ id: string; amount_paise: number; link_expires_at: string | null; order: { wedding: W | null } | null }[]>`
      select p.id, p.amount_paise, p.link_expires_at,
        (select json_build_object('wedding', (select json_build_object('code', w.code, 'groom_name', w.groom_name, 'bride_name', w.bride_name) from weddings w where w.id = o.wedding_id))
         from orders o where o.id = p.order_id) as "order"
      from payments p
      where p.status::text = 'created' and p.link_expires_at is not null and p.link_expires_at <= ${new Date(now.getTime() + 3 * 86_400_000).toISOString()}`,
    sql<{ template: string }[]>`select template from notifications where template like 'reminder:%' and status::text = 'sent'`,
  ]);

  // Expired since yesterday: drop cached copies so the "no longer available" page shows everywhere.
  for (const w of justExpired) if (w.slug) revalidateTag(siteTag(w.slug), { expire: 0 });

  const plan = planDigest({
    today,
    expiring: expiring.map((w) => ({ id: w.id, title: title(w), slug: w.slug, expires_at: w.expires_at! })),
    weddings: weddings.map((w) => ({ id: w.id, title: title(w), wedding_date: w.wedding_date! })),
    deadlines: deadlines.map((w) => ({ id: w.id, title: title(w), delivery_deadline: w.delivery_deadline! })),
    stalePreviews: previews
      .map((p) => ({ p, w: p.wedding }))
      .filter(({ w, p }) => w && !w.deleted_at && p.sent_at)
      .map(({ p, w }) => ({ wedding_id: w!.id, title: title(w!), number: p.number, sent_at: p.sent_at! })),
    expiringLinks: links.map((l) => {
      const w = l.order!.wedding!;
      return { id: l.id, title: title(w), amount_paise: l.amount_paise, link_expires_at: l.link_expires_at! };
    }),
    alreadySent: new Set(sent.map((n) => n.template.slice("reminder:".length))),
  });

  let emailed = false;
  const to = process.env.ADMIN_NOTIFY_EMAIL;
  if (!plan.isEmpty && to) {
    const r = await sendEmail({ to, template: "daily_digest", subject: `Wediza daily: ${today}`, text: [...plan.lines, `Dashboard: ${site.url}/admin`].join("\n") });
    emailed = r.ok;
  }
  // Record one-time reminders only once the email actually went out (otherwise retry tomorrow).
  if (emailed && plan.reminderKeys.length) {
    const rows = plan.reminderKeys.map((k) => ({ channel: "email", recipient: to!, template: `reminder:${k}`, status: "sent", sent_at: nowIso }));
    await sql`insert into notifications ${sql(rows, "channel", "recipient", "template", "status", "sent_at")}`.catch((e) => log.error("db.reminders_insert_failed", { error: e, actor: { type: "system" } }));
  }

  // Log retention (also scheduled with pg_cron where available): info/debug 90 days, warn/error 1 year.
  const pruned = await sql<{ n: number }[]>`select public.prune_activity_logs()::int as n`
    .then((r) => r[0]?.n ?? 0)
    .catch((e) => {
      log.error("logs.prune_failed", { error: e, actor: { type: "system" } });
      return null;
    });
  // Security counters, old events and expired blocks. Skipped quietly until the step 3 migration is applied.
  const securityPruned = await sql<{ n: number }[]>`select public.security_prune()::int as n`
    .then((r) => r[0]?.n ?? 0)
    .catch(() => null);
  // Published media (R2 layout): remove manifests and files of weddings that are no longer published. A no-op in the legacy layout.
  const media = await reconcilePublishedMedia().catch((e) => {
    log.error("media.reconcile_failed", { error: e, actor: { type: "system" } });
    return null;
  });
  // Abandoned direct uploads (R2 layout only; the bucket also has a lifecycle rule).
  const stagingPurged = isR2() ? await purgeStaging().catch(() => null) : 0;
  log.info("cron.daily", { actor: { type: "system" }, meta: { emailed, pruned, securityPruned, media, stagingPurged, items: plan.lines.length } });

  return NextResponse.json({ ok: true, today, pruned, securityPruned, media, items: plan.lines.filter((l) => l.startsWith("•")).length, reminders: plan.reminderKeys.length, emailed, refreshedExpired: justExpired.length });
}
