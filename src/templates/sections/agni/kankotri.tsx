import type { CSSProperties, ReactNode } from "react";
import { tr } from "../../engine/style";
import { siteStrings } from "../../engine/strings";
import { framedFullPages } from "../../kankotri/framed-full-pages";
import type { KankotriCoverProps, KankotriStyle } from "../extension";
import { AGNI_ART } from "./art";
import { agniTraditional } from "./traditional";
import { dateWords } from "./dates";
import { fitNames } from "./fit";
import { sparks } from "./sparks";
import { agniCopy } from "./strings";

/**
 * Agni Kankotri. The cover is the website's first screen rebuilt for print: the dark red glow and smoke, the mango-leaf
 * toran, the names, seven sparks in an arc and the lit brass havan kund. Inner pages are its ivory paper under the toran,
 * with an ember band at the foot carrying the seven sparks.
 */

/* eslint-disable @next/next/no-img-element -- printed by Chromium */
/** `n` CSS px of the 559 px wide reference page, scaled to the real page. */
const u = (n: number) => `calc(${n} * var(--k-u))`;
/** `n` px of the website's 390 x 740 board (1.073 px of the reference page, as on a 559 x 794 screen). */
const b = (n: number) => u(Math.round(n * 1.0729 * 100) / 100);
const img = (name: string) => `${AGNI_ART}/${name}.webp`;
const block: CSSProperties = { display: "block", width: "100%", height: "auto", maxWidth: "none" };
const fill: CSSProperties = { position: "absolute", inset: 0, overflow: "hidden" };

function Cover(p: KankotriCoverProps) {
  const c = agniCopy(p.locale);
  const [a, z] = p.brideFirst ? [p.bride, p.groom] : [p.groom, p.bride];
  const fit = fitNames(a, z, p.config.typography);
  const scale = p.config.typography?.scale ?? 1;
  const size = Math.max(12, Math.min(48 * scale, 54, 330 / Number(fit.vars["--fit"]), 104 / Number(fit.vars["--rows"])));
  const venue = p.data.venue?.name ?? "", city = tr(p.data.city, p.locale) || p.city;
  const place = [venue, venue.toLowerCase().includes(city.toLowerCase()) ? "" : city].filter(Boolean).join(", ");
  const blessing = p.data.blessing?.trim() ?? "";
  const bless = blessing && blessing.length <= 40 && !blessing.includes("\n") ? blessing : c.bless;
  const when = dateWords(p.data.date, p.locale)?.full ?? p.date;
  const name = (lines: string[]) => lines.map((l, i) => <span key={i} style={{ display: "block" }}>{l}</span>);
  return (
    <div className="agnk" style={{ ...fill, color: "#fdf0da", fontFamily: "var(--w-font-body)", background: "radial-gradient(ellipse 110% 55% at 50% 78%, #8d2214 0, #541310 45%, rgba(84,19,16,0) 100%), #1e0d0a" }}>
      <style>{`.agnk * { font-family: inherit; } .agnk h1, .agnk p { flex: none; }`}</style>
      <div aria-hidden style={{ position: "absolute", inset: 0, background: `url(${img("smoke")}) 50% 0 / ${b(390)} ${b(600)} repeat` }} />
      <div aria-hidden style={{ position: "absolute", left: 0, right: 0, top: 0, height: b(58), background: `url(${img("toran")}) 50% 0 / ${b(390)} ${b(58)} repeat-x` }} />
      {sparks().map((s, i) => (
        <img key={i} aria-hidden src={img("spark")} alt="" style={{ position: "absolute", width: b(48), height: b(48), maxWidth: "none", left: `calc(50% + ${b(s.x - 195 - 24)})`, bottom: b(716 - s.y) }} />
      ))}
      <span aria-hidden style={{ position: "absolute", left: `calc(50% - ${b(160)})`, bottom: b(18), width: b(320), aspectRatio: "320 / 210" }}>
        <img src={img("kund-960")} alt="" style={block} />
        <img src={img("flame-540")} alt="" style={{ ...block, position: "absolute", left: "21.875%", width: "56.25%", bottom: "60%" }} />
      </span>
      <div style={{ position: "absolute", left: `calc(50% - ${b(173)})`, width: b(346), top: b(62), bottom: b(420), display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", textAlign: "center", lineHeight: 1.3 }}>
        <p style={{ margin: 0, maxWidth: "92%", fontSize: b(14), fontWeight: 700, color: "#ffa04d" }}>{bless}</p>
        <p style={{ margin: 0, fontSize: b(12), color: "#e8c9ac" }}>{siteStrings(p.locale).withFamilies}</p>
        <h1 style={{ margin: `${b(4)} 0 0`, fontFamily: "var(--w-font-script)", fontWeight: 400, fontSize: b(size), lineHeight: fit.script === "gu" ? 1.26 : fit.script === "hi" ? 1.34 : 1.14, color: "#ffd27a", whiteSpace: "nowrap" }}>
          {name(fit.a)}
          <span style={{ display: "block", fontFamily: "var(--w-font-body)", fontSize: b(16), lineHeight: 1.2, color: "#ffa04d" }}>{c.and}</span>
          {name(fit.b)}
        </h1>
        <img aria-hidden src={img("divider")} alt="" style={{ ...block, width: b(160), marginTop: b(4), flex: "none" }} />
        {when && <p style={{ margin: `${b(6)} 0 0`, fontWeight: 700, fontSize: b(13.5) }}>{when}</p>}
        {place && <p style={{ margin: 0, maxWidth: "86%", fontSize: b(12.5), color: "#e8c9ac", display: "-webkit-box", WebkitBoxOrient: "vertical", WebkitLineClamp: 2, overflow: "hidden" }}>{place}</p>}
      </div>
    </div>
  );
}

/** Ivory paper under the toran; an ember band with the seven sparks at the foot; a brass hairline around. */
function Frame() {
  return (
    <div aria-hidden style={{ ...fill, background: `url(${img("paper")}) 50% 0 / ${u(240)} ${u(240)} repeat, #fbf3e2` }}>
      <style>{`
        .kf .grid:has(img:nth-child(3)) .photo{height:156px!important}
        .k-inner{inset:7.4% 7.5% 8%}
        .k-events td{border-bottom:0.2mm solid rgba(196,148,58,.55)}
        .agnk-name{font-family:var(--w-font-script);font-weight:400;font-size:1.85em!important;line-height:1.2;color:var(--w-accent)}
      `}</style>
      <div style={{ position: "absolute", left: u(16), right: u(16), top: u(30), bottom: u(52), border: `${u(1.2)} solid #c4943a` }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: u(52), background: `url(${img("toran")}) 50% 0 / ${u(350)} ${u(52)} repeat-x` }} />
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: u(44), background: "linear-gradient(#1e0d0a, #6a1c12)" }}>
        <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: u(14), background: `url(${img("edge")}) 50% 0 / ${u(228)} ${u(14)} repeat-x` }} />
        <div style={{ position: "absolute", left: 0, right: 0, bottom: u(3), display: "flex", justifyContent: "center", gap: u(14) }}>
          {sparks().map((_, i) => (
            <img key={i} src={img("spark")} alt="" style={{ width: u(26), height: u(26) }} />
          ))}
        </div>
      </div>
    </div>
  );
}

/** A lit wick above the invocation. */
function Invocation({ text }: { text: string }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", flexShrink: 0 }}>
      <img src={img("wick")} alt="" style={{ width: "1.7em", height: "auto" }} />
      <p style={{ margin: 0, fontWeight: 700, color: "var(--w-accent2)" }}>{text}</p>
    </div>
  );
}

/** A small octagon of brass and sindoor, the shape of the kund seen from above. */
function Marker() {
  return <span aria-hidden style={{ display: "inline-block", width: "0.8em", height: "0.8em", background: "radial-gradient(circle, #9e1b14 45%, #c4943a 47%)", clipPath: "polygon(30% 0,70% 0,100% 30%,100% 70%,70% 100%,30% 100%,0 70%,0 30%)" }} />;
}

/** The code in a double brass frame. */
function Qr({ svg, caption }: { svg: string; caption: ReactNode }) {
  return (
    <div>
      <div style={{ background: "#fff", padding: "6%", border: "0.4mm solid #c4943a", boxShadow: "0 0 0 0.6mm #fffaee, 0 0 0 0.9mm #9e1b14", margin: "0.9mm" }}>
        <div className="k-qr" style={{ aspectRatio: "1 / 1" }} dangerouslySetInnerHTML={{ __html: svg }} />
      </div>
      {caption}
    </div>
  );
}

export const agniKankotri: KankotriStyle = {
  match: (c) => c.base === "agni" || c.sections.find((s) => s.key === "hero")?.variant === "agni",
  Cover,
  Pages: (p) => framedFullPages(p, <Cover {...p} key="cover" />, { Frame, nameFont: "script" }),
  Frame,
  Invocation,
  Marker,
  Qr,
  nameClass: "agnk-name",
  Traditional: agniTraditional,
};
