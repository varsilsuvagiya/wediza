"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { motion } from "framer-motion";
import type { SiteLocale } from "../../engine/types";
import type { TemplateIntroProps } from "../extension";
import { minimalStrings } from "./strings";

const ease = [0.65, 0, 0.15, 1] as const;
const skip: Record<SiteLocale, string> = { en: "Skip", gu: "છોડો", hi: "छोड़ें" };
const first = (s: string) => Array.from(s.trim())[0] ?? "";
const fit = (s: string) => {
  const n = Array.from(s.trim()).length;
  return n <= 6 ? 1 : n <= 9 ? 0.8 : n <= 13 ? 0.62 : 0.48;
};

const STILL = "motion-reduce:!opacity-100 motion-reduce:![transform:none] motion-reduce:![clip-path:none]";
type Pose = Record<string, number | string>;
/** Fade/slide in at `delay` seconds (instant once ready). */
const pose = (ready: boolean, delay: number, from: Pose = { opacity: 0 }, to: Pose = { opacity: 1 }, duration = 0.9) => ({
  initial: from,
  animate: to,
  transition: ready ? { duration: 0 } : { delay, duration, ease },
});

/** Line reveal from beneath a mask. */
function Mask({ ready, delay, children, className }: { ready: boolean; delay: number; children: ReactNode; className?: string }) {
  return (
    <span className={`block overflow-hidden pb-[0.08em] ${className ?? ""}`}>
      <motion.span className={`block ${STILL}`} {...pose(ready, delay, { y: "110%" }, { y: "0%" }, 1.1)}>
        {children}
      </motion.span>
    </span>
  );
}

/**
 * The Minimal Edit opening, "The Typographic Reveal": warm white; edition metadata in the corner; a
 * giant initial rises like a magazine cover, then recedes; the bride's name reveals from a mask; a
 * hairline draws; the groom's name follows; a monochrome portrait plate unveils top to bottom; the
 * date; "A new chapter begins." and "Explore the invitation". Skip (or a tap) jumps to the end.
 * Markup never depends on reduced motion; reduced motion shows the final frame still (CSS).
 */
export function MinimalIntro({ opening, reduce, groom, bride, date, locale, onOpen }: TemplateIntroProps) {
  const s = minimalStrings[locale] ?? minimalStrings.en;
  const [ready, setReady] = useState(false);
  const enter = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const id = window.setTimeout(() => setReady(true), reduce ? 0 : 6200);
    return () => window.clearTimeout(id);
  }, [reduce]);
  useEffect(() => {
    if (ready) enter.current?.focus({ preventScroll: true });
  }, [ready]);

  const still = STILL;
  const show = (delay: number, from?: Pose, to?: Pose, duration?: number) => pose(ready, delay, from, to, duration);
  const nameSize = (n: string) => ({ fontSize: `calc(clamp(3.4rem,17vw,8.5rem) * ${fit(n)})` });

  return (
    <motion.div
      className="wzm-root absolute inset-0 overflow-hidden bg-[#F8F7F3] text-[#171717]"
      animate={opening ? { opacity: 0 } : { opacity: 1 }}
      transition={{ duration: 0.8, ease }}
      onClick={() => setReady(true)}
    >
      {/* Scene 01: edition metadata */}
      <motion.div className={`absolute top-5 left-6 sm:top-8 sm:left-10 ${still}`} {...show(0.2)}>
        <p className="wzm-meta">{s.edition}</p>
        <p className="wzm-meta">{s.special}</p>
      </motion.div>

      {/* Scene 02: the giant initial rises, then recedes into a faint watermark */}
      <motion.div
        className={`pointer-events-none absolute inset-0 grid place-items-center motion-reduce:!opacity-[0.06] motion-reduce:![transform:none]`}
        initial={{ opacity: 0, y: "8%" }}
        animate={ready ? { opacity: 0.06, y: "0%", scale: 1.25 } : { opacity: [0, 1, 1, 0.06], y: ["8%", "0%", "0%", "0%"], scale: [1, 1, 1, 1.25] }}
        transition={ready ? { duration: 0 } : { delay: 0.7, duration: 2.1, times: [0, 0.35, 0.7, 1], ease }}
        aria-hidden
      >
        <span className="w-display text-[clamp(16rem,58vw,40rem)] leading-none font-light italic">{first(bride)}</span>
      </motion.div>

      <div className="absolute inset-0 flex flex-col justify-center px-6 pt-16 pb-36 sm:px-10 lg:flex-row lg:items-center lg:gap-16 lg:px-[7vw]">
        <div className="min-w-0 lg:flex-1">
          {/* Scenes 03–04: names and the hairline */}
          <h2 className="w-display wzm-names font-light">
            <Mask ready={ready} delay={2.4}>
              <span style={nameSize(bride)}>{bride}</span>
            </Mask>
            <span className="my-3 flex items-center gap-4 sm:my-4">
              <motion.span className={`block h-px w-20 origin-left bg-[#171717] sm:w-28 ${still}`} {...show(3.1, { scaleX: 0 }, { scaleX: 1 }, 0.8)} />
              <motion.span className={`text-2xl text-[#9c7f50] italic sm:text-3xl ${still}`} {...show(3.4)}>
                &amp;
              </motion.span>
            </span>
            <Mask ready={ready} delay={3.4} className="sm:pl-[10%]">
              <span style={nameSize(groom)}>{groom}</span>
            </Mask>
          </h2>
          {/* Scene 06: date */}
          {date && (
            <motion.p className={`wzm-meta mt-6 ${still}`} {...show(4.6)}>
              {s.vol} · {date}
            </motion.p>
          )}
        </div>

        {/* Scene 05: monochrome portrait plate unveils */}
        <motion.div
          className={`relative mt-8 grid aspect-[16/10] w-full max-w-md flex-none place-items-center bg-[#EAE8E1] sm:aspect-[4/3] lg:mt-0 lg:aspect-[3/4] lg:w-[min(30vw,360px)] lg:max-w-none ${still}`}
          {...show(4.0, { clipPath: "inset(0 0 100% 0)" }, { clipPath: "inset(0 0 0% 0)" }, 1.2)}
          aria-hidden
        >
          <span className="w-display text-[clamp(4rem,10vw,9rem)] leading-none font-light text-[#2e2e2e] italic">
            {first(bride)}
            <span className="text-[#9c7f50]">&amp;</span>
            {first(groom)}
          </span>
        </motion.div>
      </div>

      {/* Scene 07: explore */}
      <motion.div className={`absolute inset-x-6 bottom-6 flex flex-wrap items-end justify-between gap-5 border-t border-[#d6d3ca] pt-5 sm:inset-x-10 sm:bottom-8 lg:inset-x-[7vw] ${still}`} {...show(5.2, { opacity: 0, y: 12 }, { opacity: 1, y: 0 })}>
        <p className="w-display text-xl italic sm:text-2xl">{s.newChapter}</p>
        <button
          ref={enter}
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onOpen();
          }}
          disabled={opening}
          className="wzm-btn inline-flex min-h-12 items-center gap-3 bg-[#171717] px-7 text-[#F8F7F3] transition-opacity hover:opacity-85"
        >
          {s.explore} <span aria-hidden>→</span>
        </button>
      </motion.div>

      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          setReady(true);
        }}
        autoFocus
        className={`wzm-btn absolute top-4 right-4 z-10 min-h-10 border border-[#171717]/30 px-4 text-[#171717] sm:top-7 sm:right-8 motion-reduce:hidden ${ready ? "invisible" : ""}`}
      >
        {skip[locale] ?? skip.en}
      </button>
    </motion.div>
  );
}
