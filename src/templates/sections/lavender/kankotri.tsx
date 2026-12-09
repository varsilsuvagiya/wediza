import { lavenderTraditional } from "./traditional";
import type { ReactNode } from "react";
import type { KankotriCoverProps, KankotriStyle } from "../extension";
import { StaticPage, sectionProps } from "../kankotri-static-kit";
import { lavenderPages } from "./kankotri-pages";
import { LavenderHero } from "./kankotri-static";
import { Crescent, Sprig, SprigCorner } from "./art";

/**
 * Lavender Dreams Kankotri: moonlight-ivory paper, a lavender sprig pair and thin gold crescent at
 * the head, sprig corners, a fine champagne double border, deep violet text, small sprig programme
 * markers and the QR in a champagne frame. Flat vector only.
 */

const corner = (pos: "tl" | "tr" | "bl" | "br") => ({
  position: "absolute" as const,
  width: "18mm",
  height: "18mm",
  top: pos[0] === "t" ? "3mm" : undefined,
  bottom: pos[0] === "b" ? "3mm" : undefined,
  left: pos[1] === "l" ? "3mm" : undefined,
  right: pos[1] === "r" ? "3mm" : undefined,
  transform: { tl: "", tr: "scaleX(-1)", bl: "scaleY(-1)", br: "scale(-1,-1)" }[
    pos
  ],
});

function Frame() {
  return (
    <div
      aria-hidden
      style={{
        position: "absolute",
        inset: 0,
        background: "var(--w-bg)",
        color: "var(--w-accent)",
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
        <SprigCorner key={c} style={corner(c)} />
      ))}
      <div
        style={{
          position: "absolute",
          top: "8mm",
          left: "50%",
          transform: "translateX(-50%)",
          display: "flex",
          alignItems: "flex-end",
          gap: "1.5mm",
        }}
      >
        <Sprig
          style={{ width: "3mm", height: "12mm", transform: "rotate(-24deg)" }}
        />
        <Crescent style={{ width: "7mm", height: "7mm" }} />
        <Sprig
          style={{ width: "3mm", height: "12mm", transform: "rotate(24deg)" }}
        />
      </div>
    </div>
  );
}

function Marker() {
  return (
    <Sprig style={{ display: "block", width: "0.4em", height: "1.1em" }} />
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
    <StaticPage p={p} tpl="lavender">
      <LavenderHero {...sectionProps(p)} />
    </StaticPage>
  );
}

export const lavenderKankotri: KankotriStyle = {
  match: (c) =>
    c.base === "lavender" ||
    c.sections.find((s) => s.key === "hero")?.variant === "lavender",
  Cover,
  Pages: (p) => lavenderPages(p, <Cover {...p} />),
  Frame,
  Marker,
  Qr,
  nameClass: "k-display",
  Traditional: lavenderTraditional,
};
