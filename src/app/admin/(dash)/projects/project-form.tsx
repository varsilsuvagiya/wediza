"use client";

import { useActionState } from "react";
import type { ActionState } from "@/features/customers/schema";
import { Button, Field, inputClass, Notice, textareaClass } from "@/components/admin/ui";

type Initial = {
  customer_id?: string;
  package_id?: string | null;
  bride_name?: string | null;
  groom_name?: string | null;
  wedding_date?: string | null;
  city?: string | null;
  delivery_deadline?: string | null;
  primary_language?: string;
  languages?: string[];
  internal_notes?: string | null;
};

const langs = [
  ["gu", "Gujarati"],
  ["hi", "Hindi"],
  ["en", "English"],
] as const;

export function ProjectForm({
  action,
  initial,
  customers,
  packages,
  submitLabel,
  lockCustomer,
}: {
  action: (prev: ActionState, fd: FormData) => Promise<ActionState>;
  initial?: Initial;
  customers: { id: string; full_name: string }[];
  packages: { id: string; name: string }[];
  submitLabel: string;
  lockCustomer?: boolean;
}) {
  const [state, formAction, pending] = useActionState(action, {});
  const v = (k: keyof Initial) => (state.values?.[k] ?? (initial?.[k] as string | null | undefined) ?? "") as string;
  const err = (k: string) => state.fieldErrors?.[k];
  const selectedLangs = initial?.languages ?? ["gu", "en"];

  return (
    <form action={formAction} className="space-y-4 p-5" noValidate>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Customer" name="customer_id" error={err("customer_id")}>
          {lockCustomer ? (
            <>
              <input type="hidden" name="customer_id" value={v("customer_id")} />
              <input readOnly value={customers.find((c) => c.id === v("customer_id"))?.full_name ?? ""} className={`${inputClass} bg-black/[0.02]`} />
            </>
          ) : (
            <select id="customer_id" name="customer_id" defaultValue={v("customer_id")} className={inputClass} aria-invalid={!!err("customer_id")}>
              <option value="">Choose…</option>
              {customers.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.full_name}
                </option>
              ))}
            </select>
          )}
        </Field>
        <Field label="Package" name="package_id" error={err("package_id")}>
          <select id="package_id" name="package_id" defaultValue={v("package_id")} className={inputClass}>
            <option value="">Not decided</option>
            {packages.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Groom" name="groom_name" error={err("groom_name")}>
          <input id="groom_name" name="groom_name" defaultValue={v("groom_name")} className={inputClass} />
        </Field>
        <Field label="Bride" name="bride_name" error={err("bride_name")}>
          <input id="bride_name" name="bride_name" defaultValue={v("bride_name")} className={inputClass} />
        </Field>
        <Field label="Wedding date" name="wedding_date" error={err("wedding_date")}>
          <input id="wedding_date" name="wedding_date" type="date" defaultValue={v("wedding_date")} className={inputClass} />
        </Field>
        <Field label="City" name="city" error={err("city")}>
          <input id="city" name="city" defaultValue={v("city")} className={inputClass} />
        </Field>
        <Field label="Delivery deadline" name="delivery_deadline" error={err("delivery_deadline")}>
          <input id="delivery_deadline" name="delivery_deadline" type="date" defaultValue={v("delivery_deadline")} className={inputClass} />
        </Field>
        <Field label="Primary language" name="primary_language">
          <select id="primary_language" name="primary_language" defaultValue={v("primary_language") || "gu"} className={inputClass}>
            {langs.map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </Field>
      </div>
      <fieldset>
        <legend className="text-sm font-medium">Invitation languages</legend>
        <div className="mt-2 flex gap-4">
          {langs.map(([value, label]) => (
            <label key={value} className="flex items-center gap-2 text-sm">
              <input type="checkbox" name="languages" value={value} defaultChecked={selectedLangs.includes(value)} className="accent-kumkum" />
              {label}
            </label>
          ))}
        </div>
        {err("languages") && <p className="mt-1 text-xs text-red-600">{err("languages")}</p>}
      </fieldset>
      <Field label="Internal notes" name="internal_notes" hint="Only visible to you.">
        <textarea id="internal_notes" name="internal_notes" rows={4} defaultValue={v("internal_notes")} className={textareaClass} />
      </Field>
      {state.error && <Notice tone="error">{state.error}</Notice>}
      {state.ok && <Notice tone="success">Saved.</Notice>}
      <div className="flex justify-end">
        <Button type="submit" disabled={pending}>
          {pending ? "Saving…" : submitLabel}
        </Button>
      </div>
    </form>
  );
}
