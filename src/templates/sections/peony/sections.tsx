import type { ReactNode } from "react";
import { ArrowUpRight, MapPin } from "lucide-react";
import { cn } from "@/lib/utils";
import { eventDateParts, longDate, safeUrl, tr } from "../../engine/style";
import type { Person, WeddingEventData } from "../../engine/types";
import { kankotriStrings } from "../../kankotri/strings";
import type { SectionProps } from "../shared";
import { BudMark, Leaves, Peony, Petal, Rule } from "./art";
import { PeonyCountdown } from "./countdown";
import { PeonyGalleryGrid } from "./gallery";
import { dotDate, initial, peonyStrings, roman } from "./strings";

/**
 * "Blush Bloom" section designs (floral-003): a rendered peony as the signature artwork, cinematic
 * mood changes (cream, blush, garden sage, deep evening mauve), huge Instrument Serif headings and
 * rosewood text. Pinks, sage and champagne are decoration only.
 */

type Mood = "cream" | "blush" | "sage" | "night";

const names = (p: SectionProps) => ({
  groom: tr(p.data.groom.name, p.locale),
  bride: tr(p.data.bride.name, p.locale),
});

function Section({
  id,
  children,
  className,
  mood = "cream",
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
        `reveal wzp-root wzp-${mood} relative overflow-hidden px-5 py-20 sm:px-8 sm:py-28`,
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
      {label && <p className="wzp-tag">{label}</p>}
      <h2 className="w-display wzp-wrap mt-3 text-[calc(clamp(2.6rem,7vw,5.2rem)*var(--w-scale))] leading-[0.95]">
        {title}
      </h2>
      <Rule className={cn("mt-6", align === "center" && "justify-center")} />
    </div>
  );
}

// ───────────────────────────── Hero ─────────────────────────────

export function PeonyHero(p: SectionProps) {
  const { groom, bride } = names(p);
  const s = peonyStrings[p.locale];
  const city = tr(p.data.city, p.locale);
  const welcome = tr(p.data.welcome, p.locale);
  return (
    <header
      id="hero"
      className="wzp-root wzp-hero relative flex min-h-[100svh] flex-col overflow-hidden"
    >
      {/* Background: warm glow + bokeh */}
      <div className="pointer-events-none absolute inset-0" aria-hidden>
        <span className="wzp-bokeh top-[12%] left-[38%] size-40" />
        <span className="wzp-bokeh top-[62%] left-[8%] size-24 opacity-60" />
        <span className="wzp-bokeh top-[8%] right-[6%] size-56 opacity-70" />
        <span className="wzp-bokeh right-[30%] bottom-[10%] size-32" />
      </div>
      {/* Middle: the bloom, right of centre and bleeding off the right edge */}
      <div
        className="wzp-parallax pointer-events-none relative h-[46svh] lg:absolute lg:inset-y-0 lg:right-0 lg:h-auto lg:w-[64%]"
        aria-hidden
      >
        <Peony
          kind="bloom"
          eager
          className="wzp-drop absolute top-[4%] -right-[30%] h-auto w-[130%] max-w-none sm:-right-[18%] sm:w-[110%] lg:top-1/2 lg:-right-[16%] lg:h-[78vh] lg:w-auto lg:-translate-y-1/2"
        />
      </div>
      {/* Foreground: out-of-focus half bloom + drifting petals */}
      <div className="pointer-events-none absolute inset-0 z-20" aria-hidden>
        <Peony
          kind="half"
          className="wzp-blur absolute -bottom-[6%] -left-[14%] w-[min(70vw,440px)] rotate-[-14deg] opacity-80"
        />
        <Petal className="wzp-drift absolute top-[18%] left-[46%] h-7 w-5" />
        <Petal
          className="wzp-drift wzp-drift-2 absolute top-[40%] left-[12%] h-5 w-3.5"
          fill="#F0C6CF"
        />
        <Petal
          className="wzp-drift wzp-drift-3 absolute top-[10%] right-[24%] h-6 w-4"
          fill="#D994A5"
        />
      </div>
      <div className="relative z-10 flex flex-1 items-end px-6 pb-20 sm:px-10 lg:items-center lg:px-[7vw] lg:pb-0">
        <div className="w-full max-w-2xl min-w-0">
          <p className="wzp-tag">{s.invited}</p>
          <h1 className="w-display wzp-wrap mt-5 leading-[0.88]">
            <span className="block text-[calc(clamp(3.4rem,12vw,8rem)*var(--w-scale))]">
              {groom}
            </span>
            <span className="wzp-amp block pl-[0.6em] text-[calc(clamp(2rem,5vw,3.4rem)*var(--w-scale))] italic">
              &amp;
            </span>
            <span className="block pl-[0.4em] text-[calc(clamp(3.4rem,12vw,8rem)*var(--w-scale))] italic">
              {bride}
            </span>
          </h1>
          {p.data.date && (
            <p className="mt-8 flex flex-wrap items-baseline gap-x-4 gap-y-1">
              <span
                className="w-display wzp-num text-[calc(clamp(1.5rem,3vw,2.2rem)*var(--w-scale))]"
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
            <p className="w-display wzp-wrap mt-6 max-w-md text-xl leading-relaxed text-[var(--w-muted)] italic">
              {welcome}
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
        "flex min-w-0 flex-col",
        flip ? "md:mt-28 md:items-end md:text-right" : "",
      )}
    >
      <div className="relative w-[min(78vw,340px)]">
        <div className="wzp-arch aspect-[3/4] overflow-hidden bg-[color-mix(in_oklab,var(--w-accent)_18%,var(--w-bg))] shadow-[0_30px_60px_-34px_rgb(58_37_48/0.45)]">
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
              <span className="w-display text-[7rem] italic opacity-80">
                {initial(name)}
              </span>
            </div>
          )}
        </div>
        <Peony
          kind="half"
          className={cn(
            "wzp-drop pointer-events-none absolute -bottom-10 w-40 sm:w-52",
            flip
              ? "-left-10 -scale-x-100 rotate-[10deg]"
              : "-right-10 rotate-[-10deg]",
          )}
        />
      </div>
      <p className="wzp-tag mt-10">{who}</p>
      <h3 className="w-display wzp-wrap mt-2 max-w-full text-[calc(clamp(2.6rem,6vw,4rem)*var(--w-scale))] leading-none">
        {name}
      </h3>
      {bio && (
        <p className="w-display wzp-wrap mt-5 max-w-sm text-xl leading-relaxed italic">
          {bio}
        </p>
      )}
      {parents && (
        <p className="w-body wzp-wrap mt-4 text-sm">
          <span className="text-[var(--w-muted)]">{of} </span>
          {parents}
        </p>
      )}
    </article>
  );
}

export function PeonyCouple(p: SectionProps) {
  const { groom, bride } = names(p);
  const s = peonyStrings[p.locale];
  return (
    <Section id="couple" mood="cream">
      <Title label={p.t.welcome} title={s.twoSouls} align="center" />
      <div className="mt-20 grid gap-20 md:grid-cols-2 md:gap-10">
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

export function PeonyStory(p: SectionProps) {
  const story = tr(p.data.story, p.locale);
  const ms = p.data.storyMilestones ?? [];
  if (!story && ms.length === 0) return null;
  const s = peonyStrings[p.locale];
  return (
    <Section id="story" mood="blush" inner="max-w-5xl">
      <Leaves className="pointer-events-none absolute -top-6 right-0 w-28 opacity-80" />
      <Title label={p.t.ourStory} title={s.loveStory} />
      {story && (
        <blockquote className="w-display wzp-wrap mt-12 max-w-3xl border-l border-[var(--w-line)] pl-6 text-[calc(clamp(1.6rem,3.6vw,2.6rem)*var(--w-scale))] leading-snug italic sm:pl-10">
          {story}
        </blockquote>
      )}
      {ms.length > 0 && (
        <ol className="relative mt-20">
          <span
            className="absolute top-0 bottom-0 left-5 w-px bg-[var(--w-accent2)] sm:left-[4.5rem]"
            aria-hidden
          />
          {ms.map((m, i) => (
            <li key={i} className="relative pb-16 pl-16 last:pb-0 sm:pl-36">
              <BudMark className="absolute top-2 left-2 size-7 sm:left-[3.6rem]" />
              <p
                className="w-display wzp-numeral absolute top-0 -left-1 hidden text-4xl italic sm:block"
                aria-hidden
              >
                {roman(i + 1)}
              </p>
              <p className="wzp-tag">
                {s.chapter} {roman(i + 1)}
                {tr(m.label, p.locale) && ` · ${tr(m.label, p.locale)}`}
              </p>
              <h3 className="w-display wzp-wrap mt-2 text-[calc(clamp(1.8rem,3.6vw,2.6rem)*var(--w-scale))] leading-tight">
                {tr(m.title, p.locale)}
              </h3>
              {tr(m.text, p.locale) && (
                <p className="w-body wzp-wrap mt-3 max-w-2xl leading-relaxed">
                  {tr(m.text, p.locale)}
                </p>
              )}
            </li>
          ))}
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

export function PeonyCountdownSection(p: SectionProps) {
  const target = weddingMoment(p);
  if (!target) return null;
  const s = peonyStrings[p.locale];
  return (
    <Section id="countdown" mood="night" inner="max-w-5xl">
      <Peony
        kind="top"
        className="pointer-events-none absolute top-1/2 left-1/2 w-[min(150vw,1100px)] max-w-none -translate-x-1/2 -translate-y-1/2 opacity-[0.17]"
      />
      <Title
        label={p.t.saveTheDate}
        title={<span className="italic">{s.untilForever}</span>}
        align="center"
      />
      <div className="relative mt-16">
        <PeonyCountdown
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
    <div className="grid grid-cols-[6rem_minmax(0,1fr)] gap-3 border-t border-[color-mix(in_oklab,var(--w-line)_60%,transparent)] py-3">
      <dt className="wzp-tag pt-0.5">{label}</dt>
      <dd className="w-body wzp-wrap">{children}</dd>
    </div>
  );
}

const MOODS: Mood[] = ["cream", "blush", "sage"];

function Chapter({
  e,
  p,
  i,
}: {
  e: WeddingEventData;
  p: SectionProps;
  i: number;
}) {
  const s = peonyStrings[p.locale];
  const d = eventDateParts(e.startsAt, p.locale);
  const end = eventDateParts(e.endsAt, p.locale);
  const maps = safeUrl(e.mapsUrl);
  const img = safeUrl(e.image);
  const desc = tr(e.description, p.locale);
  const tagline = tr(e.tagline, p.locale);
  const flip = i % 2 === 1;
  return (
    <article
      className={`wzp-${MOODS[i % 3]} relative overflow-hidden px-5 py-20 sm:px-8 sm:py-24`}
    >
      <div
        className={cn(
          "relative mx-auto grid max-w-6xl items-center gap-12 md:grid-cols-2 md:gap-16",
          flip && "md:[&>*:first-child]:order-2",
        )}
      >
        <div className="relative min-w-0">
          {img ? (
            <div
              className={cn(
                "wzp-arch aspect-[4/5] overflow-hidden",
                flip ? "md:ml-auto" : "",
              )}
            >
              {/* eslint-disable-next-line @next/next/no-img-element -- storage URLs; optimised at upload time */}
              <img
                src={img}
                alt=""
                loading="lazy"
                decoding="async"
                className="size-full object-cover"
              />
            </div>
          ) : (
            // Each chapter shows the peony from a different view and angle, so no two look alike.
            <Peony
              kind={(["top", "bloom", "half"] as const)[i % 3]}
              className={cn(
                "wzp-drop mx-auto h-auto",
                [
                  "w-[min(94%,540px)] -rotate-[10deg]",
                  "w-[min(86%,500px)] rotate-[5deg]",
                  "w-[min(78%,440px)] rotate-[14deg]",
                ][i % 3],
                flip && "-scale-x-100",
              )}
            />
          )}
        </div>
        <div className="min-w-0">
          <p className="wzp-tag">{s.chapter}</p>
          <p
            className="w-display wzp-numeral text-[calc(clamp(4.5rem,13vw,9rem)*var(--w-scale))] leading-[0.8] italic"
            aria-hidden
          >
            {roman(i + 1)}
          </p>
          {tagline && (
            <p className="w-display mt-4 text-lg text-[var(--w-muted)] italic">
              {tagline}
            </p>
          )}
          <h3 className="w-display wzp-wrap mt-2 text-[calc(clamp(2.4rem,5.5vw,4rem)*var(--w-scale))] leading-[0.95]">
            <span className="sr-only">
              {s.chapter} {roman(i + 1)}:{" "}
            </span>
            {tr(e.name, p.locale)}
          </h3>
          <dl className="mt-8">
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
            <p className="w-display wzp-wrap mt-6 text-xl leading-relaxed italic">
              {desc}
            </p>
          )}
          {(e.program?.length ?? 0) > 0 && (
            <div className="mt-6">
              <p className="wzp-tag">{s.programme}</p>
              <ul className="mt-2 space-y-1">
                {e.program!.map((it, j) => (
                  <li key={j} className="w-body wzp-wrap text-sm">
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
              className="wzp-link w-body mt-7 inline-flex min-h-11 items-center gap-2 text-sm font-semibold"
            >
              <MapPin className="size-4" aria-hidden /> {p.t.directions}
            </a>
          )}
        </div>
      </div>
    </article>
  );
}

export function PeonyTimeline(p: SectionProps) {
  if (p.data.events.length === 0) return null;
  const s = peonyStrings[p.locale];
  return (
    <section id="timeline" className="reveal wzp-root relative">
      <div className="wzp-cream px-5 pt-20 sm:px-8 sm:pt-28">
        <Title label={p.t.programme} title={s.celebrations} align="center" />
      </div>
      {p.data.events.map((e, i) => (
        <Chapter key={e.id} e={e} p={p} i={i} />
      ))}
    </section>
  );
}

// ───────────────────────────── Venue ─────────────────────────────

function MapArt() {
  return (
    <svg
      viewBox="0 0 400 300"
      className="absolute inset-0 size-full"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden
      focusable="false"
    >
      <rect width="400" height="300" fill="#F4F1E8" />
      <path
        d="M0 220C80 200 120 120 220 130S340 60 400 40"
        stroke="#D6B47C"
        strokeWidth="10"
        fill="none"
        strokeOpacity=".55"
        strokeLinecap="round"
      />
      <path
        d="M60 0C70 80 40 160 90 300"
        stroke="#D6B47C"
        strokeWidth="5"
        fill="none"
        strokeOpacity=".45"
      />
      <path
        d="M0 90C120 100 260 200 400 190"
        stroke="#9BAA91"
        strokeWidth="3"
        fill="none"
        strokeDasharray="2 7"
        strokeLinecap="round"
      />
      <path
        d="M300 300C290 230 330 180 400 160"
        stroke="#9BAA91"
        strokeWidth="3"
        fill="none"
        strokeDasharray="2 7"
        strokeLinecap="round"
      />
      <ellipse
        cx="320"
        cy="250"
        rx="60"
        ry="34"
        fill="#9BAA91"
        fillOpacity=".25"
      />
      <ellipse
        cx="130"
        cy="60"
        rx="46"
        ry="26"
        fill="#9BAA91"
        fillOpacity=".2"
      />
      <circle
        cx="220"
        cy="130"
        r="40"
        fill="none"
        stroke="#D994A5"
        strokeOpacity=".35"
      />
    </svg>
  );
}

export function PeonyVenue(p: SectionProps) {
  const v = p.data.venue;
  if (!v?.name) return null;
  const s = peonyStrings[p.locale];
  const maps = safeUrl(v.mapsUrl);
  return (
    <Section id="venue" mood="sage">
      <div className="grid items-center gap-12 md:grid-cols-[1.1fr_0.9fr] md:gap-20">
        <div className="relative aspect-[4/3] overflow-hidden rounded-[2rem] border border-[var(--w-line)] shadow-[0_30px_60px_-36px_rgb(58_37_48/0.4)]">
          <MapArt />
          <Peony
            kind="top"
            className="wzp-drop absolute top-[43%] left-[55%] w-[34%] -translate-x-1/2 -translate-y-1/2"
          />
        </div>
        <div className="min-w-0">
          <p className="wzp-tag">{s.findUs}</p>
          <h2 className="w-display wzp-wrap mt-4 text-[calc(clamp(2.4rem,6vw,4.4rem)*var(--w-scale))] leading-[0.95]">
            {v.name}
          </h2>
          {v.address && (
            <p className="w-body wzp-wrap mt-6 text-lg leading-relaxed">
              {v.address}
            </p>
          )}
          {maps && (
            <a
              href={maps}
              target="_blank"
              rel="noopener noreferrer"
              className="w-body mt-8 inline-flex min-h-12 items-center gap-2 rounded-full bg-[var(--w-text)] px-7 text-sm font-semibold text-[var(--w-bg)] transition-opacity hover:opacity-90"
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

export function PeonyGallery(p: SectionProps) {
  const photos = p.data.gallery
    .map((g) => ({ src: safeUrl(g.url), alt: g.alt ?? "" }))
    .filter((g): g is { src: string; alt: string } => !!g.src)
    .slice(0, 12);
  if (photos.length === 0) return null;
  const s = peonyStrings[p.locale];
  return (
    <Section id="gallery" mood="cream">
      <Title
        label={p.t.gallery}
        title={<span className="italic">{s.inBloom}</span>}
      />
      <div className="mt-14">
        <PeonyGalleryGrid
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

export function PeonyFamily(p: SectionProps) {
  const { groom, bride } = names(p);
  const s = peonyStrings[p.locale];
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
    <Section id="family" mood="blush" inner="max-w-4xl">
      <div className="relative rounded-[2rem] border border-[var(--w-line)] bg-[var(--w-bg)] px-6 py-16 text-center shadow-[0_30px_60px_-40px_rgb(58_37_48/0.4)] sm:px-14">
        <Peony
          kind="half"
          className="wzp-drop pointer-events-none absolute -top-14 left-1/2 w-44 -translate-x-1/2"
        />
        <p className="wzp-tag mt-6">{p.t.family}</p>
        {p.data.blessing && (
          <p
            lang="sa"
            className="w-body wzp-wrap mx-auto mt-6 max-w-xl leading-loose whitespace-pre-line text-[var(--w-muted)]"
          >
            {p.data.blessing}
          </p>
        )}
        <p className="w-display wzp-wrap mx-auto mt-6 max-w-2xl text-[1.3rem] leading-[1.8]">
          {text}
        </p>
        <Rule className="mt-10 justify-center" />
        {cols.length > 0 && (
          <div className="mt-10 grid gap-10 sm:grid-cols-2">
            {cols.map((c) => (
              <div key={c.label} className="min-w-0">
                <p className="wzp-tag">{c.label}</p>
                <p className="w-display wzp-wrap mt-3 text-2xl">{c.parents}</p>
              </div>
            ))}
          </div>
        )}
        {fams.length > 0 && (
          <div className="mt-12 grid gap-10 sm:grid-cols-2">
            {fams.map((f, i) => (
              <div key={i} className="min-w-0">
                <h3 className="w-display wzp-wrap text-[calc(clamp(1.8rem,3.6vw,2.4rem)*var(--w-scale))] leading-tight italic">
                  {tr(f.title, p.locale)}
                </h3>
                {f.members.length > 0 && (
                  <ul className="w-body wzp-wrap mt-4 space-y-1 text-sm text-[var(--w-muted)]">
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

// ───────────────────────────── Final bloom ─────────────────────────────

export function PeonyFooter(p: SectionProps) {
  const { groom, bride } = names(p);
  const s = peonyStrings[p.locale];
  const closing = tr(p.data.closing, p.locale);
  return (
    <footer className="wzp-root wzp-night relative overflow-hidden px-5 pt-16 pb-10 text-center sm:px-8">
      <div className="relative mx-auto max-w-4xl">
        <Peony
          kind="bloom"
          className="wzp-grow wzp-drop mx-auto h-auto w-[min(100%,620px)]"
        />
        <p className="wzp-tag mt-6">{s.finalBloom}</p>
        <p className="w-display wzp-wrap mt-4 text-[calc(clamp(3rem,10vw,6.4rem)*var(--w-scale))] leading-[0.92]">
          {groom} <span className="wzp-amp text-[0.45em] italic">&amp;</span>{" "}
          <span className="italic">{bride}</span>
        </p>
        {p.data.date && (
          <p className="mt-6">
            <span className="w-display wzp-num text-2xl" aria-hidden>
              {dotDate(p.data.date)}
            </span>
            <span className="sr-only">{longDate(p.data.date, p.locale)}</span>
          </p>
        )}
        <Rule className="mt-8 justify-center" />
        {p.data.blessing && (
          <p
            lang="sa"
            className="w-body wzp-wrap wzp-soft mx-auto mt-6 max-w-md text-sm whitespace-pre-line"
          >
            {p.data.blessing}
          </p>
        )}
        <p className="w-display mt-8 text-3xl italic">{p.t.thankYou}</p>
        <p className="w-body wzp-wrap wzp-soft mx-auto mt-2 max-w-md">
          {closing || p.t.thankYouLine}
        </p>
        {p.data.hashtag && (
          <p className="w-body wzp-soft mt-4 text-sm">{p.data.hashtag}</p>
        )}
        <p className="w-body wzp-soft mt-12 text-[0.75rem]">{p.t.madeWith}</p>
      </div>
    </footer>
  );
}
