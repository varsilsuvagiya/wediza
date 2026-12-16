"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { withLogging } from "@/lib/log";
import { requireAdmin } from "@/lib/auth";
import { sql } from "@/lib/db/sql";
import { audit } from "@/lib/audit";
import { deleteCustomerMedia } from "./retention";

export type MediaDeleteResult = { ok?: true; error?: string; files?: number; mb?: number };

const input = z.object({ code: z.string().trim().min(3).max(40), reason: z.enum(["retention", "customer_request"]), note: z.string().trim().max(300).optional() });

/**
 * Delete a project's private originals. The admin must type the project code, so a click on the wrong row cannot delete anything;
 * every deletion is written to the activity log with its reason. No timer calls this: retention only lists, an admin approves.
 */
export const deleteCustomerMediaAction = withLogging("action.media.deleteCustomerMedia", async function deleteCustomerMediaAction(weddingId: string, raw: unknown): Promise<MediaDeleteResult> {
  const admin = await requireAdmin();
  const parsed = input.safeParse(raw);
  if (!z.string().uuid().safeParse(weddingId).success || !parsed.success) return { error: "Please check the project code and reason." };
  const [w] = await sql<{ id: string; code: string }[]>`select id, code from weddings where id = ${weddingId}`;
  if (!w) return { error: "Project not found." };
  if (parsed.data.code.toLowerCase() !== w.code.toLowerCase()) return { error: "The code you typed does not match this project, so nothing was deleted." };
  try {
    const r = await deleteCustomerMedia(weddingId);
    await audit({ actorId: admin.userId, actorType: "admin", action: "media.delete", entity: "weddings", entityId: weddingId, diff: { reason: parsed.data.reason, note: parsed.data.note ?? null, files: r.files, bytes: r.bytes } });
    revalidatePath("/admin/retention");
    revalidatePath(`/admin/projects/${weddingId}`);
    return { ok: true, files: r.files, mb: Math.round((r.bytes / 1048576) * 10) / 10 };
  } catch {
    return { error: "Storage could not be reached, so nothing was deleted. Please try again." };
  }
});
