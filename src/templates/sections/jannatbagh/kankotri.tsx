import type { CSSProperties } from "react";
import type { KankotriCoverProps, KankotriStyle } from "../extension";
import { dateText } from "../dsi/format";
import { JANNAT_ART } from "./art";
import { jannatPages } from "./kankotri-pages";
import { jannatCopy } from "./strings";
import { jannatbaghTraditional } from "./traditional";

/**
 * Jannat Bagh Kankotri. The cover is the website hero rebuilt for print: the dawn garden painting with the names
 * in the sky above it, in the same fonts, colours and positions (sizes are `--k-u` units, see KankotriCoverProps).
 * Inner pages sit on white marble with the inlaid rose divider top and bottom. The header is the Bismillah, not Ganesh.
 * The "full invitation" (`Pages`) is the website, section by section: see kankotri-pages.tsx.
 */

const A = JANNAT_ART;
/** `n` CSS px of the 559 px wide reference page, scaled to the real page. */
const u = (n: number) => `calc(${n} * var(--k-u))`;
const vw = (n: number) => `calc(${n} * var(--k-vw))`;

const F_D = `"PL Cormorant Garamond", var(--wf-noto-serif-gujarati), var(--wf-noto-serif-devanagari), Georgia, serif`;
const F_S = `"PL Great Vibes", var(--wf-noto-serif-gujarati), var(--wf-noto-serif-devanagari), cursive`;
const F_K = `"PL Marcellus SC", var(--wf-noto-serif-gujarati), var(--wf-noto-serif-devanagari), Georgia, serif`;
const EMERALD = "#0E4A38";
const RUBY = "#9E1B32";

/* eslint-disable @next/next/no-img-element -- printed by Chromium */
function Cover(p: KankotriCoverProps) {
  const c = jannatCopy[p.locale];
  const [first, second] = p.brideFirst ? [p.bride, p.groom] : [p.groom, p.bride];
  const fill: CSSProperties = { position: "absolute", inset: 0, width: "100%", height: "100%" };
  return (
    <div
      style={{
        ...fill,
        overflow: "hidden",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        background: "linear-gradient(180deg,#F1E7EA 0%,#F4DCD4 26%,#F5C9B4 52%,#F2B79E 100%)",
        color: "#24302A",
        fontFamily: F_D,
        fontSize: u(18),
        lineHeight: 1.65,
      }}
    >
      <div style={{ order: 1, position: "relative", zIndex: 4, width: "100%", display: "flex", justifyContent: "center", padding: `${vw(13)} ${u(16)} 0` }}>
        <div style={{ textAlign: "center", width: vw(94) }}>
          <small style={{ display: "block", fontFamily: F_D, fontStyle: "italic", fontSize: u(16), color: RUBY, letterSpacing: "0.04em" }}>{c.heroBlessing}</small>
          <small style={{ display: "block", margin: `${u(6)} 0 0`, fontFamily: F_K, fontWeight: 400, fontSize: u(11.5), color: "#8A6A2E", letterSpacing: "0.28em", textTransform: "uppercase" }}>{c.heroKicker}</small>
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              justifyContent: "center",
              alignItems: "baseline",
              columnGap: "0.16em",
              fontFamily: F_S,
              fontSize: u(58),
              lineHeight: 1.08,
              color: EMERALD,
              textShadow: "0 1px 0 rgba(255,255,255,.7),0 10px 26px rgba(255,240,226,.8)",
            }}
          >
            <span>{first}</span>
            <i style={{ fontFamily: F_D, fontStyle: "italic", fontSize: "0.3em", color: "#A8823E", margin: "0 0.12em" }}>{c.heroJoiner}</i>
            <span>{second}</span>
          </div>
          <img src={`${A}/divider.webp`} alt="" style={{ display: "block", width: u(300), margin: `${u(2)} auto 0` }} />
          {p.isoDate && <div style={{ marginTop: u(8), fontFamily: F_K, color: EMERALD, fontSize: u(13), letterSpacing: "0.26em", fontWeight: 700, textTransform: "uppercase" }}>{dateText(p.isoDate, p.locale)}</div>}
          {p.city && <div style={{ marginTop: u(3), fontStyle: "italic", color: "rgba(36,48,42,.8)", fontSize: u(16), letterSpacing: "0.14em" }}>{p.city}</div>}
        </div>
      </div>
      <div
        style={{
          order: 2,
          position: "relative",
          zIndex: 1,
          width: "100%",
          aspectRatio: "945 / 1680",
          marginTop: vw(-44),
          WebkitMaskImage: "linear-gradient(transparent 0,#000 24%)",
          maskImage: "linear-gradient(transparent 0,#000 24%)",
        }}
      >
        <img src={`${A}/garden-flow.webp`} alt="" style={{ ...fill, objectFit: "cover" }} />
        <div style={{ position: "absolute", inset: "auto 0 0", height: "14%", zIndex: 1, background: "linear-gradient(rgba(251,248,242,0),#fbf8f2)" }} />
      </div>
    </div>
  );
}

/** White marble paper, a fine gold rule and the inlaid rose divider at head and foot. */
function Frame() {
  return (
    <div aria-hidden style={{ position: "absolute", inset: 0, background: `linear-gradient(rgba(251,248,242,.9),rgba(251,248,242,.9)), #fbf8f2 url(${A}/pattern-marble.webp) 0 0 / 38% auto repeat` }}>
      <style>{`.k-inner{inset:13.5% 10% 12.5%}.k-accent{color:${RUBY}}.k-rule{background:#A8823E}`}</style>
      <div style={{ position: "absolute", inset: "4mm", border: "0.3mm solid #C9A45C" }} />
      <img src={`${A}/divider.webp`} alt="" style={{ position: "absolute", left: "17%", width: "66%", top: "5.2%" }} />
      <img src={`${A}/divider.webp`} alt="" style={{ position: "absolute", left: "17%", width: "66%", bottom: "5.2%", transform: "scaleY(-1)" }} />
    </div>
  );
}

/** The Bismillah (Arabic script, shown as-is) over a rose. */
function Invocation() {
  return (
    <>
      <img src={`${A}/rose.webp`} alt="" style={{ width: "2.2em", display: "block" }} />
      <p lang="ar" dir="rtl" style={{ fontSize: "1.25em", marginTop: "0.35em", color: EMERALD, fontFamily: `"Noto Naskh Arabic","Amiri","Scheherazade New","Traditional Arabic",serif` }}>
        بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ
      </p>
    </>
  );
}

const ICON_KIND: Record<string, string> = { haldi: "haldi", mehndi: "mehendi", sangeet: "sangeet", garba: "sangeet", ceremony: "shaadi", reception: "reception" };

/** The inlaid medallion of the celebration, as on the website's arches. */
function Marker({ kind }: { kind: string }) {
  const icon = ICON_KIND[kind];
  if (!icon) return null;
  return <img src={`${A}/icon-${icon}.webp`} alt="" style={{ width: "1.7em", height: "1.7em", display: "block" }} />;
}

export const jannatKankotri: KankotriStyle = {
  match: (c) => c.base === "jannatbagh" || c.sections.find((s) => s.key === "hero")?.variant === "jannatbagh",
  Cover,
  Pages: (p) => jannatPages(p, <Cover {...p} />),
  Frame,
  Invocation,
  Marker,
  nameClass: "k-display",
  Traditional: jannatbaghTraditional,
};
