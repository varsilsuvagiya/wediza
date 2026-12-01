import type { ReactNode } from "react";
import type { KankotriStyle } from "../extension";
import { ARCH, Corner } from "./art";

/**
 * Ivory Dynasty Kankotri: pearl-ivory page in a fine champagne double border with embossed-style
 * corners, a slim arch at the head, names in the display font, the programme numbered 01, 02…
 * and the QR in a gold frame. Flat vector, print-safe (no shadows or gradients).
 */

function Frame() {
  const corner = (pos: object, rot: number) => (
    <Corner style={{ position: "absolute", width: "9mm", height: "9mm", transform: `rotate(${rot}deg)`, ...pos }} />
  );
  return (
    <div aria-hidden style={{ position: "absolute", inset: 0, background: "var(--w-bg)", counterReset: "wzi-ev" }}>
      <style>{`.wzi-k-num::before{counter-increment:wzi-ev;content:counter(wzi-ev,decimal-leading-zero)}`}</style>
      <div style={{ position: "absolute", inset: "5mm", border: "0.35mm solid var(--w-line)" }} />
      <div style={{ position: "absolute", inset: "6.6mm", border: "0.15mm solid var(--w-line)" }} />
      {corner({ left: "3mm", top: "3mm" }, 0)}
      {corner({ right: "3mm", top: "3mm" }, 90)}
      {corner({ right: "3mm", bottom: "3mm" }, 180)}
      {corner({ left: "3mm", bottom: "3mm" }, 270)}
    </div>
  );
}

function Invocation({ text }: { text: string; groom: string; bride: string }) {
  return (
    <>
      <svg viewBox="0 0 100 150" style={{ width: "2.4em", height: "3.6em", display: "block", margin: "0 auto" }} aria-hidden>
        <path d={ARCH} fill="none" stroke="var(--w-line)" strokeWidth="2.5" />
        <path d="M50 70c6 9 6 22 0 34-6-12-6-25 0-34zM50 104c-6-8-14-12-22-12 2 8 10 12 22 12zM50 104c6-8 14-12 22-12-2 8-10 12-22 12z" fill="none" stroke="var(--w-line)" strokeWidth="2" />
      </svg>
      <p className="k-accent" style={{ fontSize: "0.95em", marginTop: "0.4em" }}>
        {text}
      </p>
    </>
  );
}

function Marker() {
  return <span className="wzi-k-num k-display" style={{ display: "block", fontSize: "1.15em", color: "var(--w-accent)", lineHeight: 1 }} />;
}

function Qr({ svg, caption }: { svg: string; caption: ReactNode }) {
  return (
    <div>
      <div style={{ border: "0.35mm solid var(--w-line)", padding: "1.2mm" }}>
        <div style={{ border: "0.15mm solid var(--w-line)", padding: "4%", background: "#fff" }}>
          <div className="k-qr" style={{ aspectRatio: "1" }} dangerouslySetInnerHTML={{ __html: svg }} />
        </div>
      </div>
      {caption}
    </div>
  );
}

export const ivoryKankotri: KankotriStyle = {
  match: (c) => c.base === "ivory" || c.sections.find((s) => s.key === "hero")?.variant === "ivory",
  Frame,
  Invocation,
  Marker,
  Qr,
  nameClass: "k-display",
};
