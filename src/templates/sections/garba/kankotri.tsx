import type { CSSProperties, ReactNode } from "react";
import type { TraditionalSkin } from "../../kankotri/traditional/skin";
import type { KankotriCoverProps, KankotriStyle } from "../extension";
import { dateText, initial } from "../dsi/format";
import { fullPages } from "../../kankotri/full-pages";
import { garbaCopy } from "./strings";

/**
 * Garba Nights Kankotri. The cover is the website hero rebuilt for print: marigold rays turning on a peach ground
 * with the names in Baloo Bhai 2, the same fonts, colours and positions (sizes are `--k-u` / `--k-vw` units, see
 * KankotriCoverProps). The inner pages keep the night's colours: the magenta-and-marigold dandiya stripe of the
 * website's event cards, soft rays, bandhani dots and mirror-work dots for the programme.
 */

/** `n` CSS px of the 559 px wide reference page, scaled to the real page. */
const u = (n: number) => `calc(${n} * var(--k-u))`;
const vw = (n: number) => `calc(${n} * var(--k-vw))`;

// The website's own font stacks (garba.css), with the Gujarati / Devanagari fallbacks.
const F_D = `"GN Baloo Bhai 2", var(--wf-noto-serif-gujarati), var(--wf-hind), system-ui, sans-serif`;
const F_B = `"GN Manrope", var(--wf-hind-vadodara), var(--wf-hind), system-ui, sans-serif`;
const F_S = `"GN Fraunces", var(--wf-noto-serif-gujarati), var(--wf-noto-serif-devanagari), serif`;

const INK = "#3B0B2E";
const DEEP = "#7A1B5C";
const PINK = "#D6246E";
const MARIGOLD = "#F2A413";
const PEACH = "#FFE3C4";
const CREAM = "#FFF3E3";

/** The hero's rays: marigold wedges every 18 degrees, as in the website. */
const RAYS = "repeating-conic-gradient(from 0deg at 50% 50%, rgba(242,164,19,.16) 0 6deg, transparent 6deg 18deg)";
/** The dandiya stripe on top of the website's event cards. */
const STRIPE = `repeating-linear-gradient(90deg, ${PINK} 0 ${u(14)}, ${MARIGOLD} ${u(14)} ${u(28)})`;

function Cover(p: KankotriCoverProps) {
  const c = garbaCopy[p.locale];
  const fill: CSSProperties = { position: "absolute", inset: 0 };
  // The invitation is as long as the couple wrote it: a little smaller for longer texts so it stays under the date.
  const n = p.invitation.length;
  const inviteSize = n <= 240 ? 12.5 : n <= 380 ? 11.5 : 10.5;
  return (
    <div style={{ ...fill, overflow: "hidden", background: `linear-gradient(180deg, ${PEACH}, ${CREAM})`, color: INK, fontFamily: F_B, fontSize: u(16), lineHeight: 1.65 }}>
      <div aria-hidden style={{ position: "absolute", inset: "-20% -10%", background: RAYS }} />
      <div style={{ ...fill, display: "flex", alignItems: "center", justifyContent: "center", padding: `0 ${vw(5)}` }}>
        <div style={{ width: "max-content", maxWidth: "100%", textAlign: "center" }}>
          <small style={{ fontFamily: F_B, fontSize: u(11), fontWeight: 800, letterSpacing: "0.3em", textTransform: "uppercase", color: DEEP }}>{c.heroKicker}</small>
          <div style={{ fontFamily: F_D, fontSize: vw(13), lineHeight: 0.98, color: DEEP }}>{p.groom}</div>
          <div style={{ fontFamily: F_S, fontStyle: "italic", fontSize: vw(8), margin: `${u(2)} 0`, color: PINK }}>{c.heroJoiner}</div>
          <div style={{ fontFamily: F_D, fontSize: vw(13), lineHeight: 0.98, color: DEEP }}>{p.bride}</div>
          {p.isoDate && <div style={{ marginTop: u(22), fontSize: u(12), fontWeight: 700, letterSpacing: "0.34em", textTransform: "uppercase", color: PINK }}>{dateText(p.isoDate, p.locale)}</div>}
          {p.city && <div style={{ marginTop: u(8), fontSize: u(13), letterSpacing: "0.14em", opacity: 0.72 }}>{p.city}</div>}
        </div>
      </div>
      {/* The two-page card has no other place for the invitation wording; the booklet carries it on page 2. */}
      {p.format === "two" && p.invitation && (
        <p style={{ position: "absolute", left: "50%", bottom: vw(9), width: vw(74), margin: 0, transform: "translateX(-50%)", textAlign: "center", fontSize: u(inviteSize), lineHeight: 1.7, color: INK }}>{p.invitation}</p>
      )}
    </div>
  );
}

/** Soft version of the hero's rays for the inner pages, centred under the header. */
const RAYS_SOFT = "repeating-conic-gradient(from 0deg at 50% 22%, rgba(242,164,19,.09) 0 6deg, transparent 6deg 18deg)";

/** A mirror-work dot, as in the website (`.mirror`). */
const mirror = (size: string, ring: string): CSSProperties => ({
  display: "block",
  width: size,
  height: size,
  borderRadius: "50%",
  background: "radial-gradient(circle at 35% 30%, #fff, #F2A413 60%, #B36F04)",
  boxShadow: `0 0 0 0.25mm ${ring}`,
});

/** Peach-to-cream page, the dandiya stripe at head and foot, soft rays and a rounded keyline with four mirror dots. */
function Frame({ page }: { page: number }) {
  // The cover replaces page 0 of the two-page card and the booklet, so a Frame on page 0 is the single-page card, which holds everything and needs the room.
  const inset = page === 0 ? "9% 11% 7%" : "14% 11% 9%";
  const dot = (pos: CSSProperties) => <span style={{ position: "absolute", ...mirror("2.4mm", "rgba(255,255,255,.8)"), ...pos }} />;
  return (
    <div aria-hidden style={{ position: "absolute", inset: 0, background: `linear-gradient(180deg, ${PEACH}, ${CREAM} 20%, ${CREAM} 80%, ${PEACH})` }}>
      {/* The website sets headings in Baloo Bhai 2, text in Manrope (Hind in Gujarati and Hindi) and uses its magenta as the accent colour. The page's `:lang(gu|hi)` rule gives every element its own font, so the text font is set on `.k-inner *`. */}
      <style>{`.k-root{font-family:${F_B}}.k-inner *{font-family:${F_B}}.k-inner{inset:${inset}}.k-accent{color:${PINK}}.k-inner .k-display{font-family:${F_D}}.k-rule{width:22%;height:0.7mm;border-radius:1mm;background:linear-gradient(90deg,${PINK},${MARIGOLD});opacity:1}`}</style>
      <div style={{ position: "absolute", inset: 0, background: RAYS_SOFT }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: u(14), background: STRIPE }} />
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: u(14), background: STRIPE }} />
      <div style={{ position: "absolute", inset: `${u(34)} ${u(28)}`, border: "0.45mm solid rgba(122,27,92,.2)", borderRadius: u(26) }} />
      {dot({ left: u(28), top: u(34), transform: "translate(-50%,-50%)" })}
      {dot({ right: u(28), top: u(34), transform: "translate(50%,-50%)" })}
      {dot({ left: u(28), bottom: u(34), transform: "translate(-50%,50%)" })}
      {dot({ right: u(28), bottom: u(34), transform: "translate(50%,50%)" })}
    </div>
  );
}

/** Two rings of dancers around the couple's initials, as on the opening and in the hero's circle. The faith line is left out: the website has none. */
function Invocation({ groom, bride }: { text: string; groom: string; bride: string }) {
  const ring = (count: number, radius: string, w: string, h: string, grad: string) =>
    Array.from({ length: count }, (_, i) => (
      <i key={i} style={{ position: "absolute", left: "50%", top: "50%", width: w, height: h, margin: `calc(${h} / -2) 0 0 calc(${w} / -2)`, borderRadius: `${w} ${w} calc(${w} * .7) calc(${w} * .7)`, background: grad, transform: `rotate(${(i / count) * 360}deg) translateY(calc(${radius} * -1))` }} />
    ));
  return (
    <div aria-hidden={false} style={{ position: "relative", width: "5.2em", height: "5.2em", flexShrink: 0 }}>
      {ring(16, "2.3em", "0.34em", "0.55em", `linear-gradient(180deg, ${MARIGOLD}, ${PINK})`)}
      {ring(10, "1.5em", "0.26em", "0.4em", `linear-gradient(180deg, #FFD166, ${DEEP})`)}
      <span style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: F_D, fontSize: "1.25em", lineHeight: 1, color: DEEP }}>
        <b style={{ fontWeight: 700 }}>{initial(groom)}</b>
        <i style={{ fontFamily: F_S, fontSize: "0.62em", margin: "0 0.12em", color: PINK }}>&amp;</i>
        <b style={{ fontWeight: 700 }}>{initial(bride)}</b>
      </span>
    </div>
  );
}

/** A mirror-work dot before each celebration; the wedding itself (the website's highlighted card) gets the magenta ring. */
function Marker({ kind }: { kind: string }) {
  return <span style={{ ...mirror("1.05em", kind === "ceremony" ? PINK : "rgba(122,27,92,.25)"), marginTop: "0.12em" }} />;
}

/** White card under the dandiya stripe, like the website's event cards. */
function Qr({ svg, caption }: { svg: string; caption: ReactNode }) {
  return (
    <div style={{ background: "#fff", border: "0.4mm solid rgba(122,27,92,.2)", borderRadius: "2.5mm", overflow: "hidden", paddingBottom: "1.6mm" }}>
      <div style={{ height: "1.4mm", background: STRIPE, marginBottom: "1.6mm" }} />
      <div className="k-qr" style={{ aspectRatio: "1", margin: "0 1.6mm" }} dangerouslySetInnerHTML={{ __html: svg }} />
      <div style={{ padding: "0 1mm" }}>{caption}</div>
    </div>
  );
}

/** Traditional kankotri in the garba look: peach-to-cream page, dandiya stripes, mirror-work keyline. */
const garbaTraditional: TraditionalSkin = {
  tokens: () => ({ title: DEEP, text: "#3B0B2E", name: PINK, label: MARIGOLD, labelInk: "#3B0B2E", rule: "#E4A1B8", fontTitle: F_D, fontText: F_B, fontName: F_D }),
  Art: () => <Frame page={1} />,
  window: () => ({ top: 78, bottom: 66, left: 66, right: 66 }),
  base: 12.5,
};

export const garbaKankotri: KankotriStyle = {
  match: (c) => c.base === "garba" || c.sections.find((s) => s.key === "hero")?.variant === "garba",
  Cover,
  Pages: (p) => fullPages(p, <Cover {...p} />, garbaKankotri),
  Frame,
  Invocation,
  Marker,
  Qr,
  nameClass: "k-display",
  Traditional: garbaTraditional,
};
