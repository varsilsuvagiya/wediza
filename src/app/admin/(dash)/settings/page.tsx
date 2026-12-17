import type { Metadata } from "next";
import { Check, X } from "lucide-react";
import { requireAdmin } from "@/lib/auth";
import { sql } from "@/lib/db/sql";
import { AdminPage, Card, PageTitle } from "@/components/admin/ui";
import { PasswordForm, StudioForm } from "./forms";

export const metadata: Metadata = { title: "Settings" };

/** Integration status shows only whether each key is set, never its value. */
function integrations() {
  const set = (k: string) => !!process.env[k];
  return [
    { name: "Database", ok: set("DATABASE_URL"), note: "Postgres connection" },
    { name: "File storage", ok: set("S3_ENDPOINT") && set("S3_ACCESS_KEY_ID") && set("S3_SECRET_ACCESS_KEY"), note: "S3-compatible bucket storage" },
    { name: "Token secret", ok: (process.env.TOKEN_SECRET?.length ?? 0) >= 32, note: "Signs preview, print and unlock tokens" },
    { name: "Razorpay", ok: set("RAZORPAY_KEY_ID") && set("RAZORPAY_KEY_SECRET"), note: "Payment links" },
    { name: "Razorpay webhook", ok: set("RAZORPAY_WEBHOOK_SECRET"), note: "Confirms payments" },
    { name: "Gmail email", ok: set("GMAIL_USER") && set("GMAIL_APP_PASSWORD") && set("ADMIN_NOTIFY_EMAIL"), note: "Notifications and daily digest (Gmail app password)" },
    { name: "Cron secret", ok: set("CRON_SECRET"), note: "Daily reminders job" },
    { name: "Public WhatsApp / email", ok: set("NEXT_PUBLIC_WHATSAPP_NUMBER") || set("NEXT_PUBLIC_CONTACT_EMAIL"), note: "Shown on the website" },
    { name: "Wedding subdomains", ok: set("NEXT_PUBLIC_ROOT_DOMAIN"), note: "Optional: name.your-domain" },
    { name: "Receipt business details", ok: set("BUSINESS_NAME") && set("BUSINESS_ADDRESS"), note: "Optional: printed on receipts" },
  ];
}

export default async function SettingsPage() {
  const admin = await requireAdmin();
  const [s] = await sql<{ monthly_slots: number; whatsapp_number: string | null; contact_email: string | null }[]>`
    select monthly_slots, whatsapp_number, contact_email from studio_settings limit 1`.catch(() => []);

  return (
    <AdminPage>
      <PageTitle title="Settings" />
      <div className="space-y-6">
        <Card title="Studio">
          <StudioForm initial={{ monthly_slots: s?.monthly_slots ?? 10, whatsapp_number: s?.whatsapp_number ?? "", contact_email: s?.contact_email ?? "" }} />
        </Card>
        <Card title="Integrations">
          <ul className="divide-y divide-line">
            {integrations().map((i) => (
              <li key={i.name} className="flex items-center gap-3 px-5 py-2.5 text-sm">
                {i.ok ? <Check className="size-4 text-success" aria-label="Configured" /> : <X className="size-4 text-fg-subtle" aria-label="Not configured" />}
                <span className="w-48 font-medium">{i.name}</span>
                <span className="text-fg-subtle">{i.note}</span>
              </li>
            ))}
          </ul>
          <p className="px-5 pb-4 text-xs text-fg-subtle">Values are set as environment variables (see docs/DEPLOYMENT.md). Secrets are never displayed.</p>
        </Card>
        <Card title={`Password · ${admin.email}`}>
          <PasswordForm />
        </Card>
      </div>
    </AdminPage>
  );
}

/** Blocking on purpose: fresh admin data per request, no route skeleton (see (dash)/layout.tsx). */
export const instant = false;
