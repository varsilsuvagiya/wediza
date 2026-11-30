import "server-only";
import { headers } from "next/headers";

/** Client IP from proxy headers (Vercel sets x-forwarded-for). Null if unavailable or malformed. */
export async function clientIp(): Promise<string | null> {
  const h = await headers();
  const raw = h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip")?.trim();
  if (!raw) return null;
  return /^[0-9a-fA-F:.]{3,45}$/.test(raw) ? raw : null;
}
