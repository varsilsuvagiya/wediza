"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import type { SiteLocale } from "../../engine/types";
import type { TemplateIntroProps } from "../extension";

const ease = [0.45, 0, 0.2, 1] as const;

const words: Record<SiteLocale, { tagline: string; enter: string; skip: string; invited: string; wording: string }> = {
  en: { tagline: "Under the same stars, we begin forever.", enter: "Discover our celebration", skip: "Skip", invited: "Together with their families", wording: "request the pleasure of your company" },
  gu: { tagline: "એક જ આકાશ નીચે, આપણું સદાકાળ શરૂ થાય છે.", enter: "અમારી ઉજવણી જુઓ", skip: "છોડો", invited: "પરિવારજનો સાથે", wording: "આપની હાજરીની વિનંતી કરે છે" },
  hi: { tagline: "एक ही आसमान के नीचे, हमारा हमेशा शुरू होता है।", enter: "हमारा उत्सव देखें", skip: "छोड़ें", invited: "परिवारजनों के साथ", wording: "आपकी उपस्थिति का अनुरोध करते हैं" },
};

const first = (s: string) => Array.from(s.trim())[0] ?? "";

/** Fireflies: fixed positions/timings so server and client markup match. */
const FLIES: [number, number, number, number][] = [
  [44, 64, 6, 0], [52, 70, 5, 1.2], [38, 76, 7, 0.6], [60, 74, 5, 2.1], [47, 82, 8, 1.6], [56, 86, 6, 0.3],
  [31, 70, 4, 2.6], [67, 66, 4, 1.9], [41, 90, 9, 0.9], [63, 92, 7, 2.4], [50, 60, 3, 1.1], [35, 84, 5, 3.0],
  [70, 80, 5, 0.4], [28, 78, 4, 1.4], [58, 63, 3, 2.8], [45, 72, 4, 3.3],
];

function Layer({ name, className, eager }: { name: string; className?: string; eager?: boolean }) {
  return (
    <picture>
      <source media="(max-width: 767px)" srcSet={`/templates/lavender/${name}-m.webp`} />
      { }
      <img src={`/templates/lavender/${name}.webp`} alt="" width={1920} height={1200} decoding="async" loading={eager ? "eager" : "lazy"} className={className ?? "absolute inset-0 size-full object-cover"} />
    </picture>
  );
}

/**
 * Lavender Dreams opening: twilight; the moon rises; mountains, field and foreground lavender rise
 * as separate depth layers; fireflies light the path; a gentle push along the path (each layer at
 * its own rate); an ivory card with monogram, names, date and wording, then "Under the same stars,
 * we begin forever." and "Discover our celebration". Skip (or a tap) jumps to the end. Markup never
 * depends on reduced motion; reduced motion shows the final frame still (CSS).
 */
export function LavenderIntro({ opening, reduce, groom, bride, date, locale, onOpen }: TemplateIntroProps) {
  const w = words[locale] ?? words.en;
  const [ready, setReady] = useState(false);
  const enter = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const id = window.setTimeout(() => setReady(true), reduce ? 0 : 5000);
    return () => window.clearTimeout(id);
  }, [reduce]);
  useEffect(() => {
    if (ready) enter.current?.focus({ preventScroll: true });
  }, [ready]);

  const still = "motion-reduce:!opacity-100 motion-reduce:![transform:none]";
  // Each layer: rise in, then push forward at its own rate.
  const layer = (delay: number, rise: string, push: number) => ({
    initial: { opacity: 0, y: rise, scale: 1 },
    animate: ready ? { opacity: 1, y: "0%", scale: push } : { opacity: [0, 1, 1, 1], y: [rise, "0%", "0%", "0%"], scale: [1, 1, 1, push] },
    transition: ready ? { duration: 0 } : { delay, duration: 4.4 - delay + 0.6, times: [0, 0.32, 0.62, 1], ease },
  });

  return (
    <motion.div
      className="absolute inset-0 overflow-hidden"
      style={{ background: "linear-gradient(180deg, #1c142d 0%, #342544 45%, #59617f 100%)" }}
      animate={opening ? { opacity: 0 } : { opacity: 1 }}
      transition={{ duration: 0.9, ease }}
      onClick={() => setReady(true)}
    >
      <style>{`
        @keyframes wzl-fly { 0% { transform: translate(0,0); opacity: .25 } 50% { transform: translate(14px,-18px); opacity: 1 } 100% { transform: translate(-8px,-30px); opacity: .3 } }
        @media (prefers-reduced-motion: no-preference) { .wzl-ifly { animation: wzl-fly 6s ease-in-out infinite alternate; } }
        .wzl-itag:lang(en), .wzl-ibtn:lang(en) { letter-spacing: 0.24em; text-transform: uppercase; }
      `}</style>

      {/* Depth layers (origin low-centre: the path recedes there) */}
      <motion.div className={`absolute inset-0 origin-[50%_60%] ${still}`} {...layer(0.6, "6%", 1.03)} aria-hidden>
        <Layer name="layer-sky" eager />
      </motion.div>
      <motion.div className={`absolute inset-0 origin-[50%_60%] ${still}`} {...layer(1.6, "5%", 1.06)} aria-hidden>
        <Layer name="layer-mountains" eager />
      </motion.div>
      <motion.div className={`absolute inset-0 origin-[50%_60%] ${still}`} {...layer(1.9, "9%", 1.13)} aria-hidden>
        <Layer name="layer-field" eager />
      </motion.div>
      <motion.div className={`absolute inset-0 origin-[50%_60%] ${still}`} {...layer(2.2, "16%", 1.28)} aria-hidden>
        <Layer name="layer-fore" eager />
      </motion.div>

      {/* Fireflies along the path */}
      <motion.div className={`pointer-events-none absolute inset-0 ${still}`} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={ready ? { duration: 0 } : { delay: 2.6, duration: 0.8 }} aria-hidden>
        {FLIES.map(([x, y, s, d], i) => (
          <span key={i} className="wzl-ifly absolute rounded-full" style={{ left: `${x}%`, top: `${y}%`, width: s, height: s, animationDelay: `${-d}s`, background: "#ffe39a", boxShadow: "0 0 10px 4px rgba(255,214,130,0.55)" }} />
        ))}
      </motion.div>

      {/* Readability veil under the card */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2" style={{ background: "linear-gradient(180deg, transparent, rgba(28,20,45,0.55))" }} aria-hidden />

      {/* Invitation card */}
      <motion.div
        className={`absolute bottom-[4%] left-1/2 w-[min(88vw,380px)] -translate-x-1/2 sm:bottom-[6%] ${still}`}
        initial={{ opacity: 0, y: 24 }}
        animate={ready ? { opacity: 1, y: 0 } : { opacity: [0, 0, 1], y: [24, 24, 0] }}
        transition={ready ? { duration: 0 } : { delay: 4.2, duration: 0.8, times: [0, 0.01, 1], ease }}
      >
        <div className="relative px-6 pt-7 pb-7 text-center shadow-[0_30px_80px_-20px_rgba(15,8,25,0.8)]" style={{ background: "#fbf7f0", color: "#342544" }}>
          <span className="pointer-events-none absolute inset-2 border" style={{ borderColor: "#d4b77c" }} aria-hidden />
          <div className="relative mx-auto grid size-14 place-items-center rounded-full border" style={{ borderColor: "#d4b77c" }} aria-hidden>
            <svg viewBox="0 0 40 40" className="absolute -top-3 left-1/2 size-6 -translate-x-1/2">
              <path d="M26 6a12 12 0 1 0 8 18A14 14 0 0 1 26 6Z" fill="#d4b77c" />
            </svg>
            <span className="w-display text-xl italic">
              {first(groom)}
              <span className="mx-px text-sm" style={{ color: "#76549c" }}>
                &amp;
              </span>
              {first(bride)}
            </span>
          </div>
          <p className="wzl-itag mt-4 text-[0.66rem]" style={{ color: "#5a4f66" }}>
            {w.invited}
          </p>
          <h2 className="w-display mt-2 text-[clamp(2rem,8.5vw,2.7rem)] leading-[1.05] break-words" style={{ color: "#342544" }}>
            {groom} <span className="text-[0.6em] italic" style={{ color: "#76549c" }}>&amp;</span> {bride}
          </h2>
          <p className="w-body mt-2 text-sm" style={{ color: "#5a4f66" }}>
            {w.wording}
          </p>
          {date && <p className="w-display mt-2 text-lg">{date}</p>}
          <p className="w-display mt-3 text-base italic" style={{ color: "#76549c" }}>
            {w.tagline}
          </p>
          <button
            ref={enter}
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onOpen();
            }}
            disabled={opening}
            className="wzl-ibtn mt-5 rounded-full px-6 py-3 text-[0.7rem] text-[#fbf7f0]"
            style={{ background: "#342544" }}
          >
            {w.enter}
          </button>
        </div>
      </motion.div>

      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          setReady(true);
        }}
        autoFocus
        className={`absolute top-4 right-4 z-10 rounded-full border border-[#d4b77c]/60 px-4 py-1.5 text-xs text-[#fbf7f0] motion-reduce:hidden ${ready ? "invisible" : ""}`}
      >
        {w.skip}
      </button>
    </motion.div>
  );
}
