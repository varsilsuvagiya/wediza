/* eslint-disable react/display-name -- the builders return page factories (n) => node, not components */
import { Fragment, type CSSProperties, type ReactNode } from "react";
import type { KankotriPagesProps } from "../extension";
import { longDate, tr } from "../../engine/style";
import { KFit, kVirtualH } from "../../kankotri/fit";
import { eventWhen, onwardsTime, weddingMoment } from "../dsi/format";
import { dateText2, filmContent, trackDay, type FilmContent } from "./content";
import { fill } from "./strings";

/**
 * Filmy Forever "full invitation": the movie site printed as a film programme. Page 1 is the poster (the cover); the inner pages
 * are the cinema after dark (wine spotlight, gold marquee bulbs) with one page per website block: the certificate and the "now
 * showing" date, the cast and crew, the plot, the trailer scenes, the stills, the interval, the soundtrack (events), the box office
 * (a ticket with the reply-by date, the code and the contacts), the early reviews and THE END. The scratch card is the revealed
 * date, the countdown, seat map, music, dock and share are not printed.
 */

type Pp = KankotriPagesProps;
type Pg = (n: number) => ReactNode;

const FB_INDIC = `var(--wf-noto-serif-gujarati), var(--wf-noto-serif-devanagari)`;
const FB_SANS = `var(--wf-hind-vadodara), var(--wf-hind)`;
const F_DISP = `"PL FF Rozha One", ${FB_INDIC}, Georgia, serif`;
const F_COND = `"PL FF Bebas Neue", ${FB_SANS}, Impact, sans-serif`;
const F_SANS = `"PL FF Manrope", ${FB_SANS}, system-ui, sans-serif`;
const INDIC = /[ऀ-෿]/;
const GOLD = "#F5C542";
const GOLD2 = "#FFE08A";
const CREAM = "#FFF1D6";
const PINK = "#FF5C8A";
const DIM = "rgba(255,241,214,.72)";

/** Words only the printed programme needs (the website has none of these lines). */
const PRINT_COPY = {
  en: { scan: "Scan to book your seats and see the full film online", queries: "For any queries" },
  gu: { scan: "તમારી સીટ બુક કરવા અને પૂરી ફિલ્મ ઓનલાઇન જોવા સ્કેન કરો", queries: "કોઈ પણ પૂછપરછ માટે" },
  hi: { scan: "अपनी सीट बुक करने और पूरी फ़िल्म ऑनलाइन देखने के लिए स्कैन करें", queries: "किसी भी जानकारी के लिए" },
} as const;

const CSS = `
.kfp{position:absolute;left:0;top:0;overflow:hidden;box-sizing:border-box;color:${CREAM};font-family:${F_SANS};font-size:15px;line-height:1.55;display:flex;flex-direction:column;padding:44px 40px 36px;background:radial-gradient(95% 62% at 50% 30%,#5A0C17 0%,#2E080D 48%,#120708 88%)}
.kfp *,.kfp *::before,.kfp *::after{box-sizing:border-box;font-family:inherit}
.kfp p,.kfp h2,.kfp h3,.kfp dl,.kfp dd,.kfp ol{margin:0}
.kfp .bulbs{position:absolute;inset:14px;border:5px dotted ${GOLD2};border-radius:14px;pointer-events:none}
.kfp .thin{position:absolute;inset:27px;border:.8px solid rgba(245,197,66,.4);border-radius:6px;pointer-events:none}
.kfp .body{flex:1 1 0;min-height:0;display:flex;flex-direction:column;overflow:hidden;position:relative}
.kfp .stars{display:flex;justify-content:center;gap:7px;margin-bottom:10px}
.kfp .kick{font-family:${F_COND};letter-spacing:.3em;font-size:17px;color:${GOLD2};text-align:center;margin-bottom:4px}
.kfp .kick.in{letter-spacing:normal}
.kfp .title{font-family:${F_DISP};font-weight:400;font-size:34px;line-height:1.1;text-align:center;color:${CREAM}}
.kfp .title em{font-style:normal;color:${PINK}}
.kfp .rule{height:1px;background:${GOLD};opacity:.55;margin:12px auto 16px;width:60%}
.kfp .note{text-align:center;font-style:italic;color:${DIM};font-size:13px}
.kfp .cert{border:2px solid ${GOLD};outline:1px solid rgba(245,197,66,.45);outline-offset:4px;padding:18px 20px;background:rgba(18,7,8,.4);position:relative;text-align:center}
.kfp .cert h3{font-family:${F_DISP};font-weight:400;font-size:24px;color:${GOLD2};line-height:1.15}
.kfp .cert .sub{font-family:${F_COND};letter-spacing:.2em;font-size:13px;color:${DIM};margin:4px 0 10px}
.kfp .cert dl{display:grid;grid-template-columns:auto 1fr;gap:6px 14px;text-align:left;font-size:14px;border-top:1px solid rgba(245,197,66,.35);padding-top:10px}
.kfp .cert dt{font-family:${F_COND};letter-spacing:.12em;color:${GOLD};font-size:14px}
.kfp .cert dd{color:${CREAM}}
.kfp .stamp{position:absolute;right:12px;bottom:-22px;width:62px;height:62px;border-radius:50%;border:3px solid ${PINK};color:${PINK};display:grid;place-items:center;transform:rotate(-10deg);background:#2a070c;text-align:center}
.kfp .stamp b{display:block;font-family:${F_DISP};font-size:26px;line-height:1;font-weight:400}
.kfp .stamp small{display:block;font-family:${F_COND};font-size:8px;letter-spacing:.08em}
.kfp .marq{border:2px solid ${GOLD};padding:14px 16px 16px;text-align:center;background:linear-gradient(180deg,rgba(245,197,66,.12),rgba(245,197,66,.03))}
.kfp .marq .ns{font-family:${F_COND};letter-spacing:.3em;font-size:18px;color:${GOLD}}
.kfp .marq .day{font-family:${F_COND};letter-spacing:.3em;font-size:14px;color:${DIM};margin-top:6px}
.kfp .marq .date{font-family:${F_DISP};font-size:34px;line-height:1.15;background:linear-gradient(180deg,#FFF6C9,${GOLD2} 35%,${GOLD} 65%,#A6700F);-webkit-background-clip:text;background-clip:text;color:transparent;padding:4px 0}
.kfp .marq .time{font-family:${F_COND};letter-spacing:.2em;font-size:16px;color:${CREAM}}
.kfp .roll{text-align:center}
.kfp .role{font-family:${F_COND};letter-spacing:.2em;font-size:13px;color:${GOLD};text-transform:uppercase;margin-top:12px}
.kfp .who{font-family:${F_SANS};font-size:17px;color:${CREAM};line-height:1.3}
.kfp .who.big{font-family:${F_DISP};font-size:26px;color:${PINK};line-height:1.15}
.kfp .syn{font-style:italic;text-align:center;color:${CREAM};font-size:15px;line-height:1.55;margin-bottom:14px}
.kfp .acts{list-style:none;padding:0;display:grid;gap:10px}
.kfp .acts li{display:grid;grid-template-columns:76px 1fr;gap:14px;border:1px solid rgba(245,197,66,.5);padding:10px 12px;background:rgba(18,7,8,.35)}
.kfp .act{font-family:${F_COND};letter-spacing:.14em;color:${GOLD};font-size:16px;line-height:1.1}
.kfp .act small{display:block;font-family:${F_SANS};letter-spacing:normal;font-size:11px;color:${DIM};margin-top:3px}
.kfp .acts b{font-family:${F_DISP};font-weight:400;font-size:17px;color:${CREAM}}
.kfp .acts p{font-size:14.5px;color:${DIM};margin-top:3px;line-height:1.45}
.kfp .scene{border:2px solid ${GOLD};background:rgba(18,7,8,.45);margin-bottom:12px}
.kfp .clap{height:16px;background:repeating-linear-gradient(115deg,${CREAM} 0 14px,#120708 14px 28px);border-bottom:2px solid ${GOLD}}
.kfp .slate{display:grid;grid-template-columns:repeat(3,1fr);border-bottom:1px solid rgba(245,197,66,.5);font-family:${F_COND};letter-spacing:.14em;font-size:11px;color:${DIM};text-align:center}
.kfp .slate>div{padding:4px 2px;border-left:1px solid rgba(245,197,66,.35)}
.kfp .slate>div:first-child{border-left:0}
.kfp .slate b{display:block;font-family:${F_COND};font-weight:400;font-size:17px;letter-spacing:.08em;color:${GOLD2}}
.kfp .scene .sb{padding:9px 14px 11px}
.kfp .scene h3{font-family:${F_DISP};font-weight:400;font-size:21px;color:${CREAM}}
.kfp .scene p{font-size:14.5px;color:${DIM};line-height:1.45;margin-top:3px}
.kfp .still{position:relative;border:3px solid ${GOLD};background:#120708;padding:5px;box-shadow:0 0 0 1px #120708,0 0 0 3px rgba(245,197,66,.45);margin:0;display:flex;flex-direction:column}
.kfp .still .im{flex:1;min-height:0;overflow:hidden}
.kfp .still img{display:block;width:100%;height:100%;object-fit:cover}
.kfp .still figcaption{font-family:${F_COND};letter-spacing:.12em;font-size:12px;color:${GOLD2};margin-top:4px;text-align:center}
.kfp .trk{display:grid;grid-template-columns:44px 1fr;gap:12px;border:1px solid rgba(245,197,66,.5);padding:10px 12px;margin-bottom:10px;background:rgba(18,7,8,.38)}
.kfp .trk .no{font-family:${F_DISP};font-size:30px;line-height:1;color:${PINK};text-align:center}
.kfp .trk .no small{display:block;font-family:${F_COND};font-size:10px;letter-spacing:.14em;color:${DIM};margin-top:2px}
.kfp .trk .d{font-family:${F_COND};letter-spacing:.14em;font-size:14px;color:${GOLD}}
.kfp .trk h3{font-family:${F_DISP};font-weight:400;font-size:20px;color:${CREAM};line-height:1.15}
.kfp .trk p{font-size:14px;color:${DIM};line-height:1.4;margin-top:2px}
.kfp .trk .v{font-size:12.5px;color:${CREAM};margin-top:3px}
.kfp .tkt{display:grid;grid-template-columns:1fr auto;border:2px solid ${GOLD};background:linear-gradient(180deg,#7C1224,#4A0A14);border-radius:8px;overflow:hidden}
.kfp .tkt .l{padding:14px 16px}
.kfp .tkt .r{border-left:2px dashed ${GOLD};padding:14px 14px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px}
.kfp .tkt .big{font-family:${F_DISP};font-size:26px;color:${GOLD2};line-height:1.1}
.kfp .tkt dl{display:grid;grid-template-columns:auto 1fr;gap:3px 12px;margin-top:10px;font-size:13.5px}
.kfp .tkt dt{font-family:${F_COND};letter-spacing:.14em;color:${GOLD};font-size:13px}
.kfp .qrw{width:128px;height:128px;background:#fff;border-radius:4px;padding:7px;box-shadow:0 0 0 2px #C9A04A,0 0 0 4px #120708,0 0 0 5px ${GOLD}}
.kfp .qrw svg{display:block;width:100%;height:100%}
.kfp .ctl small{display:block;font-family:${F_COND};font-size:13px;letter-spacing:.2em;color:${GOLD}}
.kfp .ctl p{margin-top:5px;font-size:14px;line-height:1.35}
.kfp .ctl b{display:block;font-family:${F_COND};font-weight:400;letter-spacing:.1em;font-size:17px;color:${GOLD2}}
.kfp .rev{border:1px solid rgba(245,197,66,.5);padding:14px 16px;margin-bottom:12px;text-align:center;background:rgba(18,7,8,.38)}
.kfp .rev .s{color:${GOLD};letter-spacing:.3em;font-size:16px}
.kfp .rev q{display:block;font-family:${F_DISP};font-size:20px;line-height:1.3;color:${CREAM};margin:6px 0}
.kfp .rev small{font-family:${F_COND};letter-spacing:.14em;font-size:13px;color:${DIM}}
`;

function Star({ size = 13, color = GOLD }: { size?: number; color?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden width={size} height={size} style={{ display: "block", flex: "none" }}>
      <path d="m12 1.5 3.1 6.9 7.4.8-5.5 5 1.6 7.4L12 17.8l-6.6 3.8L7 14.2 1.5 9.2l7.4-.8z" fill={color} />
    </svg>
  );
}

/** One inner page: the dark cinema with the marquee bulbs and the row of stars. */
function Sheet({ p, children, stars = true }: { p: Pp; children: ReactNode; stars?: boolean }) {
  return (
    <KFit size={p.size}>
      <div className="kfp" style={{ width: 559, height: kVirtualH(p.size) }}>
        <div className="bulbs" />
        <div className="thin" />
        {stars && (
          <div className="stars">
            {[0, 1, 2, 3, 4].map((i) => (
              <Star key={i} />
            ))}
          </div>
        )}
        <div className="body">{children}</div>
      </div>
    </KFit>
  );
}

function Head({ kicker, title, em }: { kicker: string; title: string; em: string }) {
  return (
    <>
      <div className={INDIC.test(kicker) ? "kick in" : "kick"}>{kicker}</div>
      <h2 className="title">
        <span>{title}</span> <em>{em}</em>
      </h2>
      <div className="rule" />
    </>
  );
}

const lines = (text: string) =>
  text.split("\n").map((l, i) => (
    <Fragment key={i}>
      {i > 0 && <br />}
      {l}
    </Fragment>
  ));

const chunk = <T,>(a: T[], n: number): T[][] => {
  const r: T[][] = [];
  for (let i = 0; i < a.length; i += n) r.push(a.slice(i, i + n));
  return r;
};

const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X"];

/** The certificate of love and the "now showing" marquee with the scratch card already scratched. */
function certPage(p: Pp, x: FilmContent): Pg {
  const c = x.c;
  const moment = weddingMoment(p.data);
  const hasTime = p.data.events.some((e) => e.kind === "ceremony" && e.startsAt);
  const text = p.data.date ? dateText2(p.data.date, p.locale) : "";
  const weekday = moment ? new Intl.DateTimeFormat(`${p.locale}-IN`, { weekday: "long", timeZone: "Asia/Kolkata" }).format(new Date(moment)) : "";
  const day = text.toLowerCase().includes(weekday.toLowerCase()) ? undefined : weekday;
  return () => (
    <Sheet p={p} key="cert">
      <Head kicker={c.certKicker} title={c.certTitle} em={c.certTitleEm} />
      <div className="cert">
        <h3>{c.certHeading}</h3>
        <div className={INDIC.test(c.certSub) ? "sub" : "sub"} style={INDIC.test(c.certSub) ? { letterSpacing: "normal" } : undefined}>{c.certSub}</div>
        <dl>
          {x.certRows.map((r, i) => (
            <Fragment key={i}>
              <dt style={INDIC.test(r.label) ? { letterSpacing: "normal" } : undefined}>{r.label}</dt>
              <dd>{r.value}</dd>
            </Fragment>
          ))}
        </dl>
        <div className="stamp">
          <span>
            <b>{c.stampBig}</b>
            <small>{c.stampSmall}</small>
          </span>
        </div>
      </div>
      {moment && p.data.date && (
        <div className="marq" style={{ marginTop: "auto", marginBottom: 4 }}>
          <div className="ns" style={INDIC.test(c.marquee) ? { letterSpacing: "normal" } : undefined}>{c.marquee}</div>
          {day && <div className="day" style={INDIC.test(day) ? { letterSpacing: "normal" } : undefined}>{day}</div>}
          <div className="date">{text}</div>
          {hasTime && <div className="time" style={{ letterSpacing: INDIC.test(onwardsTime(moment, p.locale, c.onwards)) ? "normal" : undefined }}>{onwardsTime(moment, p.locale, c.onwards)}</div>}
        </div>
      )}
    </Sheet>
  );
}

/** Cast & crew: the rolling credits as a still list, split over pages when long. */
function creditPages(p: Pp, x: FilmContent): Pg[] {
  const c = x.c;
  if (x.roll.length === 0) return [];
  // each credit is about 60 px (role + name); the big names more
  const pages: (typeof x.roll)[] = [];
  let cur: typeof x.roll = [];
  let used = 0;
  for (const r of x.roll) {
    const hgt = (r.role ? 30 : 0) + (r.big ? 38 : 26) + (r.as ? 30 : 0) + (r.who.split("\n").length - 1) * 22;
    if (used + hgt > 560 && cur.length) {
      pages.push(cur);
      cur = [];
      used = 0;
    }
    cur.push(r);
    used += hgt;
  }
  if (cur.length) pages.push(cur);
  return pages.map((rows, pi) => () => (
    <Sheet p={p} key={`cr${pi}`}>
      <Head kicker={c.creditsKicker} title={c.creditsTitle} em={c.creditsTitleEm} />
      <div className="roll" style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center" }}>
        {rows.map((r, i) => (
          <Fragment key={i}>
            {r.role && <div className="role" style={INDIC.test(r.role) ? { letterSpacing: "normal" } : undefined}>{r.role}</div>}
            <div className={`who${r.big ? " big" : ""}`}>{lines(r.who)}</div>
            {r.as && <div className="role" style={INDIC.test(r.as) ? { letterSpacing: "normal" } : undefined}>{r.as}</div>}
          </Fragment>
        ))}
      </div>
    </Sheet>
  ));
}

/** The story so far: the synopsis and the acts, three acts a page. */
function plotPages(p: Pp, x: FilmContent): Pg[] {
  const c = x.c;
  const lead = tr(p.data.story, p.locale);
  const steps = p.data.storyMilestones ?? [];
  if (!lead && steps.length === 0) return [];
  const groups = chunk(steps, 4);
  if (groups.length === 0) groups.push([]);
  return groups.map((g, gi) => () => (
    <Sheet p={p} key={`plot${gi}`}>
      <Head kicker={c.storyKicker} title={c.storyTitle} em={c.storyTitleEm} />
      {gi === 0 && lead && <p className="syn">{lines(lead)}</p>}
      {g.length > 0 && (
        <ol className="acts">
          {g.map((m, i) => {
            const text = tr(m.text, p.locale);
            const year = tr(m.label, p.locale);
            const k = gi * 4 + i;
            return (
              <li key={i}>
                <div className="act" style={INDIC.test(c.act) ? { letterSpacing: "normal" } : undefined}>
                  {`${c.act} ${ROMAN[k] ?? k + 1}`}
                  {year && <small>{year}</small>}
                </div>
                <div>
                  <b>{tr(m.title, p.locale)}</b>
                  {text && <p>{lines(text)}</p>}
                </div>
              </li>
            );
          })}
        </ol>
      )}
    </Sheet>
  ));
}

/** The trailer: the clapperboard scene cards, three a page. */
function trailerPages(p: Pp, x: FilmContent): Pg[] {
  const c = x.c;
  return chunk(x.scenes, 3).map((g, gi) => () => (
    <Sheet p={p} key={`tr${gi}`}>
      <Head kicker={c.trailerKicker} title={c.trailerTitle} em={c.trailerTitleEm} />
      {g.map((s, i) => (
        <article className="scene" key={i}>
          <div className="clap" />
          <div className="slate" style={INDIC.test(c.scene + c.take + c.rollLabel) ? { letterSpacing: "normal" } : undefined}>
            <div>
              {c.scene}
              <b>{("0" + (gi * 3 + i + 1)).slice(-2)}</b>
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
          <div className="sb">
            <h3>{s.title}</h3>
            <p>{s.text}</p>
          </div>
        </article>
      ))}
    </Sheet>
  ));
}

/** Stills from the set (four a page in marquee frames) and the interval card. */
function stillPages(p: Pp, x: FilmContent): Pg[] {
  const c = x.c;
  const items = p.data.gallery.filter((g) => g.url);
  const out: Pg[] = chunk(items, 4).map((g, gi) => () => (
    <Sheet p={p} key={`st${gi}`}>
      <Head kicker={c.galleryKicker} title={c.galleryTitle} em={c.galleryTitleEm} />
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gridAutoRows: "1fr", gap: 14, flex: 1, minHeight: 0 }}>
        {g.map((it, i) => (
          <figure className="still" key={i}>
            <div className="im">
              {/* eslint-disable-next-line @next/next/no-img-element -- the couple's photo */}
              <img src={it.url} alt="" />
            </div>
            {it.alt && <figcaption style={INDIC.test(it.alt) ? { letterSpacing: "normal" } : undefined}>{it.alt}</figcaption>}
          </figure>
        ))}
      </div>
    </Sheet>
  ));
  out.push(() => (
    <Sheet p={p} key="interval">
      <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", textAlign: "center", gap: 10 }}>
        <h2 className="title" style={{ fontSize: 44, color: GOLD2 }}>{c.intervalTitle}</h2>
        <p style={{ fontSize: 56, lineHeight: 1.2 }}>{x.intervalEmoji}</p>
        <p style={{ fontStyle: "italic", fontSize: 18, color: CREAM, maxWidth: 360 }}>{x.intervalLine}</p>
      </div>
    </Sheet>
  ));
  return out;
}

/** The original soundtrack: the celebrations as numbered tracks, four a page. */
function soundtrackPages(p: Pp, x: FilmContent): Pg[] {
  const c = x.c;
  const events = p.data.events;
  if (events.length === 0) return [];
  return chunk(events, 5).map((g, gi) => () => (
    <Sheet p={p} key={`ost${gi}`}>
      <Head kicker={c.ostKicker} title={c.ostTitle} em={c.ostTitleEm} />
      {g.map((e, i) => {
        const when = e.startsAt ? eventWhen(e.startsAt, p.locale) : null;
        const note = tr(e.description, p.locale);
        const k = gi * 5 + i + 1;
        return (
          <div className="trk" key={i}>
            <div className="no">
              {("0" + k).slice(-2)}
              <small style={INDIC.test(c.track) ? { letterSpacing: "normal" } : undefined}>{c.track}</small>
            </div>
            <div>
              <div className="d" style={INDIC.test(c.track) ? { letterSpacing: "normal" } : undefined}>{[e.startsAt ? trackDay(e.startsAt, p.locale) : "", when?.time].filter(Boolean).join(" · ")}</div>
              <h3>{tr(e.name, p.locale)}</h3>
              {note && <p>{note}</p>}
              <div className="v">{[e.venue, e.dressCode].filter(Boolean).join(" · ")}</div>
            </div>
          </div>
        );
      })}
    </Sheet>
  ));
}

/** The box office as a ticket: the show, the reply-by date, the code to book online and the contacts. */
function boxOfficePage(p: Pp, x: FilmContent): Pg | null {
  if (!p.data.rsvp.enabled) return null;
  const c = x.c;
  const copy = PRINT_COPY[p.locale];
  const deadline = p.data.rsvp.deadline ? longDate(p.data.rsvp.deadline, p.locale) : "";
  const contacts = p.data.contacts.slice(0, 4);
  const cond = (s: string): CSSProperties | undefined => (INDIC.test(s) ? { letterSpacing: "normal" } : undefined);
  return () => (
    <Sheet p={p} key="bo">
      <Head kicker={c.boKicker} title={c.boTitle} em={c.boTitleEm} />
      {deadline && <p className="note">{fill(c.boDeadline, { deadline })}</p>}
      <div className="tkt" style={{ marginTop: 16 }}>
        <div className="l">
          <div className="big">{x.titleOneLine}</div>
          <dl>
            {(x.show.name || x.show.time) && <><dt style={cond(c.show)}>{c.show}</dt><dd>{[x.show.name, x.show.time].filter(Boolean).join(" · ")}</dd></>}
            {x.show.screen && <><dt style={cond(c.screen)}>{c.screen}</dt><dd>{x.show.screen}</dd></>}
          </dl>
          <p style={{ marginTop: 12, fontFamily: F_COND, letterSpacing: INDIC.test(c.admitBig) ? "normal" : ".3em", color: PINK, fontSize: 20 }}>{c.admitBig}</p>
        </div>
        {p.qrSvg && (
          <div className="r">
            <div className="qrw" dangerouslySetInnerHTML={{ __html: p.qrSvg }} />
          </div>
        )}
      </div>
      <p className="note" style={{ marginTop: 14 }}>{copy.scan}</p>
      {contacts.length > 0 && (
        <div className="ctl" style={{ marginTop: 20, textAlign: "center", borderTop: "1px solid rgba(245,197,66,.4)", paddingTop: 14 }}>
          <small style={cond(copy.queries)}>{copy.queries}</small>
          {contacts.map((k, i) => (
            <p key={i}>
              <span>{[k.name, tr(k.role, p.locale)].filter(Boolean).join(" · ")}</span>
              <b>{k.phone.replace(/^\+91/, "+91 ")}</b>
            </p>
          ))}
        </div>
      )}
    </Sheet>
  );
}

/** Early reviews, three critics a page. */
function reviewPages(p: Pp, x: FilmContent): Pg[] {
  const c = x.c;
  return chunk(x.reviews, 3).map((g, gi) => () => (
    <Sheet p={p} key={`rv${gi}`}>
      <Head kicker={c.reviewsKicker} title={c.reviewsTitle} em={c.reviewsTitleEm} />
      <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center" }}>
        {g.map((r, i) => (
          <div className="rev" key={i}>
            <div className="s">{r.stars}</div>
            <q>{r.quote}</q>
            <small style={INDIC.test(r.by) ? { letterSpacing: "normal" } : undefined}>— {r.by}</small>
          </div>
        ))}
      </div>
    </Sheet>
  ));
}

/** THE END ? and the line under it. */
function endPage(p: Pp, x: FilmContent): Pg {
  const c = x.c;
  return () => (
    <Sheet p={p} key="end" stars={false}>
      <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", textAlign: "center", gap: 18 }}>
        <h2 className="title" style={{ fontSize: 76, lineHeight: 1, background: `linear-gradient(180deg,#FFF6C9,${GOLD2} 30%,${GOLD} 55%,#A6700F)`, WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent", padding: "0.12em 0" }}>
          <span>{c.endTitle}</span>
          <span style={{ color: "transparent", marginLeft: 8 }}>{c.endQ}</span>
        </h2>
        <p style={{ fontStyle: "italic", fontSize: 19, color: CREAM, maxWidth: 380 }}>{x.endLine}</p>
        <div style={{ fontFamily: F_COND, letterSpacing: INDIC.test(x.endMeta) ? "normal" : ".2em", fontSize: 16, color: GOLD }}>{x.endMeta}</div>
        <div style={{ display: "flex", gap: 7 }}>
          {[0, 1, 2, 3, 4].map((i) => (
            <Star key={i} size={15} />
          ))}
        </div>
      </div>
    </Sheet>
  );
}

export function filmyPages(p: Pp, cover: ReactNode): ReactNode[] {
  const x = filmContent(p.data, p.locale);
  const on = (key: string) => p.config.sections.some((s) => s.key === key && s.enabled);
  const list: Pg[] = [];
  if (on("countdown")) list.push(certPage(p, x));
  if (on("family")) list.push(...creditPages(p, x));
  if (on("story")) list.push(...plotPages(p, x));
  if (on("invitation")) list.push(...trailerPages(p, x));
  if (on("gallery")) list.push(...stillPages(p, x));
  if (on("timeline")) list.push(...soundtrackPages(p, x));
  if (on("rsvp")) {
    const b = boxOfficePage(p, x);
    if (b) list.push(b);
  }
  if (on("contact")) list.push(...reviewPages(p, x));
  if (on("footer")) list.push(endPage(p, x));
  const inner = list.map((f, i) => f(i));
  if (inner.length > 0)
    inner[0] = (
      <>
        <style>{CSS}</style>
        {inner[0]}
      </>
    );
  return [...(on("hero") ? [cover] : []), ...inner];
}
