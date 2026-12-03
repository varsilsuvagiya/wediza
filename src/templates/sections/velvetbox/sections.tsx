import type { CSSProperties } from "react";
import { longDate, safeUrl, tr } from "../../engine/style";
import type { WeddingData } from "../../engine/types";
import type { SectionProps } from "../shared";
import { CultureChrome } from "../dsi/culture/chrome";
import { Lines } from "../dsi/culture/sections";
import { CalendarButton, MapEmbed, RsvpForm } from "../dsi/culture/parts";
import { cultureUi } from "../dsi/culture/ui";
import { dateText, eventWhen, eventsCount, initial, onwardsTime, weddingMoment } from "../dsi/format";
import { VELVET_ART } from "./art";
import { Flakes } from "./flakes";
import { GiftSlab, Reply, Tray, VelvetEffects, Watch } from "./parts";
import { velvetCopy } from "./strings";

const A = VELVET_ART;
const SENT_EVENT = "velvet:sent";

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

/** Kicker, title and the thin gold rule with a pearl that follows every section title. */
function Heading({ kicker, title, em }: { kicker?: string; title: string; em: string }) {
  return (
    <>
      {kicker && <div className="kick center rv">{kicker}</div>}
      <h2 className="title center rv">
        <span>{title}</span> <em>{em}</em>
      </h2>
      <i className="vb-div rv" aria-hidden="true" />
    </>
  );
}

/** The couple's initials on the monogram card ("M & A"). */
function Mono({ first, second }: { first: string; second: string }) {
  return (
    <>
      {initial(first)}
      <i>&amp;</i>
      {initial(second)}
    </>
  );
}

/** Which of the seven card icons a celebration gets: its name first (as the original reads it), then its kind. */
const ICONS: [string, RegExp][] = [
  ["engagement", /engage|\bring\b|sagai|roka|mangni|nischay/i],
  ["mehendi", /mehend|mehndi|henna|maenz/i],
  ["haldi", /haldi|\btel\b|pithi|holud|turmeric|ubtan/i],
  ["cocktail", /cocktail|party|after.?party|brunch/i],
  ["sangeet", /sangeet|garba|music|jago|dandiya|qawwali|mehfil/i],
  ["reception", /reception|walima|dinner|toast/i],
  ["shaadi", /shaadi|wedding|phera|vivah|lagna|nikah|biya|kalyan|anand karaj|thirumanam|marriage|ceremony|vows/i],
];
const BY_KIND: Record<string, string> = { haldi: "haldi", mehndi: "mehendi", sangeet: "sangeet", garba: "sangeet", ceremony: "shaadi", reception: "reception" };

function cardIcon(e: WeddingData["events"][number], p: SectionProps): string {
  const name = `${tr(e.name, "en")} ${tr(e.name, p.locale)}`;
  return ICONS.find(([, re]) => re.test(name))?.[0] ?? BY_KIND[e.kind] ?? "";
}

/** The walnut table: a picture of it, wide on laptops. */
function Table({ lazy = true }: { lazy?: boolean }) {
  return (
    <picture>
      <source media="(min-aspect-ratio: 6/5)" srcSet={`${A}/table-wide.webp`} />
      { }
      <img src={`${A}/table.webp`} alt="" loading={lazy ? "lazy" : undefined} />
    </picture>
  );
}

/** The names in gold foil above the open box on a walnut table. The dock, toast and scroll reveal are mounted from here. */
export function VelvetHero(p: SectionProps) {
  const c = velvetCopy[p.locale];
  const { first, second } = people(p);
  return (
    <>
      <CultureChrome
        ui={cultureUi[p.locale]}
        gate={p.config.motion.intro !== "none"}
        hasRsvp={p.data.rsvp.enabled && enabled(p, "rsvp")}
        hasEvents={p.data.events.length > 0 && enabled(p, "timeline")}
        song={siteUrl(p.data.music?.url)}
        preset="musicbox"
        shareTitle={`${first} ${p.t.and} ${second}`}
        shareUrl={p.live?.url ?? null}
      />
      <VelvetEffects />
      <section className="hero" id="top">
        <div className="stage" aria-hidden="true">
          <Table lazy={false} />
        </div>
        <Flakes n={10} />
        <div className="in">
          <h1 className="sr-only">
            {first} {p.t.and} {second}
          </h1>
          <div className="hname">
            <small className="bless">{c.heroBlessing}</small>
            <div className="names foil" aria-hidden>
              <span>{first}</span>
              <i>{c.heroJoiner}</i>
              <span>{second}</span>
            </div>
            <i className="gline" aria-hidden="true" />
            <small className="kick">{c.heroKicker}</small>
            {p.data.date && <div className="when">{dateText(p.data.date, p.locale)}</div>}
            {city(p) && <div className="where">{city(p)}</div>}
          </div>
          <div className="hbox" aria-hidden="true">
            <Art src="box-inside.webp" className="hb" lazy={false} />
            <div className="mcard">
              <Art src="monogram-card.webp" lazy={false} />
              <b className="mini">
                <Mono first={first} second={second} />
              </b>
              <i className="sheen" />
            </div>
          </div>
        </div>
        <div className="cue">{c.heroCue}</div>
      </section>
    </>
  );
}

/** The card slides up out of its emerald envelope, with roses beside it. */
export function VelvetInvite(p: SectionProps) {
  const c = velvetCopy[p.locale];
  const { first, second, brideFirst } = people(p);
  const v = p.data.venue;
  const bride = p.data.bride.parents ? `${c.daughterOf} ${tr(p.data.bride.parents, p.locale)}` : "";
  const groom = p.data.groom.parents ? `${c.sonOf} ${tr(p.data.groom.parents, p.locale)}` : "";
  const parents = (brideFirst ? [bride, groom] : [groom, bride]).filter(Boolean).join("\n");
  const venue = v ? [v.name, v.address].filter(Boolean).join(", ") : "";
  return (
    <section className="invite-sec" id="invite">
      <Art src="roses.webp" className="vb-roses" />
      <div className="env">
        <Art src="envelope.webp" className="envb" />
        <Art src="envelope-front.webp" className="envf" />
        <div className="card rv">
          <b className="cmono" aria-hidden="true">
            <Mono first={first} second={second} />
          </b>
          <p className="pre">
            <Lines text={c.invitePre} />
          </p>
          {parents && (
            <p className="parents">
              <Lines text={parents} />
            </p>
          )}
          <div className="cnames foil">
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
          <i className="sheen" aria-hidden="true" />
        </div>
      </div>
    </section>
  );
}

/** "Sealed with love": the date under gift wrap with a gold wax seal that cracks, and a pocket watch ticking above the countdown. */
export function VelvetCountdown(p: SectionProps) {
  if (!p.data.date) return null;
  const c = velvetCopy[p.locale];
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
        <i className="vb-div rv" aria-hidden="true" />
        <GiftSlab
          hint={c.scratchHint}
          revealLabel={ui.scratchReveal}
          ariaLabel={ui.scratchAria}
          day={text.toLowerCase().includes(weekday.toLowerCase()) ? undefined : weekday}
          date={text}
          time={hasTime ? onwardsTime(moment, p.locale, ui.onwards) : undefined}
          target={moment}
          labels={{ days: p.t.days.toUpperCase(), hours: p.t.hours.toUpperCase(), minutes: p.t.minutes.toUpperCase(), seconds: p.t.seconds.toUpperCase() }}
        />
        <Watch />
      </div>
    </section>
  );
}

/** The bride and the groom in gilded frames with a pair of rings between them (a seal or the rings until a photo is added). */
export function VelvetCouple(p: SectionProps) {
  const c = velvetCopy[p.locale];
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
              <Art src={who === "bride" ? "seal.webp" : "rings.webp"} className="fallback" />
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
      <Art src="orchid.webp" className="vb-orchid l" />
      <Art src="orchid.webp" className="vb-orchid r" />
      <div className="wrap">
        <Heading kicker={c.coupleKicker} title={c.coupleTitle} em={c.coupleTitleEm} />
        <div className="pair">
          {one("bride")}
          <div className="amp rv" aria-hidden="true">
            <Art src="rings.webp" />
          </div>
          {one("groom")}
        </div>
      </div>
    </section>
  );
}

/** Gilded cards with a tassel on the walnut table, each family with an optional portrait in a gilded frame. */
export function VelvetFamilies(p: SectionProps) {
  const fams = p.data.families;
  if (fams.length === 0) return null;
  const c = velvetCopy[p.locale];
  const blessing = tr(p.data.blessedBy, p.locale);
  const brideFirst = !!p.data.brideFirst;
  return (
    <section id="people">
      <div className="vb-table" aria-hidden="true">
        <Table />
      </div>
      <div className="wrap">
        <Heading kicker={c.familiesKicker} title={c.familiesTitle} em={c.familiesTitleEm} />
        <div className="wfam">
          {fams.map((f, i) => {
            const bride = (i === 0) === brideFirst; // the first family is the groom's side unless the bride's name comes first
            const photo = siteUrl(f.photo);
            const title = tr(f.title, p.locale);
            const letter = (Array.from(title.replace(/^the\s+/i, "").trim())[0] ?? "").toUpperCase();
            return (
              <div className="fcol rv" key={i}>
                {photo && (
                  <div className="fphoto">
                    {/* eslint-disable-next-line @next/next/no-img-element -- the family's own photo */}
                    <img className="ph" src={photo} alt={title} loading="lazy" />
                    <Art src="family-frame.webp" className="fr" />
                  </div>
                )}
                <div className="fam">
                  <b className="fmono" aria-hidden="true">
                    {letter}
                  </b>
                  <small>{bride ? c.brideFamily : c.groomFamily}</small>
                  <h3>{title}</h3>
                  <p>
                    <Lines text={f.members.join("\n")} />
                  </p>
                  <Art src="tassel.webp" className="ftassel" />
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

/** Every celebration is its own gilded card, dealt out one by one onto velvet, slightly rotated, with an icon and a sheen. */
export function VelvetEvents(p: SectionProps) {
  const events = p.data.events;
  if (events.length === 0) return null;
  const c = velvetCopy[p.locale];
  const { first, second } = people(p);
  const n = eventsCount(events.length, p.locale);
  return (
    <section className="events-sec" id="events">
      <Flakes n={6} />
      <div className="wrap">
        <Heading kicker={c.eventsKicker} title={c.eventsTitle.replace("{n}", n)} em={c.eventsTitleEm.replace("{n}", n)} />
        <p className="center hintline rv">{c.eventsHint}</p>
        <div className="ecards" id="ecards">
          {events.map((e, i) => {
            const name = tr(e.name, p.locale);
            const when = e.startsAt ? eventWhen(e.startsAt, p.locale) : null;
            const note = tr(e.description, p.locale);
            const icon = cardIcon(e, p);
            const place = [e.venue, e.address, city(p)].filter(Boolean).join(", ");
            return (
              <article className={`ecard rv${e.kind === "ceremony" ? " main" : ""}`} style={{ "--i": i, "--rot": `${(i % 2 ? 1 : -1) * (1.5 + (i % 3) * 0.6)}deg` } as CSSProperties} key={e.id}>
                <div className="ew">
                  <Art src="event-card.webp" className="ec" />
                  {icon && (
                    // eslint-disable-next-line @next/next/no-img-element -- static template artwork
                    <img className="ico" src={`${A}/icon-${icon}.webp`} alt="" />
                  )}
                  <div className="etx">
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
                  <i className="sheen" />
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/** "A box of love letters": a bundle of letters, the story on a gilded letter, the couple's photo in a gold frame with pearls. */
export function VelvetStory(p: SectionProps) {
  const lead = tr(p.data.story, p.locale);
  const steps = p.data.storyMilestones ?? [];
  if (!lead && steps.length === 0) return null;
  const c = velvetCopy[p.locale];
  const photo = siteUrl(p.data.storyPhoto) ?? siteUrl(p.data.gallery[0]?.url);
  return (
    <section id="story">
      <div className="wrap narrow">
        <Heading kicker={c.storyKicker} title={c.storyTitle} em={c.storyTitleEm} />
        <Art src="letters.webp" className="vb-letters rv" />
        {lead && (
          <p className="lead center rv vb-letter" style={{ marginTop: 18 }}>
            <Lines text={lead} />
          </p>
        )}
        {photo && (
          <figure className="sframe rv">
            {/* eslint-disable-next-line @next/next/no-img-element -- the couple's own photo */}
            <img className="ph" src={photo} alt="" loading="lazy" />
            <Art src="gallery-frame.webp" className="fr" />
            <Art src="pearls.webp" className="sp" />
          </figure>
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
      </div>
    </section>
  );
}

/** Framed photos laid one by one into a velvet tray; tapping one opens the viewer. */
export function VelvetGallery(p: SectionProps) {
  const items = p.data.gallery.filter((g) => g.url).map((g) => ({ image: g.url, caption: g.alt }));
  if (items.length === 0) return null;
  const c = velvetCopy[p.locale];
  return (
    <section className="vgal-sec" id="gallery">
      <Flakes n={6} />
      <div className="wrap">
        <Heading kicker={c.galleryKicker} title={c.galleryTitle} em={c.galleryTitleEm} />
        <Tray items={items} labels={{ photo: c.photo, close: c.closeViewer, prev: c.prevPhoto, next: c.nextPhoto }} />
      </div>
    </section>
  );
}

/** The map on a gilded card with a compass rose, a fountain pen beside it; it loads only when tapped. */
export function VelvetVenue(p: SectionProps) {
  const v = p.data.venue;
  if (!v || (!v.name && !v.address)) return null;
  const c = velvetCopy[p.locale];
  const line = [v.name, v.address].filter(Boolean).join(" · ");
  const query = v.address || v.name || "";
  return (
    <section id="venue">
      <Art src="pen.webp" className="vb-pen" />
      <div className="wrap narrow">
        <Heading kicker={c.venueKicker} title={c.venueTitle} em={c.venueTitleEm} />
        <p className="center muted rv" style={{ marginTop: 14 }}>
          {line}
        </p>
        <MapEmbed className="wmap rv vb-map" query={query} button={c.mapButton} title={cultureUi[p.locale].mapTitle} />
        <div className="center rv" style={{ marginTop: 18 }}>
          <a className="btn" id="dirBtn" target="_blank" rel="noopener" href={safeUrl(v.mapsUrl) ?? `https://maps.google.com/?q=${encodeURIComponent(query)}`}>
            {c.getDirections}
          </a>
        </div>
      </div>
    </section>
  );
}

/** Sign & seal: a reply card on the table that is signed with a fountain pen and sealed with gold wax once the reply is sent. */
export function VelvetRsvp(p: SectionProps) {
  if (!p.data.rsvp.enabled) return null;
  const c = velvetCopy[p.locale];
  const ui = cultureUi[p.locale];
  const deadline = p.data.rsvp.deadline;
  const place = cityShort(p);
  return (
    <section className="rsvp-sec" id="rsvp">
      <div className="vb-table" aria-hidden="true">
        <Table />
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
            message: c.messageLabel, button: c.button, thanksYes: c.thanksYes.replace("{city}", place), thanksNo: c.thanksNo, thankYou: ui.thankYou, missYou: ui.missYou,
          }}
        />
      </div>
    </section>
  );
}

/** The box, tied again, on the table in warm light; the names in gold foil and gold flakes falling. Then the credit band that leaves room for the dock. */
export function VelvetFinale(p: SectionProps) {
  const c = velvetCopy[p.locale];
  const { first, second } = people(p);
  return (
    <>
      <section className="finale" id="finale">
        <div className="stage" aria-hidden="true">
          <Table />
        </div>
        <Flakes n={12} />
        <div className="in">
          <div className="kick center">{c.finaleKicker}</div>
          <div className="names foil">
            <span>{first}</span>
            <i>&amp;</i>
            <span>{second}</span>
          </div>
          <div className="fbox">
            <Art src="box-angle.webp" />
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
