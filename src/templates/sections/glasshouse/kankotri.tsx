import { glasshouseTraditional } from "./traditional";
import type { ReactNode } from "react";
import type { KankotriCoverProps, KankotriStyle } from "../extension";
import { StaticPage, sectionProps } from "../kankotri-static-kit";
import { glasshousePages } from "./kankotri-pages";
import { GlasshouseHero } from "./kankotri-static";
import { ArchLine, Fern, LeafMark } from "./art";

/**
 * Garden Romance Kankotri: ivory paper, the botanical line glasshouse arch at the head, fern
 * corners, a fine champagne double border, small leaf programme markers and the QR in a champagne frame.
 */

const corner = (pos: "tl" | "tr" | "bl" | "br") => {
  const flip = {
    tl: "",
    tr: "scaleX(-1)",
    bl: "scaleY(-1)",
    br: "scale(-1,-1)",
  }[pos];
  return {
    position: "absolute" as const,
    width: "16mm",
    color: "var(--w-accent2)",
    opacity: 0.75,
    top: pos[0] === "t" ? "3mm" : undefined,
    bottom: pos[0] === "b" ? "3mm" : undefined,
    left: pos[1] === "l" ? "3mm" : undefined,
    right: pos[1] === "r" ? "3mm" : undefined,
    transform: `${flip} rotate(-40deg)`,
  };
};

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
      {(["tl", "tr", "bl", "br"] as const).map((c) => (
        <Fern key={c} fill="currentColor" style={corner(c)} />
      ))}
      <div
        style={{
          position: "absolute",
          top: "9mm",
          left: "50%",
          width: "22mm",
          transform: "translateX(-50%)",
          color: "var(--w-accent2)",
        }}
      >
        <ArchLine style={{ display: "block", width: "100%", height: "auto" }} />
      </div>
    </div>
  );
}

function Marker() {
  return (
    <LeafMark
      style={{
        display: "block",
        width: "0.9em",
        height: "0.9em",
        color: "var(--w-accent2)",
      }}
    />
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

/** Page 1: the website's hero, on the 559 px page a phone shows. */
function Cover(p: KankotriCoverProps) {
  return (
    <StaticPage p={p} tpl="glasshouse">
      <GlasshouseHero {...sectionProps(p)} />
    </StaticPage>
  );
}

export const glasshouseKankotri: KankotriStyle = {
  match: (c) =>
    c.base === "glasshouse" ||
    c.sections.find((s) => s.key === "hero")?.variant === "glasshouse",
  Cover,
  Pages: (p) => glasshousePages(p, <Cover {...p} />),
  Frame,
  Marker,
  Qr,
  nameClass: "k-display",
  Traditional: glasshouseTraditional,
};
