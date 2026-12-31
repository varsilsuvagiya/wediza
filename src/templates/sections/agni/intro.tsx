"use client";

import { useEffect, useRef } from "react";
import type { TemplateIntroProps } from "../extension";
import { dateWords } from "./dates";
import { fitNames } from "./fit";
import { Fire, Names, Stage } from "./parts";
import { agniCopy } from "./strings";
import { agniTheme } from "./theme";

/** The shared Intro keeps the opening mounted this long after the tap. */
export const AGNI_OPEN_MS = 4200;
/** An impatient double tap on the button must not skip the opening it just started. */
const SKIP_AFTER_MS = 700;

/**
 * The fire is lit. Closed: a brass havan kund with wood laid in it, waiting. The guest taps: the flame rises, seven sparks climb out of it
 * one after another and settle in an arc, and the names appear above them. All movement is CSS, started by `data-run`.
 */
export function AgniIntro({ opening, reduce, groom, bride, isoDate, brideFirst, locale, onOpen }: TemplateIntroProps) {
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const started = useRef(0);
  const left = useRef(false);
  const c = agniCopy(locale);
  const when = dateWords(isoDate, locale);
  const [a, b] = brideFirst ? [bride, groom] : [groom, bride];
  const fit = fitNames(a, b, agniTheme.typography);

  const shell = () => root.current?.closest<HTMLElement>(".w-intro") ?? null;
  const leave = () => {
    const el = shell();
    if (!el || left.current || performance.now() - started.current < SKIP_AFTER_MS) return;
    left.current = true;
    document.documentElement.style.overflow = "";
    el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 400, easing: "ease-out", fill: "forwards" }).onfinish = () => { el.style.visibility = "hidden"; };
  };

  // the button already worked before this script arrived: the small script below remembers the tap
  useEffect(() => {
    if (button.current?.dataset.tapped) onOpen();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps -- once, after loading

  useEffect(() => {
    if (!opening) return;
    started.current = performance.now();
    window.scrollTo(0, 0);
    if (reduce) {
      // one soft fade; done here because the site switches CSS transitions off for these guests
      shell()?.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 350, fill: "forwards" });
      return;
    }
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") leave(); };
    document.addEventListener("keydown", key);
    return () => document.removeEventListener("keydown", key);
  }, [opening]); // eslint-disable-line react-hooks/exhaustive-deps -- runs when the opening starts

  const running = opening && !reduce;
  return (
    <div ref={root} className="agn agn-veil" data-run={running ? "" : undefined} onClick={running ? leave : undefined}>
      <Stage fire={false}>
        <div className="agn-words">
          <p className="agn-bless">{c.bless}</p>
          <Names fit={fit} and={c.and} />
          {when && <p className="agn-day">{when.date}</p>}
        </div>
        <div className="agn-wait">
          <p className="agn-wait-bless">{c.bless}</p>
          <p className="agn-wait-line">{c.light}</p>
        </div>
        <button ref={button} type="button" className="agn-open" onClick={onOpen} disabled={opening} suppressHydrationWarning>
          {/* the flame is always in the markup, hidden until the tap, so server and browser draw the same */}
          <Fire eager />
          <span className="agn-btn">{c.open}</span>
        </button>
        {/* Runs while the page is still loading: a tap on the button before React is ready is kept, not lost. */}
        <script dangerouslySetInnerHTML={{ __html: `(function(b){b&&b.addEventListener("click",function(){b.dataset.tapped="1"},{once:true})})(document.querySelector(".agn-open"))` }} />
      </Stage>
      {running && (
        <button type="button" className="agn-skip" onClick={leave}>
          {c.skip}
        </button>
      )}
    </div>
  );
}
