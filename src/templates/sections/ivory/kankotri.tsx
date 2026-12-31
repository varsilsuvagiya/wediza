import { ivoryTraditional } from "./traditional";
import type { CSSProperties, ReactNode } from "react";
import type { KankotriCoverProps, KankotriStyle } from "../extension";
import { fullPages } from "../kankotri-full";
import { ARCH, ArchLine, Corner, Corners, FoilDivider, Lotus, archClip } from "./art";
import { dateNumerals, ivoryStrings } from "./strings";
import { siteStrings } from "../../engine/strings";

/** `n` CSS px of the 559 px wide reference page, scaled to the real page. */
const u = (n: number) => `calc(${n} * var(--k-u))`;

/** `max` px, shrunk for long names so they stay on the page. */
const fit = (name: string, max: number) => Math.round(max * Math.max(0.5, Math.min(1, 11 / Math.max(1, Array.from(name).length))));

/** The website hero for print: paper, corner ornaments, the arch (photo or lotus), tag, names, numeral date. */
function Cover(p: KankotriCoverProps) {
  const s = ivoryStrings[p.locale];
  const n = dateNumerals(p.isoDate);
  const [first, second] = p.brideFirst ? [p.bride, p.groom] : [p.groom, p.bride];
  const abs = (o: CSSProperties): CSSProperties => ({ position: "absolute", ...o });
  const name = (n: string): CSSProperties => ({ display: "block", fontSize: `calc(${fit(n, 66)} * var(--w-scale) * var(--k-u))`, lineHeight: 0.95, overflowWrap: "anywhere" });
  const t = siteStrings(p.locale);
  return (
    <div className="wzi-paper" style={{ position: "absolute", inset: 0, overflow: "hidden", backgroundColor: "var(--w-bg)", color: "var(--w-text)", fontFamily: "var(--w-font-body)" }}>
      <Corners className="opacity-80" />
      <div style={abs({ left: "50%", top: u(40), width: u(220), height: u(330), marginLeft: u(-110) })}>
        <div style={{ ...abs({ inset: "5%" }), background: "var(--w-surface)", ...archClip() }}>
          {p.photo ? (
            // eslint-disable-next-line @next/next/no-img-element -- storage URL
            <img src={p.photo} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
          ) : (
            <div style={{ width: "100%", height: "100%", display: "grid", placeItems: "end center", paddingBottom: "18%" }}>
              <Lotus className="w-[62%]" />
            </div>
          )}
        </div>
        <ArchLine className="absolute inset-0 size-full" />
      </div>
      {/* Text ranged left under the arch, as on the website. */}
      <div style={abs({ left: u(44), right: u(44), top: u(394), bottom: u(36), display: "flex", flexDirection: "column", justifyContent: "center" })}>
        <p style={{ fontSize: u(11.2), fontWeight: 600, color: "var(--w-accent-strong)", textTransform: p.locale === "en" ? "uppercase" : undefined, letterSpacing: p.locale === "en" ? "0.24em" : undefined }}>
          {t.ourWedding}
        </p>
        <h1 className="w-display" style={{ margin: `${u(16)} 0 0`, fontWeight: 400 }}>
          <span style={name(first)}>{first}</span>
          <span className="w-script" style={{ display: "block", margin: `${u(2)} 0`, fontSize: u(32), lineHeight: 1.1, color: "var(--w-accent-strong)", fontStyle: "italic" }}>&amp;</span>
          <span style={name(second)}>{second}</span>
        </h1>
        {n && (
          <p className="w-display" style={{ marginTop: u(24), fontSize: u(42), lineHeight: 1, fontWeight: 300 }}>
            {n.join(" · ")}
          </p>
        )}
        <p className="w-script" style={{ marginTop: u(16), fontSize: u(20), lineHeight: 1.35, fontStyle: "italic" }}>
          {s.youAreInvited}
          {p.city ? ` · ${p.city}` : ""}
        </p>
        {p.date && <p style={{ marginTop: u(4), fontSize: u(14), color: "var(--w-muted)" }}>{p.date}</p>}
      </div>
    </div>
  );
}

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

const style = { Frame, Invocation, Marker, Qr, nameClass: "k-display" } as const;

function Rule() {
  return <FoilDivider className="mx-auto h-4 w-40" />;
}

function Crest() {
  return <Lotus className="absolute inset-0 size-full" />;
}

export const ivoryKankotri: KankotriStyle = {
  match: (c) => c.base === "ivory" || c.sections.find((s) => s.key === "hero")?.variant === "ivory",
  Cover,
  Pages: (p) =>
    fullPages(p, <Cover {...p} />, {
      ...style,
      Rule,
      Crest,
      finale: {
        en: { line: ivoryStrings.en.youAreInvited },
        gu: { line: ivoryStrings.gu.youAreInvited },
        hi: { line: ivoryStrings.hi.youAreInvited },
      },
    }),
  ...style,
  Traditional: ivoryTraditional,
};
