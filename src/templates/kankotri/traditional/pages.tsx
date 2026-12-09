import type { CSSProperties, ReactNode } from "react";
import type { SiteLocale, WeddingData } from "../../engine/types";
import { resolveTexts, type DateBlock, type DayGroup, type FamilySection, type TraditionalTexts } from "./resolve";
import type { TraditionalPageKind, TraditionalSkin, TraditionalTokens } from "./skin";
import { FitText } from "./fit";
import { DeityMark, EventMark } from "./icons";

/**
 * The traditional Gujarati kankotri: cover, વિવાહ સંસ્કાર, અનેરા ઉત્સવો (events by day and the venue), the family lists and
 * the free pages, every text in the card's language. The skin draws the artwork and sets colours and fonts; the text sits
 * in the skin's window on each page and shrinks to fit it (FIT_SCRIPT), so long family lists never get cut off.
 */

const u = (n: number) => `calc(${n} * var(--k-u))`;


const tokensOf = (skin: TraditionalSkin, locale: SiteLocale): TraditionalTokens => (typeof skin.tokens === "function" ? skin.tokens(locale) : skin.tokens);

function vars(t: TraditionalTokens): CSSProperties {
  return {
    "--kt-title": t.title,
    "--kt-text": t.text,
    "--kt-name": t.name,
    "--kt-label": t.label,
    "--kt-label-ink": t.labelInk,
    "--kt-rule": t.rule,
    "--kt-f-title": t.fontTitle,
    "--kt-f-text": t.fontText,
    "--kt-f-name": t.fontName,
  } as CSSProperties;
}

const STYLE = `
.kt-page, .kt-page * { font-family: inherit; box-sizing: border-box; }
.kt-page { position: absolute; inset: 0; overflow: hidden; font-family: var(--kt-f-text); color: var(--kt-text); }
.kt-win { position: absolute; display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; overflow: hidden; }
.kt-flow { width: 100%; display: flex; flex-direction: column; align-items: center; gap: 0.42em; }
.kt-flow p { margin: 0; }
.kt-inv { color: var(--kt-title); font-weight: 600; font-size: 0.86em; line-height: 1.45; }
.kt-title { font-family: var(--kt-f-title); color: var(--kt-title); font-weight: 700; font-size: 1.8em; line-height: 1.2; }
.kt-text { font-weight: 600; line-height: 1.62; white-space: pre-line; }
.kt-name { font-family: var(--kt-f-name); color: var(--kt-name); font-weight: 700; line-height: 1.15; }
.kt-label { display: inline-block; background: var(--kt-label); color: var(--kt-label-ink); font-weight: 700; padding: 0.12em 1em 0.18em; border-radius: 999px; font-size: 0.95em; line-height: 1.4; }
.kt-sub { color: var(--kt-name); font-weight: 700; }
.kt-rule2 { align-self: stretch; width: 0.32em; border-left: 0.1em solid var(--kt-rule); border-right: 0.1em solid var(--kt-rule); }
.kt-orn { display: flex; align-items: center; justify-content: center; gap: 0.5em; color: var(--kt-rule); width: 46%; font-size: 0.9em; }
.kt-orn i { flex: 1; height: 0.08em; background: linear-gradient(90deg, transparent, var(--kt-rule)); }
.kt-orn i:last-child { background: linear-gradient(270deg, transparent, var(--kt-rule)); }
.kt-grid { display: grid; width: 100%; border-left: 0.3em double var(--kt-rule); border-right: 0.3em double var(--kt-rule); }
.kt-grid > div { padding: 0.1em 0.5em; border-left: 0.3em double var(--kt-rule); }
.kt-grid > div:nth-child(3n+1) { border-left: 0; }
.kt-fam { display: grid; grid-template-columns: 1fr 1fr; column-gap: 1.2em; row-gap: 0.12em; width: 100%; font-weight: 600; line-height: 1.5; }
.kt-fam .kt-one { grid-column: 1 / -1; }
.kt-calli .kt-title { font-family: var(--kt-f-calli); font-weight: 400; letter-spacing: 0.01em; }
.kt-photo { display: block; object-fit: cover; border: 0.18em solid #fff; box-shadow: 0 0 0 0.12em var(--kt-rule), 0 0.25em 0.6em rgb(0 0 0 / 0.25); }
.kt-ok { font-family: var(--kt-f-title); color: var(--kt-name); font-weight: 800; font-size: 2.6em; line-height: 1.05; letter-spacing: 0.04em; }
.kt-pair { display: grid; grid-template-columns: 1fr 1fr; gap: 0.4em 1em; width: 100%; align-items: start; }
.kt-pair > div { display: flex; flex-direction: column; align-items: center; gap: 0.15em; }
.kt-pin { display: inline-flex; align-items: center; justify-content: center; gap: 0.2em; margin-top: 0.15em; color: var(--kt-name); font-weight: 700; font-size: 0.78em; line-height: 1.3; text-decoration: none; }
.kt-pin svg { flex-shrink: 0; }
.kt-place { font-size: 0.78em; font-weight: 600; line-height: 1.3; opacity: 0.85; }
.kt-venue { display: flex; align-items: center; justify-content: center; gap: 1em; margin-top: 0.5em; }
.kt-qr { display: flex; flex-direction: column; align-items: center; gap: 0.2em; flex-shrink: 0; text-decoration: none; color: inherit; }
.kt-qr > span:first-child { display: block; width: 4.8em; height: 4.8em; padding: 0.3em; background: #fff; border-radius: 0.3em; box-shadow: 0 0 0 0.08em var(--kt-rule); }
.kt-qr svg { display: block; width: 100%; height: 100%; }
.kt-qr > span:last-child { font-size: 0.62em; font-weight: 700; color: var(--kt-name); max-width: 9em; line-height: 1.25; }
.kt-map { display: inline-flex; align-items: center; gap: 0.35em; color: var(--kt-name); font-weight: 700; font-size: 0.82em; text-decoration: none; border: 0.08em solid var(--kt-rule); border-radius: 999px; padding: 0.15em 0.8em; }
`;

const CALLI: Record<SiteLocale, string> = { gu: '"Shrikhand", var(--kt-f-title)', hi: '"Tillana", var(--kt-f-title)', en: "var(--kt-f-title)" };

/** The deity at the head of a page (the cover's is larger). */
function Deity({ x, size }: { x: TraditionalTexts; size: string }) {
  if (x.deity.kind === "none") return null;
  return <DeityMark deity={x.deity.kind} image={x.deity.image} size={size} />;
}
const deityOnPage = (x: TraditionalTexts) => x.deity.everyPage && <Deity x={x} size="2.7em" />;

function Ornament({ skin }: { skin: TraditionalSkin }) {
  const O = skin.Ornament;
  if (O) return <O />;
  return (
    <div className="kt-orn" aria-hidden>
      <i />❀<i />
    </div>
  );
}

function Invocations({ lines }: { lines: string[] }) {
  if (!lines.length) return null;
  return (
    <div>
      {lines.map((l, i) => (
        <p key={i} className="kt-inv">
          {l}
        </p>
      ))}
    </div>
  );
}

function DateRow({ b, size = 1 }: { b: DateBlock; size?: number }) {
  return (
    <div style={{ display: "flex", alignItems: "stretch", justifyContent: "center", gap: "0.7em", fontSize: `${size}em` }}>
      <span className="kt-sub" style={{ alignSelf: "center", fontSize: "1.1em" }}>{b.weekday}</span>
      <span className="kt-rule2" />
      <span style={{ display: "flex", flexDirection: "column", alignItems: "center", lineHeight: 1 }}>
        <span className="kt-sub" style={{ fontSize: "2.3em" }}>{b.day}</span>
        <span style={{ fontWeight: 700, fontSize: "1.05em", marginTop: "0.1em" }}>{b.year}</span>
      </span>
      <span className="kt-rule2" />
      <span className="kt-sub" style={{ alignSelf: "center", fontSize: "1.1em" }}>{b.month}</span>
    </div>
  );
}

const TITHI_ON: Record<SiteLocale, string> = { gu: " ને", hi: " को", en: "" };

function Pin() {
  return (
    <svg viewBox="0 0 24 24" width="1em" height="1em" aria-hidden>
      <path fill="currentColor" d="M12 2a7 7 0 0 0-7 7c0 5.2 7 13 7 13s7-7.8 7-13a7 7 0 0 0-7-7Zm0 9.5a2.5 2.5 0 1 1 0-5 2.5 2.5 0 0 1 0 5Z" />
    </svg>
  );
}

function Day({ d, locale, label }: { d: DayGroup; locale: SiteLocale; label: string }) {
  const cols = Math.min(3, Math.max(1, d.events.length));
  return (
    <>
      {d.tithi && <p className="kt-text">{d.tithi + TITHI_ON[locale]}</p>}
      {d.block && <DateRow b={d.block} />}
      {d.events.length > 0 && (
        <div className="kt-grid" style={{ gridTemplateColumns: `repeat(${cols}, 1fr)`, marginTop: "0.3em", rowGap: "0.5em" }}>
          {d.events.map((e) => (
            <div key={e.id}>
              <EventMark icon={e.icon} />
              <p style={{ color: "var(--kt-title)", fontWeight: 700, fontSize: "1.05em", lineHeight: 1.3 }}>{e.name}</p>
              {e.time && <p style={{ fontWeight: 600, fontSize: "0.92em", lineHeight: 1.4 }}>{e.time}</p>}
              {e.place && !e.mapUrl && <p className="kt-place">{e.place}</p>}
              {e.mapUrl && (
                <a className="kt-pin" href={e.mapUrl} target="_blank" rel="noopener noreferrer">
                  <Pin />
                  {e.place || label}
                </a>
              )}
            </div>
          ))}
        </div>
      )}
    </>
  );
}

function Window({ skin, kind, index, children }: { skin: TraditionalSkin; kind: TraditionalPageKind; index: number; children: ReactNode }) {
  const b = skin.window(kind, index);
  return (
    <div className="kt-win" data-kt-fit="" style={{ top: u(b.top), left: u(b.left), right: u(b.right), bottom: u(b.bottom), fontSize: u(skin.base ?? 13) }}>
      <div className="kt-flow">{children}</div>
    </div>
  );
}

function Page({ skin, kind, index, t, calli, locale, children }: { skin: TraditionalSkin; kind: TraditionalPageKind; index: number; t: TraditionalTokens; calli: boolean; locale: SiteLocale; children: ReactNode }) {
  const { Art } = skin;
  return (
    <div className={calli ? "kt-page kt-calli" : "kt-page"} style={{ ...vars(t), ["--kt-f-calli" as string]: CALLI[locale] }}>
      <Art kind={kind} index={index} />
      <Window skin={skin} kind={kind} index={index}>
        {children}
      </Window>
    </div>
  );
}

function DefaultMonogram({ a, b }: { a: string; b: string }) {
  return (
    <p className="kt-name" style={{ fontSize: "2.6em", color: "var(--kt-rule)", fontFamily: "var(--kt-f-title)", lineHeight: 1 }}>
      {a}
      <span style={{ fontSize: "0.45em", margin: "0 0.25em", verticalAlign: "middle" }}>❤</span>
      {b}
    </p>
  );
}

function Cover({ x, skin }: { x: TraditionalTexts; skin: TraditionalSkin }) {
  const M = skin.Monogram ?? DefaultMonogram;
  const quiet = !!x.coverPhoto || !!x.sajode;
  return (
    <>
      <Deity x={x} size="4.4em" />
      <Invocations lines={x.invocations} />
      {x.coverPhoto && (
        // eslint-disable-next-line @next/next/no-img-element -- printed by Chromium
        <img className="kt-photo" src={x.coverPhoto} alt="" style={{ width: "9.5em", height: "12em", borderRadius: "4.75em 4.75em 0.4em 0.4em", margin: "0.3em 0" }} />
      )}
      <p className="kt-title" style={{ fontSize: quiet ? "2.6em" : "3em", marginTop: "0.15em" }}>{x.coverTitle}</p>
      {!quiet && <M a={x.monogram[0]} b={x.monogram[1]} />}
      <p className="kt-name" style={{ fontSize: "1.9em" }}>{x.coupleLine}</p>
      {x.sajode && (
        <>
          <p className="kt-text" style={{ fontSize: "1.2em", lineHeight: 1 }}>❀</p>
          <p className="kt-name" style={{ fontSize: "1.9em" }}>{x.sajode.coupleLine}</p>
        </>
      )}
      {x.coverDate && <p className="kt-sub" style={{ fontSize: "1.15em" }}>{x.coverDate}</p>}
    </>
  );
}

function Invitation({ x, skin }: { x: TraditionalTexts; skin: TraditionalSkin }) {
  const i = x.invitation;
  const name = (n: { prefix: string; name: string }) => (
    <span className="kt-name" style={{ fontSize: "1.85em" }}>
      {n.prefix ? `${n.prefix} ` : ""}
      {n.name}
    </span>
  );
  const sj = x.sajode;
  const small = (n: { prefix: string; name: string }) => (
    <span className="kt-name" style={{ fontSize: "1.55em" }}>
      {n.prefix ? `${n.prefix} ` : ""}
      {n.name}
    </span>
  );
  return (
    <>
      {deityOnPage(x)}
      <p className="kt-inv">{i.invocation}</p>
      <p className="kt-title">{i.title}</p>
      <Ornament skin={skin} />
      {x.guestLine && (
        <p className="kt-text" style={{ alignSelf: "stretch", textAlign: "left", display: "flex", gap: "0.4em" }}>
          {x.guestLine}
          <span style={{ flex: 1, borderBottom: "0.08em dashed var(--kt-rule)", marginBottom: "0.35em" }} />
        </p>
      )}
      <p className="kt-text">{i.lead}</p>
      {sj ? (
        <div className="kt-pair">
          {[{ first: i.first, second: i.second, after: i.after }, sj.couple].map((cp, k) => (
            <div key={k}>
              {small(cp.first)}
              <span className="kt-text" style={{ fontSize: "0.85em" }}>{i.connector}</span>
              {small(cp.second)}
              <p className="kt-text" style={{ fontSize: "0.82em", lineHeight: 1.5 }}>{cp.after}</p>
            </div>
          ))}
        </div>
      ) : (
        <>
          <p style={{ display: "flex", alignItems: "baseline", justifyContent: "center", flexWrap: "wrap", gap: "0.5em" }}>
            {name(i.first)}
            <span className="kt-text" style={{ fontSize: "0.9em" }}>{i.connector}</span>
            {name(i.second)}
          </p>
          <p className="kt-text">{i.after}</p>
        </>
      )}
      {i.tithi && <p className="kt-text" style={{ marginTop: "0.3em" }}>{i.tithi}</p>}
      {i.block && <DateRow b={i.block} />}
      {x.inviter.text && (
        <div style={{ marginTop: "0.4em" }}>
          <p className="kt-sub">◆ {x.inviter.title} ◆</p>
          <p className="kt-text">{x.inviter.text}</p>
        </div>
      )}
    </>
  );
}

function Events({ x, days, venue, skin, first, mapQrSvg }: { x: TraditionalTexts; days: DayGroup[]; venue: boolean; skin: TraditionalSkin; first: boolean; mapQrSvg: string | null }) {
  const e = x.events;
  return (
    <>
      {deityOnPage(x)}
      <p className="kt-inv">{e.invocation}</p>
      {first && <p className="kt-title">{e.title}</p>}
      {first && <Ornament skin={skin} />}
      {days.map((d, i) => (
        <div key={d.ymd ?? i} style={{ display: "contents" }}>
          {i > 0 && <Ornament skin={skin} />}
          <Day d={d} locale={x.locale} label={x.events.eventMapLabel} />
        </div>
      ))}
      {venue && (e.venueText || e.mapUrl) && (
        <div className="kt-venue">
          <div>
            <p className="kt-sub">● {e.venueTitle} ●</p>
            {e.venueText && <p className="kt-text">{e.venueText}</p>}
            {e.mapUrl && (
              <a className="kt-map" href={e.mapUrl} target="_blank" rel="noopener noreferrer" style={{ marginTop: "0.35em" }}>
                <Pin />
                {e.mapLabel}
              </a>
            )}
          </div>
          {e.qr && mapQrSvg && e.mapUrl && (
            <span className="kt-qr">
              {/* the QR's SVG carries its own link (see mapQr in features/kankotri/data.ts) */}
              <span dangerouslySetInnerHTML={{ __html: mapQrSvg }} />
              <span>{e.scanLabel}</span>
            </span>
          )}
        </div>
      )}
    </>
  );
}

function Family({ x, sections, first }: { x: TraditionalTexts; sections: FamilySection[]; first: boolean }) {
  return (
    <>
      {first && deityOnPage(x)}
      {first && x.family.invocation && <p className="kt-inv">॥ {x.family.invocation.replace(/^॥\s*|\s*॥$/g, "")} ॥</p>}
      {sections.map((s, i) => (
        <div key={i} style={{ width: "100%", display: "flex", flexDirection: "column", alignItems: "center", gap: "0.3em", marginTop: i ? "0.35em" : 0 }}>
          {s.title && <span className="kt-label">● {s.title} ●</span>}
          <div className="kt-fam">
            {s.rows.map((r, j) =>
              r.length > 1 ? (
                r.slice(0, 2).map((n, k) => <span key={`${j}-${k}`}>{n}</span>)
              ) : (
                <span key={j} className="kt-one">
                  {r[0]}
                </span>
              ),
            )}
          </div>
        </div>
      ))}
    </>
  );
}

function Free({ x, pg }: { x: TraditionalTexts; pg: TraditionalTexts["pages"][number] }) {
  const single = pg.blocks.length === 1;
  return (
    <>
      {deityOnPage(x)}
      {pg.invocation && <p className="kt-inv">{pg.invocation}</p>}
      {pg.blocks.map((b, i) => (
        <div key={i} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "0.3em", marginTop: i ? "0.5em" : 0 }}>
          {b.title && (single ? <p className="kt-title">{b.title}</p> : <span className="kt-label">● {b.title} ●</span>)}
          {b.text && <p className="kt-text">{b.text}</p>}
        </div>
      ))}
    </>
  );
}

/** Photo frames per count: [width in em of a 27em row (printed as a share of the row, so frames never pass the panel), height in em]. */
const GALLERY: Record<number, [number, number][]> = {
  1: [[19, 24]],
  2: [[12.5, 17], [12.5, 17]],
  3: [[25.5, 14], [12.5, 10], [12.5, 10]],
  4: [[12.5, 11], [12.5, 11], [12.5, 11], [12.5, 11]],
  5: [[25.5, 13], [6, 7.5], [6, 7.5], [6, 7.5], [6, 7.5]],
  6: [[8.2, 10], [8.2, 10], [8.2, 10], [8.2, 10], [8.2, 10], [8.2, 10]],
};

/** The photo page: the couple's chosen photos in white-bordered frames under the title and their names. */
function Gallery({ x }: { x: TraditionalTexts }) {
  const g = x.gallery!;
  const sizes = GALLERY[g.photos.length] ?? GALLERY[6];
  return (
    <>
      {deityOnPage(x)}
      <p className="kt-title">{g.title}</p>
      <p className="kt-name" style={{ fontSize: "1.5em" }}>{g.names}</p>
      <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "0.7em", width: "100%", maxWidth: "27em", marginTop: "0.4em" }}>
        {g.photos.map((src, i) => {
          const [w, h] = sizes[i] ?? [8.2, 10];
          return (
            // eslint-disable-next-line @next/next/no-img-element -- printed by Chromium
            <img key={i} className="kt-photo" src={src} alt="" style={{ width: `calc(${(w / 27) * 100}% - 0.2em)`, height: `${h}em`, borderRadius: g.photos.length === 1 ? "9.5em 9.5em 0.4em 0.4em" : "0.4em" }} />
          );
        })}
      </div>
    </>
  );
}

/** The closing page: the family photo, "આપની પ્રતિક્ષામાં", the family's name and the OK-reply request. */
function Closing({ x }: { x: TraditionalTexts }) {
  const c = x.closing!;
  return (
    <>
      {deityOnPage(x)}
      {c.photo && (
        // eslint-disable-next-line @next/next/no-img-element -- printed by Chromium
        <img className="kt-photo" src={c.photo} alt="" style={{ width: "15em", height: "10.5em", borderRadius: "0.5em", marginBottom: "0.3em" }} />
      )}
      {c.family && <p className="kt-name" style={{ fontSize: "1.7em" }}>{c.family}</p>}
      <p className="kt-title">{c.title}</p>
      {c.lines.map((l, i) =>
        l.trim() === "OK" ? (
          <p key={i} className="kt-ok">OK</p>
        ) : (
          <p key={i} className="kt-text" style={{ fontSize: "1.1em" }}>
            {l}
          </p>
        ),
      )}
    </>
  );
}

/** Pack items on pages by weight (a page holds about `cap`); the last page keeps what is left. */
function pack<T>(items: T[], weight: (t: T) => number, cap: number, reserveLast = 0): T[][] {
  const out: T[][] = [];
  let cur: T[] = [];
  let w = 0;
  items.forEach((it) => {
    const iw = weight(it);
    if (cur.length && w + iw > cap) {
      out.push(cur);
      cur = [];
      w = 0;
    }
    cur.push(it);
    w += iw;
  });
  if (cur.length) out.push(cur);
  // The venue goes after the last day; give it its own page when the last one is already full.
  if (reserveLast && out.length && out[out.length - 1].reduce((s, t) => s + weight(t), 0) + reserveLast > cap * 1.15) out.push([]);
  return out;
}

/** The pages (each fills one `.k-page`), plus the fit script once. */
export function traditionalPages(data: WeddingData, locale: SiteLocale, skin: TraditionalSkin, opts: { mapQrSvg?: string | null } = {}): ReactNode[] {
  const x = resolveTexts(data, locale);
  const t = tokensOf(skin, locale);
  const pages: ReactNode[] = [];
  const add = (kind: TraditionalPageKind, index: number, body: ReactNode) =>
    pages.push(
      <Page key={pages.length} skin={skin} kind={kind} index={index} t={t} calli={x.calligraphy} locale={locale}>
        {body}
      </Page>,
    );

  add("cover", 0, <Cover x={x} skin={skin} />);
  add("invitation", 0, <Invitation x={x} skin={skin} />);

  // A day is its tithi line, the date block and one row per three functions; a page holds two or three days.
  const dayWeight = (d: DayGroup) => 6.5 + Math.ceil(d.events.length / 3) * 2.4;
  const dayPages = x.events.days.length ? pack(x.events.days, dayWeight, 26, x.events.venueText || x.events.mapUrl ? (x.events.qr && opts.mapQrSvg ? 7 : 4.5) : 0) : x.events.venueText || x.events.mapUrl ? [[]] : [];
  dayPages.forEach((days, i) => add("events", i, <Events x={x} days={days} venue={i === dayPages.length - 1} skin={skin} first={i === 0} mapQrSvg={opts.mapQrSvg ?? null} />));

  if (x.gallery) add("page", 0, <Gallery x={x} />);

  const famPages = pack(x.family.sections, (s) => 1.8 + s.rows.length, 30);
  famPages.forEach((sections, i) => add("family", i, <Family x={x} sections={sections} first={i === 0} />));

  x.pages.forEach((pg, i) => add("page", i, <Free x={x} pg={pg} />));
  if (x.closing) add("page", x.pages.length, <Closing x={x} />);

  pages[0] = (
    <div key="cover-wrap" style={{ display: "contents" }}>
      <style>{STYLE}</style>
      <FitText />
      {pages[0]}
    </div>
  );
  return pages;
}
