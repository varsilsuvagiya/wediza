import { patolaTraditional } from "../sections/patola/traditional";
import type { ResolvedConfig } from "../engine/types";
import type { KankotriCoverProps, KankotriStyle } from "../sections/extension";
import { siteStrings } from "../engine/strings";
import { fullPages } from "./full-pages";
import { GaneshMark } from "../sections/shared";
import {
  bandTones,
  diamondPoints,
  DiamondFrame,
  LatticeBg,
  Motif,
  PatolaBand,
} from "../sections/patola/art";
import { eventMotif } from "../sections/patola/motifs";

/**
 * Patola style for the printed Kankotri: border bands top and bottom (vector, so they stay sharp
 * at any print size), a diamond medallion for the invocation, function motifs beside each
 * programme row and the QR code set in a diamond. Used only when the design is Patola.
 */
export function isPatola(config: ResolvedConfig): boolean {
  return (
    config.base === "patola" ||
    config.sections.find((s) => s.key === "hero")?.variant === "patola"
  );
}

/** Page frame. `page` rotates the band colours (ruby, indigo, green) through a booklet. */
export function PatolaFrame({ page }: { page: number }) {
  const tone = bandTones[page % bandTones.length];
  const band = {
    position: "absolute",
    left: 0,
    right: 0,
    height: "7.2%",
    width: "100%",
  } as const;
  const rule = {
    position: "absolute",
    top: "8.6%",
    bottom: "8.6%",
    width: "0.35mm",
    background: "var(--w-line)",
  } as const;
  return (
    <div aria-hidden style={{ position: "absolute", inset: 0 }}>
      {/* A slightly taller text column and tighter rows, so the single-page card fits between the bands. */}
      <style>{`.k-inner{top:7.8%;bottom:7.8%}.k-events td{padding-block:.3em}.k-inner .k-rule{margin-block:.6em}`}</style>
      <PatolaBand tone={tone} style={{ ...band, top: 0 }} />
      <PatolaBand
        tone={bandTones[(page + 1) % bandTones.length]}
        style={{ ...band, bottom: 0 }}
      />
      <span style={{ ...rule, left: "4.2%" }} />
      <span style={{ ...rule, right: "4.2%" }} />
      <span
        style={{
          ...rule,
          left: "5.4%",
          width: "0.15mm",
          background: "var(--w-accent)",
        }}
      />
      <span
        style={{
          ...rule,
          right: "5.4%",
          width: "0.15mm",
          background: "var(--w-accent)",
        }}
      />
    </div>
  );
}

/** Ganesh mark in a stepped diamond, then the invocation. */
export function PatolaInvocation({ text }: { text: string }) {
  return (
    <>
      <div
        style={{
          position: "relative",
          width: "4.2em",
          height: "4.2em",
          display: "grid",
          placeItems: "center",
        }}
      >
        <svg
          viewBox="0 0 100 100"
          style={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
          }}
          aria-hidden
        >
          <polygon
            points={diamondPoints(5)}
            fill="var(--w-surface)"
            stroke="var(--w-line)"
            strokeWidth="3"
          />
          <polygon
            points={diamondPoints(5, 0.82)}
            fill="none"
            stroke="var(--w-accent)"
            strokeWidth="1.5"
          />
        </svg>
        <span className="k-accent" style={{ position: "relative", display: "grid" }}><GaneshMark className="k-ganesh text-current" /></span>
      </div>
      <p
        className="k-accent"
        style={{ fontSize: "0.95em", marginTop: "0.4em" }}
      >
        {text}
      </p>
    </>
  );
}

/** Small motif marking a function in the programme (Haldi = flower, Reception = elephant, …). */
export function MotifMarker({ kind }: { kind: string }) {
  return (
    <Motif
      name={eventMotif(kind)}
      style={{ width: "1.5em", height: "1.4em", display: "block" }}
    />
  );
}

/** The QR code inside a stepped diamond (the code itself stays square so it scans). */
export function DiamondQr({ svg, width }: { svg: string; width: string }) {
  return (
    <div
      style={{
        position: "relative",
        width,
        aspectRatio: "1",
        display: "grid",
        placeItems: "center",
      }}
    >
      <svg
        viewBox="0 0 100 100"
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
        }}
        aria-hidden
      >
        <polygon
          points={diamondPoints(6)}
          fill="var(--w-surface)"
          stroke="var(--w-line)"
          strokeWidth="1.6"
        />
        <polygon
          points={diamondPoints(6, 0.92)}
          fill="none"
          stroke="var(--w-accent)"
          strokeWidth="0.8"
        />
      </svg>
      <div
        className="k-qr"
        style={{
          position: "relative",
          width: "50%",
          background: "#fff",
          padding: "3%",
        }}
        dangerouslySetInnerHTML={{ __html: svg }}
      />
    </div>
  );
}

/** `n` CSS px of the 559 px wide reference page, scaled to the real page. */
const u = (n: number) => `calc(${n} * var(--k-u))`;

/** `max` px, shrunk for long names so they stay on the page. */
const fit = (name: string, max: number) => Math.round(max * Math.max(0.5, Math.min(1, 11 / Math.max(1, Array.from(name).length))));

/** The website hero ("Pallu") for print: border bands, ikat lattice, the stepped-diamond medallion, date and city. */
function Cover(p: KankotriCoverProps) {
  const t = siteStrings(p.locale);
  const [first, second] = p.brideFirst ? [p.bride, p.groom] : [p.groom, p.bride];
  const hi = p.locale === "hi";
  const D = 340; // medallion side on the 559 px page
  const cq = (n: number) => u(Number(((D * n) / 100).toFixed(2)));
  // Same rule as the website's medallion: at most 13% of its width, smaller for long names.
  const name = (n: string) => ({ display: "block", fontSize: cq(Math.max(6, Math.min(13, 60 / (0.58 * Math.max(1, Array.from(n).length))))) });
  const band = { position: "absolute", left: 0, width: "100%", height: u(60) } as const;
  return (
    <div style={{ position: "absolute", inset: 0, overflow: "hidden", background: "var(--w-bg)", color: "var(--w-text)", fontFamily: "var(--w-font-body)" }}>
      <LatticeBg className="absolute inset-0 size-full" opacity={0.16} />
      <PatolaBand style={{ ...band, top: 0 }} />
      <PatolaBand tone={bandTones[1]} style={{ ...band, bottom: 0 }} />
      <div style={{ position: "absolute", left: u(32), right: u(32), top: u(60), bottom: u(60), display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", textAlign: "center" }}>
        <div style={{ position: "relative", width: u(D), height: u(D), flex: "none" }}>
          <DiamondFrame className="absolute inset-0 size-full" />
          <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center" }}>
            <span style={{ display: "block", marginTop: cq(12), width: cq(9), height: cq(9) }}>
              <GaneshMark className="size-full" />
            </span>
            <p lang={hi ? "hi" : "gu"} style={{ marginTop: cq(1), fontSize: cq(3.4), color: "var(--w-accent-strong, var(--w-accent))" }}>
              {hi ? "॥ श्री गणेशाय नमः ॥" : "॥ શ્રી ગણેશાય નમઃ ॥"}
            </p>
            <h1 className="w-display" style={{ position: "absolute", left: "14%", right: "14%", top: "50%", transform: "translateY(-50%)", margin: 0, lineHeight: 1.14, fontWeight: 400, overflowWrap: "anywhere" }}>
              <span style={name(first)}>{first}</span>
              <span style={{ display: "block", margin: `${cq(1.4)} 0`, lineHeight: 1.2, fontSize: cq(5.6), fontStyle: "italic", color: "var(--w-accent-strong, var(--w-accent))", fontFamily: "var(--w-font-body)" }}>{t.and}</span>
              <span style={name(second)}>{second}</span>
            </h1>
            <Motif name="phul" style={{ position: "absolute", bottom: "13%", left: "50%", width: cq(7), transform: "translateX(-50%)" }} />
          </div>
        </div>
        {p.date && <p className="w-display" style={{ marginTop: u(30), fontSize: `calc(24 * var(--w-scale) * var(--k-u))` }}>{p.date}</p>}
        {p.city && <p style={{ marginTop: u(4), fontSize: u(19), fontStyle: "italic", color: "var(--w-muted)" }}>{p.city}</p>}
      </div>
    </div>
  );
}

export const patolaKankotri: KankotriStyle = {
  match: (c) => isPatola(c),
  Frame: PatolaFrame,
  Invocation: PatolaInvocation,
  Marker: ({ kind }) => <MotifMarker kind={kind} />,
  Qr: ({ svg, caption }) => (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
      <DiamondQr svg={svg} width="100%" />
      {caption}
    </div>
  ),
  nameClass: "k-display",
  Cover,
  Pages: (p) => fullPages(p, <Cover {...p} />, patolaKankotri),
  Traditional: patolaTraditional,
};
