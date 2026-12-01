"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import type { SiteLocale } from "../../engine/types";
import type { TemplateIntroProps } from "../extension";

const ease = [0.65, 0, 0.35, 1] as const;

const words: Record<SiteLocale, { tagline: string; enter: string; skip: string; invited: string }> = {
  en: { tagline: "Where two hearts grow together", enter: "Enter the garden", skip: "Skip", invited: "You are invited" },
  gu: { tagline: "જ્યાં બે હૃદય સાથે ખીલે છે", enter: "બગીચામાં પધારો", skip: "છોડો", invited: "આપને આમંત્રણ છે" },
  hi: { tagline: "जहाँ दो दिल साथ खिलते हैं", enter: "बाग़ में पधारें", skip: "छोड़ें", invited: "आप आमंत्रित हैं" },
};

const first = (s: string) => Array.from(s.trim())[0] ?? "";

/** Leaf silhouettes framing the dark garden (fixed positions: identical server/client markup). */
const LEAVES: [number, number, number, number][] = [
  [-4, 6, 34, 30], [88, -4, 30, 200], [-6, 70, 40, -20], [86, 64, 36, 160], [12, -8, 22, 120], [70, 86, 26, -60],
];

function Leaf() {
  return (
    <svg viewBox="0 0 100 160" className="size-full" aria-hidden>
      <path d="M50 0C80 30 92 80 70 130C62 148 56 156 50 160C44 156 38 148 30 130C8 80 20 30 50 0Z" fill="#0d261c" />
      <path d="M50 8V156M50 40l-18 14M50 64l20 14M50 90l-22 16M50 112l18 14" stroke="#173a2d" strokeWidth="2" fill="none" />
    </svg>
  );
}

/** One glass door leaf: iron frame, glazing bars, tinted glass with a travelling glint. */
function DoorLeaf({ side }: { side: "left" | "right" }) {
  return (
    <svg viewBox="0 0 100 240" preserveAspectRatio="none" className="size-full" aria-hidden>
      <defs>
        <linearGradient id={`wzg-glass-${side}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#dff0e6" stopOpacity="0.32" />
          <stop offset="0.5" stopColor="#bcd9cf" stopOpacity="0.14" />
          <stop offset="1" stopColor="#9cc2b3" stopOpacity="0.26" />
        </linearGradient>
      </defs>
      <rect x="0" y="0" width="100" height="240" fill={`url(#wzg-glass-${side})`} />
      <g stroke="#1f3a2e" fill="none">
        <rect x="3" y="3" width="94" height="234" strokeWidth="6" />
        <path d="M3 150H97M50 3V150M3 76H97" strokeWidth="3.5" />
        <path d="M3 196H97" strokeWidth="3" />
      </g>
      <rect x={side === "left" ? 82 : 12} y="160" width="5" height="30" rx="2" fill="#cbb486" />
    </svg>
  );
}

/**
 * Garden Romance opening: a dark garden; first light slides in; the iron-and-glass entrance appears
 * with the sunlit interior glowing through; the double glass doors swing open in perspective; the
 * view eases into the garden; an ivory card with monogram, names, date, "Where two hearts grow
 * together" and "Enter the garden". Skip (or a tap) jumps to the end. Markup never depends on
 * reduced motion; reduced motion hides the doors with CSS and shows the card still.
 */
export function GlasshouseIntro({ opening, reduce, groom, bride, date, locale, onOpen }: TemplateIntroProps) {
  const w = words[locale] ?? words.en;
  const [ready, setReady] = useState(false);
  const enter = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const id = window.setTimeout(() => setReady(true), reduce ? 0 : 4400);
    return () => window.clearTimeout(id);
  }, [reduce]);
  useEffect(() => {
    if (ready) enter.current?.focus({ preventScroll: true });
  }, [ready]);

  const tr = (delay: number, duration: number) => (ready ? { duration: 0 } : { delay, duration, ease });
  const still = "motion-reduce:!opacity-100 motion-reduce:![transform:none]";

  return (
    <motion.div
      className="absolute inset-0 overflow-hidden"
      style={{ background: "#173a2d" }}
      animate={opening ? { opacity: 0 } : { opacity: 1 }}
      transition={{ duration: 0.8, ease }}
      onClick={() => setReady(true)}
    >
      <style>{`
        @keyframes wzg-sway { from { transform: rotate(-3deg); } to { transform: rotate(3deg); } }
        @keyframes wzg-glint { from { transform: translateX(-120%) skewX(-18deg); } to { transform: translateX(220%) skewX(-18deg); } }
        @media (prefers-reduced-motion: no-preference) {
          .wzg-ileaf { animation: wzg-sway 7s ease-in-out infinite alternate; }
          .wzg-glint::after { content: ""; position: absolute; inset: 0; width: 35%; background: linear-gradient(90deg, transparent, rgba(255,250,235,0.45), transparent); animation: wzg-glint 2.6s 2.2s ease-in-out 1 both; }
        }
        .wzg-itag:lang(en), .wzg-ibtn:lang(en) { letter-spacing: 0.24em; text-transform: uppercase; }
      `}</style>

      {/* Dark garden: leaf silhouettes */}
      {LEAVES.map(([x, y, s, r], i) => (
        <span key={i} className="wzg-ileaf pointer-events-none absolute" style={{ left: `${x}%`, top: `${y}%`, width: `${s}vmin`, height: `${s * 1.6}vmin`, rotate: `${r}deg`, animationDelay: `${-i * 1.3}s`, transformOrigin: "50% 100%" }} aria-hidden>
          <Leaf />
        </span>
      ))}

      {/* First light: warm shafts from above */}
      <motion.div
        className={`pointer-events-none absolute inset-0 ${still}`}
        style={{ background: "linear-gradient(200deg, rgba(255,232,180,0.42) 0%, transparent 38%), linear-gradient(170deg, transparent 20%, rgba(255,226,170,0.18) 28%, transparent 36%), linear-gradient(185deg, transparent 40%, rgba(255,232,186,0.14) 47%, transparent 54%)", mixBlendMode: "screen" }}
        initial={{ opacity: 0, x: -60 }}
        animate={{ opacity: 1, x: 0 }}
        transition={tr(0.6, 1.0)}
        aria-hidden
      />

      {/* The entrance: arch + doors, the garden glowing through */}
      <motion.div
        className={`absolute top-[46%] left-1/2 aspect-[100/150] w-[min(76vw,400px,calc(64svh*0.667))] -translate-x-1/2 -translate-y-1/2 ${still}`}
        initial={{ opacity: 0, scale: 0.94 }}
        animate={ready ? { opacity: 1, scale: 1.03 } : { opacity: 1, scale: [0.94, 1, 1, 1.07] }}
        transition={ready ? { duration: 0 } : { delay: 1.4, duration: 3.0, times: [0, 0.27, 0.67, 1], ease }}
        style={{ perspective: 1100 }}
        aria-hidden
      >
        {/* sunlit interior seen through the doorway */}
        <div className="absolute inset-x-[6%] top-[34%] bottom-0 overflow-hidden" style={{ background: "#a8b9a1" }}>
          {/* eslint-disable-next-line @next/next/no-img-element -- static rendered artwork */}
          <img src="/templates/glasshouse/interior-m.webp" alt="" width={900} height={1400} className="size-full object-cover" />
          <div className="absolute inset-0" style={{ background: "radial-gradient(ellipse at 50% 30%, rgba(255,236,190,0.35), transparent 70%)" }} />
        </div>
        {/* doors */}
        {(["left", "right"] as const).map((side) => (
          <motion.div
            key={side}
            className="wzg-glint absolute top-[34%] bottom-0 w-[44%] overflow-hidden motion-reduce:hidden"
            style={{ [side]: "6%", transformOrigin: side === "left" ? "left center" : "right center" }}
            initial={{ rotateY: 0 }}
            animate={{ rotateY: side === "left" ? -108 : 108 }}
            transition={ready ? { duration: 0 } : { delay: 2.2, duration: 1.2, ease }}
          >
            <DoorLeaf side={side} />
          </motion.div>
        ))}
        {/* iron arch frame with fanlight */}
        <svg viewBox="0 0 100 150" preserveAspectRatio="none" className="absolute inset-0 size-full" aria-hidden>
          <g stroke="#2e5242" fill="none" strokeLinecap="round">
            <path d="M3 150V50A47 47 0 0 1 97 50V150" strokeWidth="3.2" />
            <path d="M3 51H97" strokeWidth="2.2" />
            {[0, 1, 2, 3, 4, 5, 6].map((i) => {
              const a = Math.PI * ((i + 1) / 8);
              return <path key={i} d={`M50 51L${50 - Math.cos(a) * 47} ${51 - Math.sin(a) * 47}`} strokeWidth="1.1" />;
            })}
            <path d="M24 51A26 26 0 0 1 76 51" strokeWidth="1.1" />
            <path d="M6 51V150M94 51V150" strokeWidth="1.6" />
          </g>
          <path d="M5 51A45 45 0 0 1 95 51Z" fill="rgba(220,238,228,0.12)" />
          <circle cx="50" cy="2.5" r="2.2" fill="#cbb486" />
        </svg>
      </motion.div>

      {/* Invitation card */}
      <motion.div
        className={`absolute bottom-[5%] left-1/2 w-[min(88vw,380px)] -translate-x-1/2 ${still}`}
        initial={{ opacity: 0, y: 30 }}
        animate={ready ? { opacity: 1, y: 0 } : { opacity: [0, 0, 1], y: [30, 30, 0] }}
        transition={ready ? { duration: 0 } : { delay: 3.6, duration: 0.8, times: [0, 0.01, 1], ease }}
      >
        <div className="relative px-6 pt-6 pb-6 text-center shadow-[0_30px_70px_-20px_rgba(5,20,14,0.75)]" style={{ background: "#f8f5ec", color: "#244b3a" }}>
          <span className="pointer-events-none absolute inset-2 border" style={{ borderColor: "#cbb486" }} aria-hidden />
          <div className="mx-auto grid size-12 place-items-center rounded-full border" style={{ borderColor: "#cbb486" }} aria-hidden>
            <span className="w-display text-lg italic">
              {first(groom)}
              <span className="mx-px text-sm" style={{ color: "#8a7a52" }}>
                &amp;
              </span>
              {first(bride)}
            </span>
          </div>
          <p className="wzg-itag mt-3 text-[0.68rem]" style={{ color: "#4f5e52" }}>
            {w.invited}
          </p>
          <h2 className="w-display mt-1 text-[clamp(1.9rem,8vw,2.5rem)] leading-[1.05] break-words">
            {groom} <span className="text-[0.6em] italic" style={{ color: "#788b64" }}>&amp;</span> {bride}
          </h2>
          {date && <p className="w-body mt-1 text-sm">{date}</p>}
          <p className="w-display mt-2 text-base italic">{w.tagline}</p>
          <button
            ref={enter}
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onOpen();
            }}
            disabled={opening}
            className="wzg-ibtn mt-4 rounded-full px-6 py-3 text-[0.72rem] text-[#f8f5ec]"
            style={{ background: "#173a2d" }}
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
        className={`absolute top-4 right-4 z-10 rounded-full border border-[#cbb486]/60 px-4 py-1.5 text-xs text-[#f8f5ec] motion-reduce:hidden ${ready ? "invisible" : ""}`}
      >
        {w.skip}
      </button>
    </motion.div>
  );
}
