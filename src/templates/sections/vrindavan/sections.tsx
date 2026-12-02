import type { ReactNode } from "react";
import { Navigation } from "lucide-react";
import { cn } from "@/lib/utils";
import { longDate, safeUrl, tr } from "../../engine/style";
import type { WeddingEventData } from "../../engine/types";
import { CountdownClock } from "../countdown-clock";
import { ScratchCard } from "../scratch-card";
import type { SectionProps } from "../shared";
import { Card, Divider, Marigolds, Slot } from "./art";
import { dayParts, eventArt, vrindavanStrings, type CardArt } from "./strings";

function names(p: SectionProps) {
  return { groom: tr(p.data.groom.name, p.locale), bride: tr(p.data.bride.name, p.locale) };
}

function Shell({ id, children, className, narrow }: { id: string; children: ReactNode; className?: string; narrow?: boolean }) {
  return (
    <section id={id} className={cn("reveal wzv-root wzv-section relative", className)}>
      <div className={cn("relative mx-auto w-full", narrow ? "max-w-md" : "max-w-6xl")}>{children}</div>
    </section>
  );
}

/** Cover card: Ganesh above, the blessing, Krishna, then the couple, date, city and hashtag. */
export function VrindavanHero(p: SectionProps) {
  const { groom, bride } = names(p);
  const city = tr(p.data.city, p.locale);
  return (
    <header id="hero" className="wzv-root wzv-section wzv-hero relative">
      <Marigolds />
      <div className="relative z-[11] mx-auto w-full max-w-md">
        <Card src="card-cover.webp">
          {p.data.blessing && (
            <Slot box={[0.2, 0.285, 0.8, 0.338]}>
              <p lang="sa" className="wzv-shloka whitespace-pre-line">
                {p.data.blessing}
              </p>
            </Slot>
          )}
          <Slot box={[0.2, 0.682, 0.8, 0.878]}>
            <h1 className="wzv-cover-names">
              {groom} <span>{p.t.and}</span> {bride}
            </h1>
            {p.data.date && <p className="wzv-body mt-[3cqw]">{longDate(p.data.date, p.locale)}</p>}
            {city && <p className="wzv-body">{city}</p>}
            {p.data.hashtag && <p className="wzv-body mt-[3cqw]">{p.data.hashtag}</p>}
          </Slot>
        </Card>
      </div>
    </header>
  );
}

/** Shiva card: the family's words, then the bride and the groom with their parents. */
export function VrindavanInvitation(p: SectionProps) {
  const s = vrindavanStrings[p.locale];
  const { groom, bride } = names(p);
  const text = tr(p.data.invitation, p.locale);
  const bp = tr(p.data.bride.parents, p.locale);
  const gp = tr(p.data.groom.parents, p.locale);
  return (
    <Shell id="invitation" narrow>
      <Card src="card-invite.webp">
        <Slot box={[0.17, 0.27, 0.83, 0.9]}>
          {text && <p className="wzv-body wzv-italic whitespace-pre-line">{text}</p>}
          <p className="wzv-script wzv-name mt-[5cqw]">{bride}</p>
          {bp && (
            <p className="wzv-body">
              {s.daughterOf} {bp}
            </p>
          )}
          <p className="wzv-body wzv-italic my-[2cqw]">{s.with}</p>
          <p className="wzv-script wzv-name">{groom}</p>
          {gp && (
            <p className="wzv-body">
              {s.sonOf} {gp}
            </p>
          )}
          {p.data.hashtag && <p className="wzv-body mt-[5cqw]">{p.data.hashtag}</p>}
        </Slot>
      </Card>
    </Shell>
  );
}

/** Poem card: the welcome message. */
export function VrindavanWelcome(p: SectionProps) {
  const text = tr(p.data.welcome, p.locale);
  if (!text) return null;
  return (
    <Shell id="welcome" narrow>
      <Card src="card-poem.webp">
        <Slot box={[0.19, 0.14, 0.82, 0.7]}>
          <p className="wzv-script wzv-title-sm">{p.t.welcome}</p>
          <p className="wzv-body wzv-poem mt-[4cqw] whitespace-pre-line">{text}</p>
        </Slot>
      </Card>
    </Shell>
  );
}

export function VrindavanCountdown(p: SectionProps) {
  if (!p.data.date) return null;
  const s = vrindavanStrings[p.locale];
  const { groom, bride } = names(p);
  const target = p.data.events.find((e) => e.startsAt)?.startsAt ?? `${p.data.date}T00:00:00+05:30`;
  return (
    <Shell id="countdown" narrow className="text-center">
      <Divider />
      <ScratchCard foil="maroon" ink="#f8d7a8" showMonogram={false} label={s.scratch} hint={p.t.scratchHint} monogram={`${groom[0] ?? ""}${bride[0] ?? ""}`}>
        <div>
          <p className="wzv-cinzel wzv-kicker">{p.t.saveTheDate}</p>
          <p className="wzv-script wzv-reveal mt-1">{longDate(p.data.date, p.locale)}</p>
        </div>
      </ScratchCard>
      <div className="wzv-clock mx-auto mt-8">
        <CountdownClock target={target} labels={{ days: p.t.days, hours: p.t.hours, minutes: p.t.minutes, seconds: p.t.seconds, married: p.t.married }} style="boxes" />
      </div>
    </Shell>
  );
}

/** Where each card keeps its title and details (fractions of the card), from the painted layout. */
const layout: Record<CardArt, { src: string; title: [number, number, number, number]; body: [number, number, number, number]; align: "left" | "center" }> = {
  arrival: { src: "card-arrival.webp", title: [0.08, 0.08, 0.62, 0.235], body: [0.09, 0.245, 0.74, 0.62], align: "left" },
  raas: { src: "card-raas.webp", title: [0.2, 0.15, 0.85, 0.275], body: [0.2, 0.32, 0.82, 0.66], align: "center" },
  haldi: { src: "card-haldi.webp", title: [0.3, 0.13, 0.8, 0.33], body: [0.27, 0.335, 0.73, 0.62], align: "center" },
  fera: { src: "card-fera.webp", title: [0.1, 0.08, 0.66, 0.27], body: [0.05, 0.275, 0.57, 0.555], align: "left" },
};

function EventCard({ p, e }: { p: SectionProps; e: WeddingEventData }) {
  const s = vrindavanStrings[p.locale];
  const art = eventArt(e.kind);
  const l = layout[art];
  const d = e.startsAt ? dayParts(e.startsAt, p.locale) : null;
  const tagline = tr(e.tagline, p.locale);
  const description = tr(e.description, p.locale);
  const program = e.program ?? [];
  return (
    <li>
      <Card src={l.src} className="wzv-event">
        <Slot box={l.title} align={l.align} className="justify-end">
          <h3 className="wzv-script wzv-event-title">{tr(e.name, p.locale)}</h3>
        </Slot>
        <Slot box={l.body} align={l.align} className="justify-start">
          {d && (
            <>
              <p className="wzv-body wzv-weekday">{d.weekday}</p>
              <p className="wzv-day">
                {d.day}
                {d.suffix && <sup>{d.suffix}</sup>}
              </p>
              <p className="wzv-body">{d.monthYear}</p>
            </>
          )}
          {tagline && <p className="wzv-body wzv-italic mt-[3cqw]">{tagline}</p>}
          {program.length > 0 ? (
            <ul className="wzv-body wzv-program mt-[3cqw]">
              {program.map((item, i) => (
                <li key={i}>
                  <span>{tr(item.title, p.locale)}</span>
                  <span>— {item.time}</span>
                </li>
              ))}
            </ul>
          ) : (
            d && <p className="wzv-body mt-[3cqw]">{d.time}</p>
          )}
          {description && <p className="wzv-body wzv-small mt-[2cqw]">{description}</p>}
          {e.venue && (
            <p className="wzv-body mt-[3cqw]">
              {s.at}
              <br />
              {[e.venue, e.address].filter(Boolean).join(", ")}
            </p>
          )}
        </Slot>
      </Card>
    </li>
  );
}

export function VrindavanTimeline(p: SectionProps) {
  if (p.data.events.length === 0) return null;
  const s = vrindavanStrings[p.locale];
  return (
    <Shell id="timeline">
      <div className="text-center">
        <h2 className="wzv-script wzv-h2">{s.eventsTitle}</h2>
        <Divider />
      </div>
      <ol className="mt-6 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
        {p.data.events.map((e) => (
          <EventCard key={e.id} p={p} e={e} />
        ))}
      </ol>
    </Shell>
  );
}

/** "Sharing the joy" card with the family groups. */
export function VrindavanFamily(p: SectionProps) {
  const s = vrindavanStrings[p.locale];
  const groups = p.data.families.map((g) => ({ title: tr(g.title, p.locale), members: g.members }));
  if (groups.length === 0) return null;
  return (
    <Shell id="family" narrow>
      <Card src="card-family.webp">
        <Slot box={[0.22, 0.155, 0.78, 0.66]} className="justify-start">
          <h2 className="wzv-cinzel wzv-card-heading">{s.sharingJoy}</h2>
          {groups.map((g, i) => (
            <div key={`${g.title}-${i}`} className="mt-[4cqw]">
              <p className="wzv-cinzel wzv-group">{g.title}</p>
              <ul className="wzv-body mt-[1cqw]">
                {g.members.map((m) => (
                  <li key={m}>{m}</li>
                ))}
              </ul>
            </div>
          ))}
        </Slot>
      </Card>
    </Shell>
  );
}

export function VrindavanVenue(p: SectionProps) {
  const s = vrindavanStrings[p.locale];
  const event = p.data.events.find((e) => e.venue || e.address || e.mapsUrl);
  const name = p.data.venue?.name ?? event?.venue;
  const address = p.data.venue?.address ?? event?.address;
  const map = safeUrl(p.data.venue?.mapsUrl ?? event?.mapsUrl);
  if (!name && !address && !map) return null;
  return (
    <Shell id="venue" narrow className="text-center">
      <p className="wzv-cinzel wzv-kicker">{s.venueKicker}</p>
      <h2 className="wzv-script wzv-h2 mt-2">{s.whereWeCelebrate}</h2>
      <Divider />
      <p className="wzv-lead">{[name, address].filter(Boolean).join(", ")}</p>
      {map && (
        <a href={map} target="_blank" rel="noopener noreferrer" className="wzv-gold-btn mt-8">
          <Navigation className="size-4" aria-hidden />
          {p.t.directions}
        </a>
      )}
    </Shell>
  );
}

export function VrindavanFooter(p: SectionProps) {
  const s = vrindavanStrings[p.locale];
  const { groom, bride } = names(p);
  return (
    <footer id="footer" className="wzv-root wzv-footer px-6 pt-16 pb-24 text-center">
      <p className="wzv-cinzel wzv-footer-kicker">{s.withLove}</p>
      <p className="wzv-script wzv-footer-names mt-3">
        {groom} {p.t.and} {bride}
      </p>
      <div className="wzv-footer-rule my-5" aria-hidden>
        <span />
        <i>🏵️</i>
        <span />
      </div>
      {p.data.date && <p className="wzv-footer-date">{longDate(p.data.date, p.locale)}</p>}
      {p.data.hashtag && <p className="wzv-cinzel wzv-footer-tag mt-3">{p.data.hashtag}</p>}
      <p className="wzv-footer-made mt-8">{p.t.madeWith}</p>
    </footer>
  );
}
