import type { ReactNode } from "react";
import { MapPin } from "lucide-react";
import { cn } from "@/lib/utils";
import { eventDateParts, safeUrl, tr } from "../../engine/style";
import { PersonPhoto, type SectionProps } from "../shared";
import { AndaazScratchReveal } from "./scratch-reveal";

function ordinalDay(day: number) {
  const suffix = day % 100 >= 11 && day % 100 <= 13 ? "th" : ({ 1: "st", 2: "nd", 3: "rd" } as Record<number, string>)[day % 10] ?? "th";
  return `${day}${suffix}`;
}

function andaazDate(date: string, locale: SectionProps["locale"]) {
  const parsed = new Date(`${date}T12:00:00`);
  if (!Number.isFinite(parsed.getTime())) return null;
  const day = parsed.getDate();
  const month = new Intl.DateTimeFormat(locale, { month: "long" }).format(parsed);
  const year = parsed.getFullYear();
  const weekday = new Intl.DateTimeFormat(locale, { weekday: "long" }).format(parsed);
  const dateText = locale === "en" ? `${ordinalDay(day)} ${month} ${year}` : `${day} ${month} ${year}`;
  return { dateText, weekday, day: locale === "en" ? ordinalDay(day) : String(day), month, year: String(year) };
}

function AndaazPageSection({ id, children, className = "" }: { id: string; children: ReactNode; className?: string }) {
  return <section id={id} className={`andaaz-section andaaz-paper-bg relative overflow-hidden ${className}`}>{children}</section>;
}

function Section({
  id,
  children,
  className,
  narrow = false,
}: {
  id: string;
  children: ReactNode;
  className?: string;
  narrow?: boolean;
}) {
  return (
    <section
      id={id}
      className={cn(
        "reveal wza-root wza-paper relative overflow-hidden px-5 py-20 sm:px-8 sm:py-28",
        className,
      )}
    >
      <div
        className={cn("relative mx-auto", narrow ? "max-w-3xl" : "max-w-6xl")}
      >
        {children}
      </div>
    </section>
  );
}

function Heading({ label, title }: { label: string; title: ReactNode }) {
  return (
    <div className="text-center">
      <p className="wza-kicker">{label}</p>
      <h2 className="w-display wza-heading mt-3">{title}</h2>
      <div className="wza-divider mx-auto mt-6" aria-hidden />
    </div>
  );
}

export function AndaazWelcome(p: SectionProps) {
  const welcome = tr(p.data.welcome, p.locale);
  if (!welcome) return null;
  return (
    <Section id="welcome" narrow className="text-center">
      {/* eslint-disable-next-line @next/next/no-img-element -- static template ornament */}
      <img
        src="/templates/andaaz/vintage-flowers.png"
        alt=""
        loading="lazy"
        className="wza-flower mx-auto mb-8 w-48 sm:w-60"
      />
      <p className="wza-kicker">{p.t.welcome}</p>
      <p className="w-display wza-copy-large mt-6 whitespace-pre-line">
        {welcome}
      </p>
    </Section>
  );
}

export function AndaazInvitation(p: SectionProps) {
  const welcome = tr(p.data.welcome, p.locale);
  const invitation = tr(p.data.invitation, p.locale);
  const event = p.data.events[0];
  const eventName = event ? tr(event.name, p.locale) : "";
  const ceremonyName = eventName && !/ceremony/i.test(eventName) ? `${eventName} Ceremony` : eventName;
  const date = p.data.date ? andaazDate(p.data.date, p.locale) : null;
  if (!welcome && !invitation && !p.data.blessing && !eventName) return null;
  return (
    <AndaazPageSection id="invitation" className="andaaz-invitation-section">
      <div className="andaaz-flower-wash" aria-hidden="true" />
      <div className="andaaz-invitation-content relative mx-auto text-center">
        {p.data.blessing && <p className="andaaz-blessing whitespace-pre-line">{p.data.blessing}</p>}
        {welcome && <p className="andaaz-invitation-lead whitespace-pre-line">{welcome}</p>}
        {ceremonyName && <h2 className="andaaz-ceremony-title">{ceremonyName}</h2>}
        {event?.tagline && <p className="andaaz-ceremony-tagline">{tr(event.tagline, p.locale)}</p>}
        {invitation && <p className="andaaz-invitation-copy whitespace-pre-line">{invitation}</p>}
        <div className="andaaz-ceremony-details">
          <p className="andaaz-detail-label">Ceremony Details</p>
          {date && <p className="andaaz-detail-date">{date.dateText} <span aria-hidden="true">•</span> {date.weekday}</p>}
        </div>
      </div>
    </AndaazPageSection>
  );
}

export function AndaazCouple(p: SectionProps) {
  const bride = tr(p.data.bride.name, p.locale);
  const groom = tr(p.data.groom.name, p.locale);
  const people = [
    {
      key: "bride",
      person: p.data.bride,
      role: p.t.bride,
      parents: p.t.daughterOf,
    },
    { key: "groom", person: p.data.groom, role: p.t.groom, parents: p.t.sonOf },
  ];
  return (
    <Section id="couple">
      <Heading
        label={p.t.withFamilies}
        title={`${bride} ${p.t.and} ${groom}`}
      />
      <div className="mt-12 grid gap-10 sm:grid-cols-2 sm:gap-14">
        {people.map(({ key, person, role, parents }) => {
          const name = tr(person.name, p.locale);
          const parentNames = tr(person.parents, p.locale);
          return (
            <article key={key} className="wza-person-card text-center">
              <PersonPhoto
                src={person.photo}
                name={name}
                className="wza-person-photo mx-auto size-48 rounded-t-full border p-1 sm:size-56"
              />
              <p className="wza-kicker mt-6">{role}</p>
              <h3 className="w-script mt-2 text-5xl sm:text-6xl">{name}</h3>
              {parentNames && (
                <p className="wza-small-copy mx-auto mt-3 max-w-xs">
                  {parents} {parentNames}
                </p>
              )}
              {person.bio && (
                <p className="wza-small-copy mx-auto mt-3 max-w-sm">
                  {tr(person.bio, p.locale)}
                </p>
              )}
            </article>
          );
        })}
      </div>
    </Section>
  );
}

export function AndaazStory(p: SectionProps) {
  const story = tr(p.data.story, p.locale);
  const milestones = p.data.storyMilestones ?? [];
  if (!story && milestones.length === 0) return null;
  return (
    <Section id="story" narrow className="text-center">
      <Heading
        label={p.t.ourStory}
        title={`${tr(p.data.bride.name, p.locale)} ${p.t.and} ${tr(p.data.groom.name, p.locale)}`}
      />
      {story && (
        <p className="wza-small-copy mx-auto mt-8 max-w-2xl whitespace-pre-line">
          {story}
        </p>
      )}
      {milestones.length > 0 && (
        <ol className="wza-story-list mt-12 space-y-5 text-left">
          {milestones.map((item, index) => {
            const photo = safeUrl(item.photos[0]);
            return (
              <li
                key={`${index}-${tr(item.title, p.locale)}`}
                className="wza-story-card grid gap-5 p-5 sm:grid-cols-[120px_1fr] sm:items-center sm:p-7"
              >
                {photo && (
                  // eslint-disable-next-line @next/next/no-img-element -- customer photos are pre-sized uploads
                  <img
                    src={photo}
                    alt=""
                    loading="lazy"
                    className="aspect-square w-full rounded-full object-cover"
                  />
                )}
                <div>
                  <p className="wza-kicker">{tr(item.label, p.locale)}</p>
                  <h3 className="w-display mt-2 text-3xl">
                    {tr(item.title, p.locale)}
                  </h3>
                  <p className="wza-small-copy mt-2 whitespace-pre-line">
                    {tr(item.text, p.locale)}
                  </p>
                </div>
              </li>
            );
          })}
        </ol>
      )}
    </Section>
  );
}

export function AndaazCountdown(p: SectionProps) {
  if (!p.data.date) return null;
  const date = andaazDate(p.data.date, p.locale);
  if (!date) return null;
  return (
    <AndaazPageSection id="countdown" className="andaaz-countdown-section text-center">
      <div className="andaaz-scratch-panel relative mx-auto">
        <AndaazScratchReveal
          parts={[date.day, date.month, date.year]}
          hint="Scratch all three circles"
          revealLabel="Reveal Date"
          discoverLabel="Scratch to discover the date"
        />
      </div>
    </AndaazPageSection>
  );
}

export function AndaazTimeline(p: SectionProps) {
  if (p.data.events.length === 0) return null;
  return (
    <Section id="timeline">
      <Heading label={p.t.events} title={p.t.schedule} />
      <ol className="wza-events mx-auto mt-12 grid max-w-5xl gap-5 md:grid-cols-2">
        {p.data.events.map((event, index) => {
          const date = eventDateParts(event.startsAt, p.locale);
          const description = tr(event.description, p.locale);
          return (
            <li
              key={event.id}
              className="wza-event-card relative grid gap-5 p-6 sm:grid-cols-[90px_1fr] sm:p-8"
            >
              <div className="wza-event-date text-center">
                {date ? (
                  <>
                    <span className="block text-xs uppercase">
                      {date.month}
                    </span>
                    <span className="w-display block text-4xl">{date.day}</span>
                    <span className="block text-xs">{date.weekday}</span>
                  </>
                ) : (
                  <span className="w-display text-3xl">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                )}
              </div>
              <div>
                <p className="wza-kicker">{date?.time ?? p.t.events}</p>
                <h3 className="w-display mt-2 text-3xl">
                  {tr(event.name, p.locale)}
                </h3>
                {event.tagline && (
                  <p className="wza-small-copy mt-2">
                    {tr(event.tagline, p.locale)}
                  </p>
                )}
                {event.venue && (
                  <p className="wza-small-copy mt-3 flex items-center gap-2">
                    <MapPin className="size-4 shrink-0" aria-hidden />
                    {event.venue}
                  </p>
                )}
                {description && (
                  <p className="wza-small-copy mt-3 whitespace-pre-line">
                    {description}
                  </p>
                )}
              </div>
            </li>
          );
        })}
      </ol>
    </Section>
  );
}

export function AndaazVenue(p: SectionProps) {
  const event = p.data.events.find(
    (item) => item.venue || item.address || item.mapsUrl,
  );
  const name = p.data.venue?.name ?? event?.venue;
  const address = p.data.venue?.address ?? event?.address;
  const map = safeUrl(p.data.venue?.mapsUrl ?? event?.mapsUrl);
  if (!name && !address && !map) return null;
  const date = event?.startsAt ? eventDateParts(event.startsAt, p.locale) : null;
  return (
    <AndaazPageSection id="venue" className="andaaz-venue-section text-center">
      <h2 className="andaaz-venue-heading">Venue Details</h2>
      {name && <p className="andaaz-venue-name">{name}</p>}
      {address && <p className="andaaz-venue-address whitespace-pre-line">{address}</p>}
      <div className="andaaz-venue-times mx-auto mt-7 text-left">
        {date?.date && <p><span className="andaaz-time-icon" aria-hidden="true">⌂</span><span><strong>{date.date}</strong><small>{date.weekday}</small></span></p>}
        {date?.time && <p><span className="andaaz-time-icon" aria-hidden="true">◷</span><span><strong>{date.time}</strong><small>Onwards</small></span></p>}
      </div>
      {/* eslint-disable-next-line @next/next/no-img-element -- captured venue illustration */}
      <img src="/templates/andaaz/venue.png" alt="" loading="lazy" className="andaaz-venue-art mx-auto mt-8" />
      {map && <a href={map} target="_blank" rel="noopener noreferrer" className="andaaz-location-button mt-5 inline-flex min-h-11 items-center justify-center gap-2 px-7"><MapPin size={16} fill="currentColor" aria-hidden="true" />View Location</a>}
    </AndaazPageSection>
  );
}

export function AndaazFamily(p: SectionProps) {
  const groups = p.data.families.map((group) => ({ title: tr(group.title, p.locale), members: group.members }));
  if (groups.length === 0) {
    const brideParents = tr(p.data.bride.parents, p.locale);
    const groomParents = tr(p.data.groom.parents, p.locale);
    if (brideParents)
      groups.push({ title: p.t.bride, members: [brideParents] });
    if (groomParents)
      groups.push({ title: p.t.groom, members: [groomParents] });
  }
  if (groups.length === 0) return null;
  return (
    <AndaazPageSection id="family" className="andaaz-family-section text-center">
      <div className="andaaz-flower-wash" aria-hidden="true" />
      <div className="relative mx-auto max-w-md">
        <div className="andaaz-compliments-title"><span /><p>With Best<br />Compliments</p><span /></div>
        <p className="andaaz-family-flourish" aria-hidden="true">❧</p>
        <div className="andaaz-family-list">
          {groups.flatMap((group) => group.members.map((member) => {
            const [name, role] = member.split("|").map((part) => part.trim());
            return { name, role };
          })).map(({ name, role }, index) => (
            <div className="andaaz-family-person" key={`${name}-${index}`}>
              <p>{name}</p>
              {role && <span>{role}</span>}
            </div>
          ))}
        </div>
        <p className="andaaz-family-stars" aria-hidden="true">✦ ✦ ✦</p>
        <p className="andaaz-family-signature">{(tr(p.data.families[0]?.title, p.locale).replace(/^Mr\.\s*/i, "")) || `${tr(p.data.groom.name, p.locale)} & FAMILY`}</p>
      </div>
    </AndaazPageSection>
  );
}

export function AndaazGallery(p: SectionProps) {
  const photos = p.data.gallery
    .map((photo) => ({ ...photo, url: safeUrl(photo.url) }))
    .filter((photo): photo is { url: string; alt?: string } => !!photo.url);
  if (photos.length === 0) return null;
  return (
    <Section id="gallery">
      <Heading label={p.t.gallery} title={p.t.momentsTitle} />
      <div className="mt-10 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-5">
        {photos.map((photo, index) => (
          // eslint-disable-next-line @next/next/no-img-element -- customer photos are pre-sized uploads
          <img
            key={`${photo.url}-${index}`}
            src={photo.url}
            alt={photo.alt ?? ""}
            loading="lazy"
            decoding="async"
            className="wza-gallery-photo aspect-[4/5] w-full object-cover"
          />
        ))}
      </div>
    </Section>
  );
}

export function AndaazFooter(p: SectionProps) {
  const closing = tr(p.data.closing, p.locale);
  return (
    <footer id="footer" className="andaaz-footer andaaz-paper-bg relative overflow-hidden px-5 pt-8 pb-6 text-center">
      {/* eslint-disable-next-line @next/next/no-img-element -- captured thank-you artwork */}
      <img src="/templates/andaaz/thankyou.png" alt="Thank you" loading="lazy" className="andaaz-thankyou-art mx-auto" />
      {closing && <p className="andaaz-closing mx-auto mt-5 max-w-md">{closing}</p>}
      <div className="andaaz-footer-credit mx-auto mt-7 flex max-w-md items-center justify-center gap-3">
        <span aria-hidden="true" />
        <svg className="andaaz-instagram-mark" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <rect x="3" y="3" width="18" height="18" rx="5" stroke="currentColor" strokeWidth="1.5" />
          <circle cx="12" cy="12" r="4" stroke="currentColor" strokeWidth="1.5" />
          <circle cx="17.5" cy="6.5" r="1" fill="currentColor" />
        </svg>
        <span>@awesome__creation</span>
        <span aria-hidden="true" />
      </div>
      <p className="andaaz-footer-link mt-1">Connect for your digital invitation</p>
    </footer>
  );
}
