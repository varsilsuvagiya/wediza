import type { ReactNode } from "react";
import { ArrowUpRight, MapPin } from "lucide-react";
import { cn } from "@/lib/utils";
import { eventDateParts, longDate, safeUrl, tr } from "../../engine/style";
import type { Person, WeddingEventData } from "../../engine/types";
import { kankotriStrings } from "../../kankotri/strings";
import type { SectionProps } from "../shared";
import {
  ClimbingBranch,
  Corner,
  Divider,
  FernSprig,
  GardenGate,
  GardenVine,
  HeroArrangement,
  RoseCluster,
  RoseLeaf,
  Rosebud,
} from "./art";
import { RoseCountdown } from "./countdown";
import { RoseGalleryGrid } from "./gallery";
import { initial, roseStrings } from "./strings";

/**
 * "Rose Garden" section designs (floral-001): warm handmade ivory paper, painted watercolour roses
 * with fine ink leaves, champagne hairlines and generous negative space. Pink lives only in the
 * flowers; text is rosewood, labels deep green, small accents var(--w-accent-strong).
 */

const names = (p: SectionProps) => ({
  groom: tr(p.data.groom.name, p.locale),
  bride: tr(p.data.bride.name, p.locale),
});

function Section({
  id,
  children,
  className,
  cream,
}: {
  id: string;
  children: ReactNode;
  className?: string;
  cream?: boolean;
}) {
  return (
    <section
      id={id}
      className={cn(
        "reveal wzr-root relative overflow-hidden px-5 py-20 sm:px-8 sm:py-28",
        cream ? "wzr-paper wzr-cream" : "wzr-paper",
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
      {label && <p className="wzr-tag">{label}</p>}
      <h2 className="w-display wzr-wrap mt-3 text-[calc(clamp(2.2rem,5.5vw,3.6rem)*var(--w-scale))] leading-tight font-light">
        {title}
      </h2>
      <Divider
        kind={divider}
        className={cn("mt-4 w-44", align === "left" && "mx-0")}
      />
    </div>
  );
}

// ───────────────────────────── Hero ─────────────────────────────

export function RoseHero(p: SectionProps) {
  const { groom, bride } = names(p);
  const s = roseStrings[p.locale];
  const city = tr(p.data.city, p.locale);
  const families = p.data.families
    .map((f) => tr(f.title, p.locale))
    .filter(Boolean);
  return (
    <header
      id="hero"
      className="wzr-paper wzr-root relative overflow-hidden px-5 pt-6 pb-20 sm:px-8 lg:min-h-[100svh] lg:pt-0"
    >
      {/* Roses: above the names on mobile, spilling from the top-right on desktop */}
      <div className="relative -mr-10 ml-auto w-[min(92vw,420px)] lg:absolute lg:-top-6 lg:-right-10 lg:mr-0 lg:w-[min(52vw,720px)]">
        <HeroArrangement className="wzr-sway w-full" />
      </div>
      <Corner
        kind={3}
        className="absolute bottom-0 left-0 hidden w-28 -scale-y-100 opacity-80 sm:block"
      />
      <div className="relative mx-auto max-w-6xl lg:flex lg:min-h-[100svh] lg:items-center">
        <div className="max-w-2xl">
          <p className="wzr-tag">{s.youAreInvited}</p>
          <h1 className="w-display wzr-wrap mt-6 leading-[0.92] font-light text-[var(--w-text)]">
            <span className="block text-[calc(clamp(3.4rem,13vw,8rem)*var(--w-scale))]">
              {groom}
            </span>
            <span className="wzr-accent my-2 block text-[calc(clamp(1.6rem,4vw,2.4rem)*var(--w-scale))] italic">
              &amp;
            </span>
            <span className="block text-[calc(clamp(3.4rem,13vw,8rem)*var(--w-scale))]">
              {bride}
            </span>
          </h1>
          <span
            className="mt-8 block h-px w-32 bg-[var(--w-line)]"
            aria-hidden
          />
          {p.data.date && (
            <p className="w-display mt-6 text-[calc(clamp(1.4rem,3vw,2rem)*var(--w-scale))]">
              {longDate(p.data.date, p.locale)}
              {city ? ` · ${city}` : ""}
            </p>
          )}
          <p className="w-body w-muted mt-4 max-w-md leading-relaxed">
            {p.t.ourWedding}
          </p>
          {families.length > 0 && (
            <p className="w-display wzr-wrap mt-6 text-lg text-[var(--w-muted)] italic">
              {s.togetherWith}: {families.join(" · ")}
            </p>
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
  flip,
}: {
  p: SectionProps;
  person: Person;
  name: string;
  who: string;
  of: string;
  flip?: boolean;
}) {
  const photo = safeUrl(person.photo);
  const bio = tr(person.bio, p.locale);
  const parents = tr(person.parents, p.locale);
  return (
    <article
      className={cn(
        "flex flex-col items-center text-center",
        flip && "md:mt-28",
      )}
    >
      <div className="relative w-[min(66vw,280px)]">
        <div className="wzr-oval wzr-shadow aspect-[4/5] bg-[var(--w-surface)] p-2">
          <div className="wzr-oval size-full bg-[color-mix(in_oklab,var(--w-bg)_70%,#EADFD3)]">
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
                <span className="w-display text-[6rem] font-light text-[var(--w-text)]">
                  {initial(name)}
                </span>
              </div>
            )}
          </div>
        </div>
        <RoseCluster
          variant={flip ? 2 : 1}
          className={cn(
            "absolute -bottom-6 w-36",
            flip ? "-left-10" : "-right-10",
          )}
        />
      </div>
      <p className="wzr-tag mt-10">{who}</p>
      <h3 className="w-display wzr-wrap mt-2 text-[calc(clamp(2.4rem,6vw,3.6rem)*var(--w-scale))] leading-none font-light">
        {name}
      </h3>
      {bio && (
        <p className="w-display wzr-wrap mt-5 max-w-sm text-lg leading-relaxed italic">
          {bio}
        </p>
      )}
      {parents && (
        <p className="w-body mt-4 text-sm">
          <span className="w-muted">{of} </span>
          {parents}
        </p>
      )}
    </article>
  );
}

export function RoseCouple(p: SectionProps) {
  const { groom, bride } = names(p);
  return (
    <Section id="couple">
      <FernSprig className="absolute top-0 right-0 h-28 w-10 opacity-80" />
      <Title
        label={p.t.welcome}
        title={`${groom} ${p.t.and} ${bride}`}
        align="center"
        divider={2}
      />
      <div className="mt-16 grid gap-20 md:grid-cols-2 md:gap-10">
        <Portrait
          p={p}
          person={p.data.groom}
          name={groom}
          who={p.t.groom}
          of={p.t.sonOf}
        />
        <Portrait
          p={p}
          person={p.data.bride}
          name={bride}
          who={p.t.bride}
          of={p.t.daughterOf}
          flip
        />
      </div>
    </Section>
  );
}

// ───────────────────────────── Story ─────────────────────────────

export function RoseStory(p: SectionProps) {
  const story = tr(p.data.story, p.locale);
  const ms = p.data.storyMilestones ?? [];
  if (!story && ms.length === 0) return null;
  return (
    <Section id="story" cream>
      <div className="grid gap-12 lg:grid-cols-[1fr_1.3fr] lg:gap-20">
        <div className="lg:sticky lg:top-16 lg:self-start">
          <Title label={p.t.ourStory} title={p.t.milestones} />
          {story && (
            <p className="w-display wzr-wrap mt-8 text-[calc(clamp(1.3rem,2.6vw,1.7rem)*var(--w-scale))] leading-relaxed font-light italic">
              {story}
            </p>
          )}
          <ClimbingBranch className="mt-10 hidden h-64 w-24 lg:block" />
        </div>
        {ms.length > 0 && (
          <ol className="relative pl-12">
            {/* The vine climbing down the page */}
            <svg
              className="absolute top-0 left-3 h-full w-6"
              viewBox="0 0 24 100"
              preserveAspectRatio="none"
              aria-hidden
              focusable="false"
            >
              <path
                d="M12 0C2 12 22 25 12 37S2 62 12 75 22 90 12 100"
                fill="none"
                stroke="var(--w-muted)"
                strokeWidth="1"
                vectorEffect="non-scaling-stroke"
              />
            </svg>
            {ms.map((m, i) => (
              <li key={i} className="relative pb-14 last:pb-0">
                <Rosebud
                  className={cn(
                    "absolute top-0 -left-12 h-10 w-7",
                    i % 2 ? "rotate-[18deg]" : "-rotate-[18deg]",
                  )}
                />
                {tr(m.label, p.locale) && (
                  <p className="wzr-tag">{tr(m.label, p.locale)}</p>
                )}
                <h3 className="w-display wzr-wrap mt-2 text-2xl leading-tight">
                  {tr(m.title, p.locale)}
                </h3>
                {tr(m.text, p.locale) && (
                  <p className="w-body wzr-wrap mt-2 leading-relaxed text-[var(--w-text)]">
                    {tr(m.text, p.locale)}
                  </p>
                )}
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
  const ceremony = p.data.events.find(
    (e) => e.kind === "ceremony" && e.startsAt,
  );
  if (ceremony?.startsAt) return ceremony.startsAt;
  return p.data.date ? `${p.data.date}T00:00:00+05:30` : null;
}

export function RoseCountdownSection(p: SectionProps) {
  const target = weddingMoment(p);
  if (!target) return null;
  return (
    <Section id="countdown" cream>
      <Title
        label={p.t.saveTheDate}
        title={p.t.untilWedding}
        align="center"
        divider={3}
      />
      <div className="mx-auto mt-14 max-w-4xl">
        <RoseCountdown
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
      <dt className="wzr-tag pt-0.5">{label}</dt>
      <dd className="w-body wzr-wrap text-[0.95rem]">{children}</dd>
    </div>
  );
}

function GardenCard({
  e,
  i,
  p,
}: {
  e: WeddingEventData;
  i: number;
  p: SectionProps;
}) {
  const s = roseStrings[p.locale];
  const d = eventDateParts(e.startsAt, p.locale);
  const end = eventDateParts(e.endsAt, p.locale);
  const maps = safeUrl(e.mapsUrl);
  const img = safeUrl(e.image);
  const desc = tr(e.description, p.locale);
  const tagline = tr(e.tagline, p.locale);
  const corner = ((i % 4) + 1) as 1 | 2 | 3 | 4;
  return (
    <article
      className={cn(
        "wzr-shadow relative rounded-[1.25rem] bg-[var(--w-surface)] px-6 pt-14 pb-8 sm:px-9",
        i % 2 ? "md:mt-24 md:rotate-[0.8deg]" : "md:-rotate-[0.8deg]",
      )}
    >
      <Corner
        kind={corner}
        className={cn(
          "absolute -top-5 w-24",
          i % 2 ? "-right-5 -scale-x-100" : "-left-5",
        )}
      />
      {img && (
        <div className="wzr-arch mx-auto mb-6 aspect-[4/5] w-[min(70%,240px)]">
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
      {tagline && (
        <p className="w-display text-[var(--w-muted)] italic">{tagline}</p>
      )}
      <h3 className="w-display wzr-wrap mt-1 text-[calc(clamp(1.9rem,4vw,2.5rem)*var(--w-scale))] leading-tight">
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
        <p className="w-display wzr-wrap mt-5 text-lg leading-relaxed italic">
          {desc}
        </p>
      )}
      {(e.program?.length ?? 0) > 0 && (
        <div className="mt-5">
          <p className="wzr-tag">{s.programme}</p>
          <ul className="mt-2 space-y-1">
            {e.program!.map((it, j) => (
              <li key={j} className="w-body wzr-wrap text-sm">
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
          className="wzr-link w-body mt-6 inline-flex min-h-11 items-center gap-2 text-sm font-semibold"
        >
          <MapPin className="size-4" aria-hidden /> {p.t.directions}
        </a>
      )}
    </article>
  );
}

export function RoseTimeline(p: SectionProps) {
  if (p.data.events.length === 0) return null;
  return (
    <Section id="timeline">
      <Title label={p.t.programme} title={p.t.events} align="center" />
      <div className="mx-auto mt-20 grid max-w-5xl gap-16 md:grid-cols-2 md:gap-x-14 md:gap-y-10">
        {p.data.events.map((e, i) => (
          <GardenCard key={e.id} e={e} i={i} p={p} />
        ))}
      </div>
    </Section>
  );
}

// ───────────────────────────── Venue ─────────────────────────────

export function RoseVenue(p: SectionProps) {
  const v = p.data.venue;
  if (!v?.name) return null;
  const s = roseStrings[p.locale];
  const maps = safeUrl(v.mapsUrl);
  // No dedicated venue photo field: reuse a photo of an event held at this venue, else the painted gate.
  const photo = safeUrl(
    p.data.events.find((e) => e.venue === v.name && e.image)?.image,
  );
  return (
    <Section id="venue" cream>
      <div className="grid items-center gap-12 md:grid-cols-2 md:gap-16">
        {photo ? (
          <div className="wzr-arch wzr-shadow mx-auto aspect-[4/5] w-[min(76vw,340px)] bg-[var(--w-surface)] p-2">
            {/* eslint-disable-next-line @next/next/no-img-element -- storage URLs; optimised at upload time */}
            <img
              src={photo}
              alt={v.name}
              loading="lazy"
              decoding="async"
              className="wzr-arch size-full object-cover"
            />
          </div>
        ) : (
          <GardenGate className="mx-auto w-[min(72vw,320px)]" />
        )}
        <div className="text-center md:text-left">
          <p className="wzr-tag">{p.t.venue}</p>
          <h2 className="w-display wzr-wrap mt-4 text-[calc(clamp(2.2rem,5.5vw,3.6rem)*var(--w-scale))] leading-tight font-light">
            {v.name}
          </h2>
          <Divider kind={1} className="mt-4 w-44 md:mx-0" />
          {v.address && (
            <p className="w-body wzr-wrap mt-5 text-lg leading-relaxed">
              {v.address}
            </p>
          )}
          {maps && (
            <a
              href={maps}
              target="_blank"
              rel="noopener noreferrer"
              className="w-body mt-8 inline-flex min-h-11 items-center gap-2 rounded-full border border-[var(--w-text)] px-6 text-sm font-semibold transition-colors hover:bg-[var(--w-text)] hover:text-[var(--w-bg)]"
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

export function RoseGallery(p: SectionProps) {
  const photos = p.data.gallery
    .map((g) => ({ src: safeUrl(g.url), alt: g.alt ?? "" }))
    .filter((g): g is { src: string; alt: string } => !!g.src)
    .slice(0, 12);
  if (photos.length === 0) return null;
  return (
    <Section id="gallery">
      <RoseLeaf className="absolute top-2 right-4 w-24 rotate-[150deg] opacity-80" />
      <Title label={p.t.gallery} title={p.t.momentsTitle} />
      <div className="mt-14">
        <RoseGalleryGrid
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

export function RoseFamily(p: SectionProps) {
  const { groom, bride } = names(p);
  const s = roseStrings[p.locale];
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
      <div className="wzr-shadow relative mx-auto max-w-3xl rounded-[1.5rem] bg-[var(--w-surface)] px-6 py-16 text-center sm:px-14">
        <Corner kind={1} className="absolute -top-6 -left-6 w-28" />
        <Corner
          kind={4}
          className="absolute -right-6 -bottom-6 w-28 rotate-180"
        />
        <p className="wzr-tag">{p.t.family}</p>
        {p.data.blessing && (
          <p
            lang="sa"
            className="w-body wzr-wrap mx-auto mt-6 max-w-xl leading-loose whitespace-pre-line text-[var(--w-muted)]"
          >
            {p.data.blessing}
          </p>
        )}
        <p className="w-display wzr-wrap mx-auto mt-6 max-w-xl text-[1.15rem] leading-[1.9]">
          {text}
        </p>
        <Divider kind={2} className="mt-8" />
        {cols.length > 0 && (
          <div className="mt-10 grid gap-10 sm:grid-cols-2">
            {cols.map((c) => (
              <div key={c.label}>
                <p className="wzr-tag">{c.label}</p>
                <p className="w-display wzr-wrap mt-3 text-xl">{c.parents}</p>
              </div>
            ))}
          </div>
        )}
        {fams.length > 0 && (
          <div className="mt-12 grid gap-10 sm:grid-cols-2">
            {fams.map((f, i) => (
              <div key={i}>
                <h3 className="w-display wzr-wrap text-[calc(clamp(1.6rem,3.6vw,2.2rem)*var(--w-scale))] leading-tight">
                  {tr(f.title, p.locale)}
                </h3>
                {f.members.length > 0 && (
                  <ul className="w-body wzr-wrap w-muted mt-4 space-y-1 text-sm">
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

export function RoseFooter(p: SectionProps) {
  const { groom, bride } = names(p);
  const closing = tr(p.data.closing, p.locale);
  return (
    <footer className="wzr-paper wzr-root relative overflow-hidden px-5 pt-24 pb-10 text-center sm:px-8">
      <div className="relative mx-auto max-w-3xl">
        <p className="w-display text-3xl italic">{p.t.thankYou}</p>
        <p className="w-body w-muted wzr-wrap mx-auto mt-3 max-w-md">
          {closing || p.t.thankYouLine}
        </p>
        <p className="w-display wzr-wrap mt-12 text-[calc(clamp(2.8rem,10vw,6rem)*var(--w-scale))] leading-[0.95] font-light">
          {groom} <span className="wzr-accent text-[0.4em] italic">&amp;</span>{" "}
          {bride}
        </p>
        {p.data.date && (
          <p className="w-body mt-6">{longDate(p.data.date, p.locale)}</p>
        )}
        {p.data.hashtag && (
          <p className="w-body w-muted mt-2 text-sm">{p.data.hashtag}</p>
        )}
        <p className="w-body w-muted mt-10 text-[0.75rem]">{p.t.madeWith}</p>
      </div>
      <GardenVine className="relative mx-auto mt-10 w-full max-w-4xl" />
    </footer>
  );
}
