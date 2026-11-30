"use client";

import { useState, useTransition } from "react";
import { changePassword, saveStudioSettings } from "@/features/settings/actions";
import { Button, Field, inputClass, Notice } from "@/components/admin/ui";

export function StudioForm({ initial }: { initial: { monthly_slots: number; whatsapp_number: string; contact_email: string } }) {
  const [msg, setMsg] = useState<{ tone: "success" | "error"; text: string } | null>(null);
  const [pending, start] = useTransition();
  return (
    <form
      className="space-y-4 p-5"
      onSubmit={(e) => {
        e.preventDefault();
        const fd = new FormData(e.currentTarget);
        start(async () => {
          const r = await saveStudioSettings({ monthly_slots: Number(fd.get("monthly_slots")), whatsapp_number: String(fd.get("whatsapp_number") ?? ""), contact_email: String(fd.get("contact_email") ?? "") });
          setMsg(r.error ? { tone: "error", text: r.error } : { tone: "success", text: "Saved." });
        });
      }}
    >
      <div className="grid gap-4 sm:grid-cols-3">
        <Field label="Projects per month" name="monthly_slots" hint="Your capacity">
          <input id="monthly_slots" name="monthly_slots" type="number" min={0} defaultValue={initial.monthly_slots} className={inputClass} />
        </Field>
        <Field label="Studio WhatsApp" name="whatsapp_number">
          <input id="whatsapp_number" name="whatsapp_number" type="tel" defaultValue={initial.whatsapp_number} className={inputClass} />
        </Field>
        <Field label="Studio email" name="contact_email">
          <input id="contact_email" name="contact_email" type="email" defaultValue={initial.contact_email} className={inputClass} />
        </Field>
      </div>
      {msg && <Notice tone={msg.tone}>{msg.text}</Notice>}
      <Button type="submit" disabled={pending}>{pending ? "Saving…" : "Save"}</Button>
    </form>
  );
}

export function PasswordForm() {
  const [msg, setMsg] = useState<{ tone: "success" | "error"; text: string } | null>(null);
  const [pending, start] = useTransition();
  return (
    <form
      className="space-y-4 p-5"
      onSubmit={(e) => {
        e.preventDefault();
        const form = e.currentTarget;
        const fd = new FormData(form);
        start(async () => {
          const r = await changePassword({ current: fd.get("current"), next: fd.get("next"), confirm: fd.get("confirm") });
          setMsg(r.error ? { tone: "error", text: r.error } : { tone: "success", text: "Password changed." });
          if (r.ok) form.reset();
        });
      }}
    >
      <div className="grid gap-4 sm:grid-cols-3">
        <Field label="Current password" name="current"><input id="current" name="current" type="password" autoComplete="current-password" required className={inputClass} /></Field>
        <Field label="New password" name="next" hint="10+ characters"><input id="next" name="next" type="password" autoComplete="new-password" required minLength={10} className={inputClass} /></Field>
        <Field label="Repeat new password" name="confirm"><input id="confirm" name="confirm" type="password" autoComplete="new-password" required className={inputClass} /></Field>
      </div>
      {msg && <Notice tone={msg.tone}>{msg.text}</Notice>}
      <Button type="submit" disabled={pending}>{pending ? "Changing…" : "Change password"}</Button>
    </form>
  );
}
