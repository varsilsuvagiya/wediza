"use client";

import type { TemplateIntroProps } from "../extension";
import { ART, Marigolds, Monogram } from "./art";
import { vrindavanStrings } from "./strings";

/**
 * Vrindavan opening: a red Pichwai envelope (peacocks, Radha-Krishna) sealed in ivory wax with the couple's
 * initials, on cream paper with marigolds falling. Tapping the envelope lifts it away (CSS).
 */
export function VrindavanIntro({ opening, groom, bride, locale, onOpen }: TemplateIntroProps) {
  const s = vrindavanStrings[locale] ?? vrindavanStrings.en;
  return (
    <div className={`wzv-root wzv-gate absolute inset-0 flex flex-col items-center justify-center overflow-hidden px-6 ${opening ? "wzv-gate-opening" : ""}`}>
      <Marigolds count={10} />
      <div className="relative z-[11] flex w-full max-w-md flex-col items-center text-center">
        <button type="button" onClick={onOpen} disabled={opening} aria-label={s.open} autoFocus className="wzv-envelope relative">
          {/* eslint-disable-next-line @next/next/no-img-element -- static template artwork */}
          <img src={`${ART}/envelope.webp`} width={412} height={485} alt="" fetchPriority="high" className="h-auto w-[240px] drop-shadow-2xl sm:w-[300px]" />
          <span className="wzv-seal absolute">
            <Monogram groom={groom} bride={bride} className="size-full" />
          </span>
        </button>
        <div className="wzv-gate-text mt-10">
          <p className="wzv-script wzv-gate-line">{s.invitedTo}</p>
          <p className="wzv-script wzv-gate-line">{s.wedding(`${groom} & ${bride}`)}</p>
          <p className="wzv-gate-hint mt-2">{s.tapEnvelope}</p>
        </div>
      </div>
    </div>
  );
}
