"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import type { Motion } from "../engine/types";
import { StorybookScene } from "./storybook-scene";
import { Loom } from "./patola/loom";
import { ArchIntro } from "./emerald/arch-intro";
import type { SiteLocale } from "../engine/types";
import type { TemplateIntroProps } from "./extension";
import { MidnightIntro } from "./midnight/intro";
import { IvoryIntro } from "./ivory/intro";
import { VelvetIntro } from "./velvet/intro";
import { RoseIntro } from "./rose/intro";
import { OrchidIntro } from "./orchid/intro";
import { PeonyIntro } from "./peony/intro";
import { GlasshouseIntro } from "./glasshouse/intro";
import { LavenderIntro } from "./lavender/intro";
import { MinimalIntro } from "./minimal/intro";
import { TerraIntro } from "./terra/intro";
import { MonoIntro } from "./mono/intro";
import { SageIntro } from "./sage/intro";
import { BellissimoIntro } from "./bellissimo/intro";
import { CATHEDRAL_OPEN_MS, CathedralIntro } from "./cathedral/intro";
import { DakshinIntro } from "./dakshin/intro";
import { VrindavanIntro } from "./vrindavan/intro";
import { KesarIntro } from "./kesar/intro";
import { PALACE_OPEN_MS, PalaceIntro } from "./palace/intro";
import { GARBA_OPEN_MS, GarbaIntro } from "./garba/intro";
import { TIMES_OPEN_MS, TimesIntro } from "./times/intro";
import { HAVELI_OPEN_MS, HaveliIntro } from "./haveli/intro";
import { JANNAT_OPEN_MS, JannatIntro } from "./jannatbagh/intro";
import { AYODHYA_OPEN_MS, AyodhyaIntro } from "./ayodhya/intro";
import { VELVET_OPEN_MS, VelvetboxIntro } from "./velvetbox/intro";
import { CandleIntro, SHEESH_OPEN_MS } from "./sheeshmahal/intro";
import { MoonriseIntro, SAFED_OPEN_MS } from "./safedrann/intro";
import { FILMY_OPEN_MS, FilmyIntro } from "./filmy/intro";
import { MEENAKARI_OPEN_MS, MeenakariIntro } from "./meenakari/intro";
import { AARAS_OPEN_MS, AarasIntro } from "./aaras/intro";
import { GHARCHOLU_OPEN_MS, GharcholuIntro } from "./gharcholu/intro";
import { SAPTAPADI_OPEN_MS, SaptapadiIntro } from "./saptapadi/intro";
import { MANDVO_OPEN_MS, MandvoIntro } from "./mandvo/intro";
import { KANKAVATI_OPEN_MS, KankavatiIntro } from "./kankavati/intro";
import { VARGHODO_OPEN_MS, VarghodoIntro } from "./varghodo/intro";
import { MAMERU_OPEN_MS, MameruIntro } from "./mameru/intro";
import { MEHNDI_OPEN_MS, MehndiIntro } from "./mehndi/intro";
import { RANGOLI_OPEN_MS, RangoliIntro } from "./rangoli/intro";
import { PATANG_OPEN_MS, PatangIntro } from "./patang/intro";
import { GAJA_OPEN_MS, GajaIntro } from "./gaja/intro";
import { MOGRA_OPEN_MS, MograIntro } from "./mogra/intro";
import { AGNI_OPEN_MS, AgniIntro } from "./agni/intro";
import { PITHI_OPEN_MS, PithiIntro } from "./pithi/intro";
import { MOR_OPEN_MS, MorIntro } from "./mor/intro";
import { DIVA_OPEN_MS, DivaIntro } from "./diva/intro";
import { KAMAL_OPEN_MS, KamalIntro } from "./kamal/intro";
import { ABHLA_OPEN_MS, AbhlaIntro } from "./abhla/intro";

/** Openings owned by self-contained template folders. */
const templateIntros: Partial<Record<Motion["intro"], (p: TemplateIntroProps) => React.ReactNode>> = {
  celestial: MidnightIntro,
  card: IvoryIntro,
  velvetbox: VelvetIntro,
  roseenvelope: RoseIntro,
  orchidenvelope: OrchidIntro,
  bloom: PeonyIntro,
  glassdoors: GlasshouseIntro,
  nightfall: LavenderIntro,
  typeset: MinimalIntro,
  sunarch: TerraIntro,
  weddingfilm: MonoIntro,
  silkribbon: SageIntro,
  waxenvelope: BellissimoIntro,
  noirenvelope: CathedralIntro,
  maroonenvelope: DakshinIntro,
  pichwaienvelope: VrindavanIntro,
  sageenvelope: KesarIntro,
  palacedoors: PalaceIntro,
  dandiya: GarbaIntro,
  newsflash: TimesIntro,
  needledrop: HaveliIntro,
  wheelturn: JannatIntro,
  aartithali: AyodhyaIntro,
  unboxing: VelvetboxIntro,
  candlehold: CandleIntro,
  moonrise: MoonriseIntro,
  filmleader: FilmyIntro,
  pearlveil: MeenakariIntro,
  templedoors: AarasIntro,
  silkties: GharcholuIntro,
  sevensteps: SaptapadiIntro,
  leafmandvo: MandvoIntro,
  threadopen: KankavatiIntro,
  gateopen: VarghodoIntro,
  trunkopen: MameruIntro,
  hennadraw: MehndiIntro,
  powderdraw: RangoliIntro,
  kitelift: PatangIntro,
  elephantgarland: GajaIntro,
  jasmineparting: MograIntro,
  sacredfire: AgniIntro,
  pithishower: PithiIntro,
  featherfan: MorIntro,
  lampslight: DivaIntro,
  lotusbloom: KamalIntro,
  mirrorcurtain: AbhlaIntro,
};

export const OPEN_EVENT = "wediza:open";

type Props = {
  kind: Motion["intro"];
  locale?: SiteLocale;
  groom: string;
  bride: string;
  date: string;
  isoDate?: string;
  brideFirst?: boolean;
  /** Extra texts for a template's own opening. */
  extra?: Record<string, string>;
  label: { open: string; and: string; tapSeal?: string; tapInvite?: string; youAreInvited?: string; tapUnfold?: string; enter?: string; skip?: string };
  /** Unique per site; the intro plays once per browser session. */
  storageKey: string;
  /** Previews always replay. */
  alwaysShow?: boolean;
};

const ease = [0.65, 0, 0.35, 1] as const;

/**
 * Opening animation shown over the site until the guest taps "Open".
 * - Server-rendered so there is no flash of the site first; <noscript> hides it if JS is off.
 * - Reduced-motion users get a simple fade instead of the full animation.
 * - The tap dispatches OPEN_EVENT so the music player can start (a genuine user gesture).
 */
export function Intro({ kind, locale = "en", groom, bride, date, isoDate, brideFirst, extra, label, storageKey, alwaysShow }: Props) {
  const reduce = useReducedMotion();
  const [state, setState] = useState<"closed" | "opening" | "done">("closed");

  // Seen this session: hide immediately (the inline script below already hid it before paint).
  useEffect(() => {
    if (alwaysShow || !sessionStorage.getItem(storageKey)) return;
    const id = window.setTimeout(() => setState("done"), 0);
    return () => window.clearTimeout(id);
  }, [alwaysShow, storageKey]);

  useEffect(() => {
    document.documentElement.style.overflow = state === "done" ? "" : "hidden";
    return () => {
      document.documentElement.style.overflow = "";
    };
  }, [state]);

  if (kind === "none") return null;

  const open = () => {
    window.dispatchEvent(new Event(OPEN_EVENT));
    sessionStorage.setItem(storageKey, "1");
    setState("opening");
    window.setTimeout(() => setState("done"), reduce ? 350 : kind === "title" ? 1400 : kind === "loom" ? 1500 : kind === "arch" ? 800 : kind === "noirenvelope" ? CATHEDRAL_OPEN_MS : kind === "palacedoors" ? PALACE_OPEN_MS : kind === "dandiya" ? GARBA_OPEN_MS : kind === "newsflash" ? TIMES_OPEN_MS : kind === "needledrop" ? HAVELI_OPEN_MS : kind === "wheelturn" ? JANNAT_OPEN_MS : kind === "aartithali" ? AYODHYA_OPEN_MS : kind === "unboxing" ? VELVET_OPEN_MS : kind === "candlehold" ? SHEESH_OPEN_MS : kind === "moonrise" ? SAFED_OPEN_MS : kind === "filmleader" ? FILMY_OPEN_MS : kind === "pearlveil" ? MEENAKARI_OPEN_MS : kind === "templedoors" ? AARAS_OPEN_MS : kind === "silkties" ? GHARCHOLU_OPEN_MS : kind === "sevensteps" ? SAPTAPADI_OPEN_MS : kind === "leafmandvo" ? MANDVO_OPEN_MS : kind === "threadopen" ? KANKAVATI_OPEN_MS : kind === "gateopen" ? VARGHODO_OPEN_MS : kind === "trunkopen" ? MAMERU_OPEN_MS : kind === "hennadraw" ? MEHNDI_OPEN_MS : kind === "powderdraw" ? RANGOLI_OPEN_MS : kind === "kitelift" ? PATANG_OPEN_MS : kind === "elephantgarland" ? GAJA_OPEN_MS : kind === "jasmineparting" ? MOGRA_OPEN_MS : kind === "sacredfire" ? AGNI_OPEN_MS : kind === "pithishower" ? PITHI_OPEN_MS : kind === "featherfan" ? MOR_OPEN_MS : kind === "lampslight" ? DIVA_OPEN_MS : kind === "lotusbloom" ? KAMAL_OPEN_MS : kind === "mirrorcurtain" ? ABHLA_OPEN_MS : kind in templateIntros ? 900 : 1900);
  };

  const opening = state === "opening";
  const t = reduce ? { duration: 0.3 } : { duration: 1.6, ease };

  return (
    <>
      <noscript>
        <style>{`.w-intro{display:none!important}`}</style>
      </noscript>
      {!alwaysShow && (
        <script
          // Runs before paint so returning guests never see the intro flash. Key is a fixed-format string.
          dangerouslySetInnerHTML={{ __html: `try{if(sessionStorage.getItem(${JSON.stringify(storageKey).replace(/</g, "\u003c")}))document.documentElement.dataset.introSeen="1"}catch(e){}` }}
        />
      )}
      <AnimatePresence>
        {state !== "done" && (
          <motion.div
            className="w-intro fixed inset-0 z-50 overflow-hidden"
            initial={false}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4 }}
            role="dialog"
            aria-label={`${groom} ${label.and} ${bride}`}
          >
            {kind === "doors" && <Doors opening={opening} t={t} reduce={!!reduce} />}
            {kind === "curtain" && <Curtain opening={opening} t={t} reduce={!!reduce} />}
            {kind === "envelope" && <Envelope opening={opening} t={t} reduce={!!reduce} />}
            {kind === "title" && <div className="absolute inset-0 bg-black" />}
            {kind === "seal" && <Seal opening={opening} reduce={!!reduce} groom={groom} bride={bride} date={date} hint={label.tapSeal ?? label.open} onOpen={open} scene />}
            {kind === "invite" && <InviteThenSeal opening={opening} reduce={!!reduce} groom={groom} bride={bride} date={date} label={label} onOpen={open} />}
            {(() => {
              const T = templateIntros[kind];
              return T ? <T opening={opening} reduce={!!reduce} groom={groom} bride={bride} date={date} isoDate={isoDate} brideFirst={brideFirst} locale={locale} extra={extra} onOpen={open} /> : null;
            })()}
            {kind === "arch" && <ArchIntro opening={opening} groom={groom} bride={bride} date={date} label={label} onOpen={open} />}
            {kind === "loom" && <Loom opening={opening} reduce={!!reduce} groom={groom} bride={bride} date={date} topLine={label.youAreInvited} hint={label.tapUnfold ?? label.open} onOpen={open} />}

            {/* Title + button sit above the artwork and fade as it opens. */}
            {kind !== "seal" && kind !== "invite" && kind !== "loom" && kind !== "arch" && !(kind in templateIntros) && (
            <motion.div
              className={`absolute inset-0 flex flex-col items-center px-6 text-center ${kind === "envelope" ? "justify-end pb-[5vh]" : "justify-center"}`}
              animate={opening ? { opacity: 0, scale: reduce ? 1 : 1.04 } : { opacity: 1, scale: 1 }}
              transition={{ duration: reduce ? 0.2 : kind === "title" ? 1.1 : 0.6, ease }}
            >
              <div className={kind === "envelope" ? "text-[var(--w-text)]" : "w-accent-text"} style={kind === "doors" || kind === "curtain" ? { textShadow: "0 1px 12px rgba(0,0,0,0.35)" } : undefined}>
                <motion.p
                  className="w-script text-[calc(3.4rem*var(--w-scale))] leading-none"
                  initial={reduce ? false : { opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2, duration: 0.9 }}
                >
                  {groom}
                </motion.p>
                <p className="w-display my-2 text-lg opacity-80">{label.and}</p>
                <motion.p
                  className="w-script text-[calc(3.4rem*var(--w-scale))] leading-none"
                  initial={reduce ? false : { opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.45, duration: 0.9 }}
                >
                  {bride}
                </motion.p>
                {date && <p className="w-display mt-5 text-base opacity-80">{date}</p>}
              </div>
              <motion.button
                type="button"
                onClick={open}
                disabled={opening}
                className="mt-10 rounded-full border border-current px-7 py-3 text-sm backdrop-blur-sm"
                style={{ color: "var(--w-accent)" }}
                initial={reduce ? false : { opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.9 }}
                autoFocus
              >
                {label.open}
              </motion.button>
            </motion.div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

type Art = { opening: boolean; t: object; reduce: boolean };

/** Carved palace doors that swing open. */
function Doors({ opening, t, reduce }: Art) {
  const panel = (side: "left" | "right") => (
    <motion.div
      className="absolute inset-y-0 w-1/2 bg-[var(--w-accent2)]"
      style={{ [side]: 0, transformOrigin: side === "left" ? "left center" : "right center", backfaceVisibility: "hidden" }}
      animate={opening ? (reduce ? { opacity: 0 } : { rotateY: side === "left" ? -100 : 100 }) : { rotateY: 0, opacity: 1 }}
      transition={t}
    >
      <svg viewBox="0 0 100 200" preserveAspectRatio="none" className="size-full w-accent-text" aria-hidden>
        <rect x="8" y="8" width="84" height="184" fill="none" stroke="currentColor" strokeWidth="0.8" vectorEffect="non-scaling-stroke" />
        <path d="M18 190V70C18 40 34 22 50 16c16 6 32 24 32 54v120" fill="none" stroke="currentColor" strokeWidth="0.6" vectorEffect="non-scaling-stroke" />
        {[60, 100, 140].map((y) => (
          <circle key={y} cx={side === "left" ? 88 : 12} cy={y} r="2.2" fill="currentColor" />
        ))}
      </svg>
    </motion.div>
  );
  return (
    <div className="absolute inset-0 bg-[var(--w-bg)]" style={{ perspective: "1600px" }}>
      {panel("left")}
      {panel("right")}
    </div>
  );
}

/** Theatre curtains that draw aside. */
function Curtain({ opening, t, reduce }: Art) {
  const folds = "repeating-linear-gradient(90deg, rgba(0,0,0,0.18) 0 6px, rgba(255,255,255,0.06) 6px 14px, rgba(0,0,0,0.1) 14px 22px)";
  return (
    <div className="absolute inset-0 bg-[var(--w-bg)]">
      {(["left", "right"] as const).map((side) => (
        <motion.div
          key={side}
          className="absolute inset-y-0 w-1/2"
          style={{ [side]: 0, background: `${folds}, var(--w-accent2)` }}
          animate={opening ? (reduce ? { opacity: 0 } : { x: side === "left" ? "-100%" : "100%", scaleX: 0.6 }) : { x: 0, scaleX: 1, opacity: 1 }}
          transition={t}
        />
      ))}
      <div className="absolute inset-x-0 top-0 h-10 bg-[var(--w-accent)] opacity-80" style={{ clipPath: "polygon(0 0,100% 0,100% 60%,95% 100%,90% 60%,85% 100%,80% 60%,75% 100%,70% 60%,65% 100%,60% 60%,55% 100%,50% 60%,45% 100%,40% 60%,35% 100%,30% 60%,25% 100%,20% 60%,15% 100%,10% 60%,5% 100%,0 60%)" }} />
    </div>
  );
}

/** Wax-sealed envelope whose flap opens and slides away. */
function Envelope({ opening, t, reduce }: Art) {
  return (
    <motion.div className="absolute inset-0 bg-[var(--w-surface)]" animate={opening ? { y: reduce ? 0 : "100%", opacity: reduce ? 0 : 1 } : { y: 0 }} transition={{ ...t, delay: reduce ? 0 : 0.6 }}>
      <div className="absolute inset-0" style={{ background: "linear-gradient(135deg, transparent 49.6%, var(--w-line) 50%, transparent 50.4%), linear-gradient(-135deg, transparent 49.6%, var(--w-line) 50%, transparent 50.4%)" }} aria-hidden />
      <motion.div
        className="absolute inset-x-0 top-0 h-1/2 origin-top bg-[var(--w-bg)] shadow-md"
        style={{ clipPath: "polygon(0 0, 100% 0, 50% 100%)" }}
        animate={opening && !reduce ? { rotateX: 180 } : { rotateX: 0 }}
        transition={{ duration: 0.7, ease }}
      />
      <div className="absolute top-1/2 left-1/2 grid size-16 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-[var(--w-accent)] shadow-lg" aria-hidden>
        <span className="w-display text-xl text-[var(--w-bg)]">✦</span>
      </div>
    </motion.div>
  );
}

/** Wax-seal opening: the couple's monogram pressed in wax. The seal is the button; it lifts away when tapped. */
function Seal({ opening, reduce, groom, bride, date, hint, onOpen, scene, topLine }: { opening: boolean; reduce: boolean; groom: string; bride: string; date: string; hint: string; onOpen: () => void; scene?: boolean; topLine?: string }) {
  const first = (s: string) => Array.from(s.trim())[0] ?? "";
  return (
    <motion.div className="absolute inset-0" animate={opening ? { opacity: 0 } : { opacity: 1 }} transition={{ duration: reduce ? 0.3 : 0.7, delay: reduce ? 0 : 0.7 }}>
      <div className="absolute inset-0 bg-[var(--w-bg)]" />
      {scene && <StorybookScene />}
      <div className="absolute inset-x-0 top-[17%] px-6 text-center">
        <p lang="hi" className="w-accent-text text-sm">{topLine ? "॥ श्री ॥" : "॥ शुभ विवाह ॥"}</p>
        {topLine ? (
          <p className="w-seal-hint w-label mt-3 text-sm">{topLine}</p>
        ) : (
          <>
            <p className="w-script mt-1 text-[calc(3rem*var(--w-scale))] leading-tight">
              {groom} <span className="text-[0.55em]">&amp;</span> {bride}
            </p>
            {date && <p className="w-display mt-1 text-sm opacity-80">{date}</p>}
          </>
        )}
      </div>
      <motion.button
        type="button"
        onClick={onOpen}
        disabled={opening}
        aria-label={hint}
        autoFocus
        className="absolute top-[56%] left-1/2 grid size-36 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full"
        style={{
          background: "radial-gradient(circle at 36% 30%, #ef7058 0%, #c8402a 45%, #9c2a1a 100%)",
          boxShadow: "0 14px 30px -10px rgba(90,20,10,0.6), inset 0 -6px 14px rgba(0,0,0,0.25), inset 0 6px 10px rgba(255,255,255,0.18)",
          borderRadius: "48% 52% 50% 50% / 52% 48% 52% 48%",
        }}
        initial={reduce ? false : { scale: 0.6, opacity: 0 }}
        animate={opening ? (reduce ? { opacity: 0 } : { scale: 1.25, rotate: -18, opacity: 0, y: -40 }) : { scale: 1, opacity: 1, rotate: 0, y: 0 }}
        transition={opening ? { duration: 0.7, ease: [0.65, 0, 0.35, 1] } : { delay: 0.3, type: "spring", stiffness: 160, damping: 14 }}
      >
        <span className="grid size-[74%] place-items-center rounded-full border-2 border-[#f6b7a6]/60 text-[#fde4da]" style={{ boxShadow: "inset 0 2px 6px rgba(0,0,0,0.3)" }}>
          <span className="w-display text-3xl italic" aria-hidden>
            {first(groom)}
            <span className="mx-0.5 text-lg">·</span>
            {first(bride)}
          </span>
        </span>
      </motion.button>
      <motion.p
        className="w-display w-seal-hint absolute inset-x-0 top-[70%] text-center text-xs"
        style={{ color: "var(--w-accent-strong, var(--w-accent))" }}
        initial={reduce ? false : { opacity: 0 }}
        animate={{ opacity: opening ? 0 : 1 }}
        transition={{ delay: opening ? 0 : 1 }}
        aria-hidden
      >
        {hint}
      </motion.p>
    </motion.div>
  );
}

/** Two steps: a closed invitation cover ("tap the invite"), then the wax seal on paper. */
function InviteThenSeal({ opening, reduce, groom, bride, date, label, onOpen }: { opening: boolean; reduce: boolean; groom: string; bride: string; date: string; label: Props["label"]; onOpen: () => void }) {
  const [stage, setStage] = useState<"cover" | "seal">("cover");
  return (
    <>
      <Seal opening={opening} reduce={reduce} groom={groom} bride={bride} date={date} hint={label.tapSeal ?? label.open} onOpen={onOpen} topLine={label.youAreInvited} />
      <AnimatePresence>
        {stage === "cover" && (
          <motion.button
            type="button"
            onClick={() => setStage("seal")}
            className="absolute inset-0 z-10 flex flex-col items-center justify-center"
            style={{ background: "radial-gradient(ellipse at 50% 45%, color-mix(in oklab, var(--w-text) 75%, #fff) 0%, color-mix(in oklab, var(--w-text) 92%, #000) 75%)" }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, scale: 1.08 }}
            transition={{ duration: reduce ? 0.2 : 0.6 }}
            aria-label={label.tapInvite ?? label.open}
            autoFocus
          >
            <span className="absolute top-5 left-1/2 -translate-x-1/2 rounded-full bg-black/70 px-4 py-1.5 text-xs font-medium whitespace-nowrap text-white">{label.tapInvite ?? label.open}</span>
            <span className="w-script text-[calc(2.8rem*var(--w-scale))] text-[var(--w-bg)]">
              {groom} <span className="text-[#e4c27a]">&amp;</span> {bride}
            </span>
          </motion.button>
        )}
      </AnimatePresence>
    </>
  );
}
