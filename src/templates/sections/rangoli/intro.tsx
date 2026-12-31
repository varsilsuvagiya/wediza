"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import type { TemplateIntroProps } from "../extension";
import { dateWords } from "./dates";
import { fitNames } from "./fit";
import { Names, Stage, Thali } from "./parts";
import { rangoliCopy } from "./strings";
import { rangoliTheme } from "./theme";

/** The shared Intro keeps the opening mounted this long after the tap. */
export const RANGOLI_OPEN_MS = 4400;
/** An impatient double tap on the button must not skip the opening it just started. */
const SKIP_AFTER_MS = 700;
/** The hand that pours each of the four outer rings: its radius on the 390 board and its colour. */
const HANDS = [
  { r: 141, colour: "#e0246b" },
  { r: 154, colour: "#0f8f8a" },
  { r: 173, colour: "#f47a12" },
  { r: 184, colour: "#2456b8" },
];

/**
 * A rangoli is poured. Closed: the stone floor with the chalk dots a rangoli starts from, the names on a round card and the plate of powders.
 * The guest taps: the pale middle spreads, then ring after ring is drawn round it and the names stand inside. All movement is CSS.
 */
export function RangoliIntro({ opening, reduce, groom, bride, isoDate, brideFirst, locale, onOpen }: TemplateIntroProps) {
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const started = useRef(0);
  const left = useRef(false);
  const c = rangoliCopy(locale);
  const when = dateWords(isoDate, locale);
  const [a, b] = brideFirst ? [bride, groom] : [groom, bride];
  const fit = fitNames(a, b, rangoliTheme.typography);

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
    <div ref={root} className="rgl rgl-veil" data-run={running ? "" : undefined} onClick={running ? leave : undefined}>
      <Stage thali={false}>
        <span className="rgl-chalk" aria-hidden />
        <div className="rgl-words">
          <p className="rgl-bless">{c.bless}</p>
          <Names fit={fit} and={c.and} />
          {when && <p className="rgl-day">{when.date}</p>}
        </div>
        <div className="rgl-card">
          <p className="rgl-wed">{c.wed}</p>
          <Names fit={fit} and={c.and} />
        </div>
        <span className="rgl-hands" aria-hidden>
          {HANDS.map((h, i) => (
            <i key={h.r} className={`rgl-hand rgl-hand-${i + 1}`} style={{ "--r": h.r, "--powder": h.colour } as CSSProperties}>
              <b />
            </i>
          ))}
        </span>
        <button ref={button} type="button" className="rgl-open" onClick={onOpen} disabled={opening} suppressHydrationWarning>
          <Thali eager />
          <span className="rgl-btn">{c.open}</span>
        </button>
        {/* Runs while the page is still loading: a tap on the button before React is ready is kept, not lost. */}
        <script dangerouslySetInnerHTML={{ __html: `(function(b){b&&b.addEventListener("click",function(){b.dataset.tapped="1"},{once:true})})(document.querySelector(".rgl-open"))` }} />
      </Stage>
      {running && (
        <button type="button" className="rgl-skip" onClick={leave}>
          {c.skip}
        </button>
      )}
    </div>
  );
}
