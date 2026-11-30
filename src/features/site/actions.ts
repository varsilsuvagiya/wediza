"use server";

import { revalidatePath, updateTag } from "next/cache";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { createClient } from "@/lib/db/server";
import { audit } from "@/lib/audit";
import { hashPassword } from "@/lib/password";
import { site as siteConfig } from "@/lib/site";
import { getProject } from "@/features/projects/queries";
import { publishSchema, reservedSlugs, siteContentSchema } from "./schema";
import { buildSnapshot } from "./publish";
import { siteTag } from "./published";

type Result = { ok?: boolean; error?: string; fieldErrors?: Record<string, string>; url?: string };
const uuid = z.string().uuid();

export async function saveSiteContent(weddingId: string, input: unknown): Promise<Result> {
  const admin = await requireAdmin();
  if (!uuid.safeParse(weddingId).success) return { error: "Invalid project." };
  const parsed = siteContentSchema.safeParse(input);
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    return { error: `${issue?.path.join(" › ") || "Content"}: ${issue?.message ?? "invalid"}` };
  }

  const db = await createClient();
  const { data: row } = await db.from("weddings").select("content").eq("id", weddingId).is("deleted_at", null).maybeSingle();
  if (!row) return { error: "Project not found." };

  // Photo ids must belong to this project.
  const ids = [parsed.data.hero_upload_id, parsed.data.bride_photo_id, parsed.data.groom_photo_id, ...parsed.data.gallery_upload_ids, ...(parsed.data.story_milestones ?? []).flatMap((m) => m.photo_ids)].filter((x): x is string => !!x);
  if (ids.length) {
    const { data: owned } = await db.from("uploads").select("id").eq("wedding_id", weddingId).in("id", ids);
    if ((owned?.length ?? 0) !== new Set(ids).size) return { error: "Some selected photos don't belong to this project." };
  }
  if (parsed.data.music_path && !parsed.data.music_path.startsWith(`w/${weddingId}/`)) return { error: "Invalid music file." };

  const content = { ...((row.content as Record<string, unknown>) ?? {}), site: parsed.data };
  const { error } = await db.from("weddings").update({ content }).eq("id", weddingId);
  if (error) return { error: error.message };

  await audit({ actorId: admin.userId, actorType: "admin", action: "site.content", entity: "weddings", entityId: weddingId });
  revalidatePath(`/admin/projects/${weddingId}/site`);
  return { ok: true };
}

/**
 * Publish (or republish) the site: freeze a snapshot, copy chosen photos to public storage,
 * set slug/visibility/password/expiry, and refresh the cached page immediately.
 */
export async function publishSite(weddingId: string, input: unknown): Promise<Result> {
  const admin = await requireAdmin();
  if (!uuid.safeParse(weddingId).success) return { error: "Invalid project." };
  const parsed = publishSchema.safeParse(input);
  if (!parsed.success) {
    const fe: Record<string, string> = {};
    for (const i of parsed.error.issues) fe[String(i.path[0])] ??= i.message;
    return { error: "Please fix the highlighted fields.", fieldErrors: fe };
  }
  const { slug, visibility, password } = parsed.data;
  if (reservedSlugs.has(slug)) return { error: "That address is reserved.", fieldErrors: { slug: "Reserved, choose another" } };

  const db = await createClient();
  const { data: clash } = await db.from("weddings").select("id").eq("slug", slug).neq("id", weddingId).maybeSingle();
  if (clash) return { error: "That address is taken.", fieldErrors: { slug: "Already used by another wedding" } };

  const project = await getProject(weddingId);
  if (!project) return { error: "Project not found." };
  const { data: current } = await db.from("weddings").select("slug, password_hash, expires_at, package:packages(hosting_days)").eq("id", weddingId).single();

  let passwordHash: string | null = current?.password_hash ?? null;
  if (visibility === "password") {
    if (password) passwordHash = await hashPassword(password);
    if (!passwordHash) return { error: "Set a password.", fieldErrors: { password: "Required" } };
  } else {
    passwordHash = null;
  }

  let snapshot;
  try {
    snapshot = await buildSnapshot(db, project);
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Could not build the site." };
  }

  const hostingDays = (current?.package as unknown as { hosting_days: number | null } | null)?.hosting_days ?? null;
  const expiresAt = current?.expires_at ?? (hostingDays ? new Date(Date.now() + hostingDays * 86_400_000).toISOString() : null);
  const now = new Date().toISOString();

  const { error } = await db
    .from("weddings")
    .update({ slug, visibility, password_hash: passwordHash, published_snapshot: snapshot, published_at: now, expires_at: expiresAt })
    .eq("id", weddingId);
  if (error) return { error: error.message };

  const url = `${siteConfig.url}/w/${slug}`;
  await db.from("deliverables").delete().eq("wedding_id", weddingId).in("kind", ["website", "qr"]);
  await db.from("deliverables").insert([
    { wedding_id: weddingId, kind: "website", status: "ready", url, meta: { visibility } },
    { wedding_id: weddingId, kind: "qr", status: "ready", url: `/api/admin/qr/${weddingId}`, meta: { target: url } },
  ]);

  updateTag(siteTag(slug));
  if (current?.slug && current.slug !== slug) updateTag(siteTag(current.slug));
  await audit({ actorId: admin.userId, actorType: "admin", action: "site.publish", entity: "weddings", entityId: weddingId, diff: { slug, visibility } });
  revalidatePath(`/admin/projects/${weddingId}/site`);
  revalidatePath(`/admin/projects/${weddingId}`);
  return { ok: true, url };
}

export async function unpublishSite(weddingId: string): Promise<Result> {
  const admin = await requireAdmin();
  if (!uuid.safeParse(weddingId).success) return { error: "Invalid project." };
  const db = await createClient();
  const { data, error } = await db.from("weddings").update({ published_at: null, published_snapshot: null }).eq("id", weddingId).select("slug").single();
  if (error) return { error: error.message };
  if (data.slug) updateTag(siteTag(data.slug));
  await audit({ actorId: admin.userId, actorType: "admin", action: "site.unpublish", entity: "weddings", entityId: weddingId });
  revalidatePath(`/admin/projects/${weddingId}/site`);
  return { ok: true };
}

export async function setExpiry(weddingId: string, date: string | null): Promise<Result> {
  const admin = await requireAdmin();
  if (!uuid.safeParse(weddingId).success) return { error: "Invalid project." };
  if (date !== null && !/^\d{4}-\d{2}-\d{2}$/.test(date)) return { error: "Invalid date." };
  const db = await createClient();
  const { data, error } = await db
    .from("weddings")
    .update({ expires_at: date ? `${date}T23:59:59+05:30` : null })
    .eq("id", weddingId)
    .select("slug")
    .single();
  if (error) return { error: error.message };
  if (data.slug) updateTag(siteTag(data.slug));
  await audit({ actorId: admin.userId, actorType: "admin", action: "site.expiry", entity: "weddings", entityId: weddingId, diff: { date } });
  revalidatePath(`/admin/projects/${weddingId}/site`);
  return { ok: true };
}
