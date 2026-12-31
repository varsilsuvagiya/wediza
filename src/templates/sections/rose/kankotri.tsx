import { roseTraditional } from "./traditional";
import type { CSSProperties, ReactNode } from "react";
import type { KankotriCoverProps, KankotriStyle } from "../extension";
import { fullPages } from "../kankotri-full";
import { C, Corner, Divider, Painted, Rose, Bud, Leaf, Rosebud } from "./art";
import { roseStrings } from "./strings";
import { siteStrings } from "../../engine/strings";
import { tr } from "../../engine/style";

/** `n` CSS px of the 559 px wide reference page, scaled to the real page. */
const u = (n: number) => `calc(${n} * var(--k-u))`;
/** `max` px, shrunk for long names so they stay on the page. */
const fit = (name: string, max: number) => Math.round(max * Math.max(0.5, Math.min(1, 11 / Math.max(1, Array.from(name).length))));
const ink = (stroke: string, width = 1): CSSProperties => ({ fill: "none", stroke, strokeWidth: width, strokeLinecap: "round", strokeLinejoin: "round" });

/** The website's hero arrangement, flat (no watercolour filter) so it prints cleanly. */
function Arrangement({ className }: { className?: string }) {
  return (
    <Painted
      flat
      viewBox="0 0 420 380"
      className={className}
      wash={
        <>
          <Leaf x={250} y={150} s={90} rot={160} />
          <Leaf x={330} y={170} s={80} rot={110} />
          <Leaf x={190} y={210} s={70} rot={140} />
          <Leaf x={380} y={260} s={60} rot={70} />
          <Leaf x={140} y={120} s={60} rot={200} />
          <Rose x={300} y={110} r={72} rot={8} />
          <Rose x={180} y={175} r={52} rot={-20} tone={1} />
          <Rose x={360} y={245} r={42} rot={40} />
          <Bud x={95} y={150} s={1.6} rot={-70} />
          <Bud x={250} y={300} s={1.4} rot={200} />
          <Bud x={400} y={330} s={1.1} rot={170} />
        </>
      }
      inkLayer={
        <>
          <path d="M110 155C140 150 160 165 180 175" style={ink(C.green, 1)} />
          <path d="M252 288C262 250 280 200 300 170" style={ink(C.green, 1)} />
          <path d="M398 318C385 300 372 280 362 262" style={ink(C.green, 0.9)} />
          <path d="M60 90C120 70 200 40 300 30" style={ink(C.green, 0.7)} />
          <path d="M40 300C120 300 200 330 300 360" style={ink(C.line, 0.8)} />
        </>
      }
    />
  );
}

/** The website hero for print: ivory paper, the rose arrangement from the top-right, names, rule, date, family names. */
function Cover(p: KankotriCoverProps) {
  const s = roseStrings[p.locale];
  const [first, second] = p.brideFirst ? [p.bride, p.groom] : [p.groom, p.bride];
  const families = p.data.families.map((f) => tr(f.title, p.locale)).filter(Boolean);
  const t = siteStrings(p.locale);
  const abs = (o: CSSProperties): CSSProperties => ({ position: "absolute", ...o });
  const name = (n: string): CSSProperties => ({ display: "block", fontSize: `calc(${fit(n, 70)} * var(--w-scale) * var(--k-u))`, lineHeight: 0.95, fontWeight: 300, overflowWrap: "anywhere" });
  return (
    <div className="wzr-paper" style={{ position: "absolute", inset: 0, overflow: "hidden", backgroundColor: "var(--w-bg)", color: "var(--w-text)", fontFamily: "var(--w-font-body)" }}>
      <div style={abs({ right: u(-30), top: u(16), width: u(380) })}>
        <Arrangement className="w-full" />
      </div>
      <div style={abs({ left: u(32), right: u(32), top: u(350), bottom: u(24), display: "flex", flexDirection: "column", justifyContent: "center" })}>
        <p style={{ fontSize: u(11.5), fontWeight: 600, color: "var(--w-muted)", textTransform: p.locale === "en" ? "uppercase" : undefined, letterSpacing: p.locale === "en" ? "0.22em" : undefined }}>{s.youAreInvited}</p>
        <h1 className="w-display" style={{ margin: `${u(16)} 0 0`, fontWeight: 300 }}>
          <span style={name(first)}>{first}</span>
          <span style={{ display: "block", margin: `${u(4)} 0`, fontSize: u(26), fontStyle: "italic", color: "color-mix(in oklab, var(--w-accent) 45%, var(--w-text))" }}>&amp;</span>
          <span style={name(second)}>{second}</span>
        </h1>
        <span style={{ display: "block", marginTop: u(24), width: u(128), height: 1, background: "var(--w-line)", flex: "none" }} />
        {p.date && (
          <p className="w-display" style={{ marginTop: u(18), fontSize: u(23), lineHeight: 1.25 }}>
            {p.date}
            {p.city ? ` · ${p.city}` : ""}
          </p>
        )}
        <p style={{ marginTop: u(12), fontSize: u(14), color: "var(--w-muted)" }}>{t.ourWedding}</p>
        {families.length > 0 && (
          <p className="w-display" style={{ marginTop: u(18), fontSize: u(17), fontStyle: "italic", color: "var(--w-muted)", lineHeight: 1.35 }}>
            {s.togetherWith}: {families.join(" · ")}
          </p>
        )}
      </div>
    </div>
  );
}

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
      <style>{`.k-accent{color:color-mix(in oklab,var(--w-accent) 45%,var(--w-text))}.k-inner{top:7.5%;bottom:7.5%}.k-events td{padding-block:.3em}.k-inner .k-rule{margin-block:.6em}`}</style>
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
        style={{ width: "6.3em", height: "2.8em", margin: "0 auto", flex: "none" }}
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
    <div style={{ position: "relative", marginBottom: "3mm" }}>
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

const style = { Frame, Invocation, Marker, Qr, nameClass: "k-display" } as const;

function Rule() {
  return <Divider className="mx-auto h-4 w-40" />;
}

function Crest() {
  return (
    <Painted flat viewBox="0 0 100 100" style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }} wash={<><Leaf x={50} y={60} s={30} rot={195} /><Leaf x={50} y={60} s={30} rot={-15} /><Rose x={50} y={48} r={24} /></>} />
  );
}

export const roseKankotri: KankotriStyle = {
  match: (c) =>
    c.base === "rose" ||
    c.sections.find((s) => s.key === "hero")?.variant === "rose",
  Cover,
  Pages: (p) =>
    fullPages(p, <Cover {...p} />, {
      ...style,
      Rule,
      Crest,
      finale: {
        en: { line: roseStrings.en.togetherWith },
        gu: { line: roseStrings.gu.togetherWith },
        hi: { line: roseStrings.hi.togetherWith },
      },
    }),
  ...style,
  Traditional: roseTraditional,
};
