import { minimalTraditional } from "./traditional";
import type { ReactNode } from "react";
import type { KankotriCoverProps, KankotriStyle } from "../extension";
import { StaticPage, sectionProps } from "../kankotri-static-kit";
import { MINIMAL_CSS, minimalPages } from "./kankotri-pages";
import { MinimalHero } from "./kankotri-static";

/**
 * The Minimal Edit Kankotri: warm-white paper, black editorial type, a running head
 * ("THE WEDDING EDITION") above a hairline, a folio number at the foot, fine hairline programme
 * markers and the QR in a single hairline frame. No ornament.
 */

const meta = {
  fontFamily: "var(--w-font-body)",
  fontSize: "2.2mm",
  letterSpacing: "0.5mm",
  textTransform: "uppercase" as const,
  color: "#454545",
};

function Frame({ page }: { page: number }) {
  return (
    <div aria-hidden style={{ position: "absolute", inset: 0, background: "#F8F7F3", overflow: "hidden" }}>
      {/* Monochrome type: champagne is too pale for print text, so accents print in graphite. */}
      <style>{`.k-accent{color:#454545}.k-rule{background:#171717;width:12%;opacity:.6}`}</style>
      <div style={{ position: "absolute", top: "9mm", left: "12mm", right: "12mm", display: "flex", justifyContent: "space-between", ...meta }}>
        <span>The Wedding Edition</span>
        <span>Vol. 01</span>
      </div>
      <div style={{ position: "absolute", top: "13mm", left: "12mm", right: "12mm", borderTop: "0.2mm solid #171717" }} />
      <div style={{ position: "absolute", bottom: "13mm", left: "12mm", right: "12mm", borderTop: "0.15mm solid #d6d3ca" }} />
      <div style={{ position: "absolute", bottom: "8mm", left: "12mm", right: "12mm", display: "flex", justifyContent: "space-between", ...meta }}>
        <span>A Study in Love</span>
        <span style={{ fontVariantNumeric: "tabular-nums" }}>{String(page + 1).padStart(2, "0")}</span>
      </div>
    </div>
  );
}

/** Invocation set as quiet editorial type: no mark, no ornament. */
function Invocation({ text }: { text: string; groom: string; bride: string }) {
  return (
    <div style={{ textAlign: "center" }}>
      <p style={{ ...meta, color: "#171717", fontSize: "3mm", textTransform: "none", letterSpacing: "0.2mm" }}>{text}</p>
      <div style={{ width: "8mm", height: "0.2mm", background: "#C6AD83", margin: "2.5mm auto 0" }} />
    </div>
  );
}

function Marker() {
  return <span style={{ display: "block", width: "4mm", height: "0.25mm", marginTop: "0.6em", background: "#C6AD83" }} />;
}

function Qr({ svg, caption }: { svg: string; caption: ReactNode }) {
  return (
    <div>
      <div style={{ border: "0.2mm solid #171717", padding: "2mm", background: "#fff" }}>
        <div className="k-qr" style={{ aspectRatio: "1" }} dangerouslySetInnerHTML={{ __html: svg }} />
      </div>
      {caption}
    </div>
  );
}

/** Page 1: the website's hero, on the 559 px page a phone shows. */
function Cover(p: KankotriCoverProps) {
  return (
    <StaticPage p={p} tpl="minimal" css={MINIMAL_CSS}>
      <MinimalHero {...sectionProps(p)} />
    </StaticPage>
  );
}

export const minimalKankotri: KankotriStyle = {
  match: (c) => c.base === "minimal" || c.sections.find((s) => s.key === "hero")?.variant === "minimal",
  Cover,
  Pages: (p) => minimalPages(p, <Cover {...p} />),
  Frame,
  Invocation,
  Marker,
  Qr,
  nameClass: "k-display",
  Traditional: minimalTraditional,
};
