"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import type { TemplateIntroProps } from "../extension";
import { dateWords } from "./dates";
import { fitNames } from "./fit";
import { Fire, Heaps, Names, Pic } from "./parts";
import { saptapadiCopy } from "./strings";

/** The shared Intro keeps the opening mounted this long after the tap. */
export const SAPTAPADI_OPEN_MS = 3200;
/** An impatient double tap on the button must not skip the opening it just started. */
const SKIP_AFTER_MS = 700;

/** Where each spark starts above the fire, when it rises and how far it drifts. */
const SPARKS = Array.from({ length: 14 }, (_, i) => ({ "--x": (i * 37 + 7) % 60, "--d": (i % 7) / 10, "--drift": ((i * 53) % 11) - 5 }) as CSSProperties);

/**
 * The fire before it is lit. Closed: the night sky, the names on an ivory panel, the altar and seven dim heaps of rice. The guest taps:
 * the flame rises, the heaps light one by one, and the mandap of the first screen shows behind.
 * All movement is CSS on `transform`, `opacity` and `filter`, started by `data-run`.
 */
export function SaptapadiIntro({ opening, reduce, groom, bride, isoDate, brideFirst, locale, onOpen }: TemplateIntroProps) {
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const started = useRef(0);
  const left = useRef(false);
  const c = saptapadiCopy(locale);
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
    <div ref={root} className="spt spt-veil" data-run={running ? "" : undefined} onClick={running ? leave : undefined}>
      <div className="spt-front">
        <div className="spt-plaque">
          <p className="spt-bless">{c.bless}</p>
          <p className="spt-wed">{c.wed}</p>
          <Names fit={fitNames(a, b)} and={c.and} />
          {when && <p className="spt-date-line">{when.date}</p>}
        </div>
        <button ref={button} type="button" className="spt-btn spt-open" onClick={onOpen} disabled={opening} suppressHydrationWarning>
          {c.open}
        </button>
        {/* Runs while the page is still loading: a tap on the button before React is ready is kept, not lost. */}
        <script dangerouslySetInnerHTML={{ __html: `(function(b){b&&b.addEventListener("click",function(){b.dataset.tapped="1"},{once:true})})(document.querySelector(".spt-open"))` }} />
        <div className="spt-altar">
          {running && (
            <div className="spt-sparks" aria-hidden>
              {SPARKS.map((vars, i) => (
                <i key={i} style={vars}>
                  <Pic name="spark" eager />
                </i>
              ))}
            </div>
          )}
          <Fire />
          <Heaps />
        </div>
      </div>
      {running && (
        <button type="button" className="spt-skip" onClick={leave}>
          {c.skip}
        </button>
      )}
    </div>
  );
}
