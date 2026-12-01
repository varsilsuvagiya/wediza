"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import type { TemplateIntroProps } from "../extension";
import { Astrolabe, Moon, starPoints } from "./art";
import { midnightStrings } from "./strings";

const ease = [0.65, 0, 0.35, 1] as const;
const stars = starPoints(40, 11);

/**
 * Midnight Royale opening (about 4s): deep night, stars illuminate one by one, moonlight
 * rises, the astrolabe ring forms, the title and names reveal, then "Enter". Skip (or a tap
 * anywhere) jumps to the end. Markup never depends on `reduce` (hydration); reduced motion is
 * applied with CSS motion-reduce: classes, which show the final frame still.
 */
export function MidnightIntro({ opening, groom, bride, date, locale, onOpen }: TemplateIntroProps) {
  const m = midnightStrings(locale);
  const [ready, setReady] = useState(false);
  const enter = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const id = window.setTimeout(() => setReady(true), 3600);
    return () => window.clearTimeout(id);
  }, []);
  useEffect(() => {
    if (ready) enter.current?.focus({ preventScroll: true });
  }, [ready]);

  const tr = (delay: number, duration: number) => (ready ? { duration: 0 } : { delay, duration, ease });
  const still = "motion-reduce:!opacity-100 motion-reduce:![transform:none] motion-reduce:![filter:none]";

  return (
    <motion.div
      className="absolute inset-0 overflow-hidden"
      style={{ background: "var(--w-bg)" }}
      animate={opening ? { opacity: 0, scale: 1.06 } : { opacity: 1, scale: 1 }}
      transition={{ duration: 0.8, ease }}
      onClick={() => setReady(true)}
    >
      {/* 1-2: stars illuminate (static SVG; only opacity animates) */}
      <svg className="absolute inset-0 size-full" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden>
        {stars.map((s, i) => (
          <motion.circle
            key={i}
            cx={s.x}
            cy={s.y}
            r={s.r * 0.13}
            fill={i % 5 === 0 ? "var(--w-accent)" : "var(--w-text)"}
            className="motion-reduce:!opacity-70"
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.7 }}
            transition={tr(0.4 + (i % 10) * 0.08, 0.6)}
          />
        ))}
      </svg>

      {/* 3: moonlight */}
      <motion.div className={`absolute -top-[12%] -right-[16%] w-[70vmin] ${still}`} initial={{ opacity: 0, scale: 0.7 }} animate={{ opacity: 1, scale: 1 }} transition={tr(1.0, 0.9)} aria-hidden>
        <Moon className="size-full" />
      </motion.div>

      <div className="absolute top-1/2 left-1/2 grid aspect-square w-[min(94vw,560px,88svh)] -translate-x-1/2 -translate-y-1/2 place-items-center">
        {/* 4: the celestial frame forms */}
        <motion.div className={`absolute inset-0 ${still}`} initial={{ opacity: 0, scale: 0.92, rotate: -20 }} animate={{ opacity: 1, scale: 1, rotate: 0 }} transition={tr(1.6, 1.1)} aria-hidden>
          <Astrolabe className="size-full" />
        </motion.div>

        <div className="relative flex max-w-[70%] flex-col items-center text-center">
          {/* 5: the title */}
          <motion.p className={`w-label ${still}`} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={tr(2.4, 0.6)}>
            {m.honour}
          </motion.p>
          {/* 6: the names */}
          <motion.p
            className={`w-display mt-4 text-[calc(clamp(2rem,9vw,3.2rem)*var(--w-scale))] leading-tight break-words ${still}`}
            style={{ color: "var(--w-text)" }}
            initial={{ opacity: 0, y: 10, filter: "blur(6px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            transition={tr(2.8, 0.8)}
          >
            {groom}
            <span className="w-body mx-2 align-middle text-[0.42em]" style={{ color: "var(--w-accent)" }}>
              &amp;
            </span>
            {bride}
          </motion.p>
          {date && (
            <motion.p className={`w-body mt-2 text-sm ${still}`} style={{ color: "var(--w-muted)" }} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={tr(3.2, 0.5)}>
              {date}
            </motion.p>
          )}
          {/* 7: enter */}
          <motion.button
            ref={enter}
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onOpen();
            }}
            disabled={opening}
            className={`mt-7 rounded-full px-8 py-3 text-sm whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-[6px] focus-visible:outline-[var(--w-text)] ${still} motion-reduce:!pointer-events-auto ${ready ? "" : "pointer-events-none"}`}
            style={{ background: "var(--w-accent)", color: "var(--w-bg)", boxShadow: "0 0 0 4px var(--w-bg), 0 0 0 5px var(--w-accent)" }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={tr(3.5, 0.5)}
          >
            {m.enter}
          </motion.button>
        </div>
      </div>

      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          setReady(true);
        }}
        autoFocus
        className={`absolute top-4 right-4 rounded-full border px-4 py-1.5 text-xs focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--w-text)] motion-reduce:hidden ${ready ? "invisible" : ""}`}
        style={{ borderColor: "var(--w-accent)", color: "var(--w-accent)" }}
      >
        {m.skip}
      </button>
    </motion.div>
  );
}
