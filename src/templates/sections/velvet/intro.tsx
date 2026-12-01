"use client";

import type { TemplateIntroProps } from "../extension";

/** Velvet Maharaja opening (placeholder until the template is built). */
export function VelvetIntro({ opening, groom, bride, onOpen }: TemplateIntroProps) {
  return (
    <div className="absolute inset-0 grid place-items-center bg-[var(--w-bg)] text-center">
      <div>
        <p className="w-display text-4xl">
          {groom} &amp; {bride}
        </p>
        <button type="button" onClick={onOpen} disabled={opening} autoFocus className="w-btn mt-8 px-6">
          Enter
        </button>
      </div>
    </div>
  );
}
