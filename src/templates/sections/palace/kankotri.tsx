import type { CSSProperties, ReactNode } from "react";
import { palaceTraditional } from "./traditional";
import { palacePages } from "./kankotri-pages";
import type { KankotriCoverProps, KankotriStyle } from "../extension";
import type { Look } from "../../engine/types";
import { safeUrl, tr } from "../../engine/style";
import { dateText, palaceStrings } from "./strings";
import { plateUrl } from "./plates";

/**
 * Royal Palace Kankotri. The cover is the website hero rebuilt for print: the lake-palace photograph under the look's veil, with the
 * kicker, the two names around a gold "&", the date and the city standing in the lower half (sizes are `--k-u` / `--k-vw` units, see
 * KankotriCoverProps). The four looks (royal, minimal, romantic, destination) are honoured: each has its own photograph, veil, names
 * typeface and colours. The inner pages are ivory paper with the palace's gold-and-maroon double rule, the monogram of the gate as
 * header and a gold diamond ornament; they take the look's colours from CSS variables that the cover sets (so the single-page
 * format, which has no cover, always uses the royal colours). There is no invocation: the website shows none.
 * The scroll cue of the hero is not printed, but its space is kept so the text sits exactly where it does on the website.
 */

/** The website's own rule for the hero photo: an https URL or a path on this site. */
const siteUrl = (u: string | null | undefined) => safeUrl(u) ?? (u && u.startsWith("/") && !u.startsWith("//") ? u : null);

/** `n` CSS px of the 559 px wide reference page, scaled to the real page. */
const u = (n: number) => `calc(${n} * var(--k-u))`;
const vw = (n: number) => `calc(${n} * var(--k-vw))`;

const FB_INDIC = `var(--wf-noto-serif-gujarati), var(--wf-noto-serif-devanagari)`;
const F_DISPLAY = `"PL Cormorant Garamond", ${FB_INDIC}, Georgia, serif`;
const F_SANS = `"PL Manrope", var(--wf-hind-vadodara), var(--wf-hind), system-ui, sans-serif`;
/** Gujarati, Devanagari and the other Indic scripts. */
const INDIC = /[ऀ-෿]/;
const F_SCRIPT = `"PL Pinyon Script", ${FB_INDIC}, cursive`;

type LookSpec = {
  /** Page colours of the look (the website's --bg, --ink ...). */
  bg: string;
  card: string;
  ink: string;
  muted: string;
  accent: string;
  gold: string;
  line: string;
  /** The veil over the photograph. */
  overlay: string;
  names: { font: string; italic: boolean; upper: boolean; track: string; weight: number; size: number; lineHeight: number };
  amp: { font: string; italic: boolean; size: number; weight: number; color: string; margin: string };
};

const LOOKS: Record<Look, LookSpec> = {
  royal: {
    bg: "#FBF5EA", card: "#FFFDF8", ink: "#2A1616", muted: "#7D6A62", accent: "#6E151C", gold: "#C9A36A", line: "rgba(110,21,28,.14)",
    overlay: "linear-gradient(180deg,rgba(25,10,10,.35),rgba(25,10,10,.15) 40%,rgba(25,10,10,.85))",
    names: { font: F_DISPLAY, italic: false, upper: true, track: ".08em", weight: 500, size: 13, lineHeight: 0.92 },
    amp: { font: F_DISPLAY, italic: true, size: 44, weight: 400, color: "#C9A36A", margin: `${u(2)} 0` },
  },
  minimal: {
    bg: "#FAFAF7", card: "#fff", ink: "#141414", muted: "#6E6E6A", accent: "#141414", gold: "#B5312F", line: "rgba(0,0,0,.1)",
    overlay: "linear-gradient(180deg,rgba(0,0,0,.05),rgba(0,0,0,.55))",
    names: { font: F_SANS, italic: false, upper: true, track: "-.04em", weight: 800, size: 13, lineHeight: 0.92 },
    amp: { font: F_SANS, italic: false, size: 22, weight: 300, color: "#fff", margin: `${u(10)} 0` },
  },
  romantic: {
    bg: "#FCF3F0", card: "#FFFBFA", ink: "#4A2A2E", muted: "#94747A", accent: "#A95863", gold: "#D6A39D", line: "rgba(169,88,99,.18)",
    overlay: "linear-gradient(180deg,rgba(80,30,40,.15),rgba(80,30,40,.7))",
    names: { font: F_SCRIPT, italic: false, upper: false, track: "0", weight: 400, size: 18, lineHeight: 1.05 },
    amp: { font: F_DISPLAY, italic: true, size: 44, weight: 400, color: "#D6A39D", margin: `${u(2)} 0` },
  },
  destination: {
    bg: "#F5EFE5", card: "#FFFCF6", ink: "#1D2F33", muted: "#6B7774", accent: "#1F5E6B", gold: "#D9874A", line: "rgba(31,94,107,.16)",
    overlay: "linear-gradient(180deg,rgba(10,30,35,.2),rgba(10,30,35,.8))",
    names: { font: F_DISPLAY, italic: true, upper: false, track: "0", weight: 500, size: 13, lineHeight: 0.92 },
    amp: { font: F_DISPLAY, italic: true, size: 44, weight: 400, color: "#D9874A", margin: `${u(2)} 0` },
  },
};

function Cover(p: KankotriCoverProps) {
  const look: Look = p.config.look ?? "royal";
  const L = LOOKS[look];
  const s = palaceStrings[p.locale] ?? palaceStrings.en;
  // letter-spacing pulls Gujarati and Devanagari clusters apart, so it is for Latin text only (checked per text)
  const ls = (v: string, text: string) => (INDIC.test(text) ? "normal" : v);
  // like the website hero, the groom is named first whatever `brideFirst` says
  const first = tr(p.data.groom.name, p.locale);
  const second = tr(p.data.bride.name, p.locale);
  const dateLine = p.data.date ? dateText(p.data.date, p.locale) : "";
  const name = (text: string): CSSProperties => ({
    fontFamily: L.names.font,
    fontStyle: L.names.italic ? "italic" : "normal",
    textTransform: L.names.upper ? "uppercase" : "none",
    letterSpacing: ls(L.names.track, text),
    fontSize: vw(L.names.size),
    // Gujarati and Devanagari marks rise above a 0.92 line and would run into the kicker
    lineHeight: INDIC.test(text) ? Math.max(L.names.lineHeight, 1.15) : L.names.lineHeight,
    fontWeight: L.names.weight,
  });
  return (
    <div
      className="kp-cover"
      style={{
        position: "absolute",
        inset: 0,
        overflow: "hidden",
        boxSizing: "border-box",
        display: "grid",
        placeItems: "end center",
        textAlign: "center",
        color: "#fff",
        padding: `${u(90)} 0 ${u(96)}`,
        fontFamily: F_SANS,
        fontSize: u(16),
        lineHeight: 1.6,
        background: L.ink,
      }}
    >
      {/* the inner pages take their colours from the look the cover wears; the font rule keeps the site-wide :lang() font from replacing the cover's */}
      <style>{`.kp-cover * { font-family: inherit; } .k-root{--kp-bg:${L.bg};--kp-card:${L.card};--kp-ink:${L.ink};--kp-muted:${L.muted};--kp-accent:${L.accent};--kp-gold:${L.gold};--kp-line:${L.line}}`}</style>
      <div aria-hidden style={{ position: "absolute", inset: 0 }}>
        {/* eslint-disable-next-line @next/next/no-img-element -- printed by Chromium */}
        <img src={siteUrl(p.data.heroImage) ?? plateUrl(look, 0)} alt="" style={{ display: "block", width: "100%", height: "100%", objectFit: "cover" }} />
        <div style={{ position: "absolute", inset: 0, background: L.overlay }} />
      </div>
      <div style={{ position: "relative", zIndex: 1, display: "grid", justifyItems: "center", gap: u(4) }}>
        <div style={{ fontSize: u(10.5), letterSpacing: ls("0.34em", s.heroKicker), textTransform: "uppercase", opacity: 0.9 }}>{s.heroKicker}</div>
        <div style={name(first)}>{first}</div>
        <div style={{ fontFamily: L.amp.font, fontStyle: L.amp.italic ? "italic" : "normal", fontSize: u(L.amp.size), fontWeight: L.amp.weight, color: L.amp.color, lineHeight: 0.9, margin: L.amp.margin }}>&amp;</div>
        <div style={name(second)}>{second}</div>
        {dateLine && <div style={{ marginTop: u(18), fontSize: u(13), letterSpacing: ls("0.3em", dateLine), fontWeight: 700, textTransform: "uppercase" }}>{dateLine}</div>}
        {tr(p.data.city, p.locale) && <div style={{ fontFamily: F_DISPLAY, fontStyle: "italic", fontSize: u(21), lineHeight: 1.6, opacity: 0.92 }}>{tr(p.data.city, p.locale)}</div>}
        {/* the website's "scroll to explore" cue sits here; paper does not scroll, so only its space is kept */}
        <div aria-hidden style={{ marginTop: u(30), height: u(55.2) }} />
      </div>
    </div>
  );
}

/** The gold diamond of the website's ornament rule. */
function Diamond({ size, color = "var(--kp-gold, #C9A36A)" }: { size: string; color?: string }) {
  return <i style={{ display: "block", flex: "none", width: size, height: size, background: color, transform: "rotate(45deg)" }} />;
}

/** Ivory paper, a maroon rule with a gold rule inside it, gold diamonds at the corners and the ornament rule at the foot. */
function Frame() {
  const corner = (pos: CSSProperties) => (
    <div style={{ position: "absolute", ...pos }}>
      <Diamond size={u(7)} />
    </div>
  );
  return (
    <div aria-hidden style={{ position: "absolute", inset: 0, background: "var(--kp-bg, #FBF5EA)" }}>
      <style>{`
        .k-page { color: var(--kp-ink, #2A1616); }
        .k-inner { inset: 9% 12% 8%; }
        .k-accent { color: var(--kp-accent, #6E151C); }
        .k-muted { color: var(--kp-muted, #7D6A62); }
        .k-rule { background: var(--kp-gold, #C9A36A); opacity: 0.8; }
        .k-events td { border-bottom: 0.2mm solid var(--kp-line, rgba(110,21,28,.14)); }
        .k-events td.k-when { color: var(--kp-muted, #7D6A62); }
        .kp-name { font-family: ${F_DISPLAY}; text-transform: uppercase; letter-spacing: 0.08em; font-weight: 500; font-size: 2.2em !important; }
        .k-root:not(:lang(en)) .kp-name { letter-spacing: normal; }
      `}</style>
      <div style={{ position: "absolute", inset: u(16), border: `${u(1.4)} solid var(--kp-accent, #6E151C)` }} />
      <div style={{ position: "absolute", inset: u(23), border: `${u(0.8)} solid var(--kp-gold, #C9A36A)` }} />
      {corner({ left: u(19.5), top: u(19.5) })}
      {corner({ right: u(19.5), top: u(19.5) })}
      {corner({ left: u(19.5), bottom: u(19.5) })}
      {corner({ right: u(19.5), bottom: u(19.5) })}
      <div style={{ position: "absolute", left: 0, right: 0, bottom: u(32), display: "flex", alignItems: "center", justifyContent: "center", gap: u(12) }}>
        <div style={{ width: u(48), height: u(1), background: "var(--kp-gold, #C9A36A)", opacity: 0.7 }} />
        <Diamond size={u(7)} />
        <div style={{ width: u(48), height: u(1), background: "var(--kp-gold, #C9A36A)", opacity: 0.7 }} />
      </div>
    </div>
  );
}

/** The monogram of the palace gate: the two initials around a gold "&" inside a double ring. */
function Invocation({ groom, bride }: { text: string; groom: string; bride: string }) {
  const initial = (n: string) => Array.from(n.trim())[0]?.toUpperCase() ?? "";
  const ring = (inset: string, width: string, opacity: number): CSSProperties => ({ position: "absolute", inset, borderRadius: "50%", border: `${width} solid var(--kp-gold, #C9A36A)`, opacity });
  return (
    <div style={{ width: "3.5em", height: "3.5em", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: F_DISPLAY, fontSize: "1.55em", letterSpacing: "0.04em", position: "relative", color: "var(--kp-ink, #2A1616)", flex: "none" }}>
      <div style={ring("0", "0.25mm", 0.7)} />
      <div style={ring("0.2em", "0.2mm", 0.35)} />
      {initial(groom)}
      <span style={{ color: "var(--kp-gold, #C9A36A)", fontStyle: "italic", fontSize: "0.7em", margin: "0 0.1em" }}>&amp;</span>
      {initial(bride)}
    </div>
  );
}

/** A small gold diamond starts each line of the programme. */
function Marker() {
  return <Diamond size="0.45em" />;
}

/** The code on a white card inside a gold double ring, like the monogram. */
function Qr({ svg, caption }: { svg: string; caption: ReactNode }) {
  return (
    <div>
      <div style={{ background: "#fff", borderRadius: "1.2mm", padding: "2mm", boxShadow: "0 0 0 0.25mm var(--kp-gold, #C9A36A), 0 0 0 1mm var(--kp-bg, #FBF5EA), 0 0 0 1.25mm var(--kp-gold, #C9A36A)", margin: "1.4mm" }}>
        <div className="k-qr" style={{ aspectRatio: "1" }} dangerouslySetInnerHTML={{ __html: svg }} />
      </div>
      {caption}
    </div>
  );
}

export const palaceKankotri: KankotriStyle = {
  Traditional: palaceTraditional,
  match: (c) => c.base === "palace" || c.sections.find((s) => s.key === "hero")?.variant === "palace",
  Cover,
  Pages: (p) => palacePages(p, <Cover {...p} />),
  Frame,
  Invocation,
  Marker,
  Qr,
  nameClass: "kp-name",
};
