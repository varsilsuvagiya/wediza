"use client";

import { motion } from "framer-motion";
import type { TemplateIntroProps } from "../extension";
import { Seal } from "./seal";
import { cathedralStrings, initial } from "./strings";

/** Time the shared Intro keeps this opening on screen after the tap (see intro.tsx). */
export const CATHEDRAL_OPEN_MS = 2100;

const easeIn = [0.4, 0, 1, 1] as const;
const easeInOut = [0.4, 0, 0.2, 1] as const;

/**
 * Cathedral opening: a black envelope sealed with a gold wax seal and a sprig of baby's breath.
 * Tap the seal: it drops away, the flap turns over (3D), then the whole envelope fades.
 * Reduced motion gets a plain fade. The seal is the button; the markup never depends on the preference.
 */
export function CathedralIntro({ opening, reduce, groom, bride, onOpen, locale }: TemplateIntroProps) {
  const s = cathedralStrings[locale] ?? cathedralStrings.en;
  return (
    <motion.div
      className="wzc-intro absolute inset-0 overflow-hidden bg-[#080808] select-none"
      initial={false}
      animate={opening ? (reduce ? { opacity: 0 } : { opacity: [1, 1, 0], scale: [1, 1, 1.08] }) : { opacity: 1, scale: 1 }}
      transition={reduce ? { duration: 0.25 } : { duration: 2, times: [0, 0.65, 1], ease: easeInOut }}
    >
      <div className="absolute inset-0 overflow-hidden" style={{ perspective: "2000px" }}>
        {/* Inside of the envelope, with the couple's initials appearing as it opens */}
        <div className="absolute inset-0 flex items-center justify-center bg-[#0a0a0a]">
          <div className="wzc-noise pointer-events-none absolute inset-0" />
          <motion.p
            className="wzc-intro-initials"
            initial={false}
            animate={{ opacity: opening ? 1 : 0 }}
            transition={{ duration: 0.6, delay: opening ? 0.7 : 0 }}
            aria-hidden
          >
            {initial(groom)} &amp; {initial(bride)}
          </motion.p>
        </div>

        {/* Left, right and bottom flaps */}
        <div className="absolute inset-0 z-20" style={{ filter: "drop-shadow(10px 0 20px rgba(0,0,0,0.65))" }}>
          <div className="wzc-face wzc-face-l" />
        </div>
        <div className="absolute inset-0 z-20" style={{ filter: "drop-shadow(-10px 0 20px rgba(0,0,0,0.65))" }}>
          <div className="wzc-face wzc-face-r" />
        </div>
        <div className="absolute inset-0 z-[25]" style={{ filter: "drop-shadow(0 -10px 20px rgba(0,0,0,0.7))" }}>
          <div className="wzc-face wzc-face-b" />
        </div>

        {/* Top flap: front is black with a gold edge, back is the lining */}
        <motion.div
          className="absolute inset-x-0 top-0 h-full origin-top"
          style={{ transformStyle: "preserve-3d" }}
          initial={false}
          animate={opening ? (reduce ? { rotateX: 0, zIndex: 30 } : { rotateX: 180, zIndex: 5 }) : { rotateX: 0, zIndex: 30 }}
          transition={reduce ? { duration: 0 } : { duration: 0.8, delay: opening ? 0.5 : 0, ease: easeInOut }}
        >
          <div className="wzc-face wzc-flap-front">
            <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="pointer-events-none absolute inset-0 size-full" aria-hidden focusable="false">
              <path d="M0,0 L50,50.5 L100,0" fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="1" vectorEffect="non-scaling-stroke" />
              <path d="M0,0 L50,50.5 L100,0" fill="none" stroke="rgba(212,175,55,0.8)" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
            </svg>
          </div>
          <div className="wzc-face wzc-flap-back">
            <div className="wzc-lining">
              <div />
            </div>
          </div>
        </motion.div>

        {/* Seal and sprig drop away when tapped */}
        <motion.div
          className="wzc-seal-box absolute top-1/2 left-1/2 z-[35] -translate-x-1/2 -translate-y-1/2"
          initial={false}
          animate={opening ? (reduce ? { opacity: 0 } : { y: 35, opacity: 0 }) : { y: 0, opacity: 1 }}
          transition={{ duration: 0.5, ease: easeIn }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element -- static template artwork */}
          <img src="/templates/cathedral/flowers.webp" width={520} height={700} alt="" decoding="async" className="wzc-sprig" aria-hidden />
          <button type="button" onClick={onOpen} disabled={opening} aria-label={s.open} autoFocus className="wzc-seal-btn">
            <span className="wzc-seal-glow" aria-hidden />
            <Seal groom={groom} bride={bride} />
          </button>
        </motion.div>
      </div>

      <p className={`wzc-intro-hint ${opening ? "wzc-hint-off" : ""}`} aria-hidden>
        {s.tapSeal}
      </p>
    </motion.div>
  );
}
