"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import type { TemplateIntroProps } from "../extension";
import { dateWords } from "./dates";
import { fitNames } from "./fit";
import { Mandvo, Names, Pic } from "./parts";
import { mandvoCopy } from "./strings";

/** The shared Intro keeps the opening mounted this long after the tap. */
export const MANDVO_OPEN_MS = 3200;
/** An impatient double tap on the button must not skip the opening it just started. */
const SKIP_AFTER_MS = 700;

/** Where each marigold petal falls from, when and how far it drifts. */
const PETALS = Array.from({ length: 18 }, (_, i) => ({ "--x": (i * 41 + 9) % 100, "--d": (i % 9) / 10, "--drift": ((i * 53) % 13) - 6 }) as CSSProperties);

/**
 * The floor before the mandvo is raised. Closed: the morning sky, the rangoli with its kalash, and the names on a card. The guest taps: the
 * posts are planted one by one, the canopy and leaf strings come down, the pots are set, and the first screen shows behind.
 * All movement is CSS on `transform`, `opacity` and `clip-path`, started by `data-run`.
 */
export function MandvoIntro({ opening, reduce, groom, bride, isoDate, brideFirst, locale, onOpen }: TemplateIntroProps) {
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const started = useRef(0);
  const left = useRef(false);
  const c = mandvoCopy(locale);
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
    <div ref={root} className="mdv mdv-veil" data-run={running ? "" : undefined} onClick={running ? leave : undefined}>
      <Mandvo>
        <div className="mdv-words">
          <p className="mdv-bless">{c.bless}</p>
          <p className="mdv-wed">{c.wed}</p>
          <Names fit={fitNames(a, b)} and={c.and} />
          {when && <p className="mdv-day">{when.date}</p>}
          <button ref={button} type="button" className="mdv-btn mdv-open" onClick={onOpen} disabled={opening} suppressHydrationWarning>
            {c.open}
          </button>
          {/* Runs while the page is still loading: a tap on the button before React is ready is kept, not lost. */}
          <script dangerouslySetInnerHTML={{ __html: `(function(b){b&&b.addEventListener("click",function(){b.dataset.tapped="1"},{once:true})})(document.querySelector(".mdv-open"))` }} />
        </div>
      </Mandvo>
      {running && (
        <>
          <div className="mdv-petals" aria-hidden>
            {PETALS.map((vars, i) => (
              <i key={i} style={vars}>
                <Pic name="petal" eager />
              </i>
            ))}
          </div>
          <button type="button" className="mdv-skip" onClick={leave}>
            {c.skip}
          </button>
        </>
      )}
    </div>
  );
}
