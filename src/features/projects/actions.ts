"use server";

import { retractPublicMedia } from "@/features/site/media";
import { log, withLogging, diffRecords } from "@/lib/log";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { sql, dbError } from "@/lib/db/sql";
import { setWeddingStatus } from "@/features/payments/server";
import { audit } from "@/lib/audit";
import { DEFAULT_OCCASION } from "@/lib/occasions";
import { activeOccasions, occasionsReady } from "@/features/occasions/queries";
import { fieldErrors, formToObject, type ActionState } from "@/features/customers/schema";
import { eventFormSchema, eventKeys, eventRow, projectKeys, projectSchema, statusChangeSchema } from "./schema";

const uuid = z.string().uuid();

function readProject(formData: FormData) {
  const values = formToObject(formData, projectKeys);
  const languages = formData.getAll("languages").map(String);
  return { values, input: { ...values, languages } };
}

/** Error for an occasion that can't be chosen: only active ones, or the one the project already has. */
async function occasionError(slug: string, current?: unknown): Promise<ActionState | null> {
  if (slug === current || (await activeOccasions()).some((o) => o.slug === slug)) return null;
  return { error: "Please fix the highlighted fields.", fieldErrors: { occasion: "Choose an active occasion" } };
}

export const createProject = withLogging("action.projects.createProject", async function createProject(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const admin = await requireAdmin();
  const { values, input } = readProject(formData);
  const parsed = projectSchema.safeParse(input);
  if (!parsed.success) return { error: "Please fix the highlighted fields.", fieldErrors: fieldErrors(parsed.error), values };

  const d = parsed.data;
  const occasion = d.occasion ?? DEFAULT_OCCASION;
  let data: { id: string };
  try {
    const invalid = await occasionError(occasion);
    if (invalid) return { ...invalid, values };
    const ready = await occasionsReady(); // before the migration there is no occasion column
    [data] = await sql<{ id: string }[]>`
      insert into weddings (${ready ? sql`occasion,` : sql``} customer_id, package_id, bride_name, groom_name, wedding_date, city, delivery_deadline, primary_language, languages, internal_notes)
      values (${ready ? sql`${occasion},` : sql``} ${d.customer_id}, ${d.package_id}, ${d.bride_name}, ${d.groom_name}, ${d.wedding_date}, ${d.city}, ${d.delivery_deadline}, ${d.primary_language}, ${d.languages}, ${d.internal_notes})
      returning id`;
  } catch (e) {
    return { error: `Could not create project: ${dbError(e)}`, values };
  }

  await audit({ actorId: admin.userId, actorType: "admin", action: "project.create", entity: "weddings", entityId: data.id });
  revalidatePath("/admin/projects");
  revalidatePath("/admin");
  redirect(`/admin/projects/${data.id}`);
});

export const updateProject = withLogging("action.projects.updateProject", async function updateProject(id: string, _prev: ActionState, formData: FormData): Promise<ActionState> {
  const admin = await requireAdmin();
  if (!uuid.safeParse(id).success) return { error: "Invalid project." };
  const { values, input } = readProject(formData);
  const parsed = projectSchema.safeParse(input);
  if (!parsed.success) return { error: "Please fix the highlighted fields.", fieldErrors: fieldErrors(parsed.error), values };

  const d = parsed.data;
  let keys = [...projectKeys, "languages"] as string[];
  let before: Record<string, unknown> | undefined;
  let occasion = d.occasion;
  try {
    const ready = await occasionsReady(); // before the migration there is no occasion column
    if (!ready) keys = keys.filter((k) => k !== "occasion");
    [before] = await sql`select ${sql(keys)} from weddings where id = ${id}`;
    const current = ready ? before?.occasion : DEFAULT_OCCASION;
    occasion ??= (current as string | undefined) ?? DEFAULT_OCCASION;
    const invalid = await occasionError(occasion, current);
    if (invalid) return { ...invalid, values };
    await sql`
      update weddings set ${ready ? sql`occasion = ${occasion},` : sql``} customer_id = ${d.customer_id}, package_id = ${d.package_id}, bride_name = ${d.bride_name}, groom_name = ${d.groom_name},
        wedding_date = ${d.wedding_date}, city = ${d.city}, delivery_deadline = ${d.delivery_deadline}, primary_language = ${d.primary_language},
        languages = ${d.languages}, internal_notes = ${d.internal_notes}
      where id = ${id} and deleted_at is null`;
  } catch (e) {
    return { error: `Could not save: ${dbError(e)}`, values };
  }

  await audit({ actorId: admin.userId, actorType: "admin", action: "project.update", entity: "weddings", entityId: id, diff: { changes: diffRecords(before, { ...d, occasion } as Record<string, unknown>, keys) } });
  revalidatePath(`/admin/projects/${id}`);
  revalidatePath("/admin/projects");
  return { ok: true, values };
});

export const changeStatus = withLogging("action.projects.changeStatus", async function changeStatus(id: string, _prev: ActionState, formData: FormData): Promise<ActionState> {
  const admin = await requireAdmin();
  if (!uuid.safeParse(id).success) return { error: "Invalid project." };
  const parsed = statusChangeSchema.safeParse({ status: formData.get("status"), note: formData.get("note") || undefined });
  if (!parsed.success) return { error: "Choose a valid status." };

  try {
    await setWeddingStatus(id, parsed.data.status, parsed.data.note ?? null, admin.userId);
  } catch (e) {
    return { error: dbError(e) };
  }

  await audit({ actorId: admin.userId, actorType: "admin", action: "project.status", entity: "weddings", entityId: id, diff: { status: parsed.data.status } });
  revalidatePath(`/admin/projects/${id}`);
  revalidatePath("/admin/projects");
  revalidatePath("/admin");
  return { ok: true };
});

export const saveEvent = withLogging("action.projects.saveEvent", async function saveEvent(weddingId: string, eventId: string | null, _prev: ActionState, formData: FormData): Promise<ActionState> {
  const admin = await requireAdmin();
  if (!uuid.safeParse(weddingId).success || (eventId && !uuid.safeParse(eventId).success)) return { error: "Invalid event." };
  const values = formToObject(formData, eventKeys);
  const parsed = eventFormSchema.safeParse(values);
  if (!parsed.success) return { error: "Please fix the highlighted fields.", fieldErrors: fieldErrors(parsed.error), values };

  const row = eventRow(parsed.data);
  if (row.image_upload_id) {
    const [owned] = await sql`select id from uploads where id = ${row.image_upload_id} and wedding_id = ${weddingId}`;
    if (!owned) return { error: "That photo doesn't belong to this project.", values };
  }
  const name = sql.json(row.name as never);
  const description = sql.json(row.description as never);
  const details = sql.json(row.details as never);
  let beforeEvent: Record<string, unknown> | undefined;
  try {
    if (eventId) {
      [beforeEvent] = await sql`select ${sql(Object.keys(row))} from wedding_events where id = ${eventId} and wedding_id = ${weddingId}`;
      await sql`
        update wedding_events set kind = ${row.kind}, name = ${name}, starts_at = ${row.starts_at}, ends_at = ${row.ends_at}, venue_name = ${row.venue_name},
          address = ${row.address}, maps_url = ${row.maps_url}, dress_code = ${row.dress_code}, description = ${description},
          image_upload_id = ${row.image_upload_id}, details = ${details}
        where id = ${eventId} and wedding_id = ${weddingId}`;
    } else {
      await sql`
        insert into wedding_events (wedding_id, kind, name, starts_at, ends_at, venue_name, address, maps_url, dress_code, description, image_upload_id, details)
        values (${weddingId}, ${row.kind}, ${name}, ${row.starts_at}, ${row.ends_at}, ${row.venue_name}, ${row.address}, ${row.maps_url}, ${row.dress_code}, ${description}, ${row.image_upload_id}, ${details})`;
    }
  } catch (e) {
    return { error: `Could not save event: ${dbError(e)}`, values };
  }

  await audit({ actorId: admin.userId, actorType: "admin", action: eventId ? "event.update" : "event.create", entity: "weddings", entityId: weddingId,
    diff: { eventId, changes: eventId ? diffRecords(beforeEvent, row as unknown as Record<string, unknown>) : undefined, name: row.name } });
  revalidatePath(`/admin/projects/${weddingId}`);
  return { ok: true, values: eventId ? values : undefined };
});

export const deleteEvent = withLogging("action.projects.deleteEvent", async function deleteEvent(weddingId: string, eventId: string): Promise<{ error?: string }> {
  const admin = await requireAdmin();
  if (!uuid.safeParse(weddingId).success || !uuid.safeParse(eventId).success) return { error: "Invalid event." };
  try {
    await sql`delete from wedding_events where id = ${eventId} and wedding_id = ${weddingId}`;
  } catch (e) {
    return { error: dbError(e) };
  }
  await audit({ actorId: admin.userId, actorType: "admin", action: "event.delete", entity: "weddings", entityId: weddingId, diff: { eventId } });
  revalidatePath(`/admin/projects/${weddingId}`);
  return {};
});

/** Soft delete. */
export const archiveProject = withLogging("action.projects.archiveProject", async function archiveProject(id: string): Promise<void> {
  const admin = await requireAdmin();
  if (!uuid.safeParse(id).success) return;
  await sql`update weddings set deleted_at = ${new Date().toISOString()} where id = ${id}`.catch((e) => log.error("project.archive_failed", { entity: { type: "weddings", id }, error: e }));
  await retractPublicMedia(id).catch((e) => log.error("site.media_retract_failed", { entity: { type: "weddings", id }, error: e }));
  await audit({ actorId: admin.userId, actorType: "admin", action: "project.archive", entity: "weddings", entityId: id });
  revalidatePath("/admin/projects");
  revalidatePath("/admin");
  redirect("/admin/projects");
});
