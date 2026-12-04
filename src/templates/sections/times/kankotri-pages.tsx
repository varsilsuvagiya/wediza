/* eslint-disable react/display-name -- the builders return page factories (n) => node, not components */
import { Fragment, type ReactNode } from "react";
import type { KankotriPagesProps } from "../extension";
import { longDate, safeUrl, tr } from "../../engine/style";
import type { L10n } from "../../engine/types";
import { KFit, kVirtualH } from "../../kankotri/fit";
import { onwardsTime, weddingMoment } from "../dsi/format";
import { adWhen, dateDots, dayMonth, eventsCount, fill, scramble, timesCopy, weekdayDate } from "./strings";

/**
 * The Shaadi Times "full invitation": the website's single newspaper sheet printed as a real multi-page paper. Page 1 is the
 * front page (the cover); the inner pages carry the same blocks the website lays out (continued article, market watch and
 * weather with the date, interview, love story headlines, "caught on camera", classifieds, puzzle corner and horoscope,
 * letters to the editor, the back page), in the paper's own fonts, rules and words. Interactive blocks are printed as they look
 * once used: the scratch card is the revealed date, the jumble shows the answers, the letters form becomes the QR and contacts.
 */

type Pp = KankotriPagesProps;
type Pg = (n: number) => ReactNode;

const PLATE = "/templates/times/palace-garden.webp";
const INDIC = /[ऀ-෿]/;
const FALLBACK = `var(--wf-noto-serif-gujarati), var(--wf-noto-serif-devanagari)`;
const F_MAST = `"PL UnifrakturMaguntia", ${FALLBACK}, serif`;
const F_HEAD = `"PL Playfair Display", ${FALLBACK}, Georgia, serif`;
const F_BODY = `"PL Old Standard TT", ${FALLBACK}, Georgia, serif`;
const F_TYPE = `"PL Special Elite", ${FALLBACK}, "Courier New", monospace`;
const INK = "#1B1A17";
const INK2 = "#3C3930";
const NEWSPRINT = "#EBE3D2";
const RED = "#B3221E";

const siteUrl = (u: string | null | undefined) => safeUrl(u) ?? (u && u.startsWith("/") && !u.startsWith("//") ? u : null);

/** Words only the printed paper needs (the website has none of these lines). */
const PRINT_COPY = {
  en: { page: "Page", continued: "Continued from page 1", scan: "Scan to send your letter and see the full paper online", queries: "For any queries", dateBox: "Save the date" },
  gu: { page: "પાનું", continued: "પાનું 1 પરથી ચાલુ", scan: "તમારો પત્ર મોકલવા અને પૂરું અખબાર ઓનલાઇન જોવા સ્કેન કરો", queries: "કોઈ પણ પૂછપરછ માટે", dateBox: "તારીખ નોંધી લો" },
  hi: { page: "पृष्ठ", continued: "पृष्ठ 1 से जारी", scan: "अपना पत्र भेजने और पूरा अखबार ऑनलाइन देखने के लिए स्कैन करें", queries: "किसी भी जानकारी के लिए", dateBox: "तारीख़ नोट कर लें" },
} as const;

const CSS = `
.ktp{position:absolute;left:0;top:0;overflow:hidden;box-sizing:border-box;background:${NEWSPRINT};color:${INK};font-family:${F_BODY};font-size:15px;line-height:1.5;display:flex;flex-direction:column;padding:20px 24px 16px}
.ktp *,.ktp *::before,.ktp *::after{box-sizing:border-box;font-family:inherit}
.ktp p{margin:0}
.ktp .fr1{position:absolute;inset:11px;border:2px solid ${INK};pointer-events:none}
.ktp .fr2{position:absolute;inset:16px;border:.8px solid ${INK};pointer-events:none}
.ktp .top{display:flex;justify-content:space-between;gap:8px;font-family:${F_HEAD};font-size:10px;letter-spacing:.08em;text-transform:uppercase;padding:2px 0 3px}
.ktp .top.in{letter-spacing:normal}
.ktp .mh{font-family:${F_MAST};text-align:center;font-size:34px;line-height:1.05;margin:3px 0 2px}
.ktp .dbl{border-top:3px double ${INK}}
.ktp .sgl{border-top:1px solid ${INK}}
.ktp .body{flex:1 1 0;min-height:0;display:flex;flex-direction:column;padding-top:12px;overflow:hidden}
.ktp .foot{display:flex;justify-content:space-between;font-family:${F_HEAD};font-size:10px;letter-spacing:.08em;text-transform:uppercase;padding-top:5px;border-top:3px double ${INK};margin-top:8px}
.ktp .foot.in{letter-spacing:normal}
.ktp .kick{font-family:${F_HEAD};font-weight:700;font-size:15px;text-align:center;text-transform:uppercase;letter-spacing:.08em;border-bottom:3px double ${INK};padding-bottom:4px;margin-bottom:10px}
.ktp .kick.in{letter-spacing:normal}
.ktp .box .kick{font-size:12px;border-bottom:1px solid ${INK};text-align:left;padding-bottom:3px;margin-bottom:8px}
.ktp .fhead{font-family:${F_HEAD};font-weight:900;text-transform:uppercase;font-size:28px;line-height:1;text-align:center;margin:0 0 8px}
.ktp .fhead em{font-style:italic;font-weight:700;text-transform:none;display:block;font-size:22px;margin-top:4px}
.ktp .fdeck{font-style:italic;text-align:center;font-size:15px;margin:0 auto 12px;max-width:440px}
.ktp .box{border:1px solid ${INK};padding:10px 12px;background:rgba(255,255,255,.18);break-inside:avoid}
.ktp .cols{column-count:2;column-gap:20px;column-rule:1px solid rgba(27,26,23,.35);text-align:justify;hyphens:auto;font-size:13px;line-height:1.42}
.ktp .cols p{margin:0 0 .7em}
.ktp .cols .dropcap::first-letter{font-family:${F_HEAD};font-weight:900;font-size:3.3em;line-height:.82;float:left;padding:.06em .08em 0 0}
.ktp .pull{font-family:${F_HEAD};font-style:italic;font-weight:700;font-size:19px;line-height:1.25;text-align:center;border-top:3px double ${INK};border-bottom:3px double ${INK};padding:8px 6px;margin:4px 0 12px;break-inside:avoid}
.ktp .caption{font-style:italic;font-size:11.5px;text-align:center;margin:5px 0 0}
.ktp .mkt{display:grid;gap:3px;font-family:${F_HEAD};font-size:13.5px}
.ktp .mkt div{display:flex;justify-content:space-between;gap:8px;border-bottom:1px dotted rgba(27,26,23,.4);padding:3px 0}
.ktp .mkt .up{color:#1E6B34}.ktp .mkt .dn{color:${RED}}
.ktp .qa p{margin:0 0 8px;font-size:14px}
.ktp .qa b{font-family:${F_HEAD}}
.ktp .weather{display:grid;grid-template-columns:50px 1fr;gap:10px;align-items:center;font-size:14px}
.ktp .ad{break-inside:avoid;border:1px solid ${INK};padding:9px 11px;margin:0 0 11px;background:rgba(255,255,255,.22)}
.ktp .ad h3{margin:0 0 3px;font-family:${F_HEAD};font-weight:900;text-transform:uppercase;font-size:15px;line-height:1.1}
.ktp .ad p{font-size:13.5px;line-height:1.4}
.ktp .ad .when{font-family:${F_TYPE};font-size:12px;margin-top:5px;display:block}
.ktp .ad.star{border:3px double ${INK};background:#fff8e4}
.ktp .ad.fun{border-style:dashed}
.ktp .horo{display:grid;grid-template-columns:1fr 1fr;gap:7px 14px;font-size:13px;line-height:1.4}
.ktp .horo b{font-family:${F_HEAD};display:block;text-transform:uppercase;font-size:11px;letter-spacing:.06em}
.ktp .jw{padding:8px 10px;border:1px dashed ${INK};margin-bottom:8px}
.ktp .jw .scr{font-family:${F_TYPE};font-size:20px;letter-spacing:.3em;text-decoration:line-through;text-decoration-color:${RED}}
.ktp .jw .ans{font-family:${F_TYPE};font-size:20px;letter-spacing:.3em;color:#1E6B34}
.ktp .jw .clue{font-size:12.5px;font-style:italic;margin-top:2px}
.ktp .ftime{border:1px solid ${INK}}
.ktp .ftime .fi{display:grid;grid-template-columns:78px 1fr;gap:12px;padding:9px 12px;border-top:1px solid rgba(27,26,23,.35);font-size:14px;line-height:1.45}
.ktp .ftime .fi:first-child{border-top:0}
.ktp .ftime .fi b{font-family:${F_HEAD};font-weight:900;color:${RED};font-size:11.5px;letter-spacing:.04em;text-transform:uppercase}
.ktp .ftime .fi strong{font-family:${F_HEAD}}
.ktp .fig{background:#FBF8EF;border:1px solid ${INK};box-shadow:0 0 0 1px ${INK};padding:6px 6px 4px;margin:0}
.ktp .fig .im{position:relative;overflow:hidden;border:1px solid ${INK};background:#bbb}
.ktp .fig img{display:block;width:100%;height:100%;object-fit:cover;filter:grayscale(1) contrast(1.25) sepia(.18)}
.ktp .fig figcaption{font:italic 400 12px/1.3 ${F_HEAD};color:${INK2};margin-top:4px}
.ktp .fig figcaption b{font-style:normal;font-weight:900;font-size:10px;color:${RED};margin-right:4px}
.ktp .letter{border:1px solid ${INK};padding:9px 12px;font-style:italic;font-size:13.5px;line-height:1.45;background:rgba(255,255,255,.18)}
.ktp .letter b{display:block;font-style:normal;font-family:${F_HEAD};font-size:11.5px;margin-top:3px}
.ktp .qrb{background:#fff;border:1px solid ${INK};box-shadow:0 0 0 2px ${NEWSPRINT},0 0 0 3px ${INK};padding:9px;margin:3px}
.ktp .qrb svg{display:block;width:100%;height:100%}
.ktp .qrcap{font-size:11.5px;text-align:center;font-style:italic;line-height:1.35}
.ktp .ctl small{display:block;font-family:${F_HEAD};font-size:10px;letter-spacing:.14em;text-transform:uppercase;color:${RED}}
.ktp .ctl p{margin-top:4px;font-size:13px;line-height:1.3}
.ktp .ctl b{display:block;font-family:${F_TYPE};font-weight:400;font-size:14px}
.ktp .photo{position:relative;overflow:hidden;border:1px solid ${INK}}
.ktp .photo img{display:block;width:100%;height:100%;object-fit:cover;filter:grayscale(1) contrast(1.35) brightness(1.05) sepia(.2)}
.ktp .photo i{position:absolute;inset:0;opacity:.55;background:radial-gradient(circle,rgba(27,26,23,.55) 30%,transparent 34%) 0 0/4px 4px}
`;

function Star({ size = 12 }: { size?: number }) {
  return (
    <svg viewBox="0 0 10 10" aria-hidden width={size} height={size} style={{ display: "block", flex: "none" }}>
      <path d="M5 0 6.1 3.9 10 5 6.1 6.1 5 10 3.9 6.1 0 5 3.9 3.9Z" fill={RED} />
    </svg>
  );
}

/** One inner page of the paper: frame, running head (volume, section, price), small masthead, the content, folio. */
function Sheet({ p, n, section, children }: { p: Pp; n: number; section: string; children: ReactNode }) {
  const c = timesCopy[p.locale] ?? timesCopy.en;
  const copy = PRINT_COPY[p.locale];
  const latin = !INDIC.test(c.volume + section);
  const h = kVirtualH(p.size);
  return (
    <KFit size={p.size}>
      <div className="ktp" style={{ width: 559, height: h }}>
        <div className="fr1" />
        <div className="fr2" />
        <div className={latin ? "top" : "top in"} style={{ paddingTop: 6 }}>
          <span>{c.volume}</span>
          <span>{section}</span>
          <span>{c.price}</span>
        </div>
        <div className="sgl" />
        <div className="mh">{c.masthead}</div>
        <div className="dbl" />
        <div className="body">{children}</div>
        <div className={latin ? "foot" : "foot in"} style={{ marginBottom: 6 }}>
          <span>{copy.page} {n}</span>
          <span>{c.masthead}</span>
          <span>{p.data.date ? dateDots(p.data.date) : ""}</span>
        </div>
      </div>
    </KFit>
  );
}

function Kick({ text }: { text: string }) {
  return <div className={INDIC.test(text) ? "kick in" : "kick"}>{text}</div>;
}

function paper(p: Pp) {
  const c = timesCopy[p.locale] ?? timesCopy.en;
  const pr = p.data.press ?? {};
  const t = (v?: L10n) => tr(v, p.locale);
  const groom = tr(p.data.groom.name, p.locale);
  const bride = tr(p.data.bride.name, p.locale);
  const city = tr(p.data.city, p.locale).split(",")[0].trim();
  const ymd = p.data.date;
  const v = { groom, bride, city, date: ymd ? longDate(ymd, p.locale) : "", dm: ymd ? dayMonth(ymd, p.locale) : "" };
  return { c, pr, t, groom, bride, city, ymd, v };
}

/** Page 2: the front-page story continued (caption, columns, pull quote) with the weather and the date under it. */
function leadPage(p: Pp, withDate: boolean): Pg {
  const { c, pr, t, v, ymd } = paper(p);
  const L = pr.lead ?? {};
  const copy = PRINT_COPY[p.locale];
  const paras = L.paragraphs?.length ? L.paragraphs.map(t).filter(Boolean) : [fill(c.leadIntro, v), fill(c.leadClosing, v)];
  const pull = t(L.pullQuote) || c.leadPull;
  const photo = siteUrl(p.data.heroImage) ?? PLATE;
  const weather = pr.weather ?? {};
  const moment = pr.moment ?? weddingMoment(p.data);
  const day = ymd ?? moment?.slice(0, 10) ?? null;
  const headline = t(L.headline) || fill(c.leadHeadline, v);
  return (n) => (
    <Sheet p={p} n={n} section={copy.continued} key="lead">
      <div className="fhead" style={{ fontSize: 19, marginBottom: 6 }}>{headline}</div>
      <div className="photo" style={{ height: 118, marginBottom: 0 }}>
        {/* eslint-disable-next-line @next/next/no-img-element -- printed by Chromium */}
        <img src={photo} alt="" />
        <i />
      </div>
      <p className="caption" style={{ marginBottom: 8 }}>{t(L.caption) || c.leadCaption}</p>
      <div className="cols">
        {paras.map((text, i) => (
          <Fragment key={i}>
            <p className={i === 0 ? "dropcap" : undefined}>{text}</p>
            {i === 1 && pull && <div className="pull">{pull}</div>}
          </Fragment>
        ))}
      </div>
      {withDate && (
        <div className="box" style={{ marginTop: "auto" }}>
          <div className="kick">{c.weatherTitle}</div>
          <div className="weather">
            <svg viewBox="0 0 48 48" width="44" height="44" aria-hidden>
              <circle cx="24" cy="24" r="9" fill="#C9A36A" stroke={INK} strokeWidth="1.5" />
              {Array.from({ length: 8 }, (_, i) => (
                <path key={i} d="M24 3v7" stroke={INK} strokeWidth="2" strokeLinecap="round" transform={`rotate(${i * 45} 24 24)`} />
              ))}
            </svg>
            <div>
              <b style={{ fontFamily: F_HEAD }}>{t(weather.headline) || fill(c.weatherHeadline, v)}</b>
              <br />
              <span>{t(weather.text) || c.weatherText}</span>
            </div>
          </div>
          {moment && day && (
            <div style={{ textAlign: "center", borderTop: `3px double ${INK}`, marginTop: 9, paddingTop: 8 }}>
              <div className="kick" style={{ border: 0, textAlign: "center", marginBottom: 2 }}>{c.countdownTitle}</div>
              <div style={{ fontFamily: F_HEAD, fontWeight: 900, fontSize: INDIC.test(weekdayDate(day, p.locale)) ? 24 : 26, lineHeight: 1.1 }}>{weekdayDate(day, p.locale)}</div>
              <div style={{ fontFamily: F_TYPE, fontSize: 13, marginTop: 4 }}>{onwardsTime(moment, p.locale, c.onwards)}</div>
            </div>
          )}
        </div>
      )}
    </Sheet>
  );
}

/** Market watch (with the chart as drawn on the website) and the interview. */
function featurePage(p: Pp): Pg {
  const { c, pr, t, v } = paper(p);
  const rows = pr.market?.length ? pr.market.map((m) => ({ label: t(m.label), value: m.value, direction: m.direction })) : c.marketRows;
  const qa = pr.interview?.length ? pr.interview.map((q) => ({ q: t(q.q), a: t(q.a) })) : c.interview.map((q) => ({ q: fill(q.q, v), a: fill(q.a, v) }));
  return (n) => (
    <Sheet p={p} n={n} section={c.marketTitle} key="feat">
      <div className="box">
        <div className="kick">{c.marketTitle}</div>
        <div className="mkt">
          {rows.map((r, i) => (
            <div key={i}>
              <span>{r.label}</span>
              <span className={r.direction === "down" ? "dn" : "up"}>{(r.direction === "down" ? "▼ " : "▲ ") + r.value}</span>
            </div>
          ))}
        </div>
        <svg viewBox="0 0 300 90" preserveAspectRatio="none" aria-hidden style={{ display: "block", width: "100%", height: 70, marginTop: 8 }}>
          <path d="M0 80 L300 80" stroke="rgba(27,26,23,.25)" strokeWidth="1" fill="none" />
          <path d="M0 74 L30 70 L60 72 L90 60 L120 63 L150 48 L180 52 L210 34 L240 38 L270 16 L300 6" fill="none" stroke={INK} strokeWidth="2" />
        </svg>
        <div style={{ fontSize: 12, fontStyle: "italic" }}>{fill(c.chartCaption, v)}</div>
      </div>
      <div className="box qa" style={{ marginTop: 14 }}>
        <div className="kick">{c.interviewTitle}</div>
        {qa.map((q, i) => (
          <p key={i}>
            <b>{c.qPrefix + q.q}</b>
            <br />
            {q.a}
          </p>
        ))}
      </div>
    </Sheet>
  );
}

const lines = (text: string) =>
  text.split("\n").map((l, i) => (
    <Fragment key={i}>
      {i > 0 && <br />}
      {l}
    </Fragment>
  ));

/** "A love story in four headlines": the deck and the dated headlines, a page per six. */
function storyPages(p: Pp): Pg[] {
  const { c } = paper(p);
  const lead = tr(p.data.story, p.locale);
  const steps = p.data.storyMilestones ?? [];
  if (!lead && steps.length === 0) return [];
  const chunks: (typeof steps)[] = [];
  for (let i = 0; i < steps.length; i += 6) chunks.push(steps.slice(i, i + 6));
  if (chunks.length === 0) chunks.push([]);
  return chunks.map((chunk, ci) => (n) => (
    <Sheet p={p} n={n} section={c.storyKicker} key={`story${ci}`}>
      <Kick text={c.storyKicker} />
      <h2 className="fhead">
        <span>{c.storyTitle}</span>
        {steps.length > 0 && <em>{fill(c.storyTitleEm, { n: eventsCount(steps.length, p.locale).toLowerCase() })}</em>}
      </h2>
      {ci === 0 && lead && <p className="fdeck">{lines(lead)}</p>}
      {chunk.length > 0 && (
        <div className="ftime">
          {chunk.map((m, i) => {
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
      )}
    </Sheet>
  ));
}

/** "Caught on camera": the press prints, four to a page, greyscale like the website's. */
function galleryPages(p: Pp): Pg[] {
  const { c } = paper(p);
  const items = p.data.gallery.filter((g) => g.url);
  if (items.length === 0) return [];
  const chunks: (typeof items)[] = [];
  for (let i = 0; i < items.length; i += 4) chunks.push(items.slice(i, i + 4));
  return chunks.map((chunk, ci) => (n) => (
    <Sheet p={p} n={n} section={c.galleryKicker} key={`gal${ci}`}>
      <Kick text={c.galleryKicker} />
      <h2 className="fhead" style={{ fontSize: 24 }}>
        <span>{c.galleryTitle}</span> <em style={{ display: "inline", fontSize: 24 }}>{c.galleryTitleEm}</em>
      </h2>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14, flex: 1, minHeight: 0, gridAutoRows: "1fr", marginTop: 6 }}>
        {chunk.map((g, i) => (
          <figure className="fig" key={i} style={{ display: "flex", flexDirection: "column", transform: `rotate(${i % 2 ? 0.5 : -0.5}deg)` }}>
            <div className="im" style={{ flex: 1, minHeight: 0 }}>
              {/* eslint-disable-next-line @next/next/no-img-element -- the couple's photo */}
              <img src={g.url} alt="" />
            </div>
            <figcaption>
              <b>FIG. {ci * 4 + i + 1}</b>
              {g.alt}
            </figcaption>
          </figure>
        ))}
      </div>
      <p className="caption" style={{ marginTop: 8 }}>{c.galleryHint}</p>
    </Sheet>
  ));
}

function mapsLine(e: Pp["data"]["events"][number]) {
  return [e.venue].filter(Boolean);
}

/** The celebrations as classified ads, with the funny ads among them, in two columns, a page per six ads. */
function classifiedPages(p: Pp): Pg[] {
  const { c, pr, t, v } = paper(p);
  const events = p.data.events;
  const fun = pr.funAds?.length ? pr.funAds.map((f) => ({ title: t(f.title), text: t(f.text) })) : [{ title: fill(c.funAd.title, v), text: fill(c.funAd.text, v) }];
  if (events.length === 0 && fun.length === 0) return [];
  type Ad = { ev: Pp["data"]["events"][number] } | { fun: { title: string; text: string } };
  const ads: Ad[] = [];
  events.forEach((e, i) => {
    ads.push({ ev: e });
    if (i === 1 && fun[0]) ads.push({ fun: fun[0] });
  });
  if (events.length < 2 && fun[0]) ads.push({ fun: fun[0] });
  fun.slice(1).forEach((f) => ads.push({ fun: f }));
  const per = 6;
  const chunks: Ad[][] = [];
  for (let i = 0; i < ads.length; i += per) chunks.push(ads.slice(i, i + per));
  return chunks.map((chunk, ci) => (n) => (
    <Sheet p={p} n={n} section={c.classifiedsTitle} key={`cl${ci}`}>
      <Kick text={c.classifiedsTitle} />
      <div style={{ columnCount: 2, columnGap: 16 }}>
        {chunk.map((a, i) => {
          if ("fun" in a)
            return (
              <div className="ad fun" key={i}>
                <h3>{a.fun.title}</h3>
                <p>{a.fun.text}</p>
              </div>
            );
          const e = a.ev;
          const note = tr(e.description, p.locale);
          const when = e.startsAt ? adWhen(e.startsAt, p.locale) : null;
          return (
            <div className={e.kind === "ceremony" ? "ad star" : "ad"} key={i}>
              <h3>{tr(e.tagline, p.locale) || tr(e.name, p.locale)}</h3>
              {note && <p>{note}</p>}
              <span className="when">{[when?.day, when?.time, ...mapsLine(e)].filter(Boolean).join(" · ")}</span>
            </div>
          );
        })}
      </div>
    </Sheet>
  ));
}

/** Puzzle corner (the jumble with its answers) and the horoscope. */
function funPage(p: Pp): Pg {
  const { c, pr, t } = paper(p);
  const en = (l: L10n | undefined) => (l ? tr(l, "en") : "").replace(/[^A-Za-z]/g, "").toUpperCase();
  const given = pr.puzzle?.words ?? [];
  const words = (given.length
    ? given.map((w) => ({ answer: w.answer.toUpperCase().replace(/\s+/g, ""), scrambled: w.scrambled?.toUpperCase(), clue: t(w.clue) }))
    : [[en({ en: tr(p.data.city, "en").split(",")[0] }), c.puzzleClues[0]], [en(p.data.groom.name), c.puzzleClues[1]], [en(p.data.bride.name), c.puzzleClues[2]]].filter(([a]) => a.length >= 3).map(([a, clue]) => ({ answer: a, scrambled: undefined as string | undefined, clue }))
  ).map((w) => ({ answer: w.answer, scrambled: w.scrambled ?? scramble(w.answer), clue: w.clue }));
  const horo = pr.horoscope?.length ? pr.horoscope.map((h) => ({ sign: t(h.sign), text: t(h.text) })) : c.horoscope;
  return (n) => (
    <Sheet p={p} n={n} section={c.puzzleTitle} key="fun">
      {words.length > 0 && (
        <div className="box">
          <div className="kick">{c.puzzleTitle}</div>
          {words.map((w, i) => (
            <div className="jw" key={i}>
              <div className="clue" style={{ marginTop: 0, marginBottom: 3 }}>{w.clue}</div>
              <span className="scr">{w.scrambled}</span> <span style={{ fontFamily: F_TYPE }}>→</span> <span className="ans">{w.answer}</span>
            </div>
          ))}
          <p style={{ fontStyle: "italic", fontSize: 13, color: "#1E6B34" }}>{t(pr.puzzle?.solved) || c.puzzleSolved}</p>
        </div>
      )}
      <div className="box" style={{ marginTop: 14 }}>
        <div className="kick">{c.horoscopeTitle}</div>
        <div className="horo">
          {horo.map((h, i) => (
            <div key={i}>
              <b>{h.sign}</b>
              {h.text}
            </div>
          ))}
        </div>
      </div>
    </Sheet>
  );
}

/** Letters to the editor: the reply-by line, the code instead of the form, the contacts and the published letters. */
function lettersPage(p: Pp): Pg | null {
  if (!p.data.rsvp.enabled) return null;
  const { c, pr, t, v } = paper(p);
  const copy = PRINT_COPY[p.locale];
  const deadline = p.data.rsvp.deadline;
  const contacts = p.data.contacts.slice(0, 4);
  const published = pr.letters?.length ? pr.letters.map((l) => ({ text: t(l.text), by: l.by })) : c.published.map((l) => ({ text: l.text, by: fill(l.by, v) }));
  return (n) => (
    <Sheet p={p} n={n} section={c.lettersTitle} key="letters">
      <Kick text={c.lettersTitle} />
      {deadline && <p style={{ textAlign: "center", fontStyle: "italic" }}>{fill(c.lettersDeadline, { date: longDate(deadline, p.locale) })}</p>}
      {(p.qrSvg || contacts.length > 0) && (
        <div style={{ display: "flex", gap: 20, alignItems: "center", justifyContent: "center", margin: "12px 0 14px" }}>
          {p.qrSvg && (
            <div style={{ width: 150, flex: "none" }}>
              <div className="qrb" style={{ width: 144, height: 144 }} dangerouslySetInnerHTML={{ __html: p.qrSvg }} />
            </div>
          )}
          <div style={{ flex: "0 1 230px" }}>
            <p className="qrcap" style={{ textAlign: "left", fontSize: 13 }}>{copy.scan}</p>
            {contacts.length > 0 && (
              <div className="ctl" style={{ marginTop: 10, paddingTop: 8, borderTop: `1px solid ${INK}` }}>
                <small>{copy.queries}</small>
                {contacts.map((k, i) => (
                  <p key={i}>
                    <span>{[k.name, tr(k.role, p.locale)].filter(Boolean).join(" · ")}</span>
                    <b>{k.phone.replace(/^\+91/, "+91 ")}</b>
                  </p>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
      <div className="kick" style={{ fontSize: 12, textAlign: "left", marginBottom: 8 }}>{c.publishedTitle}</div>
      <div style={{ display: "grid", gap: 9 }}>
        {published.slice(0, 4).map((l, i) => (
          <div className="letter" key={i}>
            {l.text}
            <b>— {l.by}</b>
          </div>
        ))}
      </div>
    </Sheet>
  );
}

/** The back page: "Printed & published with love", the masthead and the couple's line. */
function backPage(p: Pp): Pg {
  const { c, groom, bride, city, ymd } = paper(p);
  const meta = [`${groom} & ${bride}`, city, ymd ? dateDots(ymd) : ""].filter(Boolean).join(" · ");
  return (n) => (
    <Sheet p={p} n={n} section={c.back} key="back">
      <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", textAlign: "center", gap: 14 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, width: "100%" }}>
          <div className="dbl" style={{ flex: 1 }} />
          <Star />
          <Star />
          <Star />
          <div className="dbl" style={{ flex: 1 }} />
        </div>
        <span style={{ fontFamily: F_HEAD, fontSize: 13, textTransform: INDIC.test(c.back) ? "none" : "uppercase", letterSpacing: INDIC.test(c.back) ? "normal" : ".08em" }}>{c.back}</span>
        <div style={{ fontFamily: F_MAST, fontSize: 52, lineHeight: 1.05 }}>{c.masthead}</div>
        <span style={{ fontFamily: F_HEAD, fontSize: 13, letterSpacing: INDIC.test(meta) ? "normal" : ".08em" }}>{meta}</span>
        <p style={{ fontStyle: "italic", fontSize: 15 }}>{c.motto}</p>
        <div style={{ display: "flex", alignItems: "center", gap: 10, width: "100%" }}>
          <div className="dbl" style={{ flex: 1 }} />
          <Star />
          <div className="dbl" style={{ flex: 1 }} />
        </div>
      </div>
    </Sheet>
  );
}

export function timesPages(p: Pp, cover: ReactNode): ReactNode[] {
  const on = (key: string) => p.config.sections.some((s) => s.key === key && s.enabled);
  const list: Pg[] = [];
  if (on("hero")) list.push(leadPage(p, on("countdown")));
  else if (on("countdown")) list.push(leadPage(p, true));
  if (on("countdown")) list.push(featurePage(p));
  if (on("story")) list.push(...storyPages(p));
  if (on("gallery")) list.push(...galleryPages(p));
  if (on("timeline")) list.push(...classifiedPages(p));
  if (on("rituals")) list.push(funPage(p));
  if (on("rsvp")) {
    const l = lettersPage(p);
    if (l) list.push(l);
  }
  if (on("footer")) list.push(backPage(p));
  const first = on("hero") ? 2 : 1;
  const inner = list.map((f, i) => f(first + i));
  // the stylesheet rides on the first inner page
  if (inner.length > 0) {
    inner[0] = (
      <>
        <style>{CSS}</style>
        {inner[0]}
      </>
    );
  }
  return [...(on("hero") ? [cover] : []), ...inner];
}
