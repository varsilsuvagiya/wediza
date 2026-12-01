import type { ReactNode } from "react";
import { ArrowDown, Clock, MapPin } from "lucide-react";
import { cn } from "@/lib/utils";
import { eventDateParts, longDate, safeUrl, tr } from "../../engine/style";
import type { Person, WeddingEventData } from "../../engine/types";
import { kankotriStrings } from "../../kankotri/strings";
import { GaneshMark, PersonPhoto, type SectionProps } from "../shared";
import {
  bandTones,
  DiamondFrame,
  diamondClip,
  diamondPoints,
  LatticeBg,
  Motif,
  PatolaBand,
  Tassels,
  Teeth,
  WovenKnot,
} from "./art";
import { PatolaLattice } from "./lattice";
import { eventMotif } from "./motifs";
import { WovenCountdown } from "./woven-countdown";

/**
 * "Patola" section designs: the site as a length of Patan Patola silk. Border bands open and close
 * the page, the couple's names sit in an ikat diamond, each function is a silk swatch on a thread
 * that draws itself as you scroll, photos form a diamond lattice and the page ends in tassels.
 * Original artwork; all colours come from the palette variables.
 */

/** "The pattern set in a Patola may tear, but it never fades." Traditional Gujarati saying. */
const PROVERB = "પડી પટોળે ભાત, ફાટે પણ ફીટે નહીં";

const first = (s: string) => Array.from(s.trim())[0] ?? "";
const names = (p: SectionProps) => ({
  groom: tr(p.data.groom.name, p.locale),
  bride: tr(p.data.bride.name, p.locale),
});
const bandHeight = "h-[clamp(60px,6vw,104px)]";

/**
 * Font size that keeps a name on one line inside the medallion: capped at `max`, shrunk for long
 * names by character count (container query units of the medallion). Indic marks count as
 * characters, which only errs on the small side.
 */
function fitName(name: string, max = 13, room = 60) {
  const n = Math.max(1, Array.from(name).length);
  return `min(${max}cqi, ${(room / (0.58 * n)).toFixed(2)}cqi)`;
}

function Title({
  label,
  title,
  className,
}: {
  label?: string;
  title: string;
  className?: string;
}) {
  return (
    <div className={cn("text-center", className)}>
      {label && <p className="w-label">{label}</p>}
      <h2 className="w-display w-h2 mt-3">{title}</h2>
      <div className="mt-5 flex items-center justify-center gap-2" aria-hidden>
        <span className="h-px w-10 bg-[var(--w-line)]" />
        <Motif name="ratan" className="size-4" />
        <span className="h-px w-10 bg-[var(--w-line)]" />
      </div>
    </div>
  );
}

function Section({
  id,
  children,
  className,
}: {
  id: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section
      id={id}
      className={cn("reveal relative px-5 py-20 sm:py-28", className)}
    >
      {children}
    </section>
  );
}

// ───────────────────────────── Hero: "Pallu" ─────────────────────────────

export function PatolaHero(p: SectionProps) {
  const { groom, bride } = names(p);
  const city = tr(p.data.city, p.locale);
  const hi = p.locale === "hi";
  return (
    <header
      id="hero"
      className="relative flex min-h-[100svh] flex-col overflow-hidden"
    >
      <PatolaBand className={cn(bandHeight, "w-full shrink-0")} />
      <div className="relative flex flex-1 flex-col items-center justify-center px-4 py-8 sm:py-10">
        <LatticeBg className="absolute inset-0 size-full" opacity={0.16} />
        <div className="[container-type:inline-size] relative aspect-square w-[min(88vw,320px)] sm:w-[420px] lg:w-[520px]">
          <DiamondFrame className="absolute inset-0 size-full drop-shadow-[0_18px_30px_rgba(30,42,79,0.16)]" />
          <div
            className="wzp-silk absolute inset-[12%] overflow-hidden"
            style={{ clipPath: diamondClip(8) }}
            aria-hidden
          />
          <div className="absolute inset-0 flex flex-col items-center text-center">
            <GaneshMark className="mt-[12%] size-[9cqi]" />
            <p
              lang={hi ? "hi" : "gu"}
              className="w-accent-text mt-[1cqi] text-[clamp(0.7rem,3.4cqi,1rem)]"
            >
              {hi ? "॥ श्री गणेशाय नमः ॥" : "॥ શ્રી ગણેશાય નમઃ ॥"}
            </p>
            <h1 className="w-display absolute inset-x-[10%] top-1/2 -translate-y-1/2 leading-[0.98]">
              <span className="block" style={{ fontSize: fitName(groom) }}>
                {groom}
              </span>
              <span className="w-body w-accent-text my-[1.2cqi] block text-[6cqi] italic">
                {p.t.and}
              </span>
              <span className="block" style={{ fontSize: fitName(bride) }}>
                {bride}
              </span>
            </h1>
            <Motif
              name="phul"
              className="absolute bottom-[13%] left-1/2 w-[7cqi] -translate-x-1/2"
            />
          </div>
        </div>
        {p.data.date && (
          <p className="w-display relative mt-7 text-[calc(clamp(1.35rem,3vw,1.9rem)*var(--w-scale))]">
            {longDate(p.data.date, p.locale)}
          </p>
        )}
        {city && (
          <p className="w-body w-muted relative mt-1 text-lg italic">{city}</p>
        )}
        <a
          href="#invitation"
          className="w-btn relative mt-6 rounded-full bg-[var(--w-surface)] px-5"
        >
          {p.t.scrollDown} <ArrowDown className="size-4" aria-hidden />
        </a>
      </div>
      <PatolaBand
        tone={bandTones[1]}
        className={cn(bandHeight, "w-full shrink-0")}
      />
    </header>
  );
}

// ───────────────────────────── Invitation ─────────────────────────────

export function PatolaInvitation(p: SectionProps) {
  const { groom, bride } = names(p);
  const k = kankotriStrings[p.locale];
  const text =
    tr(p.data.invitation, p.locale) ||
    k.defaultInvitation.replace("{groom}", groom).replace("{bride}", bride);
  const person = (
    prefix: string,
    name: string,
    of: string,
    parents: string,
  ) => (
    <div>
      <p className="w-display text-[calc(clamp(2rem,6vw,2.7rem)*var(--w-scale))] leading-tight">
        {prefix && (
          <span className="w-body w-accent-text mr-1.5 align-middle text-[0.5em]">
            {prefix}
          </span>
        )}
        {name}
      </p>
      {parents && (
        <>
          <p className="w-label mt-3">{of}</p>
          <p className="w-body mt-1 text-lg">{parents}</p>
        </>
      )}
    </div>
  );
  return (
    <Section id="invitation">
      <div className="mx-auto max-w-2xl">
        <div className="w-surface border border-[var(--w-line)] p-2 shadow-[0_30px_60px_-40px_rgba(30,42,79,0.5)]">
          <div className="relative border-2 border-[var(--w-accent)]">
            <Teeth
              className="absolute inset-x-0 top-0"
              a="var(--w-accent)"
              b="var(--w-line)"
            />
            <Teeth
              className="absolute inset-x-0 bottom-0 rotate-180"
              a="var(--w-accent)"
              b="var(--w-line)"
            />
            {[
              "top-5 left-4",
              "top-5 right-4",
              "bottom-5 left-4",
              "bottom-5 right-4",
            ].map((pos) => (
              <Motif
                key={pos}
                name="chhabdi"
                className={cn("absolute w-9 sm:w-11", pos)}
              />
            ))}
            <div className="px-6 pt-16 pb-14 text-center sm:px-14">
              {p.data.blessing ? (
                <p
                  lang="sa"
                  className="w-accent-text text-lg leading-loose whitespace-pre-line"
                >
                  {p.data.blessing}
                </p>
              ) : (
                <p lang="sa" className="w-accent-text text-xl">
                  ॥ श्री ॥
                </p>
              )}
              <p className="w-label mt-4">{p.t.theInvitation}</p>
              <p className="w-body mt-6 text-[1.15rem] leading-[1.95]">
                {text}
              </p>
              <div
                className="mx-auto mt-10 flex items-center justify-center gap-3"
                aria-hidden
              >
                <span className="h-px w-16 bg-[var(--w-line)]" />
                <Motif name="kalash" className="w-6" />
                <span className="h-px w-16 bg-[var(--w-line)]" />
              </div>
              <div className="mt-10 grid gap-8 sm:grid-cols-[1fr_auto_1fr] sm:items-start sm:gap-6">
                {person(
                  k.groomPrefix,
                  groom,
                  p.t.sonOf,
                  tr(p.data.groom.parents, p.locale),
                )}
                <p className="w-body w-accent-text text-3xl italic sm:pt-2">
                  {p.t.and}
                </p>
                {person(
                  k.bridePrefix,
                  bride,
                  p.t.daughterOf,
                  tr(p.data.bride.parents, p.locale),
                )}
              </div>
              <figure className="mt-12 border-t border-[var(--w-line)] pt-10">
                <blockquote>
                  <p
                    lang="gu"
                    className="w-body w-accent-text text-[calc(clamp(1.4rem,4vw,1.85rem)*var(--w-scale))] leading-snug italic"
                  >
                    “{PROVERB}”
                  </p>
                </blockquote>
                <figcaption className="w-body w-muted mx-auto mt-3 max-w-md text-[1.05rem] leading-relaxed">
                  {p.t.proverbMeaning}
                </figcaption>
              </figure>
            </div>
          </div>
        </div>
      </div>
    </Section>
  );
}

// ───────────────────────────── Couple: "Two threads" ─────────────────────────────

function CouplePanel({
  p,
  who,
  person,
  name,
  of,
  tone,
  side,
}: {
  p: SectionProps;
  who: string;
  person: Person;
  name: string;
  of: string;
  tone: string;
  side: "left" | "right";
}) {
  const parents = tr(person.parents, p.locale);
  const bio = tr(person.bio, p.locale);
  return (
    <article className="w-surface relative flex h-full flex-col items-center overflow-hidden border border-[var(--w-line)] px-6 pt-10 pb-9 text-center shadow-[0_24px_50px_-38px_rgba(30,42,79,0.55)]">
      {/* Selvedge: the striped edge of the silk */}
      <span
        className="absolute inset-y-0 w-2"
        style={{
          [side]: 0,
          background: `repeating-linear-gradient(180deg, ${tone} 0 10px, var(--w-line) 10px 12px, var(--w-text) 12px 18px, var(--w-line) 18px 20px)`,
        }}
        aria-hidden
      />
      <p className="w-label">{who}</p>
      <div className="relative mt-6 aspect-square w-[min(62vw,232px)]">
        <div
          className="absolute inset-0"
          style={{ clipPath: diamondClip(6), background: tone }}
          aria-hidden
        />
        <div
          className="absolute inset-[5%]"
          style={{ clipPath: diamondClip(6) }}
        >
          <PersonPhoto
            src={safeUrl(person.photo)}
            name={name}
            className="size-full"
          />
        </div>
      </div>
      <h3 className="w-display mt-6 text-[calc(clamp(2rem,5vw,2.6rem)*var(--w-scale))] leading-tight">
        {name}
      </h3>
      {bio && <p className="w-body w-muted mt-2 max-w-xs italic">{bio}</p>}
      {parents && (
        <>
          <p className="w-label mt-5">{of}</p>
          <p className="w-body mt-1 text-lg">{parents}</p>
        </>
      )}
    </article>
  );
}

export function PatolaCouple(p: SectionProps) {
  const { groom, bride } = names(p);
  return (
    <Section id="couple">
      <div className="mx-auto max-w-5xl">
        <Title title={p.t.twoThreads} />
        <div className="mt-12 grid items-center gap-4 sm:grid-cols-[1fr_auto_1fr] sm:gap-2 lg:gap-5">
          <CouplePanel
            p={p}
            who={p.t.groom}
            person={p.data.groom}
            name={groom}
            of={p.t.sonOf}
            tone="var(--w-accent)"
            side="left"
          />
          <WovenKnot className="mx-auto my-10 h-10 w-28 rotate-90 sm:my-0 sm:w-16 sm:rotate-0 lg:w-28" />
          <CouplePanel
            p={p}
            who={p.t.bride}
            person={p.data.bride}
            name={bride}
            of={p.t.daughterOf}
            tone="var(--w-accent2)"
            side="right"
          />
        </div>
      </div>
    </Section>
  );
}

// ───────────────────────────── Countdown band ─────────────────────────────

export function PatolaCountdown(p: SectionProps) {
  const ceremony =
    p.data.events.find((e) => e.kind === "ceremony" && e.startsAt)?.startsAt ??
    (p.data.date ? `${p.data.date}T00:00:00+05:30` : null);
  if (!ceremony) return null;
  return (
    <section id="countdown" className="reveal relative py-16 sm:py-20">
      <Teeth a="var(--w-line)" b="var(--w-text)" />
      <div
        className="relative overflow-hidden px-5 py-12 text-center sm:py-14"
        style={{ background: "var(--w-text)", color: "var(--w-bg)" }}
      >
        <div
          className="absolute inset-0 opacity-[0.1]"
          style={{
            background:
              "repeating-linear-gradient(90deg, var(--w-bg) 0 1px, transparent 1px 7px), repeating-linear-gradient(0deg, var(--w-bg) 0 1px, transparent 1px 7px)",
          }}
          aria-hidden
        />
        <p
          className="w-seal-hint relative text-xs"
          style={{ color: "var(--w-line)" }}
        >
          {p.t.saveTheDate}
        </p>
        {p.data.date && (
          <h2 className="w-display relative mt-3 text-[calc(clamp(1.9rem,5vw,2.8rem)*var(--w-scale))]">
            {longDate(p.data.date, p.locale)}
          </h2>
        )}
        <div className="relative mt-9">
          <WovenCountdown
            target={ceremony}
            labels={{
              days: p.t.days,
              hours: p.t.hours,
              minutes: p.t.minutes,
              seconds: p.t.seconds,
              married: p.t.married,
            }}
          />
        </div>
        <p className="w-body relative mt-7 text-lg italic opacity-90">
          {p.t.untilKnot}
        </p>
      </div>
      <Teeth a="var(--w-line)" b="var(--w-text)" className="rotate-180" />
    </section>
  );
}

// ───────────────────────────── Functions: "Threads of celebration" ─────────────────────────────

/** Jewel colour of each swatch, in turn: madder, parrot green, indigo, turmeric. */
const jewels = [
  "var(--w-accent)",
  "var(--w-accent2)",
  "var(--w-text)",
  "color-mix(in oklab, var(--w-line) 78%, var(--w-accent))",
];

function EventSwatch({
  e,
  i,
  p,
  className,
}: {
  e: WeddingEventData;
  i: number;
  p: SectionProps;
  className?: string;
}) {
  const d = eventDateParts(e.startsAt, p.locale);
  const end = eventDateParts(e.endsAt, p.locale);
  const img = safeUrl(e.image);
  const maps = safeUrl(e.mapsUrl);
  const desc = tr(e.description, p.locale);
  const tagline = tr(e.tagline, p.locale);
  const jewel = jewels[i % jewels.length];
  return (
    <article
      className={cn(
        "w-surface relative overflow-hidden border border-[var(--w-line)] shadow-[0_24px_50px_-36px_rgba(30,42,79,0.55)]",
        className,
      )}
    >
      <div className="relative h-16" style={{ background: jewel }} aria-hidden>
        <LatticeBg className="absolute inset-0 size-full" opacity={0.4} />
      </div>
      <Teeth
        a={jewel}
        b={`color-mix(in oklab, ${jewel} 40%, var(--w-surface))`}
      />
      <div
        className="absolute top-7 right-5 grid size-16 place-items-center"
        aria-hidden
      >
        <svg viewBox="0 0 100 100" className="absolute inset-0 size-full">
          <polygon
            points={diamondPoints(4)}
            fill="var(--w-surface)"
            stroke="var(--w-line)"
            strokeWidth="4"
          />
        </svg>
        <Motif name={eventMotif(e.kind)} className="relative w-8" />
      </div>
      {img && (
        // eslint-disable-next-line @next/next/no-img-element -- storage URL
        <img
          src={img}
          alt=""
          loading="lazy"
          decoding="async"
          className="aspect-[16/10] w-full object-cover"
        />
      )}
      <div className="px-6 pt-5 pb-7 sm:px-8">
        {tagline && <p className="w-label pr-14">{tagline}</p>}
        <h3 className="w-display mt-1 pr-14 text-[calc(clamp(1.8rem,4vw,2.3rem)*var(--w-scale))] leading-tight">
          {tr(e.name, p.locale)}
        </h3>
        {d && (
          <p className="w-body mt-3 text-lg">
            <span className="font-semibold">
              {d.weekday}, {d.date}
            </span>
            <span className="w-muted">
              {" "}
              · {d.time}
              {end ? ` – ${end.time}` : ""}
            </span>
          </p>
        )}
        {desc && (
          <p className="w-body mt-4 text-[1.08rem] leading-relaxed">{desc}</p>
        )}
        {(e.program?.length ?? 0) > 0 && (
          <div className="mt-5">
            <p className="w-label">{p.t.programme}</p>
            <ul className="mt-2">
              {e.program!.map((it, j) => (
                <li
                  key={j}
                  className="flex gap-3 border-t border-dotted border-[var(--w-line)] py-2 last:border-b"
                >
                  <span className="w-body inline-flex shrink-0 items-center gap-1.5 font-semibold">
                    <Clock className="size-3.5 opacity-60" aria-hidden />
                    {it.time}
                  </span>
                  <span className="w-body">{tr(it.title, p.locale)}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
        {(e.venue || e.dressCode) && (
          <dl className="mt-5 grid gap-4 border-t border-dashed border-[var(--w-line)] pt-5 sm:grid-cols-2">
            {e.venue && (
              <div>
                <dt className="w-label">{p.t.where}</dt>
                <dd className="w-body mt-1 text-lg leading-snug">{e.venue}</dd>
                {e.address && (
                  <dd className="w-body w-muted mt-0.5 italic">{e.address}</dd>
                )}
              </div>
            )}
            {e.dressCode && (
              <div>
                <dt className="w-label">{p.t.dressCode}</dt>
                <dd className="w-body mt-1 text-lg leading-snug">
                  {e.dressCode}
                </dd>
              </div>
            )}
          </dl>
        )}
        {(e.colors?.length ?? 0) > 0 && (
          <div className="mt-5">
            <p className="w-label">{p.t.coloursWeLove}</p>
            <ul className="mt-2 flex flex-wrap gap-3">
              {e.colors!.map((c) => (
                <li key={c.hex + c.name} className="flex items-center gap-2">
                  <span
                    className="size-6 rotate-45 border border-[var(--w-line)]"
                    style={{ background: c.hex }}
                    aria-hidden
                  />
                  <span className="w-body text-sm">{c.name}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
        {maps && (
          <a
            href={maps}
            target="_blank"
            rel="noopener noreferrer"
            className="w-btn mt-6 rounded-full px-5"
          >
            <MapPin className="size-4" aria-hidden /> {p.t.directions}
          </a>
        )}
      </div>
    </article>
  );
}

export function PatolaTimeline(p: SectionProps) {
  if (p.data.events.length === 0) return null;
  return (
    <Section id="timeline">
      <div className="mx-auto max-w-5xl">
        <Title label={p.t.events} title={p.t.threadsTitle} />
        <ol className="relative mt-14">
          {/* The thread: draws itself as you scroll (CSS scroll timeline; complete where unsupported or with reduced motion). */}
          <span
            className="wzp-thread absolute top-0 bottom-0 left-[15px] w-[3px] lg:left-1/2 lg:-translate-x-1/2"
            aria-hidden
          />
          {p.data.events.map((e, i) => (
            <li
              key={e.id}
              className="relative pb-12 pl-11 last:pb-0 lg:grid lg:grid-cols-2 lg:gap-20 lg:pl-0"
            >
              <span
                className="absolute top-8 left-[16.5px] grid size-7 -translate-x-1/2 place-items-center lg:left-1/2"
                aria-hidden
              >
                <svg
                  viewBox="0 0 100 100"
                  className="absolute inset-0 size-full"
                >
                  <polygon
                    points={diamondPoints(3)}
                    fill={jewels[i % jewels.length]}
                    stroke="var(--w-surface)"
                    strokeWidth="8"
                  />
                </svg>
                <span className="relative size-1.5 rotate-45 bg-[var(--w-line)]" />
              </span>
              <EventSwatch
                e={e}
                i={i}
                p={p}
                className={i % 2 ? "lg:col-start-2" : "lg:col-start-1"}
              />
            </li>
          ))}
        </ol>
      </div>
    </Section>
  );
}

// ───────────────────────────── Venue: "Where the threads meet" ─────────────────────────────

const blocks: [number, number, number, number][] = [
  [4, 4, 14, 22],
  [26, 6, 16, 20],
  [50, 4, 24, 22],
  [82, 8, 14, 18],
  [4, 34, 14, 20],
  [26, 34, 16, 18],
  [50, 36, 24, 18],
  [82, 34, 14, 20],
  [4, 62, 14, 18],
  [26, 62, 16, 18],
  [50, 62, 24, 16],
  [82, 62, 14, 18],
  [4, 88, 14, 10],
  [26, 88, 16, 10],
  [50, 88, 24, 10],
  [82, 88, 14, 10],
];

/** Abstract geometric map in a stepped diamond: two threads meeting at the venue. Decorative. */
function GeoMap({ className }: { className?: string }) {
  return (
    <div className={cn("relative aspect-square", className)} aria-hidden>
      <svg viewBox="0 0 100 100" className="absolute inset-0 size-full">
        <polygon points={diamondPoints(6)} fill="var(--w-accent)" />
        <polygon points={diamondPoints(6, 0.95)} fill="var(--w-line)" />
      </svg>
      <div className="absolute inset-[6%]" style={{ clipPath: diamondClip(6) }}>
        <svg viewBox="0 0 100 100" className="size-full">
          <rect
            width="100"
            height="100"
            fill="color-mix(in oklab, var(--w-accent2) 9%, var(--w-surface))"
          />
          {blocks.map(([x, y, w, h], i) => (
            <rect
              key={i}
              x={x}
              y={y}
              width={w}
              height={h}
              fill={
                i % 3 === 0
                  ? "color-mix(in oklab, var(--w-accent) 10%, var(--w-surface))"
                  : "color-mix(in oklab, var(--w-line) 22%, var(--w-surface))"
              }
            />
          ))}
          <path
            d="M0 74h14v-6h12v-6h10v-8h14v-6h12v-8h14v-6h14"
            fill="none"
            stroke="color-mix(in oklab, var(--w-text) 30%, var(--w-accent2))"
            strokeWidth="5"
            opacity="0.45"
          />
          {[22, 46, 78].map((x) => (
            <line
              key={x}
              x1={x}
              y1="0"
              x2={x}
              y2="100"
              stroke="var(--w-surface)"
              strokeWidth="3"
            />
          ))}
          {[30, 58, 84].map((y) => (
            <line
              key={y}
              x1="0"
              y1={y}
              x2="100"
              y2={y}
              stroke="var(--w-surface)"
              strokeWidth="3"
            />
          ))}
          <path
            d="M6 94 L28 72 L28 58 L50 50"
            fill="none"
            stroke="var(--w-accent)"
            strokeWidth="1.8"
            strokeDasharray="4 2"
          />
          <path
            d="M94 6 L74 26 L74 40 L50 50"
            fill="none"
            stroke="var(--w-accent2)"
            strokeWidth="1.8"
            strokeDasharray="4 2"
          />
        </svg>
      </div>
      <div className="absolute top-1/2 left-1/2 grid size-[18%] -translate-x-1/2 -translate-y-1/2 place-items-center">
        <span
          className="wzp-pulse absolute inset-0 rounded-full"
          style={{
            background: "color-mix(in oklab, var(--w-accent) 30%, transparent)",
          }}
        />
        <span className="absolute inset-[18%] rotate-45 bg-[var(--w-surface)] shadow-md" />
        <Motif name="ratan" className="relative w-[52%]" />
      </div>
    </div>
  );
}

export function PatolaVenue(p: SectionProps) {
  const v = p.data.venue;
  if (!v?.name) return null;
  const maps = safeUrl(v.mapsUrl);
  return (
    <Section id="venue">
      <div className="mx-auto grid max-w-5xl items-center gap-12 lg:grid-cols-2 lg:gap-16">
        <GeoMap className="mx-auto w-[min(84vw,420px)]" />
        <div className="text-center lg:text-left">
          <p className="w-label">{p.t.venue}</p>
          <h2 className="w-display w-h2 mt-3">{p.t.whereThreadsMeet}</h2>
          <p className="w-display mt-8 text-[calc(1.7rem*var(--w-scale))] leading-tight">
            {v.name}
          </p>
          {v.address && (
            <p className="w-body w-muted mt-2 text-lg italic">{v.address}</p>
          )}
          {maps && (
            <a
              href={maps}
              target="_blank"
              rel="noopener noreferrer"
              className="w-btn mt-8 rounded-full px-6"
            >
              <MapPin className="size-4" aria-hidden /> {p.t.directions}
            </a>
          )}
        </div>
      </div>
    </Section>
  );
}

// ───────────────────────────── Gallery: "Ikat lattice" ─────────────────────────────

export function PatolaGallery(p: SectionProps) {
  const photos = p.data.gallery
    .map((g) => ({ src: safeUrl(g.url), alt: g.alt ?? "" }))
    .filter((g): g is { src: string; alt: string } => !!g.src)
    .slice(0, 12);
  if (photos.length === 0) return null;
  return (
    <Section id="gallery">
      <div className="mx-auto max-w-5xl">
        <Title title={p.t.momentsTitle} />
        <PatolaLattice
          className="mt-12"
          photos={photos}
          labels={{
            open: p.t.openPhoto,
            close: p.t.closePhoto,
            prev: p.t.prevPhoto,
            next: p.t.nextPhoto,
            of: p.t.photoOf,
          }}
        />
      </div>
    </Section>
  );
}

// ───────────────────────────── Footer: "The pallu end" ─────────────────────────────

export function PatolaFooter(p: SectionProps) {
  const { groom, bride } = names(p);
  const families = p.data.families
    .map((f) => tr(f.title, p.locale))
    .filter(Boolean);
  const closing = tr(p.data.closing, p.locale);
  return (
    <footer
      className="relative overflow-hidden text-center"
      style={{ background: "var(--w-text)", color: "var(--w-bg)" }}
    >
      <LatticeBg className="absolute inset-0 size-full" opacity={0.07} />
      <div className="relative px-6 pt-16 pb-12">
        <div className="relative mx-auto grid size-32 place-items-center">
          <svg
            viewBox="0 0 100 100"
            className="absolute inset-0 size-full"
            aria-hidden
          >
            <polygon
              points={diamondPoints(5)}
              fill="none"
              stroke="var(--w-line)"
              strokeWidth="2"
            />
            <polygon points={diamondPoints(5, 0.8)} fill="var(--w-accent)" />
          </svg>
          <span className="w-display relative text-4xl" aria-hidden>
            {first(groom)}
            {first(bride)}
          </span>
        </div>
        {closing && (
          <p className="w-body mx-auto mt-8 max-w-md text-xl leading-relaxed italic">
            {closing}
          </p>
        )}
        <p className="w-display mt-8 text-3xl">{p.t.thankYou}</p>
        <p className="w-body mt-1 text-lg italic opacity-90">
          {p.t.thankYouLine}
        </p>
        {families.length > 0 && (
          <>
            <p
              className="w-seal-hint mt-8 text-xs"
              style={{ color: "var(--w-line)" }}
            >
              {p.t.warmRegards}
            </p>
            <p className="w-display mt-2 text-2xl">{families.join(" & ")}</p>
          </>
        )}
        <p className="w-display mt-8 text-[calc(clamp(2.4rem,7vw,3.6rem)*var(--w-scale))] leading-none">
          {groom}{" "}
          <span
            className="w-body text-[0.55em] italic"
            style={{ color: "var(--w-line)" }}
          >
            {p.t.and}
          </span>{" "}
          {bride}
        </p>
        {p.data.hashtag && (
          <p className="mt-4 text-sm opacity-90">{p.data.hashtag}</p>
        )}
      </div>
      <PatolaBand
        tone={bandTones[2]}
        className={cn(bandHeight, "relative w-full")}
      />
      <Tassels className="relative -mt-px" />
      <p className="relative pt-4 pb-24 text-[0.75rem] opacity-80">
        {p.t.madeWith}
      </p>
    </footer>
  );
}
