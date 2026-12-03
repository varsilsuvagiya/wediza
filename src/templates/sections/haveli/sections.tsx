import type { CSSProperties } from "react";
import { longDate, safeUrl, tr } from "../../engine/style";
import type { WeddingData } from "../../engine/types";
import type { SectionProps } from "../shared";
import { CultureChrome } from "../dsi/culture/chrome";
import { Lines } from "../dsi/culture/sections";
import { CalendarButton, MapEmbed, RsvpForm } from "../dsi/culture/parts";
import { cultureUi } from "../dsi/culture/ui";
import { dateText, eventWhen, onwardsTime, weddingMoment } from "../dsi/format";
import { HAVELI_ART } from "./art";
import { HaveliEffects, Postcard, Reel, Telegram } from "./parts";
import { haveliCopy } from "./strings";

const A = HAVELI_ART;
const SENT_EVENT = "haveli:sent";

const enabled = (p: SectionProps, key: string) => p.config.sections.some((s) => s.key === key && s.enabled);
const siteUrl = (u: string | null | undefined) => safeUrl(u) ?? (u && u.startsWith("/") && !u.startsWith("//") ? u : null);

/** Static artwork: decorative, so no alt text; loaded lazily like the original. */
function Art({ src, className, lazy = true, ...rest }: { src: string; className?: string; lazy?: boolean; style?: CSSProperties }) {
  // eslint-disable-next-line @next/next/no-img-element -- static template artwork
  return <img className={className} src={`${A}/${src}`} alt="" aria-hidden="true" loading={lazy ? "lazy" : undefined} {...rest} />;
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

/** Kicker, title and the art deco divider that follows every section title. */
function Heading({ kicker, title, em, rv = true }: { kicker?: string; title: string; em: string; rv?: boolean }) {
  return (
    <>
      {kicker && <div className={`kick center${rv ? " rv" : ""}`}>{kicker}</div>}
      <h2 className={`title center${rv ? " rv" : ""}`}>
        <span>{title}</span> <em>{em}</em>
      </h2>
      <Art src="divider.webp" className="hg-div rv" />
    </>
  );
}

/** Which of the five ticket icons a celebration gets: its kind first, then its name. Celebrations that fit none have no icon. */
function ticketIcon(e: WeddingData["events"][number], p: SectionProps): string {
  const byKind: Record<string, string> = { haldi: "haldi", mehndi: "mehendi", sangeet: "sangeet", garba: "sangeet", ceremony: "shaadi", reception: "reception" };
  if (byKind[e.kind]) return byKind[e.kind];
  const name = `${tr(e.name, "en")} ${tr(e.name, p.locale)}`;
  const names: [string, RegExp][] = [
    ["mehendi", /mehend|mehndi|henna|maenz/i],
    ["haldi", /haldi|\btel\b|pithi|holud|turmeric|ubtan/i],
    ["sangeet", /sangeet|garba|music|jago|dandiya|qawwali|mehfil/i],
    ["reception", /reception|walima|dinner|toast/i],
    ["shaadi", /shaadi|wedding|phera|vivah|lagna|nikah|biya|kalyan|anand karaj|thirumanam|marriage|ceremony|vows/i],
  ];
  return names.find(([, re]) => re.test(name))?.[0] ?? "";
}

/** The music room, the ceiling fan turning and the gramophone still playing. The dock, toast and scroll reveal are mounted from here. */
export function HaveliHero(p: SectionProps) {
  const c = haveliCopy[p.locale];
  const { first, second } = people(p);
  return (
    <>
      <CultureChrome
        ui={cultureUi[p.locale]}
        gate={p.config.motion.intro !== "none"}
        hasRsvp={p.data.rsvp.enabled && enabled(p, "rsvp")}
        hasEvents={p.data.events.length > 0 && enabled(p, "timeline")}
        song={siteUrl(p.data.music?.url)}
        preset="gramophone"
        shareTitle={`${first} ${p.t.and} ${second}`}
        shareUrl={p.live?.url ?? null}
      />
      <HaveliEffects />
      <section className="hero" id="top">
        <div className="stage" aria-hidden="true">
          <picture>
            <source media="(min-aspect-ratio: 6/5)" srcSet={`${A}/room-wide.webp`} />
            <img src={`${A}/room.webp`} alt="" />
          </picture>
        </div>
        <Art src="fan.webp" className="hg-fan" lazy={false} />
        <div className="hg-grain soft" aria-hidden="true" />
        <div className="in">
          <h1 className="sr-only">
            {first} {p.t.and} {second}
          </h1>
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
          <div className="hgram" aria-hidden="true">
            <Art src="gramophone.webp" className="gb" lazy={false} />
            <div className="rec">
              <Art src="record.webp" lazy={false} />
            </div>
            <i className="spindle" />
            <i className="armbase" />
            <div className="arm">
              <Art src="tone-arm-r.webp" lazy={false} />
            </div>
            <div className="notes">
              <i>♪</i>
              <i>♫</i>
              <i>♪</i>
              <i>♬</i>
            </div>
          </div>
        </div>
        <div className="cue">{c.heroCue}</div>
      </section>
    </>
  );
}

/** The letterpress card on maroon damask, an oil lamp and dried roses beside it. */
export function HaveliInvite(p: SectionProps) {
  const c = haveliCopy[p.locale];
  const { first, second, brideFirst } = people(p);
  const v = p.data.venue;
  const bride = p.data.bride.parents ? `${c.daughterOf} ${tr(p.data.bride.parents, p.locale)}` : "";
  const groom = p.data.groom.parents ? `${c.sonOf} ${tr(p.data.groom.parents, p.locale)}` : "";
  const parents = (brideFirst ? [bride, groom] : [groom, bride]).filter(Boolean).join("\n");
  const venue = v ? [v.name, v.address].filter(Boolean).join(", ") : "";
  return (
    <section className="invite-sec" id="invite">
      <Art src="lamp.webp" className="hg-lamp" />
      <div className="icard rv">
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
      <Art src="roses.webp" className="hg-roses" />
    </section>
  );
}

/** The date hides under a sheet of old stamps on an airmail postcard; a postmark lands once it is out and a pigeon flies in. */
export function HaveliCountdown(p: SectionProps) {
  if (!p.data.date) return null;
  const c = haveliCopy[p.locale];
  const ui = cultureUi[p.locale];
  const moment = weddingMoment(p.data);
  if (!moment) return null;
  const hasTime = p.data.events.some((e) => e.kind === "ceremony" && e.startsAt);
  const text = dateText(p.data.date, p.locale);
  const postDate = new Date(`${p.data.date}T12:00:00+05:30`).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric", timeZone: "Asia/Kolkata" }).toUpperCase();
  return (
    <section className="count-sec">
      <Art src="pigeon-1.webp" className="hg-carrier" />
      <div className="wrap center">
        <div className="kick center">{c.countdownKicker}</div>
        <h2 className="title">{c.countdownTitle}</h2>
        <Art src="divider.webp" className="hg-div rv" />
        <Postcard
          cover={`${A}/scratch-cover.webp`}
          hint={c.scratchHint}
          revealLabel={ui.scratchReveal}
          ariaLabel={ui.scratchAria}
          date={text}
          time={hasTime ? onwardsTime(moment, p.locale, ui.onwards) : undefined}
          city={cityShort(p).toUpperCase()}
          postDate={postDate}
          target={moment}
          labels={{ days: p.t.days.toUpperCase(), hours: p.t.hours.toUpperCase(), minutes: p.t.minutes.toUpperCase(), seconds: p.t.seconds.toUpperCase() }}
        />
      </div>
    </section>
  );
}

/** The bride and the groom in gilt album frames on a black page; their photographs develop from sepia into colour. */
export function HaveliCouple(p: SectionProps) {
  const c = haveliCopy[p.locale];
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
              <Art src="record.webp" className="fallback" />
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
      <div className="wrap">
        <Heading kicker={c.coupleKicker} title={c.coupleTitle} em={c.coupleTitleEm} />
        <div className="pair">
          {one("bride")}
          <div className="amp rv" aria-hidden="true">
            <div className="disc">
              <Art src="record.webp" lazy={false} />
              <b>&amp;</b>
            </div>
          </div>
          {one("groom")}
        </div>
      </div>
    </section>
  );
}

/** Brass-lit plaques on the haveli wall, each with an optional family portrait in a gilt frame. */
export function HaveliFamilies(p: SectionProps) {
  const fams = p.data.families;
  if (fams.length === 0) return null;
  const c = haveliCopy[p.locale];
  const blessing = tr(p.data.blessedBy, p.locale);
  const brideFirst = !!p.data.brideFirst;
  return (
    <section id="people">
      <Art src="mirror.webp" className="hg-mirror" />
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
                  <i className="light" aria-hidden="true" />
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

/** A vintage railway ticket for every celebration, numbered and punched as it arrives, with the details on a slip underneath. */
export function HaveliEvents(p: SectionProps) {
  const events = p.data.events;
  if (events.length === 0) return null;
  const c = haveliCopy[p.locale];
  const { first, second } = people(p);
  return (
    <section className="events-sec" id="events">
      <div className="stage" aria-hidden="true">
        <picture>
          <source media="(min-aspect-ratio: 6/5)" srcSet={`${A}/room-wide.webp`} />
          <img src={`${A}/room.webp`} alt="" loading="lazy" />
        </picture>
      </div>
      <div className="wrap">
        <Heading kicker={c.eventsKicker} title={c.eventsTitle} em={c.eventsTitleEm} />
        <p className="center hintline rv">{c.ticketsHint}</p>
        <div className="tickets" id="tickets">
          {events.map((e, i) => {
            const name = tr(e.name, p.locale);
            const when = e.startsAt ? eventWhen(e.startsAt, p.locale) : null;
            const note = tr(e.description, p.locale);
            const icon = ticketIcon(e, p);
            const place = [e.venue, e.address, city(p)].filter(Boolean).join(", ");
            return (
              <article className={`tk rv${e.kind === "ceremony" ? " main" : ""}`} style={{ "--i": i } as CSSProperties} key={e.id}>
                <div className="tkt">
                  <Art src="ticket.webp" className="tb" />
                  {/* eslint-disable-next-line @next/next/no-img-element -- static template artwork */}
                  {icon && <img className="ico" src={`${A}/icon-${icon}.webp`} alt="" />}
                  <div className={icon ? "tx" : "tx noic"}>
                    <small>{when?.day}</small>
                    <h3>{name}</h3>
                    {when?.time && <span className="tm">{when.time}</span>}
                  </div>
                  <div className="stub">
                    <span>
                      {c.ticketNo} {i < 9 ? "0" : ""}
                      {i + 1}
                    </span>
                    <i className="punch" />
                  </div>
                </div>
                <div className="slip">
                  {e.venue && <p className="v">{e.venue}</p>}
                  {e.address && <p className="a">{e.address}</p>}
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

/** A newspaper clipping with the couple's photo, the story set as a column, a painting on the balcony and a bundle of letters. */
export function HaveliStory(p: SectionProps) {
  const lead = tr(p.data.story, p.locale);
  const steps = p.data.storyMilestones ?? [];
  if (!lead && steps.length === 0) return null;
  const c = haveliCopy[p.locale];
  const { first, second } = people(p);
  const photo = siteUrl(p.data.storyPhoto) ?? siteUrl(p.data.gallery[0]?.url);
  return (
    <section id="story">
      <div className="wrap narrow">
        <Heading kicker={c.storyKicker} title={c.storyTitle} em={c.storyTitleEm} />
        <figure className="clipping rv">
          <div className="np">
            <Art src="newspaper.webp" className="nb" />
            <div className="head">
              {first} &amp; {second}
            </div>
            {photo && (
              // eslint-disable-next-line @next/next/no-img-element -- the couple's own photo
              <img className="ph" src={photo} alt="" loading="lazy" />
            )}
          </div>
        </figure>
        {lead && (
          <p className="lead rv column">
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
        <figure className="balcony rv">
          <Art src="balcony.webp" className="bp" />
        </figure>
        <Art src="letters.webp" className="hg-letters rv" />
      </div>
    </section>
  );
}

/** A reel of film winding past; the frame in the middle develops into colour. */
export function HaveliGallery(p: SectionProps) {
  const items = p.data.gallery.filter((g) => g.url).map((g) => ({ image: g.url, caption: g.alt }));
  if (items.length === 0) return null;
  const c = haveliCopy[p.locale];
  return (
    <section className="reel-sec" id="gallery">
      <div className="wrap">
        <Art src="camera.webp" className="hg-camera rv" />
        <Heading kicker={c.galleryKicker} title={c.galleryTitle} em={c.galleryTitleEm} />
      </div>
      <Reel items={items} labels={{ photo: c.photo, close: c.closeViewer, prev: c.prevPhoto, next: c.nextPhoto }} ariaLabel={c.reelAria} />
    </section>
  );
}

/** The map is laid on an old folded travel map, beside a travel trunk; it loads only when tapped. */
export function HaveliVenue(p: SectionProps) {
  const v = p.data.venue;
  if (!v || (!v.name && !v.address)) return null;
  const c = haveliCopy[p.locale];
  const line = [v.name, v.address].filter(Boolean).join(" · ");
  const query = v.address || v.name || "";
  return (
    <section id="venue">
      <Art src="trunk.webp" className="hg-trunk" />
      <div className="wrap narrow">
        <Heading kicker={c.venueKicker} title={c.venueTitle} em={c.venueTitleEm} />
        <p className="center muted rv" style={{ marginTop: 14 }}>
          {line}
        </p>
        <MapEmbed className="wmap rv hg-map" query={query} button={c.mapButton} title={cultureUi[p.locale].mapTitle} />
        <div className="center rv" style={{ marginTop: 18 }}>
          <a className="btn" id="dirBtn" target="_blank" rel="noopener" href={safeUrl(v.mapsUrl) ?? `https://maps.google.com/?q=${encodeURIComponent(query)}`}>
            {c.getDirections}
          </a>
        </div>
      </div>
    </section>
  );
}

/** The reply goes out as a telegram, tapped out letter by letter on a brass telegraph key. */
export function HaveliRsvp(p: SectionProps) {
  if (!p.data.rsvp.enabled) return null;
  const c = haveliCopy[p.locale];
  const ui = cultureUi[p.locale];
  const deadline = p.data.rsvp.deadline;
  const place = cityShort(p);
  return (
    <section className="rsvp-sec" id="rsvp">
      <div className="wrap narrow">
        <Heading kicker={c.rsvpKicker} title={c.rsvpTitle} em={c.rsvpTitleEm} />
        {deadline && (
          <p className="center muted rv" style={{ marginTop: 12 }}>
            {c.rsvpRespondBy} {longDate(deadline, p.locale)}
          </p>
        )}
        <Telegram label={c.telegram} yes={c.telegramYes} yesMany={c.telegramYesMany} no={c.telegramNo} event={SENT_EVENT} />
        <RsvpForm
          slug={p.live?.slug ?? null}
          events={p.data.events.map((e) => ({ id: e.id, name: tr(e.short ?? e.name, p.locale) }))}
          maxGuests={4}
          t={p.t}
          preview={p.t.rsvpPreview}
          sentEvent={SENT_EVENT}
          labels={{
            name: p.t.name, yes: c.yes, no: c.no, guests: p.t.guests, justMe: ui.justMe, nGuests: ui.nGuests, phone: p.t.phone, functions: c.functionsLabel,
            message: c.messageLabel, button: c.button, thanksYes: c.thanksYes.replace("{city}", place), thanksNo: c.thanksNo, thankYou: ui.thankYou, missYou: ui.missYou,
          }}
        />
      </div>
    </section>
  );
}

/** Night falls on the haveli, then every lamp lights up; the names in gold, a pigeon crossing. Then the credit band that leaves room for the dock. */
export function HaveliFinale(p: SectionProps) {
  const c = haveliCopy[p.locale];
  const { first, second } = people(p);
  const night = (cls: "dark" | "lit") => (
    <picture className={cls}>
      <source media="(min-aspect-ratio: 6/5)" srcSet={`${A}/night-${cls}-wide.webp`} />
      <img src={`${A}/night-${cls}.webp`} alt="" loading="lazy" />
    </picture>
  );
  return (
    <>
      <section className="finale" id="finale">
        <div className="stage" aria-hidden="true">
          {night("dark")}
          {night("lit")}
        </div>
        <div className="hg-birds fin" aria-hidden="true">
          <Art src="pigeon-1.webp" className="b1" />
          <Art src="pigeon-3.webp" className="b3" />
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
      </section>
      <footer className="kit-credit">
        <span>{p.t.madeWith}</span>
      </footer>
    </>
  );
}
