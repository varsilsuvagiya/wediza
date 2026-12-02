"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import type { TemplateIntroProps } from "../extension";
import { Monogram, OliveBranch, Silk } from "./art";
import { fit, initial, sageStrings } from "./strings";

const ease = [0.4, 0, 0.2, 1] as const;
const STILL = "motion-reduce:!opacity-100 motion-reduce:![transform:none] motion-reduce:![clip-path:none]";
type Pose = Record<string, number | string>;

/** Bow knot drawn over the ribbon's centre (two loops, two tails, a wrapped knot). */
function Bow() {
  return (
    <svg viewBox="0 0 120 80" className="h-full w-full" aria-hidden focusable="false">
      <defs>
        <linearGradient id="wzs-bow" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#bfcab9" />
          <stop offset="0.5" stopColor="#a7b5a0" />
          <stop offset="1" stopColor="#7e9280" />
        </linearGradient>
      </defs>
      <g fill="url(#wzs-bow)" stroke="#6f8371" strokeWidth="0.6">
        <path d="M60 40C44 22 18 14 14 26c-4 12 22 18 46 14Z" />
        <path d="M60 40C76 22 102 14 106 26c4 12-22 18-46 14Z" />
        <path d="M57 42 44 74l8-3 4 6 6-35Z" />
        <path d="M63 42l13 32-8-3-4 6-6-35Z" />
        <rect x="53" y="33" width="14" height="15" rx="4" />
      </g>
    </svg>
  );
}

/**
 * Sage & Silk opening, "The Silk Reveal": ivory silk with soft folds and a slow sweep of window
 * light; a sage satin ribbon draws across; its bow loosens and the two lengths part; the paper
 * card rises with embossed initials and a sprig; the names, then the date and line; "Open our
 * invitation". Skip (or a tap) jumps to the final frame. Markup never depends on reduced motion;
 * reduced motion shows the final frame (CSS).
 */
export function SageIntro({ opening, reduce, groom, bride, date, locale, onOpen }: TemplateIntroProps) {
  const s = sageStrings[locale] ?? sageStrings.en;
  const [ready, setReady] = useState(false);
  const enter = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const id = window.setTimeout(() => setReady(true), reduce ? 0 : 6600);
    return () => window.clearTimeout(id);
  }, [reduce]);
  useEffect(() => {
    if (ready) enter.current?.focus({ preventScroll: true });
  }, [ready]);
  const show = (delay: number, from: Pose, to: Pose, duration = 1) => ({
    initial: from,
    animate: to,
    transition: ready ? { duration: 0 } : { delay, duration, ease },
  });
  const nameSize = (n: string) => ({ fontSize: `calc(clamp(2.2rem,7.5vw,4.4rem) * ${fit(n)})` });

  return (
    <motion.div
      className="wzs-root absolute inset-0 overflow-hidden bg-[#faf8f1] text-[#3e433d]"
      animate={opening ? { opacity: 0, y: "-3%" } : { opacity: 1, y: "0%" }}
      transition={{ duration: 0.9, ease }}
      onClick={() => setReady(true)}
    >
      {/* Scene 01: silk surface, light sweeping once across the folds */}
      <motion.div className={`absolute inset-0 ${STILL}`} aria-hidden {...show(0, { opacity: 0, scale: 1.04 }, { opacity: 1, scale: 1 }, 1.4)}>
        <Silk eager />
      </motion.div>
      <div className="wzs-sweep pointer-events-none absolute inset-0" aria-hidden />

      {/* Scenes 02–03: ribbon draws across, the bow loosens, the two lengths part */}
      <div className="pointer-events-none absolute inset-x-0 top-1/2 h-7 -translate-y-1/2 motion-reduce:hidden sm:h-9" aria-hidden>
        <motion.div
          className="absolute inset-y-0 left-0 w-1/2 overflow-hidden"
          initial={{ clipPath: "inset(0 100% 0 0)", x: "0%", opacity: 1 }}
          animate={ready ? { opacity: 0 } : { clipPath: ["inset(0 100% 0 0)", "inset(0 0% 0 0)", "inset(0 0% 0 0)"], x: ["0%", "0%", "-105%"], opacity: [1, 1, 0.9] }}
          transition={ready ? { duration: 0 } : { delay: 0.7, duration: 2.6, times: [0, 0.4, 1], ease }}
        >
          <div className="wzs-ribbon absolute inset-y-0 left-0 w-[200%]" />
        </motion.div>
        <motion.div
          className="absolute inset-y-0 right-0 w-1/2 overflow-hidden"
          initial={{ clipPath: "inset(0 100% 0 0)", x: "0%", opacity: 1 }}
          animate={ready ? { opacity: 0 } : { clipPath: ["inset(0 100% 0 0)", "inset(0 0% 0 0)", "inset(0 0% 0 0)"], x: ["0%", "0%", "105%"], opacity: [1, 1, 0.9] }}
          transition={ready ? { duration: 0 } : { delay: 0.95, duration: 2.35, times: [0, 0.4, 1], ease }}
        >
          <div className="wzs-ribbon absolute inset-y-0 right-0 w-[200%]" />
        </motion.div>
        <motion.div
          className="absolute top-1/2 left-1/2 h-20 w-28 -translate-x-1/2 -translate-y-1/2 sm:h-24 sm:w-36"
          initial={{ opacity: 0, scale: 0.8, rotate: 0 }}
          animate={ready ? { opacity: 0 } : { opacity: [0, 1, 1, 0], scale: [0.8, 1, 1.04, 0.9], rotate: [0, 0, -8, -14], y: [0, 0, 6, 24] }}
          transition={ready ? { duration: 0 } : { delay: 1.3, duration: 1.8, times: [0, 0.3, 0.6, 1], ease }}
        >
          <Bow />
        </motion.div>
      </div>

      {/* Scenes 04–07: the invitation card */}
      <div className="absolute inset-0 grid place-items-center overflow-y-auto px-4 py-6">
        <motion.div
          className={`wzs-paper wzs-card relative w-full max-w-[34rem] px-6 py-10 text-center sm:px-12 sm:py-14 ${STILL}`}
          {...show(2.8, { opacity: 0, y: 24 }, { opacity: 1, y: 0 }, 1.1)}
        >
          <div className="wzs-hairframe pointer-events-none absolute inset-3" aria-hidden />
          <OliveBranch className="absolute -top-3 -right-3 w-28 rotate-[8deg] sm:w-36" draw={false} />
          <Monogram a={initial(bride)} b={initial(groom)} className="w-20 sm:w-24" />
          <h2 className="w-display wzs-break mt-6 leading-[1.02] font-light">
            <motion.span className={`block ${STILL}`} style={nameSize(bride)} {...show(3.8, { opacity: 0, letterSpacing: "0.06em" }, { opacity: 1, letterSpacing: "0em" }, 1.2)}>
              {bride}
            </motion.span>
            <motion.span className={`my-1 block text-2xl text-[#85704a] italic ${STILL}`} {...show(4.1, { opacity: 0 }, { opacity: 1 }, 0.8)}>
              &amp;
            </motion.span>
            <motion.span className={`block ${STILL}`} style={nameSize(groom)} {...show(4.2, { opacity: 0, letterSpacing: "0.06em" }, { opacity: 1, letterSpacing: "0em" }, 1.2)}>
              {groom}
            </motion.span>
          </h2>
          {date && (
            <motion.p className={`w-display wzs-num mt-5 text-lg tracking-[0.1em] text-[#56695a] ${STILL}`} {...show(4.7, { opacity: 0 }, { opacity: 1 }, 0.9)}>
              {date}
            </motion.p>
          )}
          <motion.p className={`wzs-label mt-6 ${STILL}`} {...show(5.2, { opacity: 0, y: 6 }, { opacity: 1, y: 0 }, 0.9)}>
            {s.together}
          </motion.p>
          <motion.div className={`mt-8 ${STILL}`} {...show(5.6, { opacity: 0, y: 8 }, { opacity: 1, y: 0 }, 0.9)}>
            <button
              ref={enter}
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onOpen();
              }}
              disabled={opening}
              className="wzs-btn w-body text-[0.72rem] font-semibold tracking-[0.22em] uppercase"
            >
              {s.open}
            </button>
          </motion.div>
        </motion.div>
      </div>

      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          setReady(true);
        }}
        autoFocus
        className={`wzs-label absolute top-4 right-4 z-10 min-h-10 rounded-full bg-[#faf8f1]/80 px-5 text-[#3e433d] shadow-sm motion-reduce:hidden ${ready ? "invisible" : ""}`}
      >
        {s.skip}
      </button>
    </motion.div>
  );
}
