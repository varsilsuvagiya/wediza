import type { ReactNode } from "react";
import { ArrowUpRight, MapPin } from "lucide-react";
import { cn } from "@/lib/utils";
import { eventDateParts, longDate, safeUrl, tr } from "../../engine/style";
import type { Person, WeddingEventData } from "../../engine/types";
import { kankotriStrings } from "../../kankotri/strings";
import type { SectionProps } from "../shared";
import {
  ArchLine,
  BroadLeaf,
  Fern,
  LeafDivider,
  LeafMark,
  LeafShadow,
  OliveBranch,
  Photo,
} from "./art";
import { GlasshouseCountdown } from "./countdown";
import { GlasshouseGalleryGrid } from "./gallery";
import { dotDate, glasshouseStrings, initial } from "./strings";

/**
 * "Garden Romance — The Secret Glasshouse" section designs (floral-004). Architecture, light and
 * atmosphere lead: rendered glasshouse photographs, glass-pane frames with champagne mullions, warm
 * ivory and linen surfaces, and a few cinematic forest sections with ivory text. Greens, sage,
 * taupe and champagne are decoration only.
 */

type Mood = "ivory" | "linen" | "forest";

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
        `reveal wzg-root wzg-${mood} relative overflow-hidden px-5 py-20 sm:px-8 sm:py-28`,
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
  align = "left",
  className,
}: {
  label?: string;
  title: ReactNode;
  align?: "left" | "center";
  className?: string;
}) {
  return (
    <div className={cn(align === "center" && "text-center", className)}>
      {label && <p className="wzg-tag">{label}</p>}
      <h2 className="w-display wzg-wrap mt-3 text-[calc(clamp(2.4rem,6.5vw,4.8rem)*var(--w-scale))] leading-[1]">
        {title}
      </h2>
      <LeafDivider
        className={cn("mt-6", align === "center" && "justify-center")}
      />
    </div>
  );
}

// ───────────────────────────── Hero ─────────────────────────────

export function GlasshouseHero(p: SectionProps) {
  const { groom, bride } = names(p);
  const s = glasshouseStrings[p.locale];
  const city = tr(p.data.city, p.locale);
  const welcome = tr(p.data.welcome, p.locale);
  return (
    <header
      id="hero"
      className="wzg-root wzg-hero relative flex min-h-[100svh] flex-col overflow-hidden"
    >
      {/* Back: the glasshouse facade, sun glow and leaf shadows */}
      <div
        className="wzg-parallax-bg pointer-events-none absolute inset-0"
        aria-hidden
      >
        <Photo
          kind="exterior"
          eager
          className="size-full object-cover object-[70%_40%] md:object-[62%_45%]"
        />
      </div>
      <div
        className="wzg-sun pointer-events-none absolute inset-0"
        aria-hidden
      />
      <LeafShadow className="opacity-[0.16]" />
      <div
        className="wzg-hero-shade pointer-events-none absolute inset-0"
        aria-hidden
      />

      {/* Middle: names on an ivory glass panel, left (mobile: lower third) */}
      <div className="relative z-10 flex flex-1 items-end px-4 pt-24 pb-24 sm:px-10 md:items-center md:px-[6vw] md:pb-0">
        <div className="wzg-panel w-full max-w-xl min-w-0 rounded-[1.75rem] px-6 py-9 sm:px-10 sm:py-12">
          <p className="wzg-tag">{s.invited}</p>
          <h1 className="w-display wzg-wrap mt-5 leading-[0.92]">
            <span className="block text-[calc(clamp(2.8rem,10vw,6.6rem)*var(--w-scale))]">
              {groom}
            </span>
            <span className="wzg-amp block text-[calc(clamp(1.8rem,4vw,2.8rem)*var(--w-scale))] italic">
              &amp;
            </span>
            <span className="block text-[calc(clamp(2.8rem,10vw,6.6rem)*var(--w-scale))] italic">
              {bride}
            </span>
          </h1>
          {p.data.date && (
            <p className="mt-7 flex flex-wrap items-baseline gap-x-4 gap-y-1">
              <span
                className="w-display wzg-num text-[calc(clamp(1.3rem,2.6vw,1.9rem)*var(--w-scale))]"
                aria-hidden
              >
                {dotDate(p.data.date)}
              </span>
              <span className="sr-only">{longDate(p.data.date, p.locale)}</span>
              {city && (
                <span className="w-body text-sm text-[var(--w-muted)]">
                  {city}
                </span>
              )}
            </p>
          )}
          {welcome && (
            <p className="w-display wzg-wrap mt-5 max-w-md text-lg leading-relaxed text-[var(--w-muted)] italic">
              {welcome}
            </p>
          )}
        </div>
      </div>

      {/* Front: large leaves in the bottom corners */}
      <div
        className="pointer-events-none absolute inset-0 z-20 overflow-hidden"
        aria-hidden
      >
        {/* Left corner: a fern sweeping in from below, kept clear of the text (hidden on phones). */}
        <div className="wzg-parallax-fg absolute -bottom-[10%] -left-[6%] hidden w-[min(26vw,260px)] sm:block">
          <Fern className="w-full rotate-[32deg] -scale-x-100 drop-shadow-[0_20px_30px_rgb(14_34_25/0.3)]" fill="#173A2D" />
        </div>
        <div className="wzg-parallax-fg wzg-parallax-fg-2 absolute -right-[8%] -bottom-[6%] w-[min(30vw,300px)]">
          <Fern className="w-full -rotate-[28deg]" fill="#244B3A" />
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
        "flex min-w-0 flex-col items-center text-center",
        flip && "md:mt-24",
      )}
    >
      <div className="wzg-pane relative aspect-[3/4.4] w-[min(76vw,320px)] overflow-hidden bg-[#E9E1D2]">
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
            <span className="w-display text-[7rem] text-[#244B3A] italic opacity-80">
              {initial(name)}
            </span>
          </div>
        )}
        <span
          className="wzg-mullions pointer-events-none absolute inset-0"
          aria-hidden
        />
      </div>
      <p className="wzg-tag mt-9">{who}</p>
      <h3 className="w-display wzg-wrap mt-2 max-w-full text-[calc(clamp(2.4rem,5.5vw,3.6rem)*var(--w-scale))] leading-none">
        {name}
      </h3>
      {bio && (
        <p className="w-display wzg-wrap mt-5 max-w-sm text-lg leading-relaxed italic">
          {bio}
        </p>
      )}
      {parents && (
        <p className="w-body wzg-wrap mt-4 max-w-sm text-sm">
          <span className="text-[var(--w-muted)]">{of} </span>
          {parents}
        </p>
      )}
    </article>
  );
}

export function GlasshouseCouple(p: SectionProps) {
  const { groom, bride } = names(p);
  const s = glasshouseStrings[p.locale];
  return (
    <Section id="couple" mood="ivory">
      <OliveBranch className="pointer-events-none absolute -top-4 right-0 w-40 opacity-80 sm:w-56" />
      <Title label={s.heartsGrow} title={s.ourStory} align="center" />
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

/** Winding stepping-stone path drawn down the section (mask reveals on scroll; complete by default). */
function StonePath() {
  const d =
    "M50 0C80 80 20 160 50 240S80 400 50 480 20 640 50 720 80 880 50 1000";
  return (
    <svg
      viewBox="0 0 100 1000"
      preserveAspectRatio="none"
      className="absolute inset-y-0 left-0 h-full w-16 md:left-1/2 md:w-28 md:-translate-x-1/2"
      aria-hidden
      focusable="false"
    >
      <defs>
        <mask
          id="wzg-stone-mask"
          maskUnits="userSpaceOnUse"
          x="0"
          y="0"
          width="100"
          height="1000"
        >
          <path
            d={d}
            pathLength={1}
            className="wzg-draw"
            stroke="#fff"
            strokeWidth="40"
            fill="none"
            strokeDasharray="1 1"
          />
        </mask>
      </defs>
      <path
        d={d}
        stroke="#A8B9A1"
        strokeOpacity=".35"
        strokeWidth="2"
        fill="none"
        vectorEffect="non-scaling-stroke"
      />
      <g mask="url(#wzg-stone-mask)">
        <path
          d={d}
          pathLength={100}
          stroke="#938C7D"
          strokeOpacity=".55"
          strokeWidth="14"
          strokeLinecap="round"
          strokeDasharray="0.01 3.2"
          fill="none"
        />
      </g>
    </svg>
  );
}

export function GlasshouseStory(p: SectionProps) {
  const story = tr(p.data.story, p.locale);
  const ms = p.data.storyMilestones ?? [];
  if (!story && ms.length === 0) return null;
  const s = glasshouseStrings[p.locale];
  return (
    <Section id="story" mood="linen" inner="max-w-5xl">
      <Title label={p.t.ourStory} title={s.growing} align="center" />
      {story && (
        <blockquote className="w-display wzg-wrap mx-auto mt-12 max-w-3xl text-center text-[calc(clamp(1.5rem,3.4vw,2.4rem)*var(--w-scale))] leading-snug italic">
          <span className="wzg-amp" aria-hidden>
            “
          </span>
          {story}
          <span className="wzg-amp" aria-hidden>
            ”
          </span>
        </blockquote>
      )}
      {ms.length > 0 && (
        <div className="wzg-story relative mt-20">
          <StonePath />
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
                      "absolute top-1 left-3 grid size-10 place-items-center rounded-[45%_55%_50%_50%] border border-[var(--w-line)] bg-[#F8F5EC] text-[#788B64]",
                      right ? "md:-left-5" : "md:right-[-1.25rem] md:left-auto",
                    )}
                    aria-hidden
                  >
                    <LeafMark className="size-4" />
                  </span>
                  <p className="wzg-tag">
                    {s.milestone} {i + 1}
                    {label && ` · ${label}`}
                  </p>
                  <h3 className="w-display wzg-wrap mt-2 text-[calc(clamp(1.7rem,3.4vw,2.4rem)*var(--w-scale))] leading-tight">
                    {tr(m.title, p.locale)}
                  </h3>
                  {text && (
                    <p
                      className={cn(
                        "w-body wzg-wrap mt-3 max-w-md leading-relaxed",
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

// ───────────────────────────── Countdown ─────────────────────────────

function weddingMoment(p: SectionProps): string | null {
  const ceremony = p.data.events.find(
    (e) => e.kind === "ceremony" && e.startsAt,
  );
  if (ceremony?.startsAt) return ceremony.startsAt;
  return p.data.date ? `${p.data.date}T00:00:00+05:30` : null;
}

export function GlasshouseCountdownSection(p: SectionProps) {
  const target = weddingMoment(p);
  if (!target) return null;
  const s = glasshouseStrings[p.locale];
  return (
    <section
      id="countdown"
      className="reveal wzg-root wzg-forest relative overflow-hidden px-5 py-24 sm:px-8 sm:py-36"
    >
      <div className="pointer-events-none absolute inset-0" aria-hidden>
        <Photo kind="ceiling" className="size-full object-cover" />
      </div>
      <div
        className="wzg-veil pointer-events-none absolute inset-0"
        aria-hidden
      />
      <div className="relative mx-auto max-w-5xl">
        <Title
          label={p.t.saveTheDate}
          title={<span className="italic">{s.untilForever}</span>}
          align="center"
        />
        <div className="mt-16">
          <GlasshouseCountdown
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
    </section>
  );
}

// ───────────────────────────── Events ─────────────────────────────

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="grid grid-cols-[5.5rem_minmax(0,1fr)] gap-3 border-t border-[color-mix(in_oklab,var(--w-line)_70%,transparent)] py-3">
      <dt className="wzg-tag pt-0.5">{label}</dt>
      <dd className="w-body wzg-wrap">{children}</dd>
    </div>
  );
}

function EventCard({
  e,
  p,
  i,
}: {
  e: WeddingEventData;
  p: SectionProps;
  i: number;
}) {
  const s = glasshouseStrings[p.locale];
  const d = eventDateParts(e.startsAt, p.locale);
  const end = eventDateParts(e.endsAt, p.locale);
  const maps = safeUrl(e.mapsUrl);
  const img = safeUrl(e.image);
  const desc = tr(e.description, p.locale);
  const tagline = tr(e.tagline, p.locale);
  const green = i % 2 === 1;
  return (
    <article
      className={cn(
        "wzg-card min-w-0 overflow-hidden rounded-[1.5rem] shadow-[0_30px_60px_-40px_rgb(23_58_45/0.5)]",
        green
          ? "wzg-forest md:mt-24"
          : "wzg-surface border border-[var(--w-line)]",
      )}
    >
      <div className="relative aspect-[16/10] overflow-hidden bg-[#E9E1D2]">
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
          // No event photo: each card shows a different view of the glasshouse.
          <Photo
            kind={(["exterior", "interior", "ceiling", "golden"] as const)[i % 4]}
            className="size-full object-cover"
            style={{ objectPosition: ["62% 45%", "50% 60%", "50% 40%", "60% 50%"][i % 4] }}
          />
        )}
        <span
          className="wzg-mullions pointer-events-none absolute inset-0 opacity-60"
          aria-hidden
        />
      </div>
      <div className="px-6 py-8 sm:px-9 sm:py-10">
        {tagline && (
          <p className="w-display text-lg text-[var(--w-muted)] italic">
            {tagline}
          </p>
        )}
        <h3 className="w-display wzg-wrap mt-1 text-[calc(clamp(2rem,4.2vw,3rem)*var(--w-scale))] leading-[1]">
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
          <p className="w-display wzg-wrap mt-6 text-lg leading-relaxed italic">
            {desc}
          </p>
        )}
        {(e.program?.length ?? 0) > 0 && (
          <div className="mt-6">
            <p className="wzg-tag">{s.programme}</p>
            <ul className="mt-2 space-y-1">
              {e.program!.map((it, j) => (
                <li key={j} className="w-body wzg-wrap text-sm">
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
            className="wzg-link w-body mt-7 inline-flex min-h-11 items-center gap-2 text-sm font-semibold"
          >
            <MapPin className="size-4" aria-hidden /> {p.t.directions}
          </a>
        )}
      </div>
    </article>
  );
}

export function GlasshouseTimeline(p: SectionProps) {
  if (p.data.events.length === 0) return null;
  const s = glasshouseStrings[p.locale];
  return (
    <Section id="timeline" mood="ivory">
      <BroadLeaf className="pointer-events-none absolute -top-10 -left-16 w-40 rotate-[30deg] opacity-[0.12]" />
      <Title label={p.t.programme} title={s.celebrations} align="center" />
      <div className="mt-16 grid items-start gap-10 md:grid-cols-2 md:gap-12">
        {p.data.events.map((e, i) => (
          <EventCard key={e.id} e={e} p={p} i={i} />
        ))}
      </div>
    </Section>
  );
}

// ───────────────────────────── Venue ─────────────────────────────

export function GlasshouseVenue(p: SectionProps) {
  const v = p.data.venue;
  if (!v?.name) return null;
  const s = glasshouseStrings[p.locale];
  const maps = safeUrl(v.mapsUrl);
  return (
    <Section id="venue" mood="linen">
      <div className="relative">
        <div className="relative aspect-[4/5] overflow-hidden rounded-[1.5rem] bg-[#A8B9A1] sm:aspect-[16/9]">
          <Photo kind="interior" className="size-full object-cover" />
        </div>
        <div className="wzg-surface relative mx-3 -mt-20 max-w-lg min-w-0 rounded-[1.5rem] border border-[var(--w-line)] px-6 py-9 shadow-[0_30px_60px_-36px_rgb(23_58_45/0.45)] sm:mx-0 sm:-mt-32 sm:ml-10 sm:px-10 md:absolute md:right-10 md:bottom-10 md:mt-0">
          <p className="wzg-tag">{s.findUs}</p>
          <h2 className="w-display wzg-wrap mt-3 text-[calc(clamp(2.2rem,5vw,3.6rem)*var(--w-scale))] leading-[1]">
            {v.name}
          </h2>
          {v.address && (
            <p className="w-body wzg-wrap mt-5 leading-relaxed">{v.address}</p>
          )}
          {maps && (
            <a
              href={maps}
              target="_blank"
              rel="noopener noreferrer"
              className="w-body mt-7 inline-flex min-h-12 items-center gap-2 rounded-full bg-[var(--w-accent)] px-7 text-sm font-semibold text-[#F8F5EC] transition-opacity hover:opacity-90"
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

export function GlasshouseGallery(p: SectionProps) {
  const photos = p.data.gallery
    .map((g) => ({ src: safeUrl(g.url), alt: g.alt ?? "" }))
    .filter((g): g is { src: string; alt: string } => !!g.src)
    .slice(0, 13);
  if (photos.length === 0) return null;
  const s = glasshouseStrings[p.locale];
  return (
    <Section id="gallery" mood="ivory">
      <Title
        label={p.t.gallery}
        title={<span className="italic">{s.memories}</span>}
      />
      <div className="mt-14">
        <GlasshouseGalleryGrid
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

export function GlasshouseFamily(p: SectionProps) {
  const { groom, bride } = names(p);
  const s = glasshouseStrings[p.locale];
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
    <Section id="family" mood="linen" inner="max-w-4xl">
      <div className="wzg-surface relative rounded-[0.75rem] px-6 py-16 text-center shadow-[0_30px_60px_-44px_rgb(23_58_45/0.45)] sm:px-14">
        <span
          className="pointer-events-none absolute inset-3 rounded-[0.4rem] border border-[var(--w-line)]"
          aria-hidden
        />
        <span
          className="pointer-events-none absolute inset-[1.15rem] rounded-[0.3rem] border border-[var(--w-line)] opacity-60"
          aria-hidden
        />
        <div className="pointer-events-none text-[#788B64]" aria-hidden>
          <Fern
            className="absolute top-2 left-2 w-12 -rotate-[40deg] opacity-70 sm:w-16"
            fill="currentColor"
          />
          <Fern
            className="absolute top-2 right-2 w-12 -scale-x-100 rotate-[40deg] opacity-70 sm:w-16"
            fill="currentColor"
          />
          <Fern
            className="absolute bottom-2 left-2 w-12 -scale-y-100 rotate-[40deg] opacity-70 sm:w-16"
            fill="currentColor"
          />
          <Fern
            className="absolute right-2 bottom-2 w-12 -scale-100 -rotate-[40deg] opacity-70 sm:w-16"
            fill="currentColor"
          />
        </div>
        <ArchLine className="relative mx-auto w-20 text-[#788B64]" />
        <p className="wzg-tag relative mt-6">{p.t.family}</p>
        {p.data.blessing && (
          <p
            lang="sa"
            className="w-body wzg-wrap relative mx-auto mt-6 max-w-xl leading-loose whitespace-pre-line text-[var(--w-muted)]"
          >
            {p.data.blessing}
          </p>
        )}
        <p className="w-display wzg-wrap relative mx-auto mt-6 max-w-2xl text-[1.3rem] leading-[1.8]">
          {text}
        </p>
        <LeafDivider className="relative mt-10 justify-center" />
        {cols.length > 0 && (
          <div className="relative mt-10 grid gap-10 sm:grid-cols-2">
            {cols.map((c) => (
              <div key={c.label} className="min-w-0">
                <p className="wzg-tag">{c.label}</p>
                <p className="w-display wzg-wrap mt-3 text-2xl">{c.parents}</p>
              </div>
            ))}
          </div>
        )}
        {fams.length > 0 && (
          <div className="relative mt-12 grid gap-10 sm:grid-cols-2">
            {fams.map((f, i) => (
              <div key={i} className="min-w-0">
                <h3 className="w-display wzg-wrap text-[calc(clamp(1.7rem,3.4vw,2.2rem)*var(--w-scale))] leading-tight italic">
                  {tr(f.title, p.locale)}
                </h3>
                {f.members.length > 0 && (
                  <ul className="w-body wzg-wrap mt-4 space-y-1 text-sm text-[var(--w-muted)]">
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

// ───────────────────────────── The Final Garden ─────────────────────────────

export function GlasshouseFooter(p: SectionProps) {
  const { groom, bride } = names(p);
  const s = glasshouseStrings[p.locale];
  const closing = tr(p.data.closing, p.locale);
  return (
    <footer className="wzg-root wzg-forest relative overflow-hidden px-5 pt-40 pb-10 text-center sm:px-8 sm:pt-56">
      <div className="pointer-events-none absolute inset-0" aria-hidden>
        <Photo
          kind="golden"
          className="size-full object-cover object-[50%_40%]"
        />
      </div>
      <div
        className="wzg-golden pointer-events-none absolute inset-0"
        aria-hidden
      />
      <div
        className="wzg-footer-shade pointer-events-none absolute inset-0"
        aria-hidden
      />
      <div className="relative mx-auto max-w-4xl">
        <p className="wzg-tag">{s.finalGarden}</p>
        <p className="w-display wzg-wrap mt-4 text-[calc(clamp(2.8rem,9vw,6rem)*var(--w-scale))] leading-[0.95]">
          {groom} <span className="wzg-amp text-[0.45em] italic">&amp;</span>{" "}
          <span className="italic">{bride}</span>
        </p>
        {p.data.date && (
          <p className="mt-6">
            <span className="w-display wzg-num text-2xl" aria-hidden>
              {dotDate(p.data.date)}
            </span>
            <span className="sr-only">{longDate(p.data.date, p.locale)}</span>
          </p>
        )}
        <LeafDivider className="mt-8 justify-center" />
        {p.data.blessing && (
          <p
            lang="sa"
            className="w-body wzg-wrap wzg-soft mx-auto mt-6 max-w-md text-sm whitespace-pre-line"
          >
            {p.data.blessing}
          </p>
        )}
        <p className="w-display mt-8 text-3xl italic">{p.t.thankYou}</p>
        <p className="w-body wzg-wrap wzg-soft mx-auto mt-2 max-w-md">
          {closing || p.t.thankYouLine}
        </p>
        {p.data.hashtag && (
          <p className="w-body wzg-soft mt-4 text-sm">{p.data.hashtag}</p>
        )}
        <p className="w-body wzg-soft mt-12 text-[0.75rem]">{p.t.madeWith}</p>
      </div>
    </footer>
  );
}
