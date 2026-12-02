"use client";

import { motion } from "framer-motion";
import type { TemplateIntroProps } from "../extension";
import { bellissimoStrings } from "./strings";

const ease = [0.22, 1, 0.36, 1] as const;
const ART = "/templates/bellissimo";

/** One triangle of the envelope, stretched to the full screen (viewBox 0–100). */
function Facet({ points, fill, shadow }: { points: string; fill: string; shadow: string }) {
  return (
    <svg
      viewBox="0 0 100 100"
      preserveAspectRatio="none"
      className="pointer-events-none absolute inset-0 size-full overflow-visible"
      style={{ filter: shadow }}
      aria-hidden
      focusable="false"
    >
      <polygon points={points} fill={fill} />
    </svg>
  );
}

/**
 * Bellissimo opening: a navy envelope sealed with a gold wax seal and a sprig of baby's breath.
 * Tapping the seal sends the flap up and the envelope down, revealing the invitation.
 * The seal is the button; reduced motion gets a plain fade (the markup never depends on it).
 */
export function BellissimoIntro({ opening, reduce, groom, bride, date, locale, onOpen }: TemplateIntroProps) {
  const s = bellissimoStrings[locale] ?? bellissimoStrings.en;
  // The shared Intro removes the overlay about 0.9s after the tap; the expo-out ease is nearly done by then.
  const t = reduce ? { duration: 0.25 } : { duration: 1.6, ease };
  const away = (y: string) => (opening ? (reduce ? { opacity: 0 } : { y, opacity: 0 }) : { y: "0%", opacity: 1 });

  return (
    <div className="wzb-intro absolute inset-0 overflow-hidden">
      {/* Envelope body, left, right and bottom facets, with the couple on the lower flap. */}
      <motion.div className="absolute inset-0" initial={false} animate={away("100%")} transition={t}>
        <div className="absolute inset-0 bg-[#0c1a2d]" />
        <Facet points="0,0 50,50 0,100" fill="#121e33" shadow="drop-shadow(6px 4px 10px rgba(0,0,0,0.4))" />
        <Facet points="100,0 100,100 50,50" fill="#121e33" shadow="drop-shadow(-6px 4px 10px rgba(0,0,0,0.4))" />
        <Facet points="0,100 50,50 100,100" fill="#162540" shadow="drop-shadow(0 -8px 14px rgba(0,0,0,0.45))" />
        <div className="wzb-env-texture absolute inset-0" aria-hidden />
        <div className="absolute inset-x-0 bottom-[7svh] px-6 text-center">
          <p className="wzb-intro-names">
            {groom} <span aria-hidden>♡</span>
            <span className="sr-only">{" & "}</span> {bride}
          </p>
          {date && <p className="wzb-intro-date">{date}</p>}
        </div>
      </motion.div>

      {/* Upper flap. */}
      <motion.div
        className="pointer-events-none absolute inset-x-0 top-0 h-1/2"
        initial={false}
        animate={away("-100%")}
        transition={t}
      >
        <svg
          viewBox="0 0 100 50"
          preserveAspectRatio="none"
          className="absolute inset-0 size-full overflow-visible"
          style={{ filter: "drop-shadow(0 12px 20px rgba(0,0,0,0.75)) drop-shadow(0 2px 4px rgba(0,0,0,0.4))" }}
          aria-hidden
          focusable="false"
        >
          <polygon points="0,0 100,0 50,50" fill="#1b2a4a" />
        </svg>
        <div className="absolute inset-0" style={{ clipPath: "polygon(0 0, 100% 0, 50% 100%)" }} aria-hidden>
          <div className="absolute inset-0" style={{ background: "linear-gradient(to bottom, rgba(255,255,255,0.07), rgba(0,0,0,0.18))" }} />
          <div className="wzb-env-texture absolute inset-0" />
        </div>
      </motion.div>

      {/* Seal and sprig: both lift away together. */}
      <motion.div
        className="absolute top-1/2 left-1/2 z-10 -translate-x-1/2 -translate-y-1/2"
        initial={false}
        animate={opening ? (reduce ? { opacity: 0 } : { y: "-105vh", opacity: 0, scale: 0.95 }) : { y: 0, opacity: 1, scale: 1 }}
        transition={t}
      >
        <div className="relative grid place-items-center">
          {/* eslint-disable-next-line @next/next/no-img-element -- static template artwork */}
          <img
            src={`${ART}/bouquet.webp`}
            width={303}
            height={463}
            alt=""
            decoding="async"
            className="wzb-sprig pointer-events-none absolute bottom-[38%] left-1/2 -translate-x-1/2"
            aria-hidden
          />
          <button
            type="button"
            onClick={onOpen}
            disabled={opening}
            aria-label={s.open}
            autoFocus
            className="wzb-seal relative block rounded-full"
          >
            {/* eslint-disable-next-line @next/next/no-img-element -- static template artwork */}
            <img src={`${ART}/wax-seal.webp`} width={360} height={372} alt="" decoding="async" fetchPriority="high" className="wzb-seal-img block" />
          </button>
        </div>
        <p className="wzb-intro-hint" aria-hidden>
          {s.tapSeal}
        </p>
      </motion.div>
    </div>
  );
}
