"use client";

import { motion } from "framer-motion";
import { LatticeBg, PatolaBand, bandTones, diamondPoints } from "./art";

const ease = [0.65, 0, 0.35, 1] as const;
const WARP = 22;
const WEFT = 16;
const threads = [
  "var(--w-accent)",
  "var(--w-line)",
  "var(--w-text)",
  "var(--w-accent2)",
];

type Props = {
  opening: boolean;
  reduce: boolean;
  groom: string;
  bride: string;
  date: string;
  topLine?: string;
  hint: string;
  onOpen: () => void;
};

/**
 * "The Loom" opening. Warp threads drop, weft threads shuttle across, then the cloth dyes in from
 * soft to sharp (the ikat blur) with the couple's initials in a jewel diamond. The cloth is the
 * button and works at any moment, so the animation is skippable; it splits and drapes aside.
 * Reduced motion: the finished cloth is shown still, and opening is a fade.
 *
 * The markup never depends on `reduce` (it is unknown on the server, so it would break
 * hydration); the reduced-motion presentation is applied with CSS (motion-reduce:) instead.
 */
export function Loom({
  opening,
  reduce,
  groom,
  bride,
  date,
  topLine,
  hint,
  onOpen,
}: Props) {
  const first = (s: string) => Array.from(s.trim())[0] ?? "";
  const cloth = (
    <div
      className="flex size-full flex-col"
      style={{ background: "var(--w-accent)" }}
    >
      <PatolaBand className="h-[17%] w-full shrink-0" />
      <div className="relative grid flex-1 place-items-center overflow-hidden">
        <LatticeBg className="absolute inset-0 size-full" opacity={0.55} />
        <div className="relative grid aspect-square w-[64%] place-items-center">
          <svg
            viewBox="0 0 100 100"
            className="absolute inset-0 size-full"
            aria-hidden
          >
            <polygon points={diamondPoints(6)} fill="var(--w-line)" />
            <polygon points={diamondPoints(6, 0.88)} fill="var(--w-surface)" />
            <polygon
              points={diamondPoints(6, 0.76)}
              fill="none"
              stroke="var(--w-accent)"
              strokeWidth="1.2"
            />
          </svg>
          <span
            className="w-display relative text-[clamp(2.2rem,11vw,3.4rem)] leading-none"
            style={{ color: "var(--w-text)" }}
            aria-hidden
          >
            {first(groom)}
            {first(bride)}
          </span>
        </div>
      </div>
      <PatolaBand tone={bandTones[1]} className="h-[17%] w-full shrink-0" />
    </div>
  );

  return (
    <motion.div
      className="absolute inset-0 overflow-hidden"
      style={{ background: "var(--w-bg)" }}
      animate={opening ? { opacity: 0 } : { opacity: 1 }}
      transition={{ duration: reduce ? 0.3 : 0.5, delay: reduce ? 0 : 0.9 }}
    >
      <LatticeBg className="absolute inset-0 size-full" opacity={0.14} />

      <motion.div
        className="absolute inset-x-0 top-[6%] px-6 text-center motion-reduce:![transform:none] motion-reduce:!opacity-100 sm:top-[7%]"
        initial={{ opacity: 0, y: 10 }}
        animate={opening ? { opacity: 0 } : { opacity: 1, y: 0 }}
        transition={{ delay: opening ? 0 : 1.9, duration: 0.6 }}
      >
        {topLine && <p className="w-seal-hint w-label text-xs">{topLine}</p>}
        <p className="w-display mt-3 text-[calc(clamp(2rem,8vw,2.8rem)*var(--w-scale))] leading-tight">
          {groom}{" "}
          <span className="w-body w-accent-text text-[0.6em] italic">
            &amp;
          </span>{" "}
          {bride}
        </p>
        {date && <p className="w-body w-muted mt-1 text-lg">{date}</p>}
      </motion.div>

      <button
        type="button"
        onClick={onOpen}
        disabled={opening}
        aria-label={hint}
        autoFocus
        className="absolute top-[55%] left-1/2 aspect-[4/5] w-[min(74vw,320px,calc(54svh*0.8))] -translate-x-1/2 -translate-y-1/2 rounded-[2px] outline-offset-[6px] focus-visible:outline-2 focus-visible:outline-[var(--w-line)]"
      >
        <div
          className="absolute inset-0 flex justify-between px-[2%] motion-reduce:hidden"
          aria-hidden
        >
          {Array.from({ length: WARP }, (_, i) => (
            <motion.span
              key={i}
              className="block h-full w-[2px] origin-top"
              style={{ background: threads[i % threads.length] }}
              initial={{ scaleY: 0 }}
              animate={opening ? { opacity: 0 } : { scaleY: 1 }}
              transition={
                opening
                  ? { duration: 0.2 }
                  : { delay: i * 0.025, duration: 0.55, ease }
              }
            />
          ))}
        </div>
        <div
          className="absolute inset-0 flex flex-col justify-between py-[2%] motion-reduce:hidden"
          aria-hidden
        >
          {Array.from({ length: WEFT }, (_, j) => (
            <motion.span
              key={j}
              className="block h-[2px] w-full"
              style={{
                background: threads[(j + 2) % threads.length],
                transformOrigin: j % 2 ? "right center" : "left center",
              }}
              initial={{ scaleX: 0 }}
              animate={opening ? { opacity: 0 } : { scaleX: 1 }}
              transition={
                opening
                  ? { duration: 0.2 }
                  : { delay: 0.55 + j * 0.045, duration: 0.5, ease }
              }
            />
          ))}
        </div>
        <motion.div
          className="absolute inset-0 shadow-[0_30px_60px_-28px_rgba(30,42,79,0.65)] motion-reduce:!opacity-100"
          initial={{ opacity: 0 }}
          animate={{ opacity: opening ? 0 : 1 }}
          transition={{ delay: opening ? 0 : 1.6, duration: 0.4 }}
          aria-hidden
        />
        {(["left", "right"] as const).map((side) => (
          <motion.div
            key={side}
            className="absolute inset-0 motion-reduce:!opacity-100 motion-reduce:![filter:none]"
            style={{
              clipPath:
                side === "left" ? "inset(0 50% 0 0)" : "inset(0 0 0 50%)",
              transformOrigin: side === "left" ? "left center" : "right center",
            }}
            initial={{ opacity: 0, filter: "blur(12px)" }}
            animate={
              opening
                ? reduce
                  ? { opacity: 0 }
                  : {
                      x: side === "left" ? "-75vw" : "75vw",
                      rotate: side === "left" ? -8 : 8,
                      skewY: side === "left" ? 4 : -4,
                      opacity: 0.2,
                    }
                : { opacity: 1, filter: "blur(0px)", x: 0, rotate: 0, skewY: 0 }
            }
            transition={
              opening
                ? { duration: reduce ? 0.3 : 1.2, ease }
                : { delay: 1.25, duration: 0.9, ease: "easeOut" }
            }
            aria-hidden
          >
            {cloth}
          </motion.div>
        ))}
      </button>

      <motion.p
        className="w-seal-hint absolute inset-x-0 bottom-[6%] text-center text-xs motion-reduce:!opacity-100"
        style={{ color: "var(--w-accent-strong, var(--w-accent))" }}
        initial={{ opacity: 0 }}
        animate={{ opacity: opening ? 0 : 1 }}
        transition={{ delay: opening ? 0 : 2.2 }}
        aria-hidden
      >
        {hint}
      </motion.p>
    </motion.div>
  );
}
