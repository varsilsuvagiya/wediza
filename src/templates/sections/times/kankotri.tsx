import { timesTraditional } from "./traditional";
import type { CSSProperties, ReactNode } from "react";
import type { KankotriCoverProps, KankotriStyle } from "../extension";
import { longDate, safeUrl, tr } from "../../engine/style";
import type { L10n } from "../../engine/types";
import { timesPages } from "./kankotri-pages";
import { dayMonth, fill, timesCopy, weekdayDate } from "./strings";

/**
 * The Shaadi Times Kankotri. The cover is the website's front page rebuilt for print: dateline, blackletter masthead, the news
 * ticker, the screaming headline, the deck, the byline and the halftone "file photo", in the same fonts, rules and sizes
 * (sizes are `--k-u` / `--k-vw` units, see KankotriCoverProps). Inner pages are plain newsprint with the double rule of the
 * paper and a small masthead; the header is the masthead, not Ganesh (a newspaper has no invocation).
 * The words are chosen exactly as the website hero chooses them: the couple's `data.press` (headline, deck, byline, ticker, photo)
 * first, the template's written defaults otherwise.
 */

const PLATE = "/templates/times/palace-garden.webp";
/** Gujarati, Devanagari and the other Indic scripts. */
const INDIC = /[ऀ-෿]/;
/** The website's own rule for the lead photo: an https URL or a path on this site. */
const siteUrl = (u: string | null | undefined) => safeUrl(u) ?? (u && u.startsWith("/") && !u.startsWith("//") ? u : null);
/** `n` CSS px of the 559 px wide reference page, scaled to the real page. */
const u = (n: number) => `calc(${n} * var(--k-u))`;
const vw = (n: number) => `calc(${n} * var(--k-vw))`;

const FALLBACK = `var(--wf-noto-serif-gujarati), var(--wf-noto-serif-devanagari)`;
const F_MAST = `"PL UnifrakturMaguntia", ${FALLBACK}, serif`;
const F_HEAD = `"PL Playfair Display", ${FALLBACK}, Georgia, serif`;
const F_BODY = `"PL Old Standard TT", ${FALLBACK}, Georgia, serif`;
const INK = "#1B1A17";
const INK2 = "#3C3930";
const PAPER = "#F2EBDA";
/** The newsprint as it appears on screen: the website lays a grain over #F2EBDA that averages out to this tone (flat here, so the PDF stays small). */
const NEWSPRINT = "#EBE3D2";
const RED = "#B3221E";

function Cover(p: KankotriCoverProps) {
  const { data, locale } = p;
  const c = timesCopy[locale] ?? timesCopy.en;
  const pr = data.press ?? {};
  const L = pr.lead ?? {};
  const t = (v?: L10n) => tr(v, locale);
  const city = tr(data.city, locale).split(",")[0].trim();
  const ymd = data.date;
  const v = { groom: tr(data.groom.name, locale), bride: tr(data.bride.name, locale), city, date: ymd ? longDate(ymd, locale) : "", dm: ymd ? dayMonth(ymd, locale) : "" };
  const headline = t(L.headline) || fill(c.leadHeadline, v);
  const deck = t(L.deck) || c.leadDeck;
  const byline = t(L.byline) || fill(c.leadByline, v);
  const ticker = pr.ticker?.length ? pr.ticker.map(t).filter(Boolean) : c.ticker.map((x) => fill(x, v));
  const photo = siteUrl(data.heroImage) ?? PLATE;
  // letter-spacing pulls Gujarati and Devanagari clusters apart (and breaks the headline bar), so it is for Latin text only
  const ls = (v: string, text: string) => (INDIC.test(text) ? "normal" : v);
  const fill100: CSSProperties = { position: "absolute", inset: 0, width: "100%", height: "100%" };
  const head: CSSProperties = { fontFamily: F_HEAD };
  return (
    <div className="kt-page" style={{ ...fill100, overflow: "hidden", background: NEWSPRINT, color: INK, fontFamily: F_BODY, fontSize: u(16.5), lineHeight: 1.55, padding: `${u(18)} ${u(16)} ${u(16)}`, display: "flex", flexDirection: "column", boxSizing: "border-box" }}>
      <style>{`/* the site-wide :lang() font rule would otherwise replace the fonts of every element that sets none of its own */ .kt-page * { font-family: inherit; } .kt-page > *, .kt-lead > * { flex: none; } .kt-page > .kt-lead { flex: 1 0 auto; } .kt-lead > .kt-photo { flex: 1 0 auto; }`}</style>
      {/* top line: volume, edition, price */}
      <div style={{ ...head, display: "flex", justifyContent: "space-between", gap: u(10), fontSize: u(10.5), letterSpacing: ls("0.08em", c.volume + c.price), textTransform: "uppercase", padding: `${u(6)} 0` }}>
        <span>{c.volume}</span>
        <span>{city ? fill(c.edition, v) : ""}</span>
        <span>{c.price}</span>
      </div>
      <div style={{ borderTop: `${u(1)} solid ${INK}` }} />
      {/* blackletter masthead between a single and a double rule */}
      <div style={{ fontFamily: F_MAST, textAlign: "center", fontSize: vw(10.2), lineHeight: 1, margin: `${u(6)} 0 ${u(4)}`, letterSpacing: "0.01em", whiteSpace: "nowrap" }}>{c.masthead}</div>
      <div style={{ borderTop: `${u(3)} double ${INK}` }} />
      {/* date, motto, weather */}
      <div style={{ ...head, display: "grid", gridTemplateColumns: "1fr auto 1fr", gap: u(10), alignItems: "center", fontSize: u(11), textTransform: "uppercase", letterSpacing: ls("0.06em", c.weatherLine), padding: `${u(6)} 0` }}>
        <span>{ymd ? weekdayDate(ymd, locale) : ""}</span>
        <span style={{ fontStyle: "italic", textTransform: "none", fontSize: u(13), letterSpacing: 0, textAlign: "center" }}>{c.motto}</span>
        <span style={{ textAlign: "right" }}>{c.weatherLine}</span>
      </div>
      {/* the ticker runs full bleed; printed it is the first headlines of the loop */}
      <div style={{ ...head, background: INK, color: PAPER, overflow: "hidden", whiteSpace: "nowrap", margin: `${u(8)} ${u(-16)} 0`, padding: `${u(8)} 0`, fontWeight: 700, fontSize: u(13), letterSpacing: ls("0.05em", ticker.join("")) }}>
        {ticker.map((n, i) => (
          <span key={i} style={{ marginRight: u(36) }}>{`✦ ${n}`}</span>
        ))}
      </div>
      {/* lead story: the photo takes whatever height is left (never less than on the website), so a shorter headline never leaves a gap */}
      <div className="kt-lead" style={{ display: "flex", flexDirection: "column", padding: `${u(18)} 0 0` }}>
        <div style={{ ...head, fontWeight: 900, textTransform: "uppercase", fontSize: vw(10.5), lineHeight: 0.92, letterSpacing: ls("-0.01em", headline), textAlign: "center" }}>{headline}</div>
        <div style={{ ...head, fontStyle: "italic", fontSize: vw(4.6), lineHeight: 1.25, textAlign: "center", margin: `${u(12)} auto ${u(10)}`, maxWidth: "34ch" }}>{deck}</div>
        <div style={{ ...head, fontSize: u(11.5), textTransform: "uppercase", letterSpacing: ls("0.08em", byline), textAlign: "center", padding: `${u(8)} 0`, borderTop: `${u(1)} solid ${INK}`, borderBottom: `${u(1)} solid ${INK}` }}>{byline}</div>
        {/* the file photo: greyscale with a halftone screen */}
        <div className="kt-photo" style={{ position: "relative", overflow: "hidden", boxSizing: "border-box", minHeight: `calc(${vw(52)} + ${u(2)})`, margin: `${u(14)} 0 0`, border: `${u(1)} solid ${INK}` }}>
          {/* eslint-disable-next-line @next/next/no-img-element -- printed by Chromium */}
          <img src={photo} alt="" style={{ position: "absolute", inset: 0, display: "block", width: "100%", height: "100%", objectFit: "cover", filter: "grayscale(1) contrast(1.35) brightness(1.05) sepia(0.2)" }} />
          <div style={{ position: "absolute", inset: 0, opacity: 0.55, background: `radial-gradient(circle, rgba(27,26,23,.55) 30%, transparent 34%) 0 0 / ${u(4)} ${u(4)}` }} />
        </div>
      </div>
    </div>
  );
}

/** The paper's four-point star (the ticker's bullet), drawn as a shape so no font has to carry the glyph. */
function Star({ size, color = RED }: { size: string; color?: string }) {
  return (
    <svg viewBox="0 0 10 10" aria-hidden style={{ width: size, height: size, display: "block", flex: "none" }}>
      <path d="M5 0 6.1 3.9 10 5 6.1 6.1 5 10 3.9 6.1 0 5 3.9 3.9Z" fill={color} />
    </svg>
  );
}

/**
 * Plain newsprint with the paper's rules: a heavy frame with a hairline inside it, the small blackletter masthead as running
 * head and a double rule at the foot. The text blocks are re-dressed in the paper's own fonts (Old Standard body, Playfair headlines).
 */
function Frame() {
  const rail: CSSProperties = { position: "absolute", left: u(34), right: u(34), borderTop: `${u(3)} double ${INK}` };
  return (
    <div aria-hidden style={{ position: "absolute", inset: 0, background: NEWSPRINT }}>
      <style>{`
        .k-root { --w-font-body: ${F_BODY} !important; --w-font-display: ${F_HEAD} !important; }
        .k-inner { inset: 14.2% 11% 10.5%; }
        .k-accent { color: ${RED}; }
        .k-muted { color: ${INK2}; }
        .k-rule { width: 100%; height: 0; background: none; opacity: 1; border-top: 0.8mm double ${INK}; margin: 0.9em auto; }
        .k-accent.k-display { text-transform: uppercase; font-weight: 900; letter-spacing: 0.06em; }
        .k-root:not(:lang(en)) .k-accent.k-display, .k-root:not(:lang(en)) .kt-name { letter-spacing: normal; }
        .k-accent.k-display:has(+ .k-events) { border-bottom: 0.55mm solid ${INK}; padding-bottom: 0.2em; margin-bottom: 0.45em !important; text-align: left; }
        .k-events td { border-bottom: 0.25mm dotted rgba(27,26,23,.45); }
        .k-events td.k-when { color: ${INK2}; font-family: ${F_HEAD}; font-size: 0.9em; }
        .kt-name { font-family: ${F_HEAD}; font-weight: 900; text-transform: uppercase; line-height: 0.98; letter-spacing: -0.01em; font-size: 2.15em !important; }
      `}</style>
      <div style={{ position: "absolute", inset: u(16), border: `${u(2)} solid ${INK}` }} />
      <div style={{ position: "absolute", inset: u(22), border: `${u(0.8)} solid ${INK}` }} />
      <div style={{ position: "absolute", left: u(34), right: u(34), top: u(33), textAlign: "center", fontFamily: F_MAST, fontSize: u(33), lineHeight: 1, letterSpacing: "0.01em", color: INK }}>{timesCopy.en.masthead}</div>
      <div style={{ ...rail, top: u(74) }} />
      <div style={{ ...rail, bottom: u(34) }} />
    </div>
  );
}

const EXTRA_LANGS = ["en", "gu", "hi"] as const;

/** "EXTRA! EXTRA!" between two rules, in the card's language (the gate's own line); no invocation: a newspaper has none. */
function Invocation() {
  const kicker: ReactNode = EXTRA_LANGS.map((l) => (
    <span key={l} className={`kt-x kt-x-${l}`}>{timesCopy[l].gateExtra}</span>
  ));
  return (
    <div style={{ width: "100%", display: "flex", alignItems: "center", gap: "0.9em" }}>
      <style>{`.kt-x{display:none}.k-root:lang(en) .kt-x-en,.k-root:lang(gu) .kt-x-gu,.k-root:lang(hi) .kt-x-hi{display:inline}`}</style>
      <div style={{ flex: 1, borderTop: `${u(3)} double ${INK}` }} />
      <Star size="0.8em" />
      <p style={{ fontFamily: F_HEAD, fontWeight: 900, fontSize: "1.05em", letterSpacing: "0.08em", textTransform: "uppercase", whiteSpace: "nowrap", color: INK }}>{kicker}</p>
      <Star size="0.8em" />
      <div style={{ flex: 1, borderTop: `${u(3)} double ${INK}` }} />
    </div>
  );
}

/** The ticker's star at the start of each programme row. */
function Marker() {
  return <Star size="1.1em" />;
}

/** The code on a white card inside a double rule, like a boxed advertisement. */
function Qr({ svg, caption }: { svg: string; caption: ReactNode }) {
  return (
    <div>
      <div style={{ background: "#fff", border: `0.35mm solid ${INK}`, boxShadow: `0 0 0 0.5mm ${NEWSPRINT}, 0 0 0 0.85mm ${INK}`, padding: "1.6mm", margin: "0.9mm" }}>
        <div className="k-qr" style={{ aspectRatio: "1" }} dangerouslySetInnerHTML={{ __html: svg }} />
      </div>
      {caption}
    </div>
  );
}

export const timesKankotri: KankotriStyle = {
  match: (c) => c.base === "times" || c.sections.find((s) => s.key === "hero")?.variant === "times",
  Cover,
  Pages: (p) => timesPages(p, <Cover {...p} key="cover" />),
  Frame,
  Invocation,
  Marker,
  Qr,
  nameClass: "kt-name",
  Traditional: timesTraditional,
};
