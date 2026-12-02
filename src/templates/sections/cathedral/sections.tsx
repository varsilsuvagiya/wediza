import type { CSSProperties, ReactNode } from "react";
import { ChevronDown, MapPin } from "lucide-react";
import { cn } from "@/lib/utils";
import { eventDateParts, longDate, photoTreatment, safeUrl, tr } from "../../engine/style";
import type { WeddingEventData } from "../../engine/types";
import { CountdownClock } from "../countdown-clock";
import type { SectionProps } from "../shared";
import { AddToCalendar } from "./calendar-button";
import { PolaroidStack, type PolaroidPhoto } from "./polaroids";
import { STACK_MAX } from "./poses";
import { cathedralStrings, weekdayOf } from "./strings";

/** Photos are black and white by default; a project can switch them back to colour. */
const DEFAULT_TREATMENT = "bw";

function names(p: SectionProps) {
  return { groom: tr(p.data.groom.name, p.locale), bride: tr(p.data.bride.name, p.locale) };
}

function Rule({ className }: { className?: string }) {
  return <div className={cn("wzc-rule", className)} aria-hidden />;
}

function Pad({ id, tone, children, className }: { id?: string; tone: "paper" | "ink"; children: ReactNode; className?: string }) {
  return (
    <section id={id} className={cn("reveal wzc-root wzc-pad", tone === "ink" ? "wzc-ink" : "wzc-paper", className)}>
      {children}
    </section>
  );
}

function Photo({ p, url, className }: { p: SectionProps; url: string; className?: string }) {
  // eslint-disable-next-line @next/next/no-img-element -- customer photos are pre-sized uploads
  return <img src={url} alt="" loading="lazy" decoding="async" data-treatment={photoTreatment(p.data, url, DEFAULT_TREATMENT)} className={className} />;
}

export function CathedralHero(p: SectionProps) {
  const s = cathedralStrings[p.locale];
  const { groom, bride } = names(p);
  const hero = safeUrl(p.data.heroImage);
  return (
    <header id="hero" className="wzc-root wzc-ink wzc-hero relative flex w-full items-center justify-center overflow-hidden">
      <div className="wzc-hero-media absolute inset-0" aria-hidden>
        {hero ? (
          // eslint-disable-next-line @next/next/no-img-element -- customer photo, pre-sized upload
          <img src={hero} alt="" fetchPriority="high" data-treatment={photoTreatment(p.data, hero, DEFAULT_TREATMENT)} className="size-full object-cover" />
        ) : (
          <div className="wzc-hero-plain" />
        )}
        <div className="wzc-hero-shade absolute inset-0" />
      </div>
      <div className="relative z-10 flex w-full flex-col items-center px-6 text-center">
        {p.data.blessing && <p className="wzc-bless whitespace-pre-line">{p.data.blessing}</p>}
        <p className="wzc-kicker wzc-kicker-hero">{p.t.withFamilies}</p>
        <h1 className="wzc-names">
          <span className="wzc-name">{groom}</span>
          <span className="wzc-and" aria-hidden>
            <i />
            <em>{s.and}</em>
            <i />
          </span>
          <span className="sr-only">{p.t.and}</span>
          <span className="wzc-name">{bride}</span>
        </h1>
        <p className="wzc-request">{s.request}</p>
      </div>
      <a href="#invitation" className="wzc-scroll" aria-label={p.t.scrollDown}>
        <ChevronDown className="size-5" aria-hidden />
      </a>
    </header>
  );
}

export function CathedralInvitation(p: SectionProps) {
  const s = cathedralStrings[p.locale];
  const { groom, bride } = names(p);
  const text = tr(p.data.invitation, p.locale);
  return (
    <Pad id="invitation" tone="paper" className="text-center">
      <div className="mx-auto max-w-3xl">
        <p className="wzc-kicker">{s.promise}</p>
        {text && <blockquote className="wzc-quote whitespace-pre-line">{text}</blockquote>}
        <Rule className="mx-auto my-14 w-32" />
        <h2 className="wzc-couple">
          {groom} <span className="wzc-couple-amp">{p.t.and}</span> {bride}
        </h2>
        {p.data.date && (
          <p className="wzc-kicker wzc-tracked mt-6">
            {weekdayOf(p.data.date, p.locale)} · {longDate(p.data.date, p.locale)}
          </p>
        )}
      </div>
    </Pad>
  );
}

/** Floating specks behind the countdown (pure CSS, one-off positions). */
const specks = Array.from({ length: 24 }, (_, i) => ({ left: (i * 37) % 100, delay: (i % 8) * 0.7, duration: 8 + (i % 5) }));

export function CathedralCountdown(p: SectionProps) {
  if (!p.data.date) return null;
  const s = cathedralStrings[p.locale];
  const first = p.data.events.find((e) => e.startsAt);
  const target = first?.startsAt ?? `${p.data.date}T00:00:00+05:30`;
  const when = eventDateParts(first?.startsAt ?? null, p.locale);
  return (
    <Pad id="countdown" tone="ink" className="wzc-countdown relative overflow-hidden text-center">
      <div className="wzc-specks" aria-hidden>
        {specks.map((d, i) => (
          <span key={i} style={{ left: `${d.left}%`, animationDelay: `${d.delay}s`, animationDuration: `${d.duration}s` } as CSSProperties} />
        ))}
      </div>
      <div className="relative mx-auto max-w-4xl">
        <p className="wzc-kicker">{s.countingDays}</p>
        <h2 className="w-display wzc-h2">{s.countdownTitle}</h2>
        <Rule className="mx-auto my-10 w-24" />
        <div className="wzc-clock mx-auto mt-12">
          <CountdownClock
            target={target}
            labels={{ days: p.t.days, hours: p.t.hours, minutes: p.t.minutes, seconds: p.t.seconds, married: p.t.married }}
            style="boxes"
          />
        </div>
        <p className="wzc-kicker wzc-tracked mt-12">{when ? `${when.date} · ${when.time}` : longDate(p.data.date, p.locale)}</p>
      </div>
    </Pad>
  );
}

function eventTitle(e: WeddingEventData, locale: SectionProps["locale"]) {
  return tr(e.name, locale);
}

function EventLinks({ p, e, tone }: { p: SectionProps; e: WeddingEventData; tone: "paper" | "ink" }) {
  const s = cathedralStrings[p.locale];
  const map = safeUrl(e.mapsUrl);
  const where = [e.venue, e.address].filter(Boolean).join(", ");
  return (
    <div className={cn("flex flex-wrap gap-3", tone === "ink" && "justify-center")}>
      {map && (
        <a href={map} target="_blank" rel="noopener noreferrer" className={cn("wzc-btn", tone === "ink" ? "wzc-btn-line" : "wzc-btn-solid")}>
          <MapPin className="size-3.5" aria-hidden />
          {s.viewLocation}
          <span className="sr-only"> ({eventTitle(e, p.locale)})</span>
        </a>
      )}
      {e.startsAt && (
        <AddToCalendar
          event={{ uid: `${e.id}@wediza`, title: eventTitle(e, p.locale), start: e.startsAt, end: e.endsAt, location: where || null, description: tr(e.description, p.locale) || null }}
          label={s.addToCalendar}
          className={cn("wzc-btn", tone === "ink" ? "wzc-btn-line" : "wzc-btn-solid")}
        />
      )}
    </div>
  );
}

function Detail({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <p className="wzc-kicker wzc-tracked">{label}</p>
      <p className="wzc-detail">{children}</p>
    </div>
  );
}

export function CathedralTimeline(p: SectionProps) {
  if (p.data.events.length === 0) return null;
  const s = cathedralStrings[p.locale];
  let paperIndex = 0;
  return (
    <div id="timeline">
      {p.data.events.map((e, i) => {
        const date = eventDateParts(e.startsAt, p.locale);
        const image = safeUrl(e.image);
        const tagline = tr(e.tagline, p.locale);
        const description = tr(e.description, p.locale);
        const venue = e.venue;
        if (i % 2 === 1) {
          // Dark, centred
          return (
            <Pad key={e.id} tone="ink" className="text-center">
              <div className="mx-auto max-w-2xl">
                <Rule className="mx-auto w-32" />
                <p className="wzc-kicker mt-10">{tagline || s.celebration}</p>
                <h2 className="w-display wzc-h2">{eventTitle(e, p.locale)}</h2>
                <div className="wzc-lines">
                  {date && <p>{`${date.weekday}, ${date.date}`}</p>}
                  {date && <p>{date.time}</p>}
                  {venue && (
                    <div>
                      <p>{venue}</p>
                      {e.address && <p className="wzc-sub">{e.address}</p>}
                    </div>
                  )}
                  {description && <p className="wzc-sub whitespace-pre-line">{description}</p>}
                </div>
                <div className="mt-12">
                  <EventLinks p={p} e={e} tone="ink" />
                </div>
                {i === p.data.events.length - 1 && <Rule className="mx-auto mt-20 w-32" />}
              </div>
            </Pad>
          );
        }
        // Light, photograph beside the details
        const flip = paperIndex++ % 2 === 1;
        return (
          <Pad key={e.id} tone="paper">
            <div className={cn("mx-auto grid max-w-6xl items-center gap-16", image && "md:grid-cols-2")}>
              {image && <Photo p={p} url={image} className={cn("wzc-event-photo", flip && "md:order-2")} />}
              <div className={cn(!image && "mx-auto max-w-2xl text-center")}>
                <p className="wzc-kicker">{tagline || s.celebration}</p>
                <h2 className="w-display wzc-h2">{eventTitle(e, p.locale)}</h2>
                <Rule className={cn("mt-8 w-24", !image && "mx-auto")} />
                <div className="wzc-details">
                  {date && <Detail label={s.date}>{`${date.weekday}, ${date.date}`}</Detail>}
                  {date && <Detail label={s.time}>{date.time}</Detail>}
                  {(venue || e.address) && (
                    <Detail label={p.t.venue}>
                      {venue}
                      {e.address && <span className="wzc-sub block">{e.address}</span>}
                    </Detail>
                  )}
                  {e.dressCode && <Detail label={p.t.dressCode}>{e.dressCode}</Detail>}
                </div>
                {description && <p className="wzc-copy mt-8 whitespace-pre-line">{description}</p>}
                <div className={cn("mt-12", !image && "flex justify-center")}>
                  <EventLinks p={p} e={e} tone="paper" />
                </div>
              </div>
            </div>
          </Pad>
        );
      })}
    </div>
  );
}

export function CathedralVenue(p: SectionProps) {
  const s = cathedralStrings[p.locale];
  const event = p.data.events.find((e) => e.venue || e.address || e.mapsUrl);
  const name = p.data.venue?.name ?? event?.venue;
  const address = p.data.venue?.address ?? event?.address;
  const map = safeUrl(p.data.venue?.mapsUrl ?? event?.mapsUrl);
  if (!name && !address && !map) return null;
  return (
    <Pad id="venue" tone="paper" className="text-center">
      <div className="mx-auto max-w-2xl">
        <p className="wzc-kicker">{p.t.venue}</p>
        <h2 className="w-display wzc-h2">{name || p.t.venue}</h2>
        <Rule className="mx-auto mt-8 w-24" />
        {address && <p className="wzc-copy mx-auto mt-8 max-w-md whitespace-pre-line">{address}</p>}
        {map && (
          <a href={map} target="_blank" rel="noopener noreferrer" className="wzc-btn wzc-btn-solid mt-10">
            <MapPin className="size-3.5" aria-hidden />
            {s.viewLocation}
          </a>
        )}
      </div>
    </Pad>
  );
}

export function CathedralGallery(p: SectionProps) {
  const s = cathedralStrings[p.locale];
  const all: PolaroidPhoto[] = p.data.gallery
    .map((g) => ({ url: safeUrl(g.url), caption: g.alt ?? "" }))
    .filter((g): g is { url: string; caption: string } => !!g.url)
    .map((g) => ({ ...g, treatment: photoTreatment(p.data, g.url, DEFAULT_TREATMENT) }));
  if (all.length === 0) return null;
  return <PolaroidStack photos={all.slice(0, STACK_MAX)} extra={all.slice(STACK_MAX)} kicker={s.momentsKicker} title={p.t.momentsTitle} />;
}

export function CathedralFooter(p: SectionProps) {
  const { groom, bride } = names(p);
  const closing = tr(p.data.closing, p.locale);
  const photoUrl = safeUrl(p.data.gallery[1]?.url ?? p.data.gallery[0]?.url ?? p.data.heroImage);
  return (
    <footer id="footer" className="wzc-root wzc-ink">
      {(photoUrl || closing) && (
        <div className="wzc-closing">
          <div className="mx-auto max-w-3xl text-center">
            {photoUrl && <Photo p={p} url={photoUrl} className="wzc-closing-photo" />}
            {closing && <blockquote className="wzc-quote wzc-quote-sm whitespace-pre-line">{closing}</blockquote>}
          </div>
        </div>
      )}
      <div className="wzc-colophon">
        <p className="wzc-script wzc-footer-names">
          {groom} {p.t.and} {bride}
        </p>
        {p.data.date && <p className="wzc-kicker wzc-tracked mt-2">{longDate(p.data.date, p.locale)}</p>}
        <Rule className="mx-auto my-6 w-16" />
        <p className="wzc-kicker wzc-tracked">{p.t.madeWith}</p>
      </div>
    </footer>
  );
}
