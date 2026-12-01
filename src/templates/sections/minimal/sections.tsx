import type { CSSProperties, ReactNode } from "react";
import { cn } from "@/lib/utils";
import { eventDateParts, longDate, safeUrl, tr } from "../../engine/style";
import type { Person, WeddingEventData } from "../../engine/types";
import { kankotriStrings } from "../../kankotri/strings";
import type { SectionProps } from "../shared";
import { Plate, Rule } from "./art";
import { MinimalCountdown } from "./countdown";
import { MinimalGalleryGrid } from "./gallery";
import { dotDate, fit, initial, minimalStrings, num } from "./strings";

/**
 * "The Minimal Edit — A Study in Love" section designs (minimal-001). A luxury editorial
 * publication: oversized Noto Serif Display names as the artwork, Inter metadata, a 12-column grid
 * with large margins, hairline rules, monochrome photographs (typographic plates when none exist)
 * and champagne used at most once or twice per screen. No ornament, no shadows, no gradients.
 */

const names = (p: SectionProps) => ({
  groom: tr(p.data.groom.name, p.locale),
  bride: tr(p.data.bride.name, p.locale),
});

/** Oversized display size scaled by name length. */
const big = (name: string, max: string): CSSProperties => ({
  fontSize: `calc(${max} * ${fit(name)} * var(--w-scale))`,
});

function Section({
  id,
  n,
  label,
  children,
  className,
  tone = "white",
}: {
  id: string;
  n: number;
  label: string;
  children: ReactNode;
  className?: string;
  tone?: "white" | "ivory";
}) {
  return (
    <section
      id={id}
      className={cn(
        "reveal wzm-root relative py-24 sm:py-32 lg:py-40",
        tone === "ivory" ? "bg-[var(--w-surface)]" : "bg-[var(--w-bg)]",
        className,
      )}
    >
      {/* Vertical folio down the left margin (desktop) */}
      <p
        className="wzm-meta wzm-vlabel absolute top-32 left-5 hidden lg:block"
        aria-hidden
      >
        {num(n)} — {label}
      </p>
      <div className="wzm-wrap">{children}</div>
    </section>
  );
}

/** Section opener: folio row with hairline, then a large serif title. */
function Head({
  n,
  label,
  title,
  className,
}: {
  n: number;
  label: string;
  title?: ReactNode;
  className?: string;
}) {
  return (
    <div className={className}>
      <div className="flex items-baseline gap-4">
        <span className="wzm-meta wzm-num">{num(n)}</span>
        <span className="wzm-meta">{label}</span>
        <Rule className="flex-1 self-center" />
      </div>
      {title && (
        <h2 className="w-display wzm-break mt-8 max-w-4xl text-[calc(clamp(2.6rem,6.4vw,5.6rem)*var(--w-scale))] leading-[1] font-light tracking-[-0.02em]">
          {title}
        </h2>
      )}
    </div>
  );
}

// ───────────────────────────── 01 Cover ─────────────────────────────

export function MinimalHero(p: SectionProps) {
  const { groom, bride } = names(p);
  const s = minimalStrings[p.locale];
  const city = tr(p.data.city, p.locale);
  const year = p.data.date?.slice(0, 4);
  const hero = safeUrl(p.data.heroImage);
  return (
    <header
      id="hero"
      className="wzm-root relative flex min-h-[100svh] flex-col overflow-hidden bg-[var(--w-bg)]"
    >
      <div className="wzm-wrap flex flex-1 flex-col pt-6 pb-8 sm:pt-8">
        {/* Masthead */}
        <div className="flex items-baseline justify-between gap-4 border-b border-[var(--w-line-strong)] pb-4">
          <p className="wzm-meta">{s.edition}</p>
          <p className="wzm-meta text-right">
            {s.vol}
            {year && <span className="wzm-num"> · {year}</span>}
          </p>
        </div>

        <div className="relative grid flex-1 grid-cols-4 content-center gap-x-4 py-12 sm:grid-cols-8 lg:grid-cols-12 lg:gap-x-6 lg:py-16">
          {/* Portrait: right four columns on desktop, below the names on mobile */}
          <Plate
            src={hero}
            alt=""
            eager
            mark={
              <>
                {initial(bride)}
                <span className="text-[var(--w-accent)]">&amp;</span>
                {initial(groom)}
              </>
            }
            markClass="text-[clamp(5rem,14vw,11rem)] font-light italic"
            className="order-2 col-span-4 mt-10 aspect-[5/4] sm:col-span-5 sm:col-start-4 lg:order-none lg:col-span-4 lg:col-start-9 lg:row-span-3 lg:row-start-1 lg:mt-0 lg:aspect-[3/4]"
          />
          <h1 className="w-display wzm-names relative z-10 col-span-4 font-light sm:col-span-8 lg:col-span-10 lg:col-start-1 lg:row-start-1 lg:row-end-3 lg:self-center">
            <span
              className="wzm-line block"
              style={big(bride, "clamp(3.4rem,21vw,12.5rem)")}
            >
              {bride}
            </span>
            <span className="my-3 flex items-center gap-4 sm:my-5 lg:w-[70%]">
              <Rule className="w-16 flex-none sm:w-24" />
              <span className="text-[calc(clamp(1.6rem,3vw,2.6rem)*var(--w-scale))] text-[var(--w-accent-ink)] italic">
                &amp;
              </span>
              <Rule className="flex-1" />
            </span>
            <span
              className="wzm-line block sm:pl-[12.5%] lg:pl-[20%]"
              style={big(groom, "clamp(3.4rem,21vw,12.5rem)")}
            >
              {groom}
            </span>
          </h1>
        </div>

        {/* Issue line */}
        <dl className="grid grid-cols-2 gap-y-4 border-t border-[var(--w-line-strong)] pt-4 sm:grid-cols-4">
          {p.data.date && (
            <div>
              <dt className="wzm-meta">{s.date}</dt>
              <dd className="w-display wzm-num mt-1 text-lg">
                <span aria-hidden>{dotDate(p.data.date)}</span>
                <span className="sr-only">
                  {longDate(p.data.date, p.locale)}
                </span>
              </dd>
            </div>
          )}
          {city && (
            <div>
              <dt className="wzm-meta">{s.location}</dt>
              <dd className="w-display wzm-break mt-1 text-lg">{city}</dd>
            </div>
          )}
          <div className="hidden sm:block">
            <dt className="wzm-meta">{s.special}</dt>
            <dd className="w-display mt-1 text-lg italic">{s.storyTitle}</dd>
          </div>
          <div className="hidden text-right sm:block">
            <dt className="wzm-meta">{s.vol}</dt>
            <dd className="w-display mt-1 text-lg">
              {initial(bride)}
              <span className="text-[var(--w-accent-ink)]"> &amp; </span>
              {initial(groom)}
            </dd>
          </div>
        </dl>
      </div>
    </header>
  );
}

// ───────────────────────────── 02 Couple ─────────────────────────────

function Profile({
  p,
  person,
  name,
  who,
  of,
  n,
  flip,
}: {
  p: SectionProps;
  person: Person;
  name: string;
  who: string;
  of: string;
  n: number;
  flip?: boolean;
}) {
  const bio = tr(person.bio, p.locale);
  const parents = tr(person.parents, p.locale);
  return (
    <article
      className={cn(
        "min-w-0 lg:col-span-5",
        flip ? "lg:col-start-8 lg:mt-48" : "lg:col-start-1",
      )}
    >
      <div className="relative">
        <span
          className="w-display wzm-num absolute -top-[0.55em] right-0 z-10 text-[clamp(4rem,9vw,7.5rem)] leading-none font-light text-[var(--w-text)]"
          aria-hidden
        >
          {num(n)}
        </span>
        <Plate
          src={safeUrl(person.photo)}
          alt={name}
          mark={initial(name)}
          markClass="text-[clamp(8rem,22vw,16rem)] font-light italic"
          className={
            person.photo ? "aspect-[4/5]" : "aspect-[5/4] sm:aspect-[4/5]"
          }
        />
      </div>
      <p className="wzm-meta mt-8">{who}</p>
      <h3
        className="w-display wzm-break mt-3 leading-[0.98] font-light tracking-[-0.015em]"
        style={big(name, "clamp(2.8rem,6vw,4.8rem)")}
      >
        {name}
      </h3>
      <Rule className="mt-6 w-16" accent />
      {bio && (
        <p className="w-body wzm-break mt-6 max-w-md text-[1.02rem] leading-[1.75] text-[var(--w-muted)]">
          {bio}
        </p>
      )}
      {parents && (
        <p className="wzm-break mt-5 max-w-md">
          <span className="wzm-meta">{of}</span>
          <span className="w-display mt-1 block text-xl">{parents}</span>
        </p>
      )}
    </article>
  );
}

export function MinimalCouple(p: SectionProps) {
  const { groom, bride } = names(p);
  const s = minimalStrings[p.locale];
  return (
    <Section id="couple" n={2} label={s.couple}>
      <Head n={2} label={s.couple} />
      <div className="mt-16 grid gap-24 lg:grid-cols-12 lg:gap-x-6 lg:gap-y-0">
        <Profile
          p={p}
          person={p.data.bride}
          name={bride}
          who={s.bride}
          of={s.daughterOf}
          n={1}
        />
        <Profile
          p={p}
          person={p.data.groom}
          name={groom}
          who={s.groom}
          of={s.sonOf}
          n={2}
          flip
        />
      </div>
    </Section>
  );
}

// ───────────────────────────── 03 Story ─────────────────────────────

export function MinimalStory(p: SectionProps) {
  const story = tr(p.data.story, p.locale);
  const ms = p.data.storyMilestones ?? [];
  if (!story && ms.length === 0) return null;
  const s = minimalStrings[p.locale];
  return (
    <Section id="story" n={3} label={s.story} tone="ivory">
      <Head
        n={3}
        label={s.story}
        title={<span className="italic">{s.storyTitle}</span>}
      />
      {story && (
        <p className="w-display wzm-break mt-12 max-w-3xl text-[calc(clamp(1.35rem,2.6vw,2rem)*var(--w-scale))] leading-[1.45] font-light lg:ml-[33.333%]">
          {story}
        </p>
      )}
      {ms.length > 0 && (
        <ol className="mt-20">
          {ms.map((m, i) => {
            const label = tr(m.label, p.locale);
            const text = tr(m.text, p.locale);
            const photo = safeUrl(m.photos?.[0]);
            return (
              <li
                key={i}
                className="grid grid-cols-4 gap-x-4 border-t border-[var(--w-line-strong)] py-10 sm:grid-cols-8 lg:grid-cols-12 lg:gap-x-6 lg:py-14"
              >
                <span
                  className="w-display wzm-num col-span-1 text-[clamp(2.4rem,5vw,4.5rem)] leading-[0.9] font-light lg:col-span-2"
                  aria-hidden
                >
                  {num(i + 1)}
                </span>
                <div className="col-span-3 min-w-0 sm:col-span-7 lg:col-span-3">
                  {label && <p className="wzm-meta wzm-break pt-2">{label}</p>}
                </div>
                <h3 className="w-display wzm-break col-span-4 mt-4 text-[calc(clamp(1.7rem,3vw,2.5rem)*var(--w-scale))] leading-[1.1] sm:col-span-7 sm:col-start-2 lg:col-span-3 lg:col-start-6 lg:mt-0">
                  {tr(m.title, p.locale)}
                </h3>
                <div className="col-span-4 mt-4 min-w-0 sm:col-span-7 sm:col-start-2 lg:col-span-4 lg:col-start-9 lg:mt-0">
                  {text && (
                    <p className="w-body wzm-break leading-[1.75] text-[var(--w-muted)]">
                      {text}
                    </p>
                  )}
                  {photo && (
                    <Plate
                      src={photo}
                      alt=""
                      className="mt-6 aspect-[3/2] w-full max-w-sm"
                    />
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

// ───────────────────────────── 04 Countdown ─────────────────────────────

export function MinimalCountdownSection(p: SectionProps) {
  if (!p.data.date) return null;
  const s = minimalStrings[p.locale];
  const ceremony = p.data.events.find(
    (e) => e.kind === "ceremony" && e.startsAt,
  );
  const target = ceremony?.startsAt ?? `${p.data.date}T00:00:00+05:30`;
  return (
    <Section id="countdown" n={4} label={s.countdown}>
      <div className="grid gap-y-10 lg:grid-cols-12 lg:gap-x-6">
        <div className="lg:col-span-4">
          <p className="wzm-meta">
            {num(4)} &nbsp; {s.countdown}
          </p>
          <h2 className="w-display mt-6 text-[calc(clamp(2.2rem,4.4vw,3.6rem)*var(--w-scale))] leading-[1.05] font-light italic">
            {s.untilWedding}
          </h2>
          <p className="w-display wzm-num mt-4 text-xl text-[var(--w-muted)]">
            <span aria-hidden>{dotDate(p.data.date)}</span>
            <span className="sr-only">{longDate(p.data.date, p.locale)}</span>
          </p>
        </div>
        <div className="lg:col-span-8">
          <MinimalCountdown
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
      </div>
    </Section>
  );
}

// ───────────────────────────── 05 Programme ─────────────────────────────

function Event({
  e,
  p,
  i,
}: {
  e: WeddingEventData;
  p: SectionProps;
  i: number;
}) {
  const s = minimalStrings[p.locale];
  const d = eventDateParts(e.startsAt, p.locale);
  const end = eventDateParts(e.endsAt, p.locale);
  const maps = safeUrl(e.mapsUrl);
  const img = safeUrl(e.image);
  const desc = tr(e.description, p.locale);
  const tagline = tr(e.tagline, p.locale);
  const name = tr(e.name, p.locale);
  return (
    <li className="grid grid-cols-4 gap-x-4 border-t border-[var(--w-line-strong)] py-10 sm:grid-cols-8 lg:grid-cols-12 lg:gap-x-6 lg:py-14">
      <span className="wzm-meta wzm-num col-span-4 sm:col-span-1 lg:col-span-1 lg:pt-3">
        {num(i + 1)}
      </span>
      <div className="col-span-4 mt-3 min-w-0 sm:col-span-7 sm:mt-0 lg:col-span-4">
        {tagline && (
          <p className="w-display text-lg text-[var(--w-muted)] italic">
            {tagline}
          </p>
        )}
        <h3 className="w-display wzm-break text-[calc(clamp(2.2rem,4.4vw,3.8rem)*var(--w-scale))] leading-[1] font-light tracking-[-0.015em]">
          {name}
        </h3>
        {desc && (
          <p className="w-body wzm-break mt-5 max-w-sm leading-[1.7] text-[var(--w-muted)]">
            {desc}
          </p>
        )}
        {(e.program?.length ?? 0) > 0 && (
          <ul className="mt-5 max-w-sm">
            {e.program!.map((it, j) => (
              <li
                key={j}
                className="w-body wzm-break flex gap-4 border-t border-[var(--w-line)] py-2 text-sm"
              >
                <span className="wzm-num w-24 flex-none font-medium">
                  {it.time}
                </span>
                <span className="text-[var(--w-muted)]">
                  {tr(it.title, p.locale)}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
      <div className="col-span-4 mt-8 min-w-0 sm:col-span-7 sm:col-start-2 lg:col-span-4 lg:col-start-6 lg:mt-1">
        <dl className="grid grid-cols-2 gap-6">
          {d && (
            <div className="min-w-0">
              <dt className="wzm-meta">{s.date}</dt>
              <dd className="w-display wzm-break mt-2 text-lg leading-snug">
                {d.weekday}
                <span className="block">{d.date}</span>
              </dd>
            </div>
          )}
          {d && (
            <div className="min-w-0">
              <dt className="wzm-meta">{s.time}</dt>
              <dd className="w-display wzm-num mt-2 text-lg">
                <span className="whitespace-nowrap">{d.time}</span>
                {end && (
                  <>
                    {" – "}
                    <span className="whitespace-nowrap">{end.time}</span>
                  </>
                )}
              </dd>
            </div>
          )}
          {e.venue && (
            <div className="min-w-0">
              <dt className="wzm-meta">{s.venue}</dt>
              <dd className="w-body wzm-break mt-2">
                {e.venue}
                {e.address && (
                  <span className="mt-1 block text-sm text-[var(--w-muted)]">
                    {e.address}
                  </span>
                )}
              </dd>
            </div>
          )}
          {e.dressCode && (
            <div className="min-w-0">
              <dt className="wzm-meta">{s.dressCode}</dt>
              <dd className="w-body wzm-break mt-2">{e.dressCode}</dd>
            </div>
          )}
        </dl>
        {maps && (
          <a
            href={maps}
            target="_blank"
            rel="noopener noreferrer"
            className="wzm-link wzm-meta mt-6 inline-flex min-h-11 items-center gap-2 !text-[var(--w-text)]"
          >
            {s.map} <span aria-hidden>→</span>
          </a>
        )}
      </div>
      <div className="col-span-4 mt-8 sm:col-span-4 sm:col-start-2 lg:col-span-2 lg:col-start-11 lg:mt-0">
        {img && (
          <Plate
            src={img}
            alt=""
            className="aspect-[4/5] w-full max-w-[14rem] lg:ml-auto"
          />
        )}
      </div>
    </li>
  );
}

export function MinimalTimeline(p: SectionProps) {
  if (p.data.events.length === 0) return null;
  const s = minimalStrings[p.locale];
  return (
    <Section id="timeline" n={5} label={s.programme} tone="ivory">
      <Head n={5} label={s.programme} title={s.scheduleTitle} />
      <ol className="mt-16 border-b border-[var(--w-line-strong)]">
        {p.data.events.map((e, i) => (
          <Event key={e.id} e={e} p={p} i={i} />
        ))}
      </ol>
    </Section>
  );
}

// ───────────────────────────── 06 Location ─────────────────────────────

export function MinimalVenue(p: SectionProps) {
  const v = p.data.venue;
  if (!v?.name) return null;
  const s = minimalStrings[p.locale];
  const maps = safeUrl(v.mapsUrl);
  const first =
    p.data.events.find((e) => e.kind === "ceremony" && e.startsAt) ??
    p.data.events.find((e) => e.startsAt);
  const d = eventDateParts(first?.startsAt ?? null, p.locale);
  const photo = safeUrl(
    p.data.events.find((e) => e.kind === "ceremony")?.image,
  );
  return (
    <Section id="venue" n={6} label={s.location}>
      <Head n={6} label={s.location} />
      <div className="mt-16 grid gap-y-12 lg:grid-cols-12 lg:gap-x-6">
        <Plate
          src={photo}
          alt={v.name}
          mark={initial(v.name)}
          markClass="text-[clamp(10rem,26vw,22rem)] font-light italic"
          className="aspect-[4/5] sm:aspect-[16/10] lg:col-span-7 lg:aspect-[4/3]"
        />
        <div className="min-w-0 lg:col-span-4 lg:col-start-9 lg:self-end">
          <p className="wzm-meta">{s.venue}</p>
          <h2 className="w-display wzm-break mt-4 text-[calc(clamp(2.4rem,4.8vw,4rem)*var(--w-scale))] leading-[1] font-light">
            {v.name}
          </h2>
          <Rule className="mt-8" />
          {v.address && (
            <p className="w-body wzm-break mt-6 leading-[1.75] text-[var(--w-muted)]">
              {v.address}
            </p>
          )}
          {d && (
            <p className="mt-6">
              <span className="wzm-meta block">{s.time}</span>
              <span className="w-display mt-1 block text-lg">{`${d.weekday}, ${d.date} · ${d.time}`}</span>
            </p>
          )}
          {maps && (
            <a
              href={maps}
              target="_blank"
              rel="noopener noreferrer"
              className="wzm-btn mt-10 inline-flex min-h-12 items-center gap-3 border border-[var(--w-text)] px-7 transition-colors hover:bg-[var(--w-text)] hover:text-[var(--w-bg)]"
            >
              {s.directions} <span aria-hidden>→</span>
            </a>
          )}
        </div>
      </div>
    </Section>
  );
}

// ───────────────────────────── 07 Gallery ─────────────────────────────

export function MinimalGallery(p: SectionProps) {
  const photos = p.data.gallery
    .map((g) => ({ src: safeUrl(g.url), alt: g.alt ?? "" }))
    .filter((g): g is { src: string; alt: string } => !!g.src)
    .slice(0, 13);
  if (photos.length === 0) return null;
  const s = minimalStrings[p.locale];
  return (
    <Section id="gallery" n={7} label={s.gallery}>
      <Head
        n={7}
        label={s.gallery}
        title={<span className="italic">{p.t.gallery}</span>}
      />
      <div className="mt-16">
        <MinimalGalleryGrid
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

// ───────────────────────────── 08 Invitation ─────────────────────────────

export function MinimalFamily(p: SectionProps) {
  const { groom, bride } = names(p);
  const s = minimalStrings[p.locale];
  const k = kankotriStrings[p.locale];
  const text =
    tr(p.data.invitation, p.locale) ||
    k.defaultInvitation.replace("{groom}", groom).replace("{bride}", bride);
  const cols = [
    { label: s.brideFamily, parents: tr(p.data.bride.parents, p.locale) },
    { label: s.groomFamily, parents: tr(p.data.groom.parents, p.locale) },
  ].filter((c) => c.parents);
  const fams = p.data.families;
  return (
    <Section id="family" n={8} label={s.invitation} tone="ivory">
      <div className="mx-auto max-w-3xl border border-[var(--w-line-strong)] bg-[var(--w-bg)] px-6 py-16 text-center sm:px-16 sm:py-24">
        <p className="wzm-meta">{s.invitation}</p>
        <Rule className="mx-auto mt-6 w-10" accent />
        {p.data.blessing && (
          <p
            lang="sa"
            className="w-body wzm-break mx-auto mt-8 max-w-xl text-sm leading-loose whitespace-pre-line text-[var(--w-muted)]"
          >
            {p.data.blessing}
          </p>
        )}
        <p className="w-display wzm-break mx-auto mt-10 max-w-2xl text-[calc(clamp(1.3rem,2.4vw,1.75rem)*var(--w-scale))] leading-[1.7] font-light">
          {text}
        </p>
        <p className="w-display wzm-break mt-12 text-[calc(clamp(2.2rem,5vw,3.6rem)*var(--w-scale))] leading-[1.05] font-light">
          {bride}
          <span className="mx-3 text-[0.55em] text-[var(--w-accent-ink)] italic">
            &amp;
          </span>
          {groom}
        </p>
        {cols.length > 0 && (
          <div className="mt-14 grid gap-10 border-t border-[var(--w-line-strong)] pt-10 sm:grid-cols-2">
            {cols.map((c) => (
              <div key={c.label} className="min-w-0">
                <p className="wzm-meta">{c.label}</p>
                <p className="w-display wzm-break mt-3 text-xl">{c.parents}</p>
              </div>
            ))}
          </div>
        )}
        {fams.length > 0 && (
          <div className="mt-10 grid gap-10 border-t border-[var(--w-line-strong)] pt-10 sm:grid-cols-2">
            {fams.map((f, i) => (
              <div key={i} className="min-w-0">
                <h3 className="w-display wzm-break text-xl italic">
                  {tr(f.title, p.locale)}
                </h3>
                {f.members.length > 0 && (
                  <ul className="w-body wzm-break mt-3 space-y-1 text-sm text-[var(--w-muted)]">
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

// ───────────────────────────── 10 Final page ─────────────────────────────

export function MinimalFooter(p: SectionProps) {
  const { groom, bride } = names(p);
  const s = minimalStrings[p.locale];
  const closing = tr(p.data.closing, p.locale);
  return (
    <footer className="wzm-root relative overflow-hidden bg-[var(--w-bg)] pt-28 pb-8 sm:pt-40">
      <div className="wzm-wrap">
        <div className="flex items-baseline gap-4">
          <span className="wzm-meta wzm-num">{num(10)}</span>
          <span className="wzm-meta">{s.finalPage}</span>
          <Rule className="flex-1 self-center" />
        </div>
        <p className="w-display wzm-names mt-14 font-light">
          <span
            className="block"
            style={big(bride, "clamp(3.2rem,19vw,11rem)")}
          >
            {bride}
          </span>
          <span
            className="block text-right"
            style={big(groom, "clamp(3.2rem,19vw,11rem)")}
          >
            <span className="mr-4 text-[0.4em] text-[var(--w-accent-ink)] italic">
              &amp;
            </span>
            {groom}
          </span>
        </p>
        <div className="mt-16 grid gap-10 border-t border-[var(--w-line-strong)] pt-10 lg:grid-cols-12 lg:gap-x-6">
          <div className="lg:col-span-3">
            {p.data.date && (
              <p className="w-display wzm-num text-2xl">
                <span aria-hidden>{dotDate(p.data.date)}</span>
                <span className="sr-only">
                  {longDate(p.data.date, p.locale)}
                </span>
              </p>
            )}
            {p.data.hashtag && (
              <p className="wzm-meta mt-3 !tracking-normal !normal-case">
                {p.data.hashtag}
              </p>
            )}
          </div>
          <div className="min-w-0 lg:col-span-5">
            <p className="w-display text-3xl italic">{p.t.thankYou}</p>
            <p className="w-body wzm-break mt-4 max-w-md leading-[1.75] text-[var(--w-muted)]">
              {closing || p.t.thankYouLine}
            </p>
          </div>
          {p.data.blessing && (
            <p
              lang="sa"
              className="w-body wzm-break text-sm leading-loose whitespace-pre-line text-[var(--w-muted)] lg:col-span-4"
            >
              {p.data.blessing}
            </p>
          )}
        </div>
        <div className="mt-24 flex items-baseline justify-between gap-4 border-t border-[var(--w-line-strong)] pt-4">
          <p className="wzm-meta">{s.edition}</p>
          <p className="w-display text-lg italic">{s.fin}</p>
        </div>
        <p className="wzm-meta mt-6 !tracking-normal !normal-case">
          {p.t.madeWith}
        </p>
      </div>
    </footer>
  );
}
