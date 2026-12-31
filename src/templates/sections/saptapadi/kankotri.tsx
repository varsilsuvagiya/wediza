import type { CSSProperties, ReactNode } from "react";
import { siteStrings } from "../../engine/strings";
import { framedFullPages } from "../../kankotri/framed-full-pages";
import { KFit, kVirtualH } from "../../kankotri/fit";
import { saptapadiTraditional } from "./traditional";
import type { KankotriCoverProps, KankotriStyle } from "../extension";
import { SAPTAPADI_ART, art, type ArtName } from "./art";
import { dateWords } from "./dates";
import { fitNames } from "./fit";
import { saptapadiCopy } from "./strings";

/**
 * Saptapadi Kankotri. The cover is the first screen of the website rebuilt for print on the 559 px virtual page: the mandap at
 * night under the toran, the words in its ivory arch, the sacred fire and the seven heaps. Sizes follow saptapadi.css. Inner pages
 * are ivory between the toran and the border of lamps, with a plum edge of the night sky at the sides.
 */

/** The largest copy of a picture (they are printed). */
const big = (name: ArtName) => {
  const { w } = art[name];
  return `${SAPTAPADI_ART}/${name}${w.length > 1 ? `-${w[w.length - 1]}` : ""}.webp`;
};
const bg = (name: ArtName) => `url("${big(name)}")`;

/* eslint-disable @next/next/no-img-element -- printed by Chromium */

function Cover(p: KankotriCoverProps) {
  const H = kVirtualH(p.size);
  const u = Math.min(559 / 390, H / 740);
  const t = siteStrings(p.locale);
  const c = saptapadiCopy(p.locale);
  const [a, b] = p.brideFirst ? [p.bride, p.groom] : [p.groom, p.bride];
  const names = fitNames(a, b, p.config.typography);
  const when = dateWords(p.isoDate, p.locale);
  const venue = p.data.venue?.name ?? "";
  const place = [venue, venue.toLowerCase().includes(p.city.toLowerCase()) ? "" : p.city].filter(Boolean).join(", ");
  // a short blessing of the family heads the panel, as on the website
  const own = p.blessing?.trim() ?? "";
  const bless = own && own.length <= 40 && !own.includes("\n") ? own : c.bless;
  const fit = Number(names.vars["--fit"]);
  const rows = Number(names.vars["--rows"]);
  const z = Math.min(62 * u * p.config.typography.scale, 72 * u, (236 * u) / fit, (170 * u) / rows);
  const x = (v: number) => 279.5 + v * u;
  const lh = names.script === "gu" ? 1.2 : names.script === "hi" ? 1.32 : 1.04;
  const line: CSSProperties = { margin: 0, flex: "none", maxWidth: "100%" };
  return (
    <KFit size={p.size}>
      <div className="kspt-cover" style={{ position: "absolute", inset: 0, overflow: "hidden", background: "#240a1e", color: "var(--w-text)", fontFamily: "var(--w-font-body)", lineHeight: 1.35 }}>
        <style>{`.kspt-cover *{font-family:inherit}`}</style>
        <img src={big("field-m")} alt="" aria-hidden style={{ position: "absolute", top: 0, left: x(-325), width: 650 * u, height: 844 * u, maxWidth: "none" }} />
        <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 70 * u, background: `${bg("top")} 50% 0 / ${390 * u}px ${70 * u}px repeat-x` }} />
        <div style={{ position: "absolute", left: x(-124), width: 248 * u, top: 192 * u, height: 366 * u, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", textAlign: "center" }}>
          <p style={{ ...line, fontSize: Math.max(13, 15 * u), fontWeight: 600, color: "var(--w-accent2)" }}>{bless}</p>
          <p style={{ ...line, marginTop: 2 * u, fontSize: Math.max(12, 13 * u), fontStyle: "italic", color: "var(--w-muted)", textWrap: "balance" }}>{t.withFamilies}</p>
          <div style={{ flex: "none", width: "100%", marginTop: 6 * u, color: "var(--w-accent)", fontFamily: "var(--w-font-script)", fontSize: z, lineHeight: lh, overflowWrap: "anywhere" }}>
            {[names.a, names.b].map((name, i) => (
              <div key={i}>
                {i === 1 && <span style={{ display: "block", margin: `${3 * u}px 0`, fontFamily: "var(--w-font-body)", fontSize: Math.max(14, 24 * u), lineHeight: 1.2, color: "var(--w-accent2)" }}>{c.and}</span>}
                {name.map((part, k) => (
                  <span key={k} style={{ display: "block" }}>{part}</span>
                ))}
              </div>
            ))}
          </div>
          <img src={big("divider")} alt="" aria-hidden style={{ flex: "none", width: 140 * u, height: "auto", margin: `${6 * u}px 0 ${4 * u}px` }} />
          {when && <p style={{ ...line, fontFamily: "var(--w-font-display)", fontWeight: 600, fontSize: Math.max(15, 18 * u), lineHeight: 1.3, textWrap: "balance" }}>{when.full}</p>}
          {place && <p style={{ ...line, fontSize: Math.max(13, 14 * u), color: "var(--w-muted)", textWrap: "balance", display: "-webkit-box", WebkitBoxOrient: "vertical", WebkitLineClamp: 2, overflow: "hidden" }}>{place}</p>}
        </div>
        <div aria-hidden style={{ position: "absolute", left: x(-66), width: 132 * u, top: 565 * u }}>
          <i style={{ position: "absolute", left: "50%", top: "34%", width: "230%", aspectRatio: "1", transform: "translate(-50%,-50%)", borderRadius: "50%", background: "radial-gradient(closest-side, rgba(255,164,40,.48), rgba(255,120,30,.14) 58%, transparent)" }} />
          <img src={big("flame")} alt="" style={{ position: "relative", zIndex: 1, display: "block", width: "46%", height: "auto", margin: "0 auto -14%" }} />
          <img src={big("kund")} alt="" style={{ position: "relative", display: "block", width: "100%", height: "auto" }} />
        </div>
        <div aria-hidden style={{ position: "absolute", left: 0, right: 0, top: 694 * u, display: "flex", alignItems: "flex-end", justifyContent: "center", gap: 6 * u }}>
          {[3, 2, 1, 0, 1, 2, 3].map((far, i) => (
            <img key={i} src={big("heap")} alt="" style={{ display: "block", width: 44 * u, height: "auto", transform: `translateY(${-3 * far}px)` }} />
          ))}
        </div>
      </div>
    </KFit>
  );
}

const k = (v: number) => `calc(${v} * var(--k-u))`;

/** Ivory inside a gold-edged night-plum selvedge, the toran above and the border of lamps below. */
function Frame() {
  const side: CSSProperties = { position: "absolute", top: 0, bottom: 0, width: k(15), background: `${bg("stars")} 50% 0 / ${k(120)} ${k(120)}, #3a0f2c` };
  return (
    <div aria-hidden style={{ position: "absolute", inset: 0, overflow: "hidden", background: "var(--w-bg)" }}>
      <style>{`
        .k-inner{inset:6.8% 9% 7.4%}
        .k-rule{flex-shrink:0;width:42%;height:calc(30 * var(--k-u));margin:0.3em auto;opacity:1;background:${bg("divider")} 50% / contain no-repeat}
        .kspt-name{font-family:var(--w-font-script);line-height:1.25;overflow-wrap:anywhere}
        .k-events td{padding-block:.3em}
        .kf .grid .photo{height:158px!important}
      `}</style>
      <div style={{ ...side, left: 0, borderRight: `${k(2)} solid var(--w-line)` }} />
      <div style={{ ...side, right: 0, borderLeft: `${k(2)} solid var(--w-line)` }} />
      <div style={{ position: "absolute", inset: `0 ${k(21)}`, borderInline: `${k(0.75)} solid var(--w-line)` }} />
      <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: k(46), background: `${bg("top")} 50% 0 / ${k(256)} ${k(46)} repeat-x` }} />
      <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: k(44), background: `${bg("border")} 50% 100% / ${k(172)} ${k(44)} repeat-x` }} />
    </div>
  );
}

/** The kalash of the design over the invocation. */
function Invocation({ text }: { text: string; groom: string; bride: string }) {
  return (
    <div style={{ flexShrink: 0, display: "flex", flexDirection: "column", alignItems: "center" }}>
      <img src={big("crest")} alt="" aria-hidden style={{ width: "1.9em", height: "2.4em", objectFit: "contain", display: "block" }} />
      <p style={{ fontSize: "0.92em", fontWeight: 600, color: "var(--w-accent2)", marginTop: "0.2em" }}>{text}</p>
    </div>
  );
}

const PICTURE: Record<string, ArtName> = { haldi: "ev-haldi", mehndi: "ev-mehndi", garba: "ev-sangeet", sangeet: "ev-sangeet", ceremony: "ev-mandap", reception: "ev-varmala" };

function Marker({ kind }: { kind: string }) {
  return <img src={big(PICTURE[kind] ?? "ev-diya")} alt="" aria-hidden style={{ display: "block", width: "1.3em", height: "1.3em" }} />;
}

function Qr({ svg, caption }: { svg: string; caption: ReactNode }) {
  return (
    <>
      <div className="k-qr" style={{ background: "#fff", padding: "6%", border: "0.5mm solid var(--w-line)", outline: "0.25mm solid var(--w-line)", outlineOffset: "0.6mm", borderRadius: "1.6mm", aspectRatio: "1 / 1" }} dangerouslySetInnerHTML={{ __html: svg }} />
      {caption}
    </>
  );
}

export const saptapadiKankotri: KankotriStyle = {
  match: (c) => c.base === "saptapadi" || c.sections.find((s) => s.key === "hero")?.variant === "saptapadi",
  Cover,
  Pages: (p) => framedFullPages(p, <Cover {...p} />, { Frame, nameFont: "script" }),
  Frame,
  Invocation,
  Marker,
  Qr,
  nameClass: "kspt-name",
  Traditional: saptapadiTraditional,
};
