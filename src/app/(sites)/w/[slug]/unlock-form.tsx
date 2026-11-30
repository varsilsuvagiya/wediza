"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { unlockSite } from "@/features/site/guest-actions";

export function UnlockForm({ slug, t }: { slug: string; t: { password: string; unlock: string; wrongPassword: string; tooMany: string } }) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  return (
    <form
      className="mt-8 space-y-3"
      onSubmit={(e) => {
        e.preventDefault();
        const password = String(new FormData(e.currentTarget).get("password") ?? "");
        start(async () => {
          const r = await unlockSite(slug, password);
          if (r.ok) router.refresh();
          else setError(r.error === "rate_limited" ? t.tooMany : t.wrongPassword);
        });
      }}
    >
      <input name="password" type="password" required maxLength={100} autoComplete="current-password" className="w-input text-center" placeholder={t.password} aria-label={t.password} aria-invalid={!!error || undefined} />
      <button type="submit" disabled={pending} className="w-btn w-btn-solid w-full justify-center disabled:opacity-60">
        {t.unlock}
      </button>
      {error && (
        <p role="alert" className="text-sm text-[var(--w-accent)]">
          {error}
        </p>
      )}
    </form>
  );
}
