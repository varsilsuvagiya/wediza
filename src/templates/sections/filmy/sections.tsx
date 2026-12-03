import { Fragment } from "react";
import { longDate, safeUrl, tr } from "../../engine/style";
import type { SectionProps } from "../shared";
import { DsiCountdown } from "../dsi/countdown";
import { Lines } from "../dsi/culture/sections";
import { eventWhen, onwardsTime, weddingMoment } from "../dsi/format";
import { ScratchDate } from "../dsi/scratch-date";
import { Showcase } from "../dsi/showcase";
import { FilmyChrome } from "./chrome";
import { dateText2, filmContent, trackDay } from "./content";
import { BoxOffice, Soundtrack } from "./parts";
import { fill } from "./strings";

const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X"];

const enabled = (p: SectionProps, key: string) => p.config.sections.some((s) => s.key === key && s.enabled);
const siteUrl = (u: string | null | undefined) => safeUrl(u) ?? (u && u.startsWith("/") && !u.startsWith("//") ? u : null);

/** Kicker and title that open a section. */
function Heading({ kicker, title, em }: { kicker: string; title: string; em: string }) {
  return (
    <>
      <div className="kick rv">{kicker}</div>
      <h2 className="title rv">
        <span>{title}</span> <em>{em}</em>
      </h2>
    </>
  );
}

/** The film poster: presenter line, "STARRING" the couple, the title in gold, tagline, release date and billing block. The grain, dock and toast are mounted from here. */
export function FilmyHero(p: SectionProps) {
  const x = filmContent(p.data, p.locale);
  return (
    <>
      <FilmyChrome
        labels={x.c}
        gate={p.config.motion.intro !== "none"}
        hasRsvp={p.data.rsvp.enabled && enabled(p, "rsvp")}
        hasEvents={p.data.events.length > 0 && enabled(p, "timeline")}
        song={siteUrl(p.data.music?.url)}
        shareTitle={`${x.first} ${p.t.and} ${x.second}`}
        shareUrl={p.live?.url ?? null}
      />
      <section className="poster" id="top">
        <div className="beams">
          <i />
          <i />
        </div>
        <div className="top">{x.presenter}</div>
        <div className="mid">
          <div className="star">{x.c.starring}</div>
          <div className="names">
            <span>{x.first}</span> <span>❤</span> <span>{x.second}</span>
          </div>
          <h1>
            <Lines text={x.title} />
          </h1>
          <p className="tag">{x.tagline}</p>
          <div className="rel">{x.release}</div>
          <div className="stars5">
            <span>{x.c.stars}</span>
            <small>{x.review}</small>
          </div>
        </div>
        <div className="billing">{x.billing}</div>
      </section>
    </>
  );
}

/** The "Certificate of love" with a "U" stamp that slams in, and under it the "NOW SHOWING IN" marquee with the countdown under gold leaf. */
export function FilmyCertificate(p: SectionProps) {
  const x = filmContent(p.data, p.locale);
  const c = x.c;
  const moment = weddingMoment(p.data);
  const hasTime = p.data.events.some((e) => e.kind === "ceremony" && e.startsAt);
  const text = p.data.date ? dateText2(p.data.date, p.locale) : "";
  const weekday = moment ? new Intl.DateTimeFormat(`${p.locale}-IN`, { weekday: "long", timeZone: "Asia/Kolkata" }).format(new Date(moment)) : "";
  return (
    <section id="cert">
      <div className="wrap">
        <div>
          <Heading kicker={c.certKicker} title={c.certTitle} em={c.certTitleEm} />
          <div className="cert rv" id="certCard">
            <h3>{c.certHeading}</h3>
            <div className="sub">{c.certSub}</div>
            <dl id="certRows">
              {x.certRows.map((r, i) => (
                <Fragment key={i}>
                  <dt>{r.label}</dt>
                  <dd>{r.value}</dd>
                </Fragment>
              ))}
            </dl>
            <div className="stamp" aria-hidden="true">
              <span>
                <b>{c.stampBig}</b>
                <small>{c.stampSmall}</small>
              </span>
            </div>
          </div>
        </div>
        <div className="marquee rv">
          <div className="ns">{c.marquee}</div>
          {moment && p.data.date ? (
            <ScratchDate
              material="gold"
              hint={c.scratchHint}
              revealLabel={c.scratchReveal}
              ariaLabel={c.scratchAria}
              day={text.toLowerCase().includes(weekday.toLowerCase()) ? undefined : weekday}
              date={text}
              time={hasTime ? onwardsTime(moment, p.locale, c.onwards) : undefined}
            >
              <DsiCountdown className="flip sd-count" target={moment} labels={{ days: c.days, hours: c.hours, minutes: c.minutes, seconds: c.seconds }} />
            </ScratchDate>
          ) : null}
        </div>
      </div>
    </section>
  );
}

/** "Cast & crew": rolling credits that pause when touched. */
export function FilmyCredits(p: SectionProps) {
  const x = filmContent(p.data, p.locale);
  const c = x.c;
  return (
    <section id="cast" style={{ paddingTop: 20 }}>
      <div className="wrap">
        <Heading kicker={c.creditsKicker} title={c.creditsTitle} em={c.creditsTitleEm} />
        <div className="credits rv" aria-label={c.creditsLabel}>
          <div className="roll" id="roll">
            {x.roll.map((r, i) => (
              <Fragment key={i}>
                {r.role && <div className="role">{r.role}</div>}
                <div className={`who${r.big ? " big" : ""}`}>
                  <Lines text={r.who} />
                </div>
                {r.as && <div className="role">{r.as}</div>}
              </Fragment>
            ))}
          </div>
        </div>
        <p className="note">{c.creditsHint}</p>
      </div>
    </section>
  );
}

/** "The story so far": a synopsis card in three acts. */
export function FilmyPlot(p: SectionProps) {
  const x = filmContent(p.data, p.locale);
  const c = x.c;
  const lead = tr(p.data.story, p.locale);
  const steps = p.data.storyMilestones ?? [];
  if (!lead && steps.length === 0) return null;
  return (
    <section id="plot" style={{ paddingTop: 20 }}>
      <div className="wrap">
        <Heading kicker={c.storyKicker} title={c.storyTitle} em={c.storyTitleEm} />
        <div className="plot rv">
          <p className="syn">
            <Lines text={lead} />
          </p>
          <ol className="acts" id="acts">
            {steps.map((m, i) => {
              const text = tr(m.text, p.locale);
              const year = tr(m.label, p.locale);
              return (
                <li key={i}>
                  <div className="act">
                    {`${c.act} ${ROMAN[i] ?? i + 1}`}
                    {year && <small>{year}</small>}
                  </div>
                  <div>
                    <b>{tr(m.title, p.locale)}</b>
                    {text && (
                      <p>
                        <Lines text={text} />
                      </p>
                    )}
                  </div>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </section>
  );
}

/** "The trailer": clapperboard scene cards to swipe through; each claps shut as it comes into view. */
export function FilmyTrailer(p: SectionProps) {
  const x = filmContent(p.data, p.locale);
  const c = x.c;
  if (x.scenes.length === 0) return null;
  return (
    <section id="trailer" style={{ paddingInline: 0 }}>
      <div className="wrap">
        <Heading kicker={c.trailerKicker} title={c.trailerTitle} em={c.trailerTitleEm} />
      </div>
      <div className="scenes" id="scenes">
        {x.scenes.map((s, i) => (
          <article className="scene" key={i}>
            <div className="clap" />
            <div className="slate">
              <div>
                {c.scene}
                <b>{("0" + (i + 1)).slice(-2)}</b>
              </div>
              <div>
                {c.take}
                <b>{s.take}</b>
              </div>
              <div>
                {c.rollLabel}
                <b>{s.roll}</b>
              </div>
            </div>
            <div className="body">
              <h3>{s.title}</h3>
              <p>{s.text}</p>
            </div>
          </article>
        ))}
      </div>
      <div className="swipe">{c.swipe}</div>
    </section>
  );
}

/** "Stills from the set": the photos in cinema marquee frames, then the interval card. */
export function FilmyStills(p: SectionProps) {
  const x = filmContent(p.data, p.locale);
  const c = x.c;
  const items = p.data.gallery.filter((g) => g.url).map((g) => ({ image: g.url, caption: g.alt }));
  return (
    <>
      {items.length > 0 && (
        <section id="stills" style={{ paddingInline: 0 }}>
          <div className="wrap">
            <Heading kicker={c.galleryKicker} title={c.galleryTitle} em={c.galleryTitleEm} />
          </div>
          <Showcase id="gal" items={items} labels={{ photo: c.photo, close: c.closeViewer, prev: c.prevPhoto, next: c.nextPhoto }} />
          <div className="swipe">{c.galleryHint}</div>
        </section>
      )}
      <div className="interval">
        <h2>{c.intervalTitle}</h2>
        <p className="sm">{x.intervalEmoji}</p>
        <p>{x.intervalLine}</p>
      </div>
    </>
  );
}

/** "Original soundtrack": the celebrations as numbered tracks with a spinning vinyl. */
export function FilmySoundtrack(p: SectionProps) {
  const events = p.data.events;
  if (events.length === 0) return null;
  const x = filmContent(p.data, p.locale);
  const c = x.c;
  const tracks = events.map((e) => {
    const name = tr(e.name, p.locale);
    const when = e.startsAt ? eventWhen(e.startsAt, p.locale) : null;
    const place = [e.venue, e.address, x.city].filter(Boolean).join(", ");
    return {
      day: e.startsAt ? trackDay(e.startsAt, p.locale) : "",
      time: when?.time ?? "",
      name,
      note: tr(e.description, p.locale),
      venue: e.venue ?? "",
      dress: e.dressCode ?? "",
      mapUrl: safeUrl(e.mapsUrl) ?? `https://maps.google.com/?q=${encodeURIComponent(place)}`,
      start: e.startsAt ?? null,
      end: e.endsAt ?? null,
      title: `${name} · ${x.first} & ${x.second}`,
      location: place,
    };
  });
  const main = events.findIndex((e) => e.kind === "ceremony");
  return (
    <section id="soundtrack">
      <div className="wrap">
        <Heading kicker={c.ostKicker} title={c.ostTitle} em={c.ostTitleEm} />
        <Soundtrack tracks={tracks} initial={main < 0 ? 0 : main} labels={{ track: c.track, directions: c.directions, addCal: c.addCal, calendarReady: c.calendarReady }} />
      </div>
    </section>
  );
}

/** The box office: book your seats on the cinema seat map and print a ticket (or say you cannot make it). */
export function FilmyBoxOffice(p: SectionProps) {
  if (!p.data.rsvp.enabled) return null;
  const x = filmContent(p.data, p.locale);
  const c = x.c;
  const deadline = p.data.rsvp.deadline ? longDate(p.data.rsvp.deadline, p.locale) : "";
  const initials = [x.first, x.second].map((n) => (Array.from(n.trim())[0] ?? "").toUpperCase()).join("");
  const md = String(p.data.date ?? "").slice(5, 10).replace("-", "");
  return (
    <section id="boxoffice">
      <div className="wrap">
        <Heading kicker={c.boKicker} title={c.boTitle} em={c.boTitleEm} />
        {deadline && <p className="note rv">{fill(c.boDeadline, { deadline })}</p>}
        <BoxOffice
          slug={p.live?.slug ?? null}
          rows="ABCDEF"
          reserved={x.reserved}
          maxSeats={x.maxSeats}
          filmTitle={x.titleOneLine}
          show={x.show}
          stub={`${initials}-${md}`}
          labels={{ ...c, show: c.show }}
          t={p.t}
        />
      </div>
    </section>
  );
}

/** "Early reviews": three critics. */
export function FilmyReviews(p: SectionProps) {
  const x = filmContent(p.data, p.locale);
  const c = x.c;
  if (x.reviews.length === 0) return null;
  return (
    <section id="reviews" style={{ paddingTop: 20 }}>
      <div className="wrap">
        <Heading kicker={c.reviewsKicker} title={c.reviewsTitle} em={c.reviewsTitleEm} />
        <div className="reviews" id="revList">
          {x.reviews.map((r, i) => (
            <div className="rev rv" key={i}>
              <div className="s">{r.stars}</div>
              <q>{r.quote}</q>
              <small>— {r.by}</small>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/** "THE END ?" with "Yeh toh bas trailer tha." Then the credit band that leaves room for the dock. */
export function FilmyEnd(p: SectionProps) {
  const x = filmContent(p.data, p.locale);
  const c = x.c;
  return (
    <>
      <section className="end" id="end">
        <div className="wrap">
          <h2>
            <span>{c.endTitle}</span>
            <span className="q">{c.endQ}</span>
          </h2>
          <p>{x.endLine}</p>
          <div className="nm" id="endMeta">{x.endMeta}</div>
        </div>
      </section>
      <footer className="kit-credit">
        <span>{p.t.madeWith}</span>
      </footer>
    </>
  );
}
