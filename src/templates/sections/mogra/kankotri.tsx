import type { CSSProperties, ReactNode } from "react";
import { tr } from "../../engine/style";
import { framedFullPages } from "../../kankotri/framed-full-pages";
import type { KankotriCoverProps, KankotriStyle } from "../extension";
import { MOGRA_ART } from "./art";
import { mograTraditional } from "./traditional";
import { dateWords } from "./dates";
import { fitNames } from "./fit";
import { mograCopy } from "./strings";

/**
 * Mogra Kankotri. The cover is the website's first screen rebuilt for print: the night sky, jasmine swags and strands, the
 * full moon carrying the blessing, names, date and place, and the jasmine bush. Inner pages are the same night, framed by
 * the swag above and the bush below.
 */

/* eslint-disable @next/next/no-img-element -- printed by Chromium */
/** `n` CSS px of the 559 px wide reference page, scaled to the real page. */
const u = (n: number) => `calc(${n} * var(--k-u))`;
/** `n` px of the website's 390 x 740 board (1.073 px of the reference page, as on a 559 x 794 screen). */
const b = (n: number) => u(Math.round(n * 1.0729 * 100) / 100);
const img = (name: string) => `${MOGRA_ART}/${name}.webp`;
const fill: CSSProperties = { position: "absolute", inset: 0, overflow: "hidden" };

/** A string of jasmine with its tassel, hanging from the top. */
function Strand({ side, at, len, k = b }: { side: "left" | "right"; at: number; len: number; k?: (n: number) => string }) {
  return (
    <i aria-hidden style={{ position: "absolute", [side]: k(at), top: k(10), width: k(32), height: k(len), background: `url(${img("strand")}) 0 0 / ${k(32)} ${k(240)} repeat-y` }}>
      <img src={img("tassel")} alt="" style={{ position: "absolute", left: "50%", top: `calc(100% - ${k(6)})`, width: k(40), height: k(46), maxWidth: "none", transform: "translateX(-50%)" }} />
    </i>
  );
}

function Cover(p: KankotriCoverProps) {
  const c = mograCopy(p.locale);
  const [a, z] = p.brideFirst ? [p.bride, p.groom] : [p.groom, p.bride];
  const fit = fitNames(a, z);
  const scale = p.config.typography?.scale ?? 1;
  const size = Math.min(50 * scale, 232 / Number(fit.vars["--fit"]), 112 / Number(fit.vars["--rows"]));
  const venue = p.data.venue?.name ?? "", city = tr(p.data.city, p.locale) || p.city;
  const place = [venue, venue.toLowerCase().includes(city.toLowerCase()) ? "" : city].filter(Boolean).join(", ");
  const blessing = p.data.blessing?.trim() ?? "";
  const bless = blessing && blessing.length <= 40 && !blessing.includes("\n") ? blessing : c.bless;
  const when = dateWords(p.data.date, p.locale)?.full ?? p.date;
  const name = (lines: string[]) => lines.map((l, i) => <span key={i} style={{ display: "block" }}>{l}</span>);
  return (
    <div className="mgrk" style={{ ...fill, color: "#0f3d44", fontFamily: "var(--w-font-body)", background: `url(${img("sky")}) 50% 0 / ${b(390)} ${b(390)} repeat, #0c2b31` }}>
      <style>{`.mgrk * { font-family: inherit; } .mgrk h1, .mgrk p { flex: none; }`}</style>
      <img aria-hidden src={img("moon-1170")} alt="" style={{ position: "absolute", left: `calc(50% - ${b(210)})`, top: `calc(46% - ${b(210)})`, width: b(420), height: b(420), maxWidth: "none" }} />
      <Strand side="left" at={1} len={400} />
      <Strand side="left" at={30} len={120} />
      <Strand side="right" at={30} len={180} />
      <Strand side="right" at={1} len={340} />
      <div aria-hidden style={{ position: "absolute", left: 0, right: 0, top: 0, height: b(90), background: `url(${img("swag-1170")}) 50% 0 / ${b(390)} ${b(90)} repeat-x` }} />
      <div aria-hidden style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: b(170), background: `url(${img("foot-1170")}) 50% 100% / ${b(390)} ${b(170)} repeat-x` }} />
      <div style={{ position: "absolute", left: "50%", top: "46%", transform: "translate(-50%,-50%)", width: b(264), height: b(280), display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", textAlign: "center", lineHeight: 1.3 }}>
        <p style={{ margin: 0, maxWidth: "76%", fontSize: b(13), fontWeight: 600, color: "#6d531a" }}>{bless}</p>
        <h1 style={{ margin: `${b(8)} 0 0`, fontFamily: "var(--w-font-script)", fontWeight: 400, fontSize: b(size), lineHeight: fit.script === "gu" ? 1.28 : fit.script === "hi" ? 1.38 : 1.1, color: "#0f3d44", whiteSpace: "nowrap" }}>
          {name(fit.a)}
          <span style={{ display: "block", fontFamily: "var(--w-font-body)", fontSize: b(18), lineHeight: 1.25, color: "#6d531a" }}>{c.and}</span>
          {name(fit.b)}
        </h1>
        {when && <p style={{ margin: `${b(10)} 0 0`, maxWidth: "90%", fontFamily: "var(--w-font-display)", fontSize: b(15) }}>{when}</p>}
        {place && <p style={{ margin: `${b(2)} 0 0`, maxWidth: "76%", fontSize: b(12.5), color: "#3d5a60", display: "-webkit-box", WebkitBoxOrient: "vertical", WebkitLineClamp: 2, overflow: "hidden" }}>{place}</p>}
      </div>
    </div>
  );
}

/** The night sky with the jasmine swag above, the bush below and a silver hairline between. */
function Frame() {
  return (
    <div aria-hidden style={{ ...fill, background: `url(${img("sky")}) 50% 0 / ${u(390)} ${u(390)} repeat, #0c2b31` }}>
      <style>{`
        .kf .grid:has(img:nth-child(3)) .photo{height:156px!important}
        .k-inner:has(.k-events):not(:has(.k-rule)){font-size:.96em}.k-inner{inset:7.4% 7.5% 8.4%}
        .k-events td{border-bottom:0.2mm solid rgba(159,182,184,.45)}
        .mgrk-name{font-family:var(--w-font-script);font-weight:400;font-size:1.85em!important;line-height:1.2;color:var(--w-accent)}
      `}</style>
      <div style={{ position: "absolute", left: u(20), right: u(20), top: u(30), bottom: u(30), border: `${u(1)} solid rgba(201,174,105,.6)`, borderRadius: u(10) }} />
      <Strand side="left" at={5} len={120} k={(n) => u(n * 0.7)} />
      <Strand side="right" at={5} len={90} k={(n) => u(n * 0.7)} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: u(56), background: `url(${img("swag-1170")}) 50% 0 / ${u(243)} ${u(56)} repeat-x` }} />
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: u(70), background: `url(${img("foot-1170")}) 50% 100% / ${u(161)} ${u(70)} repeat-x` }} />
    </div>
  );
}

/** The invocation over a sprig of jasmine. */
function Invocation({ text }: { text: string }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", flexShrink: 0 }}>
      <p style={{ margin: 0, color: "var(--w-accent)" }}>{text}</p>
      <img src={img("sprig")} alt="" style={{ width: "5em", height: "auto" }} />
    </div>
  );
}

/** One jasmine bloom. */
function Marker() {
  return <img src={img("bloom")} alt="" aria-hidden style={{ width: "1.2em", height: "0.9em", display: "inline-block", verticalAlign: "middle" }} />;
}

/** The code on a moon-white card with a gold ring. */
function Qr({ svg, caption }: { svg: string; caption: ReactNode }) {
  return (
    <div>
      <div style={{ background: "#fff", padding: "6%", borderRadius: "2mm", boxShadow: "0 0 0 0.5mm #0c2b31, 0 0 0 0.9mm #c9ae69", margin: "0.9mm" }}>
        <div className="k-qr" style={{ aspectRatio: "1 / 1" }} dangerouslySetInnerHTML={{ __html: svg }} />
      </div>
      {caption}
    </div>
  );
}

export const mograKankotri: KankotriStyle = {
  match: (c) => c.base === "mogra" || c.sections.find((s) => s.key === "hero")?.variant === "mogra",
  Cover,
  Pages: (p) => framedFullPages(p, <Cover {...p} key="cover" />, { Frame, nameFont: "script" }),
  Frame,
  Invocation,
  Marker,
  Qr,
  nameClass: "mgrk-name",
  Traditional: mograTraditional,
};
