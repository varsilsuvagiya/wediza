import type { ReactNode } from "react";
import type { KankotriStyle } from "../extension";
import { Corner, Painted, Rose, Bud, Leaf, Rosebud } from "./art";

/**
 * Rose Garden Kankotri: ivory paper, a rose arrangement at the head, sprigs in the corners, rosewood
 * text, champagne rules, rosebud programme markers and the QR in a floral frame. Flat vector (the
 * watercolour filter is skipped) so it prints cleanly.
 */

function Frame() {
  const corner = (pos: object, kind: 1 | 2 | 3 | 4, t: string) => (
    <Corner
      flat
      kind={kind}
      style={{
        position: "absolute",
        width: "16mm",
        height: "16mm",
        transform: t,
        ...pos,
      }}
    />
  );
  return (
    <div
      aria-hidden
      style={{ position: "absolute", inset: 0, background: "var(--w-bg)" }}
    >
      {/* Dusty rose is too light for printed text (≈2.8:1): accent text uses a rose deepened toward rosewood. */}
      <style>{`.k-accent{color:color-mix(in oklab,var(--w-accent) 45%,var(--w-text))}`}</style>
      <div
        style={{
          position: "absolute",
          inset: "6mm",
          border: "0.3mm solid var(--w-line)",
          borderRadius: "3mm",
        }}
      />
      {corner({ left: "2mm", top: "2mm" }, 2, "none")}
      {corner({ right: "2mm", top: "2mm" }, 3, "scaleX(-1)")}
      {corner({ right: "2mm", bottom: "2mm" }, 4, "rotate(180deg)")}
      {corner({ left: "2mm", bottom: "2mm" }, 1, "scaleY(-1)")}
    </div>
  );
}

function Invocation({ text }: { text: string; groom: string; bride: string }) {
  return (
    <>
      <Painted
        flat
        viewBox="0 0 200 90"
        style={{ width: "9em", height: "4em", margin: "0 auto" }}
        wash={
          <>
            <Leaf x={100} y={55} s={50} rot={195} />
            <Leaf x={100} y={55} s={50} rot={-15} />
            <Rose x={100} y={44} r={26} />
            <Rose x={64} y={58} r={16} tone={1} />
            <Rose x={136} y={58} r={16} tone={1} />
            <Bud x={36} y={66} s={0.8} rot={-80} />
            <Bud x={164} y={66} s={0.8} rot={80} />
          </>
        }
      />
      <p
        className="k-accent"
        style={{ fontSize: "0.95em", marginTop: "0.4em" }}
      >
        {text}
      </p>
    </>
  );
}

function Marker() {
  return (
    <span style={{ display: "block", width: "0.9em", height: "1.4em" }}>
      <Rosebud className="size-full" />
    </span>
  );
}

function Qr({ svg, caption }: { svg: string; caption: ReactNode }) {
  return (
    <div style={{ position: "relative" }}>
      <div
        style={{
          border: "0.3mm solid var(--w-line)",
          borderRadius: "2mm",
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
      <Corner
        flat
        kind={4}
        style={{
          position: "absolute",
          left: "-3mm",
          top: "-3mm",
          width: "9mm",
          height: "9mm",
        }}
      />
      <Corner
        flat
        kind={2}
        style={{
          position: "absolute",
          right: "-3mm",
          bottom: "-3mm",
          width: "9mm",
          height: "9mm",
          transform: "rotate(180deg)",
        }}
      />
      {caption}
    </div>
  );
}

export const roseKankotri: KankotriStyle = {
  match: (c) =>
    c.base === "rose" ||
    c.sections.find((s) => s.key === "hero")?.variant === "rose",
  Frame,
  Invocation,
  Marker,
  Qr,
  nameClass: "k-display",
};
