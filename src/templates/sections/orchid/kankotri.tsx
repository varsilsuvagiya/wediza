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
      <style>{`.k-accent{color:var(--w-accent)}`}</style>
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
          width: "3.4em",
          height: "3.4em",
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

/**
 * The website hero (phone layout) rebuilt for print: pearl paper, the orchid cascade across the top and the
 * names right-aligned inside the fine gold frame (top and right rule).
 */
function Cover(p: KankotriCoverProps) {
  const s = orchidStrings[p.locale];
  const welcome = tr(p.data.welcome, p.locale);
  const [first, second] = p.brideFirst ? [p.bride, p.groom] : [p.groom, p.bride];
  const abs = (o: CSSProperties): CSSProperties => ({ position: "absolute", ...o });
  const name: CSSProperties = { display: "block", fontSize: u(61.6), lineHeight: 0.92, fontWeight: 300, overflowWrap: "anywhere" };
  return (
    <div className="wzo-pearl" style={{ position: "absolute", inset: 0, overflow: "hidden", color: "var(--w-text)", fontFamily: "var(--w-font-body)" }}>
      <Branch className="" style={abs({ top: u(-14), left: u(279.5), width: u(199.5), height: u(412.3), maxWidth: "none", overflow: "visible", transform: "translateX(-18%)" })} />
      <div style={abs({ top: u(373.4), right: u(24), width: u(511), height: u(900), textAlign: "right", paddingTop: u(8), paddingRight: u(24) })}>
        <span style={abs({ top: 0, right: 0, width: 1, height: "100%", background: "var(--w-line)" })} />
        <span style={abs({ top: 0, right: 0, height: 1, width: "50%", background: "var(--w-line)" })} />
        <p className="wzo-tag" style={{ paddingTop: u(24), fontSize: u(11.52) }}>{s.youAreInvited}</p>
        <h1 className="w-display" style={{ marginTop: u(24), lineHeight: 0.92, fontWeight: 300, color: "var(--w-text)" }}>
          <span style={name}>{first}</span>
          <span className="wzo-head" style={{ display: "block", margin: `${u(4)} 0`, fontSize: u(26.9), fontStyle: "italic", color: "var(--w-accent)" }}>&amp;</span>
          <span style={name}>{second}</span>
        </h1>
        <div style={{ marginTop: u(32), display: "flex", alignItems: "center", justifyContent: "flex-end", gap: u(12) }}>
          <span style={{ height: 1, width: u(48), background: "var(--w-line)" }} />
          <GoldOrchid style={{ width: u(20), height: u(20) }} />
        </div>
        {p.isoDate && (
          <p style={{ marginTop: u(20) }}>
            <span className="w-display wzo-num" style={{ display: "block", fontSize: u(25.2) }}>{dotDate(p.isoDate)}</span>
            {p.city && <span className="w-body" style={{ display: "block", marginTop: u(4), fontSize: u(14), color: "var(--w-muted)" }}>{p.city}</span>}
          </p>
        )}
        {welcome && (
          <p className="w-display" style={{ marginTop: u(24), marginLeft: "auto", maxWidth: u(384), fontSize: u(18), lineHeight: 1.625, fontStyle: "italic", color: "var(--w-muted)" }}>{welcome}</p>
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
