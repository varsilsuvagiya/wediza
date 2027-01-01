"use client";

import { useActionState, useState } from "react";
import { Check, Copy, MessageCircle } from "lucide-react";
import { sendInquiryForm, type SendFormState } from "@/features/inquiries/admin-actions";
import { formForOccasion } from "@/features/inquiries/form-schema";
import { weddingOccasion, type Occasion } from "@/lib/occasions";
import { Button, Field, inputClass, Notice } from "@/components/admin/ui";

export function SendForm({ customerId, whatsapp, occasions }: { customerId: string; whatsapp: string | null; occasions: Occasion[] }) {
  const [state, action, pending] = useActionState<SendFormState, FormData>(sendInquiryForm, {});
  const [showFields, setShowFields] = useState(false);

  const first = occasions[0] ?? weddingOccasion;
  const [slug, setSlug] = useState(first.slug);
  const occasion = occasions.find((o) => o.slug === slug) ?? first;

  if (state.link) return <LinkResult link={state.link} whatsapp={whatsapp} occasion={occasion.name.en} />;

  return (
    // React resets the form after a failed send; the occasion goes back to the first one with it.
    <form action={action} onReset={() => setSlug(first.slug)} className="space-y-4 p-5">
      <input type="hidden" name="customerId" value={customerId} />
      {occasions.length > 1 ? (
        <Field label="Occasion" name="occasion">
          <select id="occasion" name="occasion" value={occasion.slug} onChange={(e) => setSlug(e.target.value)} className={inputClass}>
            {occasions.map((o) => (
              <option key={o.slug} value={o.slug}>
                {o.name.en}
              </option>
            ))}
          </select>
        </Field>
      ) : (
        <input type="hidden" name="occasion" value={occasion.slug} />
      )}
      <div className="grid gap-4 sm:grid-cols-3">
        <Field label="Form language" name="language">
          <select id="language" name="language" defaultValue="gu" className={inputClass}>
            <option value="gu">Gujarati</option>
            <option value="hi">Hindi</option>
            <option value="en">English</option>
          </select>
        </Field>
        <Field label="Link valid for" name="expiresDays">
          <select id="expiresDays" name="expiresDays" defaultValue="14" className={inputClass}>
            {[3, 7, 14, 30, 60].map((d) => (
              <option key={d} value={d}>
                {d} days
              </option>
            ))}
          </select>
        </Field>
        <Field label="Label (optional)" name="label">
          <input id="label" name="label" placeholder={`e.g. ${occasion.name.en} details`} className={inputClass} />
        </Field>
      </div>

      <div>
        <button type="button" onClick={() => setShowFields((s) => !s)} className="text-sm font-medium text-kumkum hover:underline" aria-expanded={showFields}>
          {showFields ? "Hide fields" : "Customise fields"}
        </button>
        {/* Always rendered so default toggles are submitted even when collapsed. Keyed so each occasion starts from its own defaults. */}
        <div key={occasion.slug} className={showFields ? "mt-3 space-y-4" : "hidden"}>
          {formForOccasion(occasion).sections.map((s) => (
            <fieldset key={s.key} className="rounded-lg border border-line">
              <legend className="ml-3 px-1 text-xs font-medium text-fg-muted">{s.title.en}</legend>
              <div className="divide-y divide-line">
                {s.fields.map((f) => (
                  <div key={f.key} className="flex items-center justify-between gap-4 px-3 py-2 text-sm">
                    <label className="flex items-center gap-2">
                      <input type="checkbox" name={`enabled:${f.key}`} defaultChecked={f.enabled} className="accent-kumkum" />
                      {f.label.en}
                    </label>
                    <label className="flex items-center gap-1.5 text-xs text-fg-muted">
                      <input type="checkbox" name={`required:${f.key}`} defaultChecked={f.required} className="accent-kumkum" />
                      Required
                    </label>
                  </div>
                ))}
              </div>
            </fieldset>
          ))}
        </div>
      </div>

      {state.error && <Notice tone="error">{state.error}</Notice>}
      <div className="flex justify-end">
        <Button type="submit" pending={pending}>
          {pending ? "Creating…" : "Create form link"}
        </Button>
      </div>
    </form>
  );
}

export function LinkResult({ link, whatsapp, occasion = "wedding", kind = "form" }: { link: string; whatsapp: string | null; occasion?: string; kind?: "form" | "preview" }) {
  const [copied, setCopied] = useState(false);
  const message =
    kind === "preview"
      ? `Namaste! Your Wediza invitation preview is ready. Please review it here: ${link}`
      : `Namaste! Please fill in your ${occasion.toLowerCase()} details for your Wediza invitation here: ${link}`;
  const wa = `https://wa.me/${whatsapp ? whatsapp.replace(/\D/g, "") : ""}?text=${encodeURIComponent(message)}`;
  return (
    <div className="space-y-3 p-5">
      <Notice tone="success">{kind === "preview" ? "Preview" : "Form"} link created. Copy it now: for security it can&apos;t be shown again (you can generate a new one).</Notice>
      <div className="flex gap-2">
        <input readOnly value={link} className={`${inputClass} font-mono text-xs`} onFocus={(e) => e.currentTarget.select()} aria-label={kind === "preview" ? "Preview link" : "Form link"} />
        <Button
          type="button"
          variant="secondary"
          onClick={async () => {
            await navigator.clipboard.writeText(link);
            setCopied(true);
          }}
        >
          {copied ? <Check className="size-4" /> : <Copy className="size-4" />}
          {copied ? "Copied" : "Copy"}
        </Button>
      </div>
      <a href={wa} target="_blank" rel="noopener noreferrer" className="inline-flex h-9 items-center gap-2 rounded-lg bg-success px-3.5 text-sm font-medium text-white hover:bg-success/90">
        <MessageCircle className="size-4" /> Send on WhatsApp
      </a>
    </div>
  );
}
