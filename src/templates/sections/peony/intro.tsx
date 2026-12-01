"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import type { SiteLocale } from "../../engine/types";
import type { TemplateIntroProps } from "../extension";
import { PeonyCanvas } from "./peony-canvas";

const ease = [0.22, 1, 0.36, 1] as const;

const words: Record<SiteLocale, { tagline: string; enter: string; skip: string; invited: string }> = {
  en: { tagline: "Two Hearts. One Beautiful Beginning.", enter: "Enter our love story", skip: "Skip", invited: "You are invited" },
  gu: { tagline: "બે હૃદય. એક સુંદર શરૂઆત.", enter: "અમારી પ્રેમકથામાં પધારો", skip: "છોડો", invited: "આપને આમંત્રણ છે" },
  hi: { tagline: "दो दिल. एक सुंदर शुरुआत.", enter: "हमारी प्रेम कहानी में पधारें", skip: "छोड़ें", invited: "आप आमंत्रित हैं" },
};

/** Warm out-of-focus garden lights: fixed positions so server and client markup match. */
const BOKEH: [number, number, number, number][] = [
  [8, 18, 46, 0.35], [18, 72, 28, 0.25], [27, 34, 18, 0.3], [36, 84, 40, 0.18], [62, 12, 24, 0.28], [71, 66, 52, 0.2],
  [82, 28, 30, 0.32], [90, 78, 22, 0.26], [54, 90, 34, 0.16], [44, 8, 14, 0.3], [95, 48, 38, 0.18], [4, 52, 20, 0.22],
];

const first = (s: string) => Array.from(s.trim())[0] ?? "";

/**
 * Blush Bloom opening: a dark secret garden with warm lights; a giant 3D peony bud blooms; an ivory
 * invitation card with a gold monogram rises from its heart; names, tagline and "Enter our love story".
 * Skip is visible from the first frame and jumps to the open card. Until three.js is ready (or if
 * WebGL is unavailable) a rendered still of the same peony is shown. Markup never depends on
 * reduced motion; reduced motion is applied with CSS (motion-reduce:) and by completing the bloom.
 */
export function PeonyIntro({ opening, reduce, groom, bride, date, locale, onOpen }: TemplateIntroProps) {
  const w = words[locale] ?? words.en;
  const [play, setPlay] = useState(false);
  const [skipped, setSkipped] = useState(false);
  const [card, setCard] = useState(false);
  const enter = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const id = window.setTimeout(() => setPlay(true), 700);
    // Safety net: the card always appears, even if WebGL never starts.
    const safety = window.setTimeout(() => setCard(true), 5200);
    return () => {
      window.clearTimeout(id);
      window.clearTimeout(safety);
    };
  }, []);
  useEffect(() => {
    if (!reduce) return;
    const id = window.setTimeout(() => setCard(true), 0);
    return () => window.clearTimeout(id);
  }, [reduce]);
  useEffect(() => {
    if (card) enter.current?.focus({ preventScroll: true });
  }, [card]);
  const bloomed = useCallback(() => setCard(true), []);
  const skip = () => {
    setSkipped(true);
    setCard(true);
  };
  const show = card ? { opacity: 1, y: 0, scale: 1 } : { opacity: 0, y: 40, scale: 0.86 };
  const t = (delay: number) => (skipped ? { duration: 0 } : { delay, duration: 0.8, ease });
  const still = "motion-reduce:!opacity-100 motion-reduce:![transform:none]";

  return (
    <motion.div
      className="absolute inset-0 overflow-hidden"
      style={{ background: "radial-gradient(ellipse 70% 60% at 50% 55%, #4a2e3b 0%, #2c1b24 55%, #1a1016 100%)" }}
      animate={opening ? { opacity: 0, scale: 1.04 } : { opacity: 1, scale: 1 }}
      transition={{ duration: 0.8, ease }}
    >
      <style>{`
        @keyframes wzp-twinkle { from { transform: scale(0.85); } to { transform: scale(1.15); } }
        @media (prefers-reduced-motion: no-preference) { .wzp-bokeh { animation: wzp-twinkle 5s ease-in-out infinite alternate; } }
        .wzp-label:lang(en), .wzp-enter:lang(en) { letter-spacing: 0.24em; text-transform: uppercase; }
      `}</style>
      {/* Secret garden: warm lights far away */}
      {BOKEH.map(([x, y, s, o], i) => (
        <span
          key={i}
          className="wzp-bokeh pointer-events-none absolute rounded-full"
          style={{ left: `${x}%`, top: `${y}%`, width: s, height: s, opacity: o, animationDelay: `${-i * 0.7}s`, background: "radial-gradient(circle, #ffd9a8 0%, rgba(255,200,160,0.4) 45%, transparent 70%)", filter: "blur(2px)" }}
          aria-hidden
        />
      ))}

      {/* The peony: bud → bloom. Rendered still until 3D is ready. */}
      <PeonyCanvas
        mode="intro"
        play={play}
        complete={skipped || reduce}
        duration={2600}
        onBloomed={bloomed}
        className="absolute inset-x-0 top-0 bottom-[30%] sm:top-0 sm:bottom-[14%]"
        fallback={
          // eslint-disable-next-line @next/next/no-img-element -- static rendered artwork
          <img src={card ? "/templates/peony/peony-bloom.webp" : "/templates/peony/peony-bud.webp"} alt="" width={card ? 1518 : 461} height={card ? 916 : 324} className="absolute top-1/2 left-1/2 w-[min(70vw,520px)] -translate-x-1/2 -translate-y-1/2" />
        }
      />

      {/* Invitation card rising from the heart of the flower */}
      <motion.div
        className={`absolute top-[66%] left-1/2 w-[min(78vw,340px)] -translate-x-1/2 -translate-y-1/2 sm:top-[60%] ${still}`}
        initial={{ opacity: 0, y: 40, scale: 0.86 }}
        animate={show}
        transition={t(0.1)}
      >
        <div className="relative rounded-[3px] px-7 pt-9 pb-8 text-center shadow-[0_30px_80px_-20px_rgba(20,8,14,0.7)]" style={{ background: "linear-gradient(180deg,#fffaf2,#fbf1e4)", color: "#754957" }}>
          <span className="pointer-events-none absolute inset-2 rounded-[2px] border" style={{ borderColor: "#d6b47c" }} aria-hidden />
          <span className="pointer-events-none absolute inset-[11px] rounded-[2px] border" style={{ borderColor: "color-mix(in oklab, #d6b47c 45%, transparent)" }} aria-hidden />
          <div className="mx-auto grid size-16 place-items-center rounded-full border" style={{ borderColor: "#d6b47c" }} aria-hidden>
            <span className="w-display text-2xl italic">
              {first(groom)}
              <span className="mx-0.5 text-base" style={{ color: "#b38a5a" }}>
                &amp;
              </span>
              {first(bride)}
            </span>
          </div>
          <motion.p className={`wzp-label mt-5 text-[0.7rem] ${still}`} style={{ color: "#8a6a4a" }} initial={{ opacity: 0 }} animate={{ opacity: card ? 1 : 0 }} transition={t(0.5)}>
            {w.invited}
          </motion.p>
          <motion.h2 className={`w-display mt-2 text-[clamp(2.2rem,9vw,3rem)] leading-[1.02] break-words ${still}`} initial={{ opacity: 0, y: 10 }} animate={card ? { opacity: 1, y: 0 } : { opacity: 0, y: 10 }} transition={t(0.65)}>
            {groom}
            <span className="block text-[0.55em] italic" style={{ color: "#a7716f" }}>
              &amp;
            </span>
            {bride}
          </motion.h2>
          <motion.div className={still} initial={{ opacity: 0 }} animate={{ opacity: card ? 1 : 0 }} transition={t(0.95)}>
            {date && <p className="w-body mt-3 text-sm">{date}</p>}
            <p className="w-display mt-4 text-lg italic">{w.tagline}</p>
          </motion.div>
          <motion.button
            ref={enter}
            type="button"
            onClick={onOpen}
            disabled={opening || !card}
            className={`wzp-enter mt-6 rounded-full px-6 py-3 text-[0.72rem] text-[#fff8ef] disabled:cursor-default ${still} motion-reduce:!pointer-events-auto`}
            style={{ background: "#754957" }}
            initial={{ opacity: 0 }}
            animate={{ opacity: card ? 1 : 0 }}
            transition={t(1.2)}
          >
            {w.enter}
          </motion.button>
        </div>
      </motion.div>

      <button
        type="button"
        onClick={skip}
        autoFocus
        className={`absolute top-4 right-4 z-10 rounded-full border border-[#f2c6cb]/50 px-4 py-1.5 text-xs text-[#fff8ef] backdrop-blur-sm motion-reduce:hidden ${card ? "invisible" : ""}`}
      >
        {w.skip}
      </button>
    </motion.div>
  );
}
