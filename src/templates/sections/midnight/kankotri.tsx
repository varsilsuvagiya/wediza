import type { KankotriStyle } from "../extension";
import { Astrolabe, Moon, Star8, StarField, STAR4 } from "./art";

/**
 * Midnight Royale style for the printed Kankotri: a navy page (the palette background) inside a
 * gold double ring border with degree ticks, a scatter of fine stars, a moon-and-ring crest over
 * the invocation, star markers on the programme and the QR code inside a gold ring. Vector only;
 * colours come from the palette variables so the print matches the site.
 */
function MidnightFrame({ page }: { page: number }) {
  const box = { position: "absolute", inset: "4.5%", border: "0.5mm solid var(--w-accent)" } as const;
  return (
    <div aria-hidden style={{ position: "absolute", inset: 0 }}>
      <StarField count={46} seed={71 + page} className="absolute inset-0 size-full opacity-70" />
      <div style={box} />
      <div style={{ ...box, inset: "6%", borderWidth: "0.2mm", opacity: 0.8 }} />
      {(["top", "bottom"] as const).map((side) => (
        <div key={side} style={{ position: "absolute", left: "50%", [side]: "1.6%", width: "8%", aspectRatio: "1", transform: "translateX(-50%)" }}>
          <Astrolabe className="size-full" />
        </div>
      ))}
      {(["left", "right"] as const).flatMap((x) =>
        (["top", "bottom"] as const).map((y) => (
          <div key={x + y} style={{ position: "absolute", [x]: "3.4%", [y]: "3.4%", width: "3%", aspectRatio: "1", background: "var(--w-bg)" }}>
            <Star8 className="size-full" />
          </div>
        )),
      )}
    </div>
  );
}

function MidnightInvocation({ text }: { text: string; groom: string; bride: string }) {
  return (
    <>
      <div style={{ position: "relative", width: "4.2em", height: "4.2em", margin: "0 auto" }}>
        <Astrolabe className="absolute inset-0 size-full" />
        <Moon className="absolute inset-[22%] size-[56%]" halo={false} phase={14} />
      </div>
      <p className="k-accent" style={{ fontSize: "0.95em", marginTop: "0.5em" }}>
        {text}
      </p>
    </>
  );
}

function StarMarker() {
  return (
    <svg viewBox="-1 -1 2 2" style={{ width: "1.1em", height: "1.1em", display: "block" }} aria-hidden>
      <path d={STAR4} fill="var(--w-accent)" />
    </svg>
  );
}

/** QR (kept square, on white so it scans) inside a gold ring. */
function RingQr({ svg }: { svg: string }) {
  return (
    <div style={{ position: "relative", width: "100%", aspectRatio: "1", display: "grid", placeItems: "center" }}>
      <Astrolabe className="absolute inset-0 size-full" />
      <div className="k-qr" style={{ position: "relative", width: "56%", background: "#fff", padding: "4%" }} dangerouslySetInnerHTML={{ __html: svg }} />
    </div>
  );
}

export const midnightKankotri: KankotriStyle = {
  match: (c) => c.base === "midnight" || c.sections.find((s) => s.key === "hero")?.variant === "midnight",
  Frame: MidnightFrame,
  Invocation: MidnightInvocation,
  Marker: StarMarker,
  Qr: RingQr,
  nameClass: "k-display",
};
