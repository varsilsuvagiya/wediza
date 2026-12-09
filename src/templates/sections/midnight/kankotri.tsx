import { midnightTraditional } from "./traditional";
import type { CSSProperties } from "react";
import type { KankotriCoverProps, KankotriStyle } from "../extension";
import { siteStrings } from "../../engine/strings";
import { fullPages } from "../kankotri-full";
import { Astrolabe, Moon, PhaseDivider, Star, Star8, StarField, STAR4 } from "./art";
import { midnightStrings } from "./strings";

/**
 * Midnight Royale style for the printed Kankotri: a navy page (the palette background) inside a
 * gold double ring border with degree ticks, a scatter of fine stars, a moon-and-ring crest over
 * the invocation, star markers on the programme and the QR code inside a gold ring. Vector only;
 * colours come from the palette variables so the print matches the site.
 * The cover is the website hero rebuilt for print (sizes are `--k-u` units, see KankotriCoverProps); the
 * "full invitation" (`Pages`) is the website section by section, see ../kankotri-full.tsx.
 */

/** `n` CSS px of the 559 px wide reference page, scaled to the real page. */
const u = (n: number) => `calc(${n} * var(--k-u))`;

function Cover(p: KankotriCoverProps) {
  const m = midnightStrings(p.locale);
  const t = siteStrings(p.locale);
  const [first, second] = p.brideFirst ? [p.bride, p.groom] : [p.groom, p.bride];
  const abs = (s: CSSProperties): CSSProperties => ({ position: "absolute", ...s });
  const big: CSSProperties = { display: "block", fontSize: u(64.57), lineHeight: 1.02 };
  const muted: CSSProperties = { color: "var(--w-muted)", fontSize: u(14), lineHeight: u(20) };
  const label: CSSProperties = {
    color: "color-mix(in oklab, var(--w-accent) 62%, var(--w-text))",
    fontSize: u(11.52),
    lineHeight: 1.5,
    letterSpacing: p.locale === "en" ? "0.22em" : "0.02em",
    textTransform: p.locale === "en" ? "uppercase" : undefined,
  };
  const dm = (o: Intl.DateTimeFormatOptions) => (p.isoDate ? new Intl.DateTimeFormat(`${p.locale}-IN`, { ...o, timeZone: "UTC" }).format(new Date(`${p.isoDate}T00:00:00Z`)) : "");
  return (
    <div style={{ position: "absolute", inset: 0, overflow: "hidden", background: "radial-gradient(ellipse 90% 70% at 70% 15%, var(--w-accent2) 0%, var(--w-bg) 62%)", color: "var(--w-text)", fontFamily: "var(--w-font-body)" }}>
      {/* the website hero is 892 px tall (its content is taller than the screen); the page shows its top 794 px */}
      <div style={abs({ left: 0, top: 0, width: "100%", height: u(892) })}>
        <StarField count={48} className="absolute inset-0 size-full" />
        <div style={abs({ top: u(44.6), right: u(22.36), width: u(112) })}>
          <Moon className="w-full" />
        </div>
        <div style={abs({ left: u(-40.5), top: u(64), width: u(640), height: u(640), display: "grid", placeItems: "center" })}>
          <Astrolabe className="absolute inset-0 size-full" />
          <div style={{ position: "relative", maxWidth: "72%", display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center" }}>
            <p style={label}>{m.honour}</p>
            <p className="w-body" style={{ ...muted, marginTop: u(8) }}>
              {t.ourWedding}
            </p>
            <h1 className="w-display" style={{ margin: `${u(16)} 0`, fontSize: u(16), lineHeight: 1.02, fontWeight: 400, wordBreak: "break-word" }}>
              <span style={big}>{first}</span>
              <span style={{ margin: `${u(8)} 0`, display: "flex", alignItems: "center", justifyContent: "center", gap: u(12), color: "var(--w-accent)", fontSize: u(16), lineHeight: u(24) }}>
                <Star className="size-3" style={{ width: u(12), height: u(12) }} />
                <span className="w-body">{t.and}</span>
                <Star className="size-3" style={{ width: u(12), height: u(12) }} />
              </span>
              <span style={big}>{second}</span>
            </h1>
            {p.city && (
              <p className="w-body" style={muted}>
                {p.city}
              </p>
            )}
          </div>
        </div>
        {p.isoDate && (
          <div style={abs({ left: "50%", top: u(664), width: u(112), height: u(112), marginLeft: u(-56), display: "grid", placeItems: "center" })}>
            <Star8 className="absolute inset-0 size-full" fill="color-mix(in oklab, var(--w-accent) 18%, var(--w-surface))" />
            <svg viewBox="-1 -1 2 2" style={abs({ inset: "14%", width: "72%", height: "72%" })} aria-hidden>
              <circle r="0.97" fill="var(--w-surface)" stroke="var(--w-accent)" strokeWidth="0.03" />
            </svg>
            <p style={{ position: "relative", textAlign: "center", lineHeight: 1 }}>
              <span className="w-body" style={{ display: "block", fontSize: u(10.4), color: "var(--w-muted)" }}>{dm({ month: "short" })}</span>
              <span className="w-display" style={{ display: "block", fontSize: u(30), lineHeight: u(36), color: "var(--w-accent)" }}>{dm({ day: "numeric" })}</span>
              <span className="w-body" style={{ display: "block", fontSize: u(10.4), color: "var(--w-muted)" }}>{dm({ year: "numeric" })}</span>
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

function MidnightFrame({ page }: { page: number }) {
  const box = { position: "absolute", inset: "4.5%", border: "0.5mm solid var(--w-accent)" } as const;
  return (
    <div aria-hidden style={{ position: "absolute", inset: 0, background: "var(--w-bg)" }}>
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

function MidnightRule() {
  return <PhaseDivider className="h-4 w-full" />;
}

function MidnightCrest() {
  return (
    <>
      <Astrolabe className="absolute inset-0 size-full" />
      <Moon className="absolute inset-[22%] size-[56%]" halo={false} phase={14} />
    </>
  );
}

const style = { Frame: MidnightFrame, Invocation: MidnightInvocation, Marker: StarMarker, Qr: RingQr, nameClass: "k-display" } as const;

export const midnightKankotri: KankotriStyle = {
  match: (c) => c.base === "midnight" || c.sections.find((s) => s.key === "hero")?.variant === "midnight",
  Cover,
  Pages: (p) =>
    fullPages(p, <Cover {...p} />, {
      ...style,
      Rule: MidnightRule,
      Crest: MidnightCrest,
      finale: {
        en: { line: midnightStrings("en").untilThen },
        gu: { line: midnightStrings("gu").untilThen },
        hi: { line: midnightStrings("hi").untilThen },
      },
    }),
  ...style,
  Traditional: midnightTraditional,
};
