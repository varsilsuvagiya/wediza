import type { CSSProperties, ReactNode } from "react";
import { framedFullPages } from "../../kankotri/framed-full-pages";
import { rangoliTraditional } from "./traditional";
import type { KankotriCoverProps, KankotriStyle } from "../extension";
import { dateWords } from "./dates";
import { fitNames } from "./fit";
import { Names, Stage } from "./parts";
import { rangoliCopy } from "./strings";

/**
 * Rangoli Kankotri: the stone floor, the powder border and corners, as on the website's marble sections. The cover is the first screen: the five rings of rangoli around the names and the plate of powders.
 * The website's own stylesheet is global, so the cover reuses its stage and only sets the board unit for the page.
 */

/** `n` CSS px of the 559 px wide reference page, scaled to the real page. */
const u = (n: number) => `calc(${n} * var(--k-u))`;
const ART = "/templates/rangoli";

/* eslint-disable @next/next/no-img-element -- printed by Chromium */
function Cover(p: KankotriCoverProps) {
  const c = rangoliCopy(p.locale);
  const [a, b] = p.brideFirst ? [p.bride, p.groom] : [p.groom, p.bride];
  const when = dateWords(p.data.date, p.locale), venue = p.data.venue?.name ?? "";
  const place = [venue, venue.toLowerCase().includes(p.city.toLowerCase()) ? "" : p.city].filter(Boolean).join(", ");
  // a short blessing of the family heads the screen; a longer one stands in the invitation only
  const blessing = p.blessing?.trim() ?? "", short = blessing.length <= 40 && !blessing.includes("\n") ? blessing : "";
  const fit = fitNames(a, b, p.config.typography);
  return (
    <div className="rgl kk-rgl" style={{ position: "absolute", inset: 0, overflow: "hidden" }}>
      <style>{`
        .kk-rgl, .kk-rgl * { animation: none !important; transition: none !important; }
        .kk-rgl .rgl-stage { --rgl-u: calc(1.0732 * var(--k-u)); height: 100%; min-height: 0; }
      `}</style>
      <Stage>
        <div className="rgl-words">
          <p className="rgl-bless">{short || c.bless}</p>
          <Names fit={fit} and={c.and} />
          {when && <p className="rgl-day">{when.full}</p>}
          {place && Number(fit.vars["--rows"]) <= 2 && <p className="rgl-place">{place}</p>}
        </div>
      </Stage>
    </div>
  );
}

/** The ground of the website's inner sections, its borders and a ruled panel for the text. */
function Frame() {
  return (
    <div aria-hidden style={{ position: "absolute", inset: 0, background: "url(/templates/rangoli/floor.webp) 50% 0 / calc(390 * var(--k-u)) calc(390 * var(--k-u)) repeat, #ead7b4" }}>
      <style>{`
        .k-inner{top:9.5%;bottom:8.5%;left:10%;right:10%;font-size:.94em}
        .k-inner .k-script{overflow-wrap:anywhere}
        .k-rule{flex-shrink:0;margin:0.6em auto}
        .k-root:lang(en) .k-inner{font-size:.89em}
        .k-page:only-of-type .k-inner{font-size:.85em}
        .kf .grid:has(img:nth-child(5)) .photo{height:130px!important}
      `}</style>
      <div style={{ position: "absolute", left: u(20), right: u(20), top: u(48), bottom: u(48), border: `${u(2)} solid #b8862e`, borderRadius: u(22), background: "color-mix(in srgb, var(--w-surface) 82%, transparent)" }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: u(34), background: `url(/templates/rangoli/border.webp) 50% 0 / ${u(390)} ${u(34)} repeat-x` }} />
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: u(34), background: `url(/templates/rangoli/border.webp) 50% 0 / ${u(390)} ${u(34)} repeat-x` }} />
      {(["left", "right"] as const).map((side) => (
        <div key={side} style={{ position: "absolute", top: u(34), [side]: 0, width: u(58), height: u(58), background: "url(/templates/rangoli/corner.webp) 0 0 / 100% 100% no-repeat", scale: side === "right" ? "-1 1" : undefined }} />
      ))}
    </div>
  );
}

function Invocation({ text }: { text: string; groom: string; bride: string }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", flexShrink: 0 }}>
      <img src={`${ART}/bloom.webp`} alt="" style={{ width: "2.8em", height: "2.8em" }} />
      <p className="k-accent k-display" style={{ fontSize: "0.95em", marginTop: "0.3em" }}>{text}</p>
    </div>
  );
}

function Marker() {
  return <img src={`${ART}/bloom.webp`} alt="" style={{ width: "1.5em", height: "1.5em", objectFit: "contain", display: "block" }} />;
}

function Qr({ svg, caption }: { svg: string; caption: ReactNode }) {
  const box: CSSProperties = { background: "#fff", padding: "6%", border: "0.4mm solid #b8862e", borderRadius: "2mm", aspectRatio: "1 / 1" };
  return (
    <>
      <div className="k-qr" style={box} dangerouslySetInnerHTML={{ __html: svg }} />
      {caption}
    </>
  );
}

export const rangoliKankotri: KankotriStyle = {
  match: (c) => c.base === "rangoli" || c.sections.find((s) => s.key === "hero")?.variant === "rangoli",
  Cover,
  Pages: (p) => framedFullPages(p, <Cover {...p} />, { Frame, nameFont: "script" }),
  Frame,
  Invocation,
  Marker,
  Qr,
  Traditional: rangoliTraditional,
};
