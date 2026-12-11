import "server-only";
import { getAdmin, type Admin } from "@/lib/auth";

/** Security settings, blocks and event reviews are owner-only. Checked on the server for every call, never in the UI alone. */
export async function ownerOrError(): Promise<{ admin: Admin } | { error: string }> {
  const admin = await getAdmin();
  if (!admin) return { error: "Please sign in again." };
  if (admin.role !== "owner") return { error: "Only the owner can change security settings." };
  return { admin };
}
