import { Fragment } from "react";
import { longDate, safeUrl, tr } from "../../engine/style";
import type { TravelIcon, WeddingData } from "../../engine/types";
import type { SectionProps } from "../shared";
import { DsiCountdown } from "../dsi/countdown";
import { ScratchDate } from "../dsi/scratch-date";
import { Showcase } from "../dsi/showcase";
import { PalaceChrome } from "./chrome";
import { CalendarButton, MapEmbed, RsvpForm } from "./parts";
import { plateUrl } from "./plates";
import { dateText, eventWhen, eventsCount, onwardsTime, palaceStrings, weddingMoment } from "./strings";

const names = (p: SectionProps) => ({ groom: tr(p.data.groom.name, p.locale), bride: tr(p.data.bride.name, p.locale) });
const city = (p: SectionProps) => tr(p.data.city, p.locale);

/** Text with line breaks kept (the original escaped the text and turned newlines into <br>). */
function Lines({ text }: { text: string }) {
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

const enabled = (p: SectionProps, key: string) => p.config.sections.some((s) => s.key === key && s.enabled);
const siteUrl = (u: string | null | undefined) => safeUrl(u) ?? (u && u.startsWith("/") && !u.startsWith("//") ? u : null);

const ICONS: Record<TravelIcon, string> = { plane: "✈", train: "🚆", car: "🚗", hotel: "🏨", weather: "☀️", info: "ℹ️" };

function mapsHref(p: SectionProps, e: WeddingData["events"][number]) {
  return safeUrl(e.mapsUrl) ?? `https://maps.google.com/?q=${encodeURIComponent([e.venue, e.address, city(p)].filter(Boolean).join(", "))}`;
}

/** Full-screen photo, the names, the date and the dock. The dock, toast and style bar of the whole page are mounted from here. */
export function PalaceHero(p: SectionProps) {
  const s = palaceStrings[p.locale];
  const { groom, bride } = names(p);
  const custom = siteUrl(p.data.heroImage);
  const look = p.config.look ?? "royal";
  return (
    <>
      <PalaceChrome
        labels={s}
        gate={p.config.motion.intro !== "none"}
        hasRsvp={p.data.rsvp.enabled && enabled(p, "rsvp")}
        hasEvents={p.data.events.length > 0 && enabled(p, "timeline")}
        song={siteUrl(p.data.music?.url)}
        shareTitle={`${groom} ${p.t.and} ${bride}`}
        shareUrl={p.live?.url ?? null}
        look={look}
        demo={!!p.demo}
      />
      <section className="hero" id="top">
        <div className="bg">
          {/* eslint-disable-next-line @next/next/no-img-element -- static template artwork */}
          <img src={custom ?? plateUrl(look, 0)} data-plate="0" {...(custom ? { "data-custom": "" } : {})} alt="" fetchPriority="high" />
        </div>
        <div className="in">
          <h1 className="sr-only">
            {groom} {p.t.and} {bride}
          </h1>
          <small>{s.heroKicker}</small>
          <div className="names" aria-hidden>{groom}</div>
          <div className="amp" aria-hidden>&amp;</div>
          <div className="names" aria-hidden>{bride}</div>
          {p.data.date && (
            <div className="when" style={{ textTransform: "uppercase" }}>
              {dateText(p.data.date, p.locale)}
            </div>
          )}
          {city(p) && <div className="where">{city(p)}</div>}
          <div className="cue">{s.heroCue}</div>
        </div>
      </section>
    </>
  );
}

/** Title, a framed photo, the lead paragraph and the timeline. */
export function PalaceStory(p: SectionProps) {
  const s = palaceStrings[p.locale];
  const lead = tr(p.data.story, p.locale);
  const steps = p.data.storyMilestones ?? [];
  if (!lead && steps.length === 0) return null;
  const look = p.config.look ?? "royal";
  return (
    <section id="story">
      <div className="wrap">
        <div className="kick center rv">{s.storyKicker}</div>
        <h2 className="title rv">
          <span>{s.storyTitle}</span>
          <br />
          <em>{s.storyTitleEm}</em>
        </h2>
        <div className="story-img rv">
          {/* eslint-disable-next-line @next/next/no-img-element -- static template artwork */}
          <img src={plateUrl(look, 1)} data-plate="1" alt="" loading="lazy" />
        </div>
        {lead && (
          <p className="lead rv">
            <Lines text={lead} />
          </p>
        )}
        {steps.length > 0 && (
          <ul className="timeline rv">
            {steps.map((m, i) => (
              <li key={i}>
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

/** Accent-coloured band: the date under gold leaf, and the countdown that appears once it is scratched off. */
export function PalaceCountdown(p: SectionProps) {
  if (!p.data.date) return null;
  const s = palaceStrings[p.locale];
  const moment = weddingMoment(p.data);
  if (!moment) return null;
  const hasTime = p.data.events.some((e) => e.kind === "ceremony" && e.startsAt);
  const text = dateText(p.data.date, p.locale);
  const weekday = new Intl.DateTimeFormat(`${p.locale}-IN`, { weekday: "long", timeZone: "Asia/Kolkata" }).format(new Date(moment));
  return (
    <section className="count-sec">
      <div className="wrap">
        <div className="kick">{s.countdownKicker}</div>
        <h2>{s.countdownTitle}</h2>
        <ScratchDate hint={s.scratchHint} revealLabel={s.scratchReveal} ariaLabel={s.scratchAria} day={text.toLowerCase().includes(weekday.toLowerCase()) ? undefined : weekday} date={text} time={hasTime ? onwardsTime(moment, p.locale, s.onwards) : undefined}>
          <DsiCountdown className="count sd-count" target={moment} labels={{ days: p.t.days.toUpperCase(), hours: p.t.hours.toUpperCase(), minutes: p.t.minutes.toUpperCase(), seconds: p.t.seconds.toUpperCase() }} />
        </ScratchDate>
      </div>
    </section>
  );
}

/** One card per celebration; the wedding ceremony is the dark, featured card. */
export function PalaceTimeline(p: SectionProps) {
  const s = palaceStrings[p.locale];
  const events = p.data.events;
  if (events.length === 0) return null;
  const { groom, bride } = names(p);
  const n = eventsCount(events.length, p.locale);
  return (
    <section id="events">
      <div className="wrap">
        <div className="kick center rv">{s.eventsKicker}</div>
        <h2 className="title rv">
          <span>{s.eventsTitle.replace("{n}", n)}</span> <em>{s.eventsTitleEm.replace("{n}", n)}</em>
        </h2>
        <div className="orn rv">
          <i />
        </div>
        <div className="events">
          {events.map((e) => {
            const when = e.startsAt ? eventWhen(e.startsAt, p.locale) : null;
            const note = tr(e.description, p.locale);
            const name = tr(e.name, p.locale);
            return (
              <article className={`ev rv${e.kind === "ceremony" ? " main" : ""}`} key={e.id}>
                <div className="top">
                  <h3>{name}</h3>
                  {when && (
                    <div className="day">
                      {when.day}
                      <br />
                      {when.time}
                    </div>
                  )}
                </div>
                {note && (
                  <p>
                    <Lines text={note} />
                  </p>
                )}
                <div className="meta">
                  {e.venue && <span>📍 {e.venue}</span>}
                  {e.dressCode && <span>👗 {e.dressCode}</span>}
                </div>
                <div className="acts">
                  <a href={mapsHref(p, e)} target="_blank" rel="noopener">
                    {s.directions}
                  </a>
                  {e.startsAt && (
                    <CalendarButton
                      label={s.addToCalendar}
                      ready={s.calendarReady}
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

/** The two families side by side (first family = groom's side) and a blessing line. */
export function PalaceFamily(p: SectionProps) {
  const s = palaceStrings[p.locale];
  const fams = p.data.families;
  if (fams.length === 0) return null;
  const blessing = tr(p.data.blessedBy, p.locale);
  return (
    <section id="people" style={{ paddingTop: 20 }}>
      <div className="wrap">
        <div className="kick center rv">{s.familiesKicker}</div>
        <h2 className="title rv">
          <span>{s.familiesTitle}</span> <em>{s.familiesTitleEm}</em>
        </h2>
        <div className="people">
          {fams.map((f, i) => (
            <div className="fam rv" key={i}>
              <small>{i === 0 ? s.groomFamily : i === 1 ? s.brideFamily : ""}</small>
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

export function PalaceGallery(p: SectionProps) {
  const s = palaceStrings[p.locale];
  const items = p.data.gallery.filter((g) => g.url).map((g) => ({ image: g.url, caption: g.alt }));
  if (items.length === 0) return null;
  return (
    <section id="gallery" style={{ paddingInline: 0, background: "var(--bg-2)" }}>
      <div className="wrap">
        <div className="kick center rv">{s.galleryKicker}</div>
        <h2 className="title rv">
          <span>{s.galleryTitle}</span> <em>{s.galleryTitleEm}</em>
        </h2>
      </div>
      <Showcase id="gal" items={items} labels={{ photo: s.photo, close: s.closeViewer, prev: s.prevPhoto, next: s.nextPhoto }} />
      <div className="swipe">{s.galleryHint}</div>
    </section>
  );
}

/** Venue name, a map that loads on tap, and a directions button. */
export function PalaceVenue(p: SectionProps) {
  const s = palaceStrings[p.locale];
  const v = p.data.venue;
  if (!v || (!v.name && !v.address)) return null;
  const line = [v.name, v.address].filter(Boolean).join(" · ");
  const query = v.address || v.name || "";
  return (
    <section id="venue">
      <div className="wrap">
        <div className="kick center rv">{s.venueKicker}</div>
        <h2 className="title rv">
          <span>{s.venueTitle}</span> <em>{s.venueTitleEm}</em>
        </h2>
        <p className="center muted rv" style={{ marginTop: 14 }}>
          {line}
        </p>
        <MapEmbed query={query} button={s.mapButton} title={s.mapTitle} />
        <div className="center rv" style={{ marginTop: 16 }}>
          <a className="btn" id="dirBtn" target="_blank" rel="noopener" href={safeUrl(v.mapsUrl) ?? `https://maps.google.com/?q=${encodeURIComponent(query)}`}>
            {s.getDirections}
          </a>
        </div>
      </div>
    </section>
  );
}

export function PalaceTravel(p: SectionProps) {
  const s = palaceStrings[p.locale];
  const items = p.data.travel ?? [];
  if (items.length === 0) return null;
  return (
    <section id="travel" style={{ paddingTop: 10 }}>
      <div className="wrap">
        <div className="kick center rv">{s.travelKicker}</div>
        <h2 className="title rv">
          <span>{s.travelTitle}</span> <em>{s.travelTitleEm}</em>
        </h2>
        <div className="travel">
          {items.map((t, i) => (
            <div className="tr rv" key={i}>
              <i>{ICONS[t.icon] ?? "ℹ️"}</i>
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

export function PalaceRsvp(p: SectionProps) {
  if (!p.data.rsvp.enabled) return null;
  const s = palaceStrings[p.locale];
  const c = city(p);
  const deadline = p.data.rsvp.deadline;
  return (
    <section className="rsvp" id="rsvp">
      <div className="wrap">
        <div className="kick center rv">{s.rsvpKicker}</div>
        <h2 className="title rv">
          <span>{s.rsvpTitle}</span> <em>{s.rsvpTitleEm}</em>
        </h2>
        {deadline && (
          <p className="center muted rv" style={{ marginTop: 12 }}>
            {s.rsvpRespondBy} {longDate(deadline, p.locale)}
          </p>
        )}
        <RsvpForm
          slug={p.live?.slug ?? null}
          events={p.data.events.map((e) => ({ id: e.id, name: tr(e.name, p.locale) }))}
          maxGuests={5}
          t={p.t}
          preview={p.t.rsvpPreview}
          labels={{
            name: p.t.name, yes: s.yes, no: s.no, guests: p.t.guests, justMe: s.justMe, nGuests: s.nGuests, phone: p.t.phone,
            functions: s.functionsLabel, message: p.t.message, button: s.button,
            thanksYes: s.thanksYes.replace("{city}", c || ""), thanksNo: s.thanksNo, thankYouName: s.thankYouName, missYouName: s.missYouName,
          }}
        />
      </div>
    </section>
  );
}

/** Closing photo with the names, then the dark credit band that leaves room for the dock. */
export function PalaceFooter(p: SectionProps) {
  const s = palaceStrings[p.locale];
  const { groom, bride } = names(p);
  const look = p.config.look ?? "royal";
  return (
    <>
      <section className="finale">
        <div className="bg">
          {/* eslint-disable-next-line @next/next/no-img-element -- static template artwork */}
          <img src={plateUrl(look, 2)} data-plate="2" alt="" loading="lazy" />
        </div>
        <div className="in wrap">
          <div className="kick" style={{ color: "rgba(255,255,255,.8)" }}>
            {s.finaleKicker}
          </div>
          <p style={{ marginTop: 14 }}>{s.finaleLine}</p>
          <div className="names">
            <span>{groom}</span> <span className="amp" style={{ display: "inline" }}>&amp;</span> <span>{bride}</span>
          </div>
        </div>
      </section>
      <footer className="credit">
        <span>{p.t.madeWith}</span>
      </footer>
    </>
  );
}

