"use server";

import { withLogging, diffRecords } from "@/lib/log";
import { revalidatePath, updateTag } from "next/cache";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { sql, dbError } from "@/lib/db/sql";
import { audit } from "@/lib/audit";
import { DEFAULT_OCCASION, occasionSchema } from "@/lib/occasions";
import { themeKeys } from "@/templates/engine/types";
import { occasionsReady } from "./queries";

type Result = { ok?: boolean; error?: string };

const assignmentSchema = z.object({
  designs: z.array(z.enum(themeKeys)),
  packages: z.array(z.string().uuid()),
});

const fieldNames: Record<string, string> = {
  slug: "Slug", name: "Name", people: "Person", date_label: "Date label", functions: "Function", hidden_fields: "Form fields", status: "Status", sort_order: "Sort order", designs: "Designs", packages: "Packages",
};
const languageNames: Record<string, string> = { en: "English", gu: "Gujarati", hi: "Hindi" };

/** "Person 2 (Gujarati): Too big…" from a zod issue. */
function issueText(error: z.ZodError): string {
  const issue = error.issues[0];
  if (!issue) return "Invalid occasion.";
  const [field, ...rest] = issue.path;
  const index = rest.find((p) => typeof p === "number");
  const language = languageNames[String(rest.at(-1))];
  const where = `${fieldNames[String(field)] ?? String(field)}${typeof index === "number" ? ` ${index + 1}` : ""}${language ? ` (${language})` : ""}`;
  return `${where}: ${issue.message}`;
}

/**
 * Create (`slug` null) or update an occasion together with the designs and packages offered for it.
 * The slug never changes after creation, and occasions are archived, never deleted.
 */
export const saveOccasion = withLogging("action.occasions.saveOccasion", async function saveOccasion(slug: string | null, input: unknown, assignment: unknown): Promise<Result> {
  const admin = await requireAdmin();
  const parsed = occasionSchema.safeParse(input);
  if (!parsed.success) return { error: issueText(parsed.error) };
  const assigned = assignmentSchema.safeParse(assignment);
  if (!assigned.success) return { error: issueText(assigned.error) };
  const o = parsed.data;
  const { designs, packages } = assigned.data;

  if (slug !== null && slug !== o.slug) return { error: "The slug can't be changed after the occasion is created." };
  if (slug === null && o.slug === "new") return { error: "“new” is reserved. Choose another slug." };
  if (o.slug === DEFAULT_OCCASION) {
    if (o.status !== "active") return { error: "The wedding occasion must stay active." };
    if (o.people.length !== 2) return { error: "The wedding occasion needs two people." };
  }

  let before: Record<string, unknown> | undefined;
  let changed: { designs: string[]; packages: string[] };
  try {
    if (!(await occasionsReady())) return { error: "Apply migration 20270101000001_occasions.sql first." };
    // Errors thrown inside roll everything back; their message is shown to the admin.
    changed = await sql.begin(async (tx) => {
      if (slug === null) {
        const rows = await tx`
          insert into occasions (slug, name, people, date_label, functions, hidden_fields, kankotri, status, sort_order)
          values (${o.slug}, ${sql.json(o.name)}, ${sql.json(o.people)}, ${sql.json(o.date_label)}, ${sql.json(o.functions)},
            ${o.hidden_fields}::text[], ${o.kankotri}, ${o.status}, ${o.sort_order})
          on conflict (slug) do nothing
          returning slug`;
        if (!rows.length) throw new Error(`An occasion with the slug “${o.slug}” already exists.`);
      } else {
        [before] = await tx`
          select slug, name, people, date_label, functions, hidden_fields, kankotri, status, sort_order
          from occasions where slug = ${slug} for update`;
        if (!before) throw new Error("Occasion not found.");
        await tx`
          update occasions set name = ${sql.json(o.name)}, people = ${sql.json(o.people)}, date_label = ${sql.json(o.date_label)},
            functions = ${sql.json(o.functions)}, hidden_fields = ${o.hidden_fields}::text[], kankotri = ${o.kankotri},
            status = ${o.status}, sort_order = ${o.sort_order}
          where slug = ${slug}`;
      }

      // Only this slug is added or removed, only on rows where that changes something.
      // Retired designs and deleted packages are not in the form, so they are left alone.
      const keys = [...themeKeys];
      const t = await tx<{ key: string }[]>`
        update templates set occasions = case when key = any(${designs}::text[])
            then array_append(occasions, ${o.slug}::text) else array_remove(occasions, ${o.slug}::text) end
        where key = any(${keys}::text[]) and deleted_at is null
          and (key = any(${designs}::text[])) <> (${o.slug}::text = any(occasions))
        returning key`;
      const p = await tx<{ slug: string }[]>`
        update packages set occasions = case when id = any(${packages}::uuid[])
            then array_append(occasions, ${o.slug}::text) else array_remove(occasions, ${o.slug}::text) end
        where deleted_at is null and (id = any(${packages}::uuid[])) <> (${o.slug}::text = any(occasions))
        returning slug`;

      if (o.status === "active") {
        const [{ n }] = await tx<{ n: number }[]>`
          select count(*)::int as n from templates
          where ${o.slug}::text = any(occasions) and key = any(${keys}::text[]) and deleted_at is null`;
        if (!n) throw new Error("Choose at least one design before making this occasion active.");
      }
      return { designs: t.map((r) => r.key), packages: p.map((r) => r.slug) };
    });
  } catch (e) {
    return { error: dbError(e) };
  }

  await audit({
    actorId: admin.userId,
    actorType: "admin",
    action: slug === null ? "occasion.create" : "occasion.update",
    entity: "occasions",
    entityId: o.slug,
    diff: { changes: diffRecords(before, o as Record<string, unknown>, Object.keys(o)), designs_changed: changed.designs, packages_changed: changed.packages },
  });
  updateTag("occasions");
  revalidatePath("/admin/occasions");
  revalidatePath(`/admin/occasions/${o.slug}`);
  return { ok: true };
});
