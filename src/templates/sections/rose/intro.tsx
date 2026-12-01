"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import type { TemplateIntroProps } from "../extension";
import { C, Corner, Divider, PETALS, Painted, Rose, Leaf } from "./art";
import { initial, roseStrings } from "./strings";

const ease = [0.65, 0, 0.35, 1] as const;

/** Five drifting petals: fixed positions (no particle system, hydration-stable). */
const DRIFT = [
  { left: "18%", rot: 40, x: 30, d: 0, k: 0 },
  { left: "34%", rot: -30, x: -24, d: 0.15, k: 1 },
  { left: "52%", rot: 70, x: 20, d: 0.05, k: 2 },
  { left: "68%", rot: -60, x: -30, d: 0.25, k: 3 },
  { left: "82%", rot: 20, x: 18, d: 0.1, k: 4 },
];

/**
 * Rose Garden opening (~3s): a cream envelope with painted roses on two corners rises; a rose-shaped
 * seal with the couple's initials presses on; it parts, the flap lifts over a rose-patterned liner;
 * the card slides up while a few petals drift; names, date, message and Enter appear. Skip is visible
 * from the first frame; tapping anywhere jumps to the end. Markup never depends on `reduce`
 * (hydration); reduced motion uses CSS (motion-reduce:) to show the open card still.
 */
export function RoseIntro({
  opening,
  groom,
  bride,
  date,
  locale,
  onOpen,
}: TemplateIntroProps) {
  const s = roseStrings[locale];
  const [ready, setReady] = useState(false);
  const enter = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const id = window.setTimeout(() => setReady(true), 3000);
    return () => window.clearTimeout(id);
  }, []);
  useEffect(() => {
    if (ready) enter.current?.focus({ preventScroll: true });
  }, [ready]);

  const tr = (delay: number, duration: number) =>
    ready ? { duration: 0 } : { delay, duration, ease };
  const still = "motion-reduce:![transform:none] motion-reduce:!opacity-100";
  const envOnly = "motion-reduce:hidden";
  const end = ready ? { duration: 0 } : undefined;

  return (
    <motion.div
      className="wzr-intro wzr-paper absolute inset-0 overflow-hidden text-[var(--w-text)]"
      animate={opening ? { opacity: 0 } : { opacity: 1 }}
      transition={{ duration: 0.6, ease }}
      onClick={() => setReady(true)}
    >
      <div className="wzr-stage absolute top-1/2 left-1/2 w-[min(86vw,380px)] -translate-x-1/2 -translate-y-1/2">
        <div className="relative aspect-[3/4]">
          {/* Envelope back + liner (rises 0–0.5s, sinks away at 2.4s) */}
          <motion.div
            className={`absolute inset-x-0 bottom-0 h-[62%] ${envOnly}`}
            initial={{ y: 60, opacity: 0 }}
            animate={
              ready
                ? { y: 80, opacity: 0 }
                : { y: [60, 0, 0, 80], opacity: [0, 1, 1, 0] }
            }
            transition={end ?? { duration: 3, times: [0, 0.17, 0.8, 1], ease }}
            aria-hidden
          >
            <div className="absolute inset-0 rounded-md bg-[#F3E7DC]" />
            <div
              className="absolute inset-x-[4%] top-[3%] h-[60%] overflow-hidden rounded-sm bg-[#FBF2EC]"
              style={{ clipPath: "polygon(0 0,100% 0,50% 100%)" }}
            >
              <Painted
                viewBox="0 0 200 100"
                className="size-full opacity-70"
                wash={[20, 60, 100, 140, 180].map((x, i) => (
                  <g key={x}>
                    <Leaf x={x} y={30 + (i % 2) * 30} s={18} rot={i * 50} />
                    <Rose
                      x={x}
                      y={22 + (i % 2) * 30}
                      r={9}
                      tone={(i % 2) as 0 | 1}
                    />
                  </g>
                ))}
              />
            </div>
          </motion.div>

          {/* The card slides up out of the envelope (1.7–2.4s) */}
          <motion.div
            className={`wzr-shadow absolute inset-x-[6%] top-0 bottom-[4%] flex flex-col items-center overflow-hidden rounded-lg bg-[var(--w-surface)] px-[9%] pt-[16%] pb-[9%] text-center ${still}`}
            initial={{ y: "40%", opacity: 0 }}
            animate={{ y: ["40%", "40%", "0%"], opacity: [0, 1, 1] }}
            transition={end ?? { duration: 2.4, times: [0, 0.72, 1], ease }}
          >
            <Corner kind={1} className="absolute -top-2 -left-2 w-20" />
            <Corner
              kind={2}
              className="absolute -right-2 -bottom-2 w-16 rotate-180"
            />
            <motion.div
              className={`flex flex-1 flex-col items-center ${still}`}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={tr(2.4, 0.5)}
            >
              <p className="wzr-tag">{s.youAreInvited}</p>
              <p className="w-display wzr-wrap mt-auto text-[calc(clamp(2.2rem,9vw,3rem)*var(--w-scale))] leading-[1.02] font-light">
                <span className="block">{groom}</span>
                <span className="wzr-accent block text-[0.5em] italic">
                  &amp;
                </span>
                <span className="block">{bride}</span>
              </p>
              <Divider kind={1} className="mt-3 w-36" />
              <p className="w-display mt-2 mb-auto text-lg">{date}</p>
              <motion.button
                ref={enter}
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onOpen();
                }}
                disabled={opening}
                className={`w-body mt-4 min-h-11 rounded-full bg-[var(--w-text)] px-9 text-sm font-semibold text-[var(--w-bg)] motion-reduce:!pointer-events-auto motion-reduce:!opacity-100 ${ready ? "" : "pointer-events-none"}`}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={tr(2.6, 0.4)}
              >
                {s.enter}
              </motion.button>
            </motion.div>
          </motion.div>

          {/* Envelope front pocket with painted corner roses */}
          <motion.div
            className={`absolute inset-x-0 bottom-0 h-[62%] ${envOnly}`}
            initial={{ y: 60, opacity: 0 }}
            animate={
              ready
                ? { y: 80, opacity: 0 }
                : { y: [60, 0, 0, 80], opacity: [0, 1, 1, 0] }
            }
            transition={end ?? { duration: 3, times: [0, 0.17, 0.8, 1], ease }}
            aria-hidden
          >
            <div
              className="wzr-shadow absolute inset-0 rounded-md bg-[#F8EEE5]"
              style={{
                clipPath: "polygon(0 18%,50% 58%,100% 18%,100% 100%,0 100%)",
              }}
            />
            <Corner
              kind={4}
              className="absolute bottom-[-6%] left-[-5%] w-24 -scale-y-100"
            />
            <Corner
              kind={1}
              className="absolute right-[-5%] bottom-[-6%] w-24 rotate-180"
            />

            {/* Flap lifts (1.0–1.7s) then fades behind the rising card */}
            <motion.div
              className="wzr-flap absolute inset-x-0 top-0 h-[62%]"
              initial={{ rotateX: 0, opacity: 1 }}
              animate={{ rotateX: 178, opacity: 0 }}
              transition={
                end ?? {
                  rotateX: { delay: 1.1, duration: 0.6, ease },
                  opacity: { delay: 1.65, duration: 0.1 },
                }
              }
            >
              <div
                className="size-full rounded-t-md bg-[#F1E3D7]"
                style={{ clipPath: "polygon(0 0,100% 0,50% 100%)" }}
              />
            </motion.div>

            {/* Rose seal with initials: presses on (0.5–1.0s), parts (1.0–1.2s) */}
            {[0, 1].map((half) => (
              <motion.div
                key={half}
                className="absolute top-[52%] left-1/2 size-20 -translate-x-1/2 -translate-y-1/2"
                style={{
                  clipPath: half ? "inset(0 0 0 50%)" : "inset(0 50% 0 0)",
                }}
                initial={{ scale: 1.6, opacity: 0, x: 0 }}
                animate={{
                  scale: [1.6, 1, 1, 1],
                  opacity: [0, 1, 1, 0],
                  x: [0, 0, 0, half ? 18 : -18],
                }}
                transition={
                  end ?? {
                    duration: 1.3,
                    delay: 0.4,
                    times: [0, 0.38, 0.6, 1],
                    ease,
                  }
                }
              >
                <svg
                  viewBox="-40 -40 80 80"
                  className="absolute inset-0 size-full"
                  aria-hidden
                  focusable="false"
                >
                  <Rose x={0} y={0} r={34} />
                  <circle r="20" style={{ fill: C.deep, opacity: 0.85 }} />
                </svg>
                <span className="w-display absolute inset-0 grid place-items-center text-lg text-white">
                  {initial(groom)}
                  {initial(bride)}
                </span>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </div>

      {/* Drifting petals (1.7–3.0s) */}
      {DRIFT.map((d) => (
        <motion.svg
          key={d.k}
          viewBox="-1 -1.1 2 1.2"
          className={`pointer-events-none absolute top-[18%] size-4 ${envOnly}`}
          style={{ left: d.left }}
          initial={{ y: -40, x: 0, rotate: d.rot, opacity: 0 }}
          animate={{
            y: 260,
            x: d.x,
            rotate: d.rot + 120,
            opacity: [0, 0.9, 0.9, 0],
          }}
          transition={
            end ?? { delay: 1.7 + d.d, duration: 1.3, ease: "easeOut" }
          }
          aria-hidden
        >
          <path d={PETALS[d.k]} style={{ fill: d.k % 2 ? C.soft : C.blush }} />
        </motion.svg>
      ))}

      <div className="absolute inset-x-0 top-0 flex justify-end p-4">
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setReady(true);
          }}
          autoFocus
          className={`w-body min-h-11 rounded-full border border-[var(--w-line)] bg-[var(--w-surface)] px-5 text-sm ${ready ? "invisible" : ""}`}
        >
          {s.skip}
        </button>
      </div>
    </motion.div>
  );
}
