import { MapPin } from "lucide-react";
import { eventDateParts, longDate, safeUrl, tr } from "../engine/style";
import type { WeddingEventData } from "../engine/types";
import { Heading, Ornament, Shell, type SectionProps } from "./shared";
import { CountdownClock } from "./countdown-clock";
import { cn } from "@/lib/utils";

/** Target moment: the ceremony event if present, else 00:00 IST on the wedding date. */
function weddingMoment(p: SectionProps): string | null {
  const ceremony = p.data.events.find((e) => e.kind === "ceremony" && e.startsAt);
  if (ceremony?.startsAt) return ceremony.startsAt;
  return p.data.date ? `${p.data.date}T00:00:00+05:30` : null;
}

export function Countdown(p: SectionProps) {
  const target = weddingMoment(p);
  if (!target) return null;
  const style = ({ rajwada: "boxes", kesariya: "boxes", gulbahar: "boxes", shwet: "inline", noor: "film" } as const)[p.variant];
  return (
    <Shell id="countdown" narrow={style !== "inline"} className={style !== "inline" ? "text-center" : undefined}>
      {style === "inline" ? <p className="w-label mb-6">{p.t.untilWedding}</p> : <Heading label={p.t.saveTheDate} title={p.t.untilWedding} />}
      <div className={cn(style !== "inline" && "mt-10")}>
        <CountdownClock target={target} style={style} labels={{ days: p.t.days, hours: p.t.hours, minutes: p.t.minutes, seconds: p.t.seconds, married: p.t.married }} />
      </div>
    </Shell>
  );
}

function MapLink({ url, label, className }: { url: string | null; label: string; className?: string }) {
  const safe = safeUrl(url);
  if (!safe) return null;
  return (
    <a href={safe} target="_blank" rel="noopener noreferrer" className={cn("w-btn", className)}>
      <MapPin className="size-4" aria-hidden /> {label}
    </a>
  );
}

export function Timeline(p: SectionProps) {
  const events = p.data.events;
  if (events.length === 0) return null;
  const layout = ({ rajwada: "cards", kesariya: "cards", gulbahar: "line", shwet: "table", noor: "film" } as const)[p.variant];

  if (layout === "film")
    return (
      <section id="timeline" className="reveal py-20 sm:py-28">
        <div className="px-6">
          <Heading label={p.t.events} title={p.t.schedule} />
        </div>
        <ol className="mt-12 flex snap-x snap-mandatory gap-4 overflow-x-auto px-6 pb-4 [scrollbar-width:none] sm:justify-center">
          {events.map((e, i) => {
            const d = eventDateParts(e.startsAt, p.locale);
            return (
              <li key={e.id} className="w-surface flex w-72 shrink-0 snap-center flex-col border border-[var(--w-line)] p-6">
                <p className="w-label">{String(i + 1).padStart(2, "0")}</p>
                <h3 className="w-display mt-6 text-3xl">{tr(e.name, p.locale)}</h3>
                {d && <p className="w-muted mt-2 text-sm">{d.weekday}, {d.date} · {d.time}</p>}
                <EventDetails e={e} p={p} />
              </li>
            );
          })}
        </ol>
      </section>
    );

  if (layout === "table")
    return (
      <Shell id="timeline">
        <Heading label={p.t.events} title={p.t.schedule} align="left" />
        <ol className="mt-10 border-t border-[var(--w-text)]">
          {events.map((e) => {
            const d = eventDateParts(e.startsAt, p.locale);
            return (
              <li key={e.id} className="grid gap-2 border-b border-[var(--w-line)] py-6 sm:grid-cols-[180px_1fr_auto] sm:items-baseline sm:gap-8">
                <p className="w-muted text-sm">{d ? `${d.date} · ${d.time}` : ""}</p>
                <div>
                  <h3 className="w-display text-2xl">{tr(e.name, p.locale)}</h3>
                  <p className="w-muted mt-1 text-sm">{[e.venue, e.dressCode && `${p.t.dressCode}: ${e.dressCode}`].filter(Boolean).join(" · ")}</p>
                  {tr(e.description, p.locale) && <p className="mt-1 text-sm">{tr(e.description, p.locale)}</p>}
                </div>
                <MapLink url={e.mapsUrl} label={p.t.directions} className="justify-self-start" />
              </li>
            );
          })}
        </ol>
      </Shell>
    );

  if (layout === "line")
    return (
      <Shell id="timeline" narrow>
        <Heading label={p.t.events} title={p.t.schedule} />
        <ol className="relative mt-14 ml-3 border-l border-[var(--w-line)]">
          {events.map((e) => {
            const d = eventDateParts(e.startsAt, p.locale);
            return (
              <li key={e.id} className="relative pb-12 pl-8 last:pb-0">
                <span className="absolute top-1.5 -left-[7px] size-3.5 rounded-full border-2 border-[var(--w-bg)] bg-[var(--w-accent)]" aria-hidden />
                {d && <p className="w-label">{d.weekday} · {d.date}</p>}
                <h3 className="w-script mt-1 text-4xl">{tr(e.name, p.locale)}</h3>
                <EventDetails e={e} p={p} time={d?.time} />
              </li>
            );
          })}
        </ol>
      </Shell>
    );

  return (
    <Shell id="timeline">
      <Heading label={p.t.events} title={p.t.schedule} />
      <Ornament kind="diamond" className="mt-6" />
      <ol className="mt-12 grid gap-5 sm:grid-cols-2">
        {events.map((e) => {
          const d = eventDateParts(e.startsAt, p.locale);
          return (
            <li key={e.id} className="w-surface w-radius border border-[var(--w-line)] p-7 text-center">
              {d && (
                <div className="mx-auto mb-4 w-fit border-b border-[var(--w-accent)] pb-2">
                  <p className="w-display text-4xl leading-none text-[var(--w-accent)]">{d.day}</p>
                  <p className="w-label mt-1">{d.month}</p>
                </div>
              )}
              <h3 className="w-display text-[calc(1.8rem*var(--w-scale))]">{tr(e.name, p.locale)}</h3>
              <EventDetails e={e} p={p} time={d?.time} center />
            </li>
          );
        })}
      </ol>
    </Shell>
  );
}

function EventDetails({ e, p, time, center }: { e: WeddingEventData; p: SectionProps; time?: string; center?: boolean }) {
  const desc = tr(e.description, p.locale);
  return (
    <div className={cn("mt-3 space-y-1 text-sm", center && "flex flex-col items-center")}>
      {time && <p>{time}</p>}
      {e.venue && <p className="font-medium">{e.venue}</p>}
      {e.address && <p className="w-muted">{e.address}</p>}
      {e.dressCode && (
        <p className="w-muted">
          {p.t.dressCode}: {e.dressCode}
        </p>
      )}
      {desc && <p>{desc}</p>}
      <div className="pt-3">
        <MapLink url={e.mapsUrl} label={p.t.directions} />
      </div>
    </div>
  );
}

export function Venue(p: SectionProps) {
  const v = p.data.venue;
  if (!v?.name && !v?.address) return null;
  const editorial = p.variant === "shwet";
  return (
    <Shell id="venue" narrow={!editorial} className={editorial ? undefined : "text-center"}>
      <div className={cn(editorial ? "grid gap-8 border-t border-[var(--w-text)] pt-8 sm:grid-cols-[1fr_2fr]" : "w-surface w-radius border border-[var(--w-line)] px-6 py-14")}>
        <p className="w-label">{p.t.venue}</p>
        <div>
          <h2 className="w-display w-h2 mt-3">{v.name}</h2>
          {v.address && <p className="w-muted mt-3">{v.address}</p>}
          {p.data.date && <p className="mt-2">{longDate(p.data.date, p.locale)}</p>}
          <div className="mt-8">
            <MapLink url={v.mapsUrl} label={p.t.directions} className="w-btn-solid" />
          </div>
        </div>
      </div>
    </Shell>
  );
}
