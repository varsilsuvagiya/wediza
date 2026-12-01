"use client";

import type { TemplateIntroProps } from "../extension";
import { PeonyCanvas } from "./peony-canvas";

/** Blush Bloom opening (work in progress: flower test). */
export function PeonyIntro({ opening, groom, bride, onOpen }: TemplateIntroProps) {
  return (
    <div className="absolute inset-0" style={{ background: "radial-gradient(ellipse at 50% 60%, #5a3a48 0%, #2a1a22 70%)" }}>
      <PeonyCanvas mode="intro" className="absolute inset-0" fallback={null} />
      <div className="absolute inset-x-0 bottom-8 text-center text-white">
        <p className="w-display text-3xl">
          {groom} &amp; {bride}
        </p>
        <button type="button" onClick={onOpen} disabled={opening} className="mt-4 rounded-full border border-white/60 px-6 py-2 text-sm">
          Enter
        </button>
      </div>
    </div>
  );
}
