"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { createClient } from "@/lib/db/server";
import { audit } from "@/lib/audit";
import { customerSchema, fieldErrors, formToObject, type ActionState } from "./schema";

const KEYS = ["full_name", "phone", "whatsapp", "email", "city", "source", "notes"] as const;

export async function createCustomer(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const admin = await requireAdmin();
  const values = formToObject(formData, KEYS);
  const parsed = customerSchema.safeParse(values);
  if (!parsed.success) return { error: "Please fix the highlighted fields.", fieldErrors: fieldErrors(parsed.error), values };

  const supabase = await createClient();
  const { data, error } = await supabase.from("customers").insert(parsed.data).select("id").single();
  if (error) return { error: `Could not save: ${error.message}`, values };

  await audit({ actorId: admin.userId, actorType: "admin", action: "customer.create", entity: "customers", entityId: data.id });
  revalidatePath("/admin/customers");
  redirect(`/admin/customers/${data.id}`);
}

export async function updateCustomer(id: string, _prev: ActionState, formData: FormData): Promise<ActionState> {
  const admin = await requireAdmin();
  if (!z.string().uuid().safeParse(id).success) return { error: "Invalid customer." };
  const values = formToObject(formData, KEYS);
  const parsed = customerSchema.safeParse(values);
  if (!parsed.success) return { error: "Please fix the highlighted fields.", fieldErrors: fieldErrors(parsed.error), values };

  const supabase = await createClient();
  const { error } = await supabase.from("customers").update(parsed.data).eq("id", id).is("deleted_at", null);
  if (error) return { error: `Could not save: ${error.message}`, values };

  await audit({ actorId: admin.userId, actorType: "admin", action: "customer.update", entity: "customers", entityId: id, diff: parsed.data });
  revalidatePath(`/admin/customers/${id}`);
  revalidatePath("/admin/customers");
  return { ok: true, values };
}

/** Soft delete. Blocked when the customer has active projects. */
export async function archiveCustomer(id: string): Promise<ActionState> {
  const admin = await requireAdmin();
  if (!z.string().uuid().safeParse(id).success) return { error: "Invalid customer." };
  const supabase = await createClient();

  const { count } = await supabase
    .from("weddings")
    .select("id", { count: "exact", head: true })
    .eq("customer_id", id)
    .is("deleted_at", null)
    .not("status", "in", "(completed,cancelled)");
  if ((count ?? 0) > 0) return { error: "This customer has active projects. Complete or cancel them first." };

  const { error } = await supabase.from("customers").update({ deleted_at: new Date().toISOString() }).eq("id", id);
  if (error) return { error: error.message };
  await audit({ actorId: admin.userId, actorType: "admin", action: "customer.archive", entity: "customers", entityId: id });
  revalidatePath("/admin/customers");
  redirect("/admin/customers");
}
