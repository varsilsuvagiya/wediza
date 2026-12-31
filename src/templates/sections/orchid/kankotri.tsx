import { orchidTraditional } from "./traditional";
import type { CSSProperties, ReactNode } from "react";
import type { KankotriCoverProps, KankotriStyle } from "../extension";
import { tr } from "../../engine/style";
import { fullPages } from "../kankotri-full";
import { Branch, BudStem, Divider, GoldOrchid, SingleBloom } from "./art";
import { dotDate, orchidStrings } from "./strings";

/**
 * Orchid Elegance Kankotri: pearl paper, a white orchid at the head, a fine champagne border, display
 * names, small orchid-bud programme markers and the QR in a gold frame. Flat vector (no gradients or
 * shadow filter) so it prints cleanly.
 */

function Frame() {
  return (
    <div
      aria-hidden
      style={{ position: "absolute", inset: 0, background: "var(--w-bg)" }}
    >
      {/* Deep sage passes AA on pearl; keep accent text in it rather than the soft sage. */}
      <style>{`.k-accent{color:var(--w-accent)}.k-inner{top:7.5%;bottom:7.5%}.k-events td{padding-block:.3em}.k-inner .k-rule{margin-block:.6em}`}</style>
      <div
        style={{
          position: "absolute",
          inset: "6mm",
          border: "0.3mm solid var(--w-line)",
        }}
      />
      <div
        style={{
          position: "absolute",
          inset: "7.5mm",
          border: "0.15mm solid var(--w-line)",
          opacity: 0.6,
        }}
      />
      <GoldOrchid
        style={{
          position: "absolute",
          left: "3mm",
          top: "3mm",
          width: "7mm",
          height: "7mm",
        }}
      />
      <GoldOrchid
        style={{
          position: "absolute",
          right: "3mm",
          bottom: "3mm",
          width: "7mm",
          height: "7mm",
        }}
      />
    </div>
  );
}

function Invocation({ text }: { text: string; groom: string; bride: string }) {
  return (
    <>
      <span
        style={{
          display: "block",
          width: "2.6em",
          height: "2.6em",
          margin: "0 auto",
        }}
      >
        <SingleBloom flat className="size-full" />
      </span>
      <Divider kind={1} className="mt-1" />
      <p
        className="k-accent"
        style={{ fontSize: "0.95em", marginTop: "0.3em" }}
      >
        {text}
      </p>
    </>
  );
}

function Marker() {
  return (
    <span style={{ display: "block", width: "0.9em", height: "1.4em" }}>
      <BudStem flat className="size-full" />
    </span>
  );
}

function Qr({ svg, caption }: { svg: string; caption: ReactNode }) {
  return (
    <div style={{ position: "relative" }}>
      <div
        style={{
          border: "0.4mm solid var(--w-line)",
          padding: "1.2mm",
          background: "#fff",
        }}
      >
        <div style={{ border: "0.15mm solid var(--w-line)", padding: "1.5mm" }}>
          <div
            className="k-qr"
            style={{ aspectRatio: "1" }}
            dangerouslySetInnerHTML={{ __html: svg }}
          />
        </div>
      </div>
      {caption}
    </div>
  );
}

/** `n` CSS px of the 559 px wide reference page, scaled to the real page. */
const u = (n: number) => `calc(${n} * var(--k-u))`;

/** `max` px, shrunk for long names so they stay on the page. */
const fit = (name: string, max: number) => Math.round(max * Math.max(0.5, Math.min(1, 11 / Math.max(1, Array.from(name).length))));

/**
 * The website hero (phone layout) rebuilt for print: pearl paper, the orchid cascade across the top and the
 * names right-aligned inside the fine gold frame (top and right rule).
 */
function Cover(p: KankotriCoverProps) {
  const s = orchidStrings[p.locale];
  const welcome = tr(p.data.welcome, p.locale);
  const [first, second] = p.brideFirst ? [p.bride, p.groom] : [p.groom, p.bride];
  const abs = (o: CSSProperties): CSSProperties => ({ position: "absolute", ...o });
  const name = (n: string): CSSProperties => ({ display: "block", fontSize: `calc(${fit(n, 59)} * var(--w-scale) * var(--k-u))`, lineHeight: 0.95, fontWeight: 300, overflowWrap: "anywhere" });
  return (
    <div className="wzo-pearl" style={{ position: "absolute", inset: 0, overflow: "hidden", color: "var(--w-text)", fontFamily: "var(--w-font-body)" }}>
      <Branch className="" style={abs({ top: u(-12), left: u(279.5), width: u(174), height: u(360), maxWidth: "none", overflow: "visible", transform: "translateX(-18%)" })} />
      <div style={abs({ top: u(330), right: u(24), width: u(511), bottom: u(24), textAlign: "right", paddingTop: u(8), paddingRight: u(24) })}>
        <span style={abs({ top: 0, right: 0, width: 1, height: "100%", background: "var(--w-line)" })} />
        <span style={abs({ top: 0, right: 0, height: 1, width: "50%", background: "var(--w-line)" })} />
        <p className="wzo-tag" style={{ paddingTop: u(20), fontSize: u(11.52) }}>{s.youAreInvited}</p>
        <h1 className="w-display" style={{ marginTop: u(18), lineHeight: 0.95, fontWeight: 300, color: "var(--w-text)" }}>
          <span style={name(first)}>{first}</span>
          <span className="wzo-head" style={{ display: "block", margin: `${u(4)} 0`, fontSize: u(26.9), fontStyle: "italic", color: "var(--w-accent)" }}>&amp;</span>
          <span style={name(second)}>{second}</span>
        </h1>
        <div style={{ marginTop: u(24), display: "flex", alignItems: "center", justifyContent: "flex-end", gap: u(12) }}>
          <span style={{ height: 1, width: u(48), background: "var(--w-line)" }} />
          <GoldOrchid style={{ width: u(20), height: u(20) }} />
        </div>
        {p.isoDate && (
          <p style={{ marginTop: u(16) }}>
            <span className="w-display wzo-num" style={{ display: "block", fontSize: u(25.2) }}>{dotDate(p.isoDate)}</span>
            {p.city && <span className="w-body" style={{ display: "block", marginTop: u(4), fontSize: u(14), color: "var(--w-muted)" }}>{p.city}</span>}
          </p>
        )}
        {welcome && (
          <p className="w-display" style={{ marginTop: u(18), marginLeft: "auto", maxWidth: u(384), fontSize: u(welcome.length > 150 ? 13.5 : 17), lineHeight: 1.55, fontStyle: "italic", color: "var(--w-muted)", display: "-webkit-box", WebkitBoxOrient: "vertical", WebkitLineClamp: 4, overflow: "hidden" }}>{welcome}</p>
        )}
      </div>
    </div>
  );
}

function Rule() {
  return <Divider kind={1} className="h-6 w-44" />;
}

function Crest() {
  return <SingleBloom flat className="size-full" />;
}

const style = { Frame, Invocation, Marker, Qr, nameClass: "k-display" } as const;

export const orchidKankotri: KankotriStyle = {
  match: (c) =>
    c.base === "orchid" ||
    c.sections.find((s) => s.key === "hero")?.variant === "orchid",
  Cover,
  Pages: (p) => fullPages(p, <Cover {...p} />, { ...style, Rule, Crest }),
  ...style,
  Traditional: orchidTraditional,
};
