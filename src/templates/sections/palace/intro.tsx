"use client";

import type { TemplateIntroProps } from "../extension";
import { dateShort, initial, palaceStrings } from "./strings";

/** The doors take 2.2s to swing; the shared Intro keeps the opening on screen for this long. */
export const PALACE_OPEN_MS = 2200;

/**
 * Royal Palace opening: two arched palace doors with the couple's monogram, names and date between them.
 * Tapping the button swings the doors open (CSS) onto the hero photo.
 */
export function PalaceIntro({ opening, groom, bride, isoDate, locale, onOpen }: TemplateIntroProps) {
  const s = palaceStrings[locale] ?? palaceStrings.en;
  return (
    <div className={opening ? "gate open gone" : "gate"}>
      <div className="door l" />
      <div className="door r" />
      <div className="gate-in">
        <div className="mono">
          {initial(groom)}
          <span>&amp;</span>
          {initial(bride)}
        </div>
        <small>{s.gateKicker}</small>
        <h1>
          {groom} &amp; {bride}
        </h1>
        <div className="date">{isoDate ? dateShort(isoDate) : ""}</div>
        <button className="enter" type="button" onClick={onOpen} disabled={opening} autoFocus>
          {s.gateButton}
        </button>
        <div className="hint">{s.gateHint}</div>
      </div>
    </div>
  );
}
