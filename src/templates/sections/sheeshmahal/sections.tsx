import { longDate, safeUrl, tr } from "../../engine/style";
import type { WeddingData } from "../../engine/types";
import type { SectionProps } from "../shared";
import { CultureChrome } from "../dsi/culture/chrome";
import { Lines } from "../dsi/culture/sections";
import { CalendarButton, MapEmbed, RsvpForm } from "../dsi/culture/parts";
import { cultureUi } from "../dsi/culture/ui";
import { dateText, eventWhen, eventsCount, onwardsTime, weddingMoment } from "../dsi/format";
import { ScratchDate } from "../dsi/scratch-date";
import { DsiCountdown } from "../dsi/countdown";
import { SHEESH_ART } from "./art";
import { Diya, Glint, Hangings } from "./parts";
import { sheeshCopy } from "./strings";

const A = SHEESH_ART;
const SENT_EVENT = "sheesh:sent";

const enabled = (p: SectionProps, key: string) => p.config.sections.some((s) => s.key === key && s.enabled);
const siteUrl = (u: string | null | undefined) => safeUrl(u) ?? (u && u.startsWith("/") && !u.startsWith("//") ? u : null);

/** Static artwork: decorative, so no alt text; loaded lazily like the original. */
function Art({ src, className, lazy = true }: { src: string; className?: string; lazy?: boolean }) {
  // eslint-disable-next-line @next/next/no-img-element -- static template artwork
  return <img className={className} src={`${A}/${src}`} alt="" aria-hidden="true" loading={lazy ? "lazy" : undefined} />;
}

/** The names in the order of the invitation (the bride's name first when `brideFirst` is set). */
function people(p: SectionProps) {
  const groom = tr(p.data.groom.name, p.locale);
  const bride = tr(p.data.bride.name, p.locale);
  const brideFirst = !!p.data.brideFirst;
  const [first, second] = brideFirst ? [bride, groom] : [groom, bride];
  return { groom, bride, first, second, brideFirst };
}

const city = (p: SectionProps) => tr(p.data.city, p.locale);
const cityShort = (p: SectionProps) => city(p).split(",")[0].trim();

/** Kicker and title that open every section. */
function Heading({ kicker, title, em }: { kicker?: string; title: string; em: string }) {
  return (
    <>
      {kicker && <div className="kick center rv">{kicker}</div>}
      <h2 className="title center rv">
        <span>{title}</span> <em>{em}</em>
      </h2>
    </>
  );
}

/** Which of the seven medallions a celebration gets: its name first (as the original reads it), then its kind. */
const ICONS: [string, RegExp][] = [
  ["engagement", /engage|\bring\b|sagai|roka|mangni|nischay/i],
  ["mehendi", /mehend|mehndi|henna|maenz/i],
  ["haldi", /haldi|\btel\b|pithi|holud|turmeric/i],
  ["sangeet", /sangeet|garba|music|cocktail|party|jago|dandiya/i],
  ["vidaai", /vidaai|vidai|bidaai|farewell/i],
  ["reception", /reception|walima|dinner/i],
  ["shaadi", /shaadi|wedding|phera|vivah|lagna|nikah|biya|kalyan|anand karaj|thirumanam|marriage|ceremony/i],
];
const BY_KIND: Record<string, string> = { haldi: "haldi", mehndi: "mehendi", sangeet: "sangeet", garba: "sangeet", ceremony: "shaadi", reception: "reception" };

function nicheIcon(e: WeddingData["events"][number], p: SectionProps): string {
  const name = `${tr(e.name, "en")} ${tr(e.name, p.locale)}`;
  return ICONS.find(([, re]) => re.test(name))?.[0] ?? BY_KIND[e.kind] ?? "";
}

/** The painted hall, lit, wide on laptops. */
function LitHall({ lazy = true }: { lazy?: boolean }) {
  return (
    <picture>
      <source media="(min-aspect-ratio: 4/5)" srcSet={`${A}/hall-lit-wide.webp`} />
      <img src={`${A}/hall-lit.webp`} alt="" loading={lazy ? "lazy" : undefined} />
    </picture>
  );
}

/** The lit mirror hall behind the names in a mirror-mosaic arch. The dock, toast and scroll reveal are mounted from here. */
export function SheeshHero(p: SectionProps) {
  const c = sheeshCopy[p.locale];
  const { first, second } = people(p);
  return (
    <>
      <CultureChrome
        ui={cultureUi[p.locale]}
        gate={p.config.motion.intro !== "none"}
        hasRsvp={p.data.rsvp.enabled && enabled(p, "rsvp")}
        hasEvents={p.data.events.length > 0 && enabled(p, "timeline")}
        song={siteUrl(p.data.music?.url)}
        preset="sitar"
        shareTitle={`${first} ${p.t.and} ${second}`}
        shareUrl={p.live?.url ?? null}
      />
      <section className="hero" id="top">
        <h1 className="sr-only">
          {first} {p.t.and} {second}
        </h1>
        <div className="fill" aria-hidden="true" style={{ backgroundImage: `url('${A}/hall-lit.webp')` }} />
        <div className="stage" aria-hidden="true">
          <LitHall lazy={false} />
        </div>
        <Glint kind="hall" />
        <div className="in">
          <div className="nframe">
            <Art src="names-frame.webp" className="nf" lazy={false} />
            <div className="nin">
              <small className="kick">{c.heroKicker}</small>
              <div className="names" aria-hidden>
                <span>{first}</span>
                <i>{c.heroJoiner}</i>
                <span>{second}</span>
              </div>
              {p.data.date && <div className="when">{dateText(p.data.date, p.locale)}</div>}
              {city(p) && <div className="where">{city(p)}</div>}
            </div>
          </div>
        </div>
        <div className="cue">{c.heroCue}</div>
      </section>
    </>
  );
}

/** The ivory mirror-mosaic invitation card between two swaying lanterns. */
export function SheeshInvite(p: SectionProps) {
  const c = sheeshCopy[p.locale];
  const { first, second, brideFirst } = people(p);
  const v = p.data.venue;
  const bride = p.data.bride.parents ? `${c.daughterOf} ${tr(p.data.bride.parents, p.locale)}` : "";
  const groom = p.data.groom.parents ? `${c.sonOf} ${tr(p.data.groom.parents, p.locale)}` : "";
  const parents = (brideFirst ? [bride, groom] : [groom, bride]).filter(Boolean).join("\n");
  const venue = [v?.name, cityShort(p)].filter(Boolean).join(", ");
  return (
    <section className="invite-sec" id="invite">
      <Glint kind="soft" />
      <Art src="lantern.webp" className="sm-lantern l" />
      <Art src="lantern.webp" className="sm-lantern r" />
      <div className="card rv">
        <p className="pre">
          <Lines text={c.invitePre} />
        </p>
        {parents && (
          <p className="parents">
            <Lines text={parents} />
          </p>
        )}
        <div className="cnames">
          <span>{first}</span> <i>&amp;</i> <span>{second}</span>
        </div>
        <p className="line">{c.inviteLine}</p>
        {p.data.date && <div className="cdate">{dateText(p.data.date, p.locale)}</div>}
        {venue && <p className="venue">{venue}</p>}
        <a className="btn" href="#events">
          {c.inviteButton}
        </a>
      </div>
    </section>
  );
}

/** Every celebration in its own mirror niche, with a medallion and a sweep of light as it comes into view. */
export function SheeshEvents(p: SectionProps) {
  const events = p.data.events;
  if (events.length === 0) return null;
  const c = sheeshCopy[p.locale];
  const { first, second } = people(p);
  const n = eventsCount(events.length, p.locale);
  return (
    <section className="events-sec" id="events">
      <div className="wrap">
        <Heading kicker={c.eventsKicker} title={c.eventsTitle.replace("{n}", n)} em={c.eventsTitleEm.replace("{n}", n)} />
        <p className="center hintline rv">{c.eventsHint}</p>
        <div className="niches" id="niches">
          {events.map((e, i) => {
            const name = tr(e.name, p.locale);
            const when = e.startsAt ? eventWhen(e.startsAt, p.locale) : null;
            const note = tr(e.description, p.locale);
            const icon = nicheIcon(e, p);
            const place = [e.venue, e.address, city(p)].filter(Boolean).join(", ");
            return (
              <article className="niche rv" style={{ "--d": `${(i % 3) * 0.14}s` } as React.CSSProperties} key={e.id}>
                <Art src="niche.webp" className="nb" lazy={false} />
                <i className="sweep" aria-hidden="true" />
                <div className="ntx">
                  {icon && <Art src={`icon-${icon}.webp`} className="ico" lazy={false} />}
                  {when && (
                    <small>
                      {when.day}
                      {when.time && ` · ${when.time}`}
                    </small>
                  )}
                  <h3>{name}</h3>
                  {e.venue && <p className="v">{e.venue}</p>}
                  {e.dressCode && <p className="d">{e.dressCode}</p>}
                  {note && (
                    <p className="n">
                      <Lines text={note} />
                    </p>
                  )}
                  <div className="acts">
                    <a href={safeUrl(e.mapsUrl) ?? `https://maps.google.com/?q=${encodeURIComponent(place)}`} target="_blank" rel="noopener">
                      {c.directions}
                    </a>
                    {e.startsAt && <CalendarButton label={c.calendar} ready={cultureUi[p.locale].calendarReady} title={`${name} · ${first} & ${second}`} start={e.startsAt} end={e.endsAt} location={place} description={note} />}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/** The date hides under gold leaf the guest scratches off, beneath a slowly turning mirror dome. */
export function SheeshCountdown(p: SectionProps) {
  if (!p.data.date) return null;
  const c = sheeshCopy[p.locale];
  const ui = cultureUi[p.locale];
  const moment = weddingMoment(p.data);
  if (!moment) return null;
  const hasTime = p.data.events.some((e) => e.kind === "ceremony" && e.startsAt);
  const text = dateText(p.data.date, p.locale);
  const weekday = new Intl.DateTimeFormat(`${p.locale}-IN`, { weekday: "long", timeZone: "Asia/Kolkata" }).format(new Date(moment));
  return (
    <section className="count-sec">
      <Art src="dome.webp" className="sm-dome" />
      <div className="wrap center">
        <div className="kick center">{c.countdownKicker}</div>
        <h2 className="title">{c.countdownTitle}</h2>
        <ScratchDate
          material="gold"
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

/** "Two reflections, one light": the couple in the lit mirror hall inside an arch, the timeline and a mosaic peacock. */
export function SheeshStory(p: SectionProps) {
  const lead = tr(p.data.story, p.locale);
  const steps = p.data.storyMilestones ?? [];
  if (!lead && steps.length === 0) return null;
  const c = sheeshCopy[p.locale];
  return (
    <section id="story">
      <div className="wrap narrow">
        <Heading kicker={c.storyKicker} title={c.storyTitle} em={c.storyTitleEm} />
        {lead && (
          <p className="lead center rv" style={{ marginTop: 18 }}>
            <Lines text={lead} />
          </p>
        )}
        <div className="sm-vig rv">
          <Art src="story-vignette.webp" />
          <Glint kind="vignette" />
        </div>
        {steps.length > 0 && (
          <ul className="wtl" id="timeline">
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
        <Art src="peacock.webp" className="sm-peacock rv" />
      </div>
    </section>
  );
}

/** Photos hanging in mirror-mosaic jharokha frames; tapping one opens the viewer. */
export function SheeshGallery(p: SectionProps) {
  const items = p.data.gallery.filter((g) => g.url).map((g) => ({ image: g.url, caption: g.alt }));
  if (items.length === 0) return null;
  const c = sheeshCopy[p.locale];
  return (
    <section className="mgal-sec" id="gallery">
      <div className="wrap">
        <Heading kicker={c.galleryKicker} title={c.galleryTitle} em={c.galleryTitleEm} />
        <Hangings items={items} labels={{ photo: c.photo, close: c.closeViewer, prev: c.prevPhoto, next: c.nextPhoto }} />
      </div>
    </section>
  );
}

/** A royal convex mirror above each family (with an optional photo in the gallery's mirror-work frame under it). */
export function SheeshFamilies(p: SectionProps) {
  const fams = p.data.families;
  if (fams.length === 0) return null;
  const c = sheeshCopy[p.locale];
  const blessing = tr(p.data.blessedBy, p.locale);
  const brideFirst = !!p.data.brideFirst;
  return (
    <section id="people">
      <div className="wrap">
        <Heading kicker={c.familiesKicker} title={c.familiesTitle} em={c.familiesTitleEm} />
        <div className="wfam">
          {fams.map((f, i) => {
            const bride = (i === 0) === brideFirst; // the first family is the groom's side unless the bride's name comes first
            const photo = siteUrl(f.photo);
            const title = tr(f.title, p.locale);
            return (
              <div className={photo ? "fam rv has-photo" : "fam rv"} key={i}>
                <Art src="convex-mirror.webp" className="cmirror" />
                {photo && (
                  <div className="sm-fphoto">
                    {/* eslint-disable-next-line @next/next/no-img-element -- the family's own photo */}
                    <img className="photo" src={photo} alt={title} loading="lazy" />
                    <Art src="gallery-frame.webp" className="frame" />
                  </div>
                )}
                <small>{bride ? c.brideFamily : c.groomFamily}</small>
                <h3>{title}</h3>
                <p>
                  <Lines text={f.members.join("\n")} />
                </p>
              </div>
            );
          })}
          {blessing && <p className="blessing rv">{blessing}</p>}
        </div>
      </div>
    </section>
  );
}

/** Carved marble jaali screens at the sides (wide screens only). */
function Jaali() {
  return (
    <>
      <Art src="jaali.webp" className="sm-jaali l" />
      <Art src="jaali.webp" className="sm-jaali r" />
    </>
  );
}

/** The map inside a gold-and-mosaic border; it loads only when tapped. */
export function SheeshVenue(p: SectionProps) {
  const v = p.data.venue;
  if (!v || (!v.name && !v.address)) return null;
  const c = sheeshCopy[p.locale];
  const line = [v.name, v.address].filter(Boolean).join(" · ");
  const query = v.address || v.name || "";
  return (
    <section id="venue">
      <Jaali />
      <div className="wrap narrow">
        <Heading kicker={c.venueKicker} title={c.venueTitle} em={c.venueTitleEm} />
        <p className="center muted rv" style={{ marginTop: 14 }}>
          {line}
        </p>
        <MapEmbed query={query} button={c.mapButton} title={cultureUi[p.locale].mapTitle} />
        <div className="center rv" style={{ marginTop: 18 }}>
          <a className="btn" id="dirBtn" target="_blank" rel="noopener" href={safeUrl(v.mapsUrl) ?? `https://maps.google.com/?q=${encodeURIComponent(query)}`}>
            {c.getDirections}
          </a>
        </div>
      </div>
    </section>
  );
}

/** Every reply lights a diya in the mirror hall, about 0.9 seconds after it is sent. */
export function SheeshRsvp(p: SectionProps) {
  if (!p.data.rsvp.enabled) return null;
  const c = sheeshCopy[p.locale];
  const ui = cultureUi[p.locale];
  const deadline = p.data.rsvp.deadline;
  return (
    <section className="rsvp-sec" id="rsvp">
      <Jaali />
      <div className="wrap narrow">
        <Diya event={SENT_EVENT} />
        <Heading kicker={c.rsvpKicker} title={c.rsvpTitle} em={c.rsvpTitleEm} />
        {deadline && (
          <p className="center muted rv" style={{ marginTop: 12 }}>
            {c.rsvpRespondBy} {longDate(deadline, p.locale)}
          </p>
        )}
        <RsvpForm
          slug={p.live?.slug ?? null}
          events={p.data.events.map((e) => ({ id: e.id, name: tr(e.short ?? e.name, p.locale) }))}
          maxGuests={4}
          t={p.t}
          preview={p.t.rsvpPreview}
          sentEvent={SENT_EVENT}
          labels={{
            name: p.t.name, yes: c.yes, no: c.no, guests: p.t.guests, justMe: ui.justMe, nGuests: ui.nGuests, phone: p.t.phone, functions: c.functionsLabel,
            message: c.messageLabel, button: c.button, thanksYes: c.thanksYes, thanksNo: c.thanksNo, thankYou: ui.thankYou, missYou: ui.missYou,
          }}
        />
      </div>
    </section>
  );
}

/** The names over the lit hall with a diya and live glints. Then the credit band that leaves room for the dock. */
export function SheeshFinale(p: SectionProps) {
  const c = sheeshCopy[p.locale];
  const { first, second } = people(p);
  return (
    <>
      <section className="finale" id="finale">
        <div className="fill" aria-hidden="true" style={{ backgroundImage: `url('${A}/hall-lit.webp')` }} />
        <Glint kind="hall" />
        <div className="in wrap">
          <Art src="diya.webp" className="fdiya" />
          <div className="kick center">{c.finaleKicker}</div>
          <div className="names">
            <span>{first}</span> <i>&amp;</i> <span>{second}</span>
          </div>
          <p className="fline">{c.finaleLine}</p>
        </div>
      </section>
      <footer className="kit-credit">
        <span>{p.t.madeWith}</span>
      </footer>
    </>
  );
}
