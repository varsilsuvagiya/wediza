"use client";

import { useEffect, useRef } from "react";
import type { TemplateIntroProps } from "../extension";
import { dateWords } from "./dates";
import { fitNames } from "./fit";
import { Names, Stage } from "./parts";
import { mameruCopy } from "./strings";

/** The shared Intro keeps the opening mounted this long after the tap. */
export const MAMERU_OPEN_MS = 3500;
/** An impatient double tap on the button must not skip the opening it just started. */
const SKIP_AFTER_MS = 700;

/**
 * The gifts as they arrive. Closed: the latched trunk on the runner and the names on a small card. The guest taps: the latch drops, the lid
 * lifts, the silks rise, a pair of bangles rolls out to each side and the names appear. All movement is CSS on `transform` and `opacity`,
 * started by `data-run`.
 */
export function MameruIntro({ opening, reduce, groom, bride, isoDate, brideFirst, locale, onOpen }: TemplateIntroProps) {
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const started = useRef(0);
  const left = useRef(false);
  const c = mameruCopy(locale);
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
    <div ref={root} className="mmr mmr-veil" data-run={running ? "" : undefined} onClick={running ? leave : undefined}>
      <Stage>
        <div className="mmr-words">
          <p className="mmr-bless">{c.bless}</p>
          <Names fit={fitNames(a, b)} and={c.and} />
          {when && <p className="mmr-day">{when.date}</p>}
        </div>
        <div className="mmr-card">
          <p className="mmr-wed">{c.wed}</p>
          <Names fit={fitNames(a, b)} and={c.and} />
          <button ref={button} type="button" className="mmr-btn mmr-open" onClick={onOpen} disabled={opening} suppressHydrationWarning>
            {c.open}
          </button>
          {/* Runs while the page is still loading: a tap on the button before React is ready is kept, not lost. */}
          <script dangerouslySetInnerHTML={{ __html: `(function(b){b&&b.addEventListener("click",function(){b.dataset.tapped="1"},{once:true})})(document.querySelector(".mmr-open"))` }} />
        </div>
      </Stage>
      {running && (
        <button type="button" className="mmr-skip" onClick={leave}>
          {c.skip}
        </button>
      )}
    </div>
  );
}
