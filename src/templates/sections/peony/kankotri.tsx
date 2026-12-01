import type { ReactNode } from "react";
import type { KankotriStyle } from "../extension";
import { PEONY } from "./art";

/**
 * Blush Bloom Kankotri: cream paper, the rendered peony (seen from above) at the head and a half-open
 * bloom in the lower corner, a fine champagne double border, petal programme markers and the QR in a
 * champagne frame.
 */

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
      {/* eslint-disable-next-line @next/next/no-img-element -- static print artwork */}
      <img
        src={PEONY.top.src}
        width={PEONY.top.w}
        height={PEONY.top.h}
        alt=""
        style={{
          position: "absolute",
          top: "-14mm",
          left: "50%",
          width: "46mm",
          height: "auto",
          transform: "translateX(-50%)",
        }}
      />
      {/* eslint-disable-next-line @next/next/no-img-element -- static print artwork */}
      <img
        src={PEONY.half.src}
        width={PEONY.half.w}
        height={PEONY.half.h}
        alt=""
        style={{
          position: "absolute",
          right: "-8mm",
          bottom: "-4mm",
          width: "42mm",
          height: "auto",
          transform: "rotate(-12deg)",
        }}
      />
    </div>
  );
}

function Marker() {
  return (
    <svg
      viewBox="0 0 20 28"
      style={{ display: "block", width: "0.8em", height: "1.1em" }}
      aria-hidden
    >
      <path
        d="M10 1C15 6 19 13 17 20c-1.5 5-5 7-7 7s-5.5-2-7-7C1 13 5 6 10 1Z"
        fill="#D994A5"
      />
    </svg>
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

export const peonyKankotri: KankotriStyle = {
  match: (c) =>
    c.base === "peony" ||
    c.sections.find((s) => s.key === "hero")?.variant === "peony",
  Frame,
  Marker,
  Qr,
  nameClass: "k-display",
};
