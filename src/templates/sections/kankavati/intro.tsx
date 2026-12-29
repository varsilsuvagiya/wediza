"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import type { TemplateIntroProps } from "../extension";
import { dateWords } from "./dates";
import { fitNames } from "./fit";
import { Letter, Names, Pic } from "./parts";
import { kankavatiCopy } from "./strings";

/** The shared Intro keeps the opening mounted this long after the tap. */
export const KANKAVATI_OPEN_MS = 3400;
/** An impatient double tap on the button must not skip the opening it just started. */
const SKIP_AFTER_MS = 700;

/** Where each grain of rice falls from, when and how it turns. */
const GRAINS = Array.from({ length: 26 }, (_, i) => ({ "--x": (i * 37 + 11) % 100, "--d": (i % 11) / 14, "--turn": ((i * 67) % 29) * 12 - 170 }) as CSSProperties);

/**
 * The invitation as it is first given. Closed: the folded letter on red cloth, tied with the red thread, the names on a small card. The guest
 * taps: the thread unties, the kumkum mark is made, rice falls, the two folds open and the letter of the first screen lies behind.
 * All movement is CSS on `transform`, `opacity` and `filter`, started by `data-run`.
 */
export function KankavatiIntro({ opening, reduce, groom, bride, isoDate, brideFirst, locale, onOpen }: TemplateIntroProps) {
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const started = useRef(0);
  const left = useRef(false);
  const c = kankavatiCopy(locale);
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
    <div ref={root} className="kkv kkv-veil" data-run={running ? "" : undefined} onClick={running ? leave : undefined}>
      <Letter>
        <Pic name="chandlo" className="kkv-mark" eager />
        <div className="kkv-words">
          <p className="kkv-bless">{c.bless}</p>
          <Names fit={fitNames(a, b)} and={c.and} />
          {when && <p className="kkv-day">{when.date}</p>}
        </div>
        <span className="kkv-flap" data-at="left" aria-hidden><Pic name="flap" sizes="(max-width: 699px) 46vw, 270px" eager /></span>
        <span className="kkv-flap" data-at="right" aria-hidden><Pic name="flap" sizes="(max-width: 699px) 46vw, 270px" eager /></span>
        <span className="kkv-tie" data-at="left" aria-hidden />
        <span className="kkv-tie" data-at="right" aria-hidden />
        <span className="kkv-knot" aria-hidden><Pic name="knot" eager /></span>
        <div className="kkv-card">
          <p className="kkv-wed">{c.wed}</p>
          <Names fit={fitNames(a, b)} and={c.and} />
          <button ref={button} type="button" className="kkv-btn kkv-open" onClick={onOpen} disabled={opening} suppressHydrationWarning>
            {c.open}
          </button>
          {/* Runs while the page is still loading: a tap on the button before React is ready is kept, not lost. */}
          <script dangerouslySetInnerHTML={{ __html: `(function(b){b&&b.addEventListener("click",function(){b.dataset.tapped="1"},{once:true})})(document.querySelector(".kkv-open"))` }} />
        </div>
      </Letter>
      {running && (
        <>
          <div className="kkv-rice" aria-hidden>
            {GRAINS.map((vars, i) => (
              <i key={i} style={vars}>
                <Pic name="grain" eager />
              </i>
            ))}
          </div>
          <button type="button" className="kkv-skip" onClick={leave}>
            {c.skip}
          </button>
        </>
      )}
    </div>
  );
}
