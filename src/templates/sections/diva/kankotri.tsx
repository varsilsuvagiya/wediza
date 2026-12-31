import type { CSSProperties, ReactNode } from "react";
import { siteStrings } from "../../engine/strings";
import { framedFullPages } from "../../kankotri/framed-full-pages";
import { divaTraditional } from "./traditional";
import type { KankotriCoverProps, KankotriStyle } from "../extension";
import { dateWords } from "./dates";
import { fitNames } from "./fit";
import { Names, Pic, Stage } from "./parts";
import { divaCopy } from "./strings";

/**
 * Diva Kankotri: the night sky, the marigold toran and the parapet with its lamps. The cover is the first screen: the arch of burning lamps with the names inside and the great lamp in the courtyard.
 * The website's own stylesheet is global, so the cover reuses its stage and only sets the board unit for the page.
 */

/** `n` CSS px of the 559 px wide reference page, scaled to the real page. */
const u = (n: number) => `calc(${n} * var(--k-u))`;
const ART = "/templates/diva";

/* eslint-disable @next/next/no-img-element -- printed by Chromium */
function Cover(p: KankotriCoverProps) {
  const c = divaCopy(p.locale), t = siteStrings(p.locale);
  const [a, b] = p.brideFirst ? [p.bride, p.groom] : [p.groom, p.bride];
  const when = dateWords(p.data.date, p.locale), venue = p.data.venue?.name ?? "";
  const place = [venue, venue.toLowerCase().includes(p.city.toLowerCase()) ? "" : p.city].filter(Boolean).join(", ");
  // a short blessing of the family heads the screen; a longer one stands in the invitation only
  const blessing = p.blessing?.trim() ?? "", short = blessing.length <= 40 && !blessing.includes("\n") ? blessing : "";
  const fit = fitNames(a, b, p.config.typography);
  return (
    <div className="dva kk-dva" style={{ position: "absolute", inset: 0, overflow: "hidden" }}>
      <style>{`
        .kk-dva, .kk-dva * { animation: none !important; transition: none !important; }
        .kk-dva .dva-stage { --dva-u: calc(1.0732 * var(--k-u)); height: 100%; min-height: 0; }
      `}</style>
      <Stage>
        <div className="dva-words">
          <p className="dva-bless">{short || c.bless}</p>
          <p className="dva-together">{t.withFamilies}</p>
          <Names fit={fit} and={c.and} />
          <Pic name="divider" className="dva-words-divider" eager />
          {when && <p className="dva-day">{when.full}</p>}
          {place && <p className="dva-place">{place}</p>}
        </div>
      </Stage>
    </div>
  );
}

/** The ground of the website's inner sections, its borders and a ruled panel for the text. */
function Frame() {
  return (
    <div aria-hidden style={{ position: "absolute", inset: 0, background: "url(/templates/diva/night.webp) 50% 0 / calc(390 * var(--k-u)) calc(390 * var(--k-u)) repeat, #1d1542" }}>
      <style>{`
        .k-page{--w-bg:#1d1542;--w-surface:#2a1f55;--w-text:#fbeed6;--w-muted:#d5c6e4;--w-accent:#ffc85c;--w-accent2:#ffa35c;--w-line:#8a6a3c;color:var(--w-text)}
        .k-inner{top:9.5%;bottom:12%;left:10%;right:10%;font-size:.94em}
        .k-inner .k-script{overflow-wrap:anywhere}
        .k-rule{flex-shrink:0;margin:0.6em auto}
        .k-root:lang(en) .k-inner{font-size:.89em}
        .k-page:only-of-type .k-inner{font-size:.85em}
        .kf .grid:has(img:nth-child(5)) .photo{height:130px!important}
      `}</style>
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: u(44), background: `url(/templates/diva/toran.webp) 50% 0 / ${u(390)} ${u(44)} repeat-x` }} />
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: u(70), background: `url(/templates/diva/parapet.webp) 50% 100% / ${u(273)} ${u(70)} repeat-x` }} />
      <div style={{ position: "absolute", left: u(20), right: u(20), top: u(50), bottom: u(76), border: `${u(1)} solid #c99a3f`, borderRadius: u(8), boxShadow: `inset 0 0 0 ${u(4)} #2a1f55, inset 0 0 0 ${u(5)} #c99a3f`, background: "rgb(42 31 85 / 0.82)" }} />
    </div>
  );
}

function Invocation({ text }: { text: string; groom: string; bride: string }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", flexShrink: 0 }}>
      <img src={`${ART}/diya-180.webp`} alt="" style={{ width: "4em", height: "auto" }} />
      <p className="k-accent k-display" style={{ fontSize: "0.95em", marginTop: "0.3em" }}>{text}</p>
    </div>
  );
}

function Marker() {
  return <img src={`${ART}/diya-120.webp`} alt="" style={{ width: "1.5em", height: "1.5em", objectFit: "contain", display: "block" }} />;
}

function Qr({ svg, caption }: { svg: string; caption: ReactNode }) {
  const box: CSSProperties = { background: "#fff", padding: "6%", border: "0.4mm solid #c99a3f", borderRadius: "2mm", aspectRatio: "1 / 1" };
  return (
    <>
      <div className="k-qr" style={box} dangerouslySetInnerHTML={{ __html: svg }} />
      {caption}
    </>
  );
}

export const divaKankotri: KankotriStyle = {
  match: (c) => c.base === "diva" || c.sections.find((s) => s.key === "hero")?.variant === "diva",
  Cover,
  Pages: (p) => framedFullPages(p, <Cover {...p} />, { Frame, nameFont: "script" }),
  Frame,
  Invocation,
  Marker,
  Qr,
  Traditional: divaTraditional,
};
