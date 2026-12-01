import type { ReactNode } from "react";
import { ChevronDown, MapPin } from "lucide-react";
import { cn } from "@/lib/utils";
import { eventDateParts, longDate, safeUrl, tr } from "../../engine/style";
import type { Person, WeddingEventData } from "../../engine/types";
import { kankotriStrings } from "../../kankotri/strings";
import { PersonPhoto, type SectionProps } from "../shared";
import { Astrolabe, Compass, Constellation, Moon, PhaseDivider, RingMonogram, Skyline, Star, Star8, StarField } from "./art";
import { MidnightGalleryGrid, MoonCountdown } from "./client";
import { midnightStrings } from "./strings";

/**
 * "Midnight Royale" section designs (royal-003): a royal Indian night. Deep navy grounds, a
 * champagne-gold astrolabe ring as the signature frame, moon-phase dividers, constellation
 * story path, an orbit timeline of editorial cards and a chhatri skyline under the full moon.
 * Gold carries lines and accents; ivory carries reading text (AA+ on every ground).
 */

const names = (p: SectionProps) => ({ groom: tr(p.data.groom.name, p.locale), bride: tr(p.data.bride.name, p.locale) });

function Section({ id, children, className }: { id: string; children: ReactNode; className?: string }) {
  return (
    <section id={id} className={cn("reveal relative overflow-hidden px-5 py-20 sm:py-28", className)}>
      {children}
    </section>
  );
}

function Title({ label, title }: { label?: string; title: string }) {
  return (
    <div className="relative text-center">
      {label && <p className="w-label">{label}</p>}
      <h2 className="w-display w-h2 mt-3" style={{ color: "var(--w-text)" }}>
        {title}
      </h2>
      <PhaseDivider className="mt-6 h-4 w-48" />
    </div>
  );
}

/** Gold star medallion holding the wedding date (day large, month and year small). */
function DateBadge({ date, locale, className }: { date: string; locale: SectionProps["locale"]; className?: string }) {
  const d = new Date(`${date}T00:00:00Z`);
  const f = (o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat(`${locale}-IN`, { ...o, timeZone: "UTC" }).format(d);
  return (
    <div className={cn("relative grid size-28 place-items-center", className)}>
      <Star8 className="absolute inset-0 size-full" fill="color-mix(in oklab, var(--w-accent) 18%, var(--w-surface))" />
      <svg viewBox="-1 -1 2 2" className="absolute inset-[14%] size-[72%]" aria-hidden>
        <circle r="0.97" fill="var(--w-surface)" stroke="var(--w-accent)" strokeWidth="0.03" />
      </svg>
      <p className="relative text-center leading-none">
        <span className="w-body block text-[0.65rem]" style={{ color: "var(--w-muted)" }}>{f({ month: "short" })}</span>
        <span className="w-display block text-3xl tabular-nums" style={{ color: "var(--w-accent)" }}>{f({ day: "numeric" })}</span>
        <span className="w-body block text-[0.65rem]" style={{ color: "var(--w-muted)" }}>{f({ year: "numeric" })}</span>
      </p>
    </div>
  );
}

// ───────────────────────────── Hero ─────────────────────────────

export function MidnightHero(p: SectionProps) {
  const { groom, bride } = names(p);
  const m = midnightStrings(p.locale);
  const city = tr(p.data.city, p.locale);
  const big = "block text-[calc(clamp(2.6rem,11vw,4.6rem)*var(--w-scale))]";
  return (
    <header id="hero" className="relative flex min-h-[100svh] flex-col items-center justify-center overflow-hidden px-4 py-16" style={{ background: "radial-gradient(ellipse 90% 70% at 70% 15%, var(--w-accent2) 0%, var(--w-bg) 62%)" }}>
      <StarField count={48} className="absolute inset-0 size-full" />
      <Moon className="wzm-float absolute top-[5%] right-[4%] w-28 sm:right-[10%] sm:w-44" />
      <div className="relative grid aspect-square w-[min(118vw,640px,82svh)] place-items-center">
        <Astrolabe className="absolute inset-0 size-full" draw spin />
        <div className="relative flex max-w-[72%] flex-col items-center text-center">
          <p className="w-label">{m.honour}</p>
          <p className="w-body mt-2 text-sm" style={{ color: "var(--w-muted)" }}>{p.t.ourWedding}</p>
          <h1 className="w-display my-4 leading-[1.02] break-words" style={{ color: "var(--w-text)" }}>
            <span className={big}>{groom}</span>
            <span className="my-2 flex items-center justify-center gap-3 text-base" style={{ color: "var(--w-accent)" }}>
              <Star className="size-3" />
              <span className="w-body">{p.t.and}</span>
              <Star className="size-3" />
            </span>
            <span className={big}>{bride}</span>
          </h1>
          {city && <p className="w-body text-sm" style={{ color: "var(--w-muted)" }}>{city}</p>}
        </div>
      </div>
      {p.data.date && (
        <div className="relative -mt-10 flex flex-col items-center sm:-mt-16">
          <DateBadge date={p.data.date} locale={p.locale} />
          <span className="sr-only">{longDate(p.data.date, p.locale)}</span>
        </div>
      )}
      <a href="#invitation" className="wzm-focus relative mt-6 inline-flex items-center gap-2 rounded-sm px-2 py-1 text-sm" style={{ color: "var(--w-accent)" }}>
        {p.t.scrollDown} <ChevronDown className="wzm-float size-4" aria-hidden />
      </a>
    </header>
  );
}

// ───────────────────────────── Invitation ─────────────────────────────

export function MidnightInvitation(p: SectionProps) {
  const { groom, bride } = names(p);
  const m = midnightStrings(p.locale);
  const k = kankotriStrings[p.locale];
  const text = tr(p.data.invitation, p.locale) || k.defaultInvitation.replace("{groom}", groom).replace("{bride}", bride);
  return (
    <Section id="invitation">
      <StarField count={18} seed={21} className="absolute inset-0 size-full opacity-60" />
      <div className="relative mx-auto max-w-2xl text-center">
        <Moon className="mx-auto w-16" phase={14} halo={false} />
        {p.data.blessing && (
          <p lang="sa" className="w-body mt-6 text-[1.05rem] leading-loose whitespace-pre-line" style={{ color: "var(--w-accent)" }}>
            {p.data.blessing}
          </p>
        )}
        <p className="w-label mt-8">{p.t.theInvitation}</p>
        <p className="w-display mt-6 text-[calc(clamp(1.3rem,3.6vw,1.7rem)*var(--w-scale))] leading-[1.7]">{text}</p>
        <p className="w-body mt-6 text-sm" style={{ color: "var(--w-muted)" }}>{m.underStars}</p>
        <PhaseDivider className="mt-10 h-4 w-56" />
      </div>
    </Section>
  );
}

// ───────────────────────────── Couple ─────────────────────────────

function Medallion({ p, who, person, name, of, phase }: { p: SectionProps; who: string; person: Person; name: string; of: string; phase: number }) {
  const parents = tr(person.parents, p.locale);
  const bio = tr(person.bio, p.locale);
  const photo = safeUrl(person.photo);
  return (
    <article className="flex flex-col items-center text-center">
      <div className="relative aspect-square w-[min(66vw,250px)]">
        <Astrolabe className="absolute inset-0 size-full" />
        <div className="absolute inset-[16%] overflow-hidden rounded-full border border-[var(--w-accent)]">
          {photo ? <PersonPhoto src={photo} name={name} className="size-full" /> : <Moon className="size-full bg-[var(--w-surface)] p-[12%]" phase={phase} halo={false} />}
        </div>
      </div>
      <p className="w-label mt-6">{who}</p>
      <h3 className="w-display mt-2 text-[calc(clamp(2rem,5vw,2.6rem)*var(--w-scale))]" style={{ color: "var(--w-accent)" }}>{name}</h3>
      {bio && <p className="w-body mt-2 max-w-xs" style={{ color: "var(--w-muted)" }}>{bio}</p>}
      {parents && (
        <p className="w-body mt-3 text-sm">
          <span style={{ color: "var(--w-muted)" }}>{of} </span>
          {parents}
        </p>
      )}
    </article>
  );
}

export function MidnightCouple(p: SectionProps) {
  const { groom, bride } = names(p);
  const m = midnightStrings(p.locale);
  return (
    <Section id="couple" className="bg-[var(--w-surface)]">
      <div className="relative mx-auto max-w-5xl">
        <Title label={p.t.welcome} title={m.twoStars} />
        <div className="relative mt-14 grid items-center gap-10 sm:grid-cols-[1fr_auto_1fr] sm:gap-4">
          <Medallion p={p} who={p.t.groom} person={p.data.groom} name={groom} of={p.t.sonOf} phase={18} />
          {/* The constellation joining them: horizontal on desktop, vertical on mobile */}
          <Constellation points={[[50, 4], [42, 30], [56, 52], [46, 76], [50, 96]]} className="mx-auto h-24 w-16 sm:hidden" />
          <Constellation points={[[2, 50], [26, 38], [50, 56], [74, 40], [98, 50]]} className="mx-auto hidden h-20 w-40 sm:block" />
          <Medallion p={p} who={p.t.bride} person={p.data.bride} name={bride} of={p.t.daughterOf} phase={-18} />
        </div>
      </div>
    </Section>
  );
}

// ───────────────────────────── Story ─────────────────────────────

export function MidnightStory(p: SectionProps) {
  const story = tr(p.data.story, p.locale);
  const ms = p.data.storyMilestones ?? [];
  const m = midnightStrings(p.locale);
  if (!story && ms.length === 0) return null;
  return (
    <Section id="story">
      <StarField count={24} seed={33} className="absolute inset-0 size-full opacity-70" />
      <div className="relative mx-auto max-w-4xl">
        <Title label={p.t.ourStory} title={m.written} />
        {story && <p className="w-display mx-auto mt-10 max-w-2xl text-center text-[calc(clamp(1.3rem,3.4vw,1.8rem)*var(--w-scale))] leading-relaxed">“{story}”</p>}
        {ms.length > 0 && (
          <ol className="relative mt-14">
            {/* The constellation path: a left rail on mobile, the centre line on desktop */}
            <span className="absolute inset-y-2 left-4 border-l border-dashed border-[var(--w-accent)] opacity-60 sm:left-1/2" aria-hidden />
            {ms.map((s, i) => (
              <li key={i} className={cn("relative mb-10 pl-12 last:mb-0 sm:w-1/2 sm:pl-0", i % 2 ? "sm:ml-auto sm:pl-12" : "sm:pr-12 sm:text-right")}>
                <Star8 className={cn("absolute top-1 left-[0.45rem] size-5", i % 2 ? "sm:-left-2.5" : "sm:right-[-0.65rem] sm:left-auto")} />
                {tr(s.label, p.locale) && <p className="w-label">{tr(s.label, p.locale)}</p>}
                <h3 className="w-display mt-1 text-2xl leading-tight" style={{ color: "var(--w-accent)" }}>{tr(s.title, p.locale)}</h3>
                {tr(s.text, p.locale) && <p className="w-body mt-2 leading-relaxed" style={{ color: "var(--w-muted)" }}>{tr(s.text, p.locale)}</p>}
              </li>
            ))}
          </ol>
        )}
      </div>
    </Section>
  );
}

// ───────────────────────────── Countdown ─────────────────────────────

export function MidnightCountdown(p: SectionProps) {
  const ceremony = p.data.events.find((e) => e.kind === "ceremony" && e.startsAt);
  const target = ceremony?.startsAt ?? (p.data.date ? `${p.data.date}T00:00:00+05:30` : null);
  if (!target) return null;
  const m = midnightStrings(p.locale);
  return (
    <Section id="countdown" className="bg-[var(--w-surface)]">
      <div className="relative mx-auto max-w-3xl text-center">
        <Title label={p.t.saveTheDate} title={m.phases} />
        <div className="mt-12">
          <MoonCountdown target={target} labels={{ days: p.t.days, hours: p.t.hours, minutes: p.t.minutes, seconds: p.t.seconds, married: p.t.married }} />
        </div>
      </div>
    </Section>
  );
}

// ───────────────────────────── Events: the orbit timeline ─────────────────────────────

function EventCard({ e, p }: { e: WeddingEventData; p: SectionProps }) {
  const d = eventDateParts(e.startsAt, p.locale);
  const end = eventDateParts(e.endsAt, p.locale);
  const maps = safeUrl(e.mapsUrl);
  const desc = tr(e.description, p.locale);
  const tagline = tr(e.tagline, p.locale);
  return (
    <article className="relative border border-[var(--w-line)] bg-[var(--w-accent2)] p-1.5">
      <div className="relative h-full border border-[color-mix(in_oklab,var(--w-accent)_55%,transparent)] bg-[var(--w-surface)] px-6 py-6">
        <div className="flex items-start gap-4">
          {d && (
            <div className="grid size-16 shrink-0 place-items-center rounded-full border border-[var(--w-accent)] text-center leading-none">
              <span>
                <span className="w-display block text-2xl tabular-nums" style={{ color: "var(--w-accent)" }}>{d.day}</span>
                <span className="w-body block text-[0.62rem]" style={{ color: "var(--w-muted)" }}>{d.month}</span>
              </span>
            </div>
          )}
          <div className="min-w-0">
            {tagline && <p className="w-label">{tagline}</p>}
            <h3 className="w-display text-[calc(1.75rem*var(--w-scale))] leading-tight" style={{ color: "var(--w-text)" }}>{tr(e.name, p.locale)}</h3>
            {d && (
              <p className="w-body mt-1 text-sm" style={{ color: "var(--w-muted)" }}>
                {d.weekday} · {d.time}
                {end ? ` – ${end.time}` : ""}
              </p>
            )}
          </div>
        </div>
        {desc && <p className="w-body mt-4 leading-relaxed" style={{ color: "var(--w-muted)" }}>{desc}</p>}
        {(e.program?.length ?? 0) > 0 && (
          <ul className="mt-4 space-y-1.5 border-l border-[var(--w-accent)] pl-4">
            {e.program!.map((it, j) => (
              <li key={j} className="w-body text-sm">
                <span className="font-medium" style={{ color: "var(--w-accent)" }}>{it.time}</span> <span style={{ color: "var(--w-muted)" }}>· {tr(it.title, p.locale)}</span>
              </li>
            ))}
          </ul>
        )}
        {e.venue && (
          <div className="mt-5">
            <p className="w-label">{p.t.where}</p>
            <p className="w-display mt-1 text-lg">{e.venue}</p>
            {e.address && <p className="w-body text-sm" style={{ color: "var(--w-muted)" }}>{e.address}</p>}
          </div>
        )}
        {e.dressCode && (
          <p className="w-body mt-3 text-sm">
            <span className="w-label mr-2">{p.t.dressCode}</span>
            {e.dressCode}
          </p>
        )}
        {maps && (
          <a href={maps} target="_blank" rel="noopener noreferrer" className="w-btn mt-5 px-5">
            <MapPin className="size-4" aria-hidden /> {p.t.directions}
          </a>
        )}
      </div>
    </article>
  );
}

export function MidnightTimeline(p: SectionProps) {
  if (p.data.events.length === 0) return null;
  const m = midnightStrings(p.locale);
  return (
    <Section id="timeline">
      <StarField count={20} seed={45} className="absolute inset-0 size-full opacity-50" />
      <div className="relative mx-auto max-w-5xl">
        <Title label={p.t.events} title={m.orbit} />
        <ol className="relative mt-14">
          <span className="absolute inset-y-0 left-3 w-px bg-[var(--w-accent)] opacity-70 sm:left-1/2" aria-hidden />
          {p.data.events.map((e, i) => (
            <li key={e.id} className={cn("relative mb-8 pl-10 last:mb-0 sm:w-1/2 sm:pl-0", i % 2 ? "sm:ml-auto sm:pl-10" : "sm:pr-10")}>
              <span className={cn("absolute top-8 left-3 size-4 -translate-x-1/2 rounded-full border border-[var(--w-accent)] bg-[var(--w-bg)]", i % 2 ? "sm:left-0" : "sm:right-0 sm:left-auto sm:translate-x-1/2")} aria-hidden>
                <span className="absolute inset-1 rounded-full bg-[var(--w-accent)]" />
              </span>
              <EventCard e={e} p={p} />
            </li>
          ))}
        </ol>
      </div>
    </Section>
  );
}

// ───────────────────────────── Venue: the star chart ─────────────────────────────

export function MidnightVenue(p: SectionProps) {
  const v = p.data.venue;
  if (!v?.name) return null;
  const maps = safeUrl(v.mapsUrl);
  const m = midnightStrings(p.locale);
  return (
    <Section id="venue" className="bg-[var(--w-surface)]">
      <div className="relative mx-auto grid max-w-5xl items-center gap-12 lg:grid-cols-2 lg:gap-16">
        <div className="relative mx-auto aspect-square w-[min(80vw,400px)] border border-[var(--w-line)] bg-[var(--w-bg)]">
          <StarField count={30} seed={57} className="absolute inset-0 size-full" />
          <Constellation points={[[14, 70], [30, 40], [52, 50], [70, 24], [86, 36]]} className="absolute inset-0 size-full opacity-80" />
          <Compass className="absolute inset-[22%] size-[56%]" />
          <MapPin className="absolute top-1/2 left-1/2 size-7 -translate-x-1/2 -translate-y-1/2" style={{ color: "var(--w-text)" }} aria-hidden />
        </div>
        <div className="text-center lg:text-left">
          <p className="w-label">{p.t.venue}</p>
          <p className="w-body mt-2 text-sm" style={{ color: "var(--w-muted)" }}>{m.starChart}</p>
          <h2 className="w-display w-h2 mt-3" style={{ color: "var(--w-accent)" }}>{v.name}</h2>
          {v.address && <p className="w-body mt-5 text-lg" style={{ color: "var(--w-muted)" }}>{v.address}</p>}
          {maps && (
            <a href={maps} target="_blank" rel="noopener noreferrer" className="w-btn w-btn-solid mt-8 px-6">
              <MapPin className="size-4" aria-hidden /> {p.t.directions}
            </a>
          )}
        </div>
      </div>
    </Section>
  );
}

// ───────────────────────────── Gallery ─────────────────────────────

export function MidnightGallery(p: SectionProps) {
  const photos = p.data.gallery
    .map((g) => ({ src: safeUrl(g.url), alt: g.alt ?? "" }))
    .filter((g): g is { src: string; alt: string } => !!g.src)
    .slice(0, 12);
  if (photos.length === 0) return null;
  const m = midnightStrings(p.locale);
  return (
    <Section id="gallery">
      <div className="relative mx-auto max-w-5xl">
        <Title label={p.t.gallery} title={m.moments} />
        <div className="mt-12">
          <MidnightGalleryGrid photos={photos} labels={{ open: m.open, close: m.close, prev: m.prev, next: m.next, of: m.of }} />
        </div>
      </div>
    </Section>
  );
}

// ───────────────────────────── Family ─────────────────────────────

export function MidnightFamily(p: SectionProps) {
  if (p.data.families.length === 0) return null;
  const m = midnightStrings(p.locale);
  return (
    <Section id="family">
      <div className="relative mx-auto max-w-4xl">
        <Title label={p.t.family} title={m.blessings} />
        <div className={cn("mt-12 grid gap-8", p.data.families.length > 1 && "sm:grid-cols-2")}>
          {p.data.families.map((f, i) => (
            <div key={i} className="relative px-6 pt-12 pb-8 text-center">
              {/* Two arcs framing each family, like the rim of the astrolabe */}
              <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 size-full" aria-hidden>
                <path d="M2 30Q50 -8 98 30V98H2Z" fill="var(--w-surface)" stroke="var(--w-line)" strokeWidth="0.6" vectorEffect="non-scaling-stroke" />
                <path d="M6 32Q50 -2 94 32" fill="none" stroke="var(--w-accent)" strokeWidth="0.6" vectorEffect="non-scaling-stroke" />
              </svg>
              <Star8 className="relative mx-auto size-6" />
              <h3 className="w-display relative mt-3 text-2xl" style={{ color: "var(--w-accent)" }}>{tr(f.title, p.locale)}</h3>
              <ul className="w-body relative mt-4 space-y-1.5">
                {f.members.map((mm) => (
                  <li key={mm}>{mm}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </Section>
  );
}

// ───────────────────────────── Final celebration ─────────────────────────────

export function MidnightFooter(p: SectionProps) {
  const { groom, bride } = names(p);
  const m = midnightStrings(p.locale);
  const closing = tr(p.data.closing, p.locale);
  return (
    <footer className="relative overflow-hidden px-6 pt-20 text-center" style={{ background: "linear-gradient(var(--w-bg), var(--w-accent2))" }}>
      <StarField count={40} seed={63} className="absolute inset-0 size-full" />
      <div className="relative mx-auto max-w-xl">
        <Moon className="wzm-float mx-auto w-36" />
        <p className="w-label mt-4">{m.finalLine}</p>
        <RingMonogram a={groom} b={bride} className="mx-auto mt-8 size-28 text-2xl" />
        <p className="w-display mt-8 text-[calc(clamp(2.1rem,7vw,3rem)*var(--w-scale))] leading-tight">
          {groom}
          <span className="w-body mx-2 text-[0.45em]" style={{ color: "var(--w-accent)" }}>{p.t.and}</span>
          {bride}
        </p>
        {p.data.date && <p className="w-body mt-2 text-sm" style={{ color: "var(--w-accent)" }}>{longDate(p.data.date, p.locale)}</p>}
        <p className="w-body mt-5" style={{ color: "var(--w-muted)" }}>{closing || m.untilThen}</p>
        {p.data.hashtag && <p className="w-body mt-4 text-sm">{p.data.hashtag}</p>}
      </div>
      <Skyline className="relative mt-12 block h-24 w-full sm:h-32" />
      <p className="relative bg-[var(--w-surface)] pt-2 pb-24 text-[0.75rem]" style={{ color: "var(--w-muted)" }}>{p.t.madeWith}</p>
    </footer>
  );
}
