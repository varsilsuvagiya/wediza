"use client";

import { useActionState } from "react";
import type { ActionState } from "@/features/customers/schema";
import { Button, Field, inputClass, Notice, textareaClass } from "@/components/admin/ui";

type Values = Partial<Record<"full_name" | "phone" | "whatsapp" | "email" | "city" | "source" | "notes", string | null>>;

export function CustomerForm({
  action,
  initial,
  submitLabel,
}: {
  action: (prev: ActionState, formData: FormData) => Promise<ActionState>;
  initial?: Values;
  submitLabel: string;
}) {
  const [state, formAction, pending] = useActionState(action, {});
  const v = (k: keyof Values) => state.values?.[k] ?? initial?.[k] ?? "";
  const err = (k: string) => state.fieldErrors?.[k];
  const aria = (k: string) => (err(k) ? { "aria-invalid": true, "aria-describedby": `${k}-error` } : {});

  return (
    <form action={formAction} className="space-y-4 p-5" noValidate>
      <Field label="Name" name="full_name" error={err("full_name")} hint="Family or contact name, e.g. Patel family">
        <input id="full_name" name="full_name" required defaultValue={v("full_name")} className={inputClass} {...aria("full_name")} />
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Phone" name="phone" error={err("phone")} hint="10-digit numbers default to +91">
          <input id="phone" name="phone" type="tel" inputMode="tel" defaultValue={v("phone")} className={inputClass} {...aria("phone")} />
        </Field>
        <Field label="WhatsApp" name="whatsapp" error={err("whatsapp")}>
          <input id="whatsapp" name="whatsapp" type="tel" inputMode="tel" defaultValue={v("whatsapp")} className={inputClass} {...aria("whatsapp")} />
        </Field>
        <Field label="Email" name="email" error={err("email")}>
          <input id="email" name="email" type="email" defaultValue={v("email")} className={inputClass} {...aria("email")} />
        </Field>
        <Field label="City" name="city" error={err("city")}>
          <input id="city" name="city" defaultValue={v("city")} className={inputClass} />
        </Field>
      </div>
      <Field label="Source" name="source" hint="How they found you: Instagram, referral, WhatsApp…">
        <input id="source" name="source" defaultValue={v("source")} className={inputClass} />
      </Field>
      <Field label="Notes" name="notes">
        <textarea id="notes" name="notes" rows={3} defaultValue={v("notes")} className={textareaClass} />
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
