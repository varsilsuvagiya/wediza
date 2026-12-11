import type { CSSProperties } from "react";
import { cn } from "@/lib/utils";
import { bandTones, DiamondFrame, PatolaBand } from "@/templates/sections/patola/art";
import { ArchOutline, archStyle, EmeraldSeal, Jaali } from "@/templates/sections/emerald/art";
import { MidnightMock } from "@/templates/sections/midnight/mock";
import { IvoryMock } from "@/templates/sections/ivory/mock";
import { VelvetMock } from "@/templates/sections/velvet/mock";
import { RoseMock } from "@/templates/sections/rose/mock";
import { OrchidMock } from "@/templates/sections/orchid/mock";
import { PeonyMock } from "@/templates/sections/peony/mock";
import { GlasshouseMock } from "@/templates/sections/glasshouse/mock";
import { LavenderMock } from "@/templates/sections/lavender/mock";
import { MinimalMock } from "@/templates/sections/minimal/mock";
import { TerraMock } from "@/templates/sections/terra/mock";
import { MonoMock } from "@/templates/sections/mono/mock";
import { SageMock } from "@/templates/sections/sage/mock";
import { AndaazMock } from "@/templates/sections/andaaz/mock";
import { BellissimoMock } from "@/templates/sections/bellissimo/mock";
import { CathedralMock } from "@/templates/sections/cathedral/mock";
import { DakshinMock } from "@/templates/sections/dakshin/mock";
import { VrindavanMock } from "@/templates/sections/vrindavan/mock";
import { KesarMock } from "@/templates/sections/kesar/mock";
import { PalaceMock } from "@/templates/sections/palace/mock";
import { GarbaMock } from "@/templates/sections/garba/mock";
import { TimesMock } from "@/templates/sections/times/mock";
import { HaveliMock } from "@/templates/sections/haveli/mock";
import { JannatbagMock } from "@/templates/sections/jannatbagh/mock";
import { AyodhyaMock } from "@/templates/sections/ayodhya/mock";
import { VelvetboxMock } from "@/templates/sections/velvetbox/mock";
import { SheeshmahalMock } from "@/templates/sections/sheeshmahal/mock";
import { SafedrannMock } from "@/templates/sections/safedrann/mock";
import { FilmyMock } from "@/templates/sections/filmy/mock";

export const designKeys = ["filmy", "safedrann", "sheeshmahal", "velvetbox", "ayodhya", "jannatbagh", "haveli", "times", "garba", "palace", "kesar", "vrindavan", "dakshin", "cathedral", "bellissimo", "andaaz", "sage", "mono", "terra", "minimal", "lavender", "glasshouse", "peony", "orchid", "rose", "velvet", "ivory", "midnight", "emerald", "patola", "toran", "mahal", "rajwada", "kesariya", "gulbahar", "shwet", "noor"] as const;
export type DesignKey = (typeof designKeys)[number];

/**
 * Static, code-drawn previews of the design catalog, shown on the marketing site.
 * Sample couples and dates are illustrative.
 */
export function InvitationMock({ design, className }: { design: DesignKey; className?: string }) {
  const Comp = { filmy: FilmyMock, safedrann: SafedrannMock, sheeshmahal: SheeshmahalMock, velvetbox: VelvetboxMock, ayodhya: AyodhyaMock, jannatbagh: JannatbagMock, haveli: HaveliMock, times: TimesMock, garba: GarbaMock, palace: PalaceMock, kesar: KesarMock, vrindavan: VrindavanMock, dakshin: DakshinMock, cathedral: CathedralMock, bellissimo: BellissimoMock, andaaz: AndaazMock, sage: SageMock, mono: MonoMock, terra: TerraMock, minimal: MinimalMock, lavender: LavenderMock, glasshouse: GlasshouseMock, peony: PeonyMock, orchid: OrchidMock, rose: RoseMock, velvet: VelvetMock, ivory: IvoryMock, midnight: MidnightMock, emerald: Emerald, patola: Patola, toran: Toran, mahal: Mahal, rajwada: Rajwada, kesariya: Kesariya, gulbahar: Gulbahar, shwet: Shwet, noor: Noor }[design];
  return (
    <div data-artwork role="img" aria-label={`Sample wedding invitation in the ${design} design`} className={cn("relative aspect-[9/16] w-full overflow-hidden", className)}>
      {/* Decorative miniature: hidden from assistive tech; the role/label above describes it. */}
      <div aria-hidden className="absolute inset-0">
        <Comp />
      </div>
    </div>
  );
}

function Rajwada() {
  return (
    <div className="absolute inset-0 flex flex-col items-center bg-[#5a1219] px-[9%] pt-[14%] text-center text-[#e8cf9a]">
      <div
        className="absolute inset-0 opacity-[0.12]"
        style={{ backgroundImage: "radial-gradient(#e8cf9a 0.8px, transparent 0.8px)", backgroundSize: "14px 14px" }}
      />
      <svg viewBox="0 0 200 300" className="absolute inset-x-[6%] top-[5%] h-[78%] w-[88%]" fill="none" aria-hidden>
        <path d="M10 300V120C10 60 60 18 100 6c40 12 90 54 90 114v180" stroke="#c9a45c" strokeWidth="1.2" />
        <path d="M22 300V124C22 72 64 34 100 22c36 12 78 50 78 102v176" stroke="#c9a45c" strokeWidth="0.6" />
        <circle cx="100" cy="6" r="3" fill="#c9a45c" />
      </svg>
      <p lang="hi" className="relative mt-[8%] text-[0.65rem] text-[#c9a45c]">॥ शुभ विवाह ॥</p>
      <p className="font-display relative mt-[18%] text-[1.9rem] leading-none italic">Aarav</p>
      <p className="font-display relative my-1 text-sm text-[#c9a45c]">&amp;</p>
      <p className="font-display relative text-[1.9rem] leading-none italic">Meera</p>
      <div className="relative mt-[12%] h-px w-12 bg-[#c9a45c]" />
      <p className="relative mt-3 text-[0.6rem] tracking-[0.2em]">12 · 02 · 2027</p>
      <p className="relative mt-1 text-[0.55rem] opacity-80">Umaid Bhawan, Jodhpur</p>
    </div>
  );
}

function Kesariya() {
  return (
    <div className="absolute inset-0 bg-[#fbf1dc] p-[5%] text-center" lang="gu">
      <div
        className="absolute inset-0"
        style={{
          backgroundImage:
            "radial-gradient(circle, #d9822b 1.2px, transparent 1.4px), radial-gradient(circle, #1f6b45 1px, transparent 1.2px)",
          backgroundSize: "12px 12px, 12px 12px",
          backgroundPosition: "0 0, 6px 6px",
          opacity: 0.35,
        }}
      />
      <div className="relative flex h-full flex-col items-center border-2 border-[#1f6b45] bg-[#fffaf0] px-[8%] pt-[10%] outline outline-1 outline-offset-[-7px] outline-[#d9822b]">
        <svg viewBox="0 0 40 40" className="size-9 text-[#c2410c]" aria-hidden>
          <circle cx="20" cy="20" r="17" fill="none" stroke="currentColor" strokeWidth="1.2" />
          <path d="M20 9c-5 3-6 9-3 13 2 3 1 6-2 8m5-21c5 3 6 9 3 13-2 3-1 6 2 8" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
        </svg>
        <p className="mt-2 text-[0.6rem] text-[#c2410c]">॥ શ્રી ગણેશાય નમઃ ॥</p>
        <p className="mt-[14%] text-[0.55rem] text-[#1f6b45]">શુભ લગ્ન પ્રસંગે આપને સહકુટુંબ આમંત્રણ</p>
        <p className="font-display mt-[10%] text-[1.6rem] leading-tight text-[#7c2d12]">ચિ. ધ્રુવ</p>
        <p className="text-xs text-[#d9822b]">સંગ</p>
        <p className="font-display text-[1.6rem] leading-tight text-[#7c2d12]">ચિ. કાવ્યા</p>
        <p className="mt-[10%] text-[0.6rem] text-[#1f6b45]">માગશર સુદ પાંચમ · ૨૩ જાન્યુઆરી ૨૦૨૭</p>
        <p className="mt-1 text-[0.55rem] text-[#7c2d12]/80">વડોદરા</p>
      </div>
    </div>
  );
}

function Gulbahar() {
  return (
    <div className="absolute inset-0 overflow-hidden bg-[#fbf3f0] text-center text-[#4a3b3a]">
      <div className="absolute -top-[10%] -left-[20%] size-[70%] rounded-full bg-[#f2c6c2] opacity-60 blur-2xl" />
      <div className="absolute -right-[25%] bottom-[5%] size-[75%] rounded-full bg-[#cfdcc8] opacity-70 blur-2xl" />
      <svg viewBox="0 0 120 120" className="absolute -top-2 -right-4 w-[58%] text-[#8aa383]" aria-hidden>
        <path d="M110 10C80 20 60 45 50 80" fill="none" stroke="currentColor" strokeWidth="1" />
        {[0, 1, 2, 3, 4].map((i) => (
          <ellipse key={i} cx={100 - i * 12} cy={18 + i * 13} rx="9" ry="4" transform={`rotate(${-35 + i * 8} ${100 - i * 12} ${18 + i * 13})`} fill="currentColor" opacity={0.55} />
        ))}
        <circle cx="54" cy="76" r="9" fill="#e9a8a2" />
        <circle cx="54" cy="76" r="4" fill="#d78a83" />
      </svg>
      <div className="relative flex h-full flex-col items-center justify-center px-[10%]">
        <p className="text-[0.55rem] tracking-[0.25em] text-[#8aa383]">TOGETHER WITH THEIR FAMILIES</p>
        <p className="font-display mt-[12%] text-[2.1rem] leading-[0.95] italic">Ishaan</p>
        <p className="font-display text-lg text-[#c98a84] italic">and</p>
        <p className="font-display text-[2.1rem] leading-[0.95] italic">Riya</p>
        <p className="mt-[12%] text-[0.6rem]">Sunday, 7 March 2027</p>
        <p className="text-[0.55rem] opacity-70">The Leela Gardens, Udaipur</p>
      </div>
    </div>
  );
}

function Shwet() {
  return (
    <div className="absolute inset-0 flex flex-col bg-[#f7f5f0] p-[9%] text-[#141414]">
      <div className="flex justify-between text-[0.5rem]">
        <span>No. 027</span>
        <span>Mumbai</span>
      </div>
      <div className="mt-[18%] h-px bg-[#141414]" />
      <p className="font-display mt-4 text-[4.2rem] leading-[0.8] tracking-tight">
        19<span className="text-[#b4532a]">.</span>
        <br />
        04
      </p>
      <p className="mt-2 text-[0.55rem]">Two thousand twenty-seven</p>
      <div className="mt-auto">
        <p className="text-[1.15rem] leading-tight font-medium">Kabir Mehta</p>
        <p className="text-[1.15rem] leading-tight font-medium text-[#141414]/45">&amp; Anaya Shah</p>
        <div className="mt-4 h-px bg-[#141414]/20" />
        <p className="mt-2 text-[0.5rem]">Ceremony 5:30 pm · Soho House, Juhu</p>
      </div>
    </div>
  );
}

function Noor() {
  return (
    <div className="absolute inset-0 bg-[#0d0f14] text-center text-[#e9dcc3]">
      <div
        className="absolute inset-x-0 top-[9%] bottom-[30%]"
        style={{
          background:
            "radial-gradient(ellipse at 50% 35%, rgba(233,220,195,0.28), transparent 60%), linear-gradient(180deg, #2a2620 0%, #14161c 100%)",
        }}
      >
        <svg viewBox="0 0 100 60" className="absolute inset-x-0 bottom-0 w-full text-[#0d0f14]" aria-hidden preserveAspectRatio="none">
          <path d="M0 60V42l12-8 8 5 10-14 9 9 7-4 10 10 9-12 11 9 9-6 15 11V60z" fill="currentColor" />
        </svg>
      </div>
      <div className="absolute inset-x-0 top-0 h-[9%] bg-black" />
      <div className="absolute inset-x-0 bottom-[30%] h-px bg-[#e9dcc3]/25" />
      <div className="absolute inset-x-0 bottom-0 flex h-[30%] flex-col items-center justify-center">
        <p className="text-[0.5rem] tracking-[0.4em] text-[#b9a27a]">A FILM IN FOUR EVENINGS</p>
        <p className="font-display mt-2 text-[1.5rem] leading-none">Vihaan &amp; Tara</p>
        <p className="mt-2 text-[0.55rem] text-[#e9dcc3]/70">Goa · 26–28 November 2027</p>
      </div>
    </div>
  );
}

function Mahal() {
  return (
    <div className="absolute inset-0 overflow-hidden text-center text-[#5b1a2e]" style={{ background: "linear-gradient(180deg,#fbe9e4 0%,#f6dcc8 46%,#e9d7e6 58%,#f3e6d6 70%,#fbf3e6 100%)" }}>
      <svg viewBox="0 0 100 40" className="absolute inset-x-0 top-[38%] w-full" aria-hidden preserveAspectRatio="none">
        <path d="M0 40V30h8v-4h3l2-5 2 5h3v4h6v-6l3-5 3 5v6h5v-9l4-6 4 6v9h6v-5h3l2-4 2 4h3v5h7v-7l3-5 3 5v7h6v-4h4l2-4 2 4h3v4h6v10z" fill="#f4e4cc" stroke="#d8b97f" strokeWidth="0.3" />
      </svg>
      <div className="absolute inset-x-0 top-[54%] h-[12%] bg-[#e7d6ea]/70" />
      <div className="absolute inset-x-0 bottom-[14%] h-[10%]" style={{ background: "repeating-linear-gradient(90deg,#efe0c8 0 6px,#fbf3e6 6px 10px)", borderTop: "2px solid #e6cfa4" }} />
      <svg viewBox="0 0 100 20" className="absolute inset-x-0 top-0 w-full" aria-hidden>
        <path d="M0 2 Q25 14 50 2 Q75 14 100 2" fill="none" stroke="#e8a24a" strokeWidth="1.6" strokeDasharray="1.4 0.6" />
        {[12, 30, 50, 70, 88].map((x) => <g key={x}><line x1={x} y1="4" x2={x} y2="12" stroke="#b08433" strokeWidth="0.4" /><rect x={x - 1.5} y="12" width="3" height="4.5" rx="0.8" fill="#d6a24a" /></g>)}
      </svg>
      <p className="relative mt-[24%] text-[0.6rem] text-[#8a6a2b]" lang="hi">॥ शुभ विवाह ॥</p>
      <p className="font-display relative text-[1.55rem] leading-tight italic">Vivek &amp; Mira</p>
      <div className="absolute top-[58%] left-1/2 grid size-14 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full shadow-lg" style={{ background: "radial-gradient(circle at 35% 30%,#e8604a,#b8321f 70%)" }}>
        <span className="font-display text-sm text-[#fde8dc] italic">V·M</span>
      </div>
    </div>
  );
}

function Toran() {
  return (
    <div className="absolute inset-0 overflow-hidden bg-[#f6eee4] text-center text-[#6a1d2c]">
      <svg viewBox="0 0 100 18" className="absolute inset-x-0 top-0 w-full" aria-hidden>
        <path d="M0 0h100v6c-4 0-4 4-8 4s-4-4-8-4-4 4-8 4-4-4-8-4-4 4-8 4-4-4-8-4-4 4-8 4-4-4-8-4-4 4-8 4-4-4-8-4-4 4-8 4-4-4-8-4z" fill="#2e6b3b" />
        {[10, 26, 42, 58, 74, 90].map((x) => <g key={x}><circle cx={x} cy="11" r="1.4" fill="#f08a24" /><circle cx={x} cy="14" r="1.6" fill="#ffd166" /></g>)}
      </svg>
      <div className="absolute top-[6%] bottom-0 left-1 w-1.5" style={{ background: "radial-gradient(circle,#f08a24 0 2.4px,transparent 2.8px) 0 0/6px 12px" }} />
      <div className="absolute top-[6%] right-1 bottom-0 w-1.5" style={{ background: "radial-gradient(circle,#f08a24 0 2.4px,transparent 2.8px) 0 0/6px 12px" }} />
      <p className="relative mt-[26%] text-[0.55rem] text-[#a8802f]" lang="hi">॥ श्री गणेशाय नमः ॥</p>
      <div className="relative mx-auto mt-[10%] grid size-24 place-items-center rounded-full border border-[#a8802f]">
        <span className="font-display text-4xl">S<span className="text-[#a8802f]">K</span></span>
      </div>
      <p className="font-display relative mt-[10%] text-[1.5rem] italic">Sahil &amp; Kiara</p>
    </div>
  );
}

function Patola() {
  // The Patola artwork reads palette variables, so the miniature sets them.
  const vars = { "--w-bg": "#f7efe2", "--w-surface": "#fff9f0", "--w-text": "#1e2a4f", "--w-accent": "#a11d33", "--w-accent2": "#2e7a4e", "--w-line": "#d6a23a" } as CSSProperties;
  return (
    <div className="absolute inset-0 flex flex-col overflow-hidden bg-[#f7efe2] text-center text-[#1e2a4f]" style={vars}>
      <PatolaBand className="h-[9%] w-full shrink-0" />
      <div className="relative flex flex-1 flex-col items-center justify-center">
        <div className="relative aspect-square w-[86%]">
          <DiamondFrame className="absolute inset-0 size-full" />
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <p lang="gu" className="text-[0.5rem] text-[#a11d33]">॥ શ્રી ગણેશાય નમઃ ॥</p>
            <p className="font-display mt-1.5 text-[1.4rem] leading-none">Neel</p>
            <p className="text-[0.65rem] text-[#a11d33] italic">&amp;</p>
            <p className="font-display text-[1.4rem] leading-none">Riya</p>
          </div>
        </div>
        <p className="mt-[6%] text-[0.6rem] tracking-[0.2em]">14 · 02 · 2027</p>
        <p className="mt-0.5 text-[0.55rem] text-[#585f7e]">Patan, Gujarat</p>
      </div>
      <PatolaBand tone={bandTones[1]} className="h-[9%] w-full shrink-0" />
    </div>
  );
}

function Emerald() {
  const vars = { "--w-bg": "#f8f3e8", "--w-surface": "#fffcf5", "--w-text": "#252820", "--w-accent": "#064e3b", "--w-accent2": "#d6b46a", "--w-line": "#b89a58" } as CSSProperties;
  return (
    <div className="absolute inset-0 flex items-center justify-center overflow-hidden bg-[#064e3b] text-center" style={vars}>
      <Jaali className="absolute inset-0 size-full" opacity={0.12} />
      <div className="relative aspect-[100/140] w-[78%]">
        <div className="absolute inset-0 bg-[#f8f3e8]" style={archStyle()} />
        <ArchOutline className="absolute -inset-[3%] size-[106%]" />
        <div className="absolute inset-x-[10%] top-[14%] flex flex-col items-center">
          <EmeraldSeal a="Aryan" b="Zoya" className="size-10 text-sm" />
          <p lang="hi" className="mt-2 text-[0.5rem] text-[#b89a58]">॥ शुभ विवाह ॥</p>
          <p className="font-display mt-[22%] text-[1.4rem] leading-none text-[#064e3b]">Aryan</p>
          <p className="my-1 text-[0.55rem] text-[#b89a58]">&amp;</p>
          <p className="font-display text-[1.4rem] leading-none text-[#064e3b]">Zoya</p>
          <p className="mt-[16%] text-[0.55rem] text-[#252820]">18 · 11 · 2027</p>
        </div>
      </div>
    </div>
  );
}
