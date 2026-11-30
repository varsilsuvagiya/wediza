"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { createClient } from "@/lib/db/server";
import { audit } from "@/lib/audit";
import { fieldErrors, formToObject, type ActionState } from "@/features/customers/schema";
import { eventFormSchema, eventKeys, eventRow, projectKeys, projectSchema, statusChangeSchema } from "./schema";

const uuid = z.string().uuid();

function readProject(formData: FormData) {
  const values = formToObject(formData, projectKeys);
  const languages = formData.getAll("languages").map(String);
  return { values, input: { ...values, languages } };
}

export async function createProject(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const admin = await requireAdmin();
  const { values, input } = readProject(formData);
  const parsed = projectSchema.safeParse(input);
  if (!parsed.success) return { error: "Please fix the highlighted fields.", fieldErrors: fieldErrors(parsed.error), values };

  const supabase = await createClient();
  const { data, error } = await supabase.from("weddings").insert(parsed.data).select("id").single();
  if (error) return { error: `Could not create project: ${error.message}`, values };

  await audit({ actorId: admin.userId, actorType: "admin", action: "project.create", entity: "weddings", entityId: data.id });
  revalidatePath("/admin/projects");
  revalidatePath("/admin");
  redirect(`/admin/projects/${data.id}`);
}

export async function updateProject(id: string, _prev: ActionState, formData: FormData): Promise<ActionState> {
  const admin = await requireAdmin();
  if (!uuid.safeParse(id).success) return { error: "Invalid project." };
  const { values, input } = readProject(formData);
  const parsed = projectSchema.safeParse(input);
  if (!parsed.success) return { error: "Please fix the highlighted fields.", fieldErrors: fieldErrors(parsed.error), values };

  const supabase = await createClient();
  const { error } = await supabase.from("weddings").update(parsed.data).eq("id", id).is("deleted_at", null);
  if (error) return { error: `Could not save: ${error.message}`, values };

  await audit({ actorId: admin.userId, actorType: "admin", action: "project.update", entity: "weddings", entityId: id });
  revalidatePath(`/admin/projects/${id}`);
  revalidatePath("/admin/projects");
  return { ok: true, values };
}

export async function changeStatus(id: string, _prev: ActionState, formData: FormData): Promise<ActionState> {
  const admin = await requireAdmin();
  if (!uuid.safeParse(id).success) return { error: "Invalid project." };
  const parsed = statusChangeSchema.safeParse({ status: formData.get("status"), note: formData.get("note") || undefined });
  if (!parsed.success) return { error: "Choose a valid status." };

  const supabase = await createClient();
  const { error } = await supabase.rpc("set_wedding_status", { p_wedding_id: id, p_status: parsed.data.status, p_note: parsed.data.note ?? null });
  if (error) return { error: error.message };

  await audit({ actorId: admin.userId, actorType: "admin", action: "project.status", entity: "weddings", entityId: id, diff: { status: parsed.data.status } });
  revalidatePath(`/admin/projects/${id}`);
  revalidatePath("/admin/projects");
  revalidatePath("/admin");
  return { ok: true };
}

export async function saveEvent(weddingId: string, eventId: string | null, _prev: ActionState, formData: FormData): Promise<ActionState> {
  const admin = await requireAdmin();
  if (!uuid.safeParse(weddingId).success || (eventId && !uuid.safeParse(eventId).success)) return { error: "Invalid event." };
  const values = formToObject(formData, eventKeys);
  const parsed = eventFormSchema.safeParse(values);
  if (!parsed.success) return { error: "Please fix the highlighted fields.", fieldErrors: fieldErrors(parsed.error), values };

  const supabase = await createClient();
  const row = eventRow(parsed.data);
  if (row.image_upload_id) {
    const { data: owned } = await (await createClient()).from("uploads").select("id").eq("id", row.image_upload_id).eq("wedding_id", weddingId).maybeSingle();
    if (!owned) return { error: "That photo doesn't belong to this project.", values };
  }
  const { error } = eventId
    ? await supabase.from("wedding_events").update(row).eq("id", eventId).eq("wedding_id", weddingId)
    : await supabase.from("wedding_events").insert({ ...row, wedding_id: weddingId });
  if (error) return { error: `Could not save event: ${error.message}`, values };

  await audit({ actorId: admin.userId, actorType: "admin", action: eventId ? "event.update" : "event.create", entity: "weddings", entityId: weddingId });
  revalidatePath(`/admin/projects/${weddingId}`);
  return { ok: true, values: eventId ? values : undefined };
}

export async function deleteEvent(weddingId: string, eventId: string): Promise<{ error?: string }> {
  const admin = await requireAdmin();
  if (!uuid.safeParse(weddingId).success || !uuid.safeParse(eventId).success) return { error: "Invalid event." };
  const supabase = await createClient();
  const { error } = await supabase.from("wedding_events").delete().eq("id", eventId).eq("wedding_id", weddingId);
  if (error) return { error: error.message };
  await audit({ actorId: admin.userId, actorType: "admin", action: "event.delete", entity: "weddings", entityId: weddingId });
  revalidatePath(`/admin/projects/${weddingId}`);
  return {};
}

/** Soft delete. */
export async function archiveProject(id: string): Promise<void> {
  const admin = await requireAdmin();
  if (!uuid.safeParse(id).success) return;
  const supabase = await createClient();
  await supabase.from("weddings").update({ deleted_at: new Date().toISOString() }).eq("id", id);
  await audit({ actorId: admin.userId, actorType: "admin", action: "project.archive", entity: "weddings", entityId: id });
  revalidatePath("/admin/projects");
  revalidatePath("/admin");
  redirect("/admin/projects");
}
