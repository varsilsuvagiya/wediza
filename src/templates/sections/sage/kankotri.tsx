import { sageTraditional } from "./traditional";
import type { ReactNode } from "react";
import type { KankotriCoverProps, KankotriStyle } from "../extension";
import { StaticPage, sectionProps } from "../kankotri-static-kit";
import { sagePages } from "./kankotri-pages";
import { SageHero } from "./kankotri-static";
import { Leaf, OliveBranch } from "./art";

/**
 * Sage & Silk Kankotri: handmade ivory paper, a single champagne hairline frame with a second
 * inset line, olive sprigs drawn in one sage hairline at opposite corners, deep sage display type,
 * small leaf programme markers and the QR in a champagne frame. A stationery set, not a screenshot.
 */

function Frame({ page }: { page: number }) {
  const odd = page % 2 === 1;
  return (
    <div
      aria-hidden
      style={{
        position: "absolute",
        inset: 0,
        backgroundColor: "#F6F2E7",
        backgroundImage: "url(/templates/sage/paper.webp)",
        backgroundSize: "120mm",
        overflow: "hidden",
      }}
    >
      <style>{`.k-accent{color:#56695A}.k-rule{background:#C6AE82;width:16%;height:0.25mm!important;opacity:1}.k-display{color:#3E433D;font-weight:400}.k-cover{border-radius:0!important;border:0!important;box-shadow:0 0 0 2.5mm #EAE5D9,0 0 0 2.8mm #C6AE82}.k-sage-line{fill:none;stroke:#8F9772;stroke-width:0.8;stroke-linecap:round}.k-sage-line path{vector-effect:non-scaling-stroke}.k-sage-leaf{fill:#A7B5A0;stroke:#667B68;stroke-width:.6}`}</style>
      <div style={{ position: "absolute", inset: "8mm", border: "0.3mm solid #C6AE82" }} />
      <div style={{ position: "absolute", inset: "9.6mm", border: "0.15mm solid rgba(198,174,130,0.55)" }} />
      <OliveBranch
        className="k-sage-line"
        draw={false}
        style={{ position: "absolute", width: odd ? "30mm" : "46mm", top: "4mm", right: "3mm", transform: odd ? "rotate(4deg)" : "rotate(6deg)", opacity: odd ? 0.8 : 1 }}
      />
      <OliveBranch
        className="k-sage-line"
        draw={false}
        style={{ position: "absolute", width: "34mm", bottom: odd ? undefined : "4mm", top: odd ? "4mm" : undefined, left: "3mm", transform: odd ? "rotate(-6deg) scaleX(-1)" : "rotate(186deg)", opacity: 0.85 }}
      />
    </div>
  );
}

function Marker() {
  return (
    <span style={{ display: "block", width: "3mm", height: "3mm", marginTop: "0.25em" }}>
      <Leaf className="k-sage-leaf" />
    </span>
  );
}

function Qr({ svg, caption }: { svg: string; caption: ReactNode }) {
  return (
    <div>
      <div style={{ border: "0.25mm solid #C6AE82", padding: "2.2mm", background: "#FAF8F1" }}>
        <div className="k-qr" style={{ aspectRatio: "1" }} dangerouslySetInnerHTML={{ __html: svg }} />
      </div>
      {caption}
    </div>
  );
}

/** Page 1: the website's hero, on the 559 px page a phone shows. */
function Cover(p: KankotriCoverProps) {
  return (
    <StaticPage p={p} tpl="sage">
      <SageHero {...sectionProps(p)} />
    </StaticPage>
  );
}

export const sageKankotri: KankotriStyle = {
  match: (c) => c.base === "sage" || c.sections.find((s) => s.key === "hero")?.variant === "sage",
  Cover,
  Pages: (p) => sagePages(p, <Cover {...p} />),
  Frame,
  Marker,
  Qr,
  nameClass: "k-display",
  Traditional: sageTraditional,
};
