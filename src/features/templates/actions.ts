"use server";

import { revalidatePath, updateTag } from "next/cache";
import { templatesTag } from "@/templates/registry.server";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { createClient } from "@/lib/db/server";
import { audit } from "@/lib/audit";
import { overridesSchema, templateConfigSchema, themeKeys } from "@/templates/engine/types";
import { ensureTemplateVersion } from "./server";

type Result = { ok?: boolean; error?: string; revision?: number; version?: number };

/** Save an edited template config as a new published version. Old versions stay for pinned projects. */
export async function saveTemplateVersion(key: string, config: unknown, changelog: string): Promise<Result> {
  const admin = await requireAdmin();
  if (!(themeKeys as readonly string[]).includes(key)) return { error: "Unknown template." };
  const parsed = templateConfigSchema.safeParse(config);
  if (!parsed.success) return { error: `Invalid configuration: ${parsed.error.issues[0]?.message ?? ""}` };

  const db = await createClient();
  const { data: tpl } = await db.from("templates").select("id").eq("key", key).maybeSingle();
  if (!tpl) return { error: "Template not found in database. Run the seed." };
  const { data: latest } = await db.from("template_versions").select("version").eq("template_id", tpl.id).order("version", { ascending: false }).limit(1).maybeSingle();
  const version = (latest?.version ?? 0) + 1;
  const { error } = await db.from("template_versions").insert({
    template_id: tpl.id,
    version,
    config: parsed.data,
    changelog: z.string().trim().max(300).catch("").parse(changelog) || null,
    published: true,
  });
  if (error) return { error: error.message };

  await audit({ actorId: admin.userId, actorType: "admin", action: "template.version", entity: "templates", entityId: tpl.id, diff: { version } });
  updateTag(templatesTag);
  revalidatePath("/admin/templates");
  revalidatePath(`/admin/templates/${key}`);
  return { ok: true, version };
}

export async function setTemplateStatus(key: string, status: string): Promise<Result> {
  const admin = await requireAdmin();
  const s = z.enum(["draft", "active", "archived"]).safeParse(status);
  if (!s.success || !(themeKeys as readonly string[]).includes(key)) return { error: "Invalid." };
  const db = await createClient();
  const { data, error } = await db.from("templates").update({ status: s.data }).eq("key", key).select("id").single();
  if (error) return { error: error.message };
  await audit({ actorId: admin.userId, actorType: "admin", action: "template.status", entity: "templates", entityId: data.id, diff: { status: s.data } });
  revalidatePath("/admin/templates");
  revalidatePath(`/admin/templates/${key}`);
  return { ok: true };
}

/** Save a project's design as a new customisation revision (pinned to the base template's current version). */
export async function saveCustomization(weddingId: string, base: string, overrides: unknown, note: string): Promise<Result> {
  const admin = await requireAdmin();
  if (!z.string().uuid().safeParse(weddingId).success) return { error: "Invalid project." };
  if (!(themeKeys as readonly string[]).includes(base)) return { error: "Choose a base design." };
  const parsed = overridesSchema.safeParse(overrides);
  if (!parsed.success) return { error: `Invalid design: ${parsed.error.issues[0]?.message ?? ""}` };

  const db = await createClient();
  let versionId: string;
  try {
    versionId = (await ensureTemplateVersion(db, base as (typeof themeKeys)[number])).id;
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Template unavailable." };
  }
  const { data: last } = await db.from("customization_configs").select("revision").eq("wedding_id", weddingId).order("revision", { ascending: false }).limit(1).maybeSingle();
  const revision = (last?.revision ?? 0) + 1;
  const { error } = await db.from("customization_configs").insert({
    wedding_id: weddingId,
    revision,
    base_template_version_id: versionId,
    overrides: parsed.data,
    note: z.string().trim().max(300).catch("").parse(note) || null,
    created_by: admin.userId,
  });
  if (error) return { error: error.message };

  await audit({ actorId: admin.userId, actorType: "admin", action: "design.save", entity: "weddings", entityId: weddingId, diff: { revision, base } });
  revalidatePath(`/admin/projects/${weddingId}/design`);
  return { ok: true, revision };
}
