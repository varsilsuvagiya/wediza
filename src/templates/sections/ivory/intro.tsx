"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import type { TemplateIntroProps } from "../extension";
import { ArchLine, Corners, EmbossMonogram, Lotus } from "./art";
import { dateNumerals, ivoryStrings } from "./strings";

const ease = [0.65, 0, 0.35, 1] as const;

/**
 * Ivory Dynasty opening (~2.5s): on pearl ivory an embossed architectural border fades in, a gold
 * line draws around the card, the white card lifts, and its front flap hinges back like a
 * two-panel invitation to show "You are invited", the names, the date and Enter. Skip and View
 * invitation are visible from the start. Markup never depends on `reduce` (hydration); reduced
 * motion is handled with CSS (motion-reduce:): flap hidden, the open card shown still.
 */
export function IvoryIntro({ opening, groom, bride, date, locale, onOpen }: TemplateIntroProps) {
  const s = ivoryStrings[locale];
  const [ready, setReady] = useState(false);
  const enter = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const id = window.setTimeout(() => setReady(true), 2500);
    return () => window.clearTimeout(id);
  }, []);
  useEffect(() => {
    if (ready) enter.current?.focus({ preventScroll: true });
  }, [ready]);

  const tr = (delay: number, duration: number) => (ready ? { duration: 0 } : { delay, duration, ease });
  const n = dateNumerals(date);
  const still = "motion-reduce:![transform:none] motion-reduce:!opacity-100";

  return (
    <motion.div
      className="wzi-intro wzi-paper absolute inset-0 overflow-hidden text-[var(--w-text)]"
      animate={opening ? { opacity: 0 } : { opacity: 1 }}
      transition={{ duration: 0.6, ease }}
      onClick={() => setReady(true)}
    >
      <div className="wzi-stage absolute top-1/2 left-1/2 aspect-[5/7] w-[min(80vw,380px,calc(74svh*0.714))] -translate-x-1/2 -translate-y-1/2">
        {/* Embossed architectural border around the card */}
        <motion.div className={`wzi-emboss-frame absolute -inset-[9%] ${still}`} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={tr(0.3, 0.6)} aria-hidden>
          <ArchLine className="absolute inset-[4%] size-[92%] opacity-40" double={false} />
        </motion.div>

        {/* The card lifts */}
        <motion.div
          className={`wzi-card-shadow absolute inset-0 bg-[var(--w-surface)] ${still}`}
          initial={{ y: 10, opacity: 0.9 }}
          animate={{ y: 0, opacity: 1 }}
          transition={tr(0.9, 0.6)}
        >
          {/* Inside of the card */}
          <motion.div className={`absolute inset-0 flex flex-col items-center px-[10%] pt-[14%] pb-[10%] text-center ${still}`} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={tr(1.8, 0.6)}>
            <Corners />
            <Lotus className="w-16" />
            <p className="wzi-tag mt-4">{s.youAreInvited}</p>
            <p className="w-display mt-auto text-[calc(clamp(2.2rem,9vw,3rem)*var(--w-scale))] leading-[1.02] break-words">
              <span className="block">{groom}</span>
              <span className="w-script block text-[0.55em] text-[var(--w-accent-strong)] italic">&amp;</span>
              <span className="block">{bride}</span>
            </p>
            {n ? (
              <p className="w-display wzi-thin mt-4 mb-auto text-2xl" aria-label={date}>
                {n.join(" · ")}
              </p>
            ) : (
              <span className="mb-auto" />
            )}
            <motion.button
              ref={enter}
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onOpen();
              }}
              disabled={opening}
              className={`w-body mt-4 min-h-11 border border-[var(--w-text)] bg-[var(--w-text)] px-9 text-sm font-semibold text-[var(--w-bg)] motion-reduce:!pointer-events-auto motion-reduce:!opacity-100 ${ready ? "" : "pointer-events-none"}`}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={tr(2.1, 0.4)}
            >
              {s.enter}
            </motion.button>
          </motion.div>

          {/* Front flap hinging back */}
          <motion.div
            className="wzi-flap absolute inset-0 grid place-items-center bg-[var(--w-surface)] motion-reduce:hidden"
            style={{ boxShadow: "inset 0 0 0 1px color-mix(in oklab, var(--w-line) 50%, transparent)" }}
            initial={{ rotateY: 0 }}
            animate={{ rotateY: -172, opacity: 0 }}
            transition={ready ? { duration: 0 } : { rotateY: { delay: 1.4, duration: 0.8, ease }, opacity: { delay: 2.05, duration: 0.15 } }}
            aria-hidden
          >
            <ArchLine className="absolute inset-[10%] size-[80%]" />
            <EmbossMonogram a={groom} b={bride} className="h-24 w-20 text-3xl" />
          </motion.div>
        </motion.div>

        {/* Gold line drawing around the card */}
        <svg viewBox="0 0 100 140" preserveAspectRatio="none" className="pointer-events-none absolute -inset-[3%] size-[106%]" aria-hidden>
          <motion.rect
            x="0.5"
            y="0.5"
            width="99"
            height="139"
            fill="none"
            stroke="var(--w-line)"
            strokeWidth="1"
            vectorEffect="non-scaling-stroke"
            className="motion-reduce:![stroke-dasharray:none]"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={tr(0.6, 0.8)}
          />
        </svg>
      </div>

      <div className="absolute inset-x-0 top-0 flex items-center justify-between gap-3 p-4">
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onOpen();
          }}
          disabled={opening}
          className="wzi-link w-body min-h-11 px-1 text-sm font-semibold"
        >
          {s.viewInvitation}
        </button>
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
