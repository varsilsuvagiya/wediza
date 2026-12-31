"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import type { TemplateIntroProps } from "../extension";
import { dateWords } from "./dates";
import { fitNames } from "./fit";
import { Names, Stage } from "./parts";
import { mograCopy } from "./strings";

/** The shared Intro keeps the opening mounted this long after the tap. */
export const MOGRA_OPEN_MS = 3600;
/** An impatient double tap on the button must not skip the opening it just started. */
const SKIP_AFTER_MS = 700;
/** Strings of the curtain, evenly across any screen; a phone shows every second one (the CSS). */
const STRINGS = 37;

/** Each string goes to the edge of its own half, so the curtain gathers without strings crossing. */
const stringStyle = (i: number) => {
  const x = i / (STRINGS - 1);
  return { "--x": x.toFixed(4), "--go": `${(x < 0.5 ? -x : 1 - x).toFixed(4)}`, "--side": x < 0.5 ? -1 : 1, "--drop": (i * 7) % 12, "--shift": (i * 53) % 120 } as CSSProperties;
};

/**
 * A curtain of jasmine strings. Closed: the strings hang across the screen with the names on a small card. The guest taps: the strings swing
 * apart to both sides and the moon rises out of them with the names. All movement is CSS, started by `data-run`.
 */
export function MograIntro({ opening, reduce, groom, bride, isoDate, brideFirst, locale, onOpen }: TemplateIntroProps) {
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const started = useRef(0);
  const left = useRef(false);
  const c = mograCopy(locale);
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
    <div ref={root} className="mgr mgr-veil" data-run={running ? "" : undefined} onClick={running ? leave : undefined}>
      <Stage>
        <div className="mgr-words">
          <p className="mgr-bless">{c.bless}</p>
          <Names fit={fitNames(a, b)} and={c.and} />
          {when && <p className="mgr-day">{when.full}</p>}
          {/* keeps the line of the place, so the names stand where the first screen has them */}
          <p className="mgr-place" aria-hidden>{"\u00a0"}</p>
        </div>
      </Stage>
      <div className="mgr-curtain" aria-hidden>
        {Array.from({ length: STRINGS }, (_, i) => (
          <i key={i} style={stringStyle(i)} />
        ))}
      </div>
      <div className="mgr-card">
        <p className="mgr-wed">{c.wed}</p>
        <Names fit={fitNames(a, b)} and={c.and} />
        <button ref={button} type="button" className="mgr-btn mgr-open" onClick={onOpen} disabled={opening} suppressHydrationWarning>
          {c.open}
        </button>
        {/* Runs while the page is still loading: a tap on the button before React is ready is kept, not lost. */}
        <script dangerouslySetInnerHTML={{ __html: `(function(b){b&&b.addEventListener("click",function(){b.dataset.tapped="1"},{once:true})})(document.querySelector(".mgr-open"))` }} />
      </div>
      {running && (
        <button type="button" className="mgr-skip" onClick={leave}>
          {c.skip}
        </button>
      )}
    </div>
  );
}
