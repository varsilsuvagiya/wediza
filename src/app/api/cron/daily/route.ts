import { NextResponse, type NextRequest } from "next/server";
import { revalidateTag } from "next/cache";
import { timingSafeEqual } from "node:crypto";
import { createServiceClient } from "@/lib/db/service";
import { sendEmail } from "@/lib/email";
import { site } from "@/lib/site";
import { siteTag } from "@/features/site/published";
import { planDigest } from "@/features/ops/digest";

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
 */
export async function GET(req: NextRequest) {
  if (!authorized(req)) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const db = createServiceClient();
  const now = new Date();
  const today = new Date(now.getTime() + 330 * 60_000).toISOString().slice(0, 10); // IST date
  const in15 = new Date(now.getTime() + 15 * 86_400_000).toISOString();
  const in8 = new Date(now.getTime() + 8 * 86_400_000).toISOString().slice(0, 10);

  const [expiring, justExpired, weddings, deadlines, previews, links, sent] = await Promise.all([
    db.from("weddings").select("id, code, groom_name, bride_name, slug, expires_at").is("deleted_at", null).not("published_at", "is", null).gte("expires_at", now.toISOString()).lte("expires_at", in15),
    db.from("weddings").select("slug").is("deleted_at", null).not("published_at", "is", null).lt("expires_at", now.toISOString()).gte("expires_at", new Date(now.getTime() - 2 * 86_400_000).toISOString()),
    db.from("weddings").select("id, code, groom_name, bride_name, wedding_date").is("deleted_at", null).neq("status", "cancelled").gte("wedding_date", today).lte("wedding_date", in8),
    db.from("weddings").select("id, code, groom_name, bride_name, delivery_deadline").is("deleted_at", null).not("status", "in", "(completed,cancelled)").not("delivery_deadline", "is", null).lte("delivery_deadline", in8),
    db.from("design_revisions").select("number, sent_at, wedding:weddings(id, code, groom_name, bride_name, deleted_at)").eq("status", "sent").is("revoked_at", null),
    db.from("payments").select("id, amount_paise, link_expires_at, order:orders(wedding:weddings(code, groom_name, bride_name))").eq("status", "created").not("link_expires_at", "is", null).lte("link_expires_at", new Date(now.getTime() + 3 * 86_400_000).toISOString()),
    db.from("notifications").select("template").like("template", "reminder:%").eq("status", "sent"),
  ]);

  // Expired since yesterday: drop cached copies so the "no longer available" page shows everywhere.
  for (const w of justExpired.data ?? []) if (w.slug) revalidateTag(siteTag(w.slug), { expire: 0 });

  const plan = planDigest({
    today,
    expiring: (expiring.data ?? []).map((w) => ({ id: w.id, title: title(w), slug: w.slug, expires_at: w.expires_at! })),
    weddings: (weddings.data ?? []).map((w) => ({ id: w.id, title: title(w), wedding_date: w.wedding_date! })),
    deadlines: (deadlines.data ?? []).map((w) => ({ id: w.id, title: title(w), delivery_deadline: w.delivery_deadline! })),
    stalePreviews: (previews.data ?? [])
      .map((p) => ({ p, w: p.wedding as unknown as { id: string; code: string; groom_name: string | null; bride_name: string | null; deleted_at: string | null } }))
      .filter(({ w, p }) => w && !w.deleted_at && p.sent_at)
      .map(({ p, w }) => ({ wedding_id: w.id, title: title(w), number: p.number, sent_at: p.sent_at! })),
    expiringLinks: (links.data ?? []).map((l) => {
      const w = (l.order as unknown as { wedding: { code: string; groom_name: string | null; bride_name: string | null } }).wedding;
      return { id: l.id, title: title(w), amount_paise: l.amount_paise, link_expires_at: l.link_expires_at! };
    }),
    alreadySent: new Set((sent.data ?? []).map((n) => n.template.slice("reminder:".length))),
  });

  let emailed = false;
  const to = process.env.ADMIN_NOTIFY_EMAIL;
  if (!plan.isEmpty && to) {
    const r = await sendEmail({ to, template: "daily_digest", subject: `Wediza daily: ${today}`, text: [...plan.lines, `Dashboard: ${site.url}/admin`].join("\n") });
    emailed = r.ok;
  }
  // Record one-time reminders only once the email actually went out (otherwise retry tomorrow).
  if (emailed && plan.reminderKeys.length) {
    await db.from("notifications").insert(plan.reminderKeys.map((k) => ({ channel: "email", recipient: to!, template: `reminder:${k}`, status: "sent", sent_at: now.toISOString() })));
  }

  return NextResponse.json({ ok: true, today, items: plan.lines.filter((l) => l.startsWith("•")).length, reminders: plan.reminderKeys.length, emailed, refreshedExpired: justExpired.data?.length ?? 0 });
}
