import { Fragment } from "react";
import { longDate, safeUrl, tr } from "../../engine/style";
import type { L10n, WeddingData } from "../../engine/types";
import type { SectionProps } from "../shared";
import { DsiCountdown } from "../dsi/countdown";
import { ScratchDate } from "../dsi/scratch-date";
import { Showcase } from "../dsi/showcase";
import { TimesChrome } from "./chrome";
import { CalendarButton, Jumble, Letters, Ticker } from "./parts";
import { adWhen, dateDots, dayMonth, eventsCount, fill, scramble, timesCopy, weekdayDate } from "./strings";
import { onwardsTime, weddingMoment } from "../dsi/format";

const PLATE = "/templates/times/palace-garden.webp";

const enabled = (p: SectionProps, key: string) => p.config.sections.some((s) => s.key === key && s.enabled);
const siteUrl = (u: string | null | undefined) => safeUrl(u) ?? (u && u.startsWith("/") && !u.startsWith("//") ? u : null);

/** Text with line breaks kept (the original turned newlines into <br>). */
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

/** Everything a section needs to write the paper: the copy of the language, the couple's names and the optional `data.press` overrides. */
function paper(p: SectionProps) {
  const c = timesCopy[p.locale];
  const pr = p.data.press ?? {};
  const t = (v?: L10n) => tr(v, p.locale);
  const groom = tr(p.data.groom.name, p.locale);
  const bride = tr(p.data.bride.name, p.locale);
  const city = tr(p.data.city, p.locale);
  const cityShort = city.split(",")[0].trim();
  const ymd = p.data.date;
  const v = { groom, bride, city: cityShort, date: ymd ? longDate(ymd, p.locale) : "", dm: ymd ? dayMonth(ymd, p.locale) : "" };
  return { c, pr, t, groom, bride, city, cityShort, v, ymd };
}

/** Masthead, the news ticker and the front-page article. The dock, toast and scroll reveal of the whole page are mounted from here. */
export function TimesHero(p: SectionProps) {
  const { c, pr, t, groom, bride, cityShort, v, ymd } = paper(p);
  const L = pr.lead ?? {};
  const custom = siteUrl(p.data.heroImage);
  const paras = L.paragraphs?.length ? L.paragraphs.map(t).filter(Boolean) : [fill(c.leadIntro, v), fill(c.leadClosing, v)];
  const pull = t(L.pullQuote) || c.leadPull;
  const ticker = pr.ticker?.length ? pr.ticker.map(t).filter(Boolean) : c.ticker.map((x) => fill(x, v));
  return (
    <>
      <TimesChrome
        labels={c}
        gate={p.config.motion.intro !== "none"}
        hasRsvp={p.data.rsvp.enabled && enabled(p, "rsvp")}
        hasEvents={p.data.events.length > 0 && enabled(p, "timeline")}
        song={siteUrl(p.data.music?.url)}
        shareTitle={`${groom} ${p.t.and} ${bride}`}
        shareUrl={p.live?.url ?? null}
      />
      <div className="topline">
        <span>{c.volume}</span>
        <span>{cityShort ? fill(c.edition, v) : ""}</span>
        <span>{c.price}</span>
      </div>
      <hr className="rule" />
      <div className="mast">{c.masthead}</div>
      <hr className="rule2" />
      <div className="dateline">
        <span>{ymd ? weekdayDate(ymd, p.locale) : ""}</span>
        <span className="c">{c.motto}</span>
        <span className="r">{c.weatherLine}</span>
      </div>
      <Ticker items={ticker} label={c.tickerLabel} />

      <article className="lead">
        <h1>{t(L.headline) || fill(c.leadHeadline, v)}</h1>
        <p className="deck">{t(L.deck) || c.leadDeck}</p>
        <div className="byline">{t(L.byline) || fill(c.leadByline, v)}</div>
        <figure className="photo" style={{ marginInline: 0 }}>
          {/* eslint-disable-next-line @next/next/no-img-element -- static template artwork */}
          <img src={custom ?? PLATE} alt="" loading="eager" fetchPriority="high" />
        </figure>
        <p className="caption">{t(L.caption) || c.leadCaption}</p>
        <div className="cols" id="article">
          {paras.map((text, i) => (
            <Fragment key={i}>
              <p className={i === 0 ? "dropcap" : undefined}>{text}</p>
              {i === 1 && pull && <div className="pull">{pull}</div>}
            </Fragment>
          ))}
        </div>
      </article>
    </>
  );
}

/** Market watch, the weather (with the date under gold leaf and the "days to press" countdown) and the interview. */
export function TimesFeatures(p: SectionProps) {
  const { c, pr, t, v, ymd } = paper(p);
  const rows = pr.market?.length ? pr.market.map((m) => ({ label: t(m.label), value: m.value, direction: m.direction })) : c.marketRows;
  const weather = pr.weather ?? {};
  const qa = pr.interview?.length ? pr.interview.map((q) => ({ q: t(q.q), a: t(q.a) })) : c.interview.map((q) => ({ q: fill(q.q, v), a: fill(q.a, v) }));
  const moment = pr.moment ?? weddingMoment(p.data);
  const day = ymd ?? moment?.slice(0, 10) ?? null;
  return (
    <div className="row three">
      <div className="box rv" id="market">
        <div className="kick">{c.marketTitle}</div>
        <div className="mkt" id="mkt">
          {rows.map((r, i) => (
            <div key={i}>
              <span>{r.label}</span>
              <span className={r.direction === "down" ? "dn" : "up"}>{(r.direction === "down" ? "▼ " : "▲ ") + r.value}</span>
            </div>
          ))}
        </div>
        <svg className="spark" viewBox="0 0 300 90" preserveAspectRatio="none" aria-hidden="true">
          <path d="M0 80 L300 80" stroke="rgba(27,26,23,.25)" strokeWidth="1" fill="none" />
          <path className="l" d="M0 74 L30 70 L60 72 L90 60 L120 63 L150 48 L180 52 L210 34 L240 38 L270 16 L300 6" />
          <text x="300" y="20" textAnchor="end" fontFamily="PL Special Elite" fontSize="11">{c.chartLabel}</text>
        </svg>
        <div style={{ fontSize: 12, fontStyle: "italic" }}>{fill(c.chartCaption, v)}</div>
      </div>
      <div className="box rv">
        <div className="kick">{c.weatherTitle}</div>
        <div className="weather">
          <div className="sun">☀️</div>
          <div>
            <b style={{ fontFamily: "var(--head)" }}>{t(weather.headline) || fill(c.weatherHeadline, v)}</b>
            <br />
            <span>{t(weather.text) || c.weatherText}</span>
          </div>
        </div>
        <hr className="rule" style={{ margin: "12px 0" }} />
        {moment && day && (
          <>
            <div className="kick">{c.countdownTitle}</div>
            <ScratchDate hint={c.scratchHint} revealLabel={c.scratchReveal} ariaLabel={c.scratchAria} date={weekdayDate(day, p.locale)} time={onwardsTime(moment, p.locale, c.onwards)}>
              <DsiCountdown className="count sd-count" target={moment} labels={{ days: c.days, hours: c.hours, minutes: c.minutes, seconds: c.seconds }} />
            </ScratchDate>
          </>
        )}
      </div>
      <div className="box qa rv">
        <div className="kick">{c.interviewTitle}</div>
        <div id="qa">
          {qa.map((q, i) => (
            <p key={i}>
              <b>{c.qPrefix + q.q}</b>
              <br />
              {q.a}
            </p>
          ))}
        </div>
      </div>
    </div>
  );
}

const featureKick = { fontSize: 18, textAlign: "center", borderBottom: "3px double var(--ink)" } as const;

/** "A love story in four headlines": the timeline. */
export function TimesStory(p: SectionProps) {
  const { c } = paper(p);
  const lead = tr(p.data.story, p.locale);
  const steps = p.data.storyMilestones ?? [];
  if (!lead && steps.length === 0) return null;
  return (
    <section className="row feature" id="lovestory">
      <div className="kick" style={featureKick}>{c.storyKicker}</div>
      <h2 className="fhead">
        <span>{c.storyTitle}</span>
        {steps.length > 0 && <> <em>{fill(c.storyTitleEm, { n: eventsCount(steps.length, p.locale).toLowerCase() })}</em></>}
      </h2>
      <p className="fdeck">
        <Lines text={lead} />
      </p>
      <div className="ftime" id="ftime">
        {steps.map((m, i) => {
          const text = tr(m.text, p.locale);
          return (
            <div className="fi" key={i}>
              <b>{tr(m.label, p.locale)}</b>
              <div>
                <strong>{tr(m.title, p.locale)}</strong>
                {text ? ` — ${text}` : ""}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

/** "Caught on camera": press prints that develop as they scroll in; tap one to enlarge. */
export function TimesGallery(p: SectionProps) {
  const { c } = paper(p);
  const items = p.data.gallery.filter((g) => g.url).map((g) => ({ image: g.url, caption: g.alt }));
  if (items.length === 0) return null;
  return (
    <section className="row photofeat" id="gallery">
      <div className="kick" style={featureKick}>{c.galleryKicker}</div>
      <h2 className="fhead">
        <span>{c.galleryTitle}</span> <em>{c.galleryTitleEm}</em>
      </h2>
      <Showcase id="gal" items={items} labels={{ photo: c.photo, close: c.closeViewer, prev: c.prevPhoto, next: c.nextPhoto }} />
      <p className="caption" style={{ textAlign: "center", margin: "10px 0 0" }}>{c.galleryHint}</p>
    </section>
  );
}

function mapsHref(e: WeddingData["events"][number], city: string) {
  return safeUrl(e.mapsUrl) ?? `https://maps.google.com/?q=${encodeURIComponent([e.venue, e.address, city].filter(Boolean).join(", "))}`;
}

/** The celebrations as classified ads, with the funny ads placed among them. */
export function TimesClassifieds(p: SectionProps) {
  const { c, pr, t, groom, bride, city, v } = paper(p);
  const events = p.data.events;
  const fun = pr.funAds?.length ? pr.funAds.map((f) => ({ title: t(f.title), text: t(f.text) })) : [{ title: fill(c.funAd.title, v), text: fill(c.funAd.text, v) }];
  if (events.length === 0 && fun.length === 0) return null;
  type Ad = { ev: WeddingData["events"][number] } | { fun: { title: string; text: string } };
  const ads: Ad[] = [];
  events.forEach((e, i) => {
    ads.push({ ev: e });
    if (i === 1 && fun[0]) ads.push({ fun: fun[0] });
  });
  if (events.length < 2 && fun[0]) ads.push({ fun: fun[0] });
  fun.slice(1).forEach((f) => ads.push({ fun: f }));
  return (
    <section className="row" id="classifieds">
      <div className="kick" style={featureKick}>{c.classifiedsTitle}</div>
      <div className="classi" id="classi">
        {ads.map((a, i) => {
          if ("fun" in a) {
            return (
              <div className="ad fun" key={i}>
                <h3>{a.fun.title}</h3>
                <p>{a.fun.text}</p>
              </div>
            );
          }
          const e = a.ev;
          const name = tr(e.name, p.locale);
          const note = tr(e.description, p.locale);
          const when = e.startsAt ? adWhen(e.startsAt, p.locale) : null;
          return (
            <div className={e.kind === "ceremony" ? "ad star" : "ad"} key={i}>
              <h3>{tr(e.tagline, p.locale) || name}</h3>
              {note && <p>{note}</p>}
              <span className="when">{[when?.day, when?.time, e.venue].filter(Boolean).join(" · ")}</span>
              <div className="acts">
                <a href={mapsHref(e, city)} target="_blank" rel="noopener">{c.directions}</a>
                {e.startsAt && (
                  <CalendarButton
                    label={c.calendar}
                    ready={c.calendarReady}
                    title={`${name} · ${groom} & ${bride}`}
                    start={e.startsAt}
                    end={e.endsAt}
                    location={[e.venue, e.address, city].filter(Boolean).join(", ")}
                    description={note}
                  />
                )}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

/** Puzzle corner (word jumble) and the horoscope. */
export function TimesFun(p: SectionProps) {
  const { c, pr, t } = paper(p);
  const en = (l: L10n | undefined) => (l ? tr(l, "en") : "").replace(/[^A-Za-z]/g, "").toUpperCase();
  const given = pr.puzzle?.words ?? [];
  const words = (given.length
    ? given.map((w) => ({ answer: w.answer.toUpperCase().replace(/\s+/g, ""), scrambled: w.scrambled?.toUpperCase(), clue: t(w.clue) }))
    : [[en({ en: tr(p.data.city, "en").split(",")[0] }), c.puzzleClues[0]], [en(p.data.groom.name), c.puzzleClues[1]], [en(p.data.bride.name), c.puzzleClues[2]]].filter(([a]) => a.length >= 3).map(([a, clue]) => ({ answer: a, scrambled: undefined as string | undefined, clue }))
  ).map((w) => ({ answer: w.answer, scrambled: w.scrambled ?? scramble(w.answer), clue: w.clue }));
  const horo = pr.horoscope?.length ? pr.horoscope.map((h) => ({ sign: t(h.sign), text: t(h.text) })) : c.horoscope;
  return (
    <div className="row two">
      {words.length > 0 && (
        <div className="box rv">
          <div className="kick">{c.puzzleTitle}</div>
          <Jumble words={words} solved={t(pr.puzzle?.solved) || c.puzzleSolved} labels={{ check: c.check, notQuite: c.notQuite, unscramble: c.unscramble }} />
        </div>
      )}
      <div className="box rv">
        <div className="kick">{c.horoscopeTitle}</div>
        <div className="horo" id="horo">
          {horo.map((h, i) => (
            <div key={i}>
              <b>{h.sign}</b>
              {h.text}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/** Letters to the editor = the RSVP form and the published letters. */
export function TimesLetters(p: SectionProps) {
  if (!p.data.rsvp.enabled) return null;
  const { c, pr, t, v } = paper(p);
  const deadline = p.data.rsvp.deadline;
  const published = pr.letters?.length ? pr.letters.map((l) => ({ text: t(l.text), by: l.by })) : c.published.map((l) => ({ text: l.text, by: fill(l.by, v) }));
  return (
    <section className="row letters" id="rsvp">
      <div className="kick" style={featureKick}>{c.lettersTitle}</div>
      {deadline && <p style={{ textAlign: "center", fontStyle: "italic", margin: 0 }}>{fill(c.lettersDeadline, { date: longDate(deadline, p.locale) })}</p>}
      <Letters
        slug={p.live?.slug ?? null}
        eventIds={p.data.events.map((e) => e.id)}
        maxGuests={4}
        published={published}
        errors={{ closed: p.t.rsvpClosed, tooMany: p.t.tooMany, failed: p.t.rsvpError }}
        labels={{
          name: c.nameLabel, yes: c.yes, no: c.no, guests: c.guests, justMe: c.justMe, phone: c.phone, letter: c.letter, placeholder: c.letterPlaceholder, send: c.send, preview: c.preview,
          published: c.publishedTitle, stamp: c.stamp, breakingYes: c.breakingYes, breakingNo: c.breakingNo, defaultYes: c.defaultYes, defaultNo: c.defaultNo, toast: c.letterToast,
        }}
      />
    </section>
  );
}

/** The back page: "Printed & published with love", the masthead again and the couple's line. */
export function TimesBack(p: SectionProps) {
  const { c, groom, bride, cityShort, ymd } = paper(p);
  return (
    <div className="back">
      <span>{c.back}</span>
      <div className="mast">{c.masthead}</div>
      <span id="backMeta">{[`${groom} ${p.t.and} ${bride}`, cityShort, ymd ? dateDots(ymd) : ""].filter(Boolean).join(" · ")}</span>
    </div>
  );
}
