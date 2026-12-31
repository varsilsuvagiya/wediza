import type { CSSProperties, ReactNode } from "react";
import { siteStrings } from "../../engine/strings";
import { framedFullPages } from "../../kankotri/framed-full-pages";
import { KFit, kVirtualH } from "../../kankotri/fit";
import { aarasTraditional } from "./traditional";
import type { KankotriCoverProps, KankotriStyle } from "../extension";
import { AARAS_ART, art, type ArtName } from "./art";
import { dateWords } from "./dates";
import { fitNames, scriptOf } from "./fit";
import { aarasCopy } from "./strings";

/**
 * Aaras Kankotri. The cover is the first screen of the website rebuilt for print on the 559 px virtual page: the carved marble arch
 * under the toran, the words inside it, the lamp and the lotus pool. Sizes follow aaras.css. This is a Jain design: the invocation
 * is its own "Jai Jinendra", never the shared Hindu one. Inner pages are plain marble with the gold rules, toran and pool.
 */

/** The largest copy of a picture (they are printed). */
const big = (name: ArtName) => {
  const { w } = art[name];
  return `${AARAS_ART}/${name}${w.length > 1 ? `-${w[w.length - 1]}` : ""}.webp`;
};
const bg = (name: ArtName) => `url("${big(name)}")`;

/* eslint-disable @next/next/no-img-element -- printed by Chromium */

function Cover(p: KankotriCoverProps) {
  const H = kVirtualH(p.size);
  const u = Math.min(559 / 390, H / 740);
  const t = siteStrings(p.locale);
  const c = aarasCopy(p.locale);
  const [a, b] = p.brideFirst ? [p.bride, p.groom] : [p.groom, p.bride];
  const names = fitNames(a, b, p.config.typography);
  const when = dateWords(p.isoDate, p.locale);
  const venue = p.data.venue?.name ?? "";
  const place = [venue, venue.toLowerCase().includes(p.city.toLowerCase()) ? "" : p.city].filter(Boolean).join(", ");
  const fit = Number(names.vars["--fit"]);
  const rows = Number(names.vars["--rows"]);
  const z = Math.min(62 * u * p.config.typography.scale, 72 * u, (258 * u) / fit, (188 * u) / rows);
  const x = (v: number) => 279.5 + v * u;
  const lh = names.script === "gu" ? 1.2 : names.script === "hi" ? 1.32 : 1.04;
  const line: CSSProperties = { margin: 0, flex: "none", maxWidth: "100%" };
  return (
    <KFit size={p.size}>
      <div className="kaar-cover" style={{ position: "absolute", inset: 0, overflow: "hidden", background: "var(--w-bg)", color: "var(--w-text)", fontFamily: "var(--w-font-body)", lineHeight: 1.4 }}>
        <style>{`.kaar-cover *{font-family:inherit}`}</style>
        <img src={big("arch-m")} alt="" aria-hidden style={{ position: "absolute", top: 0, left: x(-195), width: 390 * u, height: 844 * u, maxWidth: "none" }} />
        <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 70 * u, background: `${bg("toran")} 50% 0 / ${390 * u}px ${70 * u}px repeat-x` }} />
        <div style={{ position: "absolute", left: x(-134), width: 268 * u, top: 194 * u, height: 462 * u, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", textAlign: "center" }}>
          <p style={{ ...line, fontSize: Math.max(13, 15 * u), fontWeight: 600, color: "var(--w-accent2)" }}>{c.bless}</p>
          <p style={{ ...line, marginTop: 4 * u, fontSize: Math.max(12, 13 * u), fontStyle: "italic", color: "var(--w-muted)", textWrap: "balance" }}>{t.withFamilies}</p>
          <div style={{ flex: "none", width: "100%", marginTop: 10 * u, color: "var(--w-accent)", fontFamily: "var(--w-font-script)", fontSize: z, lineHeight: lh, overflowWrap: "anywhere" }}>
            {[names.a, names.b].map((name, i) => (
              <div key={i}>
                {i === 1 && <span style={{ display: "block", margin: `${3 * u}px 0`, fontFamily: "var(--w-font-body)", fontSize: Math.max(14, 24 * u), lineHeight: 1.2, color: "var(--w-accent2)" }}>{c.and}</span>}
                {name.map((part, k) => (
                  <span key={k} style={{ display: "block" }}>{part}</span>
                ))}
              </div>
            ))}
          </div>
          <img src={big("divider")} alt="" aria-hidden style={{ flex: "none", width: 150 * u, height: "auto", margin: `${12 * u}px 0 ${8 * u}px` }} />
          {when && <p style={{ ...line, fontFamily: "var(--w-font-display)", fontSize: Math.max(15, 19 * u), lineHeight: 1.35, textWrap: "balance" }}>{when.full}</p>}
          {place && <p style={{ ...line, fontSize: Math.max(13, 15 * u), color: "var(--w-muted)", textWrap: "balance", display: "-webkit-box", WebkitBoxOrient: "vertical", WebkitLineClamp: 2, overflow: "hidden" }}>{place}</p>}
        </div>
        <div aria-hidden style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 96 * u, background: `url("${AARAS_ART}/lotus-1170.webp") 50% 100% / ${312 * u}px ${96 * u}px repeat-x` }} />
        <div aria-hidden style={{ position: "absolute", left: x(-50), top: Math.min(662 * u, H - 135 * u - 4), width: 100 * u }}>
          <i style={{ position: "absolute", left: "-40%", top: "-35%", width: "180%", height: "100%", borderRadius: "50%", background: "radial-gradient(circle closest-side, rgba(255,205,110,.75), rgba(255,190,90,.25) 55%, transparent)" }} />
          <img src={big("lamp")} alt="" style={{ position: "relative", display: "block", width: "100%", height: "auto" }} />
        </div>
      </div>
    </KFit>
  );
}

const k = (v: number) => `calc(${v} * var(--k-u))`;

/** Plain marble with the double gold rule of the stone sections, the toran above and the lotus pool below. */
function Frame() {
  return (
    <div aria-hidden style={{ position: "absolute", inset: 0, overflow: "hidden", background: "var(--w-bg)" }}>
      <style>{`
        .k-inner{inset:6.8% 9% 7.6%}
        .k-rule{flex-shrink:0;width:42%;height:calc(34 * var(--k-u));margin:0.3em auto;opacity:1;background:${bg("divider")} 50% / contain no-repeat}
        .kaar-name{font-family:var(--w-font-script);line-height:1.25;overflow-wrap:anywhere}
        .k-root:lang(gu) .kaar-name,.k-root:lang(hi) .kaar-name{font-family:var(--w-font-display)}
        .k-events td{padding-block:.3em}
        .kf .grid .photo{height:158px!important}
        /* Jain: the traditional format's default Ganesh picture is not drawn (an admin's own picture or symbol still is) */
        img[src="/kankotri/deity/ganesh.webp"]{display:none!important}
      `}</style>
      <div style={{ position: "absolute", inset: k(14), border: `${k(1.5)} solid var(--w-line)` }} />
      <div style={{ position: "absolute", inset: k(19), border: `${k(0.75)} solid var(--w-line)` }} />
      <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: k(46), background: `${bg("toran")} 50% 0 / ${k(256)} ${k(46)} repeat-x` }} />
      <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: k(46), background: `url("${AARAS_ART}/lotus-1170.webp") 50% 100% / ${k(150)} ${k(46)} repeat-x` }} />
    </div>
  );
}

/** The carved kalash medallion over "Jai Jinendra" in the language of the card (the text passed in is the Hindu one and is not used). */
function Invocation({ text }: { text: string; groom: string; bride: string }) {
  return (
    <div style={{ flexShrink: 0, display: "flex", flexDirection: "column", alignItems: "center" }}>
      <img src={big("ev-kalash")} alt="" aria-hidden style={{ width: "2.2em", height: "2.2em", display: "block" }} />
      <p style={{ fontSize: "0.95em", fontWeight: 600, color: "var(--w-accent2)", marginTop: "0.25em" }}>{aarasCopy(scriptOf(text)).bless}</p>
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

export const aarasKankotri: KankotriStyle = {
  match: (c) => c.base === "aaras" || c.sections.find((s) => s.key === "hero")?.variant === "aaras",
  Cover,
  Pages: (p) => framedFullPages(p, <Cover {...p} />, { Frame, nameFont: "script" }),
  Frame,
  Invocation,
  Marker,
  Qr,
  nameClass: "kaar-name",
  Traditional: aarasTraditional,
};
