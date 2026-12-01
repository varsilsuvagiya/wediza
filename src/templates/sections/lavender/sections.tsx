import type { ReactNode } from "react";
import { ArrowDown, ArrowUpRight, MapPin } from "lucide-react";
import { cn } from "@/lib/utils";
import { eventDateParts, longDate, safeUrl, tr } from "../../engine/style";
import type { Person, WeddingEventData } from "../../engine/types";
import { kankotriStrings } from "../../kankotri/strings";
import type { SectionProps } from "../shared";
import {
  Bundle,
  Crescent,
  Fireflies,
  Photo,
  Sprig,
  SprigCorner,
  SprigDivider,
} from "./art";
import { LavenderCountdown } from "./countdown";
import { LavenderGalleryGrid } from "./gallery";
import { dotDate, initial, lavenderStrings } from "./strings";

/**
 * "Lavender Dreams — The Midnight Lavender Estate" section designs (floral-005). Rendered twilight
 * lavender-field photographs lead; moonlight-ivory editorial sections alternate with cinematic
 * midnight-plum → twilight-blue sections (ivory text, champagne names). Lilac, mist and sage are
 * decoration only.
 */

type Mood = "ivory" | "mist" | "night";

const names = (p: SectionProps) => ({
  groom: tr(p.data.groom.name, p.locale),
  bride: tr(p.data.bride.name, p.locale),
});

function Section({
  id,
  children,
  className,
  mood = "ivory",
  inner = "max-w-6xl",
}: {
  id: string;
  children: ReactNode;
  className?: string;
  mood?: Mood;
  inner?: string;
}) {
  return (
    <section
      id={id}
      className={cn(
        `reveal wzl-root wzl-${mood} relative overflow-hidden px-5 py-20 sm:px-8 sm:py-28`,
        className,
      )}
    >
      <div className={cn("relative mx-auto", inner)}>{children}</div>
    </section>
  );
}

function Title({
  label,
  title,
  align = "center",
  className,
}: {
  label?: string;
  title: ReactNode;
  align?: "left" | "center";
  className?: string;
}) {
  return (
    <div className={cn(align === "center" && "text-center", className)}>
      {label && <p className="wzl-tag">{label}</p>}
      <h2 className="w-display wzl-wrap mt-3 text-[calc(clamp(2.3rem,6.2vw,4.6rem)*var(--w-scale))] leading-[1.02]">
        {title}
      </h2>
      <SprigDivider
        className={cn("mt-5", align === "center" && "justify-center")}
      />
    </div>
  );
}

// ───────────────────────────── Hero ─────────────────────────────

export function LavenderHero(p: SectionProps) {
  const { groom, bride } = names(p);
  const s = lavenderStrings[p.locale];
  const city = tr(p.data.city, p.locale);
  const welcome = tr(p.data.welcome, p.locale);
  return (
    <header
      id="hero"
      className="wzl-root wzl-hero relative flex min-h-[100svh] flex-col overflow-hidden text-[#FBF7F0]"
    >
      <div
        className="wzl-parallax pointer-events-none absolute inset-0"
        aria-hidden
      >
        <Photo
          kind="field"
          eager
          className="size-full object-cover object-[50%_60%]"
        />
      </div>
      <div
        className="wzl-hero-shade pointer-events-none absolute inset-0"
        aria-hidden
      />
      <Fireflies className="top-[35%]" />

      <div className="relative z-10 flex flex-1 flex-col items-center px-5 pt-[14svh] pb-28 text-center sm:px-10 md:items-start md:px-[7vw] md:pt-[16svh] md:text-left">
        <div className="w-full max-w-2xl min-w-0">
          <Crescent className="mx-auto size-8 md:mx-0" />
          <p className="wzl-tag wzl-gold mt-5">{s.invited}</p>
          <h1 className="w-display wzl-wrap wzl-names mt-5 leading-[0.95]">
            <span className="block text-[calc(clamp(2.6rem,9.5vw,6.4rem)*var(--w-scale))]">
              {groom}
            </span>
            <span className="block text-[calc(clamp(1.6rem,3.6vw,2.6rem)*var(--w-scale))] italic opacity-90">
              &amp;
            </span>
            <span className="block text-[calc(clamp(2.6rem,9.5vw,6.4rem)*var(--w-scale))] italic">
              {bride}
            </span>
          </h1>
          {p.data.date && (
            <p className="mt-7 flex flex-wrap items-baseline justify-center gap-x-4 gap-y-1 md:justify-start">
              <span
                className="w-display wzl-num text-[calc(clamp(1.3rem,2.6vw,1.8rem)*var(--w-scale))]"
                aria-hidden
              >
                {dotDate(p.data.date)}
              </span>
              <span className="sr-only">{longDate(p.data.date, p.locale)}</span>
              {city && (
                <span className="w-body text-sm opacity-90">{city}</span>
              )}
            </p>
          )}
          {welcome && (
            <p className="w-display wzl-wrap mx-auto mt-5 max-w-md text-lg leading-relaxed italic opacity-95 md:mx-0">
              {welcome}
            </p>
          )}
        </div>
      </div>

      <a
        href="#story"
        className="wzl-tag wzl-discover absolute bottom-8 left-1/2 z-10 inline-flex min-h-11 -translate-x-1/2 flex-col items-center justify-center gap-1 px-3 text-[#FBF7F0]"
      >
        {s.discover}
        <ArrowDown className="wzl-bob size-4" aria-hidden />
      </a>
    </header>
  );
}

// ───────────────────────────── Story ─────────────────────────────

/** Winding lavender path drawn down the section (dash reveals on scroll; complete by default). */
function LavenderPath() {
  const d =
    "M50 0C82 90 18 170 50 250S82 410 50 500 18 660 50 750 82 910 50 1000";
  return (
    <svg
      viewBox="0 0 100 1000"
      preserveAspectRatio="none"
      className="absolute inset-y-0 left-0 h-full w-16 md:left-1/2 md:w-28 md:-translate-x-1/2"
      aria-hidden
      focusable="false"
    >
      <path
        d={d}
        stroke="#D9C8ED"
        strokeWidth="10"
        strokeLinecap="round"
        fill="none"
        vectorEffect="non-scaling-stroke"
      />
      <path
        d={d}
        pathLength={1}
        strokeDasharray="1 1"
        className="wzl-draw"
        stroke="#BCA4DA"
        strokeWidth="2"
        fill="none"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}

export function LavenderStory(p: SectionProps) {
  const story = tr(p.data.story, p.locale);
  const ms = p.data.storyMilestones ?? [];
  if (!story && ms.length === 0) return null;
  const s = lavenderStrings[p.locale];
  return (
    <Section id="story" mood="ivory" inner="max-w-5xl">
      <Title label={p.t.ourStory} title={s.ourJourney} />
      {story && (
        <blockquote className="w-display wzl-wrap mx-auto mt-12 max-w-3xl text-center text-[calc(clamp(1.45rem,3.2vw,2.3rem)*var(--w-scale))] leading-snug italic">
          <span className="wzl-violet" aria-hidden>
            “
          </span>
          {story}
          <span className="wzl-violet" aria-hidden>
            ”
          </span>
        </blockquote>
      )}
      {ms.length > 0 && (
        <div className="relative mt-20">
          <LavenderPath />
          <ol className="relative">
            {ms.map((m, i) => {
              const right = i % 2 === 1;
              const label = tr(m.label, p.locale);
              const text = tr(m.text, p.locale);
              return (
                <li
                  key={i}
                  className={cn(
                    "relative pb-16 pl-20 last:pb-0 md:w-1/2 md:pl-0",
                    right ? "md:ml-auto md:pl-20" : "md:pr-20 md:text-right",
                  )}
                >
                  <span
                    className={cn(
                      "absolute top-0 left-3 grid size-10 place-items-center rounded-full border border-[var(--w-line)] bg-[var(--w-bg)]",
                      right ? "md:-left-5" : "md:right-[-1.25rem] md:left-auto",
                    )}
                    aria-hidden
                  >
                    <Sprig className="h-7 w-2" />
                  </span>
                  <p className="wzl-tag">
                    {s.milestone} {i + 1}
                    {label && ` · ${label}`}
                  </p>
                  <h3 className="w-display wzl-wrap mt-2 text-[calc(clamp(1.7rem,3.4vw,2.4rem)*var(--w-scale))] leading-tight">
                    {tr(m.title, p.locale)}
                  </h3>
                  {text && (
                    <p
                      className={cn(
                        "w-body wzl-wrap mt-3 max-w-md leading-relaxed",
                        !right && "md:ml-auto",
                      )}
                    >
                      {text}
                    </p>
                  )}
                </li>
              );
            })}
          </ol>
        </div>
      )}
    </Section>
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
        "flex min-w-0 flex-col items-center text-center",
        flip && "md:mt-24",
      )}
    >
      <div className="relative pt-7">
        <Crescent className="absolute top-0 left-1/2 size-10 -translate-x-1/2" />
        <div className="wzl-arch relative aspect-[3/4.3] w-[min(74vw,310px)] overflow-hidden bg-[#D9C8ED]">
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
              <span className="w-display text-[7rem] text-[#342544] italic opacity-80">
                {initial(name)}
              </span>
            </div>
          )}
        </div>
      </div>
      <p className="wzl-tag mt-9">{who}</p>
      <h3 className="w-display wzl-wrap mt-2 max-w-full text-[calc(clamp(2.3rem,5.4vw,3.5rem)*var(--w-scale))] leading-none">
        {name}
      </h3>
      {bio && (
        <p className="w-display wzl-wrap mt-5 max-w-sm text-lg leading-relaxed italic">
          {bio}
        </p>
      )}
      {parents && (
        <p className="w-body wzl-wrap mt-4 max-w-sm text-sm">
          <span className="text-[var(--w-muted)]">{of} </span>
          {parents}
        </p>
      )}
    </article>
  );
}

export function LavenderCouple(p: SectionProps) {
  const { groom, bride } = names(p);
  const s = lavenderStrings[p.locale];
  return (
    <Section id="couple" mood="mist">
      <Bundle className="pointer-events-none absolute -top-6 right-0 w-24 rotate-12 opacity-60 sm:w-32" />
      <Title label={p.t.groom + " · " + p.t.bride} title={s.stars} />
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

// ───────────────────────────── Countdown ─────────────────────────────

function weddingMoment(p: SectionProps): string | null {
  const ceremony = p.data.events.find(
    (e) => e.kind === "ceremony" && e.startsAt,
  );
  if (ceremony?.startsAt) return ceremony.startsAt;
  return p.data.date ? `${p.data.date}T00:00:00+05:30` : null;
}

export function LavenderCountdownSection(p: SectionProps) {
  const target = weddingMoment(p);
  if (!target) return null;
  const s = lavenderStrings[p.locale];
  return (
    <Section id="countdown" mood="night" className="sm:py-36" inner="max-w-5xl">
      {/* Lavender close-up glowing up from below, feathered on every edge (no hard rectangle). */}
      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2"
        style={{
          maskImage: "radial-gradient(ellipse 60% 55% at 50% 55%, #000 30%, transparent 72%)",
          WebkitMaskImage: "radial-gradient(ellipse 60% 55% at 50% 55%, #000 30%, transparent 72%)",
        }}
        aria-hidden
      >
        <Photo
          kind="closeup"
          className="wzl-fade-up size-full object-cover object-bottom opacity-30"
        />
      </div>
      <Title
        label={p.t.saveTheDate}
        title={<span className="italic">{s.untilForever}</span>}
      />
      <div className="relative mt-14">
        <LavenderCountdown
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
    <div className="grid grid-cols-[5.5rem_minmax(0,1fr)] gap-3 border-t border-[color-mix(in_oklab,var(--w-line)_60%,transparent)] py-3">
      <dt className="wzl-tag pt-0.5">{label}</dt>
      <dd className="w-body wzl-wrap">{children}</dd>
    </div>
  );
}

const CROPS = [
  { kind: "path", pos: "50% 60%" },
  { kind: "closeup", pos: "50% 50%" },
  { kind: "field", pos: "50% 70%" },
  { kind: "path", pos: "30% 40%" },
] as const;

function EventCard({
  e,
  p,
  i,
}: {
  e: WeddingEventData;
  p: SectionProps;
  i: number;
}) {
  const s = lavenderStrings[p.locale];
  const d = eventDateParts(e.startsAt, p.locale);
  const end = eventDateParts(e.endsAt, p.locale);
  const maps = safeUrl(e.mapsUrl);
  const img = safeUrl(e.image);
  const desc = tr(e.description, p.locale);
  const tagline = tr(e.tagline, p.locale);
  const plum = i % 2 === 1;
  const crop = CROPS[i % CROPS.length];
  return (
    <article
      className={cn(
        "min-w-0 overflow-hidden rounded-[1.5rem]",
        plum ? "wzl-night md:mt-24" : "wzl-card",
      )}
    >
      <div className="relative aspect-[16/10] overflow-hidden bg-[#D9C8ED]">
        {img ? (
          // eslint-disable-next-line @next/next/no-img-element -- storage URLs; optimised at upload time
          <img
            src={img}
            alt=""
            loading="lazy"
            decoding="async"
            className="size-full object-cover"
          />
        ) : (
          <Photo
            kind={crop.kind}
            className="size-full object-cover"
            style={{ objectPosition: crop.pos }}
          />
        )}
      </div>
      <div className="px-6 py-8 sm:px-9 sm:py-10">
        {tagline && (
          <p className="w-display text-lg text-[var(--w-muted)] italic">
            {tagline}
          </p>
        )}
        <h3
          className={cn(
            "w-display wzl-wrap mt-1 text-[calc(clamp(2rem,4.2vw,3rem)*var(--w-scale))] leading-[1]",
            plum && "wzl-gold",
          )}
        >
          {tr(e.name, p.locale)}
        </h3>
        <dl className="mt-6">
          {d && <Row label={s.date}>{`${d.weekday}, ${d.date}`}</Row>}
          {d && (
            <Row
              label={s.time}
            >{`${d.time}${end ? ` – ${end.time}` : ""}`}</Row>
          )}
          {e.venue && (
            <Row label={s.venue}>
              {e.venue}
              {e.address && (
                <span className="block text-sm text-[var(--w-muted)]">
                  {e.address}
                </span>
              )}
            </Row>
          )}
          {e.dressCode && <Row label={s.dressCode}>{e.dressCode}</Row>}
        </dl>
        {desc && (
          <p className="w-display wzl-wrap mt-6 text-lg leading-relaxed italic">
            {desc}
          </p>
        )}
        {(e.program?.length ?? 0) > 0 && (
          <div className="mt-6">
            <p className="wzl-tag">{s.programme}</p>
            <ul className="mt-2 space-y-1">
              {e.program!.map((it, j) => (
                <li key={j} className="w-body wzl-wrap text-sm">
                  <span className="font-semibold">{it.time}</span>{" "}
                  <span className="text-[var(--w-muted)]">
                    · {tr(it.title, p.locale)}
                  </span>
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
            className="wzl-link w-body mt-7 inline-flex min-h-11 items-center gap-2 text-sm font-semibold"
          >
            <MapPin className="size-4" aria-hidden /> {p.t.directions}
          </a>
        )}
      </div>
    </article>
  );
}

export function LavenderTimeline(p: SectionProps) {
  if (p.data.events.length === 0) return null;
  const s = lavenderStrings[p.locale];
  return (
    <Section id="timeline" mood="ivory">
      <Sprig className="pointer-events-none absolute -top-4 -left-2 h-40 w-10 rotate-[20deg] opacity-40" />
      <Title label={p.t.programme} title={s.celebration} />
      <div className="mt-16 grid items-start gap-10 md:grid-cols-2 md:gap-12">
        {p.data.events.map((e, i) => (
          <EventCard key={e.id} e={e} p={p} i={i} />
        ))}
      </div>
    </Section>
  );
}

// ───────────────────────────── Venue ─────────────────────────────

export function LavenderVenue(p: SectionProps) {
  const v = p.data.venue;
  if (!v?.name) return null;
  const s = lavenderStrings[p.locale];
  const maps = safeUrl(v.mapsUrl);
  const first = p.data.events.find((e) => e.kind === "ceremony" && e.startsAt);
  const d = eventDateParts(first?.startsAt ?? null, p.locale);
  return (
    <Section id="venue" mood="mist">
      <div className="relative">
        <div className="relative aspect-[4/5] overflow-hidden rounded-[1.5rem] bg-[#59617F] sm:aspect-[16/9]">
          <Photo kind="path" className="size-full object-cover" />
        </div>
        <div className="wzl-card relative mx-3 -mt-20 max-w-lg min-w-0 rounded-[1.5rem] px-6 py-9 sm:mx-0 sm:-mt-32 sm:ml-10 sm:px-10 md:absolute md:right-10 md:bottom-10 md:mt-0">
          <p className="wzl-tag">{s.estate}</p>
          <h2 className="w-display wzl-wrap mt-3 text-[calc(clamp(2.2rem,5vw,3.4rem)*var(--w-scale))] leading-[1]">
            {v.name}
          </h2>
          {v.address && (
            <p className="w-body wzl-wrap mt-5 leading-relaxed">{v.address}</p>
          )}
          {d && (
            <p className="w-body mt-3 text-sm text-[var(--w-muted)]">
              {`${d.weekday}, ${d.date} · ${d.time}`}
            </p>
          )}
          {maps && (
            <a
              href={maps}
              target="_blank"
              rel="noopener noreferrer"
              className="w-body mt-7 inline-flex min-h-12 items-center gap-2 rounded-full bg-[var(--w-accent)] px-7 text-sm font-semibold text-[#FBF7F0] transition-opacity hover:opacity-90"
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

export function LavenderGallery(p: SectionProps) {
  const photos = p.data.gallery
    .map((g) => ({ src: safeUrl(g.url), alt: g.alt ?? "" }))
    .filter((g): g is { src: string; alt: string } => !!g.src)
    .slice(0, 13);
  if (photos.length === 0) return null;
  const s = lavenderStrings[p.locale];
  return (
    <Section id="gallery" mood="ivory">
      <Title
        label={p.t.gallery}
        title={<span className="italic">{s.memories}</span>}
      />
      <div className="mt-14">
        <LavenderGalleryGrid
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

export function LavenderFamily(p: SectionProps) {
  const { groom, bride } = names(p);
  const s = lavenderStrings[p.locale];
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
  const corner = "absolute w-14 sm:w-20";
  return (
    <Section id="family" mood="mist" inner="max-w-4xl">
      <div className="wzl-card relative rounded-[0.5rem] px-6 py-16 text-center sm:px-14">
        <span
          className="pointer-events-none absolute inset-3 rounded-[0.3rem] border border-[var(--w-line)]"
          aria-hidden
        />
        <span
          className="pointer-events-none absolute inset-[1.15rem] rounded-[0.2rem] border border-[var(--w-line)] opacity-60"
          aria-hidden
        />
        <div className="pointer-events-none" aria-hidden>
          <SprigCorner className={`${corner} top-1 left-1`} />
          <SprigCorner className={`${corner} top-1 right-1 -scale-x-100`} />
          <SprigCorner className={`${corner} bottom-1 left-1 -scale-y-100`} />
          <SprigCorner className={`${corner} right-1 bottom-1 -scale-100`} />
        </div>
        <Crescent className="relative mx-auto size-9" />
        <p className="wzl-tag relative mt-5">{p.t.family}</p>
        {p.data.blessing && (
          <p
            lang="sa"
            className="w-body wzl-wrap relative mx-auto mt-6 max-w-xl leading-loose whitespace-pre-line text-[var(--w-muted)]"
          >
            {p.data.blessing}
          </p>
        )}
        <p className="w-display wzl-wrap relative mx-auto mt-6 max-w-2xl text-[1.3rem] leading-[1.8]">
          {text}
        </p>
        <SprigDivider className="relative mt-10 justify-center" />
        {cols.length > 0 && (
          <div className="relative mt-10 grid gap-10 sm:grid-cols-2">
            {cols.map((c) => (
              <div key={c.label} className="min-w-0">
                <p className="wzl-tag">{c.label}</p>
                <p className="w-display wzl-wrap mt-3 text-2xl">{c.parents}</p>
              </div>
            ))}
          </div>
        )}
        {fams.length > 0 && (
          <div className="relative mt-12 grid gap-10 sm:grid-cols-2">
            {fams.map((f, i) => (
              <div key={i} className="min-w-0">
                <h3 className="w-display wzl-wrap text-[calc(clamp(1.6rem,3.2vw,2.1rem)*var(--w-scale))] leading-tight italic">
                  {tr(f.title, p.locale)}
                </h3>
                {f.members.length > 0 && (
                  <ul className="w-body wzl-wrap mt-4 space-y-1 text-sm text-[var(--w-muted)]">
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

// ───────────────────────────── Forever Begins Tonight ─────────────────────────────

export function LavenderFooter(p: SectionProps) {
  const { groom, bride } = names(p);
  const s = lavenderStrings[p.locale];
  const closing = tr(p.data.closing, p.locale);
  return (
    <footer className="wzl-root wzl-night wzl-footer relative overflow-hidden px-5 pt-40 pb-10 text-center sm:px-8 sm:pt-56">
      <div className="pointer-events-none absolute inset-0" aria-hidden>
        <Photo
          kind="night"
          className="size-full object-cover object-[50%_30%]"
        />
      </div>
      <div
        className="wzl-darken pointer-events-none absolute inset-0"
        aria-hidden
      />
      <div
        className="wzl-moonglow pointer-events-none absolute inset-0"
        aria-hidden
      />
      <Fireflies className="top-1/2 opacity-70" />
      <div
        className="wzl-footer-shade pointer-events-none absolute inset-0"
        aria-hidden
      />
      <div className="relative mx-auto max-w-4xl">
        <p className="wzl-tag">{s.foreverTonight}</p>
        <p className="w-display wzl-wrap wzl-gold mt-4 text-[calc(clamp(2.6rem,9vw,5.8rem)*var(--w-scale))] leading-[0.98]">
          {groom} <span className="text-[0.45em] italic">&amp;</span>{" "}
          <span className="italic">{bride}</span>
        </p>
        {p.data.date && (
          <p className="mt-6">
            <span className="w-display wzl-num text-2xl" aria-hidden>
              {dotDate(p.data.date)}
            </span>
            <span className="sr-only">{longDate(p.data.date, p.locale)}</span>
          </p>
        )}
        <SprigDivider className="mt-8 justify-center" />
        {p.data.blessing && (
          <p
            lang="sa"
            className="w-body wzl-wrap wzl-soft mx-auto mt-6 max-w-md text-sm whitespace-pre-line"
          >
            {p.data.blessing}
          </p>
        )}
        <p className="w-display mt-8 text-3xl italic">{p.t.thankYou}</p>
        <p className="w-body wzl-wrap wzl-soft mx-auto mt-2 max-w-md">
          {closing || p.t.thankYouLine}
        </p>
        {p.data.hashtag && (
          <p className="w-body wzl-gold mt-4 text-sm">{p.data.hashtag}</p>
        )}
        <p className="w-body wzl-soft mt-12 text-[0.75rem]">{p.t.madeWith}</p>
      </div>
    </footer>
  );
}
