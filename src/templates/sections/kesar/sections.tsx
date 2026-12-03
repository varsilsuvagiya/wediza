import type { ReactNode } from "react";
import { Navigation } from "lucide-react";
import { cn } from "@/lib/utils";
import { safeUrl, tr } from "../../engine/style";
import type { WeddingEventData } from "../../engine/types";
import type { SectionProps } from "../shared";
import { ART, Corners, Divider, Petals } from "./art";
import { KesarScratch } from "./countdown";
import { eventArt, eventWhen, kesarStrings, ordinalDate } from "./strings";

function names(p: SectionProps) {
  return { groom: tr(p.data.groom.name, p.locale), bride: tr(p.data.bride.name, p.locale) };
}

function Shell({ id, children, className, tone = "cream", width = "max-w-3xl" }: { id: string; children: ReactNode; className?: string; tone?: "cream" | "sage"; width?: string }) {
  return (
    <section id={id} className={cn("reveal wzks-root wzks-section relative overflow-hidden", tone === "sage" ? "wzks-sage" : "wzks-cream", className)}>
      <Corners />
      <div className={cn("relative mx-auto w-full", width)}>{children}</div>
    </section>
  );
}

/** Painted courtyard with Ganesh above, the invitation line, then the groom and the bride with their parents. */
export function KesarHero(p: SectionProps) {
  const s = kesarStrings[p.locale];
  const { groom, bride } = names(p);
  const gp = tr(p.data.groom.parents, p.locale);
  const bp = tr(p.data.bride.parents, p.locale);
  return (
    <header id="hero" className="wzks-root wzks-hero relative min-h-svh w-full overflow-hidden">
      <Petals />
      {/* eslint-disable-next-line @next/next/no-img-element -- static template artwork */}
      <img src={`${ART}/hero.webp`} alt="" width={1080} height={1920} fetchPriority="high" className="absolute inset-0 size-full object-cover" />
      <div className="wzks-hero-fade absolute inset-0" aria-hidden />
      <div className="relative z-[11] flex min-h-svh flex-col items-center px-6 pt-12 text-center sm:pt-20">
        <div className="wzks-up wzks-rose-deep">
          {/* eslint-disable-next-line @next/next/no-img-element -- static template artwork */}
          <img src={`${ART}/ganesh.webp`} alt="" width={96} height={96} className="mx-auto size-24 object-contain drop-shadow-md" />
          <p className="wzks-serif mt-2 text-lg italic sm:text-xl">{s.ganesh}</p>
        </div>
        <p className="wzks-serif wzks-rose-deep wzks-up mt-8 max-w-md text-base [animation-delay:.2s] sm:text-lg">{s.inviteLine}</p>
        <h1 className="sr-only">
          {groom} {p.t.and} {bride}
        </h1>
        <p className="wzks-script wzks-hero-name wzks-up mt-6 [animation-delay:.3s]" aria-hidden>
          {groom}
        </p>
        {gp && (
          <p className="wzks-serif wzks-parents mt-3">
            {s.sonOf} {gp}
          </p>
        )}
        <p className="wzks-script wzks-rose-deep wzks-with mt-5">{s.with}</p>
        <p className="wzks-script wzks-hero-name mt-2" aria-hidden>
          {bride}
        </p>
        {bp && (
          <p className="wzks-serif wzks-parents mt-3 pb-12">
            {s.daughterOf} {bp}
          </p>
        )}
      </div>
    </header>
  );
}

/** Gold scratch card hiding the date; the countdown appears once it is scratched. */
export function KesarCountdown(p: SectionProps) {
  if (!p.data.date) return null;
  const s = kesarStrings[p.locale];
  const target = p.data.events.find((e) => e.startsAt)?.startsAt ?? `${p.data.date}T00:00:00+05:30`;
  return (
    <Shell id="countdown" className="text-center">
      <Divider />
      <KesarScratch
        label={s.scratch}
        hint={p.t.scratchHint}
        kicker={p.t.saveTheDate}
        date={ordinalDate(p.data.date, p.locale)}
        target={target}
        labels={{ days: p.t.days, hours: p.t.hours, minutes: p.t.minutes, seconds: p.t.seconds, married: p.t.married }}
      />
    </Shell>
  );
}

function EventCard({ p, e, i }: { p: SectionProps; e: WeddingEventData; i: number }) {
  const s = kesarStrings[p.locale];
  const art = eventArt(e.kind);
  const when = e.startsAt ? eventWhen(e.startsAt, p.locale) : null;
  const tagline = tr(e.tagline, p.locale);
  const venue = [e.venue, e.address].filter(Boolean).join(", ");
  const name = tr(e.name, p.locale);
  return (
    <li className="wzks-event relative isolate overflow-hidden">
      {/* eslint-disable-next-line @next/next/no-img-element -- static template artwork */}
      <img src={`${ART}/bg-${art}.webp`} alt="" width={720} height={1280} loading="lazy" decoding="async" className="absolute inset-0 size-full object-cover" />
      <div className="absolute inset-0 bg-black/40" aria-hidden />
      <div className="relative grid grid-cols-1 items-end gap-4 p-6 sm:grid-cols-2 sm:gap-6 sm:p-8">
        <div className={cn("order-2 flex h-full items-end justify-center", i % 2 ? "sm:order-2" : "sm:order-1")}>
          {/* eslint-disable-next-line @next/next/no-img-element -- static template artwork */}
          <img src={`${ART}/couple-${art}.webp`} alt="" width={440} height={660} loading="lazy" decoding="async" className="h-auto w-full max-w-[220px] object-contain drop-shadow-md" />
        </div>
        <div className={cn("order-1 flex flex-col justify-center text-center", i % 2 ? "sm:order-1" : "sm:order-2")}>
          <h3 className="wzks-script wzks-event-title">{name}</h3>
          {tagline && <p className="wzks-serif wzks-event-tag mt-2">{tagline}</p>}
          <Divider small className="my-5" />
          <dl className="space-y-3">
            {when && (
              <>
                <div>
                  <dt className="wzks-cinzel wzks-event-label">{s.date}</dt>
                  <dd className="wzks-serif wzks-event-value">{when.date}</dd>
                </div>
                <div>
                  <dt className="wzks-cinzel wzks-event-label">{s.time}</dt>
                  <dd className="wzks-serif wzks-event-value">{when.time}</dd>
                </div>
              </>
            )}
            {venue && (
              <div>
                <dt className="wzks-cinzel wzks-event-label">{s.venue}</dt>
                <dd className="wzks-serif wzks-event-value wzks-event-venue">{venue}</dd>
              </div>
            )}
          </dl>
        </div>
      </div>
    </li>
  );
}

export function KesarTimeline(p: SectionProps) {
  if (p.data.events.length === 0) return null;
  const s = kesarStrings[p.locale];
  return (
    <Shell id="timeline" tone="sage" width="max-w-6xl">
      <div className="mb-16 text-center">
        <h2 className="wzks-script wzks-h2 mt-2">{s.eventsTitle}</h2>
        <Divider />
      </div>
      <ol className="grid grid-cols-1 gap-8 lg:grid-cols-2">
        {p.data.events.map((e, i) => (
          <EventCard key={e.id} p={p} e={e} i={i} />
        ))}
      </ol>
    </Shell>
  );
}

/** "Awaiting your noble presence" with the couple's closing words (or the welcome message). */
export function KesarWelcome(p: SectionProps) {
  const s = kesarStrings[p.locale];
  const text = (p.data.closing && tr(p.data.closing, p.locale)) || tr(p.data.welcome, p.locale) || s.awaitingText;
  return (
    <Shell id="welcome" width="max-w-2xl" className="wzks-awaiting text-center">
      <h2 className="wzks-script wzks-h2">{s.awaitingTitle}</h2>
      <Divider />
      <p className="wzks-serif wzks-lead whitespace-pre-line">{text}</p>
    </Shell>
  );
}

export function KesarFamily(p: SectionProps) {
  const s = kesarStrings[p.locale];
  const groups = p.data.families.map((g) => ({ title: tr(g.title, p.locale), members: g.members }));
  if (groups.length === 0) return null;
  return (
    <Shell id="family" tone="sage" width="max-w-5xl" className="text-center">
      <p className="wzks-cinzel wzks-kicker">{s.withLove}</p>
      <h2 className="wzks-script wzks-h2 mt-2">{s.families}</h2>
      <Divider />
      <div className={cn("mt-10 grid gap-6", groups.length > 1 && "md:grid-cols-2")}>
        {groups.map((g, i) => (
          <div key={`${g.title}-${i}`} className="wzks-family-card">
            <p className="wzks-cinzel wzks-kicker">{g.title || s.graciousPresence}</p>
            <Divider small className="my-4" />
            <ul>
              {g.members.map((m) => (
                <li key={m} className="wzks-serif wzks-member">
                  {m}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </Shell>
  );
}

export function KesarVenue(p: SectionProps) {
  const s = kesarStrings[p.locale];
  const event = p.data.events.find((e) => e.venue || e.address || e.mapsUrl);
  const name = p.data.venue?.name ?? event?.venue;
  const address = p.data.venue?.address ?? event?.address;
  const map = safeUrl(p.data.venue?.mapsUrl ?? event?.mapsUrl);
  if (!name && !address && !map) return null;
  return (
    <Shell id="venue" width="max-w-4xl" className="text-center">
      <p className="wzks-cinzel wzks-kicker">{s.venueKicker}</p>
      <h2 className="wzks-script wzks-h2 mt-2">{s.whereWeCelebrate}</h2>
      <Divider />
      <p className="wzks-serif wzks-address mx-auto max-w-xl">{[name, address].filter(Boolean).join(", ")}</p>
      {map && (
        <a href={map} target="_blank" rel="noopener noreferrer" className="wzks-gold-btn mt-8">
          <Navigation className="size-4" aria-hidden />
          {p.t.directions}
        </a>
      )}
    </Shell>
  );
}

export function KesarFooter(p: SectionProps) {
  const s = kesarStrings[p.locale];
  const { groom, bride } = names(p);
  return (
    <footer id="footer" className="wzks-root wzks-footer px-6 py-16 text-center">
      <p className="wzks-cinzel wzks-footer-kicker">{s.withLove}</p>
      <p className="wzks-script wzks-footer-names mt-3">
        {groom} {p.t.and} {bride}
      </p>
      <div className="wzks-footer-rule my-5" aria-hidden>
        <span />
        <i>💐</i>
        <span />
      </div>
      {p.data.date && <p className="wzks-serif wzks-footer-date">{ordinalDate(p.data.date, p.locale)}</p>}
      {p.data.hashtag && <p className="wzks-cinzel wzks-footer-tag mt-3">{p.data.hashtag}</p>}
      <p className="wzks-footer-made mt-8">{p.t.madeWith}</p>
    </footer>
  );
}
