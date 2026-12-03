import { Fragment, type ReactNode } from "react";
import { longDate, safeUrl, tr } from "../../../engine/style";
import type { TravelIcon, WeddingData } from "../../../engine/types";
import type { SectionProps } from "../../shared";
import { DsiCountdown } from "../countdown";
import { dateText, eventWhen, eventsCount, onwardsTime, weddingMoment } from "../format";
import { ScratchDate } from "../scratch-date";
import type { materials } from "../materials";
import { CultureChrome } from "./chrome";
import { CalendarButton, MapEmbed, RsvpForm } from "./parts";
import { cultureUi, type CultureCopy } from "./ui";

/**
 * Sections shared by the regional ("culture") wedding templates. The markup follows the original pages; a template
 * passes its own words (CultureCopy) and, where it has one, a decorative `art` layer.
 */

const names = (p: SectionProps) => ({ groom: tr(p.data.groom.name, p.locale), bride: tr(p.data.bride.name, p.locale) });
const city = (p: SectionProps) => tr(p.data.city, p.locale);
const enabled = (p: SectionProps, key: string) => p.config.sections.some((s) => s.key === key && s.enabled);
const siteUrl = (u: string | null | undefined) => safeUrl(u) ?? (u && u.startsWith("/") && !u.startsWith("//") ? u : null);

/** Text with its line breaks kept. */
export function Lines({ text }: { text: string }) {
  return (
    <>
      {text.split("\n").map((l, i) => (
        <Fragment key={i}>
          {i > 0 && <br />}
          {l}
        </Fragment>
      ))}
    </>
  );
}

const ICONS: Record<TravelIcon, string> = { plane: "✈", train: "🚆", car: "🚗", hotel: "🏨", weather: "☀️", info: "ℹ️" };

function mapsHref(p: SectionProps, e: WeddingData["events"][number]) {
  return safeUrl(e.mapsUrl) ?? `https://maps.google.com/?q=${encodeURIComponent([e.venue, e.address, city(p)].filter(Boolean).join(", "))}`;
}

type Head = { kicker: string; title: string; em: string };
function Heading({ h, rv = true }: { h: Head; rv?: boolean }) {
  return (
    <>
      <div className={`kick center${rv ? " rv" : ""}`}>{h.kicker}</div>
      <h2 className={`title center${rv ? " rv" : ""}`}>
        <span>{h.title}</span> <em>{h.em}</em>
      </h2>
    </>
  );
}

/** Names, date and place over the template's own art. Also mounts the dock, toast and scroll reveal of the page. */
export function CultureHero({ p, c, preset, art }: { p: SectionProps; c: CultureCopy; preset: string; art?: ReactNode }) {
  const ui = cultureUi[p.locale];
  const { groom, bride } = names(p);
  return (
    <>
      <CultureChrome
        ui={ui}
        gate={p.config.motion.intro !== "none"}
        hasRsvp={p.data.rsvp.enabled && enabled(p, "rsvp")}
        hasEvents={p.data.events.length > 0 && enabled(p, "timeline")}
        song={siteUrl(p.data.music?.url)}
        preset={preset}
        shareTitle={`${groom} ${p.t.and} ${bride}`}
        shareUrl={p.live?.url ?? null}
      />
      <section className="hero" id="top">
        {art}
        <h1 className="sr-only">
          {groom} {p.t.and} {bride}
        </h1>
        <div className="in">
          <small className="kick">{c.heroKicker}</small>
          <div className="names" aria-hidden>{groom}</div>
          <div className="amp">{c.heroJoiner}</div>
          <div className="names" aria-hidden>{bride}</div>
          {p.data.date && <div className="when">{dateText(p.data.date, p.locale)}</div>}
          {city(p) && <div className="where">{city(p)}</div>}
        </div>
        <div className="cue">{c.heroCue}</div>
      </section>
    </>
  );
}

export function CultureStory({ p, c }: { p: SectionProps; c: CultureCopy }) {
  const lead = tr(p.data.story, p.locale);
  const steps = p.data.storyMilestones ?? [];
  if (!lead && steps.length === 0) return null;
  return (
    <section id="story">
      <div className="wrap narrow">
        <Heading h={{ kicker: c.storyKicker, title: c.storyTitle, em: c.storyTitleEm }} />
        {lead && (
          <p className="lead center rv" style={{ marginTop: 18 }}>
            <Lines text={lead} />
          </p>
        )}
        {steps.length > 0 && (
          <ul className="wtl">
            {steps.map((m, i) => (
              <li className="rv" key={i}>
                <b>{tr(m.label, p.locale)}</b>
                <span>
                  <strong>{tr(m.title, p.locale)}</strong>
                  {tr(m.text, p.locale)}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}

/** The date under a scratch layer, and the countdown that appears once it is out. */
export function CultureCountdown({ p, c, material }: { p: SectionProps; c: CultureCopy; material: keyof typeof materials }) {
  if (!p.data.date) return null;
  const ui = cultureUi[p.locale];
  const moment = weddingMoment(p.data);
  if (!moment) return null;
  const hasTime = p.data.events.some((e) => e.kind === "ceremony" && e.startsAt);
  const text = dateText(p.data.date, p.locale);
  const weekday = new Intl.DateTimeFormat(`${p.locale}-IN`, { weekday: "long", timeZone: "Asia/Kolkata" }).format(new Date(moment));
  return (
    <section className="count-sec">
      <div className="wrap center">
        <div className="kick center">{c.countdownKicker}</div>
        <h2 className="title">{c.countdownTitle}</h2>
        <ScratchDate
          material={material}
          hint={c.scratchHint}
          revealLabel={ui.scratchReveal}
          ariaLabel={ui.scratchAria}
          day={text.toLowerCase().includes(weekday.toLowerCase()) ? undefined : weekday}
          date={text}
          time={hasTime ? onwardsTime(moment, p.locale, ui.onwards) : undefined}
        >
          <DsiCountdown className="count sd-count" target={moment} labels={{ days: p.t.days.toUpperCase(), hours: p.t.hours.toUpperCase(), minutes: p.t.minutes.toUpperCase(), seconds: p.t.seconds.toUpperCase() }} />
        </ScratchDate>
      </div>
    </section>
  );
}

/** One card per celebration; the wedding ceremony is the featured card. */
export function CultureEvents({ p, c }: { p: SectionProps; c: CultureCopy }) {
  const ui = cultureUi[p.locale];
  const events = p.data.events;
  if (events.length === 0) return null;
  const { groom, bride } = names(p);
  const n = eventsCount(events.length, p.locale);
  return (
    <section id="events">
      <div className="wrap">
        <Heading h={{ kicker: c.eventsKicker, title: c.eventsTitle.replace("{n}", n), em: c.eventsTitleEm.replace("{n}", n) }} />
        <div className="orn rv">
          <i />
        </div>
        <div className="wevs">
          {events.map((e) => {
            const when = e.startsAt ? eventWhen(e.startsAt, p.locale) : null;
            const note = tr(e.description, p.locale);
            const name = tr(e.name, p.locale);
            return (
              <article className={`wev rv${e.kind === "ceremony" ? " main" : ""}`} key={e.id}>
                <header>
                  <h3>{name}</h3>
                  {when && (
                    <div className="when">
                      {when.day}
                      {when.time && <span>{when.time}</span>}
                    </div>
                  )}
                </header>
                {note && (
                  <p>
                    <Lines text={note} />
                  </p>
                )}
                <div className="meta">
                  {e.venue && <span>{e.venue}</span>}
                  {e.dressCode && <span>{e.dressCode}</span>}
                </div>
                <div className="acts">
                  <a href={mapsHref(p, e)} target="_blank" rel="noopener">
                    {ui.directions}
                  </a>
                  {e.startsAt && (
                    <CalendarButton
                      label={ui.addToCalendar}
                      ready={ui.calendarReady}
                      title={`${name} · ${groom} & ${bride}`}
                      start={e.startsAt}
                      end={e.endsAt}
                      location={[e.venue, e.address, city(p)].filter(Boolean).join(", ")}
                      description={note}
                    />
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/** The two families (first = groom's side) and a blessing line. */
export function CultureFamilies({ p, c }: { p: SectionProps; c: CultureCopy }) {
  const fams = p.data.families;
  if (fams.length === 0) return null;
  const blessing = tr(p.data.blessedBy, p.locale);
  return (
    <section id="people">
      <div className="wrap">
        <Heading h={{ kicker: c.familiesKicker, title: c.familiesTitle, em: c.familiesTitleEm }} />
        <div className="wfam">
          {fams.map((f, i) => (
            <div className="fam rv" key={i}>
              <small>{i === 0 ? c.groomFamily : i === 1 ? c.brideFamily : ""}</small>
              <h3>{tr(f.title, p.locale)}</h3>
              <p>
                <Lines text={f.members.join("\n")} />
              </p>
            </div>
          ))}
          {blessing && <p className="blessing rv">{blessing}</p>}
        </div>
      </div>
    </section>
  );
}

/** A swipeable rail of photos (no viewer, as in the original). */
export function CultureGallery({ p, c }: { p: SectionProps; c: CultureCopy }) {
  const items = p.data.gallery.filter((g) => g.url);
  if (items.length === 0) return null;
  return (
    <section id="gallery" style={{ paddingInline: 0, background: "var(--bg-2)" }}>
      <div className="wrap" style={{ paddingInline: "var(--pad)" }}>
        <Heading h={{ kicker: c.galleryKicker, title: c.galleryTitle, em: c.galleryTitleEm }} />
      </div>
      <div className="wgal rv" id="gal">
        {items.map((g, i) => (
          <figure key={i}>
            {/* eslint-disable-next-line @next/next/no-img-element -- horizontal photo rail */}
            <img src={g.url} alt={g.alt ?? ""} loading="lazy" />
            {g.alt && <figcaption>{g.alt}</figcaption>}
          </figure>
        ))}
      </div>
      <div className="swipe">{c.galleryHint}</div>
    </section>
  );
}

export function CultureVenue({ p, c }: { p: SectionProps; c: CultureCopy }) {
  const ui = cultureUi[p.locale];
  const v = p.data.venue;
  if (!v || (!v.name && !v.address)) return null;
  const line = [v.name, v.address].filter(Boolean).join(" · ");
  const query = v.address || v.name || "";
  return (
    <section id="venue">
      <div className="wrap narrow">
        <Heading h={{ kicker: c.venueKicker, title: c.venueTitle, em: c.venueTitleEm }} />
        <p className="center muted rv" style={{ marginTop: 14 }}>
          {line}
        </p>
        <MapEmbed query={query} button={c.mapButton} title={ui.mapTitle} />
        <div className="center rv" style={{ marginTop: 18 }}>
          <a className="btn" id="dirBtn" target="_blank" rel="noopener" href={safeUrl(v.mapsUrl) ?? `https://maps.google.com/?q=${encodeURIComponent(query)}`}>
            {c.getDirections}
          </a>
        </div>
      </div>
    </section>
  );
}

export function CultureTravel({ p, c }: { p: SectionProps; c: CultureCopy }) {
  const items = p.data.travel ?? [];
  if (items.length === 0) return null;
  return (
    <section id="travel">
      <div className="wrap">
        <Heading h={{ kicker: c.travelKicker, title: c.travelTitle, em: c.travelTitleEm }} />
        <div className="wtravel">
          {items.map((t, i) => (
            <div className="wtr rv" key={i}>
              <i>{t.emoji || ICONS[t.icon] || "ℹ️"}</i>
              <div>
                <b>{tr(t.title, p.locale)}</b>
                <span>{tr(t.text, p.locale)}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function CultureRsvp({ p, c, maxGuests = 5 }: { p: SectionProps; c: CultureCopy; maxGuests?: number }) {
  if (!p.data.rsvp.enabled) return null;
  const ui = cultureUi[p.locale];
  const deadline = p.data.rsvp.deadline;
  return (
    <section className="rsvp-sec" id="rsvp">
      <div className="wrap narrow">
        <Heading h={{ kicker: c.rsvpKicker, title: c.rsvpTitle, em: c.rsvpTitleEm }} />
        {deadline && (
          <p className="center muted rv" style={{ marginTop: 12 }}>
            {c.rsvpRespondBy} {longDate(deadline, p.locale)}
          </p>
        )}
        <RsvpForm
          slug={p.live?.slug ?? null}
          events={p.data.events.map((e) => ({ id: e.id, name: tr(e.short ?? e.name, p.locale) }))}
          maxGuests={maxGuests}
          t={p.t}
          preview={p.t.rsvpPreview}
          labels={{
            name: p.t.name, yes: c.yes, no: c.no, guests: p.t.guests, justMe: ui.justMe, nGuests: ui.nGuests, phone: p.t.phone, functions: c.functionsLabel,
            message: c.messageLabel, button: c.button, thanksYes: c.thanksYes, thanksNo: c.thanksNo, thankYou: ui.thankYou, missYou: ui.missYou,
          }}
        />
      </div>
    </section>
  );
}

/** Closing line and the couple's names over the template's art, then the credit band that leaves room for the dock. */
export function CultureFinale({ p, c, art }: { p: SectionProps; c: CultureCopy; art?: ReactNode }) {
  const { groom, bride } = names(p);
  return (
    <>
      <section className="finale">
        {art}
        <div className="in wrap">
          <div className="kick center" style={{ color: "var(--accent-2)" }}>
            {c.finaleKicker}
          </div>
          <p style={{ marginTop: 10, fontSize: "clamp(20px,4.4vw,28px)", fontWeight: 700 }}>{c.finaleLine}</p>
          <div className="names">
            <span>{groom}</span> &amp; <span>{bride}</span>
          </div>
        </div>
      </section>
      <footer className="kit-credit">
        <span>{p.t.madeWith}</span>
      </footer>
    </>
  );
}
