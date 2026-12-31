import type { CSSProperties, ReactNode } from "react";
import type { KankotriCoverProps, KankotriPagesProps, KankotriStyle } from "../extension";
import { sheeshmahalTraditional } from "./traditional";
import { fullPages } from "../../kankotri/full-pages";
import { dateText } from "../dsi/format";
import { SHEESH_ART } from "./art";
import { sheeshCopy } from "./strings";

/**
 * Sheesh Mahal Kankotri. The cover is the website hero rebuilt for print: the lit mirror hall behind the jewelled arch,
 * the names in gold script inside it (sizes are `--k-u` units, see KankotriCoverProps). The inner pages are an ivory card
 * between two jewelled bands cut from the website's invitation card, on night-blue edges.
 */

const A = SHEESH_ART;
/** `n` CSS px of the 559 px wide reference page, scaled to the real page. */
const u = (n: number) => `calc(${n} * var(--k-u))`;
/** `n` millimetres of an A5 page (148 mm wide), scaled to the real page. */
const mm = (n: number) => `calc(${n} * var(--k-w) / 148)`;

const TAIL = `var(--wf-noto-serif-gujarati), var(--wf-noto-serif-devanagari), Georgia, serif`;
const F_B = `"PL SM Cormorant Garamond", ${TAIL}`;
const F_S = `"PL SM Great Vibes", var(--wf-noto-serif-gujarati), var(--wf-noto-serif-devanagari), cursive`;
const F_K = `"PL SM Cinzel", ${TAIL}`;
const GOLD = "#D4A84B";
const GOLD_2 = "#B8892F";
const CREAM = "#F4E9D2";
const RUBY = "#6E1325";

const fill: CSSProperties = { position: "absolute", inset: 0, width: "100%", height: "100%" };

/** The names frame is 440 px wide on the website; its text sizes are fractions of that width. */
const NW = 440;
const nw = (f: number) => u(NW * f);

/* eslint-disable @next/next/no-img-element -- printed by Chromium */
function Cover(p: KankotriCoverProps) {
  const c = sheeshCopy[p.locale];
  const [first, second] = p.brideFirst ? [p.bride, p.groom] : [p.groom, p.bride];
  return (
    <div style={{ ...fill, overflow: "hidden", background: "#0B1026", color: "#2B1B12", fontFamily: F_B, fontSize: u(18), lineHeight: 1.65 }}>
      {/* the lit hall, centred in the page and cropped at its edges, with the website's night vignette */}
      <div aria-hidden style={{ position: "absolute", left: "50%", top: "50%", width: "100%", aspectRatio: "936 / 1664", transform: "translate(-50%,-50%)", overflow: "hidden" }}>
        <img src={`${A}/hall-lit.webp`} alt="" style={{ ...fill, objectFit: "cover" }} />
        <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse 70% 55% at 50% 45%,transparent,rgba(11,16,38,.35)),linear-gradient(180deg,rgba(11,16,38,.35),transparent 25%,transparent 70%,#0B1026 100%)" }} />
      </div>
      {/* the jewelled arch with the names on its night-blue ground */}
      <div style={{ position: "absolute", left: `calc(50% - ${u(NW / 2)})`, top: `calc(50% - ${u((NW * 1177) / 1800)})`, width: u(NW), aspectRatio: "900 / 1177", filter: `drop-shadow(0 ${u(30)} ${u(40)} rgba(0,0,0,.55))` }}>
        <div style={{ position: "absolute", left: "16%", right: "16%", top: "15%", bottom: "3%", borderRadius: "50% 50% 0 0 / 22% 22% 0 0", background: "radial-gradient(ellipse at 50% 40%,rgba(20,28,64,.78),rgba(8,10,28,.9))" }} />
        <img src={`${A}/names-frame.webp`} alt="" style={fill} />
        <div style={{ position: "absolute", left: "19%", right: "19%", top: "27%", bottom: "8%", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", textAlign: "center", color: CREAM }}>
          <small style={{ display: "block", margin: `0 0 ${u(16)}`, fontFamily: F_K, fontWeight: 400, fontSize: nw(0.026), letterSpacing: "0.3em", textTransform: "uppercase", color: GOLD }}>{c.heroKicker}</small>
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              marginTop: nw(0.02),
              fontFamily: F_S,
              fontSize: nw(0.15),
              lineHeight: 1.02,
              color: "#FBE7B8",
              textShadow: `0 0 ${u(18)} rgba(255,214,140,.45), 0 ${u(2)} ${u(8)} rgba(0,0,0,.6)`,
            }}
          >
            <span>{first}</span>
            <i style={{ fontFamily: F_B, fontStyle: "italic", fontSize: "0.32em", color: GOLD, margin: `${u(4)} 0` }}>{c.heroJoiner}</i>
            <span>{second}</span>
          </div>
          {p.isoDate && <div style={{ marginTop: nw(0.04), fontFamily: F_K, fontWeight: 700, color: CREAM, fontSize: nw(0.03), letterSpacing: "0.24em", textTransform: "uppercase" }}>{dateText(p.isoDate, p.locale)}</div>}
          {p.city && <div style={{ marginTop: u(8), fontStyle: "italic", color: "rgba(244,233,210,.75)", fontSize: nw(0.036), letterSpacing: "0.14em" }}>{p.city}</div>}
        </div>
      </div>
    </div>
  );
}

/** One of the card's jewelled bands: the bottom 10% of the website's invitation card, turned over for the top. */
function band(top: boolean): CSSProperties {
  return {
    position: "absolute",
    left: 0,
    width: "100%",
    aspectRatio: "900 / 131",
    backgroundImage: `url(${A}/invite-card.webp)`,
    backgroundSize: "100% auto",
    backgroundPosition: "0 100%",
    backgroundRepeat: "no-repeat",
    ...(top ? { top: 0, transform: "scale(-1,-1)" } : { bottom: 0 }),
  };
}

/**
 * Inner pages: ivory card paper, a jewelled band at head and foot (cut from the invitation card), night-blue edges with a
 * gold rule. Script is Great Vibes in ruby, as on the website's card; display text is Cormorant, labels Cinzel.
 */
function Frame({ page }: { page: number }) {
  // Page 0 is only ever the single-page card (the cover replaces it otherwise); it carries everything, so it runs tighter.
  const one = page === 0;
  const edge: CSSProperties = { position: "absolute", top: 0, bottom: 0, width: "3.2%", background: `#0B1026 url(${A}/pattern-night.webp) 0 0 / ${u(240)} auto repeat` };
  return (
    <div aria-hidden style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 50% 45%,#FCF6E9,#EFE3CC)" }}>
      <style>{`.k-inner:has(.k-events):not(:has(.k-rule)){font-size:.95em}.k-inner{inset:14.2% 11.5% 14%}.k-page:has(.sm-one){font-size:calc(var(--k-w) / 148 * 2.78)}.k-page:has(.sm-one) .k-inner{inset:12.4% 10.5% 12.2%}.k-script{font-family:${F_S};color:${RUBY}}.k-display{font-family:${F_B}}.k-accent.k-display{font-family:${F_K};letter-spacing:.14em;text-transform:uppercase}.k-rule{background:${GOLD_2}}.k-events td{border-bottom-color:rgba(184,137,47,.45)}`}</style>
      <div style={{ ...edge, left: 0, borderRight: `${mm(0.5)} solid ${GOLD_2}` }} />
      <div style={{ ...edge, right: 0, borderLeft: `${mm(0.5)} solid ${GOLD_2}` }} />
      <div style={band(true)} />
      <div style={band(false)} />
      {one && <i className="sm-one" />}
    </div>
  );
}

/** The card's own opening line (its language is picked by CSS from the page's `lang`; the header is not told the language). */
function Invocation() {
  const l = (code: "en" | "gu" | "hi") => (
    <span key={code} lang={code} className={`sm-${code}`} style={{ whiteSpace: "pre-line" }}>
      {sheeshCopy[code].invitePre}
    </span>
  );
  return (
    <>
      <style>{`.k-root[lang="en"] .sm-gu,.k-root[lang="en"] .sm-hi,.k-root[lang="gu"] .sm-en,.k-root[lang="gu"] .sm-hi,.k-root[lang="hi"] .sm-en,.k-root[lang="hi"] .sm-gu{display:none}`}</style>
      <p style={{ fontStyle: "italic", fontSize: "1.02em", lineHeight: 1.5, color: "#4d3a2c", margin: 0 }}>
        {l("en")}
        {l("gu")}
        {l("hi")}
      </p>
    </>
  );
}

const ICON_KIND: Record<string, string> = { haldi: "haldi", mehndi: "mehendi", sangeet: "sangeet", garba: "sangeet", ceremony: "shaadi", reception: "reception", engagement: "engagement" };

/** The jewelled medallion of the celebration, as on the website's niches. */
function Marker({ kind }: { kind: string }) {
  const icon = ICON_KIND[kind];
  if (!icon) return null;
  return <img src={`${A}/icon-${icon}.webp`} alt="" style={{ width: "1.9em", height: "auto", display: "block" }} />;
}

/** The code on a white card with a gold rule and a night-blue edge; the code itself stays square with its quiet zone. */
function Qr({ svg, caption }: { svg: string; caption: ReactNode }) {
  return (
    <div>
      <div style={{ background: "#fff", padding: "6%", border: `${mm(0.35)} solid ${GOLD_2}`, outline: `${mm(0.6)} solid #0B1026`, outlineOffset: 0, aspectRatio: "1" }}>
        <div className="k-qr" style={{ width: "100%", height: "100%" }} dangerouslySetInnerHTML={{ __html: svg }} />
      </div>
      {caption}
    </div>
  );
}

export const sheeshmahalKankotri: KankotriStyle = {
  match: (c) => c.base === "sheeshmahal" || c.sections.find((s) => s.key === "hero")?.variant === "sheeshmahal",
  Cover,
  Pages: (p: KankotriPagesProps) => fullPages(p, <Cover {...p} />, sheeshmahalKankotri),
  Frame,
  Invocation,
  Marker,
  Qr,
  Traditional: sheeshmahalTraditional,
};
