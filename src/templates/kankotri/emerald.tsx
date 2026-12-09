import type { ResolvedConfig } from "../engine/types";
import { ARCH, EmeraldSeal, InlayFlower, Jaali } from "../sections/emerald/art";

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

export const emeraldKankotri: KankotriStyle = {
  match: isEmerald,
  Pages: (p) => fullPages(p, null, emeraldKankotri),
  Traditional: emeraldTraditional,
};
