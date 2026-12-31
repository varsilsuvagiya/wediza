import type { CSSProperties, ReactNode } from "react";
import { siteStrings } from "../../engine/strings";
import { framedFullPages } from "../../kankotri/framed-full-pages";
import { KFit, kVirtualH } from "../../kankotri/fit";
import { mandvoTraditional } from "./traditional";
import type { KankotriCoverProps, KankotriStyle } from "../extension";
import { MANDVO_ART, art, type ArtName } from "./art";
import { dateWords } from "./dates";
import { fitNames } from "./fit";
import { mandvoCopy } from "./strings";

/**
 * Mandvo Kankotri. The cover is the first screen of the website rebuilt for print on the 559 px virtual page: the morning mandvo
 * with its canopy, toran, banana posts and pot stacks, the words between the posts and the rangoli with its kalash on the ground.
 * Sizes follow mandvo.css. Inner pages are ivory between the toran and the border of pots, with a leaf-green edge at the sides.
 */

/** The largest copy of a picture (they are printed). */
const big = (name: ArtName) => {
  const { w } = art[name];
  return `${MANDVO_ART}/${name}${w.length > 1 ? `-${w[w.length - 1]}` : ""}.webp`;
};
const bg = (name: ArtName) => `url("${big(name)}")`;

/* eslint-disable @next/next/no-img-element -- printed by Chromium */

function Cover(p: KankotriCoverProps) {
  const H = kVirtualH(p.size);
  const u = Math.min(559 / 390, H / 740);
  const t = siteStrings(p.locale);
  const c = mandvoCopy(p.locale);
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
  const z = Math.min(62 * u * p.config.typography.scale, 72 * u, (220 * u) / fit, (188 * u) / rows);
  const x = (v: number) => 279.5 + v * u;
  const lh = names.script === "gu" ? 1.2 : names.script === "hi" ? 1.32 : 1.04;
  const line: CSSProperties = { margin: 0, flex: "none", maxWidth: "100%" };
  const tile = (name: ArtName, w: number, h: number) => `${bg(name)} 50% 0 / ${w * u}px ${h * u}px repeat-x`;
  const post = (at: number, k: number, top: number, foot: number) => (
    <img
      key={at}
      src={big("post")}
      alt=""
      aria-hidden
      style={{ position: "absolute", left: x(at - 85 * k), top: top * u, width: 170 * k * u, height: H - (top + foot) * u, maxWidth: "none", objectFit: "cover", objectPosition: "50% 0", transform: at > 0 ? "scaleX(-1)" : undefined, filter: k < 1 ? "saturate(.75) brightness(1.1)" : undefined }}
    />
  );
  const pots: CSSProperties = { position: "absolute", bottom: 62 * u, width: 80 * u, height: "auto" };
  const potSide = Math.max(0, 279.5 - 215 * u);
  return (
    <KFit size={p.size}>
      {/* the sky is always light, whatever the page colour */}
      <div className="kmdv-cover" style={{ position: "absolute", inset: 0, overflow: "hidden", background: "linear-gradient(#fdf0c4, #fdf9ea 46%, #fbf8e8 68%, #dcecc4)", color: "#17361f", fontFamily: "var(--w-font-body)", lineHeight: 1.35, "--w-text": "#17361f", "--w-muted": "#4d6449", "--w-accent": "#1f5c33", "--w-accent2": "#8f4706" } as CSSProperties}>
        <style>{`.kmdv-cover *{font-family:inherit}`}</style>
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 150 * u, background: tile("ground", 390, 180) }} />
        <img src={big("chowk")} alt="" aria-hidden style={{ position: "absolute", left: x(-105), bottom: 20 * u, width: 210 * u, height: "auto" }} />
        {post(-134, 0.66, 66, 128)}
        {post(134, 0.66, 66, 128)}
        {post(-176, 1, 30, 104)}
        {post(176, 1, 30, 104)}
        <img src={big("pots")} alt="" aria-hidden style={{ ...pots, left: potSide }} />
        <img src={big("pots")} alt="" aria-hidden style={{ ...pots, right: potSide }} />
        <div style={{ position: "absolute", left: 0, right: 0, top: 52 * u, height: 110 * u, background: tile("toran", 390, 110) }} />
        <div style={{ position: "absolute", left: 0, right: 0, top: -14 * u, height: 100 * u, background: tile("canopy", 390, 100) }} />
        <div style={{ position: "absolute", left: x(-122), width: 244 * u, top: 160 * u, bottom: 150 * u, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", textAlign: "center" }}>
          <p style={{ ...line, fontSize: Math.max(13, 15 * u), fontWeight: 600, color: "var(--w-accent2)" }}>{bless}</p>
          <p style={{ ...line, marginTop: 2 * u, fontSize: Math.max(12, 13 * u), fontStyle: "italic", color: "var(--w-muted)", textWrap: "balance" }}>{t.withFamilies}</p>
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
          <img src={big("divider")} alt="" aria-hidden style={{ flex: "none", width: 140 * u, height: "auto", margin: `${6 * u}px 0 ${4 * u}px` }} />
          {when && <p style={{ ...line, fontFamily: "var(--w-font-display)", fontWeight: 600, fontSize: Math.max(14, 16.5 * u), lineHeight: 1.3, textWrap: "balance" }}>{when.full}</p>}
          {place && <p style={{ ...line, fontSize: Math.max(13, 14 * u), color: "var(--w-muted)", textWrap: "balance", display: "-webkit-box", WebkitBoxOrient: "vertical", WebkitLineClamp: 2, overflow: "hidden" }}>{place}</p>}
        </div>
      </div>
    </KFit>
  );
}

const k = (v: number) => `calc(${v} * var(--k-u))`;

/** Ivory inside a leaf-green selvedge, the toran above and the border of pots below. */
function Frame() {
  const side: CSSProperties = { position: "absolute", top: 0, bottom: 0, width: k(15), background: `${bg("leaves")} 50% 0 / ${k(80)} ${k(80)}, #1b4f30` };
  return (
    <div aria-hidden style={{ position: "absolute", inset: 0, overflow: "hidden", background: "var(--w-bg)" }}>
      <style>{`
        .k-inner{inset:6.8% 9% 7.4%}
        .k-rule{flex-shrink:0;width:42%;height:calc(30 * var(--k-u));margin:0.3em auto;opacity:1;background:${bg("divider")} 50% / contain no-repeat}
        .kmdv-name{font-family:var(--w-font-script);line-height:1.25;overflow-wrap:anywhere}
        .k-events td{padding-block:.25em}
        /* the single card is one page: its programme of six or more events needs a little more room */
        .k-page:only-of-type .k-inner{inset:6.4% 9% 6.8%;font-size:.93em}
        .kf .grid .photo{height:158px!important}
      `}</style>
      <div style={{ ...side, left: 0, borderRight: `${k(2)} solid var(--w-line)` }} />
      <div style={{ ...side, right: 0, borderLeft: `${k(2)} solid var(--w-line)` }} />
      <div style={{ position: "absolute", inset: `0 ${k(21)}`, borderInline: `${k(0.75)} solid var(--w-line)` }} />
      <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: k(52), background: `${bg("toran")} 50% ${k(-4)} / ${k(200)} ${k(56)} repeat-x` }} />
      <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: k(44), background: `${bg("border")} 50% 100% / ${k(172)} ${k(44)} repeat-x` }} />
    </div>
  );
}

/** The kalash of the design over the invocation. */
function Invocation({ text }: { text: string; groom: string; bride: string }) {
  return (
    <div style={{ flexShrink: 0, display: "flex", flexDirection: "column", alignItems: "center" }}>
      <img src={big("kalash")} alt="" aria-hidden style={{ width: "1.8em", height: "2em", objectFit: "contain", display: "block" }} />
      <p style={{ fontSize: "0.92em", fontWeight: 600, color: "var(--w-accent2)", marginTop: "0.2em" }}>{text}</p>
    </div>
  );
}

const PICTURE: Record<string, ArtName> = { haldi: "ev-haldi", mehndi: "ev-mehndi", garba: "ev-sangeet", sangeet: "ev-sangeet", ceremony: "ev-mandap", reception: "ev-varmala" };

function Marker({ kind }: { kind: string }) {
  return <img src={big(PICTURE[kind] ?? "ev-diya")} alt="" aria-hidden style={{ display: "block", width: "1.2em", height: "1.2em" }} />;
}

function Qr({ svg, caption }: { svg: string; caption: ReactNode }) {
  return (
    <>
      <div className="k-qr" style={{ background: "#fff", padding: "6%", border: "0.5mm solid var(--w-line)", outline: "0.25mm solid var(--w-line)", outlineOffset: "0.6mm", borderRadius: "1.6mm", aspectRatio: "1 / 1" }} dangerouslySetInnerHTML={{ __html: svg }} />
      {caption}
    </>
  );
}

export const mandvoKankotri: KankotriStyle = {
  match: (c) => c.base === "mandvo" || c.sections.find((s) => s.key === "hero")?.variant === "mandvo",
  Cover,
  Pages: (p) => framedFullPages(p, <Cover {...p} />, { Frame, nameFont: "script" }),
  Frame,
  Invocation,
  Marker,
  Qr,
  nameClass: "kmdv-name",
  Traditional: mandvoTraditional,
};
