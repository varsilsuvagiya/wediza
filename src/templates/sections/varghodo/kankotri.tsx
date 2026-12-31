import type { CSSProperties, ReactNode } from "react";
import { siteStrings } from "../../engine/strings";
import { framedFullPages } from "../../kankotri/framed-full-pages";
import type { KankotriCoverProps, KankotriStyle } from "../extension";
import { dateWords } from "./dates";
import { fitNames } from "./fit";
import { varghodoCopy } from "./strings";
import { varghodoTraditional } from "./traditional";

/**
 * Varghodo Kankotri. The cover is the website's first screen rebuilt for print: the night sky, the gateway arch, the two
 * lanterns, the names, and the procession walking on the road. Inner pages are the same night under a marigold toran,
 * over the road, inside a fine gold line.
 */

/** `n` CSS px of the 559 px wide reference page. */
const u = (n: number) => `calc(${n} * var(--k-u))`;
/** `n` units of the website's 390 x 740 board (1.073 px on the 559 x 794 screen). */
const w = (n: number) => u(Math.round(n * 107.3) / 100);
const ART = "/templates/varghodo";
const CSS = `.vgdp, .vgdp * { font-family: inherit; }`;
const BODY = "var(--w-font-body)";

/* eslint-disable @next/next/no-img-element -- printed by Chromium */
const Img = ({ src, style }: { src: string; style: CSSProperties }) => <img src={`${ART}/${src}.webp`} alt="" aria-hidden style={{ position: "absolute", display: "block", height: "auto", maxWidth: "none", ...style }} />;

const NIGHT = (n: string) => `url(${ART}/night.webp) 50% 0 / ${n} ${n} repeat, #121a44`;

function Cover(p: KankotriCoverProps) {
  const c = varghodoCopy(p.locale);
  const [a, b] = p.brideFirst ? [p.bride, p.groom] : [p.groom, p.bride];
  const fit = fitNames(a, b, p.config.typography);
  const when = dateWords(p.data.date, p.locale);
  const venue = p.data.venue?.name ?? "";
  const place = [venue, venue.toLowerCase().includes(p.city.toLowerCase()) ? "" : p.city].filter(Boolean).join(", ");
  const blessing = p.data.blessing?.trim() ?? "";
  const short = blessing.length <= 40 && !blessing.includes("\n") ? blessing : "";
  const scale = p.config.typography?.scale ?? 1;
  const vars = fit.vars as Record<string, string>;
  const size = `min(${w(54 * scale)}, ${w(62)}, calc(${w(264)} / ${vars["--fit"]}), calc(${w(150)} / ${vars["--rows"]}))`;
  const name = (lines: string[]) => lines.map((l, i) => <span key={i} style={{ display: "block", whiteSpace: "nowrap" }}>{l}</span>);
  // the procession on its own 390 wide board, feet on the road
  const walker = (src: string, left: number, bottom: number, width: number) => <Img src={src} style={{ left: `calc(50% + ${w(left - 195)})`, bottom: w(bottom), width: w(width) }} />;
  return (
    <div className="vgdp" style={{ position: "absolute", inset: 0, overflow: "hidden", background: NIGHT(w(390)), fontFamily: BODY, color: "#fbeed4", textAlign: "center" }}>
      <style>{CSS}</style>
      <div aria-hidden style={{ position: "absolute", left: 0, right: 0, top: 0, height: w(130), background: `url(${ART}/arch-1170.webp) 50% 0 / ${w(390)} 100% repeat-x` }} />
      <Img src="lantern" style={{ top: w(70), width: w(44), left: `calc(50% - ${w(188)})` }} />
      <Img src="lantern" style={{ top: w(70), width: w(44), right: `calc(50% - ${w(188)})` }} />
      <div aria-hidden style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: w(84), background: `url(${ART}/border-1170.webp) 50% 100% / ${w(327.6)} 100% repeat-x` }} />
      {walker("bearer-270", 2, 63, 62)}
      {walker("shehnai-360", 50, 63, 82)}
      {walker("dholi-360", 108, 63, 84)}
      {walker("ghodi-780", 178, 61, 208)}
      <div style={{ position: "absolute", left: "50%", transform: "translateX(-50%)", width: w(264), top: w(128), bottom: w(312), display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", lineHeight: 1.35 }}>
        <div style={{ fontSize: w(16), fontWeight: 600, color: "#ff9d7d" }}>{short || c.bless}</div>
        <div style={{ marginTop: w(3), fontSize: w(13), fontStyle: "italic", color: "#cdc6e6" }}>{siteStrings(p.locale).withFamilies}</div>
        <div style={{ marginTop: w(8), fontFamily: "var(--w-font-script)", fontSize: size, lineHeight: fit.script === "gu" ? 1.22 : fit.script === "hi" ? 1.32 : 1.1, color: "#f2c45a" }}>
          {name(fit.a)}
          <span style={{ display: "block", margin: `${w(2)} 0`, fontFamily: BODY, fontSize: w(20), lineHeight: 1.2, color: "#ff9d7d" }}>{c.and}</span>
          {name(fit.b)}
        </div>
        <img src={`${ART}/divider.webp`} alt="" aria-hidden style={{ width: w(130), height: "auto", margin: `${w(6)} 0 ${w(4)}`, flex: "none" }} />
        {when && <div style={{ fontFamily: "var(--w-font-display)", fontWeight: 600, fontSize: w(17), lineHeight: 1.3 }}>{when.full}</div>}
        {place && <div style={{ fontSize: w(14), color: "#cdc6e6", display: "-webkit-box", WebkitBoxOrient: "vertical", WebkitLineClamp: 2, overflow: "hidden" }}>{place}</div>}
      </div>
    </div>
  );
}

/** The night sky inside a fine gold line, the marigold toran across the head and the road along the foot. */
function Frame() {
  return (
    <div aria-hidden style={{ position: "absolute", inset: 0, background: NIGHT(u(419)) }}>
      <style>{`
        .k-inner{inset:6% 9% 5%}
        .k-rule{flex-shrink:0;margin:0.5em auto;height:0.3mm;width:34%;background:#c99a43;opacity:1}
        .k-events td{padding-block:0.25em;border-bottom:0.2mm solid rgba(201,154,67,.45)}
        .vgd-kname{font-family:var(--w-font-display);color:var(--w-accent);line-height:1.25;font-size:1.9em!important;overflow-wrap:anywhere}
      `}</style>
      <div style={{ position: "absolute", inset: u(14), border: `${u(1.4)} solid #c99a43`, borderRadius: u(6) }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: u(40), background: `url(${ART}/toran.webp) 50% 0 / ${u(390)} ${u(40)} repeat-x` }} />
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: u(28), background: `url(${ART}/border-1170.webp) 50% 100% / ${u(110)} 100% repeat-x` }} />
    </div>
  );
}

/** A lit diya above the invocation. */
function Invocation({ text }: { text: string }) {
  return (
    <>
      <img src={`${ART}/ev-diya-264.webp`} alt="" aria-hidden style={{ width: "1.9em", height: "1.9em", objectFit: "contain", flexShrink: 0 }} />
      <p className="k-accent" style={{ fontSize: "0.95em", marginTop: "0.2em", fontWeight: 600 }}>{text}</p>
    </>
  );
}

function Marker() {
  return <span aria-hidden style={{ display: "block", width: "0.65em", height: "0.65em", transform: "rotate(45deg)", background: "#f2c45a", boxShadow: "0 0 0 0.18em #121a44, 0 0 0 0.3em #ff9d7d", margin: "0.4em 0.3em" }} />;
}

/** The code on a white card with the website's double gold line. */
function Qr({ svg, caption }: { svg: string; caption: ReactNode }) {
  return (
    <div>
      <div style={{ background: "#fff", padding: "1.4mm", borderRadius: "1.2mm", boxShadow: "0 0 0 0.3mm #c99a43, 0 0 0 1.1mm #1b2457, 0 0 0 1.4mm #c99a43", margin: "1.4mm" }}>
        <div className="k-qr" style={{ aspectRatio: "1" }} dangerouslySetInnerHTML={{ __html: svg }} />
      </div>
      {caption}
    </div>
  );
}

export const varghodoKankotri: KankotriStyle = {
  match: (c) => c.base === "varghodo" || c.sections.find((s) => s.key === "hero")?.variant === "varghodo",
  Cover,
  Pages: (p) => framedFullPages(p, <Cover {...p} />, { Frame, nameFont: "display" }),
  Frame,
  Invocation,
  Marker,
  Qr,
  nameClass: "vgd-kname",
  Traditional: varghodoTraditional,
};
