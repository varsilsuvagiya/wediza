import { monoTraditional } from "./traditional";
import type { ReactNode } from "react";
import type { KankotriCoverProps, KankotriStyle } from "../extension";
import { StaticPage, sectionProps } from "../kankotri-static-kit";
import { monoPages } from "./kankotri-pages";
import { MonoHero } from "./kankotri-static";

/**
 * Monochrome Love Kankotri: film-ivory pages, black type, one thin black border, film edge codes
 * at head and foot, small sprocket marks down both margins, square programme markers and the QR
 * in a black hairline frame. The cover photo uses the admin treatment, else black and white.
 */

const code = {
  fontFamily: "var(--wf-ibm-plex-mono), ui-monospace, monospace",
  fontSize: "2mm",
  letterSpacing: "0.45mm",
  textTransform: "uppercase" as const,
  color: "#444444",
};

function Frame({ page }: { page: number }) {
  const holes = Array.from({ length: 22 });
  return (
    <div
      aria-hidden
      style={{
        position: "absolute",
        inset: 0,
        background: "#F3F0E9",
        overflow: "hidden",
      }}
    >
      {/* Small text prints in black; untreated cover photos print in black and white. */}
      <style>{`.k-accent{color:#080808}.k-rule{background:#080808;width:14%;opacity:.7}.k-cover:not([data-treatment]){filter:grayscale(1)}.k-cover{border-radius:0!important;border-color:#080808!important}`}</style>
      <div
        style={{
          position: "absolute",
          inset: "9mm",
          border: "0.25mm solid #080808",
        }}
      />
      {(["left", "right"] as const).map((side) => (
        <div
          key={side}
          style={{
            position: "absolute",
            top: "14mm",
            bottom: "14mm",
            [side]: "3.2mm",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
          }}
        >
          {holes.map((_, i) => (
            <span
              key={i}
              style={{
                display: "block",
                width: "2.2mm",
                height: "1.5mm",
                borderRadius: "0.3mm",
                background: "#202020",
                opacity: 0.18,
              }}
            />
          ))}
        </div>
      ))}
      <div
        style={{
          position: "absolute",
          top: "4.6mm",
          left: "12mm",
          right: "12mm",
          display: "flex",
          justifyContent: "space-between",
          ...code,
        }}
      >
        <span>Reel 01 · A love in black &amp; white</span>
        <span>Frame {String(page + 1).padStart(3, "0")}</span>
      </div>
      <div
        style={{
          position: "absolute",
          bottom: "4.6mm",
          left: "12mm",
          right: "12mm",
          display: "flex",
          justifyContent: "space-between",
          ...code,
        }}
      >
        <span>Monochrome Love</span>
        <span>35mm</span>
      </div>
    </div>
  );
}

function Marker() {
  return (
    <span
      style={{
        display: "block",
        width: "1.6mm",
        height: "1.6mm",
        marginTop: "0.45em",
        background: "#080808",
      }}
    />
  );
}

function Qr({ svg, caption }: { svg: string; caption: ReactNode }) {
  return (
    <div>
      <div
        style={{
          border: "0.25mm solid #080808",
          padding: "2mm",
          background: "#fff",
        }}
      >
        <div
          className="k-qr"
          style={{ aspectRatio: "1" }}
          dangerouslySetInnerHTML={{ __html: svg }}
        />
      </div>
      {caption}
    </div>
  );
}

/** Page 1: the website's hero, on the 559 px page a phone shows. */
function Cover(p: KankotriCoverProps) {
  return (
    <StaticPage p={p} tpl="mono">
      <MonoHero {...sectionProps(p)} />
    </StaticPage>
  );
}

export const monoKankotri: KankotriStyle = {
  match: (c) =>
    c.base === "mono" ||
    c.sections.find((s) => s.key === "hero")?.variant === "mono",
  Cover,
  Pages: (p) => monoPages(p, <Cover {...p} />),
  Frame,
  Marker,
  Qr,
  nameClass: "k-display",
  Traditional: monoTraditional,
};
