import { velvetTraditional } from "./traditional";
import type { CSSProperties } from "react";
import type { KankotriCoverProps, KankotriStyle } from "../extension";
import { fullPages } from "../kankotri-full";
import { Corner, Divider, MonogramMedal } from "./art";
import { velvetStrings } from "./strings";
import { siteStrings } from "../../engine/strings";

/** `n` CSS px of the 559 px wide reference page, scaled to the real page. */
const u = (n: number) => `calc(${n} * var(--k-u))`;

/** `max` px, shrunk for long names so they stay on the page. */
const fit = (name: string, max: number) => Math.round(max * Math.max(0.5, Math.min(1, 11 / Math.max(1, Array.from(name).length))));

/** The website hero (the box lid) for print: burgundy velvet, foil frame, monogram medal, names and date. */
function Cover(p: KankotriCoverProps) {
  const v = velvetStrings(p.locale);
  const t = siteStrings(p.locale);
  const [first, second] = p.brideFirst ? [p.bride, p.groom] : [p.groom, p.bride];
  const abs = (o: CSSProperties): CSSProperties => ({ position: "absolute", ...o });
  const gold = "color-mix(in srgb, var(--w-line) 60%, var(--w-surface))";
  const name = (n: string): CSSProperties => ({ display: "block", fontSize: `calc(${fit(n, 61)} * var(--w-scale) * var(--k-u))`, lineHeight: 0.98, overflowWrap: "anywhere" });
  const edge = (inset: string, o: number): CSSProperties => ({ ...abs({ inset }), border: "1px solid var(--w-line)", opacity: o });
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        overflow: "hidden",
        color: "var(--w-surface)",
        fontFamily: "var(--w-font-body)",
        backgroundColor: "var(--w-accent2)",
        backgroundImage:
          "radial-gradient(ellipse 80% 60% at 30% 20%, color-mix(in oklab, var(--w-accent) 70%, transparent) 0%, transparent 70%), radial-gradient(ellipse 70% 50% at 80% 90%, color-mix(in oklab, var(--w-surface) 45%, transparent) 0%, transparent 70%)",
      }}
    >
      <div style={abs({ left: "50%", top: u(72), width: u(128), height: u(128), marginLeft: u(-64), fontSize: u(36) })}>
        <MonogramMedal a={p.groom} b={p.bride} className="size-full" />
      </div>
      {/* The cover plate: foil frame with the text ranged left, as on the website. */}
      <div style={abs({ left: u(16), right: u(16), top: u(232), bottom: u(72) })}>
        <div style={edge("0", 1)} />
        <div style={edge("6px", 0.6)} />
        {[0, 90, 180, 270].map((r) => (
          <Corner
            key={r}
            style={{
              position: "absolute",
              width: u(56),
              height: u(56),
              color: "var(--w-line)",
              top: r === 0 || r === 90 ? 0 : undefined,
              bottom: r === 180 || r === 270 ? 0 : undefined,
              left: r === 0 || r === 270 ? 0 : undefined,
              right: r === 90 || r === 180 ? 0 : undefined,
              transform: `rotate(${r}deg)`,
            }}
          />
        ))}
        <div style={abs({ left: u(28), right: u(28), top: 0, bottom: 0, display: "flex", flexDirection: "column", justifyContent: "center" })}>
          <p style={{ fontSize: u(11.5), color: gold, textTransform: p.locale === "en" ? "uppercase" : undefined, letterSpacing: p.locale === "en" ? "0.24em" : undefined }}>{t.ourWedding}</p>
          <h1 className="w-display" style={{ margin: `${u(24)} 0 0`, fontWeight: 400 }}>
            <span style={name(first)}>{first}</span>
            <span className="w-script" style={{ display: "block", paddingLeft: "12%", fontSize: u(33), color: gold, margin: `${u(4)} 0` }}>{t.and}</span>
            <span style={{ ...name(second), paddingLeft: "6%" }}>{second}</span>
          </h1>
          <div style={{ marginTop: u(32), display: "flex", alignItems: "center", gap: u(16) }}>
            <span style={{ width: u(56), height: 1, background: "var(--w-line)", flex: "none" }} />
            {p.date && <p style={{ fontSize: u(20), lineHeight: 1.2, fontFamily: "var(--wf-marcellus), var(--w-font-display), serif" }}>{p.date}</p>}
          </div>
          {p.city && <p style={{ marginTop: u(8), fontSize: u(14), color: gold }}>{p.city}</p>}
          <p style={{ marginTop: u(24), maxWidth: u(448), fontSize: u(16), lineHeight: 1.6 }}>{v.invited}</p>
        </div>
      </div>
    </div>
  );
}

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

const style = { Frame: VelvetFrame, Invocation: VelvetInvocation, Marker: Lozenge, nameClass: "k-display" } as const;

function Rule() {
  return <Divider className="h-4 w-40" />;
}

export const velvetKankotri: KankotriStyle = {
  match: (c) => c.base === "velvet" || c.sections.find((s) => s.key === "hero")?.variant === "velvet",
  Cover,
  Pages: (p) =>
    fullPages(p, <Cover {...p} />, {
      ...style,
      Rule,
      Crest: () => (
        <div style={{ position: "absolute", inset: 0, fontSize: 18 }}>
          <MonogramMedal a={p.groom} b={p.bride} className="size-full" />
        </div>
      ),
      finale: {
        en: { line: velvetStrings("en").finalLine },
        gu: { line: velvetStrings("gu").finalLine },
        hi: { line: velvetStrings("hi").finalLine },
      },
    }),
  ...style,
  Traditional: velvetTraditional,
};
