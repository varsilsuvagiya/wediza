import type { CSSProperties, ReactNode } from "react";
import { MapPin, Navigation } from "lucide-react";
import { cn } from "@/lib/utils";
import { eventDateParts, longDate, safeUrl, tr } from "../../engine/style";
import { CountdownClock } from "../countdown-clock";
import { ScratchCard } from "../scratch-card";
import type { SectionProps } from "../shared";
import { ART, Bells, Flourish, Monogram, Petals } from "./art";
import { dakshinStrings, eventArt, joinLine, seeded, type EventArt } from "./strings";

function names(p: SectionProps) {
  return { groom: tr(p.data.groom.name, p.locale), bride: tr(p.data.bride.name, p.locale) };
}

/** Cream section with the faint floral page art behind it. */
function Section({ id, children, className, art = true }: { id: string; children: ReactNode; className?: string; art?: boolean }) {
  return (
    <section id={id} className={cn("reveal wzd-root wzd-section relative overflow-hidden", className)}>
      {art && <div className="wzd-page-art" aria-hidden />}
      <div className="relative z-[1] mx-auto w-full max-w-4xl">{children}</div>
    </section>
  );
}

export function DakshinHero(p: SectionProps) {
  const s = dakshinStrings[p.locale];
  const { groom, bride } = names(p);
  const groomParents = tr(p.data.groom.parents, p.locale);
  const brideParents = tr(p.data.bride.parents, p.locale);
  const invitation = tr(p.data.invitation, p.locale);
  return (
    <header id="hero" className="wzd-root wzd-hero relative flex min-h-[100svh] w-full flex-col items-center justify-between overflow-hidden px-6 pt-12 pb-0">
      <div className="wzd-hero-art absolute inset-0" aria-hidden />
      <Petals />
      <Bells />
      <h1 className="sr-only">{`${groom} ${p.t.weds} ${bride}`}</h1>
      <div className="relative z-[11] mx-auto mt-12 flex w-full max-w-2xl flex-col items-center text-center sm:mt-16">
        {/* eslint-disable-next-line @next/next/no-img-element -- static template artwork */}
        <img src={`${ART}/ganesh.webp`} width={256} height={373} alt="" fetchPriority="high" className="wzd-ganesh mx-auto h-20 w-auto sm:h-24" />
        <p className="wzd-pill mt-3">{s.invocation}</p>
        {p.data.blessing && (
          <div className="wzd-shloka-card mt-4">
            <p lang="sa" className="wzd-shloka whitespace-pre-line">
              {p.data.blessing}
            </p>
          </div>
        )}
        <p className="wzd-request mt-6 whitespace-pre-line">{invitation || s.requestHonor}</p>
        <div className="mt-6 flex flex-col items-center">
          <p className="wzd-name" aria-hidden>
            {groom}
          </p>
          {groomParents && (
            <p className="wzd-parents">
              {s.sonOf} {groomParents}
            </p>
          )}
        </div>
        <div className="wzd-weds my-3" aria-hidden>
          <span />
          <em>{p.t.weds}</em>
          <span />
        </div>
        <div className="flex flex-col items-center">
          <p className="wzd-name" aria-hidden>
            {bride}
          </p>
          {brideParents && (
            <p className="wzd-parents">
              {s.daughterOf} {brideParents}
            </p>
          )}
        </div>
      </div>
      {/* eslint-disable-next-line @next/next/no-img-element -- static template artwork */}
      <img src={`${ART}/shiva-parvati.webp`} width={404} height={452} alt="" className="relative z-[11] mt-8 w-full max-w-[280px] sm:max-w-[340px]" />
    </header>
  );
}

export function DakshinCountdown(p: SectionProps) {
  if (!p.data.date) return null;
  const s = dakshinStrings[p.locale];
  const { groom, bride } = names(p);
  const target = p.data.events.find((e) => e.startsAt)?.startsAt ?? `${p.data.date}T00:00:00+05:30`;
  return (
    <Section id="countdown" className="wzd-cream text-center">
      <div className="mx-auto max-w-3xl">
        <h2 className="wzd-cinzel wzd-h2-sm">{p.t.saveTheDate}</h2>
        <Flourish />
        <div className="wzd-scratch mt-8">
          <ScratchCard foil="maroon" ink="#f8d7a8" showMonogram={false} label={s.scratch} hint={p.t.scratchHint} monogram={`${groom.trim()[0] ?? ""}${bride.trim()[0] ?? ""}`}>
            <div>
              <p className="wzd-cinzel wzd-reveal-kicker">{p.t.saveTheDate}</p>
              <p className="wzd-cinzel wzd-reveal-date mt-1">{longDate(p.data.date, p.locale)}</p>
            </div>
          </ScratchCard>
        </div>
        <div className="wzd-clock mx-auto mt-10">
          <CountdownClock
            target={target}
            labels={{ days: p.t.days, hours: p.t.hours, minutes: p.t.minutes, seconds: p.t.seconds, married: p.t.married }}
            style="boxes"
          />
        </div>
      </div>
    </Section>
  );
}

/** Light decorations that belong to each card's artwork (seeded, pure CSS). */
function CardDecor({ art }: { art: EventArt }) {
  if (art === "haldi")
    return (
      <div className="wzd-decor wzd-turmeric" aria-hidden>
        {Array.from({ length: 15 }, (_, i) => (
          <span key={i} style={{ left: `${Math.round(seeded(i, 7) * 100)}%`, top: `${10 + Math.round(seeded(i, 8) * 80)}%`, animationDelay: `${(seeded(i, 9) * 3).toFixed(2)}s`, animationDuration: `${(2.5 + seeded(i, 10) * 3).toFixed(2)}s` } as CSSProperties} />
        ))}
      </div>
    );
  if (art === "sangeet")
    return (
      <div className="wzd-decor" aria-hidden>
        <div className="wzd-lights">
          {Array.from({ length: 12 }, (_, i) => (
            <span key={i} style={{ animationDelay: `${(i * 0.18).toFixed(2)}s` }} />
          ))}
        </div>
        {["♪", "♫", "♪", "♫"].map((n, i) => (
          <span key={i} className="wzd-note" style={{ left: `${15 + Math.round(seeded(i, 11) * 70)}%`, animationDelay: `${(i * 1.6).toFixed(1)}s` }}>
            {n}
          </span>
        ))}
      </div>
    );
  if (art === "mehndi")
    return (
      <>
        {(["left", "right"] as const).map((side) => (
          <svg key={side} viewBox="0 0 100 100" className={cn("wzd-vine", side === "right" && "wzd-vine-r")} aria-hidden focusable="false">
            <path d="M0 20c10 0 20-10 20-20M0 40c20 0 40-20 40-40M0 60c30 0 60-30 60-60M0 80c40 0 80-40 80-80" />
            <circle cx="10" cy="10" r="3" />
            <circle cx="30" cy="30" r="3" />
            <circle cx="50" cy="50" r="3" />
          </svg>
        ))}
      </>
    );
  return null;
}

export function DakshinTimeline(p: SectionProps) {
  if (p.data.events.length === 0) return null;
  const s = dakshinStrings[p.locale];
  const { groom, bride } = names(p);
  return (
    <Section id="timeline" className="wzd-cream" art={false}>
      <div className="text-center">
        <h2 className="wzd-cinzel wzd-h2">{s.eventsTitle}</h2>
        <p className="wzd-cinzel wzd-kicker mt-1">{s.celebrateWithUs}</p>
        <Flourish />
      </div>
      <ol className="mt-12 space-y-16">
        {p.data.events.map((e, i) => {
          const art = eventArt(e.kind, i);
          const date = eventDateParts(e.startsAt, p.locale);
          const tagline = tr(e.tagline, p.locale);
          const description = tr(e.description, p.locale);
          const program = e.program ?? [];
          return (
            <li key={e.id} className="wzd-event" data-art={art}>
              {/* eslint-disable-next-line @next/next/no-img-element -- static template artwork */}
              <img src={`${ART}/event-${art}.webp`} width={900} height={900} alt="" loading="lazy" decoding="async" className="wzd-event-bg" />
              <CardDecor art={art} />
              <div className="wzd-event-glass">
                <Monogram groom={groom} bride={bride} className="size-12" />
                <p className="wzd-cinzel wzd-join mt-3">{joinLine(e, s)}</p>
                {tagline && <p className="wzd-tagline mt-1">{tagline}</p>}
                <div className="wzd-glass-rule" aria-hidden />
                <h3 className="wzd-cinzel wzd-event-title">{tr(e.name, p.locale)}</h3>
                {date && (
                  <p className="wzd-cinzel wzd-event-pill mt-4">
                    {date.date} <span aria-hidden>|</span> {date.time}
                  </p>
                )}
                {program.length > 0 && (
                  <ul className="wzd-program mt-4">
                    {program.map((item, j) => (
                      <li key={j}>
                        <span>✦ {tr(item.title, p.locale)}</span>
                        <span className="font-semibold">{item.time}</span>
                      </li>
                    ))}
                  </ul>
                )}
                {e.venue && (
                  <p className="wzd-event-venue mt-4">
                    <MapPin className="size-4 shrink-0" aria-hidden />
                    {e.venue}
                  </p>
                )}
                {description && <p className="wzd-event-copy mt-2 whitespace-pre-line">{description}</p>}
              </div>
              {/* eslint-disable-next-line @next/next/no-img-element -- static template artwork */}
              <img src={`${ART}/couple-${art}.webp`} alt="" loading="lazy" decoding="async" className="wzd-event-couple" />
            </li>
          );
        })}
      </ol>
    </Section>
  );
}

export function DakshinDressCode(p: SectionProps) {
  const items = p.data.events.map((e, i) => ({ e, art: eventArt(e.kind, i) })).filter(({ e }) => e.dressCode || (e.colors?.length ?? 0) > 0);
  if (items.length === 0) return null;
  const s = dakshinStrings[p.locale];
  const { groom, bride } = names(p);
  return (
    <Section id="dresscode" className="wzd-cream-2">
      <div className="text-center">
        <Monogram groom={groom} bride={bride} className="mx-auto size-14" />
        <h2 className="wzd-cinzel wzd-h2 mt-2">{s.wardrobe}</h2>
        <Flourish />
      </div>
      <div className="mt-12 grid grid-cols-1 gap-8 md:grid-cols-2 md:gap-12">
        {items.map(({ e, art }) => (
          <article key={e.id} className="wzd-dress" data-art={art}>
            {/* eslint-disable-next-line @next/next/no-img-element -- static template artwork */}
            <img src={`${ART}/dress-${art}.webp`} width={200} height={200} alt="" loading="lazy" decoding="async" className="wzd-dress-icon" />
            <div className="min-w-0 space-y-1">
              <h3 className="wzd-cinzel wzd-dress-title">{tr(e.name, p.locale)}</h3>
              {e.dressCode && <p className="wzd-dress-script">{e.dressCode}</p>}
              {(e.colors?.length ?? 0) > 0 && (
                <ul className="flex flex-wrap gap-2 pt-2">
                  {e.colors!.map((c) => (
                    <li key={c.hex + c.name} className="wzd-swatch">
                      <span style={{ background: c.hex }} aria-hidden />
                      {c.name}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </article>
        ))}
      </div>
    </Section>
  );
}

export function DakshinFamily(p: SectionProps) {
  const s = dakshinStrings[p.locale];
  const closing = tr(p.data.closing, p.locale);
  const groups = p.data.families.map((g) => ({ title: tr(g.title, p.locale), members: g.members }));
  if (!closing && groups.length === 0) return null;
  return (
    <Section id="family" className="wzd-cream text-center">
      <div className="mx-auto max-w-2xl">
        <h2 className="wzd-script wzd-h2-script">{s.awaiting}</h2>
        <Flourish />
        {closing && <p className="wzd-closing whitespace-pre-line">{closing}</p>}
        {groups.map((g, i) => (
          <div key={`${g.title}-${i}`}>
            <div className="wzd-mini-rule" aria-hidden />
            <p className="wzd-cinzel wzd-kicker">{g.title}</p>
            <ul className="wzd-script wzd-family-names mt-1">
              {g.members.map((m) => (
                <li key={m}>{m}</li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </Section>
  );
}

export function DakshinVenue(p: SectionProps) {
  const s = dakshinStrings[p.locale];
  const event = p.data.events.find((e) => e.venue || e.address || e.mapsUrl);
  const name = p.data.venue?.name ?? event?.venue;
  const address = p.data.venue?.address ?? event?.address;
  const map = safeUrl(p.data.venue?.mapsUrl ?? event?.mapsUrl);
  if (!name && !address && !map) return null;
  return (
    <Section id="venue" className="wzd-cream-2 text-center">
      <p className="wzd-cinzel wzd-kicker">{s.whereWeCelebrate}</p>
      <h2 className="wzd-script wzd-h2-script mt-2">{name || p.t.venue}</h2>
      <Flourish />
      <p className="wzd-venue-copy mx-auto max-w-xl">
        {s.joinVenue}
        <br />
        <span className="wzd-venue-line">
          <MapPin className="size-4 shrink-0" aria-hidden />
          {[name, address].filter(Boolean).join(", ")}
        </span>
        <span className="wzd-venue-sub">{s.foreverBegins}</span>
      </p>
      {map && (
        <a href={map} target="_blank" rel="noopener noreferrer" className="wzd-gold-btn mt-8">
          <Navigation className="size-4" aria-hidden />
          {p.t.directions}
        </a>
      )}
    </Section>
  );
}

/** "21 – 24 January 2027" from the events, or the wedding date. */
function dateRange(p: SectionProps): string {
  const days = p.data.events
    .map((e) => e.startsAt)
    .filter((d): d is string => !!d)
    .map((d) => new Date(d).getTime())
    .sort((a, b) => a - b);
  if (days.length < 2) return longDate(p.data.date, p.locale);
  const fmt = (t: number, o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat(`${p.locale}-IN`, { ...o, timeZone: "Asia/Kolkata" }).format(t);
  const first = days[0];
  const last = days[days.length - 1];
  const full = { day: "numeric", month: "long", year: "numeric" } as const;
  if (fmt(first, full) === fmt(last, full)) return fmt(last, full);
  if (fmt(first, { month: "long", year: "numeric" }) === fmt(last, { month: "long", year: "numeric" })) return `${fmt(first, { day: "numeric" })} – ${fmt(last, full)}`;
  return `${fmt(first, full)} – ${fmt(last, full)}`;
}

export function DakshinFooter(p: SectionProps) {
  const s = dakshinStrings[p.locale];
  const { groom, bride } = names(p);
  return (
    <footer id="footer" className="wzd-root wzd-footer relative overflow-hidden px-6 pt-16 pb-24 text-center">
      <p className="wzd-cinzel wzd-footer-kicker">{s.withLove}</p>
      <p className="wzd-script wzd-footer-names mt-3">
        {groom} {p.t.and} {bride}
      </p>
      <div className="wzd-footer-heart my-5" aria-hidden>
        <span />
        <svg viewBox="0 0 24 24" className="size-6" focusable="false">
          <path d="M12 21s-7.5-4.6-9.6-9.2C.9 8.4 3 4.5 6.6 4.5c2 0 3.4 1.1 4.2 2.4h2.4c.8-1.3 2.2-2.4 4.2-2.4 3.6 0 5.7 3.9 4.2 7.3C19.5 16.4 12 21 12 21Z" fill="#e11d48" />
        </svg>
        <span />
      </div>
      {(p.data.date || p.data.events.length > 0) && <p className="wzd-footer-date">{dateRange(p)}</p>}
      {p.data.hashtag && <p className="wzd-cinzel wzd-footer-tag mt-3">{p.data.hashtag}</p>}
      <p className="wzd-footer-made mt-8">{p.t.madeWith}</p>
    </footer>
  );
}
