import type { CSSProperties, ReactNode } from "react";
import { tr } from "../../engine/style";
import { framedFullPages } from "../../kankotri/framed-full-pages";
import type { KankotriCoverProps, KankotriStyle } from "../extension";
import { GAJA_ART } from "./art";
import { gajaTraditional } from "./traditional";
import { dateWords } from "./dates";
import { fitNames } from "./fit";
import { gajaCopy } from "./strings";

/**
 * Gaja Kankotri. The cover is the website's first screen rebuilt for print: brocade paper, the canopy, the red carpet, the two
 * elephants with raised trunks holding the garland arch, and the names inside it. Inner pages keep the paper, canopy and carpet.
 */

/* eslint-disable @next/next/no-img-element -- printed by Chromium */
/** `n` CSS px of the 559 px wide reference page, scaled to the real page. */
const u = (n: number) => `calc(${n} * var(--k-u))`;
/** `n` px of the website's 390 x 740 board (1.073 px of the reference page, as on a 559 x 794 screen). */
const b = (n: number) => u(Math.round(n * 1.0729 * 100) / 100);
const img = (name: string) => `${GAJA_ART}/${name}.webp`;
const block: CSSProperties = { display: "block", width: "100%", height: "auto", maxWidth: "none" };

/** One elephant with its trunk raised (the last of the eight drawings). `right` faces the other way. */
function Elephant({ right }: { right?: boolean }) {
  return (
    <span aria-hidden style={{ position: "absolute", [right ? "right" : "left"]: b(-6), bottom: b(30), width: b(187.2), aspectRatio: "260 / 280", transform: right ? "scaleX(-1)" : undefined }}>
      <img src={img("body-780")} alt="" style={block} />
      <span style={{ position: "absolute", top: 0, left: "53.846%", width: "46.154%", height: "100%", overflow: "hidden" }}>
        <img src={img("trunks-1920")} alt="" style={{ display: "block", width: "800%", height: "100%", maxWidth: "none", transform: "translateX(-87.5%)" }} />
      </span>
    </span>
  );
}

function Cover(p: KankotriCoverProps) {
  const c = gajaCopy(p.locale);
  const [a, z] = p.brideFirst ? [p.bride, p.groom] : [p.groom, p.bride];
  const fit = fitNames(a, z, p.config.typography);
  const scale = p.config.typography?.scale ?? 1;
  const size = Math.max(12, Math.min(46 * scale, 52, 256 / Number(fit.vars["--fit"]), 122 / Number(fit.vars["--rows"])));
  const venue = p.data.venue?.name ?? "", city = tr(p.data.city, p.locale) || p.city;
  const place = [venue, venue.toLowerCase().includes(city.toLowerCase()) ? "" : city].filter(Boolean).join(", ");
  const blessing = p.data.blessing?.trim() ?? "";
  const bless = blessing && blessing.length <= 40 && !blessing.includes("\n") ? blessing : c.bless;
  const when = dateWords(p.data.date, p.locale)?.date ?? p.date;
  const name = (lines: string[]) => lines.map((l, i) => <span key={i} style={{ display: "block" }}>{l}</span>);
  return (
    <div className="gjak" style={{ position: "absolute", inset: 0, overflow: "hidden", color: "var(--w-text)", fontFamily: "var(--w-font-body)", background: `url(${img("paper")}) 50% 0 / ${b(390)} ${b(390)} repeat, #fbf3e2` }}>
      <style>{`.gjak * { font-family: inherit; } .gjak h1, .gjak p { flex: none; }`}</style>
      <div aria-hidden style={{ position: "absolute", top: 0, left: 0, right: 0, height: b(60), background: `url(${img("canopy")}) 50% 0 / ${b(390)} ${b(60)} repeat-x` }} />
      <div aria-hidden style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: b(48), background: `url(${img("carpet")}) 50% 0 / ${b(390)} ${b(48)} repeat-x, linear-gradient(#7c0820, #5e0618)` }} />
      <div style={{ position: "absolute", left: `calc(50% - ${b(195)})`, bottom: 0, width: b(390), height: b(740) }}>
        <img aria-hidden src={img("garland-tall-600")} alt="" style={{ ...block, position: "absolute", left: 0, top: b(125), width: b(200) }} />
        <img aria-hidden src={img("garland-tall-600")} alt="" style={{ ...block, position: "absolute", right: 0, top: b(125), width: b(200), transform: "scaleX(-1)" }} />
        <img aria-hidden src={img("knot")} alt="" style={{ ...block, position: "absolute", left: `calc(50% - ${b(30)})`, top: b(132), width: b(60) }} />
        <Elephant />
        <Elephant right />
        <div style={{ position: "absolute", left: b(64), width: b(262), top: b(232), height: b(250), display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", textAlign: "center", lineHeight: 1.3 }}>
          <p style={{ margin: 0, maxWidth: "86%", fontSize: b(13), fontWeight: 700, color: "var(--w-accent2)" }}>{bless}</p>
          <h1 style={{ margin: `${b(6)} 0 0`, fontFamily: "var(--w-font-script)", fontWeight: 400, fontSize: b(size), lineHeight: fit.script === "gu" ? 1.26 : fit.script === "hi" ? 1.34 : 1.16, color: "var(--w-accent)", whiteSpace: "nowrap" }}>
            {name(fit.a)}
            <span style={{ display: "block", fontFamily: "var(--w-font-body)", fontSize: b(17), lineHeight: 1.2, color: "var(--w-accent2)" }}>{c.and}</span>
            {name(fit.b)}
          </h1>
          {when && <p style={{ margin: `${b(8)} 0 0`, fontWeight: 700, fontSize: b(14) }}>{when}</p>}
          {place && <p style={{ margin: 0, maxWidth: "92%", fontSize: b(12.5), color: "var(--w-muted)", display: "-webkit-box", WebkitBoxOrient: "vertical", WebkitLineClamp: 2, overflow: "hidden" }}>{place}</p>}
        </div>
      </div>
    </div>
  );
}

/** Brocade paper under the canopy, the red carpet at the foot and a fine gold line at the sides. */
function Frame() {
  return (
    <div aria-hidden style={{ position: "absolute", inset: 0, overflow: "hidden", background: `url(${img("paper")}) 50% 0 / ${u(390)} ${u(390)} repeat, #fbf3e2` }}>
      <style>{`
        .kf .grid:has(img:nth-child(3)) .photo{height:156px!important}
        .k-inner{inset:7.6% 7.5% 6.4%}
        .k-events td{border-bottom:0.2mm solid rgba(184,134,43,.55)}
        .gjak-name{font-family:var(--w-font-script);font-weight:400;font-size:1.85em!important;line-height:1.25;color:var(--w-accent)}
      `}</style>
      <div style={{ position: "absolute", left: u(14), right: u(14), top: u(30), bottom: u(30), border: `${u(1.2)} solid #b8862b` }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: u(52), background: `url(${img("canopy")}) 50% 0 / ${u(338)} ${u(52)} repeat-x` }} />
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: u(36), background: `url(${img("carpet")}) 50% 0 / ${u(292)} ${u(36)} repeat-x` }} />
    </div>
  );
}

/** Two elephants' parasol above the prayer. */
function Invocation({ text }: { text: string }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", flexShrink: 0 }}>
      <img src={img("parasol")} alt="" style={{ width: "2.2em", height: "auto" }} />
      <p style={{ margin: 0, fontWeight: 700, color: "var(--w-accent2)" }}>{text}</p>
    </div>
  );
}

/** A gold-ringed crimson bead. */
function Marker() {
  return <span aria-hidden style={{ display: "inline-block", width: "0.55em", height: "0.55em", borderRadius: "50%", background: "var(--w-accent)", boxShadow: "0 0 0 0.3mm #fffaf0, 0 0 0 0.6mm #b8862b", margin: "0 0.6mm" }} />;
}

/** The code in a palace arch of gold. */
function Qr({ svg, caption }: { svg: string; caption: ReactNode }) {
  return (
    <div>
      <div style={{ background: "#fff", padding: "9% 6% 6%", border: "0.4mm solid #b8862b", borderRadius: "50% 50% 1mm 1mm / 20% 20% 1mm 1mm", boxShadow: "0 0 0 0.6mm #fffaf0, 0 0 0 0.9mm #8c0b28" }}>
        <div className="k-qr" style={{ aspectRatio: "1 / 1" }} dangerouslySetInnerHTML={{ __html: svg }} />
      </div>
      {caption}
    </div>
  );
}

export const gajaKankotri: KankotriStyle = {
  match: (c) => c.base === "gaja" || c.sections.find((s) => s.key === "hero")?.variant === "gaja",
  Cover,
  Pages: (p) => framedFullPages(p, <Cover {...p} key="cover" />, { Frame, nameFont: "script" }),
  Frame,
  Invocation,
  Marker,
  Qr,
  nameClass: "gjak-name",
  Traditional: gajaTraditional,
};
