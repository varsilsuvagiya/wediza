import { peonyTraditional } from "./traditional";
import type { CSSProperties, ReactNode } from "react";
import type { KankotriCoverProps, KankotriStyle } from "../extension";
import { tr } from "../../engine/style";
import { fullPages } from "../kankotri-full";
import { PEONY, Peony, Petal, Rule as PetalRule } from "./art";
import { dotDate, peonyStrings } from "./strings";

/**
 * Blush Bloom Kankotri: cream paper, the rendered peony (seen from above) at the head and a half-open
 * bloom in the lower corner, a fine champagne double border, petal programme markers and the QR in a
 * champagne frame.
 */

function Frame() {
  return (
    <div
      aria-hidden
      style={{
        position: "absolute",
        inset: 0,
        background: "var(--w-bg)",
        overflow: "hidden",
      }}
    >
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
          opacity: 0.7,
        }}
      />
      {/* eslint-disable-next-line @next/next/no-img-element -- static print artwork */}
      <img
        src={PEONY.top.src}
        width={PEONY.top.w}
        height={PEONY.top.h}
        alt=""
        style={{
          position: "absolute",
          top: "-18mm",
          left: "50%",
          width: "40mm",
          height: "auto",
          transform: "translateX(-50%)",
        }}
      />
      {/* eslint-disable-next-line @next/next/no-img-element -- static print artwork */}
      <img
        src={PEONY.half.src}
        width={PEONY.half.w}
        height={PEONY.half.h}
        alt=""
        style={{
          position: "absolute",
          right: "-8mm",
          bottom: "-4mm",
          width: "42mm",
          height: "auto",
          transform: "rotate(-12deg)",
        }}
      />
    </div>
  );
}

function Marker() {
  return (
    <svg
      viewBox="0 0 20 28"
      style={{ display: "block", width: "0.8em", height: "1.1em" }}
      aria-hidden
    >
      <path
        d="M10 1C15 6 19 13 17 20c-1.5 5-5 7-7 7s-5.5-2-7-7C1 13 5 6 10 1Z"
        fill="#D994A5"
      />
    </svg>
  );
}

function Qr({ svg, caption }: { svg: string; caption: ReactNode }) {
  return (
    <div>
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

/** The website hero (phone layout) for print: the rendered bloom across the top, blurred half bloom, names below. */
function Cover(p: KankotriCoverProps) {
  const s = peonyStrings[p.locale];
  const welcome = tr(p.data.welcome, p.locale);
  const [first, second] = p.brideFirst ? [p.bride, p.groom] : [p.groom, p.bride];
  const abs = (o: CSSProperties): CSSProperties => ({ position: "absolute", ...o });
  const bokeh = (o: CSSProperties) => <span className="wzp-bokeh" style={abs(o)} />;
  return (
    <div className="wzp-hero" style={{ position: "absolute", inset: 0, overflow: "hidden", color: "var(--w-text)", fontFamily: "var(--w-font-body)" }}>
      {bokeh({ top: u(95), left: u(212), width: u(160), height: u(160) })}
      {bokeh({ top: u(492), left: u(45), width: u(96), height: u(96), opacity: 0.6 })}
      {bokeh({ top: u(63), right: u(33), width: u(224), height: u(224), opacity: 0.7 })}
      {bokeh({ right: u(168), bottom: u(79), width: u(128), height: u(128) })}
      <Peony kind="bloom" className="wzp-drop" style={abs({ top: u(14.6), left: u(0.7), width: u(726), height: "auto", maxWidth: "none" })} />
      <Petal style={abs({ top: u(143), left: u(257), width: u(20), height: u(28) })} />
      <Petal fill="#F0C6CF" style={abs({ top: u(318), left: u(67), width: u(14), height: u(20) })} />
      <Petal fill="#D994A5" style={abs({ top: u(79), right: u(134), width: u(16), height: u(24) })} />
      <div style={abs({ top: u(374), left: u(24), width: u(511) })}>
        <p className="wzp-tag" style={{ fontSize: u(11.84) }}>{s.invited}</p>
        <h1 className="w-display" style={{ marginTop: u(20), lineHeight: 0.88 }}>
          <span style={{ display: "block", fontSize: u(70.4), overflowWrap: "anywhere" }}>{first}</span>
          <span className="wzp-amp" style={{ display: "block", paddingLeft: "0.6em", fontSize: u(33.6), fontStyle: "italic" }}>&amp;</span>
          <span style={{ display: "block", paddingLeft: "0.4em", fontSize: u(70.4), fontStyle: "italic", overflowWrap: "anywhere" }}>{second}</span>
        </h1>
        {p.isoDate && (
          <p style={{ marginTop: u(32), display: "flex", flexWrap: "wrap", alignItems: "baseline", columnGap: u(16) }}>
            <span className="w-display wzp-num" style={{ fontSize: u(25.2) }}>{dotDate(p.isoDate)}</span>
            {p.city && <span className="w-body" style={{ fontSize: u(14), color: "var(--w-muted)" }}>{p.city}</span>}
          </p>
        )}
        {welcome && (
          <p className="w-display" style={{ marginTop: u(24), maxWidth: u(448), fontSize: u(20), lineHeight: 1.625, fontStyle: "italic", color: "var(--w-muted)" }}>{welcome}</p>
        )}
      </div>
      <Peony kind="half" className="wzp-blur" style={abs({ top: u(618), left: u(-85), width: u(391), height: "auto", maxWidth: "none", transform: "rotate(-14deg)", opacity: 0.8 })} />
    </div>
  );
}

function Rule() {
  return <PetalRule className="justify-center" />;
}

function Crest() {
  return <Peony kind="bud" style={{ width: "100%", height: "auto" }} />;
}

const style = { Frame, Marker, Qr, nameClass: "k-display" } as const;

export const peonyKankotri: KankotriStyle = {
  match: (c) =>
    c.base === "peony" ||
    c.sections.find((s) => s.key === "hero")?.variant === "peony",
  Cover,
  Pages: (p) =>
    fullPages(p, <Cover {...p} />, {
      ...style,
      Rule,
      Crest,
      finale: {
        en: { line: peonyStrings.en.untilForever },
        gu: { line: peonyStrings.gu.untilForever },
        hi: { line: peonyStrings.hi.untilForever },
      },
    }),
  ...style,
  Traditional: peonyTraditional,
};
