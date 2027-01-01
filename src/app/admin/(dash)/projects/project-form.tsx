"use client";

import { useActionState, useState } from "react";
import type { ActionState } from "@/features/customers/schema";
import { DEFAULT_OCCASION, weddingOccasion, type Occasion } from "@/lib/occasions";
import { Button, Field, inputClass, Notice, textareaClass } from "@/components/admin/ui";

type Initial = {
  customer_id?: string;
  occasion?: string;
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
  occasions,
  submitLabel,
  lockCustomer,
}: {
  action: (prev: ActionState, fd: FormData) => Promise<ActionState>;
  initial?: Initial;
  customers: { id: string; full_name: string }[];
  /** `occasions` null: offered for every occasion. */
  packages: { id: string; name: string; occasions: string[] | null }[];
  occasions: Occasion[];
  submitLabel: string;
  lockCustomer?: boolean;
}) {
  const [state, formAction, pending] = useActionState(action, {});
  const v = (k: keyof Initial) => (state.values?.[k] ?? (initial?.[k] as string | null | undefined) ?? "") as string;
  const err = (k: string) => state.fieldErrors?.[k];
  // Active occasions, plus the one the project already has.
  const choices = occasions.filter((o) => o.status === "active" || o.slug === initial?.occasion);
  const savedOccasion = v("occasion") || (choices.find((o) => o.slug === DEFAULT_OCCASION) ?? choices[0] ?? weddingOccasion).slug;
  const [slug, setSlug] = useState(savedOccasion);
  const occasion = choices.find((o) => o.slug === slug) ?? weddingOccasion;
  const second = occasion.people[1];
  const offeredPackages = packages.filter((p) => !p.occasions || p.occasions.includes(slug) || p.id === v("package_id"));
  const selectedLangs = initial?.languages ?? ["gu", "en"];

  return (
    <form action={formAction} className="space-y-4 p-5" noValidate>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Customer" name="customer_id" error={err("customer_id")}>
          {lockCustomer ? (
            <>
              <input type="hidden" name="customer_id" value={v("customer_id")} />
              <input readOnly value={customers.find((c) => c.id === v("customer_id"))?.full_name ?? ""} className={`${inputClass} bg-surface-2`} />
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
        {choices.length > 1 ? (
          <Field label="Occasion" name="occasion" error={err("occasion")}>
            {/* The key re-applies the submitted value: React resets the form after the action. */}
            <select key={savedOccasion} id="occasion" name="occasion" defaultValue={savedOccasion} onChange={(e) => setSlug(e.target.value)} className={inputClass} aria-invalid={!!err("occasion")}>
              {choices.map((o) => (
                <option key={o.slug} value={o.slug}>
                  {o.name.en}
                </option>
              ))}
            </select>
          </Field>
        ) : (
          <input type="hidden" name="occasion" value={slug} />
        )}
        <Field label="Package" name="package_id" error={err("package_id")}>
          <select key={v("package_id")} id="package_id" name="package_id" defaultValue={v("package_id")} className={inputClass}>
            <option value="">Not decided</option>
            {offeredPackages.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
        </Field>
        <Field label={occasion.people[0].en} name="groom_name" error={err("groom_name")} hint={!second && v("bride_name") ? `The second name “${v("bride_name")}” stays stored.` : undefined}>
          <input id="groom_name" name="groom_name" defaultValue={v("groom_name")} className={inputClass} />
        </Field>
        {/* Hidden, not removed, for a one-person occasion: the stored name is submitted unchanged. */}
        <Field label={second?.en ?? "Second name"} name="bride_name" error={err("bride_name")} className={second ? undefined : "hidden"}>
          <input id="bride_name" name="bride_name" defaultValue={v("bride_name")} className={inputClass} />
        </Field>
        <Field label={occasion.date_label.en} name="wedding_date" error={err("wedding_date")}>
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
        {err("languages") && <p className="mt-1 text-xs text-danger">{err("languages")}</p>}
      </fieldset>
      <Field label="Internal notes" name="internal_notes" hint="Only visible to you.">
        <textarea id="internal_notes" name="internal_notes" rows={4} defaultValue={v("internal_notes")} className={textareaClass} />
      </Field>
      {state.error && <Notice tone="error">{state.error}</Notice>}
      {state.ok && <Notice tone="success">Saved.</Notice>}
      <div className="flex justify-end">
        <Button type="submit" pending={pending}>
          {pending ? "Saving…" : submitLabel}
        </Button>
      </div>
    </form>
  );
}
