import type { CSSProperties, ReactNode } from "react";
import { eventDateParts, longDate, photoTreatment, safeUrl, siteStyle, tr } from "../engine/style";
import type { ResolvedConfig, SiteLocale, WeddingData, WeddingEventData } from "../engine/types";
import { GaneshMark } from "../sections/shared";
import { kankotriSizes, kankotriStrings, type KankotriFormat, type KankotriSize } from "./strings";
import { DiamondQr, isPatola, MotifMarker, PatolaFrame, PatolaInvocation, patolaKankotri } from "./patola";
import { ArchQr, EmeraldFrame, EmeraldInvocation, FlowerMarker, isEmerald, emeraldKankotri } from "./emerald";
import type { KankotriCoverProps, KankotriStyle } from "../sections/extension";
import { midnightKankotri } from "../sections/midnight/kankotri";
import { ivoryKankotri } from "../sections/ivory/kankotri";
import { velvetKankotri } from "../sections/velvet/kankotri";
import { roseKankotri } from "../sections/rose/kankotri";
import { orchidKankotri } from "../sections/orchid/kankotri";
import { peonyKankotri } from "../sections/peony/kankotri";
import { jannatKankotri } from "../sections/jannatbagh/kankotri";
import { andaazKankotri } from "../sections/andaaz/kankotri";
import { ayodhyaKankotri } from "../sections/ayodhya/kankotri";
import { bellissimoKankotri } from "../sections/bellissimo/kankotri";
import { cathedralKankotri } from "../sections/cathedral/kankotri";
import { dakshinKankotri } from "../sections/dakshin/kankotri";
import { filmyKankotri } from "../sections/filmy/kankotri";
import { garbaKankotri } from "../sections/garba/kankotri";
import { haveliKankotri } from "../sections/haveli/kankotri";
import { kesarKankotri } from "../sections/kesar/kankotri";
import { palaceKankotri } from "../sections/palace/kankotri";
import { safedrannKankotri } from "../sections/safedrann/kankotri";
import { sheeshmahalKankotri } from "../sections/sheeshmahal/kankotri";
import { timesKankotri } from "../sections/times/kankotri";
import { velvetboxKankotri } from "../sections/velvetbox/kankotri";
import { vrindavanKankotri } from "../sections/vrindavan/kankotri";
import { meenakariKankotri } from "../sections/meenakari/kankotri";
import { aarasKankotri } from "../sections/aaras/kankotri";
import { gharcholuKankotri } from "../sections/gharcholu/kankotri";
import { saptapadiKankotri } from "../sections/saptapadi/kankotri";
import { mandvoKankotri } from "../sections/mandvo/kankotri";
import { kankavatiKankotri } from "../sections/kankavati/kankotri";
import { varghodoKankotri } from "../sections/varghodo/kankotri";
import { mameruKankotri } from "../sections/mameru/kankotri";
import { mehndiKankotri } from "../sections/mehndi/kankotri";
import { pithiKankotri } from "../sections/pithi/kankotri";
import { morKankotri } from "../sections/mor/kankotri";
import { divaKankotri } from "../sections/diva/kankotri";
import { kamalKankotri } from "../sections/kamal/kankotri";
import { abhlaKankotri } from "../sections/abhla/kankotri";
import { rangoliKankotri } from "../sections/rangoli/kankotri";
import { patangKankotri } from "../sections/patang/kankotri";
import { gajaKankotri } from "../sections/gaja/kankotri";
import { mograKankotri } from "../sections/mogra/kankotri";
import { agniKankotri } from "../sections/agni/kankotri";
import { rajwadaKankotri } from "./rajwada";
import { toranKankotri } from "./toran";
import { traditionalPages } from "./traditional/pages";
import { defaultTraditionalSkin } from "./traditional/default-skin";
import { frameSkin } from "./traditional/frame-skin";
import { venueMapUrl } from "./traditional/resolve";

const extraStyles: KankotriStyle[] = [patolaKankotri, emeraldKankotri, midnightKankotri, ivoryKankotri, velvetKankotri, roseKankotri, orchidKankotri, peonyKankotri, jannatKankotri, andaazKankotri, ayodhyaKankotri, bellissimoKankotri, cathedralKankotri, dakshinKankotri, filmyKankotri, garbaKankotri, haveliKankotri, kesarKankotri, palaceKankotri, safedrannKankotri, sheeshmahalKankotri, timesKankotri, velvetboxKankotri, vrindavanKankotri, rajwadaKankotri, toranKankotri, meenakariKankotri, aarasKankotri, gharcholuKankotri, saptapadiKankotri, mandvoKankotri, kankavatiKankotri, varghodoKankotri, mameruKankotri, mehndiKankotri, pithiKankotri, morKankotri, divaKankotri, kamalKankotri, abhlaKankotri, rangoliKankotri, patangKankotri, gajaKankotri, mograKankotri, agniKankotri];
/** Kankotri style supplied by a self-contained template folder, if the design is one of them. */
const extraStyle = (c: ResolvedConfig) => extraStyles.find((s) => s.match(c));

type Props = { config: ResolvedConfig; data: WeddingData; locale: SiteLocale; format: KankotriFormat; size: KankotriSize; qrSvg: string | null; mapQrSvg?: string | null };

/**
 * Print-ready Kankotri. Real text (never images of text), sized in millimetres.
 * Gujarati/Devanagari shaping is done by Chromium (HarfBuzz) when the PDF is rendered.
 */
export function Kankotri(props: Props) {
  const extra = extraStyle(props.config);
  const traditional = props.format === "traditional";
  // "Full invitation" needs the template's own page list; without one it prints as the booklet.
  const customPages = props.format === "full" ? extra?.Pages : undefined;
  const p: Props = props.format === "full" && !customPages ? { ...props, format: "booklet" } : props;
  const { w, h } = kankotriSizes[p.size];
  const s = kankotriStrings[p.locale];
  const pages = customPages || traditional ? [] : buildPages(p, s);
  const patola = isPatola(p.config);
  const emerald = isEmerald(p.config);
  const Cover = p.format !== "single" && !customPages && !traditional ? extra?.Cover : undefined;
  const cover: KankotriCoverProps | null = Cover ? coverProps(p, s, p.format as "two" | "booklet") : null;
  const fullPages = traditional
    ? traditionalPages(p.data, p.locale, extra?.Traditional ?? (extra?.Frame ? frameSkin(extra.Frame) : defaultTraditionalSkin), { mapQrSvg: p.mapQrSvg ?? null })
    : customPages
      ? customPages({ ...coverProps(p, s, "full"), qrSvg: p.qrSvg, mapQrSvg: p.mapQrSvg ?? null })
      : null;
  // ≈ 10.5pt on A5, scaled with the page; single-page cards hold everything, so they run smaller.
  const base = (w / 148) * (p.format === "single" ? 2.9 : 3.7);

  return (
    <div lang={p.locale} className="k-root" style={{ ...siteStyle(p.config), "--k-w": `${w}mm`, "--k-h": `${h}mm`, "--k-u": "calc(var(--k-w) / 559)", "--k-vw": "calc(var(--k-w) / 100)" } as CSSProperties}>
      <style>{`
        @page { size: ${w}mm ${h}mm; margin: 0; }
        html, body { margin: 0; padding: 0; }
        .k-root { font-family: var(--w-font-body); color: var(--w-text); -webkit-print-color-adjust: exact; print-color-adjust: exact; }
        .k-page { position: relative; width: var(--k-w); height: var(--k-h); overflow: hidden; box-sizing: border-box; background: var(--w-bg); font-size: ${base}mm; break-after: page; page-break-after: always; }
        .k-page:last-child { break-after: auto; page-break-after: auto; }
        .k-inner { position: absolute; inset: 9%; display: flex; flex-direction: column; align-items: center; text-align: center; }
        .k-display { font-family: var(--w-font-display); line-height: 1.15; }
        .k-script { font-family: var(--w-font-script); line-height: 1.1; }
        .k-accent { color: var(--w-accent); }
        .k-muted { color: var(--w-muted); }
        .k-rule { height: 0.25mm; width: 30%; background: var(--w-accent); margin: 0.9em auto; opacity: 0.7; }
        .k-events { width: 100%; border-collapse: collapse; font-size: 0.92em; }
        .k-events td { padding: 0.45em 0.3em; border-bottom: 0.2mm solid var(--w-line); vertical-align: top; text-align: left; }
        .k-events td.k-when { white-space: nowrap; color: var(--w-muted); width: 34%; }
        .k-ganesh { width: 2.6em; height: 2.6em; }
        .k-qr svg { width: 100%; height: 100%; display: block; }
        @media screen {
          body { background: #e9e5de; }
          .k-root { display: flex; flex-direction: column; align-items: center; gap: 8mm; padding: 8mm 0; }
          .k-page { box-shadow: 0 4mm 12mm rgba(0,0,0,0.18); }
        }
      `}</style>
      {fullPages?.map((content, i) => (
        <section key={i} className="k-page">
          {content}
        </section>
      ))}
      {pages.map((content, i) => (
        <section key={i} className="k-page">
          {i === 0 && Cover && cover ? <Cover {...cover} /> : <>
          {patola ? <PatolaFrame page={i} /> : emerald ? <EmeraldFrame /> : extra?.Frame ? <extra.Frame page={i} /> : extra ? null : <Frame />}
          <div className="k-inner">{content}</div>
          </>}
        </section>
      ))}
    </div>
  );
}

type S = (typeof kankotriStrings)[SiteLocale];

function coverProps(p: Props, s: S, format: "two" | "booklet" | "full"): KankotriCoverProps {
  const groom = tr(p.data.groom.name, p.locale);
  const bride = tr(p.data.bride.name, p.locale);
  return {
    config: p.config,
    data: p.data,
    locale: p.locale,
    format,
    size: p.size,
    groom,
    bride,
    invocation: s.invocation,
    blessing: p.data.blessing || undefined,
    title: s.title,
    invitation: tr(p.data.invitation, p.locale) || s.defaultInvitation.replace("{groom}", groom).replace("{bride}", bride),
    date: longDate(p.data.date, p.locale),
    isoDate: p.data.date,
    city: tr(p.data.city, p.locale),
    photo: safeUrl(p.data.heroImage),
    brideFirst: !!p.data.brideFirst,
    groomParents: tr(p.data.groom.parents, p.locale),
    brideParents: tr(p.data.bride.parents, p.locale),
  };
}

function buildPages(p: Props, s: S): ReactNode[] {
  const groom = tr(p.data.groom.name, p.locale);
  const bride = tr(p.data.bride.name, p.locale);
  const invitation = tr(p.data.invitation, p.locale) || s.defaultInvitation.replace("{groom}", groom).replace("{bride}", bride);
  const header = isPatola(p.config) ? <PatolaInvocation text={s.invocation} /> : isEmerald(p.config) ? <EmeraldInvocation text={s.invocation} groom={groom} bride={bride} /> : extraStyle(p.config)?.Invocation ? (() => { const I = extraStyle(p.config)!.Invocation!; return <I text={s.invocation} groom={groom} bride={bride} />; })() : <Invocation s={s} />;
  const names = <Names s={s} groom={groom} bride={bride} p={p} />;
  const date = (
    <p className="k-display" style={{ fontSize: "1.25em", marginTop: "0.6em" }}>
      {longDate(p.data.date, p.locale)}
      <span className="k-muted" style={{ display: "block", fontSize: "0.7em", marginTop: "0.2em" }}>
        {tr(p.data.city, p.locale)}
      </span>
    </p>
  );
  const invitationBlock = <p style={{ fontSize: "0.98em", lineHeight: 1.75, margin: "0.8em 0" }}>{invitation}</p>;
  const venue = p.data.venue?.name ? <Venue p={p} s={s} /> : null;
  const closing = <Closing p={p} s={s} />;

  if (p.format === "single")
    return [
      <>
        {header}
        {names}
        {date}
        <div className="k-rule" />
        {invitationBlock}
        <Programme events={p.data.events} p={p} s={s} compact />
        <MapLink p={p} />
        <div style={{ marginTop: "auto", width: "100%" }}>
          <Closing p={p} s={s} compact />
        </div>
      </>,
    ];

  if (p.format === "two")
    return [
      <>
        {header}
        {p.data.blessing && <Blessing text={p.data.blessing} />}
        <div style={{ margin: "auto 0" }}>
          <p className="k-accent k-display" style={{ fontSize: "1.1em", letterSpacing: p.locale === "en" ? "0.2em" : undefined }}>
            {s.title}
          </p>
          {names}
          {date}
        </div>
        {invitationBlock}
      </>,
      <>
        <Programme events={p.data.events} p={p} s={s} />
        {venue}
        <div style={{ marginTop: "auto", width: "100%" }}>{closing}</div>
      </>,
    ];

  // Booklet: cover, invocation & invitation, programme (paged), families & closing.
  const perPage = p.size === "a4" ? 6 : 4;
  const chunks: WeddingEventData[][] = [];
  for (let i = 0; i < p.data.events.length; i += perPage) chunks.push(p.data.events.slice(i, i + perPage));
  const cover = safeUrl(p.data.heroImage);
  return [
    <>
      <div style={{ margin: "auto 0" }}>
        <p className="k-accent k-display" style={{ fontSize: "1.2em" }}>{s.title}</p>
        {cover && (
          // eslint-disable-next-line @next/next/no-img-element -- printed by Chromium
          <img src={cover} alt="" className="k-cover" data-treatment={p.data.photoTreatment ? photoTreatment(p.data, cover, "original") : undefined} style={{ width: "55%", aspectRatio: "4/5", objectFit: "cover", margin: "1.2em auto 0", display: "block", borderRadius: "40% 40% 0 0", border: "0.4mm solid var(--w-accent)" }} />
        )}
        {names}
        {date}
      </div>
    </>,
    <>
      {header}
      {p.data.blessing && <Blessing text={p.data.blessing} />}
      <div className="k-rule" />
      <div style={{ margin: "auto 0" }}>{invitationBlock}</div>
    </>,
    ...chunks.map((events, i) => (
      <>
        <Programme events={events} p={p} s={s} title={i === 0} />
      </>
    )),
    <>
      {venue}
      <div style={{ marginTop: "auto", width: "100%" }}>{closing}</div>
    </>,
  ];
}

function Invocation({ s }: { s: S }) {
  return (
    <>
      <GaneshMark className="k-ganesh" />
      <p className="k-accent" style={{ fontSize: "0.95em", marginTop: "0.4em" }}>
        {s.invocation}
      </p>
    </>
  );
}

function Blessing({ text }: { text: string }) {
  return (
    <p lang="sa" className="k-accent k-display" style={{ fontSize: "0.95em", lineHeight: 1.9, whiteSpace: "pre-line", marginTop: "1em" }}>
      {text}
    </p>
  );
}

function Names({ s, groom, bride, p }: { s: S; groom: string; bride: string; p: Props }) {
  const parents = (x: WeddingData["groom"]) => tr(x.parents, p.locale);
  // Patola sets names in its display serif; other designs use the script font.
  const nameClass = isPatola(p.config) || isEmerald(p.config) ? "k-display" : (extraStyle(p.config)?.nameClass ?? "k-script");
  const nameSize = isPatola(p.config) || isEmerald(p.config) || extraStyle(p.config)?.nameClass === "k-display" ? "2.3em" : "2.6em";
  return (
    <div style={{ marginTop: "1em" }}>
      <p className={nameClass} style={{ fontSize: nameSize }}>
        {s.groomPrefix && <span style={{ fontSize: "0.45em" }}>{s.groomPrefix} </span>}
        {groom}
      </p>
      {parents(p.data.groom) && <p className="k-muted" style={{ fontSize: "0.78em" }}>{parents(p.data.groom)}</p>}
      <p className="k-accent k-display" style={{ fontSize: "1.1em", margin: "0.35em 0" }}>
        {s.weds}
      </p>
      <p className={nameClass} style={{ fontSize: nameSize }}>
        {s.bridePrefix && <span style={{ fontSize: "0.45em" }}>{s.bridePrefix} </span>}
        {bride}
      </p>
      {parents(p.data.bride) && <p className="k-muted" style={{ fontSize: "0.78em" }}>{parents(p.data.bride)}</p>}
    </div>
  );
}

function Programme({ events, p, s, compact, title = true }: { events: WeddingEventData[]; p: Props; s: S; compact?: boolean; title?: boolean }) {
  if (events.length === 0) return null;
  const marker = isPatola(p.config);
  const flower = isEmerald(p.config);
  const ExtraMarker = extraStyle(p.config)?.Marker;
  return (
    <div style={{ width: "100%", marginTop: compact ? "0.4em" : "0.6em" }}>
      {title && (
        <p className="k-display k-accent" style={{ fontSize: compact ? "1.05em" : "1.4em", marginBottom: "0.5em" }}>
          {s.programme}
        </p>
      )}
      <table className="k-events">
        <tbody>
          {events.map((e) => {
            const d = eventDateParts(e.startsAt, p.locale);
            return (
              <tr key={e.id}>
                {marker && (
                  <td style={{ width: "1.9em", paddingRight: 0 }}>
                    <MotifMarker kind={e.kind} />
                  </td>
                )}
                {ExtraMarker && (
                  <td style={{ width: "1.9em", paddingRight: 0 }}>
                    <ExtraMarker kind={e.kind} />
                  </td>
                )}
                {flower && (
                  <td style={{ width: "1.6em", paddingRight: 0 }}>
                    <FlowerMarker />
                  </td>
                )}
                <td className="k-when">{d ? `${d.date} · ${d.time}` : ""}</td>
                <td>
                  <span className="k-display" style={{ fontSize: "1.1em" }}>{tr(e.name, p.locale)}</span>
                  {e.venue && <span className="k-muted" style={{ display: "block", fontSize: "0.85em" }}>{e.venue}{!compact && e.address ? `, ${e.address}` : ""}</span>}
                  {!compact && e.dressCode && <span className="k-muted" style={{ display: "block", fontSize: "0.8em" }}>{e.dressCode}</span>}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

const MAP_LINK: Record<SiteLocale, string> = { gu: "નકશા માટે અહીં ક્લિક કરો", hi: "नक्शे के लिए यहाँ क्लिक करें", en: "Click for location" };

/** The venue's clickable map button (the single-page card prints only this; the others under the venue). */
function MapLink({ p }: { p: Props }) {
  const map = venueMapUrl(p.data);
  if (!map) return null;
  return (
    <a href={map} target="_blank" rel="noopener noreferrer" className="k-accent" style={{ display: "inline-flex", alignItems: "center", gap: "0.3em", marginTop: "0.35em", fontSize: "0.8em", fontWeight: 600, textDecoration: "none", border: "0.2mm solid currentColor", borderRadius: "999px", padding: "0.15em 0.8em" }}>
      <svg viewBox="0 0 24 24" width="1em" height="1em" aria-hidden>
        <path fill="currentColor" d="M12 2a7 7 0 0 0-7 7c0 5.2 7 13 7 13s7-7.8 7-13a7 7 0 0 0-7-7Zm0 9.5a2.5 2.5 0 1 1 0-5 2.5 2.5 0 0 1 0 5Z" />
      </svg>
      {MAP_LINK[p.locale]}
    </a>
  );
}

function Venue({ p, s }: { p: Props; s: S }) {
  const v = p.data.venue!;
  return (
    <div style={{ marginTop: "1.2em" }}>
      <p className="k-accent" style={{ fontSize: "0.85em" }}>{s.venue}</p>
      <p className="k-display" style={{ fontSize: "1.35em", marginTop: "0.2em" }}>{v.name}</p>
      {v.address && <p className="k-muted" style={{ fontSize: "0.85em" }}>{v.address}</p>}
      <MapLink p={p} />
    </div>
  );
}

function Closing({ p, s, compact }: { p: Props; s: S; compact?: boolean }) {
  const families = p.data.families;
  const contacts = p.data.contacts.slice(0, 2);
  return (
    <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", gap: "4%", width: "100%", textAlign: "left", fontSize: "0.82em" }}>
      <div style={{ flex: 1 }}>
        {families.length > 0 && (
          <>
            <p className="k-accent">{s.welcome}</p>
            {families.map((f, i) => (
              <p key={i} style={{ marginTop: "0.25em" }}>
                <span className="k-display" style={{ fontSize: "1.1em" }}>{tr(f.title, p.locale)}</span>
                {!compact && f.members.length > 0 && <span className="k-muted" style={{ display: "block" }}>{f.members.join(", ")}</span>}
              </p>
            ))}
          </>
        )}
        {contacts.length > 0 && (
          <p style={{ marginTop: "0.6em" }}>
            <span className="k-accent">{s.contact}: </span>
            {contacts.map((c) => `${c.name} ${c.phone.replace(/^\+91/, "+91 ")}`).join(" · ")}
          </p>
        )}
      </div>
      {p.qrSvg && isPatola(p.config) && (
        <div style={{ width: compact ? "26%" : "32%", flexShrink: 0, textAlign: "center", display: "flex", flexDirection: "column", alignItems: "center" }}>
          <DiamondQr svg={p.qrSvg} width="100%" />
          <p className="k-muted" style={{ fontSize: "0.7em", marginTop: "0.1em" }}>{s.scan}</p>
        </div>
      )}
      {p.qrSvg && isEmerald(p.config) && (
        <div style={{ width: compact ? "18%" : "22%", flexShrink: 0, textAlign: "center" }}>
          <ArchQr svg={p.qrSvg} />
          <p className="k-muted" style={{ fontSize: "0.7em", marginTop: "0.3em" }}>{s.scan}</p>
        </div>
      )}
      {p.qrSvg && extraStyle(p.config)?.Qr && (() => {
        const Q = extraStyle(p.config)!.Qr!;
        return (
          <div style={{ width: compact ? "22%" : "26%", flexShrink: 0, textAlign: "center" }}>
            <Q svg={p.qrSvg} caption={<p className="k-muted" style={{ fontSize: "0.7em", marginTop: "0.3em" }}>{s.scan}</p>} />
          </div>
        );
      })()}
      {p.qrSvg && !isPatola(p.config) && !isEmerald(p.config) && !extraStyle(p.config)?.Qr && (
        <div style={{ width: compact ? "18%" : "22%", flexShrink: 0, textAlign: "center" }}>
          <div className="k-qr" style={{ background: "#fff", padding: "4%", borderRadius: "1mm" }} dangerouslySetInnerHTML={{ __html: p.qrSvg }} />
          <p className="k-muted" style={{ fontSize: "0.7em", marginTop: "0.3em" }}>{s.scan}</p>
        </div>
      )}
    </div>
  );
}

/** Decorative border in the accent colours: double rule with lotus corners. Vector, scales with the page. */
function Frame() {
  const corner = (t: string) => (
    <g transform={t}>
      <path d="M6 18c2-6 6-10 12-12M6 6c3 3 4 7 3 11M6 6c4-1 8 0 11 3" fill="none" stroke="var(--w-accent)" strokeWidth="0.5" />
      <circle cx="6" cy="6" r="1.6" fill="var(--w-accent)" />
    </g>
  );
  return (
    <svg viewBox="0 0 100 141.4" preserveAspectRatio="none" style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }} aria-hidden>
      <rect x="3" y="3" width="94" height="135.4" fill="none" stroke="var(--w-accent2)" strokeWidth="0.6" vectorEffect="non-scaling-stroke" />
      <rect x="4.6" y="4.6" width="90.8" height="132.2" fill="none" stroke="var(--w-accent)" strokeWidth="0.25" vectorEffect="non-scaling-stroke" />
      {corner("translate(0,0)")}
      {corner("translate(100,0) scale(-1,1)")}
      {corner("translate(0,141.4) scale(1,-1)")}
      {corner("translate(100,141.4) scale(-1,-1)")}
    </svg>
  );
}
