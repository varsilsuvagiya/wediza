"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import type { TemplateIntroProps } from "../extension";
import { dateWords } from "./dates";
import { fitNames } from "./fit";
import { Lamp, Names, Pic } from "./parts";
import { aarasCopy } from "./strings";

/** The shared Intro keeps the opening mounted this long after the tap. */
export const AARAS_OPEN_MS = 3500;
/** An impatient double tap on the button must not skip the opening it just started. */
const SKIP_AFTER_MS = 700;

/** Where each petal starts, when it falls and how far it drifts. */
const PETALS = Array.from({ length: 14 }, (_, i) => ({ "--x": (i * 37 + 7) % 100, "--d": (i % 7) / 10, "--drift": ((i * 53) % 11) - 5, "--turn": (i % 2 ? 1 : -1) * (120 + i * 17) }) as CSSProperties);

/**
 * The temple doors of light. Closed: two carved marble doors with a lamp and the names. After the tap the lamp lights, warm light comes
 * through, the doors swing inward and petals fall. Behind the doors is the real first screen of the page, so nothing jumps at the end.
 * All movement is CSS on `transform` and `opacity`, started by `data-run`.
 */
export function AarasIntro({ opening, reduce, groom, bride, isoDate, brideFirst, locale, onOpen }: TemplateIntroProps) {
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const started = useRef(0);
  const left = useRef(false);
  const c = aarasCopy(locale);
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
    <div ref={root} className="aar aar-veil" data-run={running ? "" : undefined} onClick={running ? leave : undefined}>
      <div className="aar-light" aria-hidden />
      <div className="aar-doors" aria-hidden>
        <Pic name="door-l" className="aar-door aar-door-l" eager sizes="(min-aspect-ratio: 23/20) 50vw, 60vh" />
        <Pic name="door-r" className="aar-door aar-door-r" eager sizes="(min-aspect-ratio: 23/20) 50vw, 60vh" />
      </div>
      <div className="aar-front">
        <div className="aar-plaque">
          <p className="aar-bless">{c.bless}</p>
          <p className="aar-wed">{c.wed}</p>
          <Names fit={fitNames(a, b)} and={c.and} />
          {when && <p className="aar-date-line">{when.date}</p>}
        </div>
        <Lamp />
        <button ref={button} type="button" className="aar-btn aar-open" onClick={onOpen} disabled={opening} suppressHydrationWarning>
          {c.open}
        </button>
        {/* Runs while the page is still loading: a tap on the button before React is ready is kept, not lost. */}
        <script dangerouslySetInnerHTML={{ __html: `(function(b){b&&b.addEventListener("click",function(){b.dataset.tapped="1"},{once:true})})(document.querySelector(".aar-open"))` }} />
      </div>
      {running && (
        <>
          <div className="aar-petals" aria-hidden>
            {PETALS.map((vars, i) => (
              <i key={i} style={vars}>
                <Pic name="petal" eager />
              </i>
            ))}
          </div>
          <button type="button" className="aar-skip" onClick={leave}>
            {c.skip}
          </button>
        </>
      )}
    </div>
  );
}
