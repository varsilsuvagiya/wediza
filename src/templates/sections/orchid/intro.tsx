"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import type { TemplateIntroProps } from "../extension";
import { Art, Bloom, Bud, BotanicalStem,
  GoldOrchid, SideBloom } from "./art";
import { initial, orchidStrings } from "./strings";

const ease = [0.65, 0, 0.35, 1] as const;

/** Blooms along the growing branch: [x, y, r, side-view]. Fixed (hydration-stable). */
const BLOOMS: [number, number, number, boolean][] = [
  [58, 44, 26, false],
  [112, 60, 24, true],
  [166, 56, 27, false],
  [218, 76, 19, true],
];

/**
 * Orchid Elegance opening (~3s): pearl screen with faint paper texture; a tall slim envelope rises with
 * a gold-foil monogram; its side flap swings open like a book; an orchid branch grows across (stem
 * draws, blooms fade in); the card slides out sideways with names, date and a small gold line, then
 * "Open Invitation". Skip is visible from the first frame; tapping anywhere jumps to the end. Markup
 * never depends on `reduce` (hydration); reduced motion uses CSS (motion-reduce:) to show the open card still.
 */
export function OrchidIntro({
  opening,
  groom,
  bride,
  date,
  locale,
  onOpen,
}: TemplateIntroProps) {
  const s = orchidStrings[locale];
  const [ready, setReady] = useState(false);
  const enter = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const id = window.setTimeout(() => setReady(true), 3000);
    return () => window.clearTimeout(id);
  }, []);
  useEffect(() => {
    if (ready) enter.current?.focus({ preventScroll: true });
  }, [ready]);

  const end = ready ? { duration: 0 } : undefined;
  const tr = (delay: number, duration: number) =>
    end ?? { delay, duration, ease };
  const still = "motion-reduce:![transform:none] motion-reduce:!opacity-100";
  const envOnly = "motion-reduce:hidden";

  return (
    <motion.div
      className="wzo-intro wzo-pearl absolute inset-0 overflow-hidden text-[var(--w-text)]"
      animate={opening ? { opacity: 0 } : { opacity: 1 }}
      transition={{ duration: 0.6, ease }}
      onClick={() => setReady(true)}
    >
      <div className="wzo-stage absolute top-1/2 left-1/2 w-[min(88vw,400px)] -translate-x-1/2 -translate-y-1/2">
        {/* Orchid branch grows across the top (1.6–2.2s) */}
        <Art
          viewBox="0 0 260 112"
          className={`relative z-20 mx-auto -mb-14 w-[104%] -translate-x-[2%] overflow-visible ${still}`}
        >
          {(k) => (
            <>
              <motion.path
                d="M4 26C60 40 110 50 160 48S230 62 252 90"
                className="wzo-grow"
                style={{
                  fill: "none",
                  stroke: "var(--w-accent2)",
                  strokeWidth: 1.4,
                  strokeLinecap: "round",
                }}
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={tr(1.6, 0.6)}
              />
              {BLOOMS.map(([x, y, r, side], i) => (
                <motion.g
                  key={x}
                  className={still}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={tr(1.75 + i * 0.1, 0.35)}
                >
                  {side ? (
                    <SideBloom k={k} x={x} y={y} r={r} />
                  ) : (
                    <Bloom k={k} x={x} y={y} r={r} />
                  )}
                </motion.g>
              ))}
              <motion.g
                className={still}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={tr(2.1, 0.3)}
              >
                <Bud k={k} x={250} y={96} s={1.2} rot={20} />
              </motion.g>
            </>
          )}
        </Art>

        <div className="relative mx-auto aspect-[5/7] w-[78%]">
          {/* Tall slim envelope rises (0.4–1.0s), slides away left as the card leaves (2.2–2.8s) */}
          <motion.div
            className={`absolute inset-0 ${envOnly}`}
            initial={{ y: 60, x: 0, opacity: 0 }}
            animate={
              ready
                ? { opacity: 0 }
                : {
                    y: [60, 60, 0, 0, 0],
                    x: ["0%", "0%", "0%", "0%", "-30%"],
                    opacity: [0, 0, 1, 1, 0],
                  }
            }
            transition={
              end ?? { duration: 2.8, times: [0, 0.14, 0.36, 0.79, 1], ease }
            }
            aria-hidden
          >
            <div className="wzo-shadow absolute inset-0 border border-[var(--w-line)] bg-[var(--w-surface)]" />
            {/* Liner revealed as the flap opens: fine gold frame and a botanical orchid stem */}
            <div className="absolute inset-[6%] grid place-items-center border border-[color-mix(in_oklab,var(--w-line)_70%,transparent)]">
              <BotanicalStem className="h-[86%] w-auto opacity-70" />
            </div>
            {/* Side flap hinged at the left edge swings open like a book (1.0–1.6s) */}
            <motion.div
              className="wzo-flap absolute inset-0 grid place-items-center border border-[var(--w-line)] bg-[var(--w-bg)]"
              initial={{ rotateY: 0 }}
              animate={{ rotateY: -165 }}
              transition={tr(1.0, 0.6)}
            >
              <div className="relative grid size-24 place-items-center">
                <GoldOrchid className="absolute inset-0 size-full opacity-70" />
                <span className="w-display wzo-foil relative text-2xl">
                  {initial(groom)}
                  {initial(bride)}
                </span>
              </div>
            </motion.div>
          </motion.div>

          {/* The card slides out sideways (2.2–2.8s) */}
          <motion.div
            className={`wzo-shadow absolute inset-0 z-10 flex flex-col items-center justify-center border border-[var(--w-line)] bg-[var(--w-bg)] px-[9%] py-[10%] text-center ${still}`}
            initial={{ x: "-24%", opacity: 0 }}
            animate={{ x: "0%", opacity: 1 }}
            transition={tr(2.2, 0.6)}
          >
            <span
              className="pointer-events-none absolute inset-2 border border-[color-mix(in_oklab,var(--w-line)_60%,transparent)]"
              aria-hidden
            />
            <motion.p
              className={`w-display wzo-wrap text-[calc(clamp(2rem,8.5vw,2.8rem)*var(--w-scale))] leading-[1.02] font-light ${still}`}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={tr(2.45, 0.4)}
            >
              <span className="block">{groom}</span>
              <span className="wzo-head block text-[0.5em] italic">&amp;</span>
              <span className="block">{bride}</span>
            </motion.p>
            <motion.div
              className={`flex flex-col items-center ${still}`}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={tr(2.65, 0.35)}
            >
              <p className="w-display mt-3 text-lg">{date}</p>
              <span
                className="mt-3 block h-px w-16 bg-[var(--w-line)]"
                aria-hidden
              />
            </motion.div>
            <motion.button
              ref={enter}
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onOpen();
              }}
              disabled={opening}
              className={`w-body relative mt-6 min-h-11 bg-[var(--w-text)] px-7 text-sm font-semibold text-[var(--w-bg)] motion-reduce:!pointer-events-auto motion-reduce:!opacity-100 ${ready ? "" : "pointer-events-none"}`}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={tr(2.8, 0.3)}
            >
              {s.openInvitation}
            </motion.button>
          </motion.div>
        </div>
      </div>

      <div className="absolute inset-x-0 top-0 flex justify-end p-4">
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setReady(true);
          }}
          autoFocus
          className={`w-body min-h-11 border border-[var(--w-line)] bg-[var(--w-surface)] px-5 text-sm ${ready ? "invisible" : ""}`}
        >
          {s.skip}
        </button>
      </div>
    </motion.div>
  );
}
