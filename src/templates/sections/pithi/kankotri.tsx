import type { CSSProperties, ReactNode } from "react";
import { framedFullPages } from "../../kankotri/framed-full-pages";
import type { KankotriCoverProps, KankotriStyle } from "../extension";
import { dateWords } from "./dates";
import { fitNames } from "./fit";
import { pithiCopy } from "./strings";
import { pithiTraditional } from "./traditional";

/**
 * Pithi Kankotri. The cover is the website's first screen rebuilt for print: the marigold toran and side strings, the flower
 * ring the names stand in, the bowl of pithi and the fallen petals. Inner pages are the same turmeric paper under the toran,
 * with the two marigold strings and the petals along the foot.
 */

/** `n` CSS px of the 559 px wide reference page. */
const u = (n: number) => `calc(${n} * var(--k-u))`;
/** `n` units of the website's 390 x 740 board (1.073 px on the 559 x 794 screen). */
const w = (n: number) => u(Math.round(n * 107.3) / 100);
const ART = "/templates/pithi";
const CSS = `.pthp, .pthp * { font-family: inherit; }`;
const BODY = "var(--w-font-body)";

/* eslint-disable @next/next/no-img-element -- printed by Chromium */

const PAPER = (n: string) => `url(${ART}/paper.webp) 50% 0 / ${n} ${n} repeat, #fdf0c8`;

/** A strip of one repeating picture of the design. */
const Strip = ({ src, tile, style }: { src: string; tile: string; style: CSSProperties }) => <div aria-hidden style={{ position: "absolute", background: `url(${ART}/${src}.webp) 50% 0 / ${tile} repeat`, ...style }} />;

function Cover(p: KankotriCoverProps) {
  const c = pithiCopy(p.locale);
  const [a, b] = p.brideFirst ? [p.bride, p.groom] : [p.groom, p.bride];
  const fit = fitNames(a, b, p.config.typography);
  const when = dateWords(p.data.date, p.locale);
  const venue = p.data.venue?.name ?? "";
  const place = [venue, venue.toLowerCase().includes(p.city.toLowerCase()) ? "" : p.city].filter(Boolean).join(", ");
  const blessing = p.data.blessing?.trim() ?? "";
  const short = blessing.length <= 40 && !blessing.includes("\n") ? blessing : "";
  const scale = p.config.typography?.scale ?? 1;
  const vars = fit.vars as Record<string, string>;
  const size = `min(${w(40 * scale)}, ${w(46)}, calc(${w(196)} / ${vars["--fit"]}), calc(${w(86)} / ${vars["--rows"]}))`;
  const name = (lines: string[]) => lines.map((l, i) => <span key={i} style={{ display: "block", whiteSpace: "nowrap" }}>{l}</span>);
  return (
    <div className="pthp" style={{ position: "absolute", inset: 0, overflow: "hidden", background: PAPER(w(390)), fontFamily: BODY, color: "#3a2408", textAlign: "center" }}>
      <style>{CSS}</style>
      <Strip src="string" tile={`100% ${w(204)}`} style={{ top: w(30), left: w(-2), width: w(34), height: w(408) }} />
      <Strip src="string" tile={`100% ${w(204)}`} style={{ top: w(30), right: w(-2), width: w(34), height: w(346.8) }} />
      <img src={`${ART}/ring-1170.webp`} alt="" aria-hidden style={{ position: "absolute", left: `calc(50% - ${w(182)})`, top: w(44), width: w(364), height: "auto", maxWidth: "none" }} />
      <Strip src="heap-1170" tile={`${w(390)} ${w(110)}`} style={{ bottom: 0, left: 0, right: 0, height: w(110) }} />
      <img src={`${ART}/bowl-960.webp`} alt="" aria-hidden style={{ position: "absolute", left: `calc(50% - ${w(136)})`, bottom: w(26), width: w(272), height: "auto", maxWidth: "none" }} />
      <Strip src="toran" tile={`${w(390)} ${w(44)}`} style={{ top: 0, left: 0, right: 0, height: w(44) }} />
      <div style={{ position: "absolute", left: "50%", transform: "translateX(-50%)", width: w(196), top: w(114), height: w(224), display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", lineHeight: 1.3 }}>
        <div style={{ maxWidth: "84%", fontSize: w(12.5), fontWeight: 700, color: "#2f5d1e" }}>{short || c.bless}</div>
        <div style={{ marginTop: w(5), fontFamily: "var(--w-font-script)", fontSize: size, lineHeight: fit.script === "gu" ? 1.24 : fit.script === "hi" ? 1.34 : 1.14, color: "#9c3d06" }}>
          {name(fit.a)}
          <span style={{ display: "block", fontFamily: BODY, fontSize: w(16), lineHeight: 1.2, color: "#2f5d1e" }}>{c.and}</span>
          {name(fit.b)}
        </div>
        {when && <div style={{ marginTop: w(7), fontWeight: 700, fontSize: w(12.5), lineHeight: 1.3 }}>{when.full}</div>}
        {place && <div style={{ maxWidth: "78%", fontSize: w(12), color: "#6e5224", display: "-webkit-box", WebkitBoxOrient: "vertical", WebkitLineClamp: 2, overflow: "hidden" }}>{place}</div>}
      </div>
    </div>
  );
}

/** Turmeric paper under the toran, with a short marigold string at each side and fallen petals along the foot. */
function Frame() {
  return (
    <div aria-hidden style={{ position: "absolute", inset: 0, background: PAPER(u(419)) }}>
      <style>{`
        .k-inner{inset:8% 10.5% 7%}
        .k-rule{flex-shrink:0;margin:0.5em auto;height:0.3mm;width:34%;background:#b8862b;opacity:1}
        .k-events td{padding-block:0.25em;border-bottom:0.2mm solid rgba(184,134,43,.55)}
        .pth-kname{font-family:var(--w-font-display);color:var(--w-accent);line-height:1.25;font-size:1.8em!important;overflow-wrap:anywhere}
      `}</style>
      <div style={{ position: "absolute", inset: u(14), border: `${u(1.2)} solid #b8862b`, borderRadius: u(10) }} />
      <Strip src="string" tile={`100% ${u(168)}`} style={{ top: u(28), left: u(2), width: u(28), height: u(252) }} />
      <Strip src="string" tile={`100% ${u(168)}`} style={{ top: u(28), right: u(2), width: u(28), height: u(210) }} />
      <Strip src="heap-1170" tile={`${u(195)} ${u(55)}`} style={{ bottom: 0, left: 0, right: 0, height: u(42), backgroundPosition: "50% 100%", backgroundRepeat: "repeat-x" }} />
      <Strip src="toran" tile={`${u(390)} ${u(44)}`} style={{ top: 0, left: 0, right: 0, height: u(44) }} />
    </div>
  );
}

/** A marigold above the invocation. */
function Invocation({ text }: { text: string }) {
  return (
    <>
      <img src={`${ART}/bloom-orange.webp`} alt="" aria-hidden style={{ width: "2em", height: "2em", flexShrink: 0 }} />
      <p className="k-accent" style={{ fontSize: "0.95em", marginTop: "0.25em", fontWeight: 700 }}>{text}</p>
    </>
  );
}

function Marker() {
  return <img src={`${ART}/bloom-yellow.webp`} alt="" aria-hidden style={{ width: "1.3em", height: "1.3em", display: "block" }} />;
}

/** The code on a white card with a gold and marigold line. */
function Qr({ svg, caption }: { svg: string; caption: ReactNode }) {
  return (
    <div>
      <div style={{ background: "#fff", padding: "1.4mm", borderRadius: "1.2mm", boxShadow: "0 0 0 0.3mm #b8862b, 0 0 0 1.1mm #fff8e2, 0 0 0 1.4mm #e9930f", margin: "1.4mm" }}>
        <div className="k-qr" style={{ aspectRatio: "1" }} dangerouslySetInnerHTML={{ __html: svg }} />
      </div>
      {caption}
    </div>
  );
}

export const pithiKankotri: KankotriStyle = {
  match: (c) => c.base === "pithi" || c.sections.find((s) => s.key === "hero")?.variant === "pithi",
  Cover,
  Pages: (p) => framedFullPages(p, <Cover {...p} />, { Frame, nameFont: "display" }),
  Frame,
  Invocation,
  Marker,
  Qr,
  nameClass: "pth-kname",
  Traditional: pithiTraditional,
};
