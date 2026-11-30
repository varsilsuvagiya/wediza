import "server-only";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { createClient } from "@/lib/db/server";

export type Admin = { userId: string; email: string | undefined; displayName: string };

/** Returns the active admin or null. Verifies the session with Supabase (getUser), not just the cookie. */
export async function getAdmin(): Promise<Admin | null> {
  await connection(); // auth is always request-time; never prerendered
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;
  const { data } = await supabase
    .from("admin_users")
    .select("display_name, active")
    .eq("user_id", user.id)
    .maybeSingle();
  if (!data?.active) return null;
  return { userId: user.id, email: user.email, displayName: data.display_name };
}

/** Use at the top of every admin page and server action. */
export async function requireAdmin(): Promise<Admin> {
  const admin = await getAdmin();
  if (!admin) redirect("/admin/login");
  return admin;
}
