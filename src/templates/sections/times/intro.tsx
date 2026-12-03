"use client";

import { useEffect, useState } from "react";
import type { TemplateIntroProps } from "../extension";
import { sfx } from "../dsi/audio";
import { fill, timesCopy } from "./strings";

/** The paper fades out in 0.8s once the guest has chosen to read it; the shared Intro keeps the opening on screen for this long. */
export const TIMES_OPEN_MS = 800;

/**
 * The Shaadi Times opening: a flash and "EXTRA! EXTRA!", a small newspaper spins in with the headline, and after 2.6 seconds
 * the "read all about it" button appears. Ported from the inline gate script of the original template.
 */
export function TimesIntro({ opening, groom, bride, locale, onOpen }: TemplateIntroProps) {
  const c = timesCopy[locale] ?? timesCopy.en;
  const [spin, setSpin] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const raf = requestAnimationFrame(() => setSpin(true));
    const t = window.setTimeout(() => setReady(true), 2600);
    return () => { cancelAnimationFrame(raf); window.clearTimeout(t); };
  }, []);

  const names = { groom, bride };
  return (
    <div className={`gate${spin ? " spin" : ""}${ready ? " ready" : ""}${opening ? " gone" : ""}`} id="gate">
      <div className="flash" />
      <div className="extra">{c.gateExtra}</div>
      <div className="mini" aria-hidden="true">
        <div className="m1">{c.masthead}</div>
        <div className="m2">{fill(c.gateHeadline, names)}</div>
        <div className="m3">{c.gateSub}</div>
        <div className="m4"><i /><i /><i /><i /><i /><i /></div>
      </div>
      <div className="readbtn">
        <button className="btn" id="read" type="button" disabled={opening} onClick={() => { sfx("whoosh"); onOpen(); }}>{c.gateButton}</button>
      </div>
      <button className="kit-skip" id="skip" type="button" style={{ color: "#F2EBDA" }} onClick={onOpen}>{c.gateSkip}</button>
    </div>
  );
}
