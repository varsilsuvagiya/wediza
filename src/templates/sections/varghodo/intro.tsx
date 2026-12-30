"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import type { TemplateIntroProps } from "../extension";
import { dateWords } from "./dates";
import { fitNames } from "./fit";
import { Names, Pic, Stage } from "./parts";
import { varghodoCopy } from "./strings";

/** The shared Intro keeps the opening mounted this long after the tap. */
export const VARGHODO_OPEN_MS = 3600;
/** An impatient double tap on the button must not skip the opening it just started. */
const SKIP_AFTER_MS = 700;

/** Where each petal falls from, when and how it turns. */
const PETALS = Array.from({ length: 26 }, (_, i) => ({ "--x": (i * 37 + 11) % 100, "--d": (i % 11) / 14, "--turn": ((i * 67) % 29) * 12 - 170 }) as CSSProperties);

/**
 * The invitation at the gate. Closed: a festive double gate with the names on a small card. The guest taps: the two leaves swing open onto the
 * night street, the procession walks in, petals fall and the names appear. All movement is CSS on `transform` and `opacity`, started by `data-run`.
 */
export function VarghodoIntro({ opening, reduce, groom, bride, isoDate, brideFirst, locale, onOpen }: TemplateIntroProps) {
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const started = useRef(0);
  const left = useRef(false);
  const c = varghodoCopy(locale);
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
    <div ref={root} className="vgd vgd-veil" data-run={running ? "" : undefined} onClick={running ? leave : undefined}>
      <Stage>
        <div className="vgd-words">
          <p className="vgd-bless">{c.bless}</p>
          <Names fit={fitNames(a, b)} and={c.and} />
          {when && <p className="vgd-day">{when.date}</p>}
        </div>
        <span className="vgd-flap" data-at="left" aria-hidden><i /></span>
        <span className="vgd-flap" data-at="right" aria-hidden><i /></span>
        <div className="vgd-card">
          <p className="vgd-wed">{c.wed}</p>
          <Names fit={fitNames(a, b)} and={c.and} />
          <button ref={button} type="button" className="vgd-btn vgd-open" onClick={onOpen} disabled={opening} suppressHydrationWarning>
            {c.open}
          </button>
          {/* Runs while the page is still loading: a tap on the button before React is ready is kept, not lost. */}
          <script dangerouslySetInnerHTML={{ __html: `(function(b){b&&b.addEventListener("click",function(){b.dataset.tapped="1"},{once:true})})(document.querySelector(".vgd-open"))` }} />
        </div>
      </Stage>
      {running && (
        <>
          <div className="vgd-petals" aria-hidden>
            {PETALS.map((vars, i) => (
              <i key={i} style={vars}>
                <Pic name="petal" eager />
              </i>
            ))}
          </div>
          <button type="button" className="vgd-skip" onClick={leave}>
            {c.skip}
          </button>
        </>
      )}
    </div>
  );
}
