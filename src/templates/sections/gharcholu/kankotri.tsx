import type { CSSProperties, ReactNode } from "react";
import { siteStrings } from "../../engine/strings";
import { framedFullPages } from "../../kankotri/framed-full-pages";
import { KFit, kVirtualH } from "../../kankotri/fit";
import { gharcholuTraditional } from "./traditional";
import type { KankotriCoverProps, KankotriStyle } from "../extension";
import { GHARCHOLU_ART, art, type ArtName } from "./art";
import { dateWords } from "./dates";
import { fitNames } from "./fit";
import { gharcholuCopy } from "./strings";

/**
 * Gharcholu Kankotri. The cover is the first screen of the website rebuilt for print on the 559 px virtual page: the sari with its
 * zari squares and ivory name panel, the toran above and the green lotus border below. Sizes follow gharcholu.css. Inner pages are
 * ivory silk between the toran and the sari border, with a vermilion bandhani selvedge at the sides.
 */

/** The largest copy of a picture (they are printed). */
const big = (name: ArtName) => {
  const { w } = art[name];
  return `${GHARCHOLU_ART}/${name}${w.length > 1 ? `-${w[w.length - 1]}` : ""}.webp`;
};
const bg = (name: ArtName) => `url("${big(name)}")`;

/* eslint-disable @next/next/no-img-element -- printed by Chromium */

function Cover(p: KankotriCoverProps) {
  const H = kVirtualH(p.size);
  const u = Math.min(559 / 390, H / 740);
  const t = siteStrings(p.locale);
  const c = gharcholuCopy(p.locale);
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
  const z = Math.min(62 * u * p.config.typography.scale, 72 * u, (250 * u) / fit, (188 * u) / rows);
  const x = (v: number) => 279.5 + v * u;
  const lh = names.script === "gu" ? 1.2 : names.script === "hi" ? 1.32 : 1.04;
  const line: CSSProperties = { margin: 0, flex: "none", maxWidth: "100%" };
  return (
    <KFit size={p.size}>
      <div className="kgha-cover" style={{ position: "absolute", inset: 0, overflow: "hidden", background: "#b01b17", color: "var(--w-text)", fontFamily: "var(--w-font-body)", lineHeight: 1.4 }}>
        <style>{`.kgha-cover *{font-family:inherit}`}</style>
        <img src={big("field-m")} alt="" aria-hidden style={{ position: "absolute", top: 0, left: x(-325), width: 650 * u, height: 844 * u, maxWidth: "none" }} />
        <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 70 * u, background: `${bg("top")} 50% 0 / ${390 * u}px ${70 * u}px repeat-x` }} />
        <div style={{ position: "absolute", left: x(-126), width: 252 * u, top: 194 * u, height: 462 * u, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", textAlign: "center" }}>
          <p style={{ ...line, fontSize: Math.max(13, 15 * u), fontWeight: 600, color: "var(--w-accent2)" }}>{bless}</p>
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
        <div aria-hidden style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 46, background: `${bg("border")} 50% 100% / 150px 46px repeat-x` }} />
      </div>
    </KFit>
  );
}

const k = (v: number) => `calc(${v} * var(--k-u))`;

/** Ivory silk with a vermilion bandhani selvedge, the toran above and the green sari border below. */
function Frame() {
  const side: CSSProperties = { position: "absolute", top: 0, bottom: 0, width: k(16), background: `${bg("dots-m")} 50% 0 / ${k(200)} auto` };
  return (
    <div aria-hidden style={{ position: "absolute", inset: 0, overflow: "hidden", background: "var(--w-bg)" }}>
      <style>{`
        .k-inner{inset:6.8% 9% 7.4%}
        .k-rule{flex-shrink:0;width:42%;height:calc(30 * var(--k-u));margin:0.3em auto;opacity:1;background:${bg("divider")} 50% / contain no-repeat}
        .kgha-name{font-family:var(--w-font-script);line-height:1.25;overflow-wrap:anywhere}
        .k-events td{padding-block:.3em}
        .kf .grid .photo{height:158px!important}
      `}</style>
      <div style={{ ...side, left: 0, borderRight: `${k(2)} solid var(--w-line)` }} />
      <div style={{ ...side, right: 0, borderLeft: `${k(2)} solid var(--w-line)` }} />
      <div style={{ position: "absolute", inset: `0 ${k(22)}`, borderInline: `${k(0.75)} solid var(--w-line)` }} />
      <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: k(46), background: `${bg("top")} 50% 0 / ${k(256)} ${k(46)} repeat-x` }} />
      <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: k(44), background: `${bg("border")} 50% 100% / ${k(143)} ${k(44)} repeat-x` }} />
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

export const gharcholuKankotri: KankotriStyle = {
  match: (c) => c.base === "gharcholu" || c.sections.find((s) => s.key === "hero")?.variant === "gharcholu",
  Cover,
  Pages: (p) => framedFullPages(p, <Cover {...p} />, { Frame, nameFont: "script" }),
  Frame,
  Invocation,
  Marker,
  Qr,
  nameClass: "kgha-name",
  Traditional: gharcholuTraditional,
};
