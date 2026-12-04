import type { CSSProperties, ReactNode } from "react";
import type { KankotriCoverProps, KankotriPagesProps } from "./extension";
import type { SectionProps } from "./shared";
import { longDate, safeUrl, tr } from "../engine/style";
import { siteStrings } from "../engine/strings";
import type { VariantKey } from "../engine/types";
import { KFit, kVirtualH } from "../kankotri/fit";

/**
 * Helpers for the "full invitation" of the templates whose website sections are ported to static print markup
 * (`<template>/kankotri-static.tsx`: the website's own section components with the responsive and viewport units
 * resolved to the 559 px page a phone shows). A page is the website root on the 559 px virtual page, optionally drawn
 * smaller (`s`) to fit a tall composition.
 */

export const NO_MOTION = `.kr *,.kr *::before,.kr *::after{animation:none!important;transition:none!important}.kr .reveal{opacity:1!important;transform:none!important}`;

export type StaticPageProps = { p: KankotriCoverProps; tpl: VariantKey; family?: string; s?: number; bg?: string; children: ReactNode; style?: CSSProperties; className?: string; center?: boolean; css?: string };

/** One print page in the website's root element, so the template's CSS applies. */
export function StaticPage({ p, tpl, family, s = 1, bg, children, style, className, center, css }: StaticPageProps) {
  const h = kVirtualH(p.size);
  return (
    <KFit size={p.size}>
      <style>{NO_MOTION + (css ?? "")}</style>
      <div
        lang={p.locale}
        data-template={tpl}
        data-family={family}
        data-label-case={p.config.typography.labelCase}
        className={`w-site kr ${className ?? ""}`}
        style={{
          width: 559 / s,
          height: h / s,
          transform: s === 1 ? undefined : `scale(${s})`,
          transformOrigin: "0 0",
          overflow: "hidden",
          position: "relative",
          background: bg ?? "var(--w-bg)",
          display: center ? "flex" : undefined,
          flexDirection: center ? "column" : undefined,
          justifyContent: center ? "center" : undefined,
          "--kh": `${h / s}px`,
          ...style,
        } as CSSProperties}
      >
        {children}
      </div>
    </KFit>
  );
}

/** The props the website's section components take, for the card's data and language. */
export function sectionProps(p: KankotriCoverProps): SectionProps {
  return { variant: p.config.base as SectionProps["variant"], data: p.data, locale: p.locale, t: siteStrings(p.locale), config: p.config, mode: "live" };
}

/** Is the section switched on in the template's config (and on the wedding's page list)? */
export const sectionOn = (p: KankotriCoverProps, key: string) => p.config.sections.some((x) => x.key === key && x.enabled);

/** Words only the printed card needs (the website has no such lines). */
export const PRINT_COPY = {
  en: { scanRsvp: "Scan to RSVP and see the full invitation online", scanMap: "Scan for directions", queries: "For any queries", replyBy: "Kindly reply by", date: "The date" },
  gu: { scanRsvp: "RSVP કરવા અને પૂરું આમંત્રણ જોવા સ્કેન કરો", scanMap: "માર્ગ માટે સ્કેન કરો", queries: "કોઈ પણ પૂછપરછ માટે", replyBy: "કૃપા કરીને આ તારીખ સુધીમાં જણાવો", date: "તારીખ" },
  hi: { scanRsvp: "RSVP करने और पूरा निमंत्रण देखने के लिए स्कैन करें", scanMap: "रास्ते के लिए स्कैन करें", queries: "किसी भी जानकारी के लिए", replyBy: "कृपया इस तिथि तक सूचित करें", date: "तिथि" },
} as const;

/** A QR code in a white plate with a quiet zone, square. */
export function QrPlate({ svg, size = 130 }: { svg: string; size?: number }) {
  return (
    <div style={{ display: "inline-block", background: "#fff", padding: 10, border: "1px solid var(--w-line)" }}>
      <div style={{ width: size, height: size }} dangerouslySetInnerHTML={{ __html: svg.replace("<svg", '<svg style="display:block;width:100%;height:100%"') }} />
    </div>
  );
}

/** The RSVP section as print: reply-by date, the wedding-site QR and the contacts. */
export function RsvpPrint({ p, kicker, title, tagClass = "w-label" }: { p: KankotriPagesProps; kicker: string; title: ReactNode; tagClass?: string }) {
  const c = PRINT_COPY[p.locale];
  const t = siteStrings(p.locale);
  const deadline = p.data.rsvp.deadline;
  return (
    <div style={{ padding: "0 36px", textAlign: "center" }}>
      <p className={tagClass}>{kicker}</p>
      <h2 className="w-display" style={{ fontSize: 40, marginTop: 10, lineHeight: 1.05 }}>{title}</h2>
      {deadline && (
        <p className="w-body" style={{ marginTop: 18, fontSize: 16, color: "var(--w-muted)" }}>
          {t.rsvpBy} <b style={{ color: "var(--w-text)", fontWeight: 600 }}>{longDate(deadline, p.locale)}</b>
        </p>
      )}
      {p.qrSvg && (
        <div style={{ marginTop: 26 }}>
          <QrPlate svg={p.qrSvg} />
          <p className="w-body" style={{ marginTop: 12, fontSize: 13, color: "var(--w-muted)" }}>{c.scanRsvp}</p>
        </div>
      )}
      {p.data.contacts.length > 0 && (
        <div style={{ marginTop: 28 }}>
          <p className={tagClass}>{c.queries}</p>
          {p.data.contacts.map((k) => (
            <p key={k.phone} className="w-body" style={{ marginTop: 10, fontSize: 15 }}>
              <b style={{ fontWeight: 600 }}>{k.name}</b>
              {k.role ? <span style={{ color: "var(--w-muted)" }}> · {tr(k.role, p.locale)}</span> : null}
              <br />
              {k.phone}
            </p>
          ))}
        </div>
      )}
    </div>
  );
}

export const chunk = <T,>(a: T[], n: number) => Array.from({ length: Math.ceil(a.length / n) }, (_, i) => a.slice(i * n, i * n + n));

/** The photos of the gallery that can be printed. */
export function printPhotos(p: KankotriCoverProps) {
  return p.data.gallery
    .map((g) => ({ src: safeUrl(g.url), alt: g.alt ?? "" }))
    .filter((g): g is { src: string; alt: string } => !!g.src)
    .slice(0, 13);
}

/** The family groups of the invitation section (the website lists them under the invitation). */
export function FamiliesPrint({ p, tagClass = "w-label", className = "" }: { p: KankotriCoverProps; tagClass?: string; className?: string }) {
  return (
    <div className={`mx-auto grid max-w-[420px] gap-12 text-center ${className}`}>
      {p.data.families.map((f, i) => (
        <div key={i} className="min-w-0">
          <h3 className="w-display text-[28px] leading-tight italic">{tr(f.title, p.locale)}</h3>
          {f.members.length > 0 && (
            <ul className={`w-body mt-4 space-y-1 text-sm text-[var(--w-muted)] ${tagClass === "x" ? "" : ""}`}>
              {f.members.map((m, j) => (
                <li key={j}>{m}</li>
              ))}
            </ul>
          )}
        </div>
      ))}
    </div>
  );
}
