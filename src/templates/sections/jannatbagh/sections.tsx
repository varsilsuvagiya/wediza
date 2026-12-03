import type { CSSProperties } from "react";
import { longDate, safeUrl, tr } from "../../engine/style";
import type { WeddingData } from "../../engine/types";
import type { SectionProps } from "../shared";
import { CultureChrome } from "../dsi/culture/chrome";
import { Lines } from "../dsi/culture/sections";
import { CalendarButton, MapEmbed, RsvpForm } from "../dsi/culture/parts";
import { cultureUi } from "../dsi/culture/ui";
import { dateText, eventWhen, eventsCount, onwardsTime, weddingMoment } from "../dsi/format";
import { JANNAT_ART } from "./art";
import { GlowCanvas } from "../dsi/glow";
import { Basin, JannatEffects, Jharokhas, PetalSlab } from "./parts";
import { Birds, Petals } from "./petals";
import { jannatCopy } from "./strings";

const A = JANNAT_ART;
const SENT_EVENT = "jannat:sent";

const enabled = (p: SectionProps, key: string) => p.config.sections.some((s) => s.key === key && s.enabled);
const siteUrl = (u: string | null | undefined) => safeUrl(u) ?? (u && u.startsWith("/") && !u.startsWith("//") ? u : null);

/** Static artwork: decorative, so no alt text; loaded lazily like the original. */
function Art({ src, className, lazy = true, style }: { src: string; className?: string; lazy?: boolean; style?: CSSProperties }) {
  // eslint-disable-next-line @next/next/no-img-element -- static template artwork
  return <img className={className} src={`${A}/${src}`} alt="" aria-hidden="true" loading={lazy ? "lazy" : undefined} style={style} />;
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

/** Kicker, title and the inlaid rose divider that follows every section title. */
function Heading({ kicker, title, em }: { kicker?: string; title: string; em: string }) {
  return (
    <>
      {kicker && <div className="kick center rv">{kicker}</div>}
      <h2 className="title center rv">
        <span>{title}</span> <em>{em}</em>
      </h2>
      <Art src="divider.webp" className="jb-div rv" />
    </>
  );
}

/** Which of the eight arch icons a celebration gets: its name first (as the original reads it), then its kind. */
const ICONS: [string, RegExp][] = [
  ["engagement", /engage|\bring\b|sagai|roka|mangni|nischay/i],
  ["mehendi", /mehend|mehndi|henna|maenz/i],
  ["haldi", /haldi|\btel\b|pithi|holud|turmeric|ubtan|manjha/i],
  ["sangeet", /sangeet|garba|music|cocktail|party|jago|dandiya|qawwali|mehfil/i],
  ["vidaai", /vidaai|vidai|bidaai|rukhsati|farewell/i],
  ["reception", /reception|walima|valima|dinner/i],
  ["nikah", /nikah|nikaah|aqd/i],
  ["shaadi", /shaadi|wedding|phera|vivah|lagna|biya|kalyan|anand karaj|thirumanam|marriage|ceremony/i],
];
const BY_KIND: Record<string, string> = { haldi: "haldi", mehndi: "mehendi", sangeet: "sangeet", garba: "sangeet", ceremony: "shaadi", reception: "reception" };

function archIcon(e: WeddingData["events"][number], p: SectionProps): string {
  const name = `${tr(e.name, "en")} ${tr(e.name, p.locale)}`;
  return ICONS.find(([, re]) => re.test(name))?.[0] ?? BY_KIND[e.kind] ?? "";
}

/** Sunlight glinting on the water channel of the hero painting (26 specks, placed the way the original did). */
function Glints() {
  return (
    <div className="glints">
      {Array.from({ length: 26 }, (_, g) => {
        const gy = 60 + ((g * 13) % 26), spread = (gy - 50) * 0.9;
        const style = { "--x": `${(50 + (((g * 29) % 100) / 100 - 0.5) * spread * 0.95).toFixed(1)}%`, "--y": `${gy}%`, "--d": `${((-(g * 0.37)) % 3).toFixed(2)}s`, "--s": 0.5 + (g % 4) * 0.25 } as CSSProperties;
        return <i style={style} key={g} />;
      })}
    </div>
  );
}

/** The names in the dawn sky above the flowing garden, with bulbuls and rose petals drifting by. The dock, toast and scroll reveal are mounted from here. */
export function JannatHero(p: SectionProps) {
  const c = jannatCopy[p.locale];
  const { first, second } = people(p);
  return (
    <>
      <CultureChrome
        ui={cultureUi[p.locale]}
        gate={p.config.motion.intro !== "none"}
        hasRsvp={p.data.rsvp.enabled && enabled(p, "rsvp")}
        hasEvents={p.data.events.length > 0 && enabled(p, "timeline")}
        song={siteUrl(p.data.music?.url)}
        preset="santoor"
        shareTitle={`${first} ${p.t.and} ${second}`}
        shareUrl={p.live?.url ?? null}
      />
      <JannatEffects />
      <section className="hero" id="top">
        <div className="hstage" aria-hidden="true">
          <picture>
            <source media="(min-aspect-ratio: 6/5)" srcSet={`${A}/garden-flow-wide.webp`} />
            { }
            <img src={`${A}/garden-flow.webp`} alt="" />
          </picture>
          <Glints />
        </div>
        <Birds k={0} n={2} />
        <Petals n={9} />
        <div className="in">
          <h1 className="sr-only">
            {first} {p.t.and} {second}
          </h1>
          <div className="hname">
            <small className="bless">{c.heroBlessing}</small>
            <small className="kick">{c.heroKicker}</small>
            <div className="names" aria-hidden>
              <span>{first}</span>
              <i>{c.heroJoiner}</i>
              <span>{second}</span>
            </div>
            <Art src="divider.webp" className="hdiv" lazy={false} />
            {p.data.date && <div className="when">{dateText(p.data.date, p.locale)}</div>}
            {city(p) && <div className="where">{city(p)}</div>}
          </div>
        </div>
        <div className="cue">{c.heroCue}</div>
      </section>
    </>
  );
}

/** An inlaid marble tablet between lanterns and cypress trees, with a rose bush at its foot. */
export function JannatInvite(p: SectionProps) {
  const c = jannatCopy[p.locale];
  const { first, second, brideFirst } = people(p);
  const v = p.data.venue;
  const bride = p.data.bride.parents ? `${c.daughterOf} ${tr(p.data.bride.parents, p.locale)}` : "";
  const groom = p.data.groom.parents ? `${c.sonOf} ${tr(p.data.groom.parents, p.locale)}` : "";
  const parents = (brideFirst ? [bride, groom] : [groom, bride]).filter(Boolean).join("\n");
  const venue = [v?.name, cityShort(p)].filter(Boolean).join(", ");
  return (
    <section className="invite-sec" id="invite">
      <Art src="lantern.webp" className="jb-lantern a" />
      <Art src="lantern.webp" className="jb-lantern b" />
      <Art src="cypress.webp" className="jb-cypress l" />
      <Art src="cypress.webp" className="jb-cypress r" />
      <Petals n={5} />
      <div className="card rv">
        <Art src="rose.webp" className="medal" lazy={false} />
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
      <Art src="rose-bush.webp" className="jb-bush rv" />
    </section>
  );
}

/** The date hides under rose petals on a marble slab by the reflecting pool; the guest brushes them away. */
export function JannatCountdown(p: SectionProps) {
  if (!p.data.date) return null;
  const c = jannatCopy[p.locale];
  const ui = cultureUi[p.locale];
  const moment = weddingMoment(p.data);
  if (!moment) return null;
  const hasTime = p.data.events.some((e) => e.kind === "ceremony" && e.startsAt);
  const text = dateText(p.data.date, p.locale);
  const weekday = new Intl.DateTimeFormat(`${p.locale}-IN`, { weekday: "long", timeZone: "Asia/Kolkata" }).format(new Date(moment));
  return (
    <section className="count-sec">
      <div className="jb-pool" aria-hidden="true">
        <picture>
          <source media="(min-aspect-ratio: 4/5)" srcSet={`${A}/pool-wide.webp`} />
          { }
          <img src={`${A}/pool.webp`} alt="" loading="lazy" />
        </picture>
      </div>
      <div className="jb-lamps" aria-hidden="true">
        {[0, 1, 2, 3].map((i) => (
          <i style={{ "--x": `${8 + i * 26}%`, "--d": `${-i * 4.5}s`, "--t": `${22 + i * 3}s` } as CSSProperties} key={i}>
            <Art src="lamp.webp" />
          </i>
        ))}
      </div>
      <div className="wrap center">
        <div className="kick center">{c.countdownKicker}</div>
        <h2 className="title">{c.countdownTitle}</h2>
        <Art src="divider.webp" className="jb-div rv" />
        <PetalSlab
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

/** The bride and the groom in carved marble frames under a rose garland (a painted rose or urn until a photo is added). */
export function JannatCouple(p: SectionProps) {
  const c = jannatCopy[p.locale];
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
              <Art src={who === "bride" ? "rose.webp" : "urn.webp"} className="fallback" />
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
      <Art src="garland.webp" className="jb-garland" />
      <Petals n={5} />
      <div className="wrap">
        <Heading kicker={c.coupleKicker} title={c.coupleTitle} em={c.coupleTitleEm} />
        <div className="pair">
          {one("bride")}
          <div className="amp rv" aria-hidden="true">
            <Art src="rose.webp" />
            <i>&amp;</i>
          </div>
          {one("groom")}
        </div>
      </div>
    </section>
  );
}

/** Marble plaques between white peacocks and urns, each family with an optional portrait in an inlaid frame. */
export function JannatFamilies(p: SectionProps) {
  const fams = p.data.families;
  if (fams.length === 0) return null;
  const c = jannatCopy[p.locale];
  const blessing = tr(p.data.blessedBy, p.locale);
  const brideFirst = !!p.data.brideFirst;
  return (
    <section id="people">
      <Art src="urn.webp" className="jb-urn l" />
      <Art src="urn.webp" className="jb-urn r" />
      <div className="wrap">
        <Heading kicker={c.familiesKicker} title={c.familiesTitle} em={c.familiesTitleEm} />
        <Art src="peacocks.webp" className="jb-peacocks rv" />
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
                  <Art src="divider.webp" className="fdiv" />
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

/** Every celebration stands under its own marble arch with a glowing lamp and an icon. */
export function JannatEvents(p: SectionProps) {
  const events = p.data.events;
  if (events.length === 0) return null;
  const c = jannatCopy[p.locale];
  const { first, second } = people(p);
  const n = eventsCount(events.length, p.locale);
  return (
    <section className="events-sec" id="events">
      <Birds k={1} n={1} />
      <div className="wrap">
        <Heading kicker={c.eventsKicker} title={c.eventsTitle.replace("{n}", n)} em={c.eventsTitleEm.replace("{n}", n)} />
        <p className="center hintline rv">{c.eventsHint}</p>
        <div className="arches" id="arches">
          {events.map((e, i) => {
            const name = tr(e.name, p.locale);
            const when = e.startsAt ? eventWhen(e.startsAt, p.locale) : null;
            const note = tr(e.description, p.locale);
            const icon = archIcon(e, p);
            const place = [e.venue, e.address, city(p)].filter(Boolean).join(", ");
            return (
              <article className={`arch rv${e.kind === "ceremony" ? " main" : ""}`} style={{ "--i": i } as CSSProperties} key={e.id}>
                <div className="aw">
                  <Art src="event-arch.webp" className="ar" />
                  <i className="lampglow" />
                  <div className="atx">
                    {icon && (
                      // eslint-disable-next-line @next/next/no-img-element -- static template artwork
                      <img className="ico" src={`${A}/icon-${icon}.webp`} alt="" />
                    )}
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

/** The story on an inlaid marble panel, the couple seen through a jaali that slides away, a timeline and the garden pavilion. */
export function JannatStory(p: SectionProps) {
  const lead = tr(p.data.story, p.locale);
  const steps = p.data.storyMilestones ?? [];
  if (!lead && steps.length === 0) return null;
  const c = jannatCopy[p.locale];
  const photo = siteUrl(p.data.storyPhoto) ?? siteUrl(p.data.gallery[0]?.url);
  return (
    <section id="story">
      <div className="wrap narrow">
        <Heading kicker={c.storyKicker} title={c.storyTitle} em={c.storyTitleEm} />
        {lead && (
          <p className="lead center rv jb-panel" style={{ marginTop: 18 }}>
            <Lines text={lead} />
          </p>
        )}
        <div className="jwin rv">
          <div className="jph">
            {photo ? (
              // eslint-disable-next-line @next/next/no-img-element -- the couple's own photo
              <img src={photo} alt="" loading="lazy" />
            ) : (
              <Art src="couple-pavilion.webp" />
            )}
          </div>
          <Art src="jaali.webp" className="jscreen" />
          <div className="jframe" />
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
        <div className="jb-pav rv">
          {/* eslint-disable-next-line @next/next/no-img-element -- static template artwork */}
          <img src={`${A}/couple-pavilion.webp`} alt="" loading="lazy" />
          <i />
          <i />
          <i />
          <i />
          <i />
          <i />
        </div>
      </div>
    </section>
  );
}

/** Photos in marble jharokhas with a bulbul perched on some of them; tapping one opens the viewer. */
export function JannatGallery(p: SectionProps) {
  const items = p.data.gallery.filter((g) => g.url).map((g) => ({ image: g.url, caption: g.alt }));
  if (items.length === 0) return null;
  const c = jannatCopy[p.locale];
  return (
    <section className="jgal-sec" id="gallery">
      <Petals n={5} />
      <div className="wrap">
        <Heading kicker={c.galleryKicker} title={c.galleryTitle} em={c.galleryTitleEm} />
        <Jharokhas items={items} labels={{ photo: c.photo, close: c.closeViewer, prev: c.prevPhoto, next: c.nextPhoto }} />
      </div>
    </section>
  );
}

/** The map on an inlaid marble tablet that unrolls between cypress trees; it loads only when tapped. */
export function JannatVenue(p: SectionProps) {
  const v = p.data.venue;
  if (!v || (!v.name && !v.address)) return null;
  const c = jannatCopy[p.locale];
  const line = [v.name, v.address].filter(Boolean).join(" · ");
  const query = v.address || v.name || "";
  return (
    <section id="venue">
      <Art src="cypress.webp" className="jb-cypress l" />
      <Art src="cypress.webp" className="jb-cypress r" />
      <div className="wrap narrow">
        <Heading kicker={c.venueKicker} title={c.venueTitle} em={c.venueTitleEm} />
        <p className="center muted rv" style={{ marginTop: 14 }}>
          {line}
        </p>
        <MapEmbed className="wmap rv jb-scroll" query={query} button={c.mapButton} title={cultureUi[p.locale].mapTitle} />
        <div className="center rv" style={{ marginTop: 18 }}>
          <a className="btn" id="dirBtn" target="_blank" rel="noopener" href={safeUrl(v.mapsUrl) ?? `https://maps.google.com/?q=${encodeURIComponent(query)}`}>
            {c.getDirections}
          </a>
        </div>
      </div>
    </section>
  );
}

/** Float a rose in the fountain: the reply form, and a basin the guest's rose drops into once it is sent. */
export function JannatRsvp(p: SectionProps) {
  if (!p.data.rsvp.enabled) return null;
  const c = jannatCopy[p.locale];
  const ui = cultureUi[p.locale];
  const deadline = p.data.rsvp.deadline;
  return (
    <section className="rsvp-sec" id="rsvp">
      <Art src="bulbul-2.webp" className="jb-perch l" />
      <Art src="bulbul-4.webp" className="jb-perch r" />
      <div className="wrap narrow">
        <Basin event={SENT_EVENT} />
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

/** Night falls on the garden and the lanterns come on one by one; the names stand in a marble arch over golden fireflies. Then the credit band that leaves room for the dock. */
export function JannatFinale(p: SectionProps) {
  const c = jannatCopy[p.locale];
  const { first, second } = people(p);
  const night = (cls: "dark" | "lit") => (
    <picture>
      <source media="(min-aspect-ratio: 4/5)" srcSet={`${A}/night-${cls}-wide.webp`} />
      { }
      <img className={cls} src={`${A}/night-${cls}.webp`} alt="" loading="lazy" />
    </picture>
  );
  return (
    <>
      <section className="finale" id="finale">
        <div className="stage" aria-hidden="true">
          {night("dark")}
          {night("lit")}
        </div>
        <GlowCanvas className="jb-glow" count={40} top={0.35} vy={[0.12, 0.47]} r={[1, 3]} sway={0.3} base={0.45} core="255,222,150" edge="255,200,110" />
        <div className="in">
          <div className="kick center">{c.finaleKicker}</div>
          <div className="farch">
            <Art src="names-arch.webp" className="fa" />
            <div className="names">
              <span>{first}</span>
              <i>&amp;</i>
              <span>{second}</span>
            </div>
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
