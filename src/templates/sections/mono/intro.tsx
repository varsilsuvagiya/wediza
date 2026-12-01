"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import type { SiteLocale } from "../../engine/types";
import type { TemplateIntroProps } from "../extension";
import { ART } from "./art";
import { fit, monoStrings } from "./strings";

const ease = [0.6, 0, 0.2, 1] as const;
const skip: Record<SiteLocale, string> = { en: "Skip", gu: "છોડો", hi: "छोड़ें" };
const STILL =
  "motion-reduce:!opacity-100 motion-reduce:![transform:none] motion-reduce:![clip-path:none] motion-reduce:![filter:none]";
type Pose = Record<string, number | string>;
const pose = (
  ready: boolean,
  delay: number,
  from: Pose,
  to: Pose,
  duration = 1,
) => ({
  initial: from,
  animate: to,
  transition: ready ? { duration: 0 } : { delay, duration, ease },
});

function Still({
  kind,
  className,
}: {
  kind: "hall" | "doorway";
  className?: string;
}) {
  return (
    <picture>
      <source media="(max-aspect-ratio: 1/1)" srcSet={ART(kind).m} />
      <img
        src={ART(kind).d}
        alt=""
        width={1920}
        height={1200}
        loading="eager"
        decoding="async"
        className={className ?? "absolute inset-0 size-full object-cover"}
      />
    </picture>
  );
}

/**
 * Monochrome Love opening, "The Wedding Film": a black frame with grain; a narrow beam of light
 * widens to reveal the column hall; the couple's silhouette resolves in it; "A STORY OF TWO"; the
 * bride's and groom's names fade up like credits; letterbox bars draw back and the full-frame
 * portrait (the doorway) is revealed; the date as an edge code; "Watch our story". Skip (or a tap)
 * jumps to the end. Markup never depends on reduced motion; reduced motion shows the final frame.
 */
export function MonoIntro({
  opening,
  reduce,
  groom,
  bride,
  date,
  locale,
  onOpen,
}: TemplateIntroProps) {
  const s = monoStrings[locale] ?? monoStrings.en;
  const [ready, setReady] = useState(false);
  const enter = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const id = window.setTimeout(() => setReady(true), reduce ? 0 : 7000);
    return () => window.clearTimeout(id);
  }, [reduce]);
  useEffect(() => {
    if (ready) enter.current?.focus({ preventScroll: true });
  }, [ready]);
  const nameSize = (n: string) => ({
    fontSize: `calc(clamp(2.4rem,9vw,6rem) * ${fit(n)})`,
  });
  const show = (delay: number, from: Pose, to: Pose, duration?: number) =>
    pose(ready, delay, from, to, duration);

  return (
    <motion.div
      className="wzk-root absolute inset-0 overflow-hidden bg-[#080808] text-white"
      animate={opening ? { opacity: 0 } : { opacity: 1 }}
      transition={{ duration: 0.9, ease }}
      onClick={() => setReady(true)}
    >
      {/* Scenes 02–03: a beam of light widens across the hall; the silhouette resolves */}
      <motion.div
        className="absolute inset-0 motion-reduce:hidden"
        aria-hidden
        initial={{ clipPath: "inset(0% 49.5% 0% 49.5%)", opacity: 0 }}
        animate={
          ready
            ? { clipPath: "inset(0% 0% 0% 0%)", opacity: 0 }
            : {
                clipPath: [
                  "inset(0% 49.5% 0% 49.5%)",
                  "inset(0% 38% 0% 38%)",
                  "inset(0% 0% 0% 0%)",
                  "inset(0% 0% 0% 0%)",
                ],
                opacity: [0, 1, 1, 0],
              }
        }
        transition={
          ready
            ? { duration: 0 }
            : { delay: 0.5, duration: 4.6, times: [0, 0.35, 0.7, 1], ease }
        }
      >
        <Still kind="hall" />
      </motion.div>

      {/* Scene 07: letterbox bars draw back on the full-frame portrait */}
      <motion.div
        className={`absolute inset-0 ${STILL}`}
        aria-hidden
        {...show(
          4.4,
          { opacity: 0, scale: 1.06 },
          { opacity: 1, scale: 1 },
          1.4,
        )}
      >
        <Still kind="doorway" />
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(180deg, rgb(8 8 8 / 0.5), rgb(8 8 8 / 0.05) 35%, rgb(8 8 8 / 0.35) 45%, rgb(8 8 8 / 0.92) 68%, #080808 92%)",
          }}
        />
      </motion.div>
      <motion.div
        className="absolute inset-x-0 top-0 h-[13%] bg-[#080808] motion-reduce:hidden"
        aria-hidden
        {...show(4.6, { y: "0%" }, { y: "-100%" }, 1.1)}
      />
      <motion.div
        className="absolute inset-x-0 bottom-0 h-[13%] bg-[#080808] motion-reduce:hidden"
        aria-hidden
        {...show(4.6, { y: "0%" }, { y: "100%" }, 1.1)}
      />

      <div
        className="wzk-grain pointer-events-none absolute inset-0"
        aria-hidden
      />

      {/* Scenes 04–06 and 08: title, credits, date */}
      <div className="absolute inset-x-5 bottom-[19%] text-center sm:inset-x-10">
        <motion.p
          className={`wzk-code text-white/85 ${STILL}`}
          {...show(2.4, { opacity: 0, y: 8 }, { opacity: 1, y: 0 }, 1.4)}
        >
          {s.storyOfTwo}
        </motion.p>
        <h2 className="w-display wzk-title wzk-break mt-5 leading-[1]">
          <motion.span
            className={`block ${STILL}`}
            style={nameSize(bride)}
            {...show(
              3.3,
              { opacity: 0, filter: "blur(6px)" },
              { opacity: 1, filter: "blur(0px)" },
              1.2,
            )}
          >
            {bride}
          </motion.span>
          <motion.span
            className={`my-2 block text-lg text-white/75 ${STILL}`}
            {...show(3.8, { opacity: 0 }, { opacity: 1 }, 0.8)}
          >
            &amp;
          </motion.span>
          <motion.span
            className={`block ${STILL}`}
            style={nameSize(groom)}
            {...show(
              4.0,
              { opacity: 0, filter: "blur(6px)" },
              { opacity: 1, filter: "blur(0px)" },
              1.2,
            )}
          >
            {groom}
          </motion.span>
        </h2>
        {date && (
          <motion.p
            className={`wzk-code mt-5 text-white/85 ${STILL}`}
            {...show(5.6, { opacity: 0 }, { opacity: 1 }, 0.9)}
          >
            {s.reel} · {date}
          </motion.p>
        )}
      </div>

      {/* Scene 09: enter */}
      <motion.div
        className={`absolute inset-x-0 bottom-[6%] text-center ${STILL}`}
        {...show(6.1, { opacity: 0, y: 10 }, { opacity: 1, y: 0 }, 0.9)}
      >
        <button
          ref={enter}
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onOpen();
          }}
          disabled={opening}
          className="wzk-code inline-flex min-h-12 items-center gap-3 border border-white px-8 text-white transition-colors hover:bg-white hover:text-[#080808]"
        >
          <span aria-hidden>▶</span> {s.watch}
        </button>
      </motion.div>

      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          setReady(true);
        }}
        autoFocus
        className={`wzk-code absolute top-4 right-4 z-10 min-h-10 border border-white/40 px-4 text-white motion-reduce:hidden ${ready ? "invisible" : ""}`}
      >
        {skip[locale] ?? skip.en}
      </button>
    </motion.div>
  );
}
