"use client";

import type { TemplateIntroProps } from "../extension";
import { ART, Monogram, Petals } from "./art";
import { kesarStrings } from "./strings";

/**
 * Kesar opening: a sage envelope with ivory roses, sealed in ivory wax with the couple's initials, on a sage
 * gradient with blossoms drifting down. Tapping the envelope lifts it away (CSS).
 */
export function KesarIntro({ opening, groom, bride, locale, onOpen }: TemplateIntroProps) {
  const s = kesarStrings[locale] ?? kesarStrings.en;
  return (
    <div className={`wzks-root wzks-gate absolute inset-0 flex flex-col items-center justify-center overflow-hidden px-6 ${opening ? "wzks-gate-opening" : ""}`}>
      <Petals count={12} />
      <span className="wzks-drift left-6 top-6 text-3xl opacity-70" aria-hidden>🌸</span>
      <span className="wzks-drift right-10 top-8 text-2xl opacity-60 [animation-delay:1s]" aria-hidden>🌼</span>
      <span className="wzks-drift bottom-8 left-10 text-3xl opacity-70 [animation-delay:2s]" aria-hidden>🌿</span>
      <span className="wzks-drift bottom-6 right-6 text-3xl opacity-70 [animation-delay:.5s]" aria-hidden>🌿</span>
      <div className="relative z-[11] flex w-full max-w-md flex-col items-center text-center">
        <button type="button" onClick={onOpen} disabled={opening} aria-label={s.open} autoFocus className="wzks-envelope relative">
          {/* eslint-disable-next-line @next/next/no-img-element -- static template artwork */}
          <img src={`${ART}/envelope.webp`} width={560} height={840} alt="" fetchPriority="high" className="h-auto w-[280px] drop-shadow-2xl sm:w-[360px]" />
          <span className="wzks-seal absolute">
            <Monogram groom={groom} bride={bride} className="size-full" />
          </span>
        </button>
        <div className="wzks-gate-text mt-10">
          <p className="wzks-script wzks-gate-title">{s.youreInvited}</p>
          <p className="wzks-gate-hint mt-2">{s.tapEnvelope}</p>
        </div>
      </div>
    </div>
  );
}
