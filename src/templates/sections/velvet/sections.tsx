import type { ReactNode } from "react";
import { ChevronDown, MapPin } from "lucide-react";
import { cn } from "@/lib/utils";
import { eventDateParts, longDate, safeUrl, tr } from "../../engine/style";
import type { Person, WeddingEventData } from "../../engine/types";
import { kankotriStrings } from "../../kankotri/strings";
import { PersonPhoto, type SectionProps } from "../shared";
import { Cartouche, CrestSeal, Divider, DropCap, FloralSpray, FoilFrame, initial, MonogramMedal, Rosette } from "./art";
import { VelvetCountdown } from "./countdown";
import { VelvetGalleryGrid } from "./gallery";
import { velvetStrings } from "./strings";

/**
 * "Velvet Maharaja" section designs (royal-005): an heirloom invitation box. Sections alternate
 * burgundy velvet (hero, couple, events, closing) and warm parchment; antique gold is used for
 * linework, and for small text only as a darkened ink (parchment) or pale foil (velvet).
 */

const names = (p: SectionProps) => ({ groom: tr(p.data.groom.name, p.locale), bride: tr(p.data.bride.name, p.locale) });
const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII"];

function Section({ id, dark, children, className }: { id: string; dark?: boolean; children: ReactNode; className?: string }) {
  return (
    <section id={id} className={cn("wzv-sec reveal relative overflow-hidden px-5 py-20 sm:py-28", dark ? "wzv-dark wzv-velvet" : "wzv-parchment", className)}>
      {children}
    </section>
  );
}

function Title({ label, title, className }: { label?: string; title: string; className?: string }) {
  return (
    <div className={cn("text-center", className)}>
      {label && <p className="wzv-label">{label}</p>}
      <h2 className="wzv-heading w-h2 mt-3">{title}</h2>
      <Divider className="mt-5" />
    </div>
  );
}

// ───────────────────────────── Hero: the box lid ─────────────────────────────

export function VelvetHero(p: SectionProps) {
  const { groom, bride } = names(p);
  const city = tr(p.data.city, p.locale);
  const v = velvetStrings(p.locale);
  return (
    <header id="hero" className="wzv-sec wzv-dark wzv-velvet relative flex min-h-[100svh] items-center overflow-hidden px-4 py-16 sm:px-8">
      <div className="relative mx-auto grid w-full max-w-6xl items-center gap-8 lg:grid-cols-[2fr_1fr]">
        {/* Cover plate */}
        <div className="relative order-2 px-7 py-14 sm:px-14 sm:py-20 lg:order-1">
          <FoilFrame className="inset-0" />
          <p className="wzv-label">{p.t.ourWedding}</p>
          <h1 className="w-display mt-6 break-words text-[calc(clamp(3rem,11vw,6.2rem)*var(--w-scale))] leading-[0.98]">
            <span className="block">{groom}</span>
            <span className="w-script my-1 block pl-[12%] text-[0.55em]" style={{ color: "var(--wzv-gold-hi)" }}>
              {p.t.and}
            </span>
            <span className="block pl-[6%]">{bride}</span>
          </h1>
          <div className="mt-8 flex items-center gap-4">
            <span className="h-px w-14 bg-[var(--w-line)]" aria-hidden />
            {p.data.date && <p className="wzv-heading text-xl sm:text-2xl">{longDate(p.data.date, p.locale)}</p>}
          </div>
          {city && <p className="w-body w-muted mt-2">{city}</p>}
          <p className="w-body mt-6 max-w-md text-[1.02rem] leading-relaxed opacity-95">{v.invited}</p>
        </div>
        {/* Off-axis monogram with a vertical label */}
        <div className="order-1 flex items-center justify-center gap-5 lg:order-2 lg:flex-col">
          <MonogramMedal a={groom} b={bride} className="size-32 text-4xl sm:size-44 sm:text-5xl lg:size-56 lg:text-6xl" />
          <p className="wzv-label hidden lg:block lg:[writing-mode:vertical-rl]">{p.data.date ? longDate(p.data.date, p.locale) : p.t.saveTheDate}</p>
          <FloralSpray className="hidden h-40 lg:block" />
        </div>
      </div>
      <a href="#welcome" className="wzv-label absolute bottom-5 left-1/2 inline-flex -translate-x-1/2 items-center gap-2">
        {p.t.scrollDown} <ChevronDown className="size-4" aria-hidden />
      </a>
    </header>
  );
}

// ───────────────────────────── Royal welcome: letterpress page ─────────────────────────────

export function VelvetWelcome(p: SectionProps) {
  const { groom, bride } = names(p);
  const v = velvetStrings(p.locale);
  const k = kankotriStrings[p.locale];
  const text = tr(p.data.welcome, p.locale) || tr(p.data.invitation, p.locale) || k.defaultInvitation.replace("{groom}", groom).replace("{bride}", bride);
  const families = p.data.families.map((f) => tr(f.title, p.locale)).filter(Boolean);
  const first = Array.from(text)[0] ?? "";
  const latin = /[A-Za-z]/.test(first);
  return (
    <Section id="welcome">
      <div className="relative mx-auto max-w-2xl bg-[var(--w-surface)] px-6 py-14 shadow-[0_20px_50px_-30px_rgb(0_0_0/0.45)] sm:px-14">
        <FoilFrame className="inset-3" corner="size-10 sm:size-14" />
        {p.data.blessing && (
          <p lang="sa" className="w-body text-center leading-loose whitespace-pre-line" style={{ color: "var(--w-accent)" }}>
            {p.data.blessing}
          </p>
        )}
        <Title label={v.royalWelcome} title={p.t.invite} className="mt-6" />
        <p className="w-body mt-8 text-[1.08rem] leading-[1.9]">
          {latin && <DropCap letter={first} />}
          {latin ? text.slice(first.length) : text}
        </p>
        <div className="clear-both mt-10 text-center">
          <p className="w-display text-[calc(clamp(1.9rem,6vw,2.6rem)*var(--w-scale))]" style={{ color: "var(--w-accent)" }}>
            {groom} <span className="w-script text-[0.6em]" style={{ color: "var(--wzv-gold-ink)" }}>{p.t.and}</span> {bride}
          </p>
          {p.data.date && (
            <div className="relative mx-auto mt-6 grid h-11 w-[min(100%,300px)] place-items-center">
              <Cartouche className="absolute inset-0 size-full" />
              <span className="wzv-dark relative text-sm">{longDate(p.data.date, p.locale)}</span>
            </div>
          )}
          {families.length > 0 && (
            <>
              <p className="wzv-label mt-8">{p.t.withFamilies}</p>
              <p className="wzv-heading mt-2 text-xl">{families.join(" · ")}</p>
            </>
          )}
        </div>
      </div>
    </Section>
  );
}

// ───────────────────────────── Couple: engraved cameos ─────────────────────────────

function Cameo({ p, who, person, name, of, flip }: { p: SectionProps; who: string; person: Person; name: string; of: string; flip?: boolean }) {
  const parents = tr(person.parents, p.locale);
  const bio = tr(person.bio, p.locale);
  return (
    <article className={cn("flex flex-col items-center gap-6 text-center sm:flex-row sm:text-left", flip && "sm:flex-row-reverse sm:text-right")}>
      <div className="relative aspect-[3/4] w-[min(62vw,230px)] shrink-0">
        <div className="absolute inset-[7%] overflow-hidden rounded-[50%]">
          {person.photo ? <PersonPhoto src={safeUrl(person.photo)} name={name} className="size-full" /> : (
            <div className="w-display grid size-full place-items-center bg-[var(--w-accent)] text-6xl" style={{ color: "var(--wzv-gold-hi)" }} aria-hidden>
              {initial(name)}
            </div>
          )}
        </div>
        <svg viewBox="0 0 100 133" className="absolute inset-0 size-full text-[var(--w-line)]" aria-hidden>
          <ellipse cx="50" cy="66.5" rx="48" ry="64" fill="none" stroke="currentColor" strokeWidth="1" />
          <ellipse cx="50" cy="66.5" rx="45" ry="61" fill="none" stroke="currentColor" strokeWidth="0.4" strokeDasharray="1 1.6" />
          <path d="M44 2l6-2 6 2M44 131l6 2 6-2" fill="none" stroke="currentColor" strokeWidth="1" />
        </svg>
      </div>
      <div className="max-w-sm">
        <p className="wzv-label">{who}</p>
        <h3 className="w-display mt-2 text-[calc(clamp(2.2rem,5vw,3rem)*var(--w-scale))] leading-tight">{name}</h3>
        {bio && <p className="w-body w-muted mt-3 leading-relaxed">{bio}</p>}
        {parents && (
          <p className="w-body mt-3 text-sm">
            <span className="w-muted">{of} </span>
            {parents}
          </p>
        )}
      </div>
    </article>
  );
}

export function VelvetCouple(p: SectionProps) {
  const { groom, bride } = names(p);
  return (
    <Section id="couple" dark>
      <div className="mx-auto max-w-4xl">
        <Title label={p.t.welcome} title={`${groom} ${p.t.and} ${bride}`} />
        <div className="mt-14 space-y-14">
          <Cameo p={p} who={p.t.groom} person={p.data.groom} name={groom} of={p.t.sonOf} />
          <Divider />
          <Cameo p={p} who={p.t.bride} person={p.data.bride} name={bride} of={p.t.daughterOf} flip />
        </div>
      </div>
    </Section>
  );
}

// ───────────────────────────── Story: the ledger ─────────────────────────────

export function VelvetStory(p: SectionProps) {
  const story = tr(p.data.story, p.locale);
  const ms = p.data.storyMilestones ?? [];
  if (!story && ms.length === 0) return null;
  const v = velvetStrings(p.locale);
  return (
    <Section id="story">
      <div className="mx-auto max-w-3xl">
        <Title label={v.heirloom} title={p.t.ourStory} />
        {story && <p className="w-display mx-auto mt-10 max-w-2xl text-center text-[calc(clamp(1.3rem,3.2vw,1.8rem)*var(--w-scale))] leading-relaxed">“{story}”</p>}
        {ms.length > 0 && (
          <ol className="relative mt-14 space-y-10 border-l border-dotted border-[var(--w-line)] pl-10 sm:ml-[18%]">
            {ms.map((m, i) => (
              <li key={i} className="relative">
                <span className="wzv-heading absolute top-0 -left-10 grid size-9 -translate-x-1/2 place-items-center rounded-full border border-[var(--w-line)] bg-[var(--w-surface)] text-sm" style={{ color: "var(--w-accent)" }} aria-hidden>
                  {ROMAN[i] ?? i + 1}
                </span>
                {tr(m.label, p.locale) && <p className="wzv-label">{tr(m.label, p.locale)}</p>}
                <h3 className="wzv-heading mt-1 text-2xl" style={{ color: "var(--w-accent)" }}>{tr(m.title, p.locale)}</h3>
                {tr(m.text, p.locale) && <p className="w-body w-muted mt-2 leading-relaxed">{tr(m.text, p.locale)}</p>}
              </li>
            ))}
          </ol>
        )}
      </div>
    </Section>
  );
}

// ───────────────────────────── Countdown: coin medallions ─────────────────────────────

export function VelvetCountdownSection(p: SectionProps) {
  const ceremony = p.data.events.find((e) => e.kind === "ceremony" && e.startsAt)?.startsAt ?? (p.data.date ? `${p.data.date}T00:00:00+05:30` : null);
  if (!ceremony) return null;
  const v = velvetStrings(p.locale);
  return (
    <Section id="countdown">
      <Title label={p.t.saveTheDate} title={v.countdownTitle} />
      {p.data.date && <p className="wzv-heading mt-4 text-center text-xl">{longDate(p.data.date, p.locale)}</p>}
      <div className="mt-12">
        <VelvetCountdown target={ceremony} labels={{ days: p.t.days, hours: p.t.hours, minutes: p.t.minutes, seconds: p.t.seconds, married: p.t.married }} />
      </div>
    </Section>
  );
}

// ───────────────────────────── Events: dance-card plates ─────────────────────────────

function EventPlate({ e, p, i }: { e: WeddingEventData; p: SectionProps; i: number }) {
  const d = eventDateParts(e.startsAt, p.locale);
  const end = eventDateParts(e.endsAt, p.locale);
  const maps = safeUrl(e.mapsUrl);
  const img = safeUrl(e.image);
  const desc = tr(e.description, p.locale);
  const tagline = tr(e.tagline, p.locale);
  return (
    <article className="relative">
      {/* Tassel */}
      <svg viewBox="0 0 20 40" className="absolute -top-8 left-1/2 h-10 w-5 -translate-x-1/2 text-[var(--w-line)]" aria-hidden>
        <path d="M10 0v14M6 14h8l-2 4h-4zM7 18l-2 20M10 18v22M13 18l2 20" fill="none" stroke="currentColor" strokeWidth="0.8" />
      </svg>
      <div className="wzv-deckle bg-[var(--w-surface)] px-6 pt-10 pb-8 text-center sm:px-8">
        <div className="relative">
          <div className="relative mx-auto -mt-2 grid h-11 w-[min(100%,280px)] place-items-center">
            <Cartouche className="absolute inset-0 size-full" />
            <span className="wzv-label relative" style={{ color: "var(--wzv-gold-hi)" }}>
              {tagline || ROMAN[i] || String(i + 1)}
            </span>
          </div>
          {img && (
            // eslint-disable-next-line @next/next/no-img-element -- storage URL; optimised at upload time
            <img src={img} alt="" loading="lazy" decoding="async" className="mx-auto mt-6 aspect-[4/3] w-40 rounded-[50%] border border-[var(--w-line)] object-cover p-1" />
          )}
          <h3 className="w-display mt-5 text-[calc(2.1rem*var(--w-scale))] leading-tight" style={{ color: "var(--w-accent)" }}>{tr(e.name, p.locale)}</h3>
          {d && (
            <p className="w-body mt-3 font-medium">
              {d.weekday}, {d.date}
              <span className="w-muted font-normal"> · {d.time}{end ? ` – ${end.time}` : ""}</span>
            </p>
          )}
          <Divider className="mt-4 w-32" />
          {desc && <p className="w-body w-muted mt-4 leading-relaxed">{desc}</p>}
          {(e.program?.length ?? 0) > 0 && (
            <ul className="mx-auto mt-4 max-w-xs space-y-1 text-left">
              {e.program!.map((it, j) => (
                <li key={j} className="w-body flex gap-3 border-b border-dotted border-[var(--w-line)] pb-1 text-sm">
                  <span className="font-medium">{it.time}</span>
                  <span className="w-muted">{tr(it.title, p.locale)}</span>
                </li>
              ))}
            </ul>
          )}
          {e.venue && (
            <div className="mt-5">
              <p className="wzv-label">{p.t.where}</p>
              <p className="wzv-heading mt-1 text-lg">{e.venue}</p>
              {e.address && <p className="w-body w-muted text-sm">{e.address}</p>}
            </div>
          )}
          {e.dressCode && (
            <p className="w-body mt-3 text-sm">
              <span className="wzv-label mr-2">{p.t.dressCode}</span>
              {e.dressCode}
            </p>
          )}
          {maps && (
            <a href={maps} target="_blank" rel="noopener noreferrer" className="w-btn mt-5 px-5">
              <MapPin className="size-4" aria-hidden /> {p.t.directions}
            </a>
          )}
        </div>
      </div>
    </article>
  );
}

export function VelvetTimeline(p: SectionProps) {
  if (p.data.events.length === 0) return null;
  const v = velvetStrings(p.locale);
  return (
    <Section id="timeline" dark>
      <div className="mx-auto max-w-5xl">
        <Title label={v.royalEvents} title={p.t.events} />
        {/* Plates sit on parchment, so restore the light-section tokens inside them. */}
        <div className="wzv-light mt-20 grid gap-x-8 gap-y-16 sm:grid-cols-2">
          {p.data.events.map((e, i) => (
            <div key={e.id} className={cn(i % 2 === 1 && "sm:mt-16")}>
              <EventPlate e={e} p={p} i={i} />
            </div>
          ))}
        </div>
      </div>
    </Section>
  );
}

// ───────────────────────────── Venue: engraved map plate ─────────────────────────────

export function VelvetVenue(p: SectionProps) {
  const venue = p.data.venue;
  if (!venue?.name) return null;
  const maps = safeUrl(venue.mapsUrl);
  const v = velvetStrings(p.locale);
  return (
    <Section id="venue">
      <div className="mx-auto grid max-w-5xl items-center gap-12 lg:grid-cols-2">
        <div className="relative mx-auto aspect-square w-[min(80vw,380px)] text-[var(--w-line)]" aria-hidden>
          <Rosette className="absolute inset-0 size-full opacity-60" />
          <svg viewBox="0 0 100 100" className="absolute inset-[18%] size-[64%]">
            <g fill="none" stroke="currentColor" strokeWidth="0.6">
              <path d="M10 82h80M18 82V48h64v34M26 48V36h48v12M40 36c0-10 4-16 10-18 6 2 10 8 10 18M50 12v6" />
              <path d="M30 82V62a6 6 0 0 1 12 0v20M58 82V62a6 6 0 0 1 12 0v20M46 82V58a4 4 0 0 1 8 0v24" />
              <path d="M18 48c0-6 4-8 4-12M82 48c0-6-4-8-4-12" />
            </g>
          </svg>
          <MapPin className="absolute top-[14%] left-1/2 size-6 -translate-x-1/2" style={{ color: "var(--w-accent)" }} />
        </div>
        <div className="text-center lg:text-left">
          <p className="wzv-label">{v.palace}</p>
          <h2 className="wzv-heading w-h2 mt-3" style={{ color: "var(--w-accent)" }}>{venue.name}</h2>
          <Divider className="mt-5 lg:mx-0" />
          {venue.address && <p className="w-body w-muted mt-5 text-lg">{venue.address}</p>}
          {maps && (
            <a href={maps} target="_blank" rel="noopener noreferrer" className="w-btn w-btn-solid mt-8 px-6">
              <MapPin className="size-4" aria-hidden /> {p.t.directions}
            </a>
          )}
        </div>
      </div>
    </Section>
  );
}

// ───────────────────────────── Gallery ─────────────────────────────

export function VelvetGallery(p: SectionProps) {
  const photos = p.data.gallery
    .map((g) => ({ src: safeUrl(g.url), alt: g.alt ?? "" }))
    .filter((g): g is { src: string; alt: string } => !!g.src)
    .slice(0, 12);
  if (photos.length === 0) return null;
  return (
    <Section id="gallery">
      <div className="mx-auto max-w-5xl">
        <Title label={p.t.gallery} title={p.t.momentsTitle} />
        <div className="mt-12">
          <VelvetGalleryGrid photos={photos} labels={{ open: p.t.openPhoto, close: p.t.closePhoto, prev: p.t.prevPhoto, next: p.t.nextPhoto, of: p.t.photoOf }} />
        </div>
      </div>
    </Section>
  );
}

// ───────────────────────────── Family: facing pages ─────────────────────────────

export function VelvetFamily(p: SectionProps) {
  const fams = p.data.families.filter((f) => tr(f.title, p.locale) || f.members.length > 0);
  if (fams.length === 0) return null;
  const v = velvetStrings(p.locale);
  return (
    <Section id="family">
      <div className="mx-auto max-w-5xl">
        <Title label={p.t.family} title={v.ourFamilies} />
        <div className="relative mt-12 grid bg-[var(--w-surface)] shadow-[0_20px_50px_-30px_rgb(0_0_0/0.45)] sm:grid-cols-2">
          <FoilFrame className="inset-3" corner="size-10" />
          {fams.map((f, i) => (
            <div key={i} className={cn("relative px-8 py-12 text-center sm:px-12", i > 0 && "border-t border-[var(--w-line)] sm:border-t-0 sm:border-l")}>
              <h3 className="wzv-heading text-2xl" style={{ color: "var(--w-accent)" }}>{tr(f.title, p.locale)}</h3>
              <Divider className="mt-3 w-32" />
              <ul className="w-body mt-5 space-y-1.5">
                {f.members.map((m, j) => (
                  <li key={j}>{m}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </Section>
  );
}

// ───────────────────────────── Closing ─────────────────────────────

export function VelvetFooter(p: SectionProps) {
  const { groom, bride } = names(p);
  const closing = tr(p.data.closing, p.locale);
  const v = velvetStrings(p.locale);
  return (
    <footer className="wzv-sec wzv-dark wzv-velvet relative overflow-hidden px-6 pt-20 pb-28 text-center">
      <div className="relative mx-auto max-w-md px-8 py-14">
        <FoilFrame className="inset-0" corner="size-12" />
        <CrestSeal a={groom} b={bride} className="mx-auto size-24" />
        <p className="wzv-heading mt-6 text-3xl">{p.t.thankYou}</p>
        <p className="w-body mt-2 opacity-95">{closing || p.t.thankYouLine}</p>
        <Divider className="mt-6" />
        <p className="w-display mt-6 text-[calc(clamp(2rem,7vw,2.8rem)*var(--w-scale))] leading-tight">
          {groom} <span className="w-script text-[0.6em]" style={{ color: "var(--wzv-gold-hi)" }}>{p.t.and}</span> {bride}
        </p>
        {p.data.date && <p className="wzv-label mt-3">{longDate(p.data.date, p.locale)}</p>}
        <p className="wzv-label mt-6">{v.finalLine}</p>
      </div>
      {p.data.hashtag && <p className="relative mt-8 text-sm opacity-95">{p.data.hashtag}</p>}
      <p className="relative mt-6 text-[0.75rem] opacity-85">{p.t.madeWith}</p>
    </footer>
  );
}
