import { isBabycard, type BabycardKey } from "@/templates/sections/babycard/keys";
import { BabycardMock } from "@/templates/sections/babycard/mock";
import { isBirthcard, type BirthcardKey } from "@/templates/sections/birthcard/keys";
import { BirthcardMock } from "@/templates/sections/birthcard/mock";
import { isBizcard, type BizcardKey } from "@/templates/sections/bizcard/keys";
import { BizcardMock } from "@/templates/sections/bizcard/mock";
import { isEcard, type EcardKey } from "@/templates/sections/ecard/keys";
import { EcardMock } from "@/templates/sections/ecard/mock";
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
import { MeenakariMock } from "@/templates/sections/meenakari/mock";
import { AarasMock } from "@/templates/sections/aaras/mock";
import { GharcholuMock } from "@/templates/sections/gharcholu/mock";
import { SaptapadiMock } from "@/templates/sections/saptapadi/mock";
import { MandvoMock } from "@/templates/sections/mandvo/mock";
import { KankavatiMock } from "@/templates/sections/kankavati/mock";
import { VarghodoMock } from "@/templates/sections/varghodo/mock";
import { MameruMock } from "@/templates/sections/mameru/mock";
import { MehndiMock } from "@/templates/sections/mehndi/mock";
import { RangoliMock } from "@/templates/sections/rangoli/mock";
import { PatangMock } from "@/templates/sections/patang/mock";
import { GajaMock } from "@/templates/sections/gaja/mock";
import { MograMock } from "@/templates/sections/mogra/mock";
import { AgniMock } from "@/templates/sections/agni/mock";
import { PithiMock } from "@/templates/sections/pithi/mock";
import { MorMock } from "@/templates/sections/mor/mock";
import { DivaMock } from "@/templates/sections/diva/mock";
import { KamalMock } from "@/templates/sections/kamal/mock";
import { AbhlaMock } from "@/templates/sections/abhla/mock";

/** Website designs on the public site. eCards have their own lists (publicEcards, publicBabycards). */
export const designKeys = ["rangoli", "patang", "gaja", "mogra", "agni", "pithi", "mor", "diva", "kamal", "abhla", "mehndi", "mameru", "varghodo", "kankavati", "mandvo", "saptapadi", "gharcholu", "aaras", "meenakari", "filmy", "safedrann", "sheeshmahal", "velvetbox", "ayodhya", "jannatbagh", "haveli", "times", "garba", "palace", "kesar", "vrindavan", "dakshin", "cathedral", "bellissimo", "andaaz", "peony", "orchid", "rose", "velvet", "ivory", "midnight", "emerald", "patola", "toran", "rajwada"] as const;
export type DesignKey = (typeof designKeys)[number];

/**
 * Static, code-drawn previews of the design catalog, shown on the marketing site.
 * Sample couples and dates are illustrative.
 */
export function InvitationMock({ design, className }: { design: DesignKey | EcardKey | BabycardKey | BizcardKey | BirthcardKey; className?: string }) {
  const Comp = isEcard(design) || isBabycard(design) || isBizcard(design) || isBirthcard(design) ? null : { rangoli: RangoliMock, patang: PatangMock, gaja: GajaMock, mogra: MograMock, agni: AgniMock, pithi: PithiMock, mor: MorMock, diva: DivaMock, kamal: KamalMock, abhla: AbhlaMock, mehndi: MehndiMock, mameru: MameruMock, varghodo: VarghodoMock, kankavati: KankavatiMock, mandvo: MandvoMock, saptapadi: SaptapadiMock, gharcholu: GharcholuMock, aaras: AarasMock, meenakari: MeenakariMock, filmy: FilmyMock, safedrann: SafedrannMock, sheeshmahal: SheeshmahalMock, velvetbox: VelvetboxMock, ayodhya: AyodhyaMock, jannatbagh: JannatbagMock, haveli: HaveliMock, times: TimesMock, garba: GarbaMock, palace: PalaceMock, kesar: KesarMock, vrindavan: VrindavanMock, dakshin: DakshinMock, cathedral: CathedralMock, bellissimo: BellissimoMock, andaaz: AndaazMock, peony: PeonyMock, orchid: OrchidMock, rose: RoseMock, velvet: VelvetMock, ivory: IvoryMock, midnight: MidnightMock, emerald: Emerald, patola: Patola, toran: Toran, rajwada: Rajwada }[design];
  return (
    <div data-artwork role="img" aria-label={`Sample wedding invitation in the ${design} design`} className={cn("relative aspect-[9/16] w-full overflow-hidden", className)}>
      {/* Decorative miniature: hidden from assistive tech; the role/label above describes it. */}
      <div aria-hidden className="absolute inset-0">
        {Comp ? <Comp /> : isBabycard(design) ? <BabycardMock design={design} /> : isBizcard(design) ? <BizcardMock design={design} /> : isBirthcard(design) ? <BirthcardMock design={design} /> : <EcardMock design={design as EcardKey} />}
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
