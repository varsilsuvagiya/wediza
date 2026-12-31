import type { CSSProperties, ReactNode } from "react";
import { tr } from "../../engine/style";
import { siteStrings } from "../../engine/strings";
import { framedFullPages } from "../../kankotri/framed-full-pages";
import { KFit, kVirtualH } from "../../kankotri/fit";
import { meenakariTraditional } from "./traditional";
import type { KankotriCoverProps, KankotriStyle } from "../extension";
import { art, MEENAKARI_ART, src, type ArtName } from "./art";
import { dateWords } from "./dates";
import { dateWidth, fitNames, fitPlace } from "./fit";
import { meenakariCopy } from "./strings";

/**
 * Meenakari Kankotri. The cover is the first screen of the website rebuilt for print on the 559 px virtual page: enamel wall and
 * kalash niches, the ivory chamber, the jewelled doorway, the two peacocks with the lit lamp and the belt, with the words in the
 * chamber. The sizes follow meenakari.css for an upright tablet. Inner pages are the ivory lattice between a garnet hem and the belt.
 */

/** A large copy of a picture (they are printed, so the widest one). */
const big = (name: ArtName) => {
  const { w } = art[name];
  return w.length > 1 ? `${MEENAKARI_ART}/${name}-${w[w.length - 1]}.webp` : src(name);
};
const bg = (file: string) => `url("${MEENAKARI_ART}/${file}.webp")`;

/* eslint-disable @next/next/no-img-element -- printed by Chromium */
const pic = (name: ArtName, style: CSSProperties) => <img src={big(name)} alt="" aria-hidden style={{ position: "absolute", display: "block", maxWidth: "none", ...style }} />;

function Cover(p: KankotriCoverProps) {
  const H = kVirtualH(p.size);
  const u = H / 844;
  const t = siteStrings(p.locale);
  const c = meenakariCopy(p.locale);
  const [a, b] = p.brideFirst ? [p.bride, p.groom] : [p.groom, p.bride];
  const type = p.config.typography;
  const names = fitNames(a, b);
  const when = dateWords(p.isoDate, p.locale);
  const venue = p.data.venue?.name ?? "";
  const place = fitPlace(venue, venue.toLowerCase().includes(p.city.toLowerCase()) ? "" : tr(p.data.city, p.locale), type);
  const fit = Number(names.vars["--fit"]);
  const rows = Number(names.vars["--rows"]);
  const lang = names.script;
  const [max, hard, perRow] = lang === "gu" ? [60, 71, 139] : lang === "hi" ? [50, 62, 119] : [63, 74, 146];
  const z = Math.min(max * u * type.scale, hard * u, (252 * u) / fit, (perRow * u) / rows);
  const indic = p.locale !== "en";
  const low = p.locale === "gu" ? "-0.138em" : p.locale === "hi" ? "-0.111em" : "0em";
  const size = p.locale === "gu" ? { tog: 17, day: 20 + 2, place: 18, amp: 16 } : p.locale === "hi" ? { tog: 16, day: 18.5 + 1.5, place: 16.5, amp: 15 } : { tog: 12, day: 18.5 + 1.5, place: 15.5, amp: 25 };
  const day = when ? Math.min(Math.max(16, size.day * u), (266 * u) / dateWidth(when.full, type)) : 0;
  const line: CSSProperties = { margin: 0, flex: "none", position: "relative", top: low, maxWidth: "100%" };
  const side = (559 - 390 * u) / 2;
  const n = Math.min((H - 88 * u - 10) / 780, side / 178);
  const nicheW = side > 84 ? 170 * n : 0;
  const niche: CSSProperties = { position: "absolute", width: nicheW, height: 770 * n, top: (H - 88 * u - 770 * n) / 2, background: `${bg("niche")} 50% 0 / 100% 100% no-repeat` };
  const x = (v: number) => 279.5 + v * u;
  const l = 106 * u;
  const flame = (left: number, top: number, w: number, h: number): CSSProperties => ({ position: "absolute", left: left * l, top: top * l, width: w * l, height: h * l, background: `${bg("flame")} 50% / 100% 100% no-repeat` });
  return (
    <KFit size={p.size}>
      <div className="km-cover" style={{ position: "absolute", inset: 0, overflow: "hidden", background: "#06393b", color: "var(--w-text)", fontFamily: "var(--w-font-body)", lineHeight: 1.5 }}>
        <style>{`.km-cover *{font-family:inherit}`}</style>
        <div style={{ position: "absolute", inset: `0 0 ${50 * u}px`, background: `radial-gradient(ellipse 80% 80% at 50% 45%, transparent 50%, rgba(0,20,22,.5)), ${bg("wall")} 50% 0 / ${126.72 * u}px ${109.44 * u}px, #06393b` }} />
        {nicheW > 0 && (
          <>
            <i style={{ ...niche, left: (side - nicheW) / 2 }} />
            <i style={{ ...niche, right: (side - nicheW) / 2 }} />
          </>
        )}
        <div style={{ position: "absolute", left: x(-155), width: 310 * u, top: 60 * u, bottom: 60 * u, background: "radial-gradient(ellipse at 50% 45%, color-mix(in srgb, var(--w-bg) 45%, #fffff6), color-mix(in srgb, var(--w-bg) 91%, #cfa866))" }} />
        <div style={{ position: "absolute", left: x(-195), width: 390 * u, top: 0, bottom: 56 * u, overflow: "hidden" }}>
          <img src={big("door-m")} alt="" aria-hidden style={{ display: "block", width: "100%", height: "auto" }} />
        </div>
        <div style={{ position: "absolute", left: 0, right: 0, bottom: -2 * u, height: 96 * u, background: `${bg("belt")} 50% 0 / ${90 * u}px ${96 * u}px repeat-x` }} />
        {pic("figures-m", { left: x(-195), width: 390 * u, height: 190 * u, bottom: 72 * u })}
        <div style={{ position: "absolute", left: "50%", bottom: 173.86 * u, width: 0, height: 0 }} aria-hidden>
          <i style={{ position: "absolute", left: -0.55 * l, top: -0.42 * l, width: 1.1 * l, height: 0.8 * l, background: "radial-gradient(ellipse at 50% 48%, rgba(255,214,120,.62) 0, rgba(255,190,90,.22) 38%, transparent 70%)" }} />
          <i style={flame(-0.25735, -0.17506, 0.11471, 0.18529)} />
          <i style={flame(0.14265, -0.17506, 0.11471, 0.18529)} />
          <i style={flame(-0.07265, -0.20654, 0.14529, 0.23471)} />
        </div>
        <div style={{ position: "absolute", top: 232 * u, bottom: 242 * u, left: x(-139), width: 278 * u, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", textAlign: "center" }}>
          <p style={{ ...line, fontSize: Math.max(11.5, 12.5 * u), fontWeight: 600, color: "var(--w-accent)", whiteSpace: "nowrap" }}>{p.invocation}</p>
          <p style={{ ...line, marginTop: 4 * u, fontSize: Math.max(11.5, size.tog * u * 0.94), fontWeight: 600, lineHeight: 1.4, color: "var(--w-accent2)", ...(indic ? null : { textTransform: "uppercase", letterSpacing: "0.08em" }) }}>{t.withFamilies}</p>
          <div style={{ flex: "none", width: "100%", marginTop: 0.2 * z, color: "var(--w-accent)", fontFamily: "var(--w-font-script)", fontSize: z, fontWeight: lang === "gu" ? 500 : 400, lineHeight: lang === "hi" ? 1.22 : lang === "gu" ? 1.05 : 1, WebkitTextStroke: lang === "en" ? "0.45px" : 0, overflowWrap: "anywhere" }}>
            {[names.a, names.b].map((name, i) => (
              <div key={i}>
                {i === 1 && <span style={{ display: "block", margin: `${5 * u}px 0 ${4 * u}px`, fontFamily: "var(--w-font-body)", fontStyle: indic ? "normal" : "italic", fontWeight: indic ? 500 : 400, fontSize: size.amp * u, lineHeight: 1, color: "color-mix(in srgb, var(--w-accent2), #9e6c24)", WebkitTextStroke: 0 }}>{c.and}</span>}
                {name.map((part, k) => (
                  <span key={k} style={{ display: "block" }}>{part}</span>
                ))}
              </div>
            ))}
          </div>
          <img src={big("divider")} alt="" aria-hidden style={{ flex: "none", width: 150 * u, height: "auto", margin: `${9 * u}px auto ${6 * u}px` }} />
          {when && <p style={{ ...line, fontFamily: "var(--w-font-display)", fontSize: day, fontWeight: p.locale === "gu" ? 600 : 400, lineHeight: 1.3, color: "#0c4643", whiteSpace: "nowrap" }}>{when.full}</p>}
          {place.text && <p style={{ ...line, marginTop: 3 * u, fontSize: Math.max(14, size.place * u), textWrap: "balance" }}>{place.text}</p>}
        </div>
      </div>
    </KFit>
  );
}

const k = (v: number) => `calc(${v} * var(--k-u))`;

/** Ivory lattice between the garnet hem of the dark sections and the jewelled belt, inside a fine gold edge. */
function Frame() {
  return (
    <div aria-hidden style={{ position: "absolute", inset: 0, overflow: "hidden", background: `${bg("lattice")} 0 0 / ${k(128)} ${k(108)}, var(--w-bg)` }}>
      <style>{`
        .k-inner{inset:7.2% 9% 7.6%}
        .k-rule{flex-shrink:0;width:36%;height:calc(20 * var(--k-u));margin:0.5em auto;opacity:1;background:${bg("divider")} 50% / contain no-repeat}
        .km-name{font-family:var(--w-font-script);line-height:1.25;overflow-wrap:anywhere}
        .k-root:lang(gu) .km-name,.k-root:lang(hi) .km-name{font-weight:600}
        .k-events td{border-bottom-color:var(--w-line);padding-block:.3em}
        .kf .grid .photo{height:158px!important}
      `}</style>
      <div style={{ position: "absolute", inset: `0 ${k(9)}`, borderInline: `${k(1.5)} solid var(--w-line)` }} />
      <div style={{ position: "absolute", inset: `0 ${k(14)}`, borderInline: `${k(0.75)} solid var(--w-line)` }} />
      <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: k(50), background: `${bg("hem-garnet")} 50% 0 / ${k(88)} ${k(50)} repeat-x` }} />
      <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: k(54), background: `${bg("belt")} 50% 0 / ${k(51)} ${k(54)} repeat-x` }} />
    </div>
  );
}

/** The Ganesh medallion of the design with the invocation under it. */
function Invocation({ text }: { text: string; groom: string; bride: string }) {
  return (
    <div style={{ flexShrink: 0, display: "flex", flexDirection: "column", alignItems: "center" }}>
      <img src={big("medallion")} alt="" aria-hidden style={{ width: "2.5em", height: "2.5em", display: "block" }} />
      <p className="k-accent" style={{ fontSize: "0.92em", marginTop: "0.25em" }}>{text}</p>
    </div>
  );
}

const PICTURE: Record<string, ArtName> = { haldi: "event-haldi", mehndi: "event-mehndi", garba: "event-dandiya", sangeet: "event-dhol", ceremony: "event-mandap", reception: "event-varmala" };

function Marker({ kind }: { kind: string }) {
  return <img src={big(PICTURE[kind] ?? "event-diya")} alt="" aria-hidden style={{ display: "block", width: "1.25em", height: "1.57em", objectFit: "contain" }} />;
}

function Qr({ svg, caption }: { svg: string; caption: ReactNode }) {
  return (
    <>
      <div className="k-qr" style={{ background: "#fff", padding: "6%", border: "0.5mm solid var(--w-line)", outline: "0.25mm solid var(--w-accent)", outlineOffset: "0.5mm", borderRadius: "1.6mm", aspectRatio: "1 / 1" }} dangerouslySetInnerHTML={{ __html: svg }} />
      {caption}
    </>
  );
}

export const meenakariKankotri: KankotriStyle = {
  match: (c) => c.base === "meenakari" || c.sections.find((s) => s.key === "hero")?.variant === "meenakari",
  Cover,
  Pages: (p) => framedFullPages(p, <Cover {...p} />, { Frame, nameFont: "script" }),
  Frame,
  Invocation,
  Marker,
  Qr,
  nameClass: "km-name",
  Traditional: meenakariTraditional,
};
