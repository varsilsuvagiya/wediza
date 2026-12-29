"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import type { TemplateIntroProps } from "../extension";
import { dateWords } from "./dates";
import { fitNames } from "./fit";
import { src, srcSet, type ArtName } from "./art";
import { Names, Pic } from "./parts";
import { gharcholuCopy } from "./strings";

/** The shared Intro keeps the opening mounted this long after the tap. */
export const GHARCHOLU_OPEN_MS = 3200;
/** An impatient double tap on the button must not skip the opening it just started. */
const SKIP_AFTER_MS = 700;

/** The cloth opens in this many rows, one after the other. */
const ROWS = Array.from({ length: 8 }, (_, i) => i);
/** A drag this far down counts as pulling the cloth. */
const PULL_PX = 60;
/** Where each light dot starts, when it falls and how far it drifts. */
const DOTS = Array.from({ length: 16 }, (_, i) => ({ "--x": (i * 37 + 7) % 100, "--y": (i * 23 + 5) % 70, "--d": (i % 8) / 10, "--drift": ((i * 53) % 11) - 5 }) as CSSProperties);

/**
 * The tied cloth. Closed: vermilion silk tied all over, with the names on an ivory panel. The guest pulls it down or taps the button: the
 * ties pop open row by row, leaving light dots, and the sari of the first screen shows behind, so nothing jumps at the end.
 * All movement is CSS on `transform` and `opacity`, started by `data-run`.
 */
export function GharcholuIntro({ opening, reduce, groom, bride, isoDate, brideFirst, locale, onOpen }: TemplateIntroProps) {
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const started = useRef(0);
  const left = useRef(false);
  const c = gharcholuCopy(locale);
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
  const from = useRef<number | null>(null);
  const pull = (dy: number) => root.current?.style.setProperty("--pull", `${Math.max(0, Math.min(dy * 0.3, 36))}px`);
  return (
    <div
      ref={root}
      className="gha gha-veil"
      data-run={running ? "" : undefined}
      onClick={running ? leave : undefined}
      onPointerDown={opening ? undefined : (e) => { from.current = e.clientY; }}
      onPointerMove={opening ? undefined : (e) => { if (from.current !== null) pull(e.clientY - from.current); }}
      onPointerUp={opening ? undefined : (e) => { const start = from.current; from.current = null; pull(0); if (start !== null && e.clientY - start > PULL_PX) onOpen(); }}
      onPointerCancel={() => { from.current = null; pull(0); }}
    >
      <div className="gha-under" aria-hidden>
        <Silk kind="dots" />
      </div>
      <div className="gha-cloth" aria-hidden>
        {ROWS.map((i) => (
          <div key={i} className="gha-row" style={{ "--i": i } as CSSProperties}>
            <Silk kind="cloth" />
          </div>
        ))}
      </div>
      <div className="gha-front">
        <div className="gha-plaque">
          <p className="gha-bless">{c.bless}</p>
          <p className="gha-wed">{c.wed}</p>
          <Names fit={fitNames(a, b)} and={c.and} />
          {when && <p className="gha-date-line">{when.date}</p>}
        </div>
        <button ref={button} type="button" className="gha-btn gha-open" onClick={onOpen} disabled={opening} suppressHydrationWarning>
          {c.open}
        </button>
        <p className="gha-hint">{c.pull}</p>
        {/* Runs while the page is still loading: a tap on the button before React is ready is kept, not lost. */}
        <script dangerouslySetInnerHTML={{ __html: `(function(b){b&&b.addEventListener("click",function(){b.dataset.tapped="1"},{once:true})})(document.querySelector(".gha-open"))` }} />
      </div>
      {running && (
        <>
          <div className="gha-petals" aria-hidden>
            {DOTS.map((vars, i) => (
              <i key={i} style={vars}>
                <Pic name="tie" eager />
              </i>
            ))}
          </div>
          <button type="button" className="gha-skip" onClick={leave}>
            {c.skip}
          </button>
        </>
      )}
    </div>
  );
}

/** A full-screen silk, tall or wide as the screen asks. */
function Silk({ kind }: { kind: "cloth" | "dots" }) {
  const m: ArtName = `${kind}-m`, d: ArtName = `${kind}-d`, wide = "(min-aspect-ratio: 23/20)";
  return (
    <picture>
      <source media={wide} type="image/avif" srcSet={srcSet(d, "avif")} sizes="100vw" />
      <source media={wide} type="image/webp" srcSet={srcSet(d, "webp")} sizes="100vw" />
      <source type="image/avif" srcSet={srcSet(m, "avif")} sizes="100vw" />
      <img src={src(m)} srcSet={srcSet(m, "webp")} sizes="100vw" width={390} height={844} alt="" decoding="async" draggable={false} />
    </picture>
  );
}
