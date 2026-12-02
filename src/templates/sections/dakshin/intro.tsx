"use client";

import type { TemplateIntroProps } from "../extension";
import { ART, Monogram, Petals } from "./art";
import { dakshinStrings } from "./strings";

/**
 * Dakshin opening: a floral watercolour page with Lord Ganesha above a maroon envelope sealed in ivory wax
 * with the couple's initials. Tapping the envelope tips it open and away (CSS); the shared Intro then fades
 * the overlay out. Reduced motion skips the tilt (CSS). The envelope is the button.
 */
export function DakshinIntro({ opening, groom, bride, locale, onOpen }: TemplateIntroProps) {
  const s = dakshinStrings[locale] ?? dakshinStrings.en;
  return (
    <div className={`wzd-root wzd-gate absolute inset-0 flex flex-col items-center justify-center overflow-hidden px-6 ${opening ? "wzd-gate-opening" : ""}`}>
      <div className="wzd-gate-art absolute inset-0" aria-hidden />
      <span className="wzd-drift absolute top-6 left-6 text-3xl opacity-70" aria-hidden>
        🪷
      </span>
      <span className="wzd-drift absolute bottom-8 left-10 text-3xl opacity-70" style={{ animationDelay: "2s" }} aria-hidden>
        🌿
      </span>
      <Petals count={10} />
      <div className="relative z-[11] flex w-full max-w-md flex-col items-center text-center">
        {/* eslint-disable-next-line @next/next/no-img-element -- static template artwork */}
        <img src={`${ART}/ganesh.webp`} width={256} height={373} alt="" fetchPriority="high" className="wzd-gate-ganesh wzd-ganesh mb-6 h-20 w-auto sm:h-24" />
        <button type="button" onClick={onOpen} disabled={opening} aria-label={s.open} autoFocus className="wzd-envelope group relative">
          {/* eslint-disable-next-line @next/next/no-img-element -- static template artwork */}
          <img src={`${ART}/envelope.webp`} width={298} height={336} alt="" fetchPriority="high" className="h-auto w-[280px] drop-shadow-2xl sm:w-[340px] md:w-[380px]" />
          <span className="absolute inset-0 flex items-center justify-center">
            <Monogram groom={groom} bride={bride} className="wzd-seal-mono size-14 sm:size-16" />
          </span>
        </button>
        <div className="wzd-gate-text mt-10">
          <p className="wzd-cinzel wzd-gate-title">{s.youreInvited}</p>
          <p className="wzd-gate-hint mt-3">{s.tapEnvelope}</p>
        </div>
      </div>
    </div>
  );
}
