"use server";

import { withLogging } from "@/lib/log";
import { redirect } from "next/navigation";
import { rateLimit } from "@/lib/ratelimit";
import { clientIp } from "@/lib/request";
import { audit } from "@/lib/audit";
import { createAdminSession, destroyAdminSession, readAdminSession } from "@/lib/admin-session";
import { adminCredentials, verifyAdminPassword } from "./password";
import { loginSchema, type LoginState } from "./schema";

const GENERIC = "Email or password is incorrect.";

export const login = withLogging("action.auth.login", async function login(_prev: LoginState, formData: FormData): Promise<LoginState> {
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

  const admin = await adminCredentials({ email: parsed.data.email });

  // verifyAdminPassword always does the hashing work, so unknown emails take as long as wrong passwords.
  const ok = await verifyAdminPassword(admin, parsed.data.password);
  if (!admin || !ok) {
    await audit({ actorType: "system", action: "admin.login_failed", entity: "auth", diff: { email: parsed.data.email } });
    return { error: GENERIC, email };
  }
  if (!admin.active) {
    await audit({ actorId: admin.user_id, actorType: "system", action: "admin.login_denied", entity: "auth" });
    return { error: GENERIC, email };
  }

  await createAdminSession(admin.user_id);
  await audit({ actorId: admin.user_id, actorType: "admin", action: "admin.login", entity: "auth" });
  redirect("/admin");
});

export const logout = withLogging("action.auth.logout", async function logout(): Promise<void> {
  const s = await readAdminSession();
  await destroyAdminSession();
  if (s) await audit({ actorId: s.userId, actorType: "admin", action: "admin.logout", entity: "auth" });
  redirect("/admin/login");
});
