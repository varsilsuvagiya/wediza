"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import type { TemplateIntroProps } from "../extension";
import { dateWords } from "./dates";
import { fitNames } from "./fit";
import { Bowl, Names, Stage } from "./parts";
import { shower } from "./shower";
import { pithiCopy } from "./strings";
import { pithiTheme } from "./theme";

/** The shared Intro keeps the opening mounted this long after the tap. */
export const PITHI_OPEN_MS = 4000;
/** An impatient double tap on the button must not skip the opening it just started. */
const SKIP_AFTER_MS = 700;
const FLAKES = shower();

/**
 * The pithi ceremony begins. Closed: a brass bowl of pithi on a low stool and a small card with the names. The guest taps: the bowl shakes,
 * marigold petals and turmeric shower down, the flower ring blooms and the names appear inside it. All movement is CSS, started by `data-run`.
 */
export function PithiIntro({ opening, reduce, groom, bride, isoDate, brideFirst, locale, onOpen }: TemplateIntroProps) {
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const started = useRef(0);
  const left = useRef(false);
  const c = pithiCopy(locale);
  const when = dateWords(isoDate, locale);
  const [a, b] = brideFirst ? [bride, groom] : [groom, bride];
  const fit = fitNames(a, b, pithiTheme.typography);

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
    <div ref={root} className="pth pth-veil" data-run={running ? "" : undefined} onClick={running ? leave : undefined}>
      <Stage bowl={false}>
        <div className="pth-words">
          <p className="pth-bless">{c.bless}</p>
          <Names fit={fit} and={c.and} />
          {when && <p className="pth-day">{when.date}</p>}
        </div>
        <div className="pth-card">
          <p className="pth-wed">{c.wed}</p>
          <Names fit={fit} and={c.and} />
        </div>
        <button ref={button} type="button" className="pth-open" onClick={onOpen} disabled={opening} suppressHydrationWarning>
          <Bowl eager />
          <span className="pth-btn">{c.open}</span>
        </button>
        {/* Runs while the page is still loading: a tap on the button before React is ready is kept, not lost. */}
        <script dangerouslySetInnerHTML={{ __html: `(function(b){b&&b.addEventListener("click",function(){b.dataset.tapped="1"},{once:true})})(document.querySelector(".pth-open"))` }} />
        <div className="pth-shower" aria-hidden>
          <span className="pth-haze" />
          {FLAKES.map((f, i) => (
            <i key={i} style={{ left: `${f.x}%`, "--d": `${f.delay}s`, "--t": `${f.time}s`, "--end": `${f.end}%`, "--dx": `${f.drift}px` } as CSSProperties}>
              <b className={`pth-flake pth-flake-${f.kind}`} style={{ width: f.size, height: f.size, "--spin": `${f.spin}deg` } as CSSProperties} />
            </i>
          ))}
        </div>
      </Stage>
      {running && (
        <button type="button" className="pth-skip" onClick={leave}>
          {c.skip}
        </button>
      )}
    </div>
  );
}
