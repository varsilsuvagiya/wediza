import type { CSSProperties, ReactNode } from "react";
import { framedFullPages } from "../../kankotri/framed-full-pages";
import { abhlaTraditional } from "./traditional";
import type { KankotriCoverProps, KankotriStyle } from "../extension";
import { dateWords } from "./dates";
import { fitNames } from "./fit";
import { Names, Stage } from "./parts";
import { abhlaCopy } from "./strings";

/**
 * Abhla Kankotri: the indigo cloth with its mirror-work borders, toran and band around the cream panel of the website's tablets. The cover is the first screen: the names in the mirror medallion, two peacocks at the foot.
 * The website's own stylesheet is global, so the cover reuses its stage and only sets the board unit for the page.
 */

/** `n` CSS px of the 559 px wide reference page, scaled to the real page. */
const u = (n: number) => `calc(${n} * var(--k-u))`;
const ART = "/templates/abhla";

/* eslint-disable @next/next/no-img-element -- printed by Chromium */
function Cover(p: KankotriCoverProps) {
  const c = abhlaCopy(p.locale);
  const [a, b] = p.brideFirst ? [p.bride, p.groom] : [p.groom, p.bride];
  const when = dateWords(p.data.date, p.locale), venue = p.data.venue?.name ?? "";
  const place = [venue, venue.toLowerCase().includes(p.city.toLowerCase()) ? "" : p.city].filter(Boolean).join(", ");
  const fit = fitNames(a, b, p.config.typography);
  return (
    <div className="abh kk-abh" style={{ position: "absolute", inset: 0, overflow: "hidden" }}>
      <style>{`
        .kk-abh, .kk-abh * { animation: none !important; transition: none !important; }
        .kk-abh .abh-stage { --abh-u: calc(1.0732 * var(--k-u)); height: 100%; min-height: 0; }
      `}</style>
      <Stage>
        <div className="abh-words">
          <p className="abh-bless">{c.bless}</p>
          <Names fit={fit} and={c.and} />
          {when && <p className="abh-day">{when.date}</p>}
        </div>
        <div className="abh-foot">
          {when && <p className="abh-weekday">{when.weekday}</p>}
          {place && <p className="abh-place">{place}</p>}
        </div>
      </Stage>
    </div>
  );
}

/** The ground of the website's inner sections, its borders and a ruled panel for the text. */
function Frame() {
  return (
    <div aria-hidden style={{ position: "absolute", inset: 0, background: "url(/templates/abhla/indigo.webp) 50% 0 / calc(240 * var(--k-u)) calc(240 * var(--k-u)) repeat, #1b1846" }}>
      <style>{`
        .k-page{--w-bg:#fff5e0;--w-surface:#fff5e0;--w-text:#2b1a3d;--w-muted:#6b4a5e;--w-accent:#9c1450;--w-accent2:#0d6b62;--w-line:#d9a53b;color:var(--w-text)}
        .k-inner{top:9.5%;bottom:8.5%;left:10%;right:10%;font-size:.94em}
        .k-inner .k-script{overflow-wrap:anywhere}
        .k-rule{flex-shrink:0;margin:0.6em auto}
        .k-root:lang(en) .k-inner{font-size:.89em}
        .k-page:only-of-type .k-inner{font-size:.85em}
        .kf .grid:has(img:nth-child(5)) .photo{height:130px!important}
      `}</style>
      <div style={{ position: "absolute", left: 0, top: u(16), bottom: u(36), width: u(17), background: `url(/templates/abhla/edge.webp) 0 0 / 100% auto repeat-y` }} />
      <div style={{ position: "absolute", right: 0, top: u(16), bottom: u(36), width: u(17), background: `url(/templates/abhla/edge.webp) 0 0 / 100% auto repeat-y` }} />
      <div style={{ position: "absolute", left: u(27), right: u(27), top: u(50), bottom: u(46), background: "#fff5e0", border: `${u(2)} solid #d9a53b`, borderRadius: u(12), outline: `${u(2)} dashed #d92d6a`, outlineOffset: u(-8) }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: u(62), background: `url(/templates/abhla/toran.webp) 50% 0 / ${u(302)} ${u(62)} repeat-x` }} />
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: u(36), background: `url(/templates/abhla/band.webp) 50% 0 / ${u(319)} ${u(36)} repeat-x` }} />
    </div>
  );
}

function Invocation({ text }: { text: string; groom: string; bride: string }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", flexShrink: 0 }}>
      <img src={`${ART}/mor-450.webp`} alt="" style={{ width: "3.4em", height: "auto" }} />
      <p className="k-accent k-display" style={{ fontSize: "0.95em", marginTop: "0.3em" }}>{text}</p>
    </div>
  );
}

function Marker() {
  return <img src={`${ART}/mor-300.webp`} alt="" style={{ width: "1.5em", height: "1.5em", objectFit: "contain", display: "block" }} />;
}

function Qr({ svg, caption }: { svg: string; caption: ReactNode }) {
  const box: CSSProperties = { background: "#fff", padding: "6%", border: "0.4mm solid #d9a53b", borderRadius: "2mm", aspectRatio: "1 / 1" };
  return (
    <>
      <div className="k-qr" style={box} dangerouslySetInnerHTML={{ __html: svg }} />
      {caption}
    </>
  );
}

export const abhlaKankotri: KankotriStyle = {
  match: (c) => c.base === "abhla" || c.sections.find((s) => s.key === "hero")?.variant === "abhla",
  Cover,
  Pages: (p) => framedFullPages(p, <Cover {...p} />, { Frame, nameFont: "script" }),
  Frame,
  Invocation,
  Marker,
  Qr,
  Traditional: abhlaTraditional,
};
