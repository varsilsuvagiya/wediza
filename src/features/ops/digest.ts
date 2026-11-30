/**
 * Daily digest planning (pure, unit-tested). Decides what to tell the owner and which one-time
 * reminders to send, given the current state. The cron route gathers data and sends the email.
 */

export type DigestInput = {
  today: string; // YYYY-MM-DD (IST)
  expiring: { id: string; title: string; slug: string | null; expires_at: string }[];
  weddings: { id: string; title: string; wedding_date: string }[];
  deadlines: { id: string; title: string; delivery_deadline: string }[];
  stalePreviews: { wedding_id: string; title: string; number: number; sent_at: string }[];
  expiringLinks: { id: string; title: string; amount_paise: number; link_expires_at: string }[];
  alreadySent: Set<string>; // reminder keys sent before
};

export type DigestPlan = { lines: string[]; reminderKeys: string[]; isEmpty: boolean };

const day = (iso: string) => iso.slice(0, 10);
export function daysBetween(from: string, to: string): number {
  return Math.round((Date.parse(`${day(to)}T00:00:00Z`) - Date.parse(`${day(from)}T00:00:00Z`)) / 86_400_000);
}
const rupees = (p: number) => `₹${Math.round(p / 100).toLocaleString("en-IN")}`;

export function planDigest(i: DigestInput): DigestPlan {
  const lines: string[] = [];
  const reminderKeys: string[] = [];

  // Hosting expiry: remind once at ≤14 days and once at ≤3 days.
  const expiry: string[] = [];
  for (const s of i.expiring) {
    const d = daysBetween(i.today, s.expires_at);
    if (d < 0) continue;
    const bucket = d <= 3 ? "3d" : d <= 14 ? "14d" : null;
    if (!bucket) continue;
    const key = `expiry_${bucket}:${s.id}`;
    if (i.alreadySent.has(key)) continue;
    reminderKeys.push(key);
    expiry.push(`• ${s.title}${s.slug ? ` (/w/${s.slug})` : ""} expires in ${d} day${d === 1 ? "" : "s"}`);
  }
  if (expiry.length) lines.push("Websites expiring soon:", ...expiry, "");

  const weddings = i.weddings.map((w) => ({ ...w, d: daysBetween(i.today, w.wedding_date) })).filter((w) => w.d >= 0 && w.d <= 7);
  if (weddings.length) lines.push("Weddings this week:", ...weddings.map((w) => `• ${w.title}: ${w.d === 0 ? "today" : `in ${w.d} day${w.d === 1 ? "" : "s"}`}`), "");

  const deadlines = i.deadlines.map((w) => ({ ...w, d: daysBetween(i.today, w.delivery_deadline) })).filter((w) => w.d <= 3);
  if (deadlines.length) lines.push("Delivery deadlines:", ...deadlines.map((w) => `• ${w.title}: ${w.d < 0 ? `overdue by ${-w.d} day${w.d === -1 ? "" : "s"}` : w.d === 0 ? "due today" : `due in ${w.d} day${w.d === 1 ? "" : "s"}`}`), "");

  const stale = i.stalePreviews.filter((p) => daysBetween(p.sent_at, i.today) >= 5);
  if (stale.length) lines.push("Previews waiting on the family (5+ days):", ...stale.map((p) => `• ${p.title}: preview ${p.number}, sent ${daysBetween(p.sent_at, i.today)} days ago`), "");

  const links = i.expiringLinks.filter((l) => { const d = daysBetween(i.today, l.link_expires_at); return d >= 0 && d <= 2; });
  if (links.length) lines.push("Payment links expiring:", ...links.map((l) => `• ${l.title}: ${rupees(l.amount_paise)} link expires ${daysBetween(i.today, l.link_expires_at) === 0 ? "today" : "soon"}`), "");

  return { lines, reminderKeys, isEmpty: lines.length === 0 };
}
