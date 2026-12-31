import type { CSSProperties, ReactNode } from "react";
import { tr } from "../../engine/style";
import { framedFullPages } from "../../kankotri/framed-full-pages";
import type { KankotriCoverProps, KankotriStyle } from "../extension";
import { PATANG_ART } from "./art";
import { patangTraditional } from "./traditional";
import { fitNames } from "./fit";
import { dateWords } from "./dates";
import { patangCopy } from "./strings";

/**
 * Patang Kankotri. The cover is the website's first screen rebuilt for print: the winter sky with far kites and clouds,
 * the two big kites carrying the initials with their strings, the blessing, names, date and place, and the old-city roofs.
 * Inner pages are kite-paper white with the bunting on top and the roofs at the foot.
 */

/* eslint-disable @next/next/no-img-element -- printed by Chromium */
/** `n` CSS px of the 559 px wide reference page, scaled to the real page. */
const u = (n: number) => `calc(${n} * var(--k-u))`;
/** `n` px of the website's 390 x 740 board (1.073 px of the reference page, as on a 559 x 794 screen). */
const b = (n: number) => u(Math.round(n * 1.0729 * 100) / 100);
const img = (name: string) => `${PATANG_ART}/${name}.webp`;

const art = (style: CSSProperties, name: string) => <img src={img(name)} alt="" aria-hidden style={{ position: "absolute", display: "block", height: "auto", maxWidth: "none", ...style }} />;

function Cover(p: KankotriCoverProps) {
  const c = patangCopy(p.locale);
  const [a, z] = p.brideFirst ? [p.bride, p.groom] : [p.groom, p.bride];
  const fit = fitNames(a, z, p.config.typography);
  const scale = p.config.typography?.scale ?? 1;
  const size = Math.max(12, Math.min(54 * scale, 62, 326 / Number(fit.vars["--fit"]), 122 / Number(fit.vars["--rows"])));
  const venue = p.data.venue?.name ?? "", city = tr(p.data.city, p.locale) || p.city;
  const place = [venue, venue.toLowerCase().includes(city.toLowerCase()) ? "" : city].filter(Boolean).join(", ");
  const when = dateWords(p.data.date, p.locale)?.full ?? p.date;
  const blessing = p.data.blessing?.trim() ?? "";
  const bless = blessing.length <= 40 && !blessing.includes("\n") && blessing ? blessing : c.bless;
  const first = (s: string) => Array.from(new Intl.Segmenter().segment(s.trim()), (x) => x.segment)[0] ?? "";
  const lead = (kite: string, letter: string, left: number, top: number, width: number, turn: number) => (
    <span style={{ position: "absolute", left: b(left), top: b(top), width: b(width), transform: `rotate(${turn}deg)`, transformOrigin: "50% 44%" }}>
      <img src={img(kite)} alt="" style={{ display: "block", width: "100%", height: "auto" }} />
      <b style={{ position: "absolute", left: "50%", top: "44%", transform: "translate(-50%,-50%)", fontFamily: "var(--w-font-display)", fontWeight: 600, fontSize: b(28), lineHeight: 1.3, color: "#a81f17" }}>{letter}</b>
    </span>
  );
  const name = (lines: string[]) => lines.map((l, i) => <span key={i} style={{ display: "block" }}>{l}</span>);
  const mask = `radial-gradient(ellipse ${b(230)} ${b(250)} at 50% 52%, #0000 70%, #000 100%)`;
  return (
    <div className="ptgk" style={{ position: "absolute", inset: 0, overflow: "hidden", color: "#14304f", fontFamily: "var(--w-font-body)", background: "linear-gradient(#8fccf1 0, #cfeafb 56%, #fdeccb 90%)" }}>
      <style>{`.ptgk * { font-family: inherit; } .ptgk h1, .ptgk p { flex: none; }`}</style>
      <div aria-hidden style={{ position: "absolute", left: 0, right: 0, top: 0, bottom: b(150), background: `url(${img("flock")}) 50% 0 / ${b(390)} ${b(390)} repeat`, opacity: 0.75, WebkitMaskImage: mask, maskImage: mask }} />
      {art({ width: b(210), left: `calc(50% - ${b(250)})`, top: "30%" }, "cloud")}
      {art({ width: b(210), right: `calc(50% - ${b(260)})`, top: "58%" }, "cloud")}
      <div style={{ position: "absolute", left: `calc(50% - ${b(195)})`, top: 0, width: b(390), height: b(740) }}>
        <svg viewBox="0 0 390 740" aria-hidden style={{ position: "absolute", inset: 0, width: "100%", height: "100%", overflow: "visible", fill: "none", stroke: "#31577a", strokeWidth: 0.8, opacity: 0.7 }}>
          <path d="M78 146Q60 380 14 640M312 134Q332 370 376 628M80 146L170 204M310 134L220 204" />
        </svg>
        {lead("kite-red-540", first(a), 20, 34, 118, -9)}
        {lead("kite-teal-540", first(z), 259, 30, 106, 11)}
        <div style={{ position: "absolute", left: b(30), width: b(330), top: b(204), height: b(250), display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", textAlign: "center", lineHeight: 1.3 }}>
          <p style={{ margin: 0, maxWidth: "90%", fontSize: b(14), fontWeight: 700, color: "#07525a" }}>{bless}</p>
          <h1 style={{ margin: `${b(6)} 0 0`, fontFamily: "var(--w-font-script)", fontWeight: 600, fontSize: b(size), lineHeight: fit.script === "gu" ? 1.24 : fit.script === "hi" ? 1.34 : 1.14, color: "#a0170f", whiteSpace: "nowrap" }}>
            {name(fit.a)}
            <span style={{ display: "block", fontFamily: "var(--w-font-display)", fontSize: b(19), lineHeight: 1.3, color: "#07525a" }}>{c.and}</span>
            {name(fit.b)}
          </h1>
          {when && <p style={{ margin: `${b(10)} 0 0`, fontWeight: 700, fontSize: b(15) }}>{when}</p>}
          {place && <p style={{ margin: `${b(3)} 0 0`, maxWidth: "90%", fontSize: b(13), color: "#27496b", display: "-webkit-box", WebkitBoxOrient: "vertical", WebkitLineClamp: 2, overflow: "hidden" }}>{place}</p>}
        </div>
      </div>
      <div aria-hidden style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: b(200), background: `url(${img("roofs-1170")}) 50% 100% / ${b(390)} ${b(200)} repeat-x` }} />
    </div>
  );
}

/** Kite paper with the bunting above and the roofs below. */
function Frame() {
  return (
    <div aria-hidden style={{ position: "absolute", inset: 0, overflow: "hidden", background: "#fffaf0" }}>
      <style>{`
        .kf .grid:has(img:nth-child(3)) .photo{height:156px!important}
        .k-inner:has(.k-events):not(:has(.k-rule)){font-size:.97em}.k-inner{inset:6.8% 7.5% 8.6%}
        .k-events td{border-bottom:0.2mm solid rgba(196,147,60,.6)}
        .ptgk-name{font-family:var(--w-font-script);font-weight:600;font-size:2em!important;line-height:1.2;color:var(--w-accent)}
      `}</style>
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: u(46), background: `url(${img("bunting")}) 50% 0 / ${u(390)} ${u(46)} repeat-x` }} />
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: u(68), background: `url(${img("roofs-1170")}) 50% 100% / ${u(132.6)} ${u(68)} repeat-x` }} />
      {art({ width: u(36), left: u(12), top: u(58), transform: "rotate(-14deg)" }, "kite-red-360")}
      {art({ width: u(32), right: u(13), top: u(64), transform: "rotate(15deg)" }, "kite-teal-360")}
    </div>
  );
}

/** Two little kites beside the prayer. */
function Invocation({ text }: { text: string }) {
  const kite = (name: string, turn: number) => <img src={img(name)} alt="" style={{ width: "2em", height: "auto", flex: "none", transform: `rotate(${turn}deg)` }} />;
  return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "0.8em", flexShrink: 0 }}>
      {kite("kite-yellow-360", -14)}
      <p style={{ margin: 0, fontWeight: 700, color: "var(--w-accent2)" }}>{text}</p>
      {kite("kite-pink-360", 14)}
    </div>
  );
}

/** A small diamond of two-tone kite paper. */
function Marker() {
  return <span aria-hidden style={{ display: "inline-block", width: "0.8em", height: "0.95em", background: "linear-gradient(90deg,#c62a1f 50%,#ffb000 50%)", clipPath: "polygon(50% 0,100% 50%,50% 100%,0 50%)" }} />;
}

/** The code pasted on white paper with a patch of kite paper. */
function Qr({ svg, caption }: { svg: string; caption: ReactNode }) {
  return (
    <div>
      <div style={{ position: "relative", background: "#fff", padding: "6%", border: "0.35mm solid #c4933c", borderRadius: "1mm" }}>
        <span aria-hidden style={{ position: "absolute", left: "50%", top: "-1.8mm", width: "3.6mm", height: "3.6mm", transform: "translateX(-50%) rotate(45deg)", background: "#e23b2b" }} />
        <div className="k-qr" style={{ aspectRatio: "1 / 1" }} dangerouslySetInnerHTML={{ __html: svg }} />
      </div>
      {caption}
    </div>
  );
}

export const patangKankotri: KankotriStyle = {
  match: (c) => c.base === "patang" || c.sections.find((s) => s.key === "hero")?.variant === "patang",
  Cover,
  Pages: (p) => framedFullPages(p, <Cover {...p} key="cover" />, { Frame, nameFont: "script" }),
  Frame,
  Invocation,
  Marker,
  Qr,
  nameClass: "ptgk-name",
  Traditional: patangTraditional,
};
