"use client";

import { useEffect, useRef } from "react";
import type { TemplateIntroProps } from "../extension";
import { dateWords } from "./dates";
import { fitNames } from "./fit";
import { Chakla, Names, Stage } from "./parts";
import { abhlaCopy } from "./strings";

/** The shared Intro keeps the opening mounted this long after the tap. */
export const ABHLA_OPEN_MS = 3800;
/** An impatient double tap on the button must not skip the opening it just started. */
const SKIP_AFTER_MS = 700;

/**
 * Two embroidered curtains with half a mirror medallion each. The guest taps: the mirrors glint, the curtains part and the first screen with
 * the names stands behind them. All movement is CSS, started by `data-run`.
 */
export function AbhlaIntro({ opening, reduce, groom, bride, isoDate, brideFirst, locale, onOpen }: TemplateIntroProps) {
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const started = useRef(0);
  const left = useRef(false);
  const c = abhlaCopy(locale);
  const when = dateWords(isoDate, locale);
  const [a, b] = brideFirst ? [bride, groom] : [groom, bride];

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
    <div ref={root} className="abh abh-veil" data-run={running ? "" : undefined} onClick={running ? leave : undefined}>
      <Stage>
        <div className="abh-words">
          <p className="abh-bless">{c.bless}</p>
          <Names fit={fitNames(a, b)} and={c.and} />
          {when && <p className="abh-day">{when.date}</p>}
        </div>
        <div className="abh-foot">{when && <p className="abh-weekday">{when.weekday}</p>}</div>
      </Stage>
      {["left", "right"].map((side) => (
        <div key={side} className={`abh-curtain abh-curtain-${side}`} aria-hidden>
          <Chakla />
          <i className="abh-hem" />
        </div>
      ))}
      <div className="abh-card">
        <p className="abh-wed">{c.wed}</p>
        <Names fit={fitNames(a, b)} and={c.and} />
      </div>
      <div className="abh-tap">
        <button ref={button} type="button" className="abh-btn abh-open" onClick={onOpen} disabled={opening} suppressHydrationWarning>
          {c.open}
        </button>
        {/* Runs while the page is still loading: a tap on the button before React is ready is kept, not lost. */}
        <script dangerouslySetInnerHTML={{ __html: `(function(b){b&&b.addEventListener("click",function(){b.dataset.tapped="1"},{once:true})})(document.querySelector(".abh-open"))` }} />
      </div>
      {running && (
        <button type="button" className="abh-skip" onClick={leave}>
          {c.skip}
        </button>
      )}
    </div>
  );
}
