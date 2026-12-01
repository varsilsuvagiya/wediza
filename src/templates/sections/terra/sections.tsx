import type { CSSProperties, ReactNode } from "react";
import { cn } from "@/lib/utils";
import { eventDateParts, longDate, safeUrl, tr } from "../../engine/style";
import type { Person, WeddingEventData } from "../../engine/types";
import { kankotriStrings } from "../../kankotri/strings";
import type { SectionProps } from "../shared";
import { Art, ArchMark, ArchPhoto, Olive, type ArtKind } from "./art";
import { TerraCountdown } from "./countdown";
import { TerraGalleryGrid } from "./gallery";
import { dotDate, fit, initial, roman, terraStrings } from "./strings";

/**
 * "Terra Modern — The Art of Togetherness" section designs (minimal-002). Rendered sandstone and
 * terracotta architecture (sun from the upper left) framed by arch-topped windows; cream plaster
 * and limestone surfaces with a fine grain; one solid terracotta section; Young Serif display with
 * Figtree; olive used once per screen at most. No flowers, no gold, no ornament.
 */

const names = (p: SectionProps) => ({
  groom: tr(p.data.groom.name, p.locale),
  bride: tr(p.data.bride.name, p.locale),
});
const big = (name: string, max: string): CSSProperties => ({
  fontSize: `calc(${max} * ${fit(name)} * var(--w-scale))`,
});

type Tone = "plaster" | "limestone" | "terracotta";

function Section({
  id,
  children,
  className,
  tone = "plaster",
  inner = "max-w-6xl",
}: {
  id: string;
  children: ReactNode;
  className?: string;
  tone?: Tone;
  inner?: string;
}) {
  return (
    <section
      id={id}
      className={cn(
        `reveal wzt-root wzt-${tone} relative overflow-hidden px-5 py-24 sm:px-8 sm:py-32`,
        className,
      )}
    >
      <div
        className="wzt-grain pointer-events-none absolute inset-0"
        aria-hidden
      />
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
  label: string;
  title: ReactNode;
  align?: "left" | "center";
  className?: string;
}) {
  return (
    <div className={cn(align === "center" && "text-center", className)}>
      <p
        className={cn(
          "wzt-meta flex items-center gap-3",
          align === "center" && "justify-center",
        )}
      >
        <span className="h-px w-8 bg-[var(--w-accent)]" aria-hidden />
        {label}
      </p>
      <h2 className="w-display wzt-break mt-5 text-[calc(clamp(2.4rem,5.6vw,4.4rem)*var(--w-scale))] leading-[1.04]">
        {title}
      </h2>
    </div>
  );
}

// ───────────────────────────── 01 The Sunlit Arch ─────────────────────────────

export function TerraHero(p: SectionProps) {
  const { groom, bride } = names(p);
  const s = terraStrings[p.locale];
  const k = kankotriStrings[p.locale];
  const city = tr(p.data.city, p.locale);
  const welcome =
    tr(p.data.welcome, p.locale) ||
    k.defaultInvitation.replace("{groom}", groom).replace("{bride}", bride);
  const hero = safeUrl(p.data.heroImage);
  return (
    <header
      id="hero"
      className="wzt-root wzt-plaster relative min-h-[100svh] overflow-hidden"
    >
      <div
        className="wzt-grain pointer-events-none absolute inset-0"
        aria-hidden
      />
      <div
        className="wzt-sun pointer-events-none absolute -inset-x-1/4 inset-y-0"
        aria-hidden
      />
      <div className="relative mx-auto grid min-h-[100svh] max-w-[1440px] grid-cols-1 gap-y-10 px-5 pt-6 pb-14 sm:px-8 lg:grid-cols-12 lg:gap-x-8 lg:px-14 lg:pt-10">
        {/* Masthead */}
        <p className="wzt-meta flex items-center gap-3 lg:col-span-12">
          <span className="h-px w-8 bg-[var(--w-accent)]" aria-hidden />
          {s.artOf}
        </p>

        {/* The arch window: framing device for the names */}
        <div className="relative lg:col-span-6 lg:row-span-2">
          <ArchPhoto
            src={hero}
            fallback="arch"
            eager
            pos="42% 50%"
            className="mx-auto aspect-[3/4] w-[min(86vw,440px)] shadow-[inset_0_0_0_1px_rgb(72_53_44/0.08)] lg:mx-0 lg:h-[min(78svh,760px)] lg:w-auto"
          />
          {/* the names cross the arch's right edge */}
          <h1 className="w-display wzt-break relative z-10 mt-8 text-center leading-[0.95] lg:absolute lg:top-[38%] lg:right-[-55%] lg:left-[55%] lg:mt-0 lg:text-left">
            <span
              className="inline-block"
              style={big(bride, "clamp(3rem,13vw,7.6rem)")}
            >
              {bride}
            </span>
            <span
              className="block py-1 text-[calc(clamp(1.6rem,3vw,2.4rem)*var(--w-scale))] text-[var(--w-accent)]"
              aria-hidden
            >
              &amp;
            </span>
            <span className="sr-only">&amp;</span>
            <span
              className="inline-block lg:ml-[12%]"
              style={big(groom, "clamp(3rem,13vw,7.6rem)")}
            >
              {groom}
            </span>
          </h1>
        </div>

        {/* Details column */}
        <div className="flex min-w-0 flex-col items-center gap-6 text-center lg:col-span-3 lg:col-start-10 lg:row-start-2 lg:items-start lg:justify-end lg:pb-6 lg:text-left">
          <ArchMark className="h-20 w-16 text-[var(--w-accent2)]">
            <span className="w-display text-xl">
              {initial(bride)}
              <span className="text-[var(--w-accent)]">&amp;</span>
              {initial(groom)}
            </span>
          </ArchMark>
          {p.data.date && (
            <p>
              <span className="w-display wzt-num block text-2xl" aria-hidden>
                {dotDate(p.data.date)}
              </span>
              <span className="sr-only">{longDate(p.data.date, p.locale)}</span>
              {city && <span className="wzt-meta mt-2 block">{city}</span>}
            </p>
          )}
          <span className="h-px w-16 bg-[var(--w-line-strong)]" aria-hidden />
          <p className="w-body wzt-break max-w-xs leading-relaxed text-[var(--w-muted)]">
            {welcome}
          </p>
        </div>
      </div>
    </header>
  );
}

// ───────────────────────────── 02 Two, in Harmony ─────────────────────────────

function Portrait({
  p,
  person,
  name,
  who,
  of,
  art,
  tall,
}: {
  p: SectionProps;
  person: Person;
  name: string;
  who: string;
  of: string;
  art: ArtKind;
  tall?: boolean;
}) {
  const bio = tr(person.bio, p.locale);
  const parents = tr(person.parents, p.locale);
  return (
    <article
      className={cn(
        "flex min-w-0 flex-col items-center text-center md:items-start md:text-left",
        !tall && "md:mt-28",
      )}
    >
      <div className="relative w-[min(78vw,360px)] md:w-full md:max-w-[380px]">
        <ArchPhoto
          src={safeUrl(person.photo)}
          alt={name}
          fallback={art}
          className={tall ? "aspect-[3/4.4]" : "aspect-[3/4]"}
        />
        {!person.photo && (
          <span
            className="w-display pointer-events-none absolute inset-x-0 bottom-6 text-center text-[clamp(4rem,10vw,6rem)] leading-none text-[#F7F1E7]/90"
            aria-hidden
          >
            {initial(name)}
          </span>
        )}
      </div>
      <p className="wzt-meta mt-8">{who}</p>
      <h3
        className="w-display wzt-break mt-3 leading-[1]"
        style={big(name, "clamp(2.4rem,5vw,3.6rem)")}
      >
        {name}
      </h3>
      {bio && (
        <p className="w-body wzt-break mt-5 max-w-sm leading-[1.75] text-[var(--w-muted)]">
          {bio}
        </p>
      )}
      {parents && (
        <p className="mt-5 max-w-sm">
          <span className="wzt-meta block">{of}</span>
          <span className="w-display wzt-break mt-1 block text-lg">
            {parents}
          </span>
        </p>
      )}
    </article>
  );
}

export function TerraCouple(p: SectionProps) {
  const { groom, bride } = names(p);
  const s = terraStrings[p.locale];
  const together = safeUrl(p.data.heroImage);
  return (
    <Section id="couple" tone="limestone">
      <Title label={s.artOf} title={s.harmony} />
      <div className="mt-16 grid gap-20 md:grid-cols-2 md:gap-14 lg:gap-24">
        <Portrait
          p={p}
          person={p.data.bride}
          name={bride}
          who={s.bride}
          of={s.daughterOf}
          art="golden"
          tall
        />
        <Portrait
          p={p}
          person={p.data.groom}
          name={groom}
          who={s.groom}
          of={s.sonOf}
          art="arcade"
        />
      </div>
      {together && (
        <ArchPhoto
          src={together}
          alt={`${bride} & ${groom}`}
          fallback="arch"
          className="mx-auto mt-24 aspect-[16/10] w-full max-w-4xl rounded-t-[50%]"
        />
      )}
    </Section>
  );
}

// ───────────────────────────── 03 Our Story in Chapters ─────────────────────────────

export function TerraStory(p: SectionProps) {
  const story = tr(p.data.story, p.locale);
  const ms = p.data.storyMilestones ?? [];
  if (!story && ms.length === 0) return null;
  const s = terraStrings[p.locale];
  return (
    <Section id="story" inner="max-w-5xl">
      <div className="grid gap-10 md:grid-cols-12">
        <Title
          label={p.t.ourStory}
          title={s.chapters}
          className="md:col-span-6"
        />
        {story && (
          <p className="w-body wzt-break text-lg leading-[1.8] text-[var(--w-muted)] md:col-span-5 md:col-start-8 md:self-end">
            {story}
          </p>
        )}
      </div>
      {ms.length > 0 && (
        <ol className="relative mt-20 border-l border-[var(--w-bronze)] pl-8 sm:pl-14 md:ml-[8%]">
          {ms.map((m, i) => {
            const label = tr(m.label, p.locale);
            const text = tr(m.text, p.locale);
            const photo = safeUrl(m.photos?.[0]);
            const last = i === ms.length - 1;
            return (
              <li
                key={i}
                className="relative grid gap-6 pb-20 last:pb-0 md:grid-cols-12 md:gap-8"
              >
                <span
                  className="absolute top-3 -left-[calc(2rem+4px)] size-2 rounded-full bg-[var(--w-accent)] sm:-left-[calc(3.5rem+4px)]"
                  aria-hidden
                />
                <ArchMark className="h-24 w-[4.5rem] text-[var(--w-bronze)] md:col-span-2">
                  <span className="w-display text-2xl text-[var(--w-text)]">
                    {roman(i + 1)}
                  </span>
                </ArchMark>
                <div className="min-w-0 md:col-span-6">
                  <p className="wzt-meta">
                    {s.chapter} {roman(i + 1)}
                    {label && <span className="normal-case"> · {label}</span>}
                  </p>
                  <h3 className="w-display wzt-break mt-3 text-[calc(clamp(1.8rem,3.4vw,2.6rem)*var(--w-scale))] leading-[1.1]">
                    {tr(m.title, p.locale)}
                  </h3>
                  {text && (
                    <p className="w-body wzt-break mt-4 max-w-lg leading-[1.8] text-[var(--w-muted)]">
                      {text}
                    </p>
                  )}
                  {last && <Olive className="mt-6 h-6 w-14" />}
                </div>
                {photo && (
                  <ArchPhoto
                    src={photo}
                    fallback="detail"
                    className="aspect-[3/4] w-40 md:col-span-3 md:col-start-10 md:w-full"
                  />
                )}
              </li>
            );
          })}
        </ol>
      )}
    </Section>
  );
}

// ───────────────────────────── 04 Countdown ─────────────────────────────

export function TerraCountdownSection(p: SectionProps) {
  if (!p.data.date) return null;
  const s = terraStrings[p.locale];
  const ceremony = p.data.events.find(
    (e) => e.kind === "ceremony" && e.startsAt,
  );
  const target = ceremony?.startsAt ?? `${p.data.date}T00:00:00+05:30`;
  return (
    <Section id="countdown" tone="terracotta">
      <div
        className="wzt-sun pointer-events-none absolute -inset-x-1/4 inset-y-0 opacity-60"
        aria-hidden
      />
      <div className="relative text-center">
        <p className="wzt-meta !text-[#F7F1E7]">{s.countdown}</p>
        <h2 className="w-display wzt-break mx-auto mt-5 max-w-3xl text-[calc(clamp(2.2rem,5vw,3.8rem)*var(--w-scale))] leading-[1.08]">
          {s.untilArch}
        </h2>
        <p className="w-display wzt-num mt-4 text-xl text-[#F7F1E7]/90">
          <span aria-hidden>{dotDate(p.data.date)}</span>
          <span className="sr-only">{longDate(p.data.date, p.locale)}</span>
        </p>
      </div>
      <div className="relative mt-14">
        <TerraCountdown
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

// ───────────────────────────── 05 The Celebrations ─────────────────────────────

const CROPS: { kind: ArtKind; pos: string }[] = [
  { kind: "arch", pos: "42% 55%" },
  { kind: "arcade", pos: "38% 60%" },
  { kind: "golden", pos: "42% 50%" },
  { kind: "detail", pos: "70% 60%" },
];

function Event({
  e,
  p,
  i,
}: {
  e: WeddingEventData;
  p: SectionProps;
  i: number;
}) {
  const s = terraStrings[p.locale];
  const d = eventDateParts(e.startsAt, p.locale);
  const end = eventDateParts(e.endsAt, p.locale);
  const maps = safeUrl(e.mapsUrl);
  const desc = tr(e.description, p.locale);
  const tagline = tr(e.tagline, p.locale);
  const flip = i % 2 === 1;
  const crop = CROPS[i % CROPS.length];
  return (
    <article
      className={cn(
        "wzt-reveal-x grid items-center gap-8 rounded-[2px] p-6 sm:p-10 md:grid-cols-12 md:gap-10 lg:p-14",
        flip ? "wzt-clay" : "wzt-stone",
      )}
    >
      <ArchPhoto
        src={safeUrl(e.image)}
        fallback={crop.kind}
        pos={crop.pos}
        className={cn(
          "aspect-[4/5] w-full max-w-sm md:col-span-5",
          flip && "md:order-2 md:col-start-8",
        )}
      />
      <div
        className={cn(
          "min-w-0 md:col-span-7",
          flip && "md:order-1 md:col-span-6 md:col-start-1",
        )}
      >
        <p className="wzt-meta wzt-num">
          {String(i + 1).padStart(2, "0")}
          {tagline && <span className="normal-case"> · {tagline}</span>}
        </p>
        <h3 className="w-display wzt-break mt-3 text-[calc(clamp(2.2rem,4.6vw,3.6rem)*var(--w-scale))] leading-[1]">
          {tr(e.name, p.locale)}
        </h3>
        {desc && (
          <p className="w-body wzt-break mt-5 max-w-md leading-[1.75] text-[var(--w-muted)]">
            {desc}
          </p>
        )}
        <dl className="mt-8 grid max-w-lg grid-cols-2 gap-x-6 gap-y-5 border-t border-[var(--w-line-strong)] pt-6">
          {d && (
            <div className="min-w-0">
              <dt className="wzt-meta">{s.date}</dt>
              <dd className="w-body wzt-break mt-1 font-medium">
                {d.weekday}
                <span className="block font-normal">{d.date}</span>
              </dd>
            </div>
          )}
          {d && (
            <div className="min-w-0">
              <dt className="wzt-meta">{s.time}</dt>
              <dd className="w-body wzt-num mt-1 font-medium">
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
              <dt className="wzt-meta">{s.venue}</dt>
              <dd className="w-body wzt-break mt-1">
                {e.venue}
                {e.address && (
                  <span className="block text-sm text-[var(--w-muted)]">
                    {e.address}
                  </span>
                )}
              </dd>
            </div>
          )}
          {e.dressCode && (
            <div className="min-w-0">
              <dt className="wzt-meta">{s.dressCode}</dt>
              <dd className="w-body wzt-break mt-1">{e.dressCode}</dd>
            </div>
          )}
        </dl>
        {(e.program?.length ?? 0) > 0 && (
          <ul className="mt-6 max-w-lg">
            {e.program!.map((it, j) => (
              <li
                key={j}
                className="w-body wzt-break flex gap-4 border-t border-[var(--w-line-strong)] py-2 text-sm"
              >
                <span className="wzt-num w-24 flex-none font-semibold">
                  {it.time}
                </span>
                <span className="text-[var(--w-muted)]">
                  {tr(it.title, p.locale)}
                </span>
              </li>
            ))}
          </ul>
        )}
        {maps && (
          <a
            href={maps}
            target="_blank"
            rel="noopener noreferrer"
            className="wzt-link wzt-meta mt-7 inline-flex min-h-11 items-center gap-2 !text-[var(--w-terra-ink)]"
          >
            {s.map} <span aria-hidden>→</span>
          </a>
        )}
      </div>
    </article>
  );
}

export function TerraTimeline(p: SectionProps) {
  if (p.data.events.length === 0) return null;
  const s = terraStrings[p.locale];
  return (
    <Section id="timeline">
      <Title label={p.t.programme} title={s.celebrations} align="center" />
      <div className="mt-16 space-y-8 sm:space-y-10">
        {p.data.events.map((e, i) => (
          <Event key={e.id} e={e} p={p} i={i} />
        ))}
      </div>
    </Section>
  );
}

// ───────────────────────────── 06 The Place ─────────────────────────────

export function TerraVenue(p: SectionProps) {
  const v = p.data.venue;
  if (!v?.name) return null;
  const s = terraStrings[p.locale];
  const maps = safeUrl(v.mapsUrl);
  const first =
    p.data.events.find((e) => e.kind === "ceremony" && e.startsAt) ??
    p.data.events.find((e) => e.startsAt);
  const d = eventDateParts(first?.startsAt ?? null, p.locale);
  const photo = safeUrl(
    p.data.events.find((e) => e.kind === "ceremony")?.image,
  );
  return (
    <Section id="venue" tone="limestone">
      <div className="grid items-end gap-12 md:grid-cols-12">
        <ArchPhoto
          src={photo}
          alt={v.name}
          fallback="arcade"
          pos="38% 55%"
          className="aspect-[4/5] w-full md:col-span-7 md:aspect-[5/6]"
        />
        <div className="min-w-0 md:col-span-5 md:pb-8">
          <Title label={s.place} title={v.name} />
          {v.address && (
            <p className="w-body wzt-break mt-6 leading-[1.75] text-[var(--w-muted)]">
              {v.address}
            </p>
          )}
          {d && (
            <p className="mt-6">
              <span className="wzt-meta block">{s.time}</span>
              <span className="w-display wzt-break mt-1 block text-xl">{`${d.weekday}, ${d.date} · ${d.time}`}</span>
            </p>
          )}
          {maps && (
            <a
              href={maps}
              target="_blank"
              rel="noopener noreferrer"
              className="wzt-btn mt-9 inline-flex min-h-12 items-center gap-3 rounded-full bg-[var(--w-terra-ink)] px-8 text-[#F7F1E7] transition-colors hover:bg-[var(--w-text)]"
            >
              {s.directions} <span aria-hidden>→</span>
            </a>
          )}
        </div>
      </div>
    </Section>
  );
}

// ───────────────────────────── 07 The Collected Moments ─────────────────────────────

export function TerraGallery(p: SectionProps) {
  const photos = p.data.gallery
    .map((g) => ({ src: safeUrl(g.url), alt: g.alt ?? "" }))
    .filter((g): g is { src: string; alt: string } => !!g.src)
    .slice(0, 13);
  if (photos.length === 0) return null;
  const s = terraStrings[p.locale];
  return (
    <Section id="gallery">
      <Title label={p.t.gallery} title={s.moments} />
      <div className="mt-16">
        <TerraGalleryGrid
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

// ───────────────────────────── 08 The Family Invitation ─────────────────────────────

export function TerraFamily(p: SectionProps) {
  const { groom, bride } = names(p);
  const s = terraStrings[p.locale];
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
    <Section id="family" tone="limestone" inner="max-w-3xl">
      <div className="wzt-linen relative rounded-t-[999px] border border-[var(--w-bronze)] px-6 pt-36 pb-16 text-center sm:px-16 sm:pt-44">
        <span
          className="pointer-events-none absolute inset-2.5 rounded-t-[999px] border border-[var(--w-bronze)]/45"
          aria-hidden
        />
        <div className="relative">
          <ArchMark className="h-20 w-16 text-[var(--w-accent2)]">
            <span className="w-display text-xl">
              {initial(bride)}
              <span className="text-[var(--w-accent)]">&amp;</span>
              {initial(groom)}
            </span>
          </ArchMark>
          <p className="wzt-meta mt-6">{s.familyInvite}</p>
          {p.data.blessing && (
            <p
              lang="sa"
              className="w-body wzt-break mx-auto mt-6 max-w-xl text-sm leading-loose whitespace-pre-line text-[var(--w-muted)]"
            >
              {p.data.blessing}
            </p>
          )}
          <p className="w-display wzt-break mx-auto mt-8 max-w-2xl text-[calc(clamp(1.25rem,2.4vw,1.6rem)*var(--w-scale))] leading-[1.75]">
            {text}
          </p>
          <span
            className="mx-auto mt-10 block h-px w-20 bg-[var(--w-accent)]"
            aria-hidden
          />
          {cols.length > 0 && (
            <div className="mt-10 grid gap-8 sm:grid-cols-2">
              {cols.map((c) => (
                <div key={c.label} className="min-w-0">
                  <p className="wzt-meta">{c.label}</p>
                  <p className="w-display wzt-break mt-2 text-xl">
                    {c.parents}
                  </p>
                </div>
              ))}
            </div>
          )}
          {fams.length > 0 && (
            <div className="mt-10 grid gap-8 border-t border-[var(--w-line-strong)] pt-10 sm:grid-cols-2">
              {fams.map((f, i) => (
                <div key={i} className="min-w-0">
                  <h3 className="w-display wzt-break text-xl">
                    {tr(f.title, p.locale)}
                  </h3>
                  {f.members.length > 0 && (
                    <ul className="w-body wzt-break mt-3 space-y-1 text-sm text-[var(--w-muted)]">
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
      </div>
    </Section>
  );
}

// ───────────────────────────── 10 Together, Forever ─────────────────────────────

export function TerraFooter(p: SectionProps) {
  const { groom, bride } = names(p);
  const s = terraStrings[p.locale];
  const closing = tr(p.data.closing, p.locale);
  return (
    <footer className="wzt-root wzt-plaster relative overflow-hidden px-5 pt-24 pb-10 text-center sm:px-8 sm:pt-32">
      <div
        className="wzt-grain pointer-events-none absolute inset-0"
        aria-hidden
      />
      <div className="relative mx-auto max-w-4xl">
        <p className="wzt-meta flex items-center justify-center gap-3">
          <span className="h-px w-8 bg-[var(--w-accent)]" aria-hidden />
          {s.forever}
          <span className="h-px w-8 bg-[var(--w-accent)]" aria-hidden />
        </p>
        <div className="relative mx-auto mt-12 w-[min(84vw,520px)]">
          <div className="wzt-reveal relative aspect-[3/4] overflow-hidden rounded-t-[999px]">
            <Art
              kind="golden"
              className="wzt-dusk"
              style={{ objectPosition: "42% 50%" }}
            />
          </div>
        </div>
        <p className="w-display wzt-break relative mt-10 leading-[0.98]">
          <span
            className="inline-block"
            style={big(bride, "clamp(2.8rem,10vw,6rem)")}
          >
            {bride}
            <span className="mx-3 text-[0.45em] text-[var(--w-accent)]">
              &amp;
            </span>
            {groom}
          </span>
        </p>
        {p.data.date && (
          <p className="mt-5">
            <span className="w-display wzt-num text-2xl" aria-hidden>
              {dotDate(p.data.date)}
            </span>
            <span className="sr-only">{longDate(p.data.date, p.locale)}</span>
          </p>
        )}
        <Olive className="mx-auto mt-8 h-6 w-14" />
        <p className="w-display mt-8 text-3xl">{p.t.thankYou}</p>
        <p className="w-body wzt-break mx-auto mt-3 max-w-md leading-[1.75] text-[var(--w-muted)]">
          {closing || p.t.thankYouLine}
        </p>
        {p.data.blessing && (
          <p
            lang="sa"
            className="w-body wzt-break mx-auto mt-8 max-w-md text-sm leading-loose whitespace-pre-line text-[var(--w-muted)]"
          >
            {p.data.blessing}
          </p>
        )}
        {p.data.hashtag && (
          <p className="w-body mt-5 text-sm text-[var(--w-terra-ink)]">
            {p.data.hashtag}
          </p>
        )}
        <p className="w-body mt-14 text-[0.75rem] text-[var(--w-muted)]">
          {p.t.madeWith}
        </p>
      </div>
    </footer>
  );
}
