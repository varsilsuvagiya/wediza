import { velvetTraditional } from "./traditional";
import type { CSSProperties } from "react";
import type { KankotriCoverProps, KankotriStyle } from "../extension";
import { fullPages } from "../kankotri-full";
import { Corner, Divider, MonogramMedal } from "./art";
import { velvetStrings } from "./strings";

/** `n` CSS px of the 559 px wide reference page, scaled to the real page. */
const u = (n: number) => `calc(${n} * var(--k-u))`;

/** The website hero (the box lid) for print: burgundy velvet, foil frame, names, date, monogram medal and spray. */
function Cover(p: KankotriCoverProps) {
  const v = velvetStrings(p.locale);
  const [first, second] = p.brideFirst ? [p.bride, p.groom] : [p.groom, p.bride];
  const abs = (o: CSSProperties): CSSProperties => ({ position: "absolute", ...o });
  const gold = "color-mix(in srgb, var(--w-line) 60%, var(--w-surface))";
  const name: CSSProperties = { display: "block", fontSize: u(54), lineHeight: 0.98, wordBreak: "break-word" };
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
          "radial-gradient(ellipse 80% 60% at 30% 20%, color-mix(in oklab, var(--w-accent) 70%, transparent) 0%, transparent 70%), radial-gradient(ellipse 70% 50% at 80% 90%, color-mix(in oklab, var(--w-text) 45%, transparent) 0%, transparent 70%)",
      }}
    >
      <div style={abs({ left: u(24), right: u(24), top: u(40), bottom: u(40) })}>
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
      </div>
      <div style={abs({ left: "50%", top: u(74), width: u(120), height: u(120), marginLeft: u(-60), fontSize: u(34) })}>
        <MonogramMedal a={p.groom} b={p.bride} className="size-full" />
      </div>
      <div style={abs({ left: u(52), right: u(52), top: u(214), textAlign: "center" })}>
        <p style={{ fontSize: u(11.5), color: gold, textTransform: p.locale === "en" ? "uppercase" : undefined, letterSpacing: p.locale === "en" ? "0.24em" : undefined }}>{p.title}</p>
        <h1 className="w-display" style={{ margin: `${u(14)} 0 0`, fontWeight: 400 }}>
          <span style={name}>{first}</span>
          <span className="w-script" style={{ display: "block", fontSize: u(30), color: gold, margin: `${u(4)} 0` }}>&amp;</span>
          <span style={name}>{second}</span>
        </h1>
        <div style={{ marginTop: u(20), display: "flex", alignItems: "center", justifyContent: "center", gap: u(12) }}>
          <span style={{ width: u(40), height: 1, background: "var(--w-line)" }} />
          {p.date && <p style={{ fontSize: u(17), lineHeight: 1.2 }}>{p.date}</p>}
        </div>
        {p.city && <p style={{ marginTop: u(6), fontSize: u(13), color: gold }}>{p.city}</p>}
        <p style={{ marginTop: u(14), fontSize: u(14), lineHeight: 1.5 }}>{v.invited}</p>
      </div>
      <div style={abs({ left: "50%", bottom: u(60), width: u(120), marginLeft: u(-60), display: "flex", justifyContent: "center" })}>
        <Divider className="w-[120px]" />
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
