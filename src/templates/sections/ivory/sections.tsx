import type { ReactNode } from "react";
import { ArrowUpRight, MapPin } from "lucide-react";
import { cn } from "@/lib/utils";
import { eventDateParts, longDate, safeUrl, tr } from "../../engine/style";
import type { Person, WeddingEventData } from "../../engine/types";
import { kankotriStrings } from "../../kankotri/strings";
import type { SectionProps } from "../shared";
import { ArchLine, archClip, Chhatri, Corners, EmbossMonogram, FoilDivider, Lotus } from "./art";
import { IvoryCountdown } from "./countdown";
import { IvoryGalleryGrid } from "./gallery";
import { dateNumerals, ivoryStrings } from "./strings";

/**
 * "Ivory Dynasty" section designs (royal-004): cotton paper, blind-embossed borders, 1px gold foil
 * lines and single-line palace art in an asymmetric editorial layout. Gold is for lines and large
 * outlined numerals only; text stays charcoal or soft brown for contrast.
 */

const names = (p: SectionProps) => ({ groom: tr(p.data.groom.name, p.locale), bride: tr(p.data.bride.name, p.locale) });

function Section({ id, children, className, cream }: { id: string; children: ReactNode; className?: string; cream?: boolean }) {
  return (
    <section id={id} className={cn("reveal wzi-root relative overflow-hidden px-5 py-20 sm:px-8 sm:py-28 lg:py-36", cream ? "wzi-cream" : "wzi-paper", className)}>
      <div className="relative mx-auto max-w-6xl">{children}</div>
    </section>
  );
}

/** Editorial section head: tracked label, italic Cormorant title, short foil rule. */
function Title({ label, title, align = "left", className }: { label?: string; title: string; align?: "left" | "center"; className?: string }) {
  return (
    <div className={cn(align === "center" && "text-center", className)}>
      {label && <p className="wzi-tag">{label}</p>}
      <h2 className="w-script mt-3 text-[calc(clamp(2.4rem,6vw,4rem)*var(--w-scale))] italic">{title}</h2>
      <span className={cn("wzi-foil mt-5 block h-px w-24", align === "center" && "mx-auto")} aria-hidden />
    </div>
  );
}

function NumeralDate({ date, className }: { date: string | null; className?: string }) {
  const n = dateNumerals(date);
  if (!n) return null;
  return (
    <p className={cn("w-display wzi-thin flex items-baseline gap-[0.3em] leading-none", className)} aria-hidden>
      <span>{n[0]}</span>
      <span className="text-[0.5em] text-[var(--w-accent)]">·</span>
      <span>{n[1]}</span>
      <span className="text-[0.5em] text-[var(--w-accent)]">·</span>
      <span>{n[2]}</span>
    </p>
  );
}

// ───────────────────────────── Hero ─────────────────────────────

export function IvoryHero(p: SectionProps) {
  const { groom, bride } = names(p);
  const s = ivoryStrings[p.locale];
  const city = tr(p.data.city, p.locale);
  const photo = safeUrl(p.data.heroImage);
  return (
    <header id="hero" className="wzi-paper wzi-root relative overflow-hidden px-5 pt-14 pb-20 sm:px-8 lg:flex lg:min-h-[100svh] lg:items-center lg:py-24">
      <Corners className="opacity-80" />
      <div className="relative mx-auto grid w-full max-w-6xl gap-12 lg:grid-cols-[1.25fr_1fr] lg:items-center lg:gap-16">
        {/* Arch: on top for mobile, at right on desktop */}
        <div className="relative mx-auto aspect-[100/150] w-[min(64vw,300px)] lg:order-2 lg:w-[min(32vw,400px)]">
          <div className="absolute inset-[5%] bg-[var(--w-surface)]" style={archClip()}>
            {photo ? (
              // eslint-disable-next-line @next/next/no-img-element -- storage URLs; optimised at upload time
              <img src={photo} alt="" className="size-full object-cover" />
            ) : (
              <div className="grid size-full place-items-end justify-items-center pb-[18%]">
                <Lotus className="w-[62%]" />
              </div>
            )}
          </div>
          <ArchLine className="absolute inset-0 size-full" />
        </div>

        <div className="lg:order-1">
          <p className="wzi-tag">{p.t.ourWedding}</p>
          <h1 className="w-display mt-6 leading-[0.95] break-words text-[var(--w-text)]">
            <span className="block text-[calc(clamp(3.4rem,13vw,7.5rem)*var(--w-scale))]">{groom}</span>
            <span className="w-script my-1 block text-[calc(clamp(2rem,6vw,3.4rem)*var(--w-scale))] text-[var(--w-accent-strong)] italic">&amp;</span>
            <span className="block text-[calc(clamp(3.4rem,13vw,7.5rem)*var(--w-scale))] lg:pl-[12%]">{bride}</span>
          </h1>
          <div className="mt-10 flex flex-col gap-6 sm:flex-row sm:items-end sm:gap-10">
            {p.data.date && (
              <div>
                <NumeralDate date={p.data.date} className="text-[calc(clamp(2.6rem,8vw,4.2rem)*var(--w-scale))]" />
                <p className="sr-only">{longDate(p.data.date, p.locale)}</p>
              </div>
            )}
            <span className="hidden h-14 w-px bg-[var(--w-line)] sm:block" aria-hidden />
            <div className="max-w-xs">
              <p className="w-script text-xl italic leading-snug">
                {s.youAreInvited}
                {city ? ` · ${city}` : ""}
              </p>
              {p.data.date && <p className="w-body w-muted mt-1 text-sm">{longDate(p.data.date, p.locale)}</p>}
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}

// ───────────────────────────── Invitation cover ─────────────────────────────

export function IvoryInvitation(p: SectionProps) {
  const { groom, bride } = names(p);
  const k = kankotriStrings[p.locale];
  const text = tr(p.data.invitation, p.locale) || k.defaultInvitation.replace("{groom}", groom).replace("{bride}", bride);
  const families = p.data.families.map((f) => tr(f.title, p.locale)).filter(Boolean);
  return (
    <Section id="invitation" cream>
      <div className="mx-auto max-w-xl sm:-rotate-[1.2deg]">
        <div className="wzi-emboss-frame wzi-card-shadow relative bg-[var(--w-surface)] px-7 py-14 text-center sm:px-14 sm:py-16">
          <Corners />
          <EmbossMonogram a={groom} b={bride} className="mx-auto h-20 w-16 text-2xl" />
          <p className="wzi-tag mt-8">{p.t.theInvitation}</p>
          <p className="w-body mx-auto mt-5 max-w-md text-[1.05rem] leading-[1.9]">{text}</p>
          <FoilDivider className="mx-auto mt-8 max-w-[12rem]" />
          <p className="w-display mt-8 text-[calc(clamp(2rem,6vw,2.8rem)*var(--w-scale))] leading-tight">
            {groom} <span className="w-script text-[0.6em] text-[var(--w-accent-strong)] italic">&amp;</span> {bride}
          </p>
          {families.length > 0 && <p className="w-script w-muted mt-4 text-xl italic">{families.join(" · ")}</p>}
          <Lotus className="mx-auto mt-8 w-20" />
        </div>
      </div>
    </Section>
  );
}

// ───────────────────────────── Couple ─────────────────────────────

function Profile({ p, person, name, who, of, reverse }: { p: SectionProps; person: Person; name: string; who: string; of: string; reverse?: boolean }) {
  const photo = safeUrl(person.photo);
  const bio = tr(person.bio, p.locale);
  const parents = tr(person.parents, p.locale);
  return (
    <article className="grid items-center gap-8 md:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] md:gap-14">
      <div className={cn("relative mx-auto aspect-[100/150] w-[min(70vw,300px)]", reverse && "md:order-2")}>
        <div className="absolute inset-[5%] bg-[var(--w-surface)]" style={archClip()}>
          {photo ? (
            // eslint-disable-next-line @next/next/no-img-element -- storage URLs; optimised at upload time
            <img src={photo} alt={name} loading="lazy" decoding="async" className="size-full object-cover" />
          ) : (
            <div className="grid size-full place-items-center" aria-hidden>
              <span className="w-display wzi-outline-num text-[7rem]">{Array.from(name.trim())[0] ?? ""}</span>
            </div>
          )}
        </div>
        <ArchLine className="absolute inset-0 size-full" />
      </div>
      <div className={cn("text-center md:text-left", reverse && "md:order-1 md:text-right")}>
        <p className="wzi-tag">{who}</p>
        <h3 className="w-display mt-3 text-[calc(clamp(2.6rem,7vw,4.5rem)*var(--w-scale))] leading-none">{name}</h3>
        {bio && <blockquote className="w-script mt-6 text-[calc(clamp(1.35rem,3vw,1.7rem)*var(--w-scale))] leading-snug italic">“{bio}”</blockquote>}
        {parents && (
          <p className="w-body mt-6 text-sm">
            <span className="w-muted">{of} </span>
            {parents}
          </p>
        )}
      </div>
    </article>
  );
}

export function IvoryCouple(p: SectionProps) {
  const { groom, bride } = names(p);
  return (
    <Section id="couple">
      <Title label={p.t.welcome} title={`${groom} ${p.t.and} ${bride}`} />
      <div className="mt-16 space-y-20 sm:space-y-28">
        <Profile p={p} person={p.data.groom} name={groom} who={p.t.groom} of={p.t.sonOf} />
        <FoilDivider className="mx-auto max-w-xs" />
        <Profile p={p} person={p.data.bride} name={bride} who={p.t.bride} of={p.t.daughterOf} reverse />
      </div>
    </Section>
  );
}

// ───────────────────────────── Story ─────────────────────────────

export function IvoryStory(p: SectionProps) {
  const story = tr(p.data.story, p.locale);
  const ms = p.data.storyMilestones ?? [];
  if (!story && ms.length === 0) return null;
  return (
    <Section id="story">
      <div className="grid gap-14 lg:grid-cols-[1.2fr_1fr] lg:gap-20">
        <div>
          <Title label={p.t.ourStory} title={p.t.milestones} />
          {story && <p className="w-script mt-10 text-[calc(clamp(1.6rem,3.6vw,2.4rem)*var(--w-scale))] leading-snug italic">{story}</p>}
        </div>
        {ms.length > 0 && (
          <ol className="relative border-l border-[var(--w-line)] pl-8 lg:mt-24">
            {ms.map((m, i) => (
              <li key={i} className="relative pb-10 last:pb-0">
                <span className="absolute top-1.5 -left-[2.32rem] size-2.5 rotate-45 border border-[var(--w-line)] bg-[var(--w-bg)]" aria-hidden />
                {tr(m.label, p.locale) && <p className="wzi-tag">{tr(m.label, p.locale)}</p>}
                <h3 className="w-display mt-2 text-2xl leading-tight">{tr(m.title, p.locale)}</h3>
                {tr(m.text, p.locale) && <p className="w-body w-muted mt-2 leading-relaxed">{tr(m.text, p.locale)}</p>}
              </li>
            ))}
          </ol>
        )}
      </div>
    </Section>
  );
}

// ───────────────────────────── Countdown ─────────────────────────────

function weddingMoment(p: SectionProps): string | null {
  const ceremony = p.data.events.find((e) => e.kind === "ceremony" && e.startsAt);
  if (ceremony?.startsAt) return ceremony.startsAt;
  return p.data.date ? `${p.data.date}T00:00:00+05:30` : null;
}

export function IvoryCountdownSection(p: SectionProps) {
  const target = weddingMoment(p);
  if (!target) return null;
  return (
    <Section id="countdown" cream>
      <Title label={p.t.saveTheDate} title={p.t.untilWedding} align="center" />
      <div className="mx-auto mt-14 max-w-4xl">
        <IvoryCountdown target={target} labels={{ days: p.t.days, hours: p.t.hours, minutes: p.t.minutes, seconds: p.t.seconds, married: p.t.married }} />
      </div>
    </Section>
  );
}

// ───────────────────────────── Events ─────────────────────────────

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="grid grid-cols-[6.5rem_1fr] gap-4 border-t border-[color-mix(in_oklab,var(--w-line)_55%,transparent)] py-3 sm:grid-cols-[8rem_1fr]">
      <dt className="wzi-tag pt-0.5">{label}</dt>
      <dd className="w-body">{children}</dd>
    </div>
  );
}

function EventSpread({ e, i, p }: { e: WeddingEventData; i: number; p: SectionProps }) {
  const s = ivoryStrings[p.locale];
  const d = eventDateParts(e.startsAt, p.locale);
  const end = eventDateParts(e.endsAt, p.locale);
  const maps = safeUrl(e.mapsUrl);
  const img = safeUrl(e.image);
  const desc = tr(e.description, p.locale);
  const tagline = tr(e.tagline, p.locale);
  const flip = i % 2 === 1;
  return (
    <article className={cn("grid gap-8 lg:gap-16", img && "lg:grid-cols-2 lg:items-center")}>
      <div className={cn(flip && img && "lg:order-2", !img && flip && "lg:ml-[18%]", !img && !flip && "lg:mr-[18%]")}>
        <p className="w-display wzi-outline-num text-[calc(clamp(5rem,16vw,9rem)*var(--w-scale))]" aria-hidden>
          {String(i + 1).padStart(2, "0")}
        </p>
        {tagline && <p className="w-script mt-4 text-xl italic text-[var(--w-muted)]">{tagline}</p>}
        <h3 className="w-display mt-2 text-[calc(clamp(2.2rem,5vw,3.4rem)*var(--w-scale))] leading-tight">{tr(e.name, p.locale)}</h3>
        <dl className="mt-8">
          {d && <Row label={s.date}>{`${d.weekday}, ${d.date}`}</Row>}
          {d && <Row label={s.time}>{`${d.time}${end ? ` – ${end.time}` : ""}`}</Row>}
          {e.venue && (
            <Row label={s.venue}>
              {e.venue}
              {e.address && <span className="w-muted block text-sm">{e.address}</span>}
            </Row>
          )}
          {e.dressCode && <Row label={s.dressCode}>{e.dressCode}</Row>}
        </dl>
        {desc && <p className="w-script mt-6 text-xl leading-snug italic">{desc}</p>}
        {(e.program?.length ?? 0) > 0 && (
          <ul className="mt-5 space-y-1.5">
            {e.program!.map((it, j) => (
              <li key={j} className="w-body text-sm">
                <span className="font-semibold">{it.time}</span> <span className="w-muted">· {tr(it.title, p.locale)}</span>
              </li>
            ))}
          </ul>
        )}
        {maps && (
          <a href={maps} target="_blank" rel="noopener noreferrer" className="wzi-link w-body mt-6 inline-flex items-center gap-2 text-sm font-semibold">
            <MapPin className="size-4" aria-hidden /> {p.t.directions}
          </a>
        )}
      </div>
      {img && (
        <div className={cn("bg-[var(--w-surface)] p-2 shadow-[0_0_0_1px_color-mix(in_oklab,var(--w-line)_60%,transparent)]", flip && "lg:order-1")}>
          {/* eslint-disable-next-line @next/next/no-img-element -- storage URLs; optimised at upload time */}
          <img src={img} alt="" loading="lazy" decoding="async" className="aspect-[4/5] w-full object-cover" />
        </div>
      )}
    </article>
  );
}

export function IvoryTimeline(p: SectionProps) {
  if (p.data.events.length === 0) return null;
  return (
    <Section id="timeline">
      <Title label={p.t.programme} title={p.t.events} />
      <div className="mt-16 space-y-24 sm:space-y-32">
        {p.data.events.map((e, i) => (
          <EventSpread key={e.id} e={e} i={i} p={p} />
        ))}
      </div>
    </Section>
  );
}

// ───────────────────────────── Venue ─────────────────────────────

export function IvoryVenue(p: SectionProps) {
  const v = p.data.venue;
  if (!v?.name) return null;
  const maps = safeUrl(v.mapsUrl);
  return (
    <Section id="venue" cream>
      <div className="grid items-center gap-12 md:grid-cols-2 md:gap-16">
        <Chhatri className="mx-auto w-[min(70vw,340px)]" />
        <div className="text-center md:text-left">
          <p className="wzi-tag">{p.t.venue}</p>
          <h2 className="w-display mt-4 text-[calc(clamp(2.4rem,6vw,4rem)*var(--w-scale))] leading-tight">{v.name}</h2>
          <span className="wzi-foil mx-auto mt-6 block h-px w-24 md:mx-0" aria-hidden />
          {v.address && <p className="w-script mt-6 text-2xl italic">{v.address}</p>}
          {maps && (
            <a href={maps} target="_blank" rel="noopener noreferrer" className="w-body mt-8 inline-flex min-h-11 items-center gap-2 border border-[var(--w-text)] px-6 text-sm font-semibold transition-colors hover:bg-[var(--w-text)] hover:text-[var(--w-bg)]">
              <MapPin className="size-4" aria-hidden /> {p.t.directions} <ArrowUpRight className="size-4" aria-hidden />
            </a>
          )}
        </div>
      </div>
    </Section>
  );
}

// ───────────────────────────── Gallery ─────────────────────────────

export function IvoryGallery(p: SectionProps) {
  const photos = p.data.gallery
    .map((g) => ({ src: safeUrl(g.url), alt: g.alt ?? "" }))
    .filter((g): g is { src: string; alt: string } => !!g.src)
    .slice(0, 12);
  if (photos.length === 0) return null;
  return (
    <Section id="gallery">
      <Title label={p.t.gallery} title={p.t.momentsTitle} />
      <div className="mt-14">
        <IvoryGalleryGrid photos={photos} labels={{ open: p.t.openPhoto, close: p.t.closePhoto, prev: p.t.prevPhoto, next: p.t.nextPhoto, of: p.t.photoOf }} />
      </div>
    </Section>
  );
}

// ───────────────────────────── Family ─────────────────────────────

export function IvoryFamily(p: SectionProps) {
  const s = ivoryStrings[p.locale];
  // Parents belong to the bride and groom; family groups carry their own titles (their order
  // in the data is not guaranteed, so they are never labelled bride's / groom's side).
  const fams = p.data.families;
  const cols = [
    { label: s.brideFamily, parents: tr(p.data.bride.parents, p.locale) },
    { label: s.groomFamily, parents: tr(p.data.groom.parents, p.locale) },
  ].filter((c) => c.parents);
  if (cols.length === 0 && fams.length === 0 && !p.data.blessing) return null;
  return (
    <Section id="family">
      <Title label={s.families} title={p.t.family} align="center" />
      {p.data.blessing && (
        <p lang="sa" className="w-body mx-auto mt-10 max-w-xl text-center text-[1.05rem] leading-loose whitespace-pre-line text-[var(--w-muted)]">
          {p.data.blessing}
        </p>
      )}
      {cols.length > 0 && (
        <div className="mt-14 grid gap-14 md:grid-cols-2 md:gap-0">
          {cols.map((c, i) => (
            <div key={c.label} className={cn("text-center md:px-12", i === 1 && "md:border-l md:border-[var(--w-line)]")}>
              <p className="wzi-tag">{c.label}</p>
              <p className="w-script mt-4 text-xl italic">{c.parents}</p>
            </div>
          ))}
        </div>
      )}
      {fams.length > 0 && (
        <div className="mt-14 grid gap-14 md:grid-cols-2 md:gap-0">
          {fams.map((f, i) => (
            <div key={i} className={cn("text-center md:px-12", i % 2 === 1 && "md:border-l md:border-[var(--w-line)]")}>
              <h3 className="w-display text-[calc(clamp(2rem,4.5vw,2.8rem)*var(--w-scale))] leading-tight">{tr(f.title, p.locale)}</h3>
              {f.members.length > 0 && (
                <ul className="w-body w-muted mt-5 space-y-1 text-sm">
                  {f.members.map((m, j) => (
                    <li key={j}>{m}</li>
                  ))}
                </ul>
              )}
            </div>
          ))}
        </div>
      )}
    </Section>
  );
}

// ───────────────────────────── Closing ─────────────────────────────

export function IvoryFooter(p: SectionProps) {
  const { groom, bride } = names(p);
  const closing = tr(p.data.closing, p.locale);
  return (
    <footer className="wzi-paper wzi-root relative overflow-hidden px-5 pt-24 pb-28 sm:px-8">
      <div className="relative mx-auto max-w-6xl">
        <p className="w-script text-3xl italic">{p.t.thankYou}</p>
        <p className="w-body w-muted mt-3 max-w-md">{closing || p.t.thankYouLine}</p>
        <p className="w-display mt-12 text-[calc(clamp(3rem,11vw,7rem)*var(--w-scale))] leading-[0.95] break-words">
          {groom} <span className="w-script text-[0.45em] text-[var(--w-accent-strong)] italic">&amp;</span> {bride}
        </p>
        <span className="wzi-foil mt-10 block h-px w-full" aria-hidden />
        <div className="mt-6 flex flex-wrap items-baseline justify-between gap-4">
          {p.data.date ? <p className="w-body text-sm">{longDate(p.data.date, p.locale)}</p> : <span />}
          {p.data.hashtag && <p className="w-body w-muted text-sm">{p.data.hashtag}</p>}
        </div>
        <p className="w-body w-muted mt-10 text-[0.75rem]">{p.t.madeWith}</p>
      </div>
    </footer>
  );
}
