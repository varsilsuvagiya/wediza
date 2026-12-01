import type { ReactNode } from "react";
import { ArrowUpRight, MapPin } from "lucide-react";
import { cn } from "@/lib/utils";
import { eventDateParts, longDate, safeUrl, tr } from "../../engine/style";
import type { Person, WeddingEventData } from "../../engine/types";
import { kankotriStrings } from "../../kankotri/strings";
import type { SectionProps } from "../shared";
import {
  Arrangement,
  BotanicalStem,
  Branch,
  BudStem,
  Divider,
  GoldOrchid,
  LeavesRoots,
  SingleBloom,
} from "./art";
import { OrchidCountdown } from "./countdown";
import { OrchidGalleryGrid } from "./gallery";
import { dotDate, initial, orchidStrings } from "./strings";

/**
 * "Orchid Elegance" section designs (floral-002): a single white orchid on pearl paper. Quiet luxury:
 * generous space, fine champagne rules, charcoal text, deep-sage headings and muted supporting text.
 * Soft sage and champagne are decoration only.
 */

const names = (p: SectionProps) => ({
  groom: tr(p.data.groom.name, p.locale),
  bride: tr(p.data.bride.name, p.locale),
});

function Section({
  id,
  children,
  className,
  alt,
}: {
  id: string;
  children: ReactNode;
  className?: string;
  alt?: boolean;
}) {
  return (
    <section
      id={id}
      className={cn(
        "reveal wzo-root wzo-pearl relative overflow-hidden px-5 py-20 sm:px-8 sm:py-28",
        alt && "wzo-porcelain",
        className,
      )}
    >
      <div className="relative mx-auto max-w-6xl">{children}</div>
    </section>
  );
}

function Title({
  label,
  title,
  align = "left",
  divider = 1,
  className,
}: {
  label?: string;
  title: string;
  align?: "left" | "center";
  divider?: 1 | 2 | 3;
  className?: string;
}) {
  return (
    <div className={cn(align === "center" && "text-center", className)}>
      {label && <p className="wzo-tag">{label}</p>}
      <h2 className="w-display wzo-wrap wzo-head mt-3 text-[calc(clamp(2.2rem,5.5vw,3.6rem)*var(--w-scale))] leading-tight font-light">
        {title}
      </h2>
      <Divider
        kind={divider}
        className={cn("mt-4", align === "left" && "mx-0")}
      />
    </div>
  );
}

// ───────────────────────────── Hero ─────────────────────────────

export function OrchidHero(p: SectionProps) {
  const { groom, bride } = names(p);
  const s = orchidStrings[p.locale];
  const city = tr(p.data.city, p.locale);
  return (
    <header
      id="hero"
      className="wzo-pearl wzo-root relative grid min-h-[100svh] overflow-hidden lg:grid-cols-[minmax(0,44%)_1fr]"
    >
      {/* Branch: a tall cascade down the left on desktop; on phones a lighter spray across the top. */}
      <div className="pointer-events-none relative h-[44svh] lg:h-auto" aria-hidden>
        <Branch className="wzo-sway absolute overflow-visible -top-[4%] left-1/2 h-[118%] w-auto max-w-none -translate-x-[18%] lg:top-[-2%] lg:left-[30%] lg:h-[104%] lg:translate-x-0" />
      </div>
      <div className="relative flex items-start justify-end px-6 pt-6 pb-20 sm:px-10 lg:items-center lg:px-0 lg:pt-0 lg:pr-[12vw] lg:pb-0">
        <div className="relative w-full max-w-xl pt-2 pr-6 text-right lg:py-20 lg:pr-12">
          {/* fine gold frame: top rule and right rule */}
          <span className="pointer-events-none absolute top-0 right-0 h-full w-px bg-[var(--w-line)]" aria-hidden />
          <span className="pointer-events-none absolute top-0 right-0 h-px w-1/2 bg-[var(--w-line)]" aria-hidden />
          <p className="wzo-tag pt-6">{s.youAreInvited}</p>
          <h1 className="w-display wzo-wrap mt-6 leading-[0.92] font-light text-[var(--w-text)]">
            <span className="block text-[calc(clamp(3rem,10.5vw,7.4rem)*var(--w-scale))]">{groom}</span>
            <span className="wzo-head my-1 block text-[calc(clamp(1.6rem,3.4vw,2.4rem)*var(--w-scale))] text-[var(--w-accent)] italic">
              &amp;
            </span>
            <span className="block text-[calc(clamp(3rem,10.5vw,7.4rem)*var(--w-scale))]">{bride}</span>
          </h1>
          <div className="mt-8 ml-auto flex items-center justify-end gap-3" aria-hidden>
            <span className="h-px w-12 bg-[var(--w-line)]" />
            <GoldOrchid className="size-5" />
          </div>
          {p.data.date && (
            <p className="mt-5">
              <span className="w-display wzo-num block text-[calc(clamp(1.5rem,3vw,2.1rem)*var(--w-scale))]" aria-hidden>
                {dotDate(p.data.date)}
              </span>
              <span className="sr-only">{longDate(p.data.date, p.locale)}</span>
              {city && <span className="w-body w-muted mt-1 block text-sm">{city}</span>}
            </p>
          )}
          {tr(p.data.welcome, p.locale) && (
            <p className="w-display w-muted mt-6 ml-auto max-w-sm text-lg leading-relaxed italic">{tr(p.data.welcome, p.locale)}</p>
          )}
        </div>
      </div>
    </header>
  );
}

// ───────────────────────────── Couple ─────────────────────────────

function Portrait({
  p,
  person,
  name,
  who,
  of,
}: {
  p: SectionProps;
  person: Person;
  name: string;
  who: string;
  of: string;
}) {
  const photo = safeUrl(person.photo);
  const bio = tr(person.bio, p.locale);
  const parents = tr(person.parents, p.locale);
  return (
    <article className="flex min-w-0 flex-col items-center text-center">
      <div className="relative w-[min(64vw,260px)] border border-[var(--w-line)] p-2">
        {/* A bloom tucked over the top corner and leaves at the foot, like a pressed specimen */}
        <SingleBloom className="pointer-events-none absolute -top-9 -right-9 z-10 w-24 rotate-12 overflow-visible md:w-28" />
        <LeavesRoots className="pointer-events-none absolute -bottom-6 -left-8 z-10 w-24 -scale-x-100 opacity-90" />
        <div className="aspect-[3/4] bg-[var(--w-surface)]">
          {photo ? (
            // eslint-disable-next-line @next/next/no-img-element -- storage URLs; optimised at upload time
            <img
              src={photo}
              alt={name}
              loading="lazy"
              decoding="async"
              className="size-full object-cover"
            />
          ) : (
            <div className="grid size-full place-items-center" aria-hidden>
              <span className="w-display wzo-head text-[5.5rem] font-light">
                {initial(name)}
              </span>
            </div>
          )}
        </div>
      </div>
      <p className="wzo-tag mt-8">{who}</p>
      <h3 className="w-display wzo-wrap mt-2 max-w-full text-[calc(clamp(2.2rem,5vw,3.2rem)*var(--w-scale))] leading-none font-light">
        {name}
      </h3>
      {bio && (
        <p className="w-display wzo-wrap mt-5 max-w-sm text-lg leading-relaxed italic">
          {bio}
        </p>
      )}
      {parents && (
        <p className="w-body wzo-wrap mt-4 text-sm">
          <span className="w-muted">{of} </span>
          {parents}
        </p>
      )}
    </article>
  );
}

export function OrchidCouple(p: SectionProps) {
  const { groom, bride } = names(p);
  return (
    <Section id="couple">
      <Title
        label={p.t.welcome}
        title={`${groom} ${p.t.and} ${bride}`}
        align="center"
        divider={3}
      />
      <div className="mt-16 grid items-center gap-14 md:grid-cols-[1fr_auto_1fr] md:gap-8">
        <Portrait
          p={p}
          person={p.data.groom}
          name={groom}
          who={p.t.groom}
          of={p.t.sonOf}
        />
        <SingleBloom className="mx-auto w-20 md:w-28" />
        <Portrait
          p={p}
          person={p.data.bride}
          name={bride}
          who={p.t.bride}
          of={p.t.daughterOf}
        />
      </div>
    </Section>
  );
}

// ───────────────────────────── Story ─────────────────────────────

export function OrchidStory(p: SectionProps) {
  const story = tr(p.data.story, p.locale);
  const ms = p.data.storyMilestones ?? [];
  if (!story && ms.length === 0) return null;
  return (
    <Section id="story" alt>
      <Title
        label={p.t.ourStory}
        title={p.t.milestones}
        align="center"
        divider={2}
      />
      {story && (
        <p className="w-display wzo-wrap mx-auto mt-8 max-w-2xl text-center text-[calc(clamp(1.25rem,2.4vw,1.6rem)*var(--w-scale))] leading-relaxed font-light italic">
          {story}
        </p>
      )}
      {ms.length > 0 && (
        <ol className="relative mx-auto mt-16 max-w-4xl">
          <span
            className="absolute top-0 bottom-0 left-4 w-px bg-[var(--w-accent2)] md:left-1/2"
            aria-hidden
          />
          {ms.map((m, i) => {
            const right = i % 2 === 1;
            return (
              <li
                key={i}
                className="relative pb-14 pl-14 last:pb-0 md:grid md:grid-cols-2 md:pl-0"
              >
                <BudStem className="absolute top-0 left-1 h-10 w-6 md:left-1/2 md:-translate-x-1/2" />
                <div
                  className={cn(
                    "min-w-0",
                    right
                      ? "md:col-start-2 md:pl-14"
                      : "md:pr-14 md:text-right",
                  )}
                >
                  {tr(m.label, p.locale) && (
                    <p className="wzo-tag">{tr(m.label, p.locale)}</p>
                  )}
                  <h3 className="w-display wzo-wrap wzo-head mt-2 text-2xl leading-tight">
                    {tr(m.title, p.locale)}
                  </h3>
                  {tr(m.text, p.locale) && (
                    <p className="w-body wzo-wrap mt-2 leading-relaxed">
                      {tr(m.text, p.locale)}
                    </p>
                  )}
                </div>
              </li>
            );
          })}
        </ol>
      )}
    </Section>
  );
}

// ───────────────────────────── Countdown ─────────────────────────────

function weddingMoment(p: SectionProps): string | null {
  const ceremony = p.data.events.find(
    (e) => e.kind === "ceremony" && e.startsAt,
  );
  if (ceremony?.startsAt) return ceremony.startsAt;
  return p.data.date ? `${p.data.date}T00:00:00+05:30` : null;
}

export function OrchidCountdownSection(p: SectionProps) {
  const target = weddingMoment(p);
  if (!target) return null;
  return (
    <Section id="countdown">
      <GoldOrchid className="mx-auto mb-6 size-10" />
      <Title
        label={p.t.saveTheDate}
        title={p.t.untilWedding}
        align="center"
        divider={3}
      />
      <div className="mx-auto mt-14 max-w-4xl">
        <OrchidCountdown
          target={target}
          labels={{
            days: p.t.days,
            hours: p.t.hours,
            minutes: p.t.minutes,
            seconds: p.t.seconds,
            married: p.t.married,
          }}
        />
      </div>
    </Section>
  );
}

// ───────────────────────────── Events ─────────────────────────────

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="grid grid-cols-[5.5rem_minmax(0,1fr)] gap-3 border-t border-[color-mix(in_oklab,var(--w-line)_55%,transparent)] py-2.5">
      <dt className="wzo-tag pt-0.5">{label}</dt>
      <dd className="w-body wzo-wrap text-[0.95rem]">{children}</dd>
    </div>
  );
}

function EventCard({ e, p }: { e: WeddingEventData; p: SectionProps }) {
  const s = orchidStrings[p.locale];
  const d = eventDateParts(e.startsAt, p.locale);
  const end = eventDateParts(e.endsAt, p.locale);
  const maps = safeUrl(e.mapsUrl);
  const img = safeUrl(e.image);
  const desc = tr(e.description, p.locale);
  const tagline = tr(e.tagline, p.locale);
  return (
    <article className="wzo-card relative min-w-0 border-t-2 border-t-[var(--w-accent2)] bg-[var(--w-bg)] px-6 pt-8 pb-8 sm:px-9">
      <SingleBloom className="pointer-events-none absolute -top-8 -right-6 w-20 rotate-[18deg] overflow-visible sm:w-24" />
      {img && (
        <div className="mb-6 aspect-[16/10] overflow-hidden">
          {/* eslint-disable-next-line @next/next/no-img-element -- storage URLs; optimised at upload time */}
          <img
            src={img}
            alt=""
            loading="lazy"
            decoding="async"
            className="size-full object-cover"
          />
        </div>
      )}
      {tagline && <p className="w-display w-muted pr-12 italic">{tagline}</p>}
      <h3 className="w-display wzo-wrap wzo-head mt-1 pr-12 text-[calc(clamp(1.8rem,3.6vw,2.3rem)*var(--w-scale))] leading-tight">
        {tr(e.name, p.locale)}
      </h3>
      <dl className="mt-6">
        {d && <Row label={s.date}>{`${d.weekday}, ${d.date}`}</Row>}
        {d && (
          <Row label={s.time}>{`${d.time}${end ? ` – ${end.time}` : ""}`}</Row>
        )}
        {e.venue && (
          <Row label={s.venue}>
            {e.venue}
            {e.address && (
              <span className="w-muted block text-sm">{e.address}</span>
            )}
          </Row>
        )}
        {e.dressCode && <Row label={s.dressCode}>{e.dressCode}</Row>}
      </dl>
      {desc && (
        <p className="w-display wzo-wrap mt-5 text-lg leading-relaxed italic">
          {desc}
        </p>
      )}
      {(e.program?.length ?? 0) > 0 && (
        <div className="mt-5">
          <p className="wzo-tag">{s.programme}</p>
          <ul className="mt-2 space-y-1">
            {e.program!.map((it, j) => (
              <li key={j} className="w-body wzo-wrap text-sm">
                <span className="font-semibold">{it.time}</span>{" "}
                <span className="w-muted">· {tr(it.title, p.locale)}</span>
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
          className="wzo-link w-body mt-6 inline-flex min-h-11 items-center gap-2 text-sm font-semibold"
        >
          <MapPin className="size-4" aria-hidden /> {p.t.directions}
        </a>
      )}
    </article>
  );
}

export function OrchidTimeline(p: SectionProps) {
  if (p.data.events.length === 0) return null;
  return (
    <Section id="timeline" alt>
      <Title label={p.t.programme} title={p.t.events} align="center" />
      <div className="mx-auto mt-16 grid max-w-5xl gap-10 md:grid-cols-2 md:gap-8">
        {p.data.events.map((e, i, all) => (
          <div key={e.id} className={cn("min-w-0", all.length % 2 === 1 && i === all.length - 1 && "md:col-span-2 md:mx-auto md:w-[calc(50%-1rem)]")}>
            <EventCard e={e} p={p} />
          </div>
        ))}
      </div>
    </Section>
  );
}

// ───────────────────────────── Venue ─────────────────────────────

export function OrchidVenue(p: SectionProps) {
  const v = p.data.venue;
  if (!v?.name) return null;
  const s = orchidStrings[p.locale];
  const maps = safeUrl(v.mapsUrl);
  return (
    <Section id="venue">
      <div className="grid items-center gap-12 md:grid-cols-[0.9fr_1.1fr] md:gap-20">
        <BotanicalStem className="mx-auto w-[min(56vw,260px)]" />
        <div className="min-w-0 border-l border-[var(--w-line)] pl-6 sm:pl-10">
          <p className="wzo-tag">{p.t.venue}</p>
          <h2 className="w-display wzo-wrap wzo-head mt-4 text-[calc(clamp(2.2rem,5.5vw,3.6rem)*var(--w-scale))] leading-tight font-light">
            {v.name}
          </h2>
          {v.address && (
            <p className="w-body wzo-wrap mt-5 text-lg leading-relaxed">
              {v.address}
            </p>
          )}
          {maps && (
            <a
              href={maps}
              target="_blank"
              rel="noopener noreferrer"
              className="w-body mt-8 inline-flex min-h-11 items-center gap-2 border border-[var(--w-text)] px-6 text-sm font-semibold transition-colors hover:bg-[var(--w-text)] hover:text-[var(--w-bg)]"
            >
              <MapPin className="size-4" aria-hidden /> {s.openMaps}{" "}
              <ArrowUpRight className="size-4" aria-hidden />
            </a>
          )}
        </div>
      </div>
    </Section>
  );
}

// ───────────────────────────── Gallery ─────────────────────────────

export function OrchidGallery(p: SectionProps) {
  const photos = p.data.gallery
    .map((g) => ({ src: safeUrl(g.url), alt: g.alt ?? "" }))
    .filter((g): g is { src: string; alt: string } => !!g.src)
    .slice(0, 12);
  if (photos.length === 0) return null;
  return (
    <Section id="gallery" alt>
      <Title label={p.t.gallery} title={p.t.momentsTitle} />
      <div className="mt-14">
        <OrchidGalleryGrid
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

// ───────────────────────────── Family / invitation ─────────────────────────────

export function OrchidFamily(p: SectionProps) {
  const { groom, bride } = names(p);
  const s = orchidStrings[p.locale];
  const k = kankotriStrings[p.locale];
  const text =
    tr(p.data.invitation, p.locale) ||
    k.defaultInvitation.replace("{groom}", groom).replace("{bride}", bride);
  // Parents belong to the bride and groom; family groups carry their own titles (order not guaranteed).
  const cols = [
    { label: s.brideFamily, parents: tr(p.data.bride.parents, p.locale) },
    { label: s.groomFamily, parents: tr(p.data.groom.parents, p.locale) },
  ].filter((c) => c.parents);
  const fams = p.data.families;
  return (
    <Section id="family">
      <div className="wzo-card relative mx-auto max-w-3xl border border-[var(--w-line)] bg-[var(--w-surface)] px-6 py-16 text-center sm:px-14">
        <LeavesRoots className="absolute -top-2 left-2 w-24 opacity-90" />
        <p className="wzo-tag">{p.t.family}</p>
        {p.data.blessing && (
          <p
            lang="sa"
            className="w-body wzo-wrap w-muted mx-auto mt-6 max-w-xl leading-loose whitespace-pre-line"
          >
            {p.data.blessing}
          </p>
        )}
        <p className="w-display wzo-wrap mx-auto mt-6 max-w-xl text-[1.15rem] leading-[1.9]">
          {text}
        </p>
        <Divider kind={1} className="mt-8" />
        {cols.length > 0 && (
          <div className="mt-10 grid gap-10 sm:grid-cols-2">
            {cols.map((c) => (
              <div key={c.label} className="min-w-0">
                <p className="wzo-tag">{c.label}</p>
                <p className="w-display wzo-wrap mt-3 text-xl">{c.parents}</p>
              </div>
            ))}
          </div>
        )}
        {fams.length > 0 && (
          <div className="mt-12 grid gap-10 sm:grid-cols-2">
            {fams.map((f, i) => (
              <div key={i} className="min-w-0">
                <h3 className="w-display wzo-wrap wzo-head text-[calc(clamp(1.6rem,3.6vw,2.2rem)*var(--w-scale))] leading-tight">
                  {tr(f.title, p.locale)}
                </h3>
                {f.members.length > 0 && (
                  <ul className="w-body wzo-wrap w-muted mt-4 space-y-1 text-sm">
                    {f.members.map((m, j) => (
                      <li key={j}>{m}</li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </Section>
  );
}

// ───────────────────────────── Closing ─────────────────────────────

export function OrchidFooter(p: SectionProps) {
  const { groom, bride } = names(p);
  const closing = tr(p.data.closing, p.locale);
  return (
    <footer className="wzo-pearl wzo-root relative overflow-hidden px-5 pt-20 pb-10 text-center sm:px-8">
      <div className="relative mx-auto max-w-3xl">
        <Arrangement className="mx-auto w-[min(92vw,540px)]" />
        <p className="w-display wzo-head mt-8 text-3xl italic">
          {p.t.thankYou}
        </p>
        <p className="w-body w-muted wzo-wrap mx-auto mt-3 max-w-md">
          {closing || p.t.thankYouLine}
        </p>
        <p className="w-display wzo-wrap mt-12 text-[calc(clamp(2.6rem,9vw,5.4rem)*var(--w-scale))] leading-[0.95] font-light">
          {groom} <span className="wzo-head text-[0.4em] italic">&amp;</span>{" "}
          {bride}
        </p>
        {p.data.date && (
          <p className="mt-6">
            <span className="w-display wzo-num text-xl" aria-hidden>
              {dotDate(p.data.date)}
            </span>
            <span className="sr-only">{longDate(p.data.date, p.locale)}</span>
          </p>
        )}
        <Divider kind={3} className="mt-6" />
        {p.data.blessing && (
          <p
            lang="sa"
            className="w-body w-muted wzo-wrap mx-auto mt-6 max-w-md text-sm whitespace-pre-line"
          >
            {p.data.blessing}
          </p>
        )}
        {p.data.hashtag && (
          <p className="w-body w-muted mt-2 text-sm">{p.data.hashtag}</p>
        )}
        <p className="w-body w-muted mt-10 text-[0.75rem]">{p.t.madeWith}</p>
      </div>
    </footer>
  );
}
