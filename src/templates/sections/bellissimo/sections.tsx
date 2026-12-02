import type { ReactNode } from "react";
import { Heart, MapPin, MessageCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import { eventDateParts, longDate, safeUrl, tr } from "../../engine/style";
import { CountdownClock } from "../countdown-clock";
import { ScratchCard } from "../scratch-card";
import { PersonPhoto, type SectionProps } from "../shared";
import { bellissimoStrings, weekdayDate } from "./strings";

const ART = "/templates/bellissimo";

/** Gold foil bars on the first and last edge of the lilac sections. */
function GoldBars() {
  return (
    <>
      <span className="wzb-bar top-0" aria-hidden />
      <span className="wzb-bar bottom-0" aria-hidden />
    </>
  );
}

function Shell({
  id,
  children,
  className,
  tone = "dark",
  narrow = false,
}: {
  id: string;
  children: ReactNode;
  className?: string;
  tone?: "dark" | "deep" | "light";
  narrow?: boolean;
}) {
  return (
    <section
      id={id}
      className={cn(
        "reveal wzb-root wzb-section relative overflow-hidden",
        tone === "light" ? "wzb-light" : tone === "deep" ? "wzb-deep" : "wzb-dark",
        className,
      )}
    >
      {tone === "light" ? <GoldBars /> : <div className="wzb-floral" aria-hidden />}
      <div
        className={cn(
          "relative z-[2] mx-auto w-full",
          narrow ? "max-w-[600px]" : "max-w-[900px]",
        )}
      >
        {children}
      </div>
    </section>
  );
}

function Heading({ kicker, title }: { kicker: string; title: ReactNode }) {
  return (
    <div className="text-center">
      <p className="wzb-kicker">{kicker}</p>
      <h2 className="w-display wzb-h2 mt-3">{title}</h2>
    </div>
  );
}

function Divider({ className }: { className?: string }) {
  return (
    <div className={cn("wzb-divider", className)} aria-hidden>
      <span />
    </div>
  );
}

/** Two interlocked rings, drawn in line for the last story step. */
function RingsIcon() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <circle cx="12" cy="14" r="6" />
      <path d="M12 2 8 5l4 3 4-3Z" fill="currentColor" fillOpacity="0.3" />
    </svg>
  );
}

function names(p: SectionProps) {
  return {
    groom: tr(p.data.groom.name, p.locale),
    bride: tr(p.data.bride.name, p.locale),
  };
}

export function BellissimoHero(p: SectionProps) {
  const s = bellissimoStrings[p.locale];
  const { groom, bride } = names(p);
  const city = tr(p.data.city, p.locale);
  return (
    <header
      id="hero"
      className="wzb-root wzb-dark wzb-hero relative flex min-h-[100svh] items-center justify-center overflow-hidden px-6 py-20 text-center"
    >
      <div className="wzb-floral wzb-floral-hero" aria-hidden />
      <div className="relative z-[2] mx-auto w-full max-w-[600px]">
        {p.data.blessing && (
          <p className="wzb-quote whitespace-pre-line">{p.data.blessing}</p>
        )}
        <p className="wzb-kicker wzb-kicker-lg mt-8">{s.weddingOf}</p>
        <h1 className="wzb-names">
          <span className="wzb-name">{groom}</span>
          <span className="wzb-heart" aria-hidden>
            ♡
          </span>
          <span className="sr-only">{p.t.and}</span>
          <span className="wzb-name">{bride}</span>
        </h1>
        <Divider className="mt-8" />
        {p.data.date && (
          <p className="wzb-hero-date">
            <span aria-hidden />
            {longDate(p.data.date, p.locale)}
            <span aria-hidden />
          </p>
        )}
        {city && <p className="wzb-copy mt-3">{city}</p>}
      </div>
    </header>
  );
}

export function BellissimoWelcome(p: SectionProps) {
  const welcome = tr(p.data.welcome, p.locale);
  if (!welcome) return null;
  return (
    <Shell id="welcome" narrow className="text-center">
      <p className="wzb-kicker">{p.t.welcome}</p>
      <p className="w-display wzb-lead mt-6 whitespace-pre-line">{welcome}</p>
      <Divider className="mt-8" />
    </Shell>
  );
}

function Person({
  name,
  role,
  parents,
}: {
  name: string;
  role: string;
  parents: string;
}) {
  return (
    <div className="wzb-person">
      <h2 className="wzb-script">{name}</h2>
      {parents && (
        <>
          <p className="wzb-role">{role}</p>
          <p className="wzb-parents">{parents}</p>
        </>
      )}
    </div>
  );
}

export function BellissimoInvitation(p: SectionProps) {
  const s = bellissimoStrings[p.locale];
  const { groom, bride } = names(p);
  const text = tr(p.data.invitation, p.locale);
  return (
    <section
      id="invitation"
      className="reveal wzb-root wzb-light wzb-section wzb-invitation relative overflow-hidden text-center"
    >
      <GoldBars />
      <div className="wzb-frame" aria-hidden>
        <i className="wzb-frame-h top-0" />
        <i className="wzb-frame-h bottom-0" />
        <i className="wzb-frame-v left-0" />
        <i className="wzb-frame-v right-0" />
        <i className="wzb-ring -top-6 -left-6" />
        <i className="wzb-ring -top-6 -right-6" />
        <i className="wzb-ring -bottom-6 -left-6" />
        <i className="wzb-ring -right-6 -bottom-6" />
      </div>
      <div className="relative z-[2] mx-auto w-full max-w-[600px]">
        <p className="wzb-invite-line">{s.joyfulInvite}</p>
        <Person
          name={groom}
          role={p.t.sonOf}
          parents={tr(p.data.groom.parents, p.locale)}
        />
        {/* eslint-disable-next-line @next/next/no-img-element -- static template artwork */}
        <img
          src={`${ART}/rings.webp`}
          width={400}
          height={285}
          alt=""
          loading="lazy"
          decoding="async"
          className="wzb-rings mx-auto"
        />
        <Person
          name={bride}
          role={p.t.daughterOf}
          parents={tr(p.data.bride.parents, p.locale)}
        />
        {text && (
          <p className="wzb-invite-text mx-auto mt-8 max-w-md whitespace-pre-line">
            {text}
          </p>
        )}
      </div>
    </section>
  );
}

export function BellissimoCouple(p: SectionProps) {
  const people = [
    { key: "groom", person: p.data.groom, role: p.t.groom, parents: p.t.sonOf },
    {
      key: "bride",
      person: p.data.bride,
      role: p.t.bride,
      parents: p.t.daughterOf,
    },
  ];
  return (
    <Shell id="couple">
      <Heading
        kicker={p.t.withFamilies}
        title={`${tr(p.data.groom.name, p.locale)} ${p.t.and} ${tr(p.data.bride.name, p.locale)}`}
      />
      <div className="mt-12 grid gap-12 sm:grid-cols-2">
        {people.map(({ key, person, role, parents }) => {
          const name = tr(person.name, p.locale);
          const parentNames = tr(person.parents, p.locale);
          const bio = tr(person.bio, p.locale);
          return (
            <article key={key} className="text-center">
              <div className="wzb-gold-frame mx-auto w-56 max-w-full">
                <PersonPhoto
                  src={person.photo}
                  name={name}
                  className="aspect-[4/5] w-full rounded-[6px]"
                />
              </div>
              <p className="wzb-kicker mt-6">{role}</p>
              <h3 className="wzb-script mt-1 text-[calc(2.8rem*var(--w-scale))]">
                {name}
              </h3>
              {parentNames && (
                <p className="wzb-copy mx-auto mt-2 max-w-xs">
                  {parents} {parentNames}
                </p>
              )}
              {bio && <p className="wzb-copy mx-auto mt-3 max-w-sm">{bio}</p>}
            </article>
          );
        })}
      </div>
    </Shell>
  );
}

const storyIcons = [MessageCircle, Heart, RingsIcon] as const;

export function BellissimoStory(p: SectionProps) {
  const s = bellissimoStrings[p.locale];
  const story = tr(p.data.story, p.locale);
  const milestones = p.data.storyMilestones ?? [];
  if (!story && milestones.length === 0) return null;
  const year = p.data.date?.slice(0, 4);
  return (
    <Shell id="story" tone="dark" className="wzb-story">
      <Heading kicker={s.journey} title={s.journeyTitle} />
      {story && (
        <p className="wzb-copy mx-auto mt-6 max-w-xl text-center whitespace-pre-line">
          {story}
        </p>
      )}
      {milestones.length > 0 && (
        <>
          <ol className="wzb-timeline mt-14">
            {milestones.map((item, index) => {
              const Icon = storyIcons[index % storyIcons.length];
              const photo = safeUrl(item.photos[0]);
              return (
                <li
                  key={`${index}-${tr(item.title, p.locale)}`}
                  className={cn("wzb-step", index % 2 ? "wzb-even" : "wzb-odd")}
                >
                  <span className="wzb-node" aria-hidden>
                    <Icon size={18} />
                  </span>
                  <div className="wzb-step-image">
                    {photo && (
                      <div className="wzb-gold-frame">
                        {/* eslint-disable-next-line @next/next/no-img-element -- customer photos are pre-sized uploads */}
                        <img
                          src={photo}
                          alt=""
                          loading="lazy"
                          decoding="async"
                          className="aspect-[4/3] w-full rounded-[6px] object-cover"
                        />
                      </div>
                    )}
                  </div>
                  <div className="wzb-step-text">
                    <div className="wzb-card">
                      <p className="wzb-year">{tr(item.label, p.locale)}</p>
                      <h3 className="wzb-card-title">
                        {tr(item.title, p.locale)}
                      </h3>
                      <p className="wzb-card-copy whitespace-pre-line">
                        {tr(item.text, p.locale)}
                      </p>
                    </div>
                  </div>
                </li>
              );
            })}
          </ol>
          <div className="mx-auto mt-8 max-w-[650px] text-center">
            <Divider />
            <div className="wzb-card">
              {year && <p className="wzb-year wzb-year-lg">{year}</p>}
              <h3 className="wzb-card-title wzb-card-title-lg">
                {s.finalTitle}
              </h3>
              <p className="wzb-card-copy">{s.finalLine}</p>
            </div>
          </div>
        </>
      )}
    </Shell>
  );
}

export function BellissimoCountdown(p: SectionProps) {
  if (!p.data.date) return null;
  const s = bellissimoStrings[p.locale];
  const firstEvent = p.data.events.find((event) => event.startsAt)?.startsAt;
  const target = firstEvent ?? `${p.data.date}T00:00:00+05:30`;
  const { groom, bride } = names(p);
  const monogram = `${Array.from(groom.trim())[0] ?? ""}${Array.from(bride.trim())[0] ?? ""}`;
  return (
    <Shell id="countdown" tone="light" narrow className="wzb-countdown text-center">
      <p className="wzb-kicker">{s.markCalendar}</p>
      <h2 className="w-display wzb-h2 mt-3">{p.t.saveTheDate}</h2>
      <p className="wzb-weekday mt-2">{weekdayDate(p.data.date, p.locale)}</p>
      <div className="wzb-clock mx-auto mt-6 max-w-[360px]">
        <CountdownClock
          target={target}
          labels={{
            days: p.t.days,
            hours: p.t.hours,
            minutes: p.t.minutes,
            seconds: p.t.seconds,
            married: p.t.married,
          }}
          style="boxes"
        />
      </div>
      <div className="mt-12">
        <ScratchCard
          foil="gold"
          foilImage={`${ART}/gold-foil.webp`}
          ink="#112a46"
          showMonogram={false}
          label={s.scratchLabel}
          hint={p.t.scratchHint}
          monogram={monogram}
        >
          <div>
            <p className="wzb-meet">{s.meetUs}</p>
            <p className="wzb-meet-date">{longDate(p.data.date, p.locale)}</p>
          </div>
        </ScratchCard>
      </div>
    </Shell>
  );
}

export function BellissimoTimeline(p: SectionProps) {
  if (p.data.events.length === 0) return null;
  const s = bellissimoStrings[p.locale];
  return (
    <Shell id="timeline" tone="deep" narrow>
      <Heading kicker={s.detailsKicker} title={s.schedule} />
      <ol className="wzb-schedule mt-12">
        {p.data.events.map((event) => {
          const date = eventDateParts(event.startsAt, p.locale);
          const tagline = tr(event.tagline, p.locale);
          const description = tr(event.description, p.locale);
          return (
            <li key={event.id} className="wzb-event">
              <span className="wzb-dot" aria-hidden />
              <h3 className="wzb-event-name">{tr(event.name, p.locale)}</h3>
              {date && (
                <p className="wzb-event-time">
                  {date.date}
                  <span aria-hidden> · </span>
                  {date.time}
                </p>
              )}
              {tagline && <p className="wzb-event-note">{tagline}</p>}
              {event.venue && (
                <p className="wzb-event-venue">
                  <MapPin size={14} aria-hidden />
                  {event.venue}
                </p>
              )}
              {description && (
                <p className="wzb-copy mx-auto mt-2 max-w-md whitespace-pre-line">
                  {description}
                </p>
              )}
            </li>
          );
        })}
      </ol>
    </Shell>
  );
}

export function BellissimoVenue(p: SectionProps) {
  const s = bellissimoStrings[p.locale];
  const event = p.data.events.find(
    (item) => item.venue || item.address || item.mapsUrl,
  );
  const name = p.data.venue?.name ?? event?.venue;
  const address = p.data.venue?.address ?? event?.address;
  const map = safeUrl(p.data.venue?.mapsUrl ?? event?.mapsUrl);
  if (!name && !address && !map) return null;
  return (
    <Shell id="venue" tone="deep" narrow className="text-center">
      <Heading kicker={p.t.where} title={s.theVenue} />
      <div className="wzb-venue-card mx-auto mt-10 max-w-[420px]">
        {name && <p className="wzb-venue-name">{name}</p>}
        {address && (
          <p className="wzb-venue-address whitespace-pre-line">{address}</p>
        )}
        {event?.startsAt && (
          <p className="wzb-event-time mt-4">
            {eventDateParts(event.startsAt, p.locale)?.date}
          </p>
        )}
      </div>
      {map && (
        <a
          href={map}
          target="_blank"
          rel="noopener noreferrer"
          className="wzb-button mt-8"
        >
          {s.openMaps}
          <span className="sr-only"> ({p.t.directions})</span>
        </a>
      )}
    </Shell>
  );
}

export function BellissimoFamily(p: SectionProps) {
  const groups = p.data.families.map((group) => ({
    title: tr(group.title, p.locale),
    members: group.members,
  }));
  if (groups.length === 0) {
    const groomParents = tr(p.data.groom.parents, p.locale);
    const brideParents = tr(p.data.bride.parents, p.locale);
    if (groomParents)
      groups.push({ title: p.t.groom, members: [groomParents] });
    if (brideParents)
      groups.push({ title: p.t.bride, members: [brideParents] });
  }
  if (groups.length === 0) return null;
  return (
    <Shell id="family" className="text-center">
      <Heading kicker={p.t.family} title={p.t.withFamilies} />
      <div
        className={cn(
          "mx-auto mt-10 grid gap-5",
          groups.length > 1 && "sm:grid-cols-2",
        )}
      >
        {groups.map((group, index) => (
          <article key={`${group.title}-${index}`} className="wzb-card">
            <p className="wzb-year">{group.title}</p>
            <ul className="mt-4 space-y-2">
              {group.members.map((member) => (
                <li key={member} className="wzb-member">
                  {member}
                </li>
              ))}
            </ul>
          </article>
        ))}
      </div>
    </Shell>
  );
}

export function BellissimoGallery(p: SectionProps) {
  const photos = p.data.gallery
    .map((photo) => ({ ...photo, url: safeUrl(photo.url) }))
    .filter((photo): photo is { url: string; alt?: string } => !!photo.url);
  if (photos.length === 0) return null;
  return (
    <Shell id="gallery">
      <Heading kicker={p.t.gallery} title={p.t.momentsTitle} />
      <div className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-6">
        {photos.map((photo, index) => (
          <div key={`${photo.url}-${index}`} className="wzb-gold-frame">
            {/* eslint-disable-next-line @next/next/no-img-element -- customer photos are pre-sized uploads */}
            <img
              src={photo.url}
              alt={photo.alt ?? ""}
              loading="lazy"
              decoding="async"
              className="aspect-[4/5] w-full rounded-[6px] object-cover"
            />
          </div>
        ))}
      </div>
    </Shell>
  );
}

export function BellissimoFooter(p: SectionProps) {
  const { groom, bride } = names(p);
  const closing = tr(p.data.closing, p.locale);
  return (
    <footer
      id="footer"
      className="wzb-root wzb-deep wzb-footer relative overflow-hidden px-6 pt-14 pb-24 text-center"
    >
      <p className="wzb-footer-names">
        {groom} <span aria-hidden>♡</span>
        <span className="sr-only">{p.t.and}</span> {bride}
      </p>
      <p className="wzb-script wzb-footer-script">{p.t.thankYou}</p>
      {p.data.date && (
        <p className="wzb-kicker mt-4">{longDate(p.data.date, p.locale)}</p>
      )}
      {closing && (
        <p className="wzb-copy mx-auto mt-5 max-w-xl whitespace-pre-line">
          {closing}
        </p>
      )}
      <p className="wzb-madewith mt-8">{p.t.madeWith}</p>
    </footer>
  );
}
