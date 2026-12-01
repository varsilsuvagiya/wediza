import type { CSSProperties, ReactNode } from "react";
import { cn } from "@/lib/utils";
import {
  eventDateParts,
  longDate,
  photoTreatment,
  safeUrl,
  tr,
} from "../../engine/style";
import type { Person, WeddingEventData } from "../../engine/types";
import { kankotriStrings } from "../../kankotri/strings";
import type { SectionProps } from "../shared";
import { EdgeCode, Frame, Sprockets, type ArtKind } from "./art";
import { MonoCountdown } from "./countdown";
import { FilmStrip } from "./filmstrip";
import { MonoGalleryGrid } from "./gallery";
import { dotDate, fit, roman, monoStrings, two } from "./strings";

/**
 * "Monochrome Love — A Love in Black & White" section designs (minimal-003). A black-and-white
 * film: full-bleed photographs (admin treatments; rendered silhouettes and architecture when there
 * are none), Antic Didone title cards, IBM Plex Mono edge codes, sprocket strips and a contact
 * sheet. Dark and light sections alternate; film ivory only for the traditional invitation.
 */

const names = (p: SectionProps) => ({
  groom: tr(p.data.groom.name, p.locale),
  bride: tr(p.data.bride.name, p.locale),
});
const big = (name: string, max: string): CSSProperties => ({
  fontSize: `calc(${max} * ${fit(name)} * var(--w-scale))`,
});

type Tone = "dark" | "light" | "ivory";

function Section({
  id,
  children,
  className,
  tone,
  inner = "max-w-6xl",
  bleed,
}: {
  id: string;
  children: ReactNode;
  className?: string;
  tone: Tone;
  inner?: string;
  bleed?: boolean;
}) {
  return (
    <section
      id={id}
      className={cn(
        `reveal wzk-root wzk-${tone} relative overflow-hidden py-24 sm:py-32`,
        !bleed && "px-5 sm:px-10",
        className,
      )}
    >
      {tone === "dark" && (
        <div
          className="wzk-grain pointer-events-none absolute inset-0"
          aria-hidden
        />
      )}
      <div className={cn("relative mx-auto", inner)}>{children}</div>
    </section>
  );
}

function Title({
  code,
  title,
  align = "left",
  className,
}: {
  code: (string | false | null | undefined)[];
  title: ReactNode;
  align?: "left" | "center";
  className?: string;
}) {
  return (
    <div className={cn(align === "center" && "text-center", className)}>
      <EdgeCode
        items={code}
        className={cn("wzk-soft", align === "center" && "justify-center")}
      />
      <h2 className="w-display wzk-title wzk-break mt-5 text-[calc(clamp(2.2rem,5.4vw,4.4rem)*var(--w-scale))] leading-[1.05]">
        {title}
      </h2>
    </div>
  );
}

// ───────────────────────────── 01 The Opening Frame ─────────────────────────────

export function MonoHero(p: SectionProps) {
  const { groom, bride } = names(p);
  const s = monoStrings[p.locale];
  const city = tr(p.data.city, p.locale);
  const date = p.data.date ? dotDate(p.data.date) : null;
  return (
    <header
      id="hero"
      className="wzk-root wzk-dark relative flex min-h-[100svh] flex-col overflow-hidden"
    >
      <Frame
        data={p.data}
        src={p.data.heroImage}
        art="doorway"
        eager
        className="absolute inset-0"
      />
      <div
        className="wzk-hero-shade pointer-events-none absolute inset-0"
        aria-hidden
      />
      <div
        className="wzk-grain pointer-events-none absolute inset-0"
        aria-hidden
      />
      <EdgeCode
        items={[s.reel, "Wediza Film", date]}
        className="relative z-10 border-b border-white/20 px-5 pt-5 pb-3 text-white/80 sm:px-10"
      />
      <div
        className="wzk-hero-side pointer-events-none absolute inset-0 hidden lg:block"
        aria-hidden
      />
      <div className="relative z-10 mt-auto px-5 pb-10 text-center sm:px-10 sm:pb-14 lg:my-auto lg:w-[40%] lg:pb-0 lg:pl-[6%] lg:text-left">
        <p className="wzk-code text-white/80">{s.storyOfTwo}</p>
        <h1 className="w-display wzk-title wzk-break mt-5 leading-[0.98] text-white">
          <span
            className="block"
            style={big(bride, "clamp(2.8rem,10vw,6.4rem)")}
          >
            {bride}
          </span>
          <span className="my-2 block text-[calc(clamp(1.2rem,2.4vw,1.8rem)*var(--w-scale))] text-white/80">
            &amp;
          </span>
          <span
            className="block"
            style={big(groom, "clamp(2.8rem,10vw,6.4rem)")}
          >
            {groom}
          </span>
        </h1>
        {p.data.date && (
          <p className="mt-6 text-white/90">
            <span className="w-display text-xl sm:text-2xl">
              {longDate(p.data.date, p.locale)}
            </span>
            {city && (
              <span className="wzk-code mt-2 block text-white/75">{city}</span>
            )}
          </p>
        )}
      </div>
      <EdgeCode
        items={["35mm", "Kodak 5222 style", "Frame 001"]}
        className="relative z-10 justify-end border-t border-white/20 px-5 pt-3 pb-5 text-white/60 sm:px-10"
      />
    </header>
  );
}

// ───────────────────────────── 02 Two Different Worlds ─────────────────────────────

function Portrait({
  p,
  person,
  name,
  who,
  of,
  art,
  pos,
  frame,
  low,
}: {
  p: SectionProps;
  person: Person;
  name: string;
  who: string;
  of: string;
  art: ArtKind;
  pos: string;
  frame: string;
  low?: boolean;
}) {
  const bio = tr(person.bio, p.locale);
  const parents = tr(person.parents, p.locale);
  return (
    <article className={cn("min-w-0", low && "md:mt-40")}>
      <Frame
        data={p.data}
        src={person.photo}
        alt={name}
        art={art}
        pos={pos}
        className="aspect-[3/4]"
      />
      <EdgeCode items={[`${frame}`, who]} className="wzk-soft mt-4" />
      <h3
        className="w-display wzk-title wzk-break mt-3 leading-[1]"
        style={big(name, "clamp(2.4rem,5vw,4rem)")}
      >
        {name}
      </h3>
      {bio && (
        <p className="w-body wzk-break mt-5 max-w-md leading-[1.75] text-[var(--w-muted)]">
          {bio}
        </p>
      )}
      {parents && (
        <p className="mt-5">
          <span className="wzk-code wzk-soft block">{of}</span>
          <span className="w-display wzk-break mt-1 block text-xl">
            {parents}
          </span>
        </p>
      )}
    </article>
  );
}

export function MonoCouple(p: SectionProps) {
  const { groom, bride } = names(p);
  const s = monoStrings[p.locale];
  return (
    <Section id="couple" tone="light">
      <Title code={["02", s.worlds]} title={s.worlds} />
      <div className="mt-16 grid gap-20 md:grid-cols-2 md:gap-12 lg:gap-20">
        <Portrait
          p={p}
          person={p.data.bride}
          name={bride}
          who={s.bride}
          of={s.daughterOf}
          art="doorway"
          pos="44% 50%"
          frame="Frame A"
        />
        <Portrait
          p={p}
          person={p.data.groom}
          name={groom}
          who={s.groom}
          of={s.sonOf}
          art="hall"
          pos="56% 50%"
          frame="Frame B"
          low
        />
      </div>
    </Section>
  );
}

// ───────────────────────────── 03 The Story Between Frames ─────────────────────────────

const STRIP: { art: ArtKind; pos: string }[] = [
  { art: "doorway", pos: "50% 60%" },
  { art: "hall", pos: "50% 60%" },
  { art: "window", pos: "60% 70%" },
  { art: "stairs", pos: "50% 50%" },
];

export function MonoStory(p: SectionProps) {
  const story = tr(p.data.story, p.locale);
  const ms = p.data.storyMilestones ?? [];
  if (!story && ms.length === 0) return null;
  const s = monoStrings[p.locale];
  return (
    <Section id="story" tone="dark" bleed inner="max-w-none">
      <div className="mx-auto grid max-w-6xl gap-10 px-5 sm:px-10 md:grid-cols-12">
        <Title
          code={["03", s.between]}
          title={s.between}
          className="md:col-span-7"
        />
        {story && (
          <p className="w-body wzk-break leading-[1.8] text-white/80 md:col-span-4 md:col-start-9 md:self-end">
            {story}
          </p>
        )}
      </div>
      {ms.length > 0 && (
        <div className="mt-16">
          <FilmStrip labels={{ prev: s.prev, next: s.next }}>
            {ms.map((m, i) => {
              const label = tr(m.label, p.locale);
              const text = tr(m.text, p.locale);
              const st = STRIP[i % STRIP.length];
              return (
                <article
                  key={i}
                  data-frame
                  className="w-[min(80vw,440px)] flex-none snap-start"
                >
                  <Frame
                    data={p.data}
                    src={m.photos?.[0]}
                    art={st.art}
                    pos={st.pos}
                    className="aspect-[4/3]"
                  />
                  <EdgeCode
                    items={[`${s.frame} ${two(i + 1)}`, label]}
                    className="mt-4 text-[#A7A7A7]"
                  />
                  <h3 className="w-display wzk-title wzk-break mt-3 text-[calc(clamp(1.6rem,2.8vw,2.2rem)*var(--w-scale))] leading-[1.1] text-white">
                    {tr(m.title, p.locale)}
                  </h3>
                  {text && (
                    <p className="w-body wzk-break mt-3 leading-[1.75] text-white/75">
                      {text}
                    </p>
                  )}
                </article>
              );
            })}
          </FilmStrip>
        </div>
      )}
    </Section>
  );
}

// ───────────────────────────── 04 Countdown ─────────────────────────────

export function MonoCountdownSection(p: SectionProps) {
  if (!p.data.date) return null;
  const s = monoStrings[p.locale];
  const ceremony = p.data.events.find(
    (e) => e.kind === "ceremony" && e.startsAt,
  );
  const target = ceremony?.startsAt ?? `${p.data.date}T00:00:00+05:30`;
  return (
    <Section id="countdown" tone="light">
      <div className="grid gap-y-10 lg:grid-cols-12 lg:gap-x-8">
        <div className="lg:col-span-4">
          <Title code={["04", s.countdown]} title={s.leader} />
          <p className="wzk-code wzk-soft mt-5">
            <span aria-hidden>{dotDate(p.data.date)}</span>
            <span className="sr-only">{longDate(p.data.date, p.locale)}</span>
          </p>
        </div>
        <div className="relative lg:col-span-8">
          {/* film countdown leader: crosshair circle behind the numbers */}
          <svg
            viewBox="0 0 200 200"
            className="pointer-events-none absolute top-1/2 left-1/2 hidden size-[26rem] -translate-x-1/2 -translate-y-1/2 text-[#D8D8D8] lg:block"
            aria-hidden
            focusable="false"
          >
            <circle
              cx="100"
              cy="100"
              r="96"
              fill="none"
              stroke="currentColor"
              strokeWidth="0.6"
            />
            <circle
              cx="100"
              cy="100"
              r="80"
              fill="none"
              stroke="currentColor"
              strokeWidth="0.6"
            />
            <path
              d="M100 0v200M0 100h200"
              stroke="currentColor"
              strokeWidth="0.6"
            />
          </svg>
          <div className="relative">
            <MonoCountdown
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
      </div>
    </Section>
  );
}

// ───────────────────────────── 05 The Programme ─────────────────────────────

const SCENES: { art: ArtKind; pos: string }[] = [
  { art: "hall", pos: "50% 62%" },
  { art: "doorway", pos: "50% 70%" },
  { art: "window", pos: "60% 72%" },
  { art: "stairs", pos: "50% 55%" },
];

function Chapter({
  e,
  p,
  i,
}: {
  e: WeddingEventData;
  p: SectionProps;
  i: number;
}) {
  const s = monoStrings[p.locale];
  const d = eventDateParts(e.startsAt, p.locale);
  const end = eventDateParts(e.endsAt, p.locale);
  const maps = safeUrl(e.mapsUrl);
  const desc = tr(e.description, p.locale);
  const tagline = tr(e.tagline, p.locale);
  const flip = i % 2 === 1;
  const sc = SCENES[i % SCENES.length];
  return (
    <article className="grid items-center gap-8 md:grid-cols-12 md:gap-12">
      <Frame
        data={p.data}
        src={e.image}
        art={sc.art}
        pos={sc.pos}
        className={cn(
          "aspect-[16/9] md:col-span-7",
          flip && "md:order-2 md:col-start-6",
        )}
      />
      <div
        className={cn(
          "min-w-0 md:col-span-5",
          flip && "md:order-1 md:col-start-1",
        )}
      >
        <EdgeCode
          items={[`${s.chapter} ${roman(i + 1)}`, tagline]}
          className="text-[#A7A7A7]"
        />
        <h3 className="w-display wzk-title wzk-break mt-3 text-[calc(clamp(2.2rem,4.4vw,3.6rem)*var(--w-scale))] leading-[1] text-white">
          {tr(e.name, p.locale)}
        </h3>
        {desc && (
          <p className="w-body wzk-break mt-5 leading-[1.75] text-white/75">
            {desc}
          </p>
        )}
        <dl className="mt-7 grid grid-cols-2 gap-x-6 gap-y-5 border-t border-white/20 pt-6">
          {d && (
            <div className="min-w-0">
              <dt className="wzk-code text-[#A7A7A7]">{s.date}</dt>
              <dd className="w-body wzk-break mt-1 text-white">
                {d.weekday}
                <span className="block text-white/80">{d.date}</span>
              </dd>
            </div>
          )}
          {d && (
            <div className="min-w-0">
              <dt className="wzk-code text-[#A7A7A7]">{s.time}</dt>
              <dd className="w-body mt-1 text-white">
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
              <dt className="wzk-code text-[#A7A7A7]">{s.venue}</dt>
              <dd className="w-body wzk-break mt-1 text-white">
                {e.venue}
                {e.address && (
                  <span className="block text-sm text-white/70">
                    {e.address}
                  </span>
                )}
              </dd>
            </div>
          )}
          {e.dressCode && (
            <div className="min-w-0">
              <dt className="wzk-code text-[#A7A7A7]">{s.dressCode}</dt>
              <dd className="w-body wzk-break mt-1 text-white">
                {e.dressCode}
              </dd>
            </div>
          )}
        </dl>
        {(e.program?.length ?? 0) > 0 && (
          <ul className="mt-6">
            {e.program!.map((it, j) => (
              <li
                key={j}
                className="w-body wzk-break flex gap-4 border-t border-white/15 py-2 text-sm"
              >
                <span className="wzk-code w-24 flex-none text-white">
                  {it.time}
                </span>
                <span className="text-white/75">{tr(it.title, p.locale)}</span>
              </li>
            ))}
          </ul>
        )}
        {maps && (
          <a
            href={maps}
            target="_blank"
            rel="noopener noreferrer"
            className="wzk-link wzk-code mt-7 inline-flex min-h-11 items-center gap-2 text-white"
          >
            {s.map} <span aria-hidden>→</span>
          </a>
        )}
      </div>
    </article>
  );
}

export function MonoTimeline(p: SectionProps) {
  if (p.data.events.length === 0) return null;
  const s = monoStrings[p.locale];
  return (
    <Section id="timeline" tone="dark">
      <Title code={["05", s.programme]} title={s.programme} align="center" />
      <div className="mt-20 space-y-24 sm:space-y-32">
        {p.data.events.map((e, i) => (
          <Chapter key={e.id} e={e} p={p} i={i} />
        ))}
      </div>
    </Section>
  );
}

// ───────────────────────────── 06 The Setting ─────────────────────────────

export function MonoVenue(p: SectionProps) {
  const v = p.data.venue;
  if (!v?.name) return null;
  const s = monoStrings[p.locale];
  const maps = safeUrl(v.mapsUrl);
  const first =
    p.data.events.find((e) => e.kind === "ceremony" && e.startsAt) ??
    p.data.events.find((e) => e.startsAt);
  const d = eventDateParts(first?.startsAt ?? null, p.locale);
  const photo = p.data.events.find((e) => e.kind === "ceremony")?.image;
  return (
    <Section id="venue" tone="light">
      <div className="grid items-end gap-12 lg:grid-cols-12">
        <Frame
          data={p.data}
          src={photo}
          alt={v.name}
          art="stairs"
          pos="50% 50%"
          className="aspect-[4/5] sm:aspect-[4/3] lg:col-span-8"
        />
        <div className="min-w-0 lg:col-span-4">
          <Title code={["06", s.setting]} title={v.name} />
          {v.address && (
            <p className="w-body wzk-break mt-6 leading-[1.75] text-[var(--w-muted)]">
              {v.address}
            </p>
          )}
          {d && (
            <p className="mt-6">
              <span className="wzk-code wzk-soft block">{s.time}</span>
              <span className="w-display wzk-break mt-1 block text-xl">{`${d.weekday}, ${d.date} · ${d.time}`}</span>
            </p>
          )}
          {maps && (
            <a
              href={maps}
              target="_blank"
              rel="noopener noreferrer"
              className="wzk-code mt-9 inline-flex min-h-12 items-center gap-3 bg-[#080808] px-7 text-white transition-colors hover:bg-[#444444]"
            >
              {s.directions} <span aria-hidden>→</span>
            </a>
          )}
        </div>
      </div>
    </Section>
  );
}

// ───────────────────────────── 07 The Film Gallery ─────────────────────────────

export function MonoGallery(p: SectionProps) {
  const photos = p.data.gallery
    .map((g) => ({ src: safeUrl(g.url), alt: g.alt ?? "" }))
    .filter((g): g is { src: string; alt: string } => !!g.src)
    .slice(0, 13)
    .map((g) => ({ ...g, treatment: photoTreatment(p.data, g.src, "bw") }));
  if (photos.length === 0) return null;
  const s = monoStrings[p.locale];
  return (
    <Section id="gallery" tone="dark">
      <Title
        code={["07", s.filmGallery, `${photos.length} frames`]}
        title={s.filmGallery}
      />
      <Sprockets className="mt-12" />
      <div className="mt-6">
        <MonoGalleryGrid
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
      <Sprockets className="mt-6" />
    </Section>
  );
}

// ───────────────────────────── 08 Family Invitation ─────────────────────────────

export function MonoFamily(p: SectionProps) {
  const { groom, bride } = names(p);
  const s = monoStrings[p.locale];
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
    <Section id="family" tone="ivory" inner="max-w-3xl">
      <div className="text-center">
        <EdgeCode
          items={["08", s.familyInvite]}
          className="wzk-soft justify-center"
        />
        <span
          className="mx-auto mt-8 block h-px w-24 bg-[#080808]"
          aria-hidden
        />
        {p.data.blessing && (
          <p
            lang="sa"
            className="w-body wzk-break mx-auto mt-8 max-w-xl text-sm leading-loose whitespace-pre-line text-[var(--w-muted)]"
          >
            {p.data.blessing}
          </p>
        )}
        <p className="w-display wzk-break mx-auto mt-10 max-w-2xl text-[calc(clamp(1.3rem,2.4vw,1.7rem)*var(--w-scale))] leading-[1.7]">
          {text}
        </p>
        <p className="w-display wzk-title wzk-break mt-12 text-[calc(clamp(1.8rem,4vw,2.8rem)*var(--w-scale))] leading-[1.1]">
          {bride} <span className="text-[0.6em]">&amp;</span> {groom}
        </p>
        {cols.length > 0 && (
          <div className="mt-12 grid gap-8 border-t border-[#080808]/20 pt-10 sm:grid-cols-2">
            {cols.map((c) => (
              <div key={c.label} className="min-w-0">
                <p className="wzk-code wzk-soft">{c.label}</p>
                <p className="w-display wzk-break mt-2 text-xl">{c.parents}</p>
              </div>
            ))}
          </div>
        )}
        {fams.length > 0 && (
          <div className="mt-10 grid gap-8 border-t border-[#080808]/20 pt-10 sm:grid-cols-2">
            {fams.map((f, i) => (
              <div key={i} className="min-w-0">
                <h3 className="w-display wzk-break text-xl">
                  {tr(f.title, p.locale)}
                </h3>
                {f.members.length > 0 && (
                  <ul className="w-body wzk-break mt-3 space-y-1 text-sm text-[var(--w-muted)]">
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

// ───────────────────────────── 10 The Final Chapter ─────────────────────────────

export function MonoFooter(p: SectionProps) {
  const { groom, bride } = names(p);
  const s = monoStrings[p.locale];
  const closing = tr(p.data.closing, p.locale);
  return (
    <footer className="wzk-root wzk-dark relative overflow-hidden">
      <div className="relative h-[85svh] min-h-[480px]">
        <Frame
          data={p.data}
          src={p.data.heroImage}
          art="hall"
          pos="50% 55%"
          className="wzk-fadeout absolute inset-0"
        />
        <div
          className="wzk-footer-shade pointer-events-none absolute inset-0"
          aria-hidden
        />
        <div
          className="wzk-grain pointer-events-none absolute inset-0"
          aria-hidden
        />
      </div>
      <div className="relative -mt-40 px-5 pb-10 text-center sm:px-10">
        <EdgeCode
          items={["10", s.finalChapter]}
          className="justify-center text-white/75"
        />
        <p className="w-display wzk-title wzk-break mt-6 leading-[1] text-white">
          <span
            className="block"
            style={big(bride, "clamp(2.6rem,9vw,6.4rem)")}
          >
            {bride}
          </span>
          <span className="my-2 block text-xl text-white/75">&amp;</span>
          <span
            className="block"
            style={big(groom, "clamp(2.6rem,9vw,6.4rem)")}
          >
            {groom}
          </span>
        </p>
        {p.data.date && (
          <p className="w-display mt-6 text-xl text-white/90 sm:text-2xl">
            {longDate(p.data.date, p.locale)}
          </p>
        )}
        <span
          className="mx-auto mt-10 block h-px w-24 bg-white/40"
          aria-hidden
        />
        {p.data.blessing && (
          <p
            lang="sa"
            className="w-body wzk-break mx-auto mt-8 max-w-md text-sm leading-loose whitespace-pre-line text-white/75"
          >
            {p.data.blessing}
          </p>
        )}
        <p className="w-display mt-8 text-3xl text-white">{p.t.thankYou}</p>
        <p className="w-body wzk-break mx-auto mt-3 max-w-md leading-[1.75] text-white/80">
          {closing || p.t.thankYouLine}
        </p>
        {p.data.hashtag && (
          <p className="wzk-code mt-5 text-white/80 normal-case">
            {p.data.hashtag}
          </p>
        )}
        <p className="w-display wzk-title mt-16 text-2xl text-white">{s.fin}</p>
        <p className="w-body mt-8 text-[0.75rem] text-white/60">
          {p.t.madeWith}
        </p>
      </div>
    </footer>
  );
}
