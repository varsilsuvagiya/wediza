import type { KankotriStyle } from "../extension";
import { Corner, MonogramMedal } from "./art";

/**
 * Velvet Maharaja printed Kankotri: a burgundy border band around a parchment field, a double
 * antique-gold rule with engraved corners, the rosette monogram heading the invocation and small
 * lozenge markers on the programme. Flat colours only (no textures) so it prints cleanly.
 */
function VelvetFrame() {
  const inset = { position: "absolute", inset: "4.5%" } as const;
  return (
    <div aria-hidden style={{ position: "absolute", inset: 0 }}>
      <div style={{ position: "absolute", inset: 0, border: "5mm solid var(--w-accent2)" }} />
      <div style={{ ...inset, border: "0.5mm solid var(--w-line)" }} />
      <div style={{ position: "absolute", inset: "5.6%", border: "0.25mm solid var(--w-line)" }} />
      {[0, 90, 180, 270].map((r) => (
        <Corner
          key={r}
          style={{
            position: "absolute",
            width: "13%",
            height: "auto",
            aspectRatio: "1",
            color: "var(--w-line)",
            top: r === 0 || r === 90 ? "4.5%" : undefined,
            bottom: r === 180 || r === 270 ? "4.5%" : undefined,
            left: r === 0 || r === 270 ? "4.5%" : undefined,
            right: r === 90 || r === 180 ? "4.5%" : undefined,
            transform: `rotate(${r}deg)`,
          }}
        />
      ))}
    </div>
  );
}

function VelvetInvocation({ text, groom, bride }: { text: string; groom: string; bride: string }) {
  return (
    <>
      <MonogramMedal a={groom} b={bride} className="mx-auto size-[4.2em] text-[1.25em]" />
      <p className="k-accent" style={{ fontSize: "0.95em", marginTop: "0.5em" }}>
        {text}
      </p>
    </>
  );
}

function Lozenge() {
  return (
    <svg viewBox="0 0 12 16" style={{ width: "0.9em", height: "1.2em", display: "block" }} aria-hidden>
      <path d="M6 1l5 7-5 7-5-7z" fill="var(--w-accent2)" stroke="var(--w-line)" strokeWidth="0.8" />
    </svg>
  );
}

export const velvetKankotri: KankotriStyle = {
  match: (c) => c.base === "velvet" || c.sections.find((s) => s.key === "hero")?.variant === "velvet",
  Frame: VelvetFrame,
  Invocation: VelvetInvocation,
  Marker: Lozenge,
  nameClass: "k-display",
};
