"use server";

import { withLogging, diffRecords } from "@/lib/log";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { sql, dbError } from "@/lib/db/sql";
import { audit } from "@/lib/audit";
import { customerSchema, fieldErrors, formToObject, type ActionState } from "./schema";

const KEYS = ["full_name", "phone", "whatsapp", "email", "city", "source", "notes"] as const;

export const createCustomer = withLogging("action.customers.createCustomer", async function createCustomer(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const admin = await requireAdmin();
  const values = formToObject(formData, KEYS);
  const parsed = customerSchema.safeParse(values);
  if (!parsed.success) return { error: "Please fix the highlighted fields.", fieldErrors: fieldErrors(parsed.error), values };

  let data: { id: string };
  try {
    [data] = await sql<{ id: string }[]>`insert into customers ${sql(parsed.data)} returning id`;
  } catch (e) {
    return { error: `Could not save: ${dbError(e)}`, values };
  }

  await audit({ actorId: admin.userId, actorType: "admin", action: "customer.create", entity: "customers", entityId: data.id });
  revalidatePath("/admin/customers");
  redirect(`/admin/customers/${data.id}`);
});

export const updateCustomer = withLogging("action.customers.updateCustomer", async function updateCustomer(id: string, _prev: ActionState, formData: FormData): Promise<ActionState> {
  const admin = await requireAdmin();
  if (!z.string().uuid().safeParse(id).success) return { error: "Invalid customer." };
  const values = formToObject(formData, KEYS);
  const parsed = customerSchema.safeParse(values);
  if (!parsed.success) return { error: "Please fix the highlighted fields.", fieldErrors: fieldErrors(parsed.error), values };

  let before: Record<string, unknown> | undefined;
  try {
    [before] = await sql`select ${sql(Object.keys(parsed.data))} from customers where id = ${id}`;
    await sql`update customers set ${sql(parsed.data)} where id = ${id} and deleted_at is null`;
  } catch (e) {
    return { error: `Could not save: ${dbError(e)}`, values };
  }

  await audit({ actorId: admin.userId, actorType: "admin", action: "customer.update", entity: "customers", entityId: id, diff: { changes: diffRecords(before, parsed.data, Object.keys(parsed.data)) } });
  revalidatePath(`/admin/customers/${id}`);
  revalidatePath("/admin/customers");
  return { ok: true, values };
});

/** Soft delete. Blocked when the customer has active projects. */
export const archiveCustomer = withLogging("action.customers.archiveCustomer", async function archiveCustomer(id: string): Promise<ActionState> {
  const admin = await requireAdmin();
  if (!z.string().uuid().safeParse(id).success) return { error: "Invalid customer." };
  const [{ count }] = await sql<{ count: number }[]>`
    select count(*)::int as count from weddings
    where customer_id = ${id} and deleted_at is null and status::text not in ('completed', 'cancelled')`;
  if (count > 0) return { error: "This customer has active projects. Complete or cancel them first." };

  try {
    await sql`update customers set deleted_at = now() where id = ${id}`;
  } catch (e) {
    return { error: dbError(e) };
  }
  await audit({ actorId: admin.userId, actorType: "admin", action: "customer.archive", entity: "customers", entityId: id });
  revalidatePath("/admin/customers");
  redirect("/admin/customers");
});
