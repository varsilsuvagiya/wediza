"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import type { TemplateIntroProps } from "../extension";
import { dateWords } from "./dates";
import { fitNames } from "./fit";
import { Names, Pic, Stage } from "./parts";
import { patangCopy } from "./strings";
import { patangTheme } from "./theme";

/** The shared Intro keeps the opening mounted this long after the tap. */
export const PATANG_OPEN_MS = 3600;
/** An impatient double tap on the button must not skip the opening it just started. */
const SKIP_AFTER_MS = 700;

/** The other kites that go up with the two that carry the names: where, how big, when. */
const FLYERS = [
  { kite: "kite-yellow", x: 8, w: 58, d: 0.35, t: 2.6, dx: 40, turn: -18 },
  { kite: "kite-pink", x: 74, w: 66, d: 0.15, t: 2.4, dx: -30, turn: 16 },
  { kite: "kite-green", x: 38, w: 40, d: 0.8, t: 2.3, dx: -50, turn: -10 },
  { kite: "kite-violet", x: 58, w: 46, d: 0.55, t: 2.7, dx: 46, turn: 22 },
  { kite: "kite-red", x: 22, w: 34, d: 1.05, t: 2.1, dx: -18, turn: 12 },
  { kite: "kite-teal", x: 86, w: 36, d: 0.95, t: 2.2, dx: 20, turn: -22 },
] as const;

/**
 * Uttarayan morning. Closed: two kites rest low over the rooftops with the names hanging under them. The guest taps: the kites lift off and
 * carry the names up into the sky, others following. All movement is CSS, started by `data-run`; the end of it is exactly the first screen.
 */
export function PatangIntro({ opening, reduce, groom, bride, isoDate, brideFirst, locale, onOpen }: TemplateIntroProps) {
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const started = useRef(0);
  const left = useRef(false);
  const c = patangCopy(locale);
  const when = dateWords(isoDate, locale);
  const [a, b] = brideFirst ? [bride, groom] : [groom, bride];
  const fit = fitNames(a, b, patangTheme.typography);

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
    }
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") leave(); };
    document.addEventListener("keydown", key);
    return () => document.removeEventListener("keydown", key);
  }, [opening]); // eslint-disable-line react-hooks/exhaustive-deps -- runs when the opening starts

  // the same markup whatever the motion setting is: the stylesheet keeps everything still for those guests
  return (
    <div ref={root} className="ptg ptg-veil" data-run={opening ? "" : undefined} onClick={opening ? leave : undefined}>
      <Stage
        marks={[a, b]}
        words={
          <>
            <p className="ptg-bless">{c.bless}</p>
            <Names fit={fit} and={c.and} />
            {when && <p className="ptg-day">{when.date}</p>}
          </>
        }
      >
        <div className="ptg-flyers" aria-hidden>
          {FLYERS.map((f) => (
            <span key={f.kite} style={{ left: `${f.x}%`, width: f.w, "--d": `${f.d}s`, "--t": `${f.t}s`, "--dx": `${f.dx}px`, "--turn": `${f.turn}deg` } as CSSProperties}>
              <Pic name={f.kite} sizes="66px" eager />
            </span>
          ))}
        </div>
        <button ref={button} type="button" className="ptg-open" onClick={onOpen} disabled={opening} suppressHydrationWarning>
          {c.open}
        </button>
        {/* Runs while the page is still loading: a tap on the button before React is ready is kept, not lost. */}
        <script dangerouslySetInnerHTML={{ __html: `(function(b){b&&b.addEventListener("click",function(){b.dataset.tapped="1"},{once:true})})(document.querySelector(".ptg-open"))` }} />
      </Stage>
      {opening && (
        <button type="button" className="ptg-skip" onClick={leave}>
          {c.skip}
        </button>
      )}
    </div>
  );
}
