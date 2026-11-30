"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/db/server";
import { rateLimit } from "@/lib/ratelimit";
import { clientIp } from "@/lib/request";
import { audit } from "@/lib/audit";
import { loginSchema, type LoginState } from "./schema";

const GENERIC = "Email or password is incorrect.";

export async function login(_prev: LoginState, formData: FormData): Promise<LoginState> {
  const parsed = loginSchema.safeParse({ email: formData.get("email"), password: formData.get("password") });
  const email = typeof formData.get("email") === "string" ? String(formData.get("email")).slice(0, 254) : "";
  if (!parsed.success) return { error: GENERIC, email };

  // Two limits: per IP (spraying) and per account (targeted guessing).
  const ip = (await clientIp()) ?? "unknown";
  const [byIp, byEmail] = await Promise.all([
    rateLimit("login-ip", ip, 10, "15 m"),
    rateLimit("login-email", parsed.data.email, 5, "15 m"),
  ]);
  if (!byIp.success || !byEmail.success) {
    return { error: "Too many attempts. Please wait 15 minutes and try again.", email };
  }

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithPassword(parsed.data);
  if (error || !data.user) {
    await audit({ actorType: "system", action: "admin.login_failed", entity: "auth", diff: { email: parsed.data.email } });
    return { error: GENERIC, email };
  }

  // A valid Supabase user is not enough: must be an active admin.
  const { data: admin } = await supabase
    .from("admin_users")
    .select("active")
    .eq("user_id", data.user.id)
    .maybeSingle();
  if (!admin?.active) {
    await supabase.auth.signOut();
    await audit({ actorId: data.user.id, actorType: "system", action: "admin.login_denied", entity: "auth" });
    return { error: GENERIC, email };
  }

  await audit({ actorId: data.user.id, actorType: "admin", action: "admin.login", entity: "auth" });
  redirect("/admin");
}

export async function logout(): Promise<void> {
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  await supabase.auth.signOut();
  if (data.user) await audit({ actorId: data.user.id, actorType: "admin", action: "admin.logout", entity: "auth" });
  redirect("/admin/login");
}
