import type { ResolvedConfig } from "../engine/types";
import { ARCH, ArchOutline, EmeraldSeal, InlayFlower, Jaali } from "../sections/emerald/art";

/**
 * Emerald Mahal style for the printed Kankotri: emerald bands top and bottom with a gold lattice,
 * an ivory page inside a gold pointed-arch frame, inlay-flower markers on the programme and the
 * QR code under an arch. Vector throughout. Used only for Emerald designs.
 */
export function isEmerald(config: ResolvedConfig): boolean {
  return (
    config.base === "emerald" ||
    config.sections.find((s) => s.key === "hero")?.variant === "emerald"
  );
}

/** A flatter arch for the page frame, so the curve stays clear of the text. */
const PAGE_ARCH =
  "M0 140V22C0 13 28 6 43 2.4Q48 1.2 50 0Q52 1.2 57 2.4C72 6 100 13 100 22V140Z";

export function EmeraldFrame() {
  const band = {
    position: "absolute",
    left: 0,
    right: 0,
    height: "6.5%",
    background: "var(--w-accent)",
    overflow: "hidden",
  } as const;
  return (
    <div aria-hidden style={{ position: "absolute", inset: 0 }}>
      {/* A slightly taller text column, so the single-page card fits between the bands. */}
      <style>{`.k-inner{top:7.6%;bottom:7.6%}.k-events td{padding-block:.38em}`}</style>
      <div
        style={{
          ...band,
          top: 0,
          borderBottom: "0.5mm solid var(--w-accent2)",
        }}
      >
        <Jaali className="absolute inset-0 size-full" opacity={0.35} />
      </div>
      <div
        style={{
          ...band,
          bottom: 0,
          borderTop: "0.5mm solid var(--w-accent2)",
        }}
      >
        <Jaali className="absolute inset-0 size-full" opacity={0.35} />
      </div>
      <svg
        viewBox="0 0 100 140"
        preserveAspectRatio="none"
        style={{
          position: "absolute",
          left: "5%",
          right: "5%",
          top: "8%",
          bottom: "8%",
          width: "90%",
          height: "84%",
        }}
      >
        <path
          d={PAGE_ARCH}
          fill="none"
          stroke="var(--w-accent2)"
          strokeWidth="0.9"
          vectorEffect="non-scaling-stroke"
        />
        <path
          d={PAGE_ARCH}
          transform="translate(2 2.8) scale(0.96 0.96)"
          fill="none"
          stroke="var(--w-line)"
          strokeWidth="0.4"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
    </div>
  );
}

/** Emerald seal with the couple's initials, then the invocation. */
export function EmeraldInvocation({
  text,
  groom,
  bride,
}: {
  text: string;
  groom: string;
  bride: string;
}) {
  return (
    <>
      <EmeraldSeal a={groom} b={bride} className="size-[3.6em] text-[1.3em]" />
      <p
        className="k-accent"
        style={{ fontSize: "0.95em", marginTop: "0.5em" }}
      >
        {text}
      </p>
    </>
  );
}

export function FlowerMarker() {
  return (
    <InlayFlower
      style={{ width: "1.2em", height: "1.6em", display: "block" }}
    />
  );
}

/** The QR code (kept square so it scans) under a small gold arch. */
export function ArchQr({ svg }: { svg: string }) {
  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        aspectRatio: "100/140",
        display: "grid",
        placeItems: "end center",
        paddingBottom: "8%",
      }}
    >
      <svg
        viewBox="0 0 100 140"
        preserveAspectRatio="none"
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
        }}
        aria-hidden
      >
        <path
          d={ARCH}
          fill="var(--w-surface)"
          stroke="var(--w-accent2)"
          strokeWidth="1"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
      <div
        className="k-qr"
        style={{
          position: "relative",
          width: "72%",
          background: "#fff",
          padding: "4%",
        }}
        dangerouslySetInnerHTML={{ __html: svg }}
      />
    </div>
  );
}

import type { KankotriStyle } from "../sections/extension";
import { emeraldTraditional } from "../sections/emerald/traditional";
import { fullPages } from "./full-pages";
import { siteStrings } from "../engine/strings";
import type { KankotriCoverProps } from "../sections/extension";

/** `n` CSS px of the 559 px wide reference page, scaled to the real page. */
const u = (n: number) => `calc(${n} * var(--k-u))`;

/** `max` px, shrunk for long names so they stay on the page. */
const fit = (name: string, max: number) => Math.round(max * Math.max(0.5, Math.min(1, 11 / Math.max(1, Array.from(name).length))));

/** The website hero for print: emerald lattice ground, the ivory pointed arch, seal, names and date. */
function Cover(p: KankotriCoverProps) {
  const t = siteStrings(p.locale);
  const [first, second] = p.brideFirst ? [p.bride, p.groom] : [p.groom, p.bride];
  const size = (n: string) => `calc(${fit(n, 56)} * var(--w-scale) * var(--k-u))`;
  return (
    <div style={{ position: "absolute", inset: 0, overflow: "hidden", background: "var(--w-accent)", color: "var(--w-text)", fontFamily: "var(--w-font-body)" }}>
      <Jaali className="absolute inset-0 size-full" opacity={0.1} />
      <div style={{ position: "absolute", left: u(69.5), top: u(103), width: u(420), height: u(588) }}>
        <svg viewBox="0 0 100 140" preserveAspectRatio="none" className="absolute inset-0 size-full" aria-hidden>
          <path d={ARCH} fill="var(--w-bg)" />
        </svg>
        <ArchOutline className="absolute -inset-[2.5%] size-[105%]" inset={2.5} />
        <div style={{ position: "absolute", left: u(38), right: u(38), top: u(76), bottom: u(41), display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center" }}>
          <div style={{ width: u(64), height: u(64), fontSize: u(20), flex: "none" }}>
            <EmeraldSeal a={p.groom} b={p.bride} className="size-full" />
          </div>
          <p lang={p.locale === "en" ? "hi" : undefined} style={{ marginTop: u(16), fontSize: u(14), color: "var(--w-line)" }}>
            {p.locale === "gu" ? "॥ શુભ લગ્ન ॥" : "॥ शुभ विवाह ॥"}
          </p>
          <p style={{ marginTop: u(12), fontSize: u(11.5), color: "var(--w-accent-strong, var(--w-accent))", textTransform: p.locale === "en" ? "uppercase" : undefined, letterSpacing: p.locale === "en" ? "0.22em" : undefined }}>{t.ourWedding}</p>
          <h1 className="w-display" style={{ margin: "auto 0", maxWidth: "100%", color: "var(--w-accent)", lineHeight: 1.08, fontWeight: 400, overflowWrap: "anywhere" }}>
            <span style={{ display: "block", fontSize: size(first) }}>{first}</span>
            <span style={{ display: "block", margin: `${u(8)} 0`, fontSize: u(16), color: "var(--w-line)", fontFamily: "var(--w-font-body)" }}>{t.and}</span>
            <span style={{ display: "block", fontSize: size(second) }}>{second}</span>
          </h1>
          <div aria-hidden style={{ height: 1, width: u(64), background: "var(--w-accent2)", flex: "none" }} />
          {p.date && <p className="w-display" style={{ marginTop: u(12), fontSize: u(20) }}>{p.date}</p>}
          {p.city && <p style={{ marginTop: u(4), fontSize: u(14), color: "var(--w-muted)" }}>{p.city}</p>}
        </div>
      </div>
    </div>
  );
}

export const emeraldKankotri: KankotriStyle = {
  match: isEmerald,
  Cover,
  Pages: (p) => fullPages(p, <Cover {...p} />, emeraldKankotri),
  Traditional: emeraldTraditional,
};
