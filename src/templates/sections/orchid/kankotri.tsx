import type { ReactNode } from "react";
import type { KankotriStyle } from "../extension";
import { BudStem, Divider, GoldOrchid, SingleBloom } from "./art";

/**
 * Orchid Elegance Kankotri: pearl paper, a white orchid at the head, a fine champagne border, display
 * names, small orchid-bud programme markers and the QR in a gold frame. Flat vector (no gradients or
 * shadow filter) so it prints cleanly.
 */

function Frame() {
  return (
    <div
      aria-hidden
      style={{ position: "absolute", inset: 0, background: "var(--w-bg)" }}
    >
      {/* Deep sage passes AA on pearl; keep accent text in it rather than the soft sage. */}
      <style>{`.k-accent{color:var(--w-accent)}`}</style>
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
          opacity: 0.6,
        }}
      />
      <GoldOrchid
        style={{
          position: "absolute",
          left: "3mm",
          top: "3mm",
          width: "7mm",
          height: "7mm",
        }}
      />
      <GoldOrchid
        style={{
          position: "absolute",
          right: "3mm",
          bottom: "3mm",
          width: "7mm",
          height: "7mm",
        }}
      />
    </div>
  );
}

function Invocation({ text }: { text: string; groom: string; bride: string }) {
  return (
    <>
      <span
        style={{
          display: "block",
          width: "3.4em",
          height: "3.4em",
          margin: "0 auto",
        }}
      >
        <SingleBloom flat className="size-full" />
      </span>
      <Divider kind={1} className="mt-1" />
      <p
        className="k-accent"
        style={{ fontSize: "0.95em", marginTop: "0.3em" }}
      >
        {text}
      </p>
    </>
  );
}

function Marker() {
  return (
    <span style={{ display: "block", width: "0.9em", height: "1.4em" }}>
      <BudStem flat className="size-full" />
    </span>
  );
}

function Qr({ svg, caption }: { svg: string; caption: ReactNode }) {
  return (
    <div style={{ position: "relative" }}>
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

export const orchidKankotri: KankotriStyle = {
  match: (c) =>
    c.base === "orchid" ||
    c.sections.find((s) => s.key === "hero")?.variant === "orchid",
  Frame,
  Invocation,
  Marker,
  Qr,
  nameClass: "k-display",
};
