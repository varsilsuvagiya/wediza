import "server-only";
import { createServiceClient } from "@/lib/db/service";

/** Short-lived signed URLs for private objects. Call only after authorising the viewer. */
export async function signedUrls(bucket: string, paths: string[], expiresIn = 600): Promise<Map<string, string>> {
  const out = new Map<string, string>();
  if (paths.length === 0) return out;
  const { data, error } = await createServiceClient().storage.from(bucket).createSignedUrls(paths, expiresIn);
  if (error) {
    console.error("[storage] sign failed:", error.message);
    return out;
  }
  for (const item of data) if (item.signedUrl && item.path) out.set(item.path, item.signedUrl);
  return out;
}
