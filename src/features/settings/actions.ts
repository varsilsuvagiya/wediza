"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { createClient } from "@/lib/db/server";
import { audit } from "@/lib/audit";
import { rateLimit } from "@/lib/ratelimit";
import { toE164 } from "@/lib/phone";

type Result = { ok?: boolean; error?: string };

const settingsSchema = z.object({
  monthly_slots: z.number().int().min(0).max(500),
  whatsapp_number: z.string().trim().max(30),
  contact_email: z.string().trim().max(254).refine((v) => !v || z.string().email().safeParse(v).success, "Invalid email"),
});

export async function saveStudioSettings(input: unknown): Promise<Result> {
  const admin = await requireAdmin();
  const s = settingsSchema.safeParse(input);
  if (!s.success) return { error: s.error.issues[0]?.message ?? "Invalid settings." };
  const phone = s.data.whatsapp_number ? toE164(s.data.whatsapp_number) : null;
  if (s.data.whatsapp_number && !phone) return { error: "Enter a valid WhatsApp number." };
  const db = await createClient();
  const { error } = await db.from("studio_settings").upsert({ id: true, monthly_slots: s.data.monthly_slots, whatsapp_number: phone, contact_email: s.data.contact_email || null });
  if (error) return { error: error.message };
  await audit({ actorId: admin.userId, actorType: "admin", action: "settings.update", entity: "studio_settings" });
  revalidatePath("/admin/settings");
  return { ok: true };
}

const passwordSchema = z.object({
  current: z.string().min(1).max(200),
  next: z.string().min(10, "Use at least 10 characters").max(200),
  confirm: z.string(),
}).refine((v) => v.next === v.confirm, { message: "Passwords don't match", path: ["confirm"] }).refine((v) => v.next !== v.current, { message: "Choose a different password", path: ["next"] });

/** Change the admin password. Re-verifies the current password first. */
export async function changePassword(input: unknown): Promise<Result> {
  const admin = await requireAdmin();
  if (!(await rateLimit("password-change", admin.userId, 5, "15 m")).success) return { error: "Too many attempts. Try again later." };
  const p = passwordSchema.safeParse(input);
  if (!p.success) return { error: p.error.issues[0]?.message ?? "Invalid." };
  if (!admin.email) return { error: "No email on this account." };

  const db = await createClient();
  const { error: authErr } = await db.auth.signInWithPassword({ email: admin.email, password: p.data.current });
  if (authErr) {
    await audit({ actorId: admin.userId, actorType: "admin", action: "admin.password_change_failed", entity: "auth" });
    return { error: "Current password is incorrect." };
  }
  const { error } = await db.auth.updateUser({ password: p.data.next });
  if (error) return { error: error.message };
  await audit({ actorId: admin.userId, actorType: "admin", action: "admin.password_changed", entity: "auth" });
  return { ok: true };
}
