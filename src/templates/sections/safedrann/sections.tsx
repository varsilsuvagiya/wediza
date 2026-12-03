import type { CSSProperties } from "react";
import { longDate, safeUrl, tr } from "../../engine/style";
import type { WeddingData } from "../../engine/types";
import type { SectionProps } from "../shared";
import { CultureChrome } from "../dsi/culture/chrome";
import { Lines } from "../dsi/culture/sections";
import { CalendarButton, MapEmbed, RsvpForm } from "../dsi/culture/parts";
import { cultureUi } from "../dsi/culture/ui";
import { dateText, eventWhen, eventsCount, onwardsTime, weddingMoment } from "../dsi/format";
import { SAFED_ART } from "./art";
import { SkyLanterns } from "./decor";
import { FinaleLit, Hangings, HeroCamel, Reply, RsCamel, SaltSlab } from "./parts";
import { safedCopy } from "./strings";

const A = SAFED_ART;
const SENT_EVENT = "safed:sent";

const enabled = (p: SectionProps, key: string) => p.config.sections.some((s) => s.key === key && s.enabled);
const siteUrl = (u: string | null | undefined) => safeUrl(u) ?? (u && u.startsWith("/") && !u.startsWith("//") ? u : null);

/** Static artwork: decorative, so no alt text; loaded lazily like the original. */
function Art({ src, className, lazy = true }: { src: string; className?: string; lazy?: boolean }) {
  // eslint-disable-next-line @next/next/no-img-element -- static template artwork
  return <img className={className} src={`${A}/${src}`} alt="" aria-hidden="true" loading={lazy ? "lazy" : undefined} />;
}

/** A painted backdrop (`.stage`) with a wider version for laptops. */
function Stage({ name, lazy = true }: { name: string; lazy?: boolean }) {
  return (
    <picture>
      <source media="(min-aspect-ratio: 6/5)" srcSet={`${A}/${name}-wide.webp`} />
      <img src={`${A}/${name}.webp`} alt="" loading={lazy ? "lazy" : undefined} />
    </picture>
  );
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

/** Kicker, title and the thin line of Kutchi embroidery that follows every section title. */
function Heading({ kicker, title, em }: { kicker?: string; title: string; em: string }) {
  return (
    <>
      {kicker && <div className="kick center rv">{kicker}</div>}
      <h2 className="title center rv">
        <span>{title}</span> <em>{em}</em>
      </h2>
      <Art src="divider.webp" className="sr-div rv" />
    </>
  );
}

/** Which of the seven embroidered badges a celebration gets: its name first (as the original reads it), then its kind. */
const ICONS: [string, RegExp][] = [
  ["ganesh", /mandap|muhurat|ganesh|ganpati|sthapana|graha shanti|puja|pooja/i],
  ["pithi", /pithi|haldi|turmeric|ubtan|tel\b/i],
  ["mehendi", /mehend|mehndi|henna/i],
  ["garba", /garba|raas|dandiya|sangeet|dayro|lok dayro|music/i],
  ["engagement", /engage|gol dhana|sagai|roka|ring|chundadi/i],
  ["reception", /reception|satkar|dinner|walima|party/i],
  ["hastmelap", /hast|melap|shaadi|lagna|wedding|phera|vivah|jaan|kanyadaan|ceremony|marriage/i],
];
const BY_KIND: Record<string, string> = { haldi: "pithi", mehndi: "mehendi", sangeet: "garba", garba: "garba", ceremony: "hastmelap", reception: "reception" };

function badge(e: WeddingData["events"][number], p: SectionProps): string {
  const name = `${tr(e.name, "en")} ${tr(e.name, p.locale)}`;
  return ICONS.find(([, re]) => re.test(name))?.[0] ?? BY_KIND[e.kind] ?? "";
}

/** The moonlit Rann under a toran, lanterns swinging; once the guest is in, a camel walks in across the salt and kneels. */
export function SafedHero(p: SectionProps) {
  const c = safedCopy[p.locale];
  const { first, second } = people(p);
  return (
    <>
      <CultureChrome
        ui={cultureUi[p.locale]}
        gate={p.config.motion.intro !== "none"}
        hasRsvp={p.data.rsvp.enabled && enabled(p, "rsvp")}
        hasEvents={p.data.events.length > 0 && enabled(p, "timeline")}
        song={siteUrl(p.data.music?.url)}
        preset="kutch"
        shareTitle={`${first} ${p.t.and} ${second}`}
        shareUrl={p.live?.url ?? null}
      />
      <section className="hero" id="top">
        <h1 className="sr-only">
          {first} {p.t.and} {second}
        </h1>
        <div className="stage" aria-hidden="true">
          <Stage name="rann-moon" lazy={false} />
        </div>
        <Art src="moon.webp" className="h-moon" lazy={false} />
        <div className="h-toran sr-toran" aria-hidden="true" />
        <Art src="lantern.webp" className="h-lantern l" lazy={false} />
        <Art src="lantern.webp" className="h-lantern r" lazy={false} />
        <div className="in">
          <div className="hname">
            <small className="bless">{c.heroBlessing}</small>
            <div className="names" aria-hidden>
              <span>{first}</span>
              <i>{c.heroJoiner}</i>
              <span>{second}</span>
            </div>
            <Art src="divider.webp" className="hdiv" lazy={false} />
            <small className="kick">{c.heroKicker}</small>
            {p.data.date && <div className="when">{dateText(p.data.date, p.locale)}</div>}
            {city(p) && <div className="where">{city(p)}</div>}
          </div>
        </div>
        <HeroCamel />
        <div className="cue">{c.heroCue}</div>
      </section>
    </>
  );
}

/** The mirror-work cloth card on Ajrakh print, with the Gujarati kankotri lines and two Kutchi bells swinging. */
export function SafedInvite(p: SectionProps) {
  const c = safedCopy[p.locale];
  const { first, second, brideFirst } = people(p);
  const v = p.data.venue;
  const bride = p.data.bride.parents ? `${c.daughterOf} ${tr(p.data.bride.parents, p.locale)}` : "";
  const groom = p.data.groom.parents ? `${c.sonOf} ${tr(p.data.groom.parents, p.locale)}` : "";
  const parents = (brideFirst ? [bride, groom] : [groom, bride]).filter(Boolean).join("\n");
  const venue = v ? [v.name, v.address].filter(Boolean).join(", ") : "";
  return (
    <section className="invite-sec" id="invite">
      <Art src="bell.webp" className="sr-bell l" />
      <Art src="bell.webp" className="sr-bell r" />
      <div className="icard rv">
        <p className="ganesh">{c.ganesh}</p>
        <p className="shubh">{c.shubh}</p>
        <p className="pre">
          <Lines text={c.invitePre} />
        </p>
        {parents && (
          <p className="parents">
            <Lines text={parents} />
          </p>
        )}
        <div className="cnames">
          <span>{first}</span>
          <i>&amp;</i>
          <span>{second}</span>
        </div>
        <p className="line">{c.inviteLine}</p>
        {p.data.date && <div className="cdate">{dateText(p.data.date, p.locale)}</div>}
        {venue && <p className="venue">{venue}</p>}
        <a className="btn" href="#events">
          {c.inviteButton}
        </a>
      </div>
      <Art src="bandhani.webp" className="sr-bandhani" />
    </section>
  );
}

/** "Under the salt": the date hides under white salt in a carved frame; flamingos fly over once it is out. */
export function SafedCountdown(p: SectionProps) {
  if (!p.data.date) return null;
  const c = safedCopy[p.locale];
  const ui = cultureUi[p.locale];
  const moment = weddingMoment(p.data);
  if (!moment) return null;
  const hasTime = p.data.events.some((e) => e.kind === "ceremony" && e.startsAt);
  const text = dateText(p.data.date, p.locale);
  const weekday = new Intl.DateTimeFormat(`${p.locale}-IN`, { weekday: "long", timeZone: "Asia/Kolkata" }).format(new Date(moment));
  return (
    <section className="count-sec">
      <div className="cs-birds" aria-hidden="true">
        <Art src="flamingo-1.webp" className="b1" />
        <Art src="flamingo-3.webp" className="b2" />
      </div>
      <div className="wrap center">
        <div className="kick center">{c.countdownKicker}</div>
        <h2 className="title">{c.countdownTitle}</h2>
        <Art src="divider.webp" className="sr-div rv" />
        <SaltSlab
          hint={c.scratchHint}
          revealLabel={ui.scratchReveal}
          ariaLabel={ui.scratchAria}
          day={text.toLowerCase().includes(weekday.toLowerCase()) ? undefined : weekday}
          date={text}
          time={hasTime ? onwardsTime(moment, p.locale, ui.onwards) : undefined}
          target={moment}
          labels={{ days: p.t.days.toUpperCase(), hours: p.t.hours.toUpperCase(), minutes: p.t.minutes.toUpperCase(), seconds: p.t.seconds.toUpperCase() }}
        />
      </div>
    </section>
  );
}

/** The bride and the groom in a bhunga doorway and a carved Kutchi door frame, against the sunset on the salt. */
export function SafedCouple(p: SectionProps) {
  const c = safedCopy[p.locale];
  const one = (who: "bride" | "groom") => {
    const person = p.data[who];
    const name = tr(person.name, p.locale);
    const photo = siteUrl(person.photo);
    const parents = tr(person.parents, p.locale);
    const bio = tr(person.bio, p.locale);
    return (
      <figure className={`person ${who} rv`}>
        <div className="pframe">
          <div className={photo ? "ph" : "ph empty"}>
            {photo ? (
              // eslint-disable-next-line @next/next/no-img-element -- the couple's own photo
              <img src={photo} alt={name} loading="lazy" />
            ) : (
              <Art src={who === "bride" ? "bhunga.webp" : "camel.webp"} className="fallback" />
            )}
          </div>
          <Art src={`${who}-frame.webp`} className="fr" />
        </div>
        <figcaption>
          <h3>{name}</h3>
          {parents && (
            <p className="pline">
              {who === "bride" ? p.t.daughterOf : p.t.sonOf} {parents}
            </p>
          )}
          {bio && (
            <p className="pabout">
              <Lines text={bio} />
            </p>
          )}
        </figcaption>
      </figure>
    );
  };
  return (
    <section className="couple-sec" id="couple">
      <div className="stage" aria-hidden="true">
        <Stage name="rann-sunset" />
      </div>
      <div className="wrap">
        <Heading kicker={c.coupleKicker} title={c.coupleTitle} em={c.coupleTitleEm} />
        <div className="pair">
          {one("bride")}
          <div className="amp rv" aria-hidden="true">
            <b>&amp;</b>
          </div>
          {one("groom")}
        </div>
      </div>
    </section>
  );
}

/** Embroidered cloth hangings on carved rods, each family with an optional photo in a mirror-work frame. */
export function SafedFamilies(p: SectionProps) {
  const fams = p.data.families;
  if (fams.length === 0) return null;
  const c = safedCopy[p.locale];
  const blessing = tr(p.data.blessedBy, p.locale);
  const brideFirst = !!p.data.brideFirst;
  return (
    <section id="people">
      <Art src="pottery.webp" className="sr-pots" />
      <Art src="jewellery.webp" className="sr-jewel" />
      <div className="wrap">
        <Heading kicker={c.familiesKicker} title={c.familiesTitle} em={c.familiesTitleEm} />
        <div className="wfam">
          {fams.map((f, i) => {
            const bride = (i === 0) === brideFirst; // the first family is the groom's side unless the bride's name comes first
            const photo = siteUrl(f.photo);
            const title = tr(f.title, p.locale);
            return (
              <div className="fcol rv" key={i}>
                {photo && (
                  <div className={`fphoto ${bride ? "b" : "g"}`}>
                    {/* eslint-disable-next-line @next/next/no-img-element -- the family's own photo */}
                    <img className="ph" src={photo} alt={title} loading="lazy" />
                    <Art src={bride ? "family-frame-bride.webp" : "family-frame-groom.webp"} className="fr" />
                  </div>
                )}
                <div className="fam">
                  <small>{bride ? c.brideFamily : c.groomFamily}</small>
                  <h3>{title}</h3>
                  <p>
                    <Lines text={f.members.join("\n")} />
                  </p>
                </div>
              </div>
            );
          })}
          {blessing && <p className="blessing rv">{blessing}</p>}
        </div>
      </div>
    </section>
  );
}

/** Every celebration in a lamp-lit lippan niche with its embroidered badge. */
export function SafedEvents(p: SectionProps) {
  const events = p.data.events;
  if (events.length === 0) return null;
  const c = safedCopy[p.locale];
  const { first, second } = people(p);
  const n = eventsCount(events.length, p.locale);
  return (
    <section className="events-sec" id="events">
      <div className="stage" aria-hidden="true">
        <Stage name="night-dark" />
      </div>
      <div className="wrap">
        <Heading kicker={c.eventsKicker} title={c.eventsTitle.replace("{n}", n)} em={c.eventsTitleEm.replace("{n}", n)} />
        <p className="center hintline rv">{c.eventsHint}</p>
        <div className="niches" id="niches">
          {events.map((e, i) => {
            const name = tr(e.name, p.locale);
            const when = e.startsAt ? eventWhen(e.startsAt, p.locale) : null;
            const note = tr(e.description, p.locale);
            const icon = badge(e, p);
            const place = [e.venue, e.address, city(p)].filter(Boolean).join(", ");
            return (
              <article className={`niche rv${e.kind === "ceremony" ? " main" : ""}`} style={{ "--i": i } as CSSProperties} key={e.id}>
                <div className="nw">
                  <Art src="event-niche.webp" className="nb" />
                  {icon && (
                    // eslint-disable-next-line @next/next/no-img-element -- static template artwork
                    <img className="ico" src={`${A}/icon-${icon}.webp`} alt="" />
                  )}
                  <div className="ntx">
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
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/** "Written in the salt": told on an Ajrakh-bordered cloth, the painting of the two of them with the camel, a Rogan tree of life. */
export function SafedStory(p: SectionProps) {
  const lead = tr(p.data.story, p.locale);
  const steps = p.data.storyMilestones ?? [];
  if (!lead && steps.length === 0) return null;
  const c = safedCopy[p.locale];
  return (
    <section id="story">
      <div className="wrap narrow">
        <Heading kicker={c.storyKicker} title={c.storyTitle} em={c.storyTitleEm} />
        {lead && (
          <p className="lead rv sr-cloth">
            <Lines text={lead} />
          </p>
        )}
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
        {lead && (
          <div className="story-art">
            <figure className="sframe rv">
              <Art src="couple-camel.webp" className="ph" />
              <Art src="gallery-frame.webp" className="fr" />
            </figure>
            <Art src="rogan-tree.webp" className="sr-rogan rv" />
          </div>
        )}
      </div>
    </section>
  );
}

/** Photos in mirror-work frames hanging from a toran, swaying a little; tapping one opens the viewer. */
export function SafedGallery(p: SectionProps) {
  const items = p.data.gallery.filter((g) => g.url).map((g) => ({ image: g.url, caption: g.alt }));
  if (items.length === 0) return null;
  const c = safedCopy[p.locale];
  return (
    <section className="sgal-sec" id="gallery">
      <div className="sg-toran sr-toran" aria-hidden="true" />
      <div className="wrap">
        <Heading kicker={c.galleryKicker} title={c.galleryTitle} em={c.galleryTitleEm} />
        <Hangings items={items} labels={{ photo: c.photo, close: c.closeViewer, prev: c.prevPhoto, next: c.nextPhoto }} />
      </div>
    </section>
  );
}

/** The real map on an old hand-painted map of Kutch, a camel cart rolling by; it loads only when tapped. */
export function SafedVenue(p: SectionProps) {
  const v = p.data.venue;
  if (!v || (!v.name && !v.address)) return null;
  const c = safedCopy[p.locale];
  const line = [v.name, v.address].filter(Boolean).join(" · ");
  const query = v.address || v.name || "";
  return (
    <section id="venue">
      <div className="wrap narrow">
        <Heading kicker={c.venueKicker} title={c.venueTitle} em={c.venueTitleEm} />
        <p className="center muted rv" style={{ marginTop: 14 }}>
          {line}
        </p>
        <MapEmbed className="wmap rv sr-map" query={query} button={c.mapButton} title={cultureUi[p.locale].mapTitle} />
        <div className="center rv" style={{ marginTop: 18 }}>
          <a className="btn" id="dirBtn" target="_blank" rel="noopener" href={safeUrl(v.mapsUrl) ?? `https://maps.google.com/?q=${encodeURIComponent(query)}`}>
            {c.getDirections}
          </a>
        </div>
      </div>
      <div className="cart-road" aria-hidden="true">
        <Art src="camel-cart.webp" className="cart" />
      </div>
    </section>
  );
}

/** Send your reply by camel: the reply card is signed, slips into an embroidered potli and a camel carries it across the Rann. */
export function SafedRsvp(p: SectionProps) {
  if (!p.data.rsvp.enabled) return null;
  const c = safedCopy[p.locale];
  const ui = cultureUi[p.locale];
  const deadline = p.data.rsvp.deadline;
  return (
    <section className="rsvp-sec" id="rsvp">
      <div className="stage" aria-hidden="true">
        <Stage name="rann-moon" />
      </div>
      <div className="wrap narrow">
        <Heading kicker={c.rsvpKicker} title={c.rsvpTitle} em={c.rsvpTitleEm} />
        {deadline && (
          <p className="center muted rv" style={{ marginTop: 12 }}>
            {c.rsvpRespondBy} {longDate(deadline, p.locale)}
          </p>
        )}
        <Reply event={SENT_EVENT} kicker={c.replyKicker} />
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
      <RsCamel event={SENT_EVENT} />
    </section>
  );
}

/** The village lights up, sky lanterns rise and flamingos cross the moon. Then the credit band that leaves room for the dock. */
export function SafedFinale(p: SectionProps) {
  const c = safedCopy[p.locale];
  const { first, second } = people(p);
  return (
    <>
      <section className="finale" id="finale">
        <div className="stage" aria-hidden="true">
          <picture className="dark">
            <source media="(min-aspect-ratio: 6/5)" srcSet={`${A}/night-dark-wide.webp`} />
            <img src={`${A}/night-dark.webp`} alt="" loading="lazy" />
          </picture>
          <picture className="lit">
            <source media="(min-aspect-ratio: 6/5)" srcSet={`${A}/night-lit-wide.webp`} />
            <img src={`${A}/night-lit.webp`} alt="" loading="lazy" />
          </picture>
        </div>
        <SkyLanterns />
        <div className="fl-birds" aria-hidden="true">
          <Art src="flamingo-1.webp" className="b1" />
          <Art src="flamingo-2.webp" className="b2" />
          <Art src="flamingo-3.webp" className="b3" />
        </div>
        <div className="in">
          <div className="kick center">{c.finaleKicker}</div>
          <div className="names">
            <span>{first}</span>
            <i>&amp;</i>
            <span>{second}</span>
          </div>
          <p className="fline">{c.finaleLine}</p>
          <p className="fbless">{c.finaleBlessing}</p>
        </div>
        <FinaleLit />
      </section>
      <footer className="kit-credit">
        <span>{p.t.madeWith}</span>
      </footer>
    </>
  );
}
