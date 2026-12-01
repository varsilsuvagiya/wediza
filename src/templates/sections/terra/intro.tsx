"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import type { SiteLocale } from "../../engine/types";
import type { TemplateIntroProps } from "../extension";
import { Art } from "./art";
import { fit, terraStrings } from "./strings";

const ease = [0.45, 0, 0.2, 1] as const;
const skip: Record<SiteLocale, string> = { en: "Skip", gu: "છોડો", hi: "छोड़ें" };
const first = (s: string) => Array.from(s.trim())[0] ?? "";
const STILL = "motion-reduce:!opacity-100 motion-reduce:![transform:none]";
type Pose = Record<string, number | string | number[] | string[]>;
const pose = (
  ready: boolean,
  delay: number,
  from: Pose,
  to: Pose,
  duration = 1,
  times?: number[],
) => ({
  initial: from,
  animate: to,
  transition: ready ? { duration: 0 } : { delay, duration, ease, times },
});

/**
 * Terra Modern opening, "The Sunlit Arch": cream plaster; the sandstone arch rises out of the wall;
 * a beam of sunlight crosses it and the shadow shifts; the couple's initials appear in the arch;
 * the arch opens (the camera pushes through it to the dunes and distant arches); the names settle;
 * "The art of two lives becoming one." and "Discover our story". Skip (or a tap) jumps to the end.
 * Layers are rendered images (portrait crops on portrait screens). Markup never depends on reduced
 * motion; reduced motion shows the final frame still (CSS).
 */
export function TerraIntro({
  opening,
  reduce,
  groom,
  bride,
  date,
  locale,
  onOpen,
}: TemplateIntroProps) {
  const s = terraStrings[locale] ?? terraStrings.en;
  const [ready, setReady] = useState(false);
  const enter = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const id = window.setTimeout(() => setReady(true), reduce ? 0 : 6400);
    return () => window.clearTimeout(id);
  }, [reduce]);
  useEffect(() => {
    if (ready) enter.current?.focus({ preventScroll: true });
  }, [ready]);
  const nameSize = (n: string) => ({
    fontSize: `calc(clamp(2.6rem,10vw,6.4rem) * ${fit(n)})`,
  });
  // Push-through origin: the arch opening's centre (portrait crops are centred on it).
  const origin = "origin-[50%_46%] landscape:origin-[42%_46%]";

  return (
    <motion.div
      className="wzt-root absolute inset-0 overflow-hidden bg-[#F7F1E7] text-[#48352C]"
      animate={opening ? { opacity: 0 } : { opacity: 1 }}
      transition={{ duration: 0.9, ease }}
      onClick={() => setReady(true)}
    >
      {/* Beyond the arch: dunes and distant arches (revealed when the arch opens) */}
      <motion.div
        className={`absolute inset-0 ${origin} ${STILL}`}
        aria-hidden
        {...pose(
          ready,
          3.6,
          { opacity: 0, scale: 1 },
          { opacity: 1, scale: 1.12 },
          2.2,
        )}
      >
        <Art kind="layer-sky" eager />
      </motion.div>

      {/* Scene 01: plaster surface (also fills the arch as a niche until it opens) */}
      <motion.div
        className="absolute inset-0 bg-[#E9DFCF] motion-reduce:!opacity-0"
        aria-hidden
        {...pose(ready, 3.6, { opacity: 1 }, { opacity: 0 }, 1.2)}
      >
        <div className="wzt-grain absolute inset-0" />
      </motion.div>

      {/* Scene 02 + 05: the sandstone wall and arch rise, then the camera pushes through */}
      <motion.div
        className={`absolute inset-0 ${origin} motion-reduce:![transform:scale(2.4)] motion-reduce:!opacity-100`}
        aria-hidden
        initial={{ opacity: 0, y: "4%", scale: 1.02 }}
        animate={
          ready
            ? { opacity: 1, y: "0%", scale: 2.4 }
            : {
                opacity: [0, 1, 1, 1],
                y: ["4%", "0%", "0%", "0%"],
                scale: [1.02, 1, 1, 2.4],
              }
        }
        transition={
          ready
            ? { duration: 0 }
            : { delay: 0.4, duration: 5.4, times: [0, 0.28, 0.6, 1], ease }
        }
      >
        <Art kind="layer-wall" eager />
      </motion.div>

      {/* Scene 03: a sunbeam crosses the wall; the shade follows it */}
      <motion.div
        className="pointer-events-none absolute inset-0 motion-reduce:hidden"
        aria-hidden
        initial={{ x: "-70%", opacity: 0 }}
        animate={
          ready
            ? { x: "70%", opacity: 0 }
            : { x: ["-70%", "0%", "70%"], opacity: [0, 1, 0] }
        }
        transition={
          ready
            ? { duration: 0 }
            : { delay: 1.4, duration: 2.8, ease: "easeInOut" }
        }
        style={{
          background:
            "linear-gradient(118deg, transparent 30%, rgb(255 240 210 / 0.55) 44%, rgb(255 240 210 / 0.15) 52%, transparent 58%), linear-gradient(118deg, transparent 58%, rgb(72 53 44 / 0.18) 66%, transparent 82%)",
          mixBlendMode: "soft-light",
        }}
      />

      {/* Scene 04: initials inside the arch */}
      <motion.div
        className="pointer-events-none absolute top-[44%] left-1/2 -translate-x-1/2 -translate-y-1/2 motion-reduce:hidden landscape:left-[42%]"
        aria-hidden
        initial={{ opacity: 0, y: 12 }}
        animate={
          ready ? { opacity: 0 } : { opacity: [0, 1, 1, 0], y: [12, 0, 0, -8] }
        }
        transition={
          ready
            ? { duration: 0 }
            : { delay: 2.2, duration: 2.0, times: [0, 0.3, 0.75, 1], ease }
        }
      >
        <span className="w-display text-[clamp(3.4rem,9vw,6.5rem)] leading-none">
          {first(bride)}
          <span className="text-[#B76549]">&amp;</span>
          {first(groom)}
        </span>
      </motion.div>

      {/* Scene 06: names */}
      <div className="absolute inset-x-5 top-[14%] text-center sm:inset-x-10">
        <motion.p
          className={`wzt-meta ${STILL}`}
          {...pose(ready, 4.4, { opacity: 0 }, { opacity: 1 }, 0.9)}
        >
          {s.artOf}
        </motion.p>
        <h2 className="w-display wzt-break mt-4 leading-[0.98]">
          <motion.span
            className={`block ${STILL}`}
            style={nameSize(bride)}
            {...pose(
              ready,
              4.6,
              { opacity: 0, y: 24 },
              { opacity: 1, y: 0 },
              1,
            )}
          >
            {bride}
          </motion.span>
          <motion.span
            className={`block py-1 text-[clamp(1.5rem,3vw,2.2rem)] text-[#9A4F37] ${STILL}`}
            {...pose(ready, 4.9, { opacity: 0 }, { opacity: 1 }, 0.8)}
          >
            &amp;
          </motion.span>
          <motion.span
            className={`block ${STILL}`}
            style={nameSize(groom)}
            {...pose(
              ready,
              5.0,
              { opacity: 0, y: 24 },
              { opacity: 1, y: 0 },
              1,
            )}
          >
            {groom}
          </motion.span>
        </h2>
        {date && (
          <motion.p
            className={`w-display mt-4 text-lg sm:text-xl ${STILL}`}
            {...pose(ready, 5.3, { opacity: 0 }, { opacity: 1 }, 0.8)}
          >
            {date}
          </motion.p>
        )}
      </div>

      {/* Scene 07: enter */}
      <motion.div
        className={`absolute inset-x-5 bottom-[7%] text-center ${STILL}`}
        {...pose(ready, 5.7, { opacity: 0, y: 14 }, { opacity: 1, y: 0 }, 0.9)}
      >
        <p className="w-display mx-auto max-w-md text-lg sm:text-2xl">
          {s.together}
        </p>
        <button
          ref={enter}
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onOpen();
          }}
          disabled={opening}
          className="wzt-btn mt-5 inline-flex min-h-12 items-center gap-3 rounded-full bg-[#9A4F37] px-8 text-[#F7F1E7] shadow-[0_18px_40px_-20px_rgb(72_53_44/0.7)] transition-colors hover:bg-[#48352C]"
        >
          {s.discover} <span aria-hidden>→</span>
        </button>
      </motion.div>

      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          setReady(true);
        }}
        autoFocus
        className={`wzt-btn absolute top-4 right-4 z-10 min-h-10 rounded-full border border-[#48352C]/30 bg-[#F7F1E7]/70 px-4 text-[#48352C] backdrop-blur-sm motion-reduce:hidden ${ready ? "invisible" : ""}`}
      >
        {skip[locale] ?? skip.en}
      </button>
    </motion.div>
  );
}
