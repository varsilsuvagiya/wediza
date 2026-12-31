import type { CSSProperties, ReactNode } from "react";
import { framedFullPages } from "../../kankotri/framed-full-pages";
import type { KankotriCoverProps, KankotriStyle } from "../extension";
import { dateWords } from "./dates";
import { fitNames } from "./fit";
import { bloom, corner, edge, hands, mandala } from "./henna";
import { mehndiCopy } from "./strings";
import { mehndiTraditional } from "./traditional";

/**
 * Mehndi Kankotri. The cover is the website's first screen rebuilt for print, the henna already drawn: cream paper, paisleys
 * in the corners, vines down the sides, the names in the medallion and the two palms (each hiding the partner's initial).
 * Inner pages are the same paper with the henna paisleys in all four corners.
 */

/** `n` CSS px of the 559 px wide reference page. */
const u = (n: number) => `calc(${n} * var(--k-u))`;
/** `n` units of the website's 390 x 740 board (1.073 px on the 559 x 794 screen). */
const w = (n: number) => u(Math.round(n * 107.3) / 100);
const ART = "/templates/mehndi";
const CSS = `.mhdp, .mhdp * { font-family: inherit; } .mhdp .mhd-initial { font-family: var(--w-font-display); }`;
const BODY = "var(--w-font-body)";

const Henna = ({ box, art, style, fit }: { box: string; art: string; style: CSSProperties; fit?: string }) => (
  <svg viewBox={box} preserveAspectRatio={fit} aria-hidden focusable="false" style={{ position: "absolute", display: "block", overflow: "visible", ...style }} dangerouslySetInnerHTML={{ __html: art }} />
);

const PAPER = (n: string) => `url(${ART}/paper.webp) 50% 0 / ${n} ${n} repeat, #fbf1dc`;
const initial = (name: string): string => Array.from(new Intl.Segmenter().segment(name.trim()), (s) => s.segment)[0] ?? "";

function Cover(p: KankotriCoverProps) {
  const c = mehndiCopy(p.locale);
  const [a, b] = p.brideFirst ? [p.bride, p.groom] : [p.groom, p.bride];
  const fit = fitNames(a, b, p.config.typography);
  const when = dateWords(p.data.date, p.locale);
  const venue = p.data.venue?.name ?? "";
  const place = [venue, venue.toLowerCase().includes(p.city.toLowerCase()) ? "" : p.city].filter(Boolean).join(", ");
  const blessing = p.data.blessing?.trim() ?? "";
  const short = blessing.length <= 40 && !blessing.includes("\n") ? blessing : "";
  const scale = p.config.typography?.scale ?? 1;
  const vars = fit.vars as Record<string, string>;
  const size = `min(${w(46 * scale)}, ${w(52)}, calc(${w(200)} / ${vars["--fit"]}), calc(${w(92)} / ${vars["--rows"]}))`;
  const name = (lines: string[]) => lines.map((l, i) => <span key={i} style={{ display: "block", whiteSpace: "nowrap" }}>{l}</span>);
  const side: CSSProperties = { top: w(92), width: w(22), height: `calc(100% - ${w(92)})`, overflow: "hidden" };
  return (
    <div className="mhdp" style={{ position: "absolute", inset: 0, overflow: "hidden", background: PAPER(w(390)), fontFamily: BODY, color: "#331a10", textAlign: "center" }}>
      <style>{CSS}</style>
      <Henna box="0 0 40 1600" fit="xMidYMin slice" art={edge()} style={{ ...side, left: w(-3) }} />
      <Henna box="0 0 40 1600" fit="xMidYMin slice" art={edge()} style={{ ...side, right: w(-3), transform: "scaleX(-1)" }} />
      <Henna box="0 0 110 110" art={corner()} style={{ top: 0, left: 0, width: w(96), height: w(96) }} />
      <Henna box="0 0 110 110" art={corner()} style={{ top: 0, right: 0, width: w(96), height: w(96), transform: "scaleX(-1)" }} />
      <Henna box="0 0 390 390" art={mandala()} style={{ left: `calc(50% - ${w(195)})`, top: w(100), width: w(390), height: w(390), transform: "scale(.92)" }} />
      <Henna box="0 0 390 240" art={hands(initial(b), initial(a))} style={{ left: `calc(50% - ${w(195)})`, bottom: 0, width: w(390), height: w(240) }} />
      <div style={{ position: "absolute", left: "50%", transform: "translateX(-50%)", width: w(200), top: w(170), height: w(250), display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", lineHeight: 1.3 }}>
        <div style={{ maxWidth: "80%", fontSize: w(13), fontWeight: 600, color: "#4a5f1e" }}>{short || c.bless}</div>
        <div style={{ marginTop: w(6), fontFamily: "var(--w-font-script)", fontSize: size, lineHeight: fit.script === "gu" ? 1.22 : fit.script === "hi" ? 1.32 : 1.08, color: "#7a2e14" }}>
          {name(fit.a)}
          <span style={{ display: "block", fontFamily: BODY, fontSize: w(17), lineHeight: 1.2, color: "#4a5f1e" }}>{c.and}</span>
          {name(fit.b)}
        </div>
        {when && <div style={{ marginTop: w(8), fontFamily: "var(--w-font-display)", fontWeight: 600, fontSize: w(13.5), lineHeight: 1.3 }}>{when.full}</div>}
        {place && <div style={{ maxWidth: "68%", fontSize: w(12), color: "#6d4a3a", display: "-webkit-box", WebkitBoxOrient: "vertical", WebkitLineClamp: 2, overflow: "hidden" }}>{place}</div>}
      </div>
    </div>
  );
}

/** Henna paisleys in the four corners of the cream paper, inside a fine gold line. */
function Frame() {
  const at: CSSProperties[] = [{ top: 0, left: 0 }, { top: 0, right: 0, transform: "scaleX(-1)" }, { bottom: 0, left: 0, transform: "scaleY(-1)" }, { bottom: 0, right: 0, transform: "scale(-1)" }];
  return (
    <div aria-hidden style={{ position: "absolute", inset: 0, background: PAPER(u(419)) }}>
      <style>{`
        .k-inner{inset:8.5% 11% 7%}
        .k-rule{flex-shrink:0;margin:0.5em auto;height:0.3mm;width:34%;background:#b8872f;opacity:1}
        .k-events td{padding-block:0.25em;border-bottom:0.2mm solid rgba(184,135,47,.5)}
        .mhd-kname{font-family:var(--w-font-display);color:var(--w-accent);line-height:1.25;font-size:1.9em!important;overflow-wrap:anywhere}
      `}</style>
      <div style={{ position: "absolute", inset: u(14), border: `${u(0.8)} solid rgba(184,135,47,.65)`, borderRadius: u(8) }} />
      {at.map((s, i) => (
        <Henna key={i} box="0 0 110 110" art={corner()} style={{ width: u(70), height: u(70), ...s }} />
      ))}
    </div>
  );
}

/** The henna flower that marks a ceremony, above the invocation. */
function Invocation({ text }: { text: string }) {
  return (
    <>
      <svg viewBox="0 0 64 64" aria-hidden style={{ width: "2.2em", height: "2.2em", display: "block", flexShrink: 0 }} dangerouslySetInnerHTML={{ __html: bloom() }} />
      <p className="k-accent" style={{ fontSize: "0.95em", marginTop: "0.25em", fontWeight: 600 }}>{text}</p>
    </>
  );
}

function Marker() {
  return <svg viewBox="0 0 64 64" aria-hidden style={{ width: "1.3em", height: "1.3em", display: "block" }} dangerouslySetInnerHTML={{ __html: bloom() }} />;
}

/** The code on a white card with a double gold line. */
function Qr({ svg, caption }: { svg: string; caption: ReactNode }) {
  return (
    <div>
      <div style={{ background: "#fff", padding: "1.4mm", borderRadius: "1.2mm", boxShadow: "0 0 0 0.3mm #b8872f, 0 0 0 1.1mm #fffaec, 0 0 0 1.4mm #7a2e14", margin: "1.4mm" }}>
        <div className="k-qr" style={{ aspectRatio: "1" }} dangerouslySetInnerHTML={{ __html: svg }} />
      </div>
      {caption}
    </div>
  );
}

export const mehndiKankotri: KankotriStyle = {
  match: (c) => c.base === "mehndi" || c.sections.find((s) => s.key === "hero")?.variant === "mehndi",
  Cover,
  Pages: (p) => framedFullPages(p, <Cover {...p} />, { Frame, nameFont: "display" }),
  Frame,
  Invocation,
  Marker,
  Qr,
  nameClass: "mhd-kname",
  Traditional: mehndiTraditional,
};
