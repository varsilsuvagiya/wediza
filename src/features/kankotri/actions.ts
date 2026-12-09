"use server";

import { withLogging, diffRecords } from "@/lib/log";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { sql, dbError } from "@/lib/db/sql";
import { audit } from "@/lib/audit";
import { kankotriContentSchema } from "@/templates/kankotri/traditional/content";

type Result = { ok?: boolean; error?: string };

/** Save the traditional kankotri texts into weddings.content.kankotri (the rest of content is kept). */
export const saveKankotriContent = withLogging("action.kankotri.saveKankotriContent", async function saveKankotriContent(weddingId: string, input: unknown): Promise<Result> {
  const admin = await requireAdmin();
  if (!z.string().uuid().safeParse(weddingId).success) return { error: "Invalid project." };
  const parsed = kankotriContentSchema.safeParse(input);
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    return { error: `${issue?.path.join(" › ") || "Content"}: ${issue?.message ?? "invalid"}` };
  }

  const [row] = await sql<{ content: unknown }[]>`select content from weddings where id = ${weddingId} and deleted_at is null`;
  if (!row) return { error: "Project not found." };

  const content = { ...((row.content as Record<string, unknown>) ?? {}), kankotri: parsed.data };
  try {
    await sql`update weddings set content = ${sql.json(content as never)} where id = ${weddingId}`;
  } catch (e) {
    return { error: dbError(e) };
  }

  await audit({ actorId: admin.userId, actorType: "admin", action: "kankotri.content", entity: "weddings", entityId: weddingId,
    diff: { changes: diffRecords((row.content as { kankotri?: Record<string, unknown> } | null)?.kankotri ?? {}, parsed.data as Record<string, unknown>) } });
  revalidatePath(`/admin/projects/${weddingId}/kankotri`);
  return { ok: true };
});
