import type { CSSProperties, ReactNode } from "react";
import type { KankotriCoverProps, KankotriPagesProps, KankotriStyle } from "../extension";
import { velvetboxTraditional } from "./traditional";
import { fullPages } from "../../kankotri/full-pages";
import { dateText, initial } from "../dsi/format";
import { VELVET_ART } from "./art";
import { velvetCopy } from "./strings";

/**
 * The Velvet Box Kankotri. The cover is the website hero rebuilt for print: the names in gold foil on a walnut table above
 * the open emerald box, the monogram card lying in its champagne satin (sizes are `--k-u` units, see KankotriCoverProps).
 */

const A = VELVET_ART;
/** `n` CSS px of the 559 px wide reference page, scaled to the real page. */
const u = (n: number) => `calc(${n} * var(--k-u))`;

const TAIL = `var(--wf-noto-serif-gujarati), var(--wf-noto-serif-devanagari), Georgia, serif`;
const F_D = `"PL Playfair Display", ${TAIL}`;
const F_B = `"PL Cormorant Garamond", ${TAIL}`;
const F_S = `"PL Pinyon Script", var(--wf-noto-serif-gujarati), var(--wf-noto-serif-devanagari), cursive`;
const F_K = `"PL Montserrat", var(--wf-hind-vadodara), var(--wf-hind), "Helvetica Neue", Arial, sans-serif`;
const GOLD_2 = "#E8CF94";
const CREAM = "#F7EEDC";

const fill: CSSProperties = { position: "absolute", inset: 0, width: "100%", height: "100%" };
/** Gold text: the foil gradient clipped to the letters (as on the website, at its resting highlight). */
const clip: CSSProperties = { WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent", WebkitTextFillColor: "transparent" };

/* eslint-disable @next/next/no-img-element -- printed by Chromium */
function Cover(p: KankotriCoverProps) {
  const c = velvetCopy[p.locale];
  const [first, second] = p.brideFirst ? [p.bride, p.groom] : [p.groom, p.bride];
  const bw = 355.19;
  return (
    <div style={{ ...fill, overflow: "hidden", background: "#2A1A10", color: "#2b2a26", fontFamily: F_B, fontSize: u(18), lineHeight: 1.65 }}>
      {/* the walnut table (the website's stage is 559 x 814.3, cropped at the page edge) with its vignette */}
      <div aria-hidden style={{ position: "absolute", left: 0, top: 0, width: "100%", height: u(814.3), overflow: "hidden" }}>
        <img src={`${A}/table.webp`} alt="" style={{ ...fill, objectFit: "cover" }} />
        <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse 80% 55% at 50% 30%,rgba(12,8,4,.15),rgba(12,8,4,.6))" }} />
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, zIndex: 3, display: "flex", flexDirection: "column", alignItems: "center", gap: u(23.82), padding: `${u(71.46)} ${u(16)} ${u(70)}` }}>
        <div style={{ textAlign: "center", color: CREAM, maxWidth: "100%" }}>
          <small style={{ display: "block", fontFamily: F_S, fontSize: u(26), lineHeight: 1.65, color: GOLD_2 }}>{c.heroBlessing}</small>
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              justifyContent: "center",
              alignItems: "baseline",
              columnGap: "0.25em",
              fontFamily: F_D,
              fontWeight: 400,
              fontSize: u(46),
              lineHeight: 1.04,
              letterSpacing: "0.04em",
              textTransform: "uppercase",
              background: "linear-gradient(105deg,#8A6526 0%,#C9A45C 20%,#F6E3A8 42%,#FFFBEA 50%,#E8CF94 60%,#A57F3A 84%,#7E5A20 100%)",
              filter: `drop-shadow(0 ${u(2)} ${u(2)} rgba(0,0,0,.5))`,
              ...clip,
            }}
          >
            <span>{first}</span>
            <i style={{ fontFamily: F_S, fontStyle: "normal", textTransform: "none", fontSize: "0.62em", letterSpacing: 0 }}>{c.heroJoiner}</i>
            <span>{second}</span>
          </div>
          <i style={{ display: "block", width: u(200), height: u(1), margin: `${u(12)} auto ${u(10)}`, background: `linear-gradient(90deg,transparent,${GOLD_2},transparent)` }} />
          <small style={{ display: "block", margin: `0 0 ${u(16)}`, fontFamily: F_K, fontWeight: 500, letterSpacing: "0.3em", textTransform: "uppercase", color: GOLD_2, fontSize: u(11.5), lineHeight: 1.65 }}>{c.heroKicker}</small>
          {p.isoDate && <div style={{ marginTop: u(8), fontFamily: F_D, fontWeight: 700, fontSize: u(14), letterSpacing: "0.3em", color: CREAM, textTransform: "uppercase" }}>{dateText(p.isoDate, p.locale)}</div>}
          {p.city && <div style={{ marginTop: u(4), fontStyle: "italic", color: "rgba(247,238,220,.82)", fontSize: u(16), letterSpacing: "0.14em" }}>{p.city}</div>}
        </div>
        {/* the open box with the monogram card in its satin */}
        <div style={{ position: "relative", width: u(bw), aspectRatio: "800 / 1000", filter: "drop-shadow(0 30px 34px rgba(0,0,0,.55))" }}>
          <img src={`${A}/box-inside.webp`} alt="" style={fill} />
          <div style={{ position: "absolute", left: "36%", top: "31%", width: "34%", aspectRatio: "800 / 1090", filter: "drop-shadow(0 4px 6px rgba(60,40,10,.25))" }}>
            <img src={`${A}/monogram-card.webp`} alt="" style={fill} />
            <b
              style={{
                position: "absolute",
                left: "19%",
                right: "21%",
                top: "33%",
                height: "24%",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontFamily: F_D,
                fontWeight: 400,
                fontSize: u(bw * 0.34 * 0.2),
                letterSpacing: "0.02em",
                lineHeight: 1,
                background: "linear-gradient(105deg,#5E4214,#9A7330 28%,#D9B76C 50%,#9A7330 72%,#5E4214)",
                ...clip,
              }}
            >
              {initial(first)}
              <i style={{ fontFamily: F_S, fontStyle: "normal", fontSize: "0.62em", margin: "0 0.06em" }}>&amp;</i>
              {initial(second)}
            </b>
          </div>
        </div>
      </div>
    </div>
  );
}

/** `n` millimetres of an A5 page (148 mm wide), scaled to the real page. */
const mm = (n: number) => `calc(${n} * var(--k-w) / 148)`;
const EMERALD = "#0E4A38";
const EMERALD_D = "#0B3D2E";
const GOLD = "#A8823E";

/**
 * Inner pages: the deckle-edged map card of the website (gold double rule, compass in the corner; the image carries its own
 * soft shadow, so it is placed by the card body) lying on emerald velvet,
 * as the cards lie in the box. Names are Playfair capitals in deep emerald as on the website's card.
 */
function Frame({ page }: { page: number }) {
  // Page 0 is only ever the single-page card (the cover replaces it otherwise); it carries everything, so it runs tighter.
  const one = page === 0;
  return (
    <div aria-hidden style={{ position: "absolute", inset: 0, background: `radial-gradient(ellipse 80% 60% at 50% 30%,rgba(255,255,255,.07),rgba(0,0,0,.35)), #082A20 url(${A}/velvet.webp) 0 0 / ${u(360)} auto repeat` }}>
      <style>{`.k-inner{inset:15% 10.4% 9.2%}.k-page:has(.vb-one){font-size:calc(var(--k-w) / 148 * 3)}.k-page:has(.vb-one) .k-inner{inset:13.4% 9.8% 8.6%}.k-display{font-family:${F_D}}.k-accent.k-display{color:${EMERALD};letter-spacing:.05em}.vb-name{font-family:${F_D};font-size:1.9em!important;line-height:1.15;letter-spacing:.06em;text-transform:uppercase;color:${EMERALD_D}}.k-rule{background:${GOLD}}.k-events td{border-bottom-color:rgba(168,130,62,.4)}`}</style>
      <img src={`${A}/map-card.webp`} alt="" style={{ position: "absolute", width: `calc((100% - ${mm(8)}) / 0.922)`, height: `calc((100% - ${mm(8)}) / 0.929)`, left: `calc(${mm(4)} - (100% - ${mm(8)}) * 0.00759)`, top: `calc(${mm(4)} - (100% - ${mm(8)}) * 0.00969)` }} />
      {one && <i className="vb-one" />}
    </div>
  );
}

/** The invitation card's own opening line over a gold rule with a pearl (the card's language is picked by CSS from the page's `lang`). */
function Invocation() {
  const l = (code: "en" | "gu" | "hi") => (
    <span key={code} lang={code} className={`vb-${code}`} style={{ whiteSpace: "pre-line" }}>
      {velvetCopy[code].invitePre}
    </span>
  );
  return (
    <>
      <style>{`.k-root[lang="en"] .vb-gu,.k-root[lang="en"] .vb-hi,.k-root[lang="gu"] .vb-en,.k-root[lang="gu"] .vb-hi,.k-root[lang="hi"] .vb-en,.k-root[lang="hi"] .vb-gu{display:none}`}</style>
      <p style={{ fontStyle: "italic", fontSize: "1.02em", lineHeight: 1.5, color: "#5a564c", margin: 0 }}>
        {l("en")}
        {l("gu")}
        {l("hi")}
      </p>
      <i style={{ display: "block", position: "relative", width: "42%", height: "0.1mm", margin: "0.7em auto 0", background: `linear-gradient(90deg,transparent,#C9A45C,transparent)` }}>
        <b style={{ position: "absolute", left: "50%", top: "50%", width: "0.7em", height: "0.7em", borderRadius: "50%", transform: "translate(-50%,-50%)", background: "radial-gradient(circle at 35% 30%,#fff,#EDE6D8 45%,#BDB2A0 100%)", boxShadow: "0 0.1em 0.25em rgba(0,0,0,.35)" }} />
      </i>
    </>
  );
}

const ICON_KIND: Record<string, string> = { haldi: "haldi", mehndi: "mehendi", sangeet: "sangeet", garba: "sangeet", ceremony: "shaadi", reception: "reception", cocktail: "cocktail", engagement: "engagement" };

/** The gold line icon of the celebration, as on the website's event cards. */
function Marker({ kind }: { kind: string }) {
  const icon = ICON_KIND[kind];
  if (!icon) return null;
  return <img src={`${A}/icon-${icon}.webp`} alt="" style={{ width: "1.9em", height: "auto", display: "block" }} />;
}

/** The code on a white card with a fine gold rule; the code itself stays square with its quiet zone. */
function Qr({ svg, caption }: { svg: string; caption: ReactNode }) {
  return (
    <div>
      <div style={{ background: "#fff", padding: "6%", border: `${mm(0.35)} solid ${GOLD}`, boxShadow: `0 0 0 ${mm(0.8)} #fff, 0 0 0 ${mm(1.05)} rgba(168,130,62,.6)`, aspectRatio: "1" }}>
        <div className="k-qr" style={{ width: "100%", height: "100%" }} dangerouslySetInnerHTML={{ __html: svg }} />
      </div>
      {caption}
    </div>
  );
}

export const velvetboxKankotri: KankotriStyle = {
  match: (c) => c.base === "velvetbox" || c.sections.find((s) => s.key === "hero")?.variant === "velvetbox",
  Cover,
  Pages: (p: KankotriPagesProps) => fullPages(p, <Cover {...p} />, velvetboxKankotri),
  Frame,
  Invocation,
  Marker,
  Qr,
  nameClass: "vb-name",
  Traditional: velvetboxTraditional,
};
