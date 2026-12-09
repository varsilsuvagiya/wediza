import { patolaTraditional } from "../sections/patola/traditional";
import type { ReactNode } from "react";
import type { ResolvedConfig } from "../engine/types";
import type { KankotriStyle } from "../sections/extension";
import { siteStrings } from "../engine/strings";
import { fullPages } from "./full-pages";
import { GaneshMark } from "../sections/shared";
import {
  bandTones,
  diamondPoints,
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

/**
 * The "full invitation" for Patola. Patola is an older style (no `Cover`), so it is not registered in `kankotri.tsx`
 * as a KankotriStyle yet: register `patolaKankotri` there (`match` is `isPatola`) to enable format=full.
 */
function PatolaTitlePage({ groom, bride, date, city, weds, saveTheDate }: { groom: string; bride: string; date: string; city: string; weds: string; saveTheDate: string }): ReactNode {
  return (
    <>
      <PatolaFrame page={0} />
      <div className="k-inner" style={{ justifyContent: "center", textAlign: "center" }}>
        <p className="k-accent" style={{ fontSize: "0.8em", letterSpacing: "0.2em", textTransform: "uppercase" }}>{saveTheDate}</p>
        <div className="k-rule" />
        <p className="k-display" style={{ fontSize: "2.6em", lineHeight: 1.1 }}>{groom}</p>
        <p className="k-accent k-display" style={{ fontSize: "1em", margin: "0.3em 0" }}>{weds}</p>
        <p className="k-display" style={{ fontSize: "2.6em", lineHeight: 1.1 }}>{bride}</p>
        <div className="k-rule" />
        {date && <p className="k-display k-accent" style={{ fontSize: "1.2em" }}>{date}</p>}
        {city && <p className="k-muted" style={{ fontSize: "0.9em" }}>{city}</p>}
      </div>
    </>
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
  Pages: (p) => {
    const t = siteStrings(p.locale);
    const first = p.brideFirst ? p.bride : p.groom;
    const second = p.brideFirst ? p.groom : p.bride;
    return fullPages(p, <PatolaTitlePage groom={first} bride={second} date={p.date} city={p.city} weds={t.weds} saveTheDate={t.saveTheDate} />, patolaKankotri);
  },
  Traditional: patolaTraditional,
};
