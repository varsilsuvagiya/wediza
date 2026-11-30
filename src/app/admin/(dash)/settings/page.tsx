import type { Metadata } from "next";
import { Check, X } from "lucide-react";
import { requireAdmin } from "@/lib/auth";
import { createClient } from "@/lib/db/server";
import { AdminPage, Card, PageTitle } from "@/components/admin/ui";
import { PasswordForm, StudioForm } from "./forms";

export const metadata: Metadata = { title: "Settings" };

/** Integration status shows only whether each key is set, never its value. */
function integrations() {
  const set = (k: string) => !!process.env[k];
  return [
    { name: "Supabase", ok: set("NEXT_PUBLIC_SUPABASE_URL") && set("NEXT_PUBLIC_SUPABASE_ANON_KEY") && set("SUPABASE_SERVICE_ROLE_KEY"), note: "Database, login, storage" },
    { name: "Token secret", ok: (process.env.TOKEN_SECRET?.length ?? 0) >= 32, note: "Signs preview, print and unlock tokens" },
    { name: "Razorpay", ok: set("RAZORPAY_KEY_ID") && set("RAZORPAY_KEY_SECRET"), note: "Payment links" },
    { name: "Razorpay webhook", ok: set("RAZORPAY_WEBHOOK_SECRET"), note: "Confirms payments" },
    { name: "Resend email", ok: set("RESEND_API_KEY") && set("ADMIN_NOTIFY_EMAIL"), note: "Notifications and daily digest" },
    { name: "Upstash Redis", ok: set("UPSTASH_REDIS_REST_URL") && set("UPSTASH_REDIS_REST_TOKEN"), note: "Rate limiting across servers (required in production)" },
    { name: "Cron secret", ok: set("CRON_SECRET"), note: "Daily reminders job" },
    { name: "Public WhatsApp / email", ok: set("NEXT_PUBLIC_WHATSAPP_NUMBER") || set("NEXT_PUBLIC_CONTACT_EMAIL"), note: "Shown on the website" },
    { name: "Wedding subdomains", ok: set("NEXT_PUBLIC_ROOT_DOMAIN"), note: "Optional: name.your-domain" },
    { name: "Receipt business details", ok: set("BUSINESS_NAME") && set("BUSINESS_ADDRESS"), note: "Optional: printed on receipts" },
  ];
}

export default async function SettingsPage() {
  const admin = await requireAdmin();
  const db = await createClient();
  const { data: s } = await db.from("studio_settings").select("monthly_slots, whatsapp_number, contact_email").maybeSingle();

  return (
    <AdminPage className="max-w-3xl">
      <PageTitle title="Settings" />
      <div className="space-y-6">
        <Card title="Studio">
          <StudioForm initial={{ monthly_slots: s?.monthly_slots ?? 10, whatsapp_number: s?.whatsapp_number ?? "", contact_email: s?.contact_email ?? "" }} />
        </Card>
        <Card title="Integrations">
          <ul className="divide-y divide-black/[0.05]">
            {integrations().map((i) => (
              <li key={i.name} className="flex items-center gap-3 px-5 py-2.5 text-sm">
                {i.ok ? <Check className="size-4 text-emerald-600" aria-label="Configured" /> : <X className="size-4 text-black/30" aria-label="Not configured" />}
                <span className="w-48 font-medium">{i.name}</span>
                <span className="text-black/50">{i.note}</span>
              </li>
            ))}
          </ul>
          <p className="px-5 pb-4 text-xs text-black/45">Values are set as environment variables (see docs/DEPLOYMENT.md). Secrets are never displayed.</p>
        </Card>
        <Card title={`Password · ${admin.email}`}>
          <PasswordForm />
        </Card>
      </div>
    </AdminPage>
  );
}
