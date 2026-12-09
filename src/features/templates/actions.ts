"use server";

import { withLogging } from "@/lib/log";
import { revalidatePath, updateTag } from "next/cache";
import { templatesTag } from "@/templates/registry.server";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { sql, dbError } from "@/lib/db/sql";
import { audit } from "@/lib/audit";
import { overridesSchema, templateConfigSchema, themeKeys } from "@/templates/engine/types";
import { ensureTemplateVersion } from "./server";

type Result = { ok?: boolean; error?: string; revision?: number; version?: number };

/** Save an edited template config as a new published version. Old versions stay for pinned projects. */
export const saveTemplateVersion = withLogging("action.templates.saveTemplateVersion", async function saveTemplateVersion(key: string, config: unknown, changelog: string): Promise<Result> {
  const admin = await requireAdmin();
  if (!(themeKeys as readonly string[]).includes(key)) return { error: "Unknown template." };
  const parsed = templateConfigSchema.safeParse(config);
  if (!parsed.success) return { error: `Invalid configuration: ${parsed.error.issues[0]?.message ?? ""}` };

  const [tpl] = await sql<{ id: string }[]>`select id from templates where key = ${key}`;
  if (!tpl) return { error: "Template not found in database. Run the seed." };
  const [latest] = await sql<{ version: number }[]>`select version from template_versions where template_id = ${tpl.id} order by version desc limit 1`;
  const version = (latest?.version ?? 0) + 1;
  try {
    await sql`
      insert into template_versions (template_id, version, config, changelog, published)
      values (${tpl.id}, ${version}, ${sql.json(parsed.data as never)}, ${z.string().trim().max(300).catch("").parse(changelog) || null}, true)`;
  } catch (e) {
    return { error: dbError(e) };
  }

  await audit({ actorId: admin.userId, actorType: "admin", action: "template.version", entity: "templates", entityId: tpl.id, diff: { version } });
  updateTag(templatesTag);
  revalidatePath("/admin/templates");
  revalidatePath(`/admin/templates/${key}`);
  return { ok: true, version };
});

export const setTemplateStatus = withLogging("action.templates.setTemplateStatus", async function setTemplateStatus(key: string, status: string): Promise<Result> {
  const admin = await requireAdmin();
  const s = z.enum(["draft", "active", "archived"]).safeParse(status);
  if (!s.success || !(themeKeys as readonly string[]).includes(key)) return { error: "Invalid." };
  let data: { id: string };
  try {
    const rows = await sql<{ id: string }[]>`update templates set status = ${s.data}::template_status where key = ${key} returning id`;
    if (!rows[0]) return { error: "Template not found in database. Run the seed." };
    data = rows[0];
  } catch (e) {
    return { error: dbError(e) };
  }
  await audit({ actorId: admin.userId, actorType: "admin", action: "template.status", entity: "templates", entityId: data.id, diff: { status: s.data } });
  revalidatePath("/admin/templates");
  revalidatePath(`/admin/templates/${key}`);
  return { ok: true };
});

/** Save a project's design as a new customisation revision (pinned to the base template's current version). */
export const saveCustomization = withLogging("action.templates.saveCustomization", async function saveCustomization(weddingId: string, base: string, overrides: unknown, note: string): Promise<Result> {
  const admin = await requireAdmin();
  if (!z.string().uuid().safeParse(weddingId).success) return { error: "Invalid project." };
  if (!(themeKeys as readonly string[]).includes(base)) return { error: "Choose a base design." };
  const parsed = overridesSchema.safeParse(overrides);
  if (!parsed.success) return { error: `Invalid design: ${parsed.error.issues[0]?.message ?? ""}` };

  let versionId: string;
  try {
    versionId = (await ensureTemplateVersion(base as (typeof themeKeys)[number])).id;
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Template unavailable." };
  }
  const [last] = await sql<{ revision: number }[]>`select revision from customization_configs where wedding_id = ${weddingId} order by revision desc limit 1`;
  const revision = (last?.revision ?? 0) + 1;
  try {
    await sql`
      insert into customization_configs (wedding_id, revision, base_template_version_id, overrides, note, created_by)
      values (${weddingId}, ${revision}, ${versionId}, ${sql.json(parsed.data as never)}, ${z.string().trim().max(300).catch("").parse(note) || null}, ${admin.userId})`;
  } catch (e) {
    return { error: dbError(e) };
  }

  await audit({ actorId: admin.userId, actorType: "admin", action: "design.save", entity: "weddings", entityId: weddingId, diff: { revision, base } });
  revalidatePath(`/admin/projects/${weddingId}/design`);
  return { ok: true, revision };
});
