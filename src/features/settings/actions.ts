"use server";

import { withLogging, diffRecords } from "@/lib/log";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { sql, dbError } from "@/lib/db/sql";
import { audit } from "@/lib/audit";
import { rateLimit } from "@/lib/ratelimit";
import { toE164 } from "@/lib/phone";
import { revokeOtherSessions } from "@/lib/admin-session";
import { adminCredentials, setAdminPassword, verifyAdminPassword } from "@/features/auth/password";

type Result = { ok?: boolean; error?: string };

const settingsSchema = z.object({
  monthly_slots: z.number().int().min(0).max(500),
  whatsapp_number: z.string().trim().max(30),
  contact_email: z.string().trim().max(254).refine((v) => !v || z.string().email().safeParse(v).success, "Invalid email"),
});

export const saveStudioSettings = withLogging("action.settings.saveStudioSettings", async function saveStudioSettings(input: unknown): Promise<Result> {
  const admin = await requireAdmin();
  const s = settingsSchema.safeParse(input);
  if (!s.success) return { error: s.error.issues[0]?.message ?? "Invalid settings." };
  const phone = s.data.whatsapp_number ? toE164(s.data.whatsapp_number) : null;
  if (s.data.whatsapp_number && !phone) return { error: "Enter a valid WhatsApp number." };
  let before: Record<string, unknown> | undefined;
  try {
    [before] = await sql`select monthly_slots, whatsapp_number, contact_email from studio_settings where id = true`;
    await sql`
      insert into studio_settings (id, monthly_slots, whatsapp_number, contact_email)
      values (true, ${s.data.monthly_slots}, ${phone}, ${s.data.contact_email || null})
      on conflict (id) do update set monthly_slots = excluded.monthly_slots, whatsapp_number = excluded.whatsapp_number, contact_email = excluded.contact_email`;
  } catch (e) {
    return { error: dbError(e) };
  }
  await audit({ actorId: admin.userId, actorType: "admin", action: "settings.update", entity: "studio_settings", diff: { changes: diffRecords(before, { monthly_slots: s.data.monthly_slots, whatsapp_number: phone, contact_email: s.data.contact_email || null }) } });
  revalidatePath("/admin/settings");
  return { ok: true };
});

const passwordSchema = z.object({
  current: z.string().min(1).max(200),
  next: z.string().min(10, "Use at least 10 characters").max(200),
  confirm: z.string(),
}).refine((v) => v.next === v.confirm, { message: "Passwords don't match", path: ["confirm"] }).refine((v) => v.next !== v.current, { message: "Choose a different password", path: ["next"] });

/** Change the admin password. Re-verifies the current password first. */
export const changePassword = withLogging("action.settings.changePassword", async function changePassword(input: unknown): Promise<Result> {
  const admin = await requireAdmin();
  if (!(await rateLimit("password-change", admin.userId, 5, "15 m")).success) return { error: "Too many attempts. Try again later." };
  const p = passwordSchema.safeParse(input);
  if (!p.success) return { error: p.error.issues[0]?.message ?? "Invalid." };

  const creds = await adminCredentials({ userId: admin.userId });
  if (!(await verifyAdminPassword(creds, p.data.current))) {
    await audit({ actorId: admin.userId, actorType: "admin", action: "admin.password_change_failed", entity: "auth" });
    return { error: "Current password is incorrect." };
  }
  try {
    await setAdminPassword(admin.userId, p.data.next);
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Could not save password." };
  }
  // Sign out every other device that used the old password.
  await revokeOtherSessions(admin.userId);
  await audit({ actorId: admin.userId, actorType: "admin", action: "admin.password_changed", entity: "auth" });
  return { ok: true };
});
