import type { CSSProperties, ReactNode } from "react";
import type { KankotriCoverProps, KankotriPagesProps, KankotriStyle } from "../extension";
import { fullPages } from "../../kankotri/full-pages";
import { dateText } from "../dsi/format";
import { HAVELI_ART } from "./art";
import { haveliCopy } from "./strings";
import { haveliTraditional } from "./traditional";

/**
 * Haveli Gramophone Kankotri. The cover is the website hero rebuilt for print: the music room in lamplight, the ceiling fan
 * overhead, the names in old gold above the gramophone (sizes are `--k-u` / `--k-vw` units, see KankotriCoverProps).
 */

const A = HAVELI_ART;
/** `n` CSS px of the 559 px wide reference page, scaled to the real page. */
const u = (n: number) => `calc(${n} * var(--k-u))`;
const vw = (n: number) => `calc(${n} * var(--k-vw))`;

const F_B = `"PL Cormorant Garamond", var(--wf-noto-serif-gujarati), var(--wf-noto-serif-devanagari), Georgia, serif`;
const F_D = `"PL Limelight", var(--wf-noto-serif-gujarati), var(--wf-noto-serif-devanagari), Georgia, serif`;
const F_S = `"PL Pinyon Script", var(--wf-noto-serif-gujarati), var(--wf-noto-serif-devanagari), cursive`;
const F_K = `"PL Josefin Sans", var(--wf-hind-vadodara), var(--wf-hind), "Helvetica Neue", Arial, sans-serif`;
const GOLD_2 = "#E8CF94";
const IVORY = "#F4EAD5";

const fill: CSSProperties = { position: "absolute", inset: 0, width: "100%", height: "100%" };

/* eslint-disable @next/next/no-img-element -- printed by Chromium */
function Cover(p: KankotriCoverProps) {
  const c = haveliCopy[p.locale];
  const [first, second] = p.brideFirst ? [p.bride, p.groom] : [p.groom, p.bride];
  const fan = vw(96);
  return (
    <div style={{ ...fill, overflow: "hidden", background: "#2A1210", color: "#2e2219", fontFamily: F_B, fontSize: u(18), lineHeight: 1.65 }}>
      {/* the room (the website's stage is 559 x 819.7, cropped at the page edge) */}
      <div aria-hidden style={{ position: "absolute", left: 0, top: 0, width: "100%", height: u(819.7), overflow: "hidden" }}>
        <img src={`${A}/room.webp`} alt="" style={{ ...fill, objectFit: "cover" }} />
        <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse 80% 60% at 50% 42%,rgba(20,8,4,.35),rgba(14,5,3,.82))" }} />
      </div>
      {/* the ceiling fan, hanging from above the page */}
      <img src={`${A}/fan.webp`} alt="" style={{ position: "absolute", left: "50%", top: `calc(${fan} * -0.54)`, width: fan, transform: "translateX(-50%)", zIndex: 1, opacity: 0.92, filter: "drop-shadow(0 18px 20px rgba(0,0,0,.6))" }} />
      <div style={{ position: "relative", zIndex: 3, display: "flex", flexDirection: "column", alignItems: "center", gap: u(19.056), padding: `${u(174.68)} ${u(16)} 0` }}>
        <div style={{ textAlign: "center", color: IVORY, width: "100%" }}>
          <small style={{ display: "block", fontFamily: F_S, fontSize: u(28), lineHeight: 1.65, color: GOLD_2 }}>{c.heroBlessing}</small>
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              justifyContent: "center",
              alignItems: "baseline",
              columnGap: "0.22em",
              fontFamily: F_D,
              fontWeight: 400,
              fontSize: vw(8.4),
              lineHeight: 1.04,
              letterSpacing: "0.02em",
              background: "linear-gradient(180deg,#FFF1C9 0%,#E8CF94 40%,#B98A3E 75%,#E8CF94 100%)",
              WebkitBackgroundClip: "text",
              backgroundClip: "text",
              color: "transparent",
              WebkitTextFillColor: "transparent",
              filter: "drop-shadow(0 3px 3px rgba(0,0,0,.6))",
            }}
          >
            <span>{first}</span>
            <i style={{ fontFamily: F_S, fontStyle: "normal", fontSize: "0.7em", letterSpacing: 0 }}>{c.heroJoiner}</i>
            <span>{second}</span>
          </div>
          <img src={`${A}/divider.webp`} alt="" style={{ display: "block", width: u(300), margin: `${u(8)} auto ${u(10)}` }} />
          <small style={{ display: "block", fontFamily: F_K, fontWeight: 600, letterSpacing: "0.3em", textTransform: "uppercase", color: GOLD_2, fontSize: u(11.5), lineHeight: 1.65 }}>{c.heroKicker}</small>
          {p.isoDate && <div style={{ marginTop: u(10), fontFamily: F_K, fontWeight: 600, fontSize: u(13), letterSpacing: "0.3em", color: IVORY, textTransform: "uppercase" }}>{dateText(p.isoDate, p.locale)}</div>}
          {p.city && <div style={{ marginTop: u(4), fontStyle: "italic", color: "rgba(244,234,213,.85)", fontSize: u(17), letterSpacing: "0.02em" }}>{p.city}</div>}
        </div>
        {/* the gramophone with the record on the turntable and the tone arm resting on it */}
        <div style={{ position: "relative", width: u(226.8), aspectRatio: "852 / 1218", filter: "drop-shadow(0 26px 30px rgba(0,0,0,.6))" }}>
          <img src={`${A}/gramophone.webp`} alt="" style={fill} />
          <div style={{ position: "absolute", left: "17.4%", top: "42.3%", width: "52.6%", aspectRatio: "1", transform: "scaleY(.283)" }}>
            <img src={`${A}/record.webp`} alt="" style={{ display: "block", width: "100%", height: "100%", filter: "drop-shadow(0 0 2px rgba(0,0,0,.6))" }} />
          </div>
          <i style={{ position: "absolute", left: "43.7%", top: "60.4%", width: "2%", aspectRatio: "1", borderRadius: "50%", transform: "translate(-50%,-50%)", background: "radial-gradient(circle at 35% 30%,#FFF3C8,#C9A45C 50%,#6E5222)", boxShadow: "0 1px 2px rgba(0,0,0,.6)" }} />
          <i style={{ position: "absolute", left: "72%", top: "58.4%", width: "7%", aspectRatio: "2.4", borderRadius: "50%", transform: "translate(-50%,-50%)", background: "radial-gradient(ellipse at 40% 35%,#F6E3A8,#B48A3E 55%,#5E4214)", boxShadow: "0 2px 3px rgba(0,0,0,.55)" }} />
          <img src={`${A}/tone-arm-r.webp`} alt="" style={{ position: "absolute", left: "45.8%", top: "55%", width: "27%", height: "auto", transformOrigin: "97% 55%", transform: "rotate(-8.8deg)" }} />
        </div>
      </div>
    </div>
  );
}

/** `n` millimetres of an A5 page (148 mm wide), scaled to the real page. */
const mm = (n: number) => `calc(${n} * var(--k-w) / 148)`;
const MAROON = "#6E1A1F";
const GOLD = "#A8823E";

/**
 * Inner pages: the cream letterpress card of the invitation section lying on the maroon damask, a gold hairline and a
 * maroon rule inside, the art deco divider at head and foot. Display text is Limelight, as on the website's headings.
 */
function Frame({ page }: { page: number }) {
  const m = mm(6);
  // Page 0 is only ever the single-page card (the cover replaces it otherwise); it carries everything, so it runs tighter.
  const one = page === 0;
  return (
    <div aria-hidden style={{ position: "absolute", inset: 0, background: `#3E0E12 url(${A}/pattern-damask.webp) 0 0 / ${u(340)} auto repeat` }}>
      <style>{`.k-inner:has(.k-events):not(:has(.k-rule)){font-size:.98em}.k-inner{inset:13.5% 12% 13%}.k-page:has(.hv-one){font-size:calc(var(--k-w) / 148 * 2.9)}.k-page:has(.hv-one) .k-inner{inset:11.2% 11% 11%}.k-display{font-family:${F_D};color:${MAROON}}.k-rule{background:${GOLD}}.k-events td{border-bottom-color:rgba(168,130,62,.45)}`}</style>
      <div style={{ position: "absolute", inset: m, background: `#F4EAD5 url(${A}/pattern-paper.webp) 0 0 / ${u(420)} auto repeat`, boxShadow: `0 0 0 ${mm(0.4)} #C9A45C, 0 ${mm(1)} ${mm(3)} rgba(0,0,0,.55)` }} />
      <div style={{ position: "absolute", inset: `calc(${m} + ${mm(2.2)})`, border: `${mm(0.35)} solid ${MAROON}`, opacity: 0.85 }} />
      <div style={{ position: "absolute", inset: `calc(${m} + ${mm(3.2)})`, border: `${mm(0.25)} solid ${GOLD}`, opacity: 0.8 }} />
      <img src={`${A}/divider.webp`} alt="" style={{ position: "absolute", left: one ? "22%" : "17%", width: one ? "56%" : "66%", top: one ? "5.2%" : "5.8%" }} />
      <img src={`${A}/divider.webp`} alt="" style={{ position: "absolute", left: one ? "22%" : "17%", width: one ? "56%" : "66%", bottom: one ? "5.2%" : "5.8%", transform: "scaleY(-1)" }} />
      {one && <i className="hv-one" />}
    </div>
  );
}

/** The invitation card's own opening line (the card's language is picked by CSS from the page's `lang`; the header is not told the language). */
function Invocation() {
  const l = (code: "en" | "gu" | "hi") => (
    <span key={code} lang={code} className={`hv-${code}`} style={{ whiteSpace: "pre-line" }}>
      {haveliCopy[code].invitePre}
    </span>
  );
  return (
    <>
      <style>{`.k-root[lang="en"] .hv-gu,.k-root[lang="en"] .hv-hi,.k-root[lang="gu"] .hv-en,.k-root[lang="gu"] .hv-hi,.k-root[lang="hi"] .hv-en,.k-root[lang="hi"] .hv-gu{display:none}`}</style>
      <p style={{ fontStyle: "italic", fontSize: "1.02em", lineHeight: 1.5, color: "#5f4d3a", margin: "0 0 0.3em" }}>
        {l("en")}
        {l("gu")}
        {l("hi")}
      </p>
    </>
  );
}

const ICON_KIND: Record<string, string> = { haldi: "haldi", mehndi: "mehendi", sangeet: "sangeet", garba: "sangeet", ceremony: "shaadi", reception: "reception" };

/** The medallion of the celebration, as on the website's tickets. */
function Marker({ kind }: { kind: string }) {
  const icon = ICON_KIND[kind];
  if (!icon) return null;
  return <img src={`${A}/icon-${icon}.webp`} alt="" style={{ width: "1.9em", height: "auto", display: "block" }} />;
}

/** The code on a white card with a maroon and gold rule; the code itself stays square with its quiet zone. */
function Qr({ svg, caption }: { svg: string; caption: ReactNode }) {
  return (
    <div>
      <div style={{ background: "#fff", padding: "6%", border: `${mm(0.35)} solid ${MAROON}`, outline: `${mm(0.25)} solid ${GOLD}`, outlineOffset: mm(0.7), aspectRatio: "1" }}>
        <div className="k-qr" style={{ width: "100%", height: "100%" }} dangerouslySetInnerHTML={{ __html: svg }} />
      </div>
      {caption}
    </div>
  );
}

export const haveliKankotri: KankotriStyle = {
  match: (c) => c.base === "haveli" || c.sections.find((s) => s.key === "hero")?.variant === "haveli",
  Cover,
  Pages: (p: KankotriPagesProps) => fullPages(p, <Cover {...p} />, haveliKankotri),
  Frame,
  Invocation,
  Marker,
  Qr,
  nameClass: "k-display",
  Traditional: haveliTraditional,
};
