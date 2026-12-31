import type { CSSProperties, ReactNode } from "react";
import { framedFullPages } from "../../kankotri/framed-full-pages";
import { kamalTraditional } from "./traditional";
import type { KankotriCoverProps, KankotriStyle } from "../extension";
import { dateWords } from "./dates";
import { fitNames } from "./fit";
import { Names, Stage } from "./parts";
import { kamalCopy } from "./strings";

/**
 * Kamal Kankotri: the cream paper, the lotus garland and the far bank of the pond. The cover is the first screen: the dark water with the open lotus on its pads and the names above it.
 * The website's own stylesheet is global, so the cover reuses its stage and only sets the board unit for the page.
 */

/** `n` CSS px of the 559 px wide reference page, scaled to the real page. */
const u = (n: number) => `calc(${n} * var(--k-u))`;
const ART = "/templates/kamal";

/* eslint-disable @next/next/no-img-element -- printed by Chromium */
function Cover(p: KankotriCoverProps) {
  const c = kamalCopy(p.locale);
  const [a, b] = p.brideFirst ? [p.bride, p.groom] : [p.groom, p.bride];
  const when = dateWords(p.data.date, p.locale), venue = p.data.venue?.name ?? "";
  const place = [venue, venue.toLowerCase().includes(p.city.toLowerCase()) ? "" : p.city].filter(Boolean).join(", ");
  // a short blessing of the family heads the screen; a longer one stands in the invitation only
  const blessing = p.blessing?.trim() ?? "", short = blessing.length <= 40 && !blessing.includes("\n") ? blessing : "";
  const fit = fitNames(a, b, p.config.typography);
  return (
    <div className="kml kk-kml" style={{ position: "absolute", inset: 0, overflow: "hidden" }}>
      <style>{`
        .kk-kml, .kk-kml * { animation: none !important; transition: none !important; }
        .kk-kml .kml-stage { --kml-u: calc(1.0732 * var(--k-u)); height: 100%; min-height: 0; }
      `}</style>
      <Stage>
        <div className="kml-words">
          <p className="kml-bless">{short || c.bless}</p>
          <Names fit={fit} and={c.and} />
          {when && <p className="kml-day">{when.full}</p>}
          {place && <p className="kml-place">{place}</p>}
        </div>
      </Stage>
    </div>
  );
}

/** The ground of the website's inner sections, its borders and a ruled panel for the text. */
function Frame() {
  return (
    <div aria-hidden style={{ position: "absolute", inset: 0, background: "url(/templates/kamal/paper.webp) 50% 0 / calc(390 * var(--k-u)) calc(390 * var(--k-u)) repeat, var(--w-bg)" }}>
      <style>{`
        .k-inner{top:9.5%;bottom:12%;left:10%;right:10%;font-size:.94em}
        .k-inner .k-script{overflow-wrap:anywhere}
        .k-rule{flex-shrink:0;margin:0.6em auto}
        .k-root:lang(en) .k-inner{font-size:.89em}
        .k-page:only-of-type .k-inner{font-size:.85em}
        .kf .grid:has(img:nth-child(5)) .photo{height:118px!important}
      `}</style>
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: u(46), background: `url(/templates/kamal/garland.webp) 50% 0 / ${u(300)} ${u(46)} repeat-x` }} />
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: u(72), background: `url(/templates/kamal/shore-1170.webp) 50% 100% / ${u(216)} ${u(72)} repeat-x` }} />
      <div style={{ position: "absolute", left: u(20), right: u(20), top: u(52), bottom: u(78), border: `${u(1)} solid #c9a24a`, borderRadius: u(22), boxShadow: `inset 0 0 0 ${u(4)} var(--w-surface), inset 0 0 0 ${u(5)} #c9a24a`, background: "color-mix(in srgb, var(--w-surface) 75%, transparent)" }} />
    </div>
  );
}

function Invocation({ text }: { text: string; groom: string; bride: string }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", flexShrink: 0 }}>
      <img src={`${ART}/bloom.webp`} alt="" style={{ width: "3.6em", height: "auto" }} />
      <p className="k-accent k-display" style={{ fontSize: "0.95em", marginTop: "0.3em" }}>{text}</p>
    </div>
  );
}

function Marker() {
  return <img src={`${ART}/bloom.webp`} alt="" style={{ width: "1.5em", height: "1.5em", objectFit: "contain", display: "block" }} />;
}

function Qr({ svg, caption }: { svg: string; caption: ReactNode }) {
  const box: CSSProperties = { background: "#fff", padding: "6%", border: "0.4mm solid #c9a24a", borderRadius: "2mm", aspectRatio: "1 / 1" };
  return (
    <>
      <div className="k-qr" style={box} dangerouslySetInnerHTML={{ __html: svg }} />
      {caption}
    </>
  );
}

export const kamalKankotri: KankotriStyle = {
  match: (c) => c.base === "kamal" || c.sections.find((s) => s.key === "hero")?.variant === "kamal",
  Cover,
  Pages: (p) => framedFullPages(p, <Cover {...p} />, { Frame, nameFont: "script" }),
  Frame,
  Invocation,
  Marker,
  Qr,
  Traditional: kamalTraditional,
};
