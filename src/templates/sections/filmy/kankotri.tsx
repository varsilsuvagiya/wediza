import type { CSSProperties, ReactNode } from "react";
import type { TraditionalSkin } from "../../kankotri/traditional/skin";
import type { KankotriCoverProps, KankotriStyle } from "../extension";
import { filmyPages } from "./kankotri-pages";
import { filmContent } from "./content";
import { filmyCopy } from "./strings";

/**
 * Filmy Forever Kankotri. The cover is the website's movie poster rebuilt for print: the presenter line, "STARRING", the couple in
 * pink Rozha, the gold FILMY FOREVER title with its wine drop shadow, the tagline, the tilted release-date stamp, the review and the
 * billing block on the velvet-red spotlight gradient with the two projector beams (sizes are `--k-u` / `--k-vw` units, see
 * KankotriCoverProps). The words come from the same `filmContent` the website hero uses, so the couple's `data.film` overrides and
 * their families are honoured exactly as on the site.
 */

/** `n` CSS px of the 559 px wide reference page, scaled to the real page. */
const u = (n: number) => `calc(${n} * var(--k-u))`;
const vw = (n: number) => `calc(${n} * var(--k-vw))`;

const FB_INDIC = `var(--wf-noto-serif-gujarati), var(--wf-noto-serif-devanagari)`;
const FB_SANS = `var(--wf-hind-vadodara), var(--wf-hind)`;
const F_DISP = `"PL FF Rozha One", ${FB_INDIC}, Georgia, serif`;
const F_COND = `"PL FF Bebas Neue", ${FB_SANS}, Impact, sans-serif`;
const F_SANS = `"PL FF Manrope", ${FB_SANS}, system-ui, sans-serif`;
/** Gujarati, Devanagari and the other Indic scripts. */
const INDIC = /[ऀ-෿]/;
const GOLD = "#F5C542";
const GOLD2 = "#FFE08A";
const CREAM = "#FFF1D6";
const PINK = "#FF5C8A";
const DIM = "rgba(255,241,214,.66)";

function Cover(p: KankotriCoverProps) {
  const x = filmContent(p.data, p.locale);
  const c = x.c;
  // a projector beam: a thin cone of gold light from a bottom corner (the website blends it with "screen"; plain alpha is within a few levels and prints safely)
  const beam = (side: "left" | "right", turn: number): CSSProperties => ({
    position: "absolute",
    bottom: "-10%",
    [side]: "-6%",
    width: "34%",
    height: "120%",
    background: "linear-gradient(0deg, rgba(255,224,138,.55), transparent 70%)",
    clipPath: "polygon(45% 100%, 55% 100%, 100% 0, 0 0)",
    transformOrigin: "50% 100%",
    transform: `rotate(${turn}deg)`,
  });
  const title = x.title.split("\n");
  // letter-spacing pulls Gujarati and Devanagari clusters apart (the website does it too), so it is for Latin text only (checked per text)
  const ls = (v: string, text: string) => (INDIC.test(text) ? "normal" : v);
  return (
    <div
      className="kf-cover"
      style={{
        position: "absolute",
        inset: 0,
        overflow: "hidden",
        boxSizing: "border-box",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        textAlign: "center",
        padding: `${u(64)} 0 ${u(34)}`,
        background: "radial-gradient(90% 60% at 50% 38%, #A3182B 0%, #6A0D18 42%, #240709 80%)",
        color: CREAM,
        fontFamily: F_SANS,
        fontSize: u(16),
        lineHeight: 1.6,
      }}
    >
      {/* the site-wide :lang() font rule would otherwise replace the fonts of every element that sets none of its own */}
      <style>{`.kf-cover * { font-family: inherit; }`}</style>
      <div aria-hidden style={{ position: "absolute", inset: 0, opacity: 0.5, pointerEvents: "none" }}>
        <i style={beam("left", 18)} />
        <i style={beam("right", -18)} />
      </div>
      <div style={{ position: "relative", fontFamily: F_COND, letterSpacing: ls("0.22em", x.presenter), fontSize: u(16), color: GOLD2 }}>{x.presenter}</div>
      <div style={{ position: "relative" }}>
        <div style={{ fontFamily: F_COND, letterSpacing: ls("0.3em", c.starring), fontSize: u(20), color: CREAM }}>{c.starring}</div>
        <div style={{ fontFamily: F_DISP, fontSize: vw(9), lineHeight: 1, color: CREAM }}>
          <span style={{ color: PINK }}>{x.first}</span> <span style={{ color: PINK }}>❤</span> <span style={{ color: PINK }}>{x.second}</span>
        </div>
        <div
          style={{
            fontFamily: F_DISP,
            fontWeight: 400,
            fontSize: vw(22),
            lineHeight: 0.82,
            // the gradient only paints inside the box, and Gujarati/Devanagari marks rise above a 0.82 line: pad the box (and give the space back)
            ...(!INDIC.test(x.title) ? { margin: `${u(12)} 0` } : { padding: "0.24em 0 0.16em", margin: `calc(${u(12)} - 0.24em) 0 calc(${u(12)} - 0.16em)` }),
            letterSpacing: ls("-0.01em", x.title),
            background: `linear-gradient(180deg, #FFF6C9 0%, ${GOLD2} 30%, ${GOLD} 55%, #A6700F 100%)`,
            WebkitBackgroundClip: "text",
            backgroundClip: "text",
            color: "transparent",
            filter: `drop-shadow(0 ${u(5)} 0 #4A0710) drop-shadow(0 ${u(18)} ${u(30)} rgba(0,0,0,.5))`,
          }}
        >
          {title.map((l, i) => (
            <span key={i} style={{ display: "block" }}>{l}</span>
          ))}
        </div>
        <p style={{ margin: `${u(14)} auto 0`, maxWidth: "30ch", fontStyle: "italic", color: DIM }}>{x.tagline}</p>
        <div style={{ display: "inline-block", marginTop: u(22), fontFamily: F_COND, fontSize: u(26), letterSpacing: ls("0.1em", x.release), padding: `${u(6)} ${u(18)}`, border: `${u(2)} solid ${GOLD}`, color: GOLD, transform: "rotate(-2deg)" }}>{x.release}</div>
        <div style={{ marginTop: u(12), color: GOLD, letterSpacing: u(4) }}>
          <span>{c.stars}</span>
          <small style={{ display: "block", letterSpacing: ls("0.1em", x.review), color: DIM, fontSize: u(11) }}>{x.review}</small>
        </div>
      </div>
      <div style={{ position: "relative", fontFamily: F_COND, fontSize: u(13.5), lineHeight: 1.25, letterSpacing: ls("0.06em", x.billing), color: "rgba(255,241,214,.72)", padding: `0 ${u(18)}`, maxWidth: u(560), margin: `${u(26)} auto 0` }}>{x.billing}</div>
    </div>
  );
}

/** A five-point star drawn as a shape (the poster's rating stars), so no font has to carry the glyph. */
function Star({ size, color = GOLD }: { size: string; color?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden style={{ width: size, height: size, display: "block", flex: "none" }}>
      <path d="m12 1.5 3.1 6.9 7.4.8-5.5 5 1.6 7.4L12 17.8l-6.6 3.8L7 14.2 1.5 9.2l7.4-.8z" fill={color} />
    </svg>
  );
}

/**
 * The inner pages are the cinema after dark: the poster's wine spotlight fading to near-black, a marquee of gold bulbs around the
 * page (the website's "now showing" frame) and a row of rating stars. The couple's names are pink Rozha as on the poster.
 */
function Frame() {
  return (
    <div aria-hidden style={{ position: "absolute", inset: 0, background: "radial-gradient(95% 62% at 50% 30%, #5A0C17 0%, #2E080D 48%, #120708 88%)" }}>
      <style>{`
        .k-inner { inset: 13.5% 11.5% 8%; }
        .k-rule { background: ${GOLD}; opacity: 0.55; }
        .k-events td { border-bottom: 0.2mm solid rgba(245,197,66,.28); }
        .k-events td.k-when { color: ${DIM}; }
        .kf-name { font-family: var(--w-font-display); color: ${PINK}; line-height: 1.05; font-size: 2.5em !important; }
      `}</style>
      <div style={{ position: "absolute", inset: u(18), border: `${u(5)} dotted ${GOLD2}`, borderRadius: u(14) }} />
      <div style={{ position: "absolute", inset: u(33), border: `${u(0.8)} solid rgba(245,197,66,.4)`, borderRadius: u(6) }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: u(46), display: "flex", justifyContent: "center", gap: u(7) }}>
        {[0, 1, 2, 3, 4].map((i) => (
          <Star key={i} size={u(13)} />
        ))}
      </div>
    </div>
  );
}

const STAR_LANGS = ["en", "gu", "hi"] as const;

/** "STARRING" (in the card's language) between two gold rules, above the names, as on the poster. */
function Invocation() {
  const word: ReactNode = STAR_LANGS.map((l) => (
    <span key={l} className={`kf-x kf-x-${l}`}>{filmyCopy[l].starring}</span>
  ));
  const rule: CSSProperties = { flex: 1, height: 0, borderTop: `${u(1)} solid rgba(245,197,66,.6)` };
  return (
    <div style={{ width: "100%", display: "flex", alignItems: "center", gap: "0.9em" }}>
      <style>{`.k-root:not(:lang(en)) .kf-starring{letter-spacing:normal!important;padding-left:0!important}.kf-x{display:none}.k-root:lang(en) .kf-x-en,.k-root:lang(gu) .kf-x-gu,.k-root:lang(hi) .kf-x-hi{display:inline}`}</style>
      <div style={rule} />
      <p className="kf-starring" style={{ fontFamily: F_COND, letterSpacing: "0.3em", fontSize: "1.1em", color: CREAM, paddingLeft: "0.3em" }}>{word}</p>
      <div style={rule} />
    </div>
  );
}

/** A gold star starts each line of the programme, like the rating on the poster. */
function Marker() {
  return <Star size="1.15em" />;
}

/** The code on a white ticket inside a gold ring. */
function Qr({ svg, caption }: { svg: string; caption: ReactNode }) {
  return (
    <div>
      <div style={{ background: "#fff", borderRadius: "1.2mm", padding: "2mm", boxShadow: `0 0 0 0.6mm #C9A04A, 0 0 0 1.4mm #120708, 0 0 0 1.8mm ${GOLD}`, margin: "1.8mm" }}>
        <div className="k-qr" style={{ aspectRatio: "1" }} dangerouslySetInnerHTML={{ __html: svg }} />
      </div>
      {caption}
    </div>
  );
}

/** Traditional kankotri in the cinema's look: the wine spotlight, the marquee of gold bulbs and the rating stars. */
const filmyTraditional: TraditionalSkin = {
  tokens: () => ({ title: GOLD, text: CREAM, name: "#FF8FB0", label: GOLD, labelInk: "#2E080D", rule: "rgba(245,197,66,.55)", fontTitle: F_DISP, fontText: F_SANS, fontName: F_DISP }),
  Art: () => <Frame />,
  window: () => ({ top: 92, bottom: 66, left: 66, right: 66 }),
  base: 12.5,
};

export const filmyKankotri: KankotriStyle = {
  match: (c) => c.base === "filmy" || c.sections.find((s) => s.key === "hero")?.variant === "filmy",
  Cover,
  Pages: (p) => filmyPages(p, <Cover {...p} key="cover" />),
  Frame,
  Invocation,
  Marker,
  Qr,
  nameClass: "kf-name",
  Traditional: filmyTraditional,
};
