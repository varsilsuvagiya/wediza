"use client";

import { useEffect, useRef } from "react";
import { preload } from "react-dom";
import type { TemplateIntroProps } from "../extension";
import { MEENAKARI_ART } from "./art";
import { dateWords } from "./dates";
import { fitNames } from "./fit";
import { Backdrop, Front, Lamp, Names, StagePic, Strings } from "./parts";
import { meenakariCopy } from "./strings";

/** The shared Intro keeps the opening mounted this long after the tap: strings at rest at 4.6 s, veil gone at 4.7 s. */
export const MEENAKARI_OPEN_MS = 4700;
/** From here on the names can be read and the guest can scroll; the rest of the movement goes on around them. */
const FREE_MS = 3000;
/** An impatient double tap on the button must not skip the opening it just started. */
const SKIP_AFTER_MS = 700;

/**
 * The pearl veil. Closed: strings of pearls in the enamel doorway, a garnet plaque with the names, one gold button. After the tap the lamp
 * lights, its light grows into the ivory chamber, the strings part and come to rest behind the columns.
 *
 * It draws the same doorway in the same place as the first screen (parts.tsx, meenakari.css), so when it fades at the end nothing moves.
 * All movement is CSS on `transform` and `opacity`, started by `data-run`; this component only handles the tap, scrolling and skipping.
 */
export function MeenakariIntro({ opening, reduce, groom, bride, isoDate, brideFirst, locale, onOpen }: TemplateIntroProps) {
  // The strings and the belt are CSS pictures. Without this a slow phone fetches them last, after all scripts, and shows an empty doorway.
  for (const name of ["strand-0", "strand-1", "strand-2", "belt"]) preload(`${MEENAKARI_ART}/${name}.avif`, { as: "image", type: "image/avif", fetchPriority: "high" });
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const started = useRef(0);
  const left = useRef(false);
  const c = meenakariCopy(locale);
  const when = dateWords(isoDate, locale);
  const [a, b] = brideFirst ? [bride, groom] : [groom, bride];

  const shell = () => root.current?.closest<HTMLElement>(".w-intro") ?? null;
  /** Unlocks the page. The veil then scrolls with the first screen instead of staying in front of the guest. */
  const free = () => {
    document.documentElement.style.overflow = "";
    shell()?.setAttribute("data-mee-free", "");
  };
  const leave = () => {
    const el = shell();
    if (!el || left.current || performance.now() - started.current < SKIP_AFTER_MS) return;
    left.current = true;
    free();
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
    const timer = window.setTimeout(free, FREE_MS);
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") leave(); };
    document.addEventListener("keydown", key);
    return () => { window.clearTimeout(timer); document.removeEventListener("keydown", key); };
  }, [opening]); // eslint-disable-line react-hooks/exhaustive-deps -- runs when the opening starts

  const running = opening && !reduce;
  return (
    <div ref={root} className="mee mee-stage mee-veil" data-run={running ? "" : undefined} onClick={running ? leave : undefined}>
      <div className="mee-scene">
        <Backdrop />
        <div className="mee-hall" aria-hidden>
          <StagePic upright="hall-m" wide="hall-d" className="mee-hall-art" later />
          <i className="mee-light" />
        </div>
        <Strings />
        <div className="mee-plaque">
          <StagePic upright="plaque" wide="plaque-d" className="mee-plaque-art" sizes="(max-width: 599px) 78.4vw, min(78.4vw, 37vh)" wideSizes="min(79vh, 48vw)" />
          <div className="mee-lines">
            <p className="mee-bless">{c.bless}</p>
            <p className="mee-wed">{c.wed}</p>
            <Names fit={fitNames(a, b)} and={c.and} />
            {when && <p className="mee-date-line">{when.date}</p>}
          </div>
        </div>
        <Front />
        <Lamp still />
        <button ref={button} type="button" className="mee-gold mee-open" onClick={onOpen} disabled={opening} suppressHydrationWarning>
          {c.open}
        </button>
        {/* Runs while the page is still loading: a tap on the button before React is ready is kept, not lost. */}
        <script dangerouslySetInnerHTML={{ __html: `(function(b){b&&b.addEventListener("click",function(){b.dataset.tapped="1"},{once:true})})(document.querySelector(".mee-open"))` }} />
        {running && (
          <button type="button" className="mee-skip" onClick={leave}>
            {c.skip}
          </button>
        )}
      </div>
    </div>
  );
}
