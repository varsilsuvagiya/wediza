import { terraTraditional } from "./traditional";
import type { ReactNode } from "react";
import type { KankotriCoverProps, KankotriStyle } from "../extension";
import { StaticPage, sectionProps } from "../kankotri-static-kit";
import { terraPages } from "./kankotri-pages";
import { TerraHero } from "./kankotri-static";

/**
 * Terra Modern Kankotri: cream plaster paper with a fine grain, an arch-topped double frame drawn
 * in bronze and terracotta on every page, a small sandstone arch with the sun at the head,
 * terracotta headings, dark umber text, arch programme markers and the QR in an arch-topped frame.
 */

const grain =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2'/%3E%3CfeColorMatrix values='0 0 0 0 .28 0 0 0 0 .2 0 0 0 0 .15 0 0 0 .07 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")";

function Frame() {
  return (
    <div
      aria-hidden
      style={{
        position: "absolute",
        inset: 0,
        background: "#F7F1E7",
        backgroundImage: grain,
        overflow: "hidden",
      }}
    >
      {/* Small terracotta needs to be darker to print legibly on cream. */}
      <style>{`.k-accent{color:#9A4F37}.k-rule{background:#B76549}`}</style>
      <svg
        viewBox="0 0 100 141"
        preserveAspectRatio="none"
        style={{
          position: "absolute",
          inset: "5mm",
          width: "calc(100% - 10mm)",
          height: "calc(100% - 10mm)",
        }}
      >
        <path
          d="M2 139V40A48 38 0 0 1 98 40v99Z"
          fill="none"
          stroke="#A98260"
          strokeWidth="0.35"
          vectorEffect="non-scaling-stroke"
        />
        <path
          d="M4.2 137V41A45.8 36 0 0 1 95.8 41v96Z"
          fill="none"
          stroke="#B76549"
          strokeWidth="0.25"
          vectorEffect="non-scaling-stroke"
          opacity="0.6"
        />
      </svg>
      {/* sandstone arch with the sun at upper left */}
      <svg
        viewBox="0 0 40 30"
        style={{
          position: "absolute",
          top: "8mm",
          left: "50%",
          width: "14mm",
          transform: "translateX(-50%)",
        }}
      >
        <circle cx="9" cy="7" r="3.2" fill="#D38E70" opacity="0.8" />
        <path
          d="M12 29V16a8 8 0 0 1 16 0v13"
          fill="none"
          stroke="#B76549"
          strokeWidth="1.6"
        />
        <path d="M6 29h28" stroke="#A98260" strokeWidth="0.6" />
      </svg>
    </div>
  );
}

function Marker() {
  return (
    <svg
      viewBox="0 0 10 13"
      style={{
        display: "block",
        width: "0.55em",
        height: "0.75em",
        marginTop: "0.25em",
      }}
      aria-hidden
    >
      <path
        d="M1 12.5V5a4 4 0 0 1 8 0v7.5"
        fill="none"
        stroke="#B76549"
        strokeWidth="1.3"
      />
    </svg>
  );
}

function Qr({ svg, caption }: { svg: string; caption: ReactNode }) {
  return (
    <div>
      <div
        style={{
          border: "0.35mm solid #A98260",
          borderRadius: "999px 999px 0 0",
          padding: "6mm 2mm 2mm",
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
    <StaticPage p={p} tpl="terra">
      <TerraHero {...sectionProps(p)} />
    </StaticPage>
  );
}

export const terraKankotri: KankotriStyle = {
  match: (c) =>
    c.base === "terra" ||
    c.sections.find((s) => s.key === "hero")?.variant === "terra",
  Cover,
  Pages: (p) => terraPages(p, <Cover {...p} />),
  Frame,
  Marker,
  Qr,
  nameClass: "k-display",
  Traditional: terraTraditional,
};
