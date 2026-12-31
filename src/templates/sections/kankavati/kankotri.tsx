import type { CSSProperties, ReactNode } from "react";
import { siteStrings } from "../../engine/strings";
import { framedFullPages } from "../../kankotri/framed-full-pages";
import type { KankotriCoverProps, KankotriStyle } from "../extension";
import { dateWords } from "./dates";
import { fitNames } from "./fit";
import { kankavatiCopy } from "./strings";
import { kankavatiTraditional } from "./traditional";

/**
 * Kankavati Kankotri. The cover is the website's first screen rebuilt for print: the cream letter with its kumkum and brass
 * border and gold corners, lying on the red cloth, the chandlo mark, the names, and the puja thali over its foot.
 * Inner pages are the same letter: cream paper, double border, corners and the tied thread across the head.
 */

/** `n` CSS px of the 559 px wide reference page. */
const u = (n: number) => `calc(${n} * var(--k-u))`;
/** `n` units of the website's 390 x 740 letter board (1.073 px on the 559 x 794 screen). */
const w = (n: number) => u(Math.round(n * 107.3) / 100);
const ART = "/templates/kankavati";
const CSS = `.kkvp, .kkvp * { font-family: inherit; }`;
const DISPLAY = "var(--w-font-display)";
const BODY = "var(--w-font-body)";
const SCRIPT = "var(--w-font-script)";

/* eslint-disable @next/next/no-img-element -- printed by Chromium */
const Img = ({ src, style }: { src: string; style: CSSProperties }) => <img src={`${ART}/${src}.webp`} alt="" aria-hidden style={{ position: "absolute", display: "block", height: "auto", maxWidth: "none", ...style }} />;

function Corners({ size, at }: { size: string; at: string }) {
  return (
    <>
      <Img src="corner" style={{ width: size, left: at, top: at }} />
      <Img src="corner" style={{ width: size, right: at, top: at, transform: "scaleX(-1)" }} />
      <Img src="corner" style={{ width: size, left: at, bottom: at, transform: "scaleY(-1)" }} />
      <Img src="corner" style={{ width: size, right: at, bottom: at, transform: "scale(-1)" }} />
    </>
  );
}

const PAPER: CSSProperties = { background: `url(${ART}/paper.webp) 50% 0 / calc(419 * var(--k-u)) calc(419 * var(--k-u)) repeat, #f8efd9` };

function Cover(p: KankotriCoverProps) {
  const c = kankavatiCopy(p.locale);
  const [a, b] = p.brideFirst ? [p.bride, p.groom] : [p.groom, p.bride];
  const fit = fitNames(a, b, p.config.typography);
  const when = dateWords(p.data.date, p.locale);
  const venue = p.data.venue?.name ?? "";
  const place = [venue, venue.toLowerCase().includes(p.city.toLowerCase()) ? "" : p.city].filter(Boolean).join(", ");
  const blessing = p.data.blessing?.trim() ?? "";
  const short = blessing.length <= 40 && !blessing.includes("\n") ? blessing : "";
  const scale = p.config.typography?.scale ?? 1;
  const vars = fit.vars as Record<string, string>;
  const size = `min(${w(62 * scale)}, ${w(72)}, calc(${w(264)} / ${vars["--fit"]}), calc(${w(188)} / ${vars["--rows"]}))`;
  const nameLine: CSSProperties = { display: "block", whiteSpace: "nowrap" };
  const name = (lines: string[]) => lines.map((l, i) => <span key={i} style={nameLine}>{l}</span>);
  return (
    <div className="kkvp" style={{ position: "absolute", inset: 0, overflow: "hidden", background: `url(${ART}/cloth.webp) 50% 0 / ${u(240)} ${u(240)} repeat, #7d1a14`, fontFamily: BODY, color: "#3a140f", textAlign: "center" }}>
      <style>{CSS}</style>
      <div style={{ position: "absolute", left: `calc(50% - ${w(173)})`, width: w(346), top: w(22), bottom: w(96), ...PAPER, borderRadius: w(6), boxShadow: `inset 0 0 0 ${w(9)} #a02018, inset 0 0 0 ${w(12)} #d8ad4a, 0 ${u(24)} ${u(50)} ${u(-20)} rgba(30,0,0,.75)` }}>
        <Corners size={w(76)} at={w(14)} />
        <Img src="chandlo" style={{ left: "50%", top: w(28), width: w(64), transform: "translateX(-50%)" }} />
        <div style={{ position: "absolute", left: "50%", transform: "translateX(-50%)", width: w(264), top: w(96), bottom: w(96), display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", lineHeight: 1.35 }}>
          <div style={{ fontSize: w(16), fontWeight: 600, color: "#85500a" }}>{short || c.bless}</div>
          <div style={{ marginTop: w(4), fontSize: w(13), fontStyle: "italic", color: "#6f463b" }}>{siteStrings(p.locale).withFamilies}</div>
          <div style={{ marginTop: w(10), fontFamily: SCRIPT, fontSize: size, lineHeight: fit.script === "gu" ? 1.2 : fit.script === "hi" ? 1.32 : 1.04, color: "#a02018" }}>
            {name(fit.a)}
            <span style={{ display: "block", margin: `${w(3)} 0`, fontFamily: BODY, fontSize: w(24), lineHeight: 1.2, color: "#85500a" }}>{c.and}</span>
            {name(fit.b)}
          </div>
          <img src={`${ART}/divider.webp`} alt="" aria-hidden style={{ width: w(140), height: "auto", margin: `${w(8)} 0 ${w(6)}`, flex: "none" }} />
          {when && <div style={{ fontFamily: DISPLAY, fontWeight: 600, fontSize: w(17), lineHeight: 1.3 }}>{when.full}</div>}
          {place && <div style={{ fontSize: w(14), color: "#6f463b", display: "-webkit-box", WebkitBoxOrient: "vertical", WebkitLineClamp: 2, overflow: "hidden" }}>{place}</div>}
        </div>
      </div>
      <Img src="thali-960" style={{ left: `calc(50% - ${w(150)})`, width: w(300), bottom: w(-6) }} />
    </div>
  );
}

/** The letter's paper with its border and corners; the tied thread lies across the head. */
function Frame() {
  return (
    <div aria-hidden style={{ position: "absolute", inset: 0, ...PAPER, boxShadow: `inset 0 0 0 ${u(12)} #a02018, inset 0 0 0 ${u(16)} #d8ad4a` }}>
      <style>{`
        .k-inner{inset:7% 9.5% 6%}
        .k-rule{flex-shrink:0;margin:0.5em auto;height:0.3mm;width:34%;background:#bd9034;opacity:1}
        .k-events td{border-bottom:0.2mm solid rgba(189,144,52,.6)}
        .kkv-kname{font-family:var(--w-font-script);color:var(--w-accent);line-height:1.2;font-size:2.2em!important;overflow-wrap:anywhere}
        .k-root:not(:lang(en)) .kkv-kname{font-size:1.9em!important}
      `}</style>
      <div style={{ position: "absolute", left: u(16), right: u(16), top: u(20), height: u(36), background: `url(${ART}/thread.webp) 50% 0 / ${u(351)} ${u(36)} repeat-x` }} />
      <Img src="corner" style={{ width: u(38), left: u(17), bottom: u(17), transform: "scaleY(-1)" }} />
      <Img src="corner" style={{ width: u(38), right: u(17), bottom: u(17), transform: "scale(-1)" }} />
    </div>
  );
}

/** The kumkum chandlo with rice that marks the head of the letter. */
function Invocation({ text }: { text: string }) {
  return (
    <>
      <img src={`${ART}/chandlo.webp`} alt="" aria-hidden style={{ width: "2em", height: "2em", flexShrink: 0 }} />
      <p className="k-accent" style={{ fontSize: "0.95em", marginTop: "0.3em", fontWeight: 600 }}>{text}</p>
    </>
  );
}

function Marker() {
  return <span aria-hidden style={{ display: "block", width: "0.7em", height: "0.7em", borderRadius: "50%", background: "#a02018", boxShadow: "0 0 0 0.18em #f8efd9, 0 0 0 0.3em #bd9034", margin: "0.35em 0.3em" }} />;
}

/** The code on a cream card with the double gold line of the website's cards. */
function Qr({ svg, caption }: { svg: string; caption: ReactNode }) {
  return (
    <div>
      <div style={{ background: "#fff", padding: "1.4mm", borderRadius: "1.2mm", boxShadow: "0 0 0 0.3mm #bd9034, 0 0 0 1.1mm #fffaea, 0 0 0 1.4mm #bd9034", margin: "1.4mm" }}>
        <div className="k-qr" style={{ aspectRatio: "1" }} dangerouslySetInnerHTML={{ __html: svg }} />
      </div>
      {caption}
    </div>
  );
}

export const kankavatiKankotri: KankotriStyle = {
  match: (c) => c.base === "kankavati" || c.sections.find((s) => s.key === "hero")?.variant === "kankavati",
  Cover,
  Pages: (p) => framedFullPages(p, <Cover {...p} />, { Frame, nameFont: "script" }),
  Frame,
  Invocation,
  Marker,
  Qr,
  nameClass: "kkv-kname",
  Traditional: kankavatiTraditional,
};
