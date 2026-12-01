import type { ReactNode } from "react";
import { ChevronDown, MapPin } from "lucide-react";
import { cn } from "@/lib/utils";
import { eventDateParts, longDate, safeUrl, tr } from "../../engine/style";
import type { Person, WeddingEventData } from "../../engine/types";
import { kankotriStrings } from "../../kankotri/strings";
import { PersonPhoto, type SectionProps } from "../shared";
import {
  ArchOutline,
  archStyle,
  Charbagh,
  EmeraldSeal,
  forest,
  InlayFlower,
  Jaali,
  Vine,
} from "./art";
import { EmeraldGalleryGrid } from "./gallery";

/**
 * "Emerald Mahal" section designs (royal-002): ivory marble with emerald inlay and thin
 * champagne-gold lines; pointed Mughal arches frame the hero, portraits and closing; events sit
 * in gold-bordered panels on a four-part garden grid. Gold is used for lines only.
 */

const names = (p: SectionProps) => ({
  groom: tr(p.data.groom.name, p.locale),
  bride: tr(p.data.bride.name, p.locale),
});

function Section({
  id,
  children,
  className,
}: {
  id: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section
      id={id}
      className={cn("reveal relative px-5 py-20 sm:py-28", className)}
    >
      {children}
    </section>
  );
}

function Title({
  label,
  title,
  light,
}: {
  label?: string;
  title: string;
  light?: boolean;
}) {
  return (
    <div className="text-center">
      {label && (
        <p
          className={light ? "w-seal-hint text-xs" : "w-label"}
          style={light ? { color: "var(--w-accent2)" } : undefined}
        >
          {label}
        </p>
      )}
      <h2
        className="w-display w-h2 mt-3"
        style={light ? undefined : { color: "var(--w-accent)" }}
      >
        {title}
      </h2>
      <Vine className="mt-5 h-5 w-40" draw />
    </div>
  );
}

// ───────────────────────────── Hero ─────────────────────────────

export function EmeraldHero(p: SectionProps) {
  const { groom, bride } = names(p);
  const city = tr(p.data.city, p.locale);
  return (
    <header
      id="hero"
      className="relative flex min-h-[100svh] flex-col items-center justify-center overflow-hidden px-4 py-14"
      style={{ background: "var(--w-accent)" }}
    >
      <Jaali className="absolute inset-0 size-full" opacity={0.1} />
      <InlayFlower className="wze-sway absolute bottom-[8%] left-[6%] hidden h-40 opacity-90 lg:block" />
      <InlayFlower className="wze-sway absolute right-[6%] bottom-[8%] hidden h-40 opacity-90 [animation-delay:-3s] lg:block" />

      <div className="relative aspect-[100/140] w-[min(86vw,420px,calc(82svh*0.714))]">
        <div
          className="absolute inset-0"
          style={{ ...archStyle(), background: "var(--w-bg)" }}
        />
        <ArchOutline
          className="absolute -inset-[2.5%] size-[105%]"
          inset={2.5}
        />
        <div className="absolute inset-x-[9%] top-[13%] bottom-[7%] flex flex-col items-center text-center">
          <EmeraldSeal
            a={groom}
            b={bride}
            className="size-16 text-xl sm:size-20 sm:text-2xl"
          />
          <p
            lang={p.locale === "en" ? "hi" : undefined}
            className="w-body mt-4 text-sm"
            style={{ color: "var(--w-line)" }}
          >
            {p.locale === "gu" ? "॥ શુભ લગ્ન ॥" : "॥ शुभ विवाह ॥"}
          </p>
          <p className="w-label mt-3">{p.t.ourWedding}</p>
          <h1
            className="w-display mt-auto mb-auto leading-[1.02] break-words"
            style={{ color: "var(--w-accent)" }}
          >
            <span className="block text-[calc(clamp(2.4rem,10vw,3.6rem)*var(--w-scale))]">
              {groom}
            </span>
            <span
              className="w-body my-2 block text-base"
              style={{ color: "var(--w-line)" }}
            >
              {p.t.and}
            </span>
            <span className="block text-[calc(clamp(2.4rem,10vw,3.6rem)*var(--w-scale))]">
              {bride}
            </span>
          </h1>
          <div
            className="h-px w-16"
            style={{ background: "var(--w-accent2)" }}
            aria-hidden
          />
          {p.data.date && (
            <p className="w-display mt-3 text-lg sm:text-xl">
              {longDate(p.data.date, p.locale)}
            </p>
          )}
          {city && <p className="w-body w-muted mt-1 text-sm">{city}</p>}
        </div>
      </div>

      <a
        href="#invitation"
        className="relative mt-8 inline-flex items-center gap-2 text-sm"
        style={{ color: "var(--w-accent2)" }}
      >
        {p.t.scrollDown} <ChevronDown className="size-4" aria-hidden />
      </a>
    </header>
  );
}

// ───────────────────────────── Invitation message ─────────────────────────────

export function EmeraldInvitation(p: SectionProps) {
  const { groom, bride } = names(p);
  const k = kankotriStrings[p.locale];
  const text =
    tr(p.data.invitation, p.locale) ||
    k.defaultInvitation.replace("{groom}", groom).replace("{bride}", bride);
  const families = p.data.families
    .map((f) => tr(f.title, p.locale))
    .filter(Boolean);
  return (
    <Section id="invitation">
      <div className="mx-auto max-w-2xl border border-[var(--w-accent2)] p-2">
        <div className="w-surface relative border border-[var(--w-line)] px-6 py-14 text-center sm:px-14">
          {[
            "top-3 left-3",
            "top-3 right-3",
            "bottom-3 left-3 rotate-180",
            "bottom-3 right-3 rotate-180",
          ].map((pos) => (
            <InlayFlower key={pos} className={cn("absolute h-10", pos)} />
          ))}
          {p.data.blessing && (
            <p
              lang="sa"
              className="w-body text-[1.05rem] leading-loose whitespace-pre-line"
              style={{ color: "var(--w-accent)" }}
            >
              {p.data.blessing}
            </p>
          )}
          <p className="w-label mt-6">{p.t.theInvitation}</p>
          <p className="w-body mt-5 text-[1.12rem] leading-[1.9]">{text}</p>
          <Vine className="mt-8 h-5 w-36" draw />
          <p
            className="w-display mt-8 text-[calc(clamp(1.9rem,6vw,2.6rem)*var(--w-scale))]"
            style={{ color: "var(--w-accent)" }}
          >
            {groom}{" "}
            <span
              className="w-body text-[0.5em]"
              style={{ color: "var(--w-line)" }}
            >
              {p.t.and}
            </span>{" "}
            {bride}
          </p>
          {families.length > 0 && (
            <>
              <p className="w-label mt-8">{p.t.family}</p>
              <p className="w-display mt-2 text-xl">{families.join(" · ")}</p>
            </>
          )}
        </div>
      </div>
    </Section>
  );
}

// ───────────────────────────── Couple ─────────────────────────────

function Portrait({
  p,
  who,
  person,
  name,
  of,
}: {
  p: SectionProps;
  who: string;
  person: Person;
  name: string;
  of: string;
}) {
  const parents = tr(person.parents, p.locale);
  const bio = tr(person.bio, p.locale);
  return (
    <article className="flex flex-col items-center text-center">
      <div className="relative aspect-[100/140] w-[min(70vw,260px)]">
        <div className="absolute inset-0" style={archStyle()}>
          <PersonPhoto
            src={safeUrl(person.photo)}
            name={name}
            className="size-full"
          />
        </div>
        <ArchOutline className="absolute -inset-[4%] size-[108%]" inset={3} />
      </div>
      <p className="w-label mt-7">{who}</p>
      <h3
        className="w-display mt-2 text-[calc(clamp(2rem,5vw,2.6rem)*var(--w-scale))]"
        style={{ color: "var(--w-accent)" }}
      >
        {name}
      </h3>
      {bio && <p className="w-body w-muted mt-2 max-w-xs">{bio}</p>}
      {parents && (
        <p className="w-body mt-3 text-sm">
          <span className="w-muted">{of} </span>
          {parents}
        </p>
      )}
    </article>
  );
}

export function EmeraldCouple(p: SectionProps) {
  const { groom, bride } = names(p);
  return (
    <Section id="couple">
      <div className="mx-auto max-w-5xl">
        <Title label={p.t.welcome} title={`${groom} ${p.t.and} ${bride}`} />
        <div className="mt-14 grid items-center gap-14 sm:grid-cols-[1fr_auto_1fr] sm:gap-6">
          <Portrait
            p={p}
            who={p.t.groom}
            person={p.data.groom}
            name={groom}
            of={p.t.sonOf}
          />
          <InlayFlower className="wze-sway mx-auto hidden h-24 sm:block" />
          <Portrait
            p={p}
            who={p.t.bride}
            person={p.data.bride}
            name={bride}
            of={p.t.daughterOf}
          />
        </div>
      </div>
    </Section>
  );
}

// ───────────────────────────── Story ─────────────────────────────

export function EmeraldStory(p: SectionProps) {
  const story = tr(p.data.story, p.locale);
  const ms = p.data.storyMilestones ?? [];
  if (!story && ms.length === 0) return null;
  return (
    <Section id="story" className="overflow-hidden">
      <div
        className="absolute inset-0"
        style={{ background: forest }}
        aria-hidden
      />
      <Jaali className="absolute inset-0 size-full" opacity={0.08} />
      <div
        className="relative mx-auto max-w-4xl"
        style={{ color: "var(--w-bg)" }}
      >
        <Title label={p.t.ourStory} title={p.t.milestones} light />
        {story && (
          <p className="w-display mx-auto mt-10 max-w-2xl text-center text-[calc(clamp(1.35rem,3.4vw,1.9rem)*var(--w-scale))] leading-relaxed">
            “{story}”
          </p>
        )}
        {ms.length > 0 && (
          <ol className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {ms.map((m, i) => (
              <li
                key={i}
                className="relative border border-[color-mix(in_oklab,var(--w-accent2)_70%,transparent)] px-6 pt-10 pb-8 text-center"
                style={{ borderRadius: "999px 999px 0 0" }}
              >
                {tr(m.label, p.locale) && (
                  <p
                    className="w-body text-xs"
                    style={{ color: "var(--w-accent2)" }}
                  >
                    {tr(m.label, p.locale)}
                  </p>
                )}
                <h3 className="w-display mt-2 text-2xl leading-tight">
                  {tr(m.title, p.locale)}
                </h3>
                {tr(m.text, p.locale) && (
                  <p className="w-body mt-3 text-[0.98rem] leading-relaxed opacity-90">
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

// ───────────────────────────── Events: the garden grid ─────────────────────────────

function EventPanel({ e, p }: { e: WeddingEventData; p: SectionProps }) {
  const d = eventDateParts(e.startsAt, p.locale);
  const end = eventDateParts(e.endsAt, p.locale);
  const maps = safeUrl(e.mapsUrl);
  const desc = tr(e.description, p.locale);
  const tagline = tr(e.tagline, p.locale);
  return (
    <article className="w-surface group relative border border-[var(--w-accent2)] p-1.5 transition-transform duration-500 hover:-translate-y-1">
      <div className="h-full border border-[var(--w-line)]">
        <div
          className="relative flex items-center gap-4 px-6 py-5"
          style={{ background: forest, color: "var(--w-bg)" }}
        >
          <InlayFlower className="h-12 shrink-0" />
          <div className="min-w-0">
            {tagline && (
              <p
                className="w-body text-xs"
                style={{ color: "var(--w-accent2)" }}
              >
                {tagline}
              </p>
            )}
            <h3 className="w-display text-[calc(1.8rem*var(--w-scale))] leading-tight">
              {tr(e.name, p.locale)}
            </h3>
          </div>
        </div>
        <div className="px-6 py-6">
          {d && (
            <p className="w-body text-[1.02rem] font-medium">
              {d.weekday}, {d.date}
              <span className="w-muted font-normal">
                {" "}
                · {d.time}
                {end ? ` – ${end.time}` : ""}
              </span>
            </p>
          )}
          {desc && (
            <p className="w-body w-muted mt-3 leading-relaxed">{desc}</p>
          )}
          {(e.program?.length ?? 0) > 0 && (
            <ul className="mt-4 space-y-1.5 border-l border-[var(--w-accent2)] pl-4">
              {e.program!.map((it, j) => (
                <li key={j} className="w-body text-sm">
                  <span className="font-medium">{it.time}</span>{" "}
                  <span className="w-muted">· {tr(it.title, p.locale)}</span>
                </li>
              ))}
            </ul>
          )}
          {e.venue && (
            <div className="mt-5">
              <p className="w-label">{p.t.where}</p>
              <p className="w-display mt-1 text-lg">{e.venue}</p>
              {e.address && (
                <p className="w-body w-muted text-sm">{e.address}</p>
              )}
            </div>
          )}
          {e.dressCode && (
            <p className="w-body mt-3 text-sm">
              <span className="w-label mr-2">{p.t.dressCode}</span>
              {e.dressCode}
            </p>
          )}
          {maps && (
            <a
              href={maps}
              target="_blank"
              rel="noopener noreferrer"
              className="w-btn mt-5 px-5"
            >
              <MapPin className="size-4" aria-hidden /> {p.t.directions}
            </a>
          )}
        </div>
      </div>
    </article>
  );
}

export function EmeraldTimeline(p: SectionProps) {
  if (p.data.events.length === 0) return null;
  return (
    <Section id="timeline">
      <div className="mx-auto max-w-5xl">
        <Title label={p.t.gardenEvents} title={p.t.events} />
        <div className="relative mt-14 grid gap-6 sm:grid-cols-2 lg:gap-8">
          {/* The garden's crossing water channels behind the panels (desktop) */}
          <div
            className="pointer-events-none absolute inset-y-6 left-1/2 hidden w-px sm:block"
            style={{ background: "var(--w-accent2)" }}
            aria-hidden
          />
          {p.data.events.map((e, i) => (
            <div
              key={e.id}
              className={cn(
                "relative",
                p.data.events.length % 2 === 1 &&
                  i === p.data.events.length - 1 &&
                  "sm:col-span-2 sm:mx-auto sm:w-1/2",
              )}
            >
              <EventPanel e={e} p={p} />
            </div>
          ))}
        </div>
      </div>
    </Section>
  );
}

// ───────────────────────────── Venue ─────────────────────────────

export function EmeraldVenue(p: SectionProps) {
  const v = p.data.venue;
  if (!v?.name) return null;
  const maps = safeUrl(v.mapsUrl);
  return (
    <Section id="venue">
      <div className="mx-auto grid max-w-5xl items-center gap-12 lg:grid-cols-2 lg:gap-16">
        <div className="relative mx-auto w-[min(84vw,420px)]">
          <Charbagh className="block w-full" />
        </div>
        <div className="text-center lg:text-left">
          <p className="w-label">{p.t.venue}</p>
          <h2
            className="w-display w-h2 mt-3"
            style={{ color: "var(--w-accent)" }}
          >
            {v.name}
          </h2>
          <div
            className="mx-auto mt-5 h-px w-16 lg:mx-0"
            style={{ background: "var(--w-accent2)" }}
            aria-hidden
          />
          {v.address && (
            <p className="w-body w-muted mt-5 text-lg">{v.address}</p>
          )}
          {maps && (
            <a
              href={maps}
              target="_blank"
              rel="noopener noreferrer"
              className="w-btn w-btn-solid mt-8 px-6"
            >
              <MapPin className="size-4" aria-hidden /> {p.t.directions}
            </a>
          )}
        </div>
      </div>
    </Section>
  );
}

// ───────────────────────────── Gallery ─────────────────────────────

export function EmeraldGallery(p: SectionProps) {
  const photos = p.data.gallery
    .map((g) => ({ src: safeUrl(g.url), alt: g.alt ?? "" }))
    .filter((g): g is { src: string; alt: string } => !!g.src)
    .slice(0, 12);
  if (photos.length === 0) return null;
  return (
    <Section id="gallery">
      <div className="mx-auto max-w-5xl">
        <Title title={p.t.momentsTitle} />
        <div className="mt-12">
          <EmeraldGalleryGrid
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
      </div>
    </Section>
  );
}

// ───────────────────────────── Footer ─────────────────────────────

export function EmeraldFooter(p: SectionProps) {
  const { groom, bride } = names(p);
  const closing = tr(p.data.closing, p.locale);
  return (
    <footer
      className="relative overflow-hidden px-6 pt-20 pb-28 text-center"
      style={{ background: "var(--w-accent)", color: "var(--w-bg)" }}
    >
      <Jaali className="absolute inset-0 size-full" opacity={0.08} />
      <div className="relative mx-auto aspect-[100/140] w-[min(80vw,340px)]">
        <ArchOutline className="absolute inset-0 size-full" inset={3} draw />
        <div className="absolute inset-x-[10%] top-[16%] bottom-[10%] flex flex-col items-center">
          <EmeraldSeal a={groom} b={bride} className="size-16 text-xl" />
          <p className="w-display mt-6 text-2xl">{p.t.thankYou}</p>
          <p className="w-body mt-2 text-sm opacity-90">
            {closing || p.t.thankYouLine}
          </p>
          <p className="w-display mt-auto text-[calc(clamp(2rem,7vw,2.8rem)*var(--w-scale))] leading-tight">
            {groom}
            <span
              className="w-body mx-2 text-[0.45em]"
              style={{ color: "var(--w-accent2)" }}
            >
              {p.t.and}
            </span>
            {bride}
          </p>
          {p.data.date && (
            <p
              className="w-body mt-2 text-sm"
              style={{ color: "var(--w-accent2)" }}
            >
              {longDate(p.data.date, p.locale)}
            </p>
          )}
        </div>
      </div>
      {p.data.hashtag && (
        <p className="relative mt-8 text-sm opacity-90">{p.data.hashtag}</p>
      )}
      <p className="relative mt-6 text-[0.75rem] opacity-80">{p.t.madeWith}</p>
    </footer>
  );
}
