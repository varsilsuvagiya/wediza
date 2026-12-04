import type { ReactNode } from "react";
import { eventDateParts, longDate, tr } from "../../engine/style";
import type { KankotriPagesProps } from "../extension";
import type { Look } from "../../engine/types";
import { palaceStrings } from "./strings";
import { plateUrl } from "./plates";

const u = (n: number) => `calc(${n} * var(--k-u))`;

/* eslint-disable @next/next/no-img-element -- printed by Chromium */

function on(key: string, p: Pp) {
  return p.config.sections.find((s) => s.key === key)?.enabled !== false;
}

type Pp = KankotriPagesProps;

/** Gold diamond ornament (matches the Frame). */
function Diamond({ size = u(7) }: { size?: string }) {
  return <i style={{ display: "block", flex: "none", width: size, height: size, background: "var(--kp-gold, #C9A36A)", transform: "rotate(45deg)" }} />;
}

/** Horizontal ornament rule — ◇ flanked by lines. */
function OrnRule() {
  return (
    <div aria-hidden style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: u(10), margin: `${u(10)} 0` }}>
      <div style={{ width: u(48), height: u(0.8), background: "var(--kp-gold, #C9A36A)", opacity: 0.7 }} />
      <Diamond />
      <div style={{ width: u(48), height: u(0.8), background: "var(--kp-gold, #C9A36A)", opacity: 0.7 }} />
    </div>
  );
}

/** Kicker label — small caps, spaced, in accent colour. */
function Kicker({ children }: { children: ReactNode }) {
  return (
    <p style={{ margin: 0, fontSize: u(10), letterSpacing: "0.22em", textTransform: "uppercase", fontWeight: 700, color: "var(--kp-accent, #6E151C)" }}>{children}</p>
  );
}

/**
 * Invitation / story page — plate 1 photo with names and invitation text.
 * Uses the same photo as the website's story section.
 */
function InvitationPage(p: Pp) {
  const look: Look = p.config.look ?? "royal";
  const s = palaceStrings[p.locale];
  const groom = tr(p.data.groom.name, p.locale);
  const bride = tr(p.data.bride.name, p.locale);
  return (
    <div className="k-page" style={{ position: "relative" }}>
      <div style={{ position: "absolute", inset: 0, overflow: "hidden" }}>
        <img src={plateUrl(look, 1)} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(to bottom, rgba(0,0,0,0.05), rgba(0,0,0,0.65))" }} />
      </div>
      <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "flex-end", textAlign: "center", padding: `0 ${u(32)} ${u(60)}`, color: "#fff", gap: u(10) }}>
        <Kicker>{s.heroKicker}</Kicker>
        <OrnRule />
        <div style={{ fontFamily: `"PL Cormorant Garamond", Georgia, serif`, fontSize: u(30), fontWeight: 500, textTransform: "uppercase", letterSpacing: "0.08em", lineHeight: 0.95 }}>{groom}</div>
        <div style={{ fontFamily: `"PL Cormorant Garamond", Georgia, serif`, fontStyle: "italic", fontSize: u(44), color: "var(--kp-gold, #C9A36A)", lineHeight: 0.9 }}>&amp;</div>
        <div style={{ fontFamily: `"PL Cormorant Garamond", Georgia, serif`, fontSize: u(30), fontWeight: 500, textTransform: "uppercase", letterSpacing: "0.08em", lineHeight: 0.95 }}>{bride}</div>
        {p.invitation && (
          <>
            <OrnRule />
            <p style={{ fontFamily: `"PL Cormorant Garamond", Georgia, serif`, fontStyle: "italic", fontSize: u(14), lineHeight: 1.6, opacity: 0.9, maxWidth: u(400), margin: 0 }}>{p.invitation}</p>
          </>
        )}
      </div>
    </div>
  );
}

/** Event page — one event card matching the website's timeline layout. */
function EventPage(p: Pp & { eventIndex: number }) {
  const ev = p.data.events[p.eventIndex];
  if (!ev) return null;
  const s = palaceStrings[p.locale];
  const when = eventDateParts(ev.startsAt, p.locale);
  const name = tr(ev.name, p.locale);
  const note = tr(ev.description, p.locale);
  const isMain = ev.kind === "ceremony";
  return (
    <div className="k-page" style={{ position: "relative" }}>
      <div style={{ position: "absolute", inset: `${u(28)} ${u(28)}`, border: `${u(1.4)} solid var(--kp-accent, #6E151C)` }} />
      <div style={{ position: "absolute", inset: `${u(35)} ${u(35)}`, border: `${u(0.8)} solid var(--kp-gold, #C9A36A)` }} />
      <div style={{ position: "absolute", inset: `${u(42)} ${u(42)}`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", textAlign: "center", gap: u(isMain ? 14 : 10), padding: `0 ${u(16)}` }}>
        <Kicker>{s.eventsKicker}</Kicker>
        <OrnRule />
        <p style={{ margin: 0, fontFamily: `"PL Cormorant Garamond", Georgia, serif`, fontSize: u(isMain ? 36 : 28), fontWeight: isMain ? 500 : 400, letterSpacing: "0.06em", color: "var(--kp-ink, #2A1616)" }}>{name}</p>
        {when && (
          <div style={{ display: "flex", flexDirection: "column", gap: u(2) }}>
            <p style={{ margin: 0, fontFamily: `"PL Manrope", system-ui, sans-serif`, fontSize: u(12), fontWeight: 700, color: "var(--kp-accent, #6E151C)", letterSpacing: "0.14em", textTransform: "uppercase" }}>{when.date}</p>
            <p style={{ margin: 0, fontFamily: `"PL Manrope", system-ui, sans-serif`, fontSize: u(12), color: "var(--kp-muted, #7D6A62)" }}>{when.time}</p>
          </div>
        )}
        {ev.venue && <p style={{ margin: 0, fontSize: u(13), color: "var(--kp-muted, #7D6A62)" }}>📍 {ev.venue}</p>}
        {note && <p style={{ margin: 0, fontFamily: `"PL Cormorant Garamond", Georgia, serif`, fontStyle: "italic", fontSize: u(13), lineHeight: 1.6, color: "var(--kp-muted, #7D6A62)", maxWidth: u(360) }}>{note}</p>}
        <OrnRule />
      </div>
    </div>
  );
}

/** Families page — groom and bride family listed on ivory with palace frame. */
function FamiliesPage(p: Pp) {
  const s = palaceStrings[p.locale];
  const groups = p.data.families;
  if (!groups.length) return null;
  return (
    <div className="k-page" style={{ position: "relative" }}>
      <div style={{ position: "absolute", inset: `${u(28)} ${u(28)}`, border: `${u(1.4)} solid var(--kp-accent, #6E151C)` }} />
      <div style={{ position: "absolute", inset: `${u(35)} ${u(35)}`, border: `${u(0.8)} solid var(--kp-gold, #C9A36A)` }} />
      <div style={{ position: "absolute", inset: `${u(42)} ${u(42)}`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", textAlign: "center", gap: u(12), padding: `0 ${u(16)}` }}>
        <Kicker>{s.familiesKicker}</Kicker>
        <OrnRule />
        {groups.map((g, gi) => (
          <div key={`${gi}`} style={{ width: "100%" }}>
            {g.title && <p style={{ margin: `0 0 ${u(4)}`, fontSize: u(11), letterSpacing: "0.14em", textTransform: "uppercase", fontWeight: 700, color: "var(--kp-accent, #6E151C)" }}>{tr(g.title, p.locale)}</p>}
            <ul style={{ listStyle: "none", padding: 0, margin: 0, fontFamily: `"PL Cormorant Garamond", Georgia, serif`, fontSize: u(18), lineHeight: 1.5, color: "var(--kp-ink, #2A1616)" }}>
              {g.members.map((m) => <li key={m}>{m}</li>)}
            </ul>
            {gi < groups.length - 1 && <OrnRule />}
          </div>
        ))}
      </div>
    </div>
  );
}

/** Venue page. */
function VenuePage(p: Pp) {
  const s = palaceStrings[p.locale];
  const name = p.data.venue?.name;
  const address = p.data.venue?.address;
  if (!name && !address) return null;
  return (
    <div className="k-page" style={{ position: "relative" }}>
      <div style={{ position: "absolute", inset: `${u(28)} ${u(28)}`, border: `${u(1.4)} solid var(--kp-accent, #6E151C)` }} />
      <div style={{ position: "absolute", inset: `${u(35)} ${u(35)}`, border: `${u(0.8)} solid var(--kp-gold, #C9A36A)` }} />
      <div style={{ position: "absolute", inset: `${u(42)} ${u(42)}`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", textAlign: "center", gap: u(10), padding: `0 ${u(16)}` }}>
        <Kicker>{s.venueKicker}</Kicker>
        <OrnRule />
        {name && <p style={{ margin: 0, fontFamily: `"PL Cormorant Garamond", Georgia, serif`, fontSize: u(26), fontWeight: 500, letterSpacing: "0.04em", color: "var(--kp-ink, #2A1616)" }}>{name}</p>}
        {address && <p style={{ margin: 0, fontSize: u(13), color: "var(--kp-muted, #7D6A62)", lineHeight: 1.6 }}>{address}</p>}
        {p.mapQrSvg && (
          <div style={{ marginTop: u(10), background: "#fff", padding: u(8), boxShadow: `0 0 0 0.25mm var(--kp-gold, #C9A36A), 0 0 0 1mm var(--kp-bg, #FBF5EA), 0 0 0 1.25mm var(--kp-gold, #C9A36A)`, borderRadius: u(2) }}>
            <div className="k-qr" style={{ width: u(100) }} dangerouslySetInnerHTML={{ __html: p.mapQrSvg }} />
          </div>
        )}
        <OrnRule />
      </div>
    </div>
  );
}

/** RSVP page. */
function RsvpPage(p: Pp) {
  const s = palaceStrings[p.locale];
  const rsvp = p.data.rsvp;
  const contacts = p.data.contacts.slice(0, 3);
  const replyBy = rsvp?.deadline ? longDate(rsvp.deadline, p.locale) : null;
  return (
    <div className="k-page" style={{ position: "relative" }}>
      <div style={{ position: "absolute", inset: `${u(28)} ${u(28)}`, border: `${u(1.4)} solid var(--kp-accent, #6E151C)` }} />
      <div style={{ position: "absolute", inset: `${u(35)} ${u(35)}`, border: `${u(0.8)} solid var(--kp-gold, #C9A36A)` }} />
      <div style={{ position: "absolute", inset: `${u(42)} ${u(42)}`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", textAlign: "center", gap: u(10), padding: `0 ${u(16)}` }}>
        <Kicker>{s.rsvpKicker}</Kicker>
        <OrnRule />
        {replyBy && (
          <p style={{ margin: 0, fontSize: u(13), color: "var(--kp-muted, #7D6A62)" }}>
            {s.rsvpRespondBy} <strong style={{ color: "var(--kp-accent, #6E151C)" }}>{replyBy}</strong>
          </p>
        )}
        {contacts.map((c) => (
          <p key={c.name} style={{ margin: 0, fontSize: u(13), color: "var(--kp-muted, #7D6A62)" }}>
            {c.name} · {c.phone}
          </p>
        ))}
        {p.qrSvg && (
          <div style={{ marginTop: u(8), background: "#fff", padding: u(8), boxShadow: `0 0 0 0.25mm var(--kp-gold, #C9A36A), 0 0 0 1mm var(--kp-bg, #FBF5EA), 0 0 0 1.25mm var(--kp-gold, #C9A36A)`, borderRadius: u(2) }}>
            <div className="k-qr" style={{ width: u(100) }} dangerouslySetInnerHTML={{ __html: p.qrSvg }} />
          </div>
        )}
        <OrnRule />
      </div>
    </div>
  );
}

/** Finale page — plate 2 photo with names and the finale line. */
function FinalePage(p: Pp) {
  const look: Look = p.config.look ?? "royal";
  const s = palaceStrings[p.locale];
  const groom = tr(p.data.groom.name, p.locale);
  const bride = tr(p.data.bride.name, p.locale);
  const first = p.brideFirst ? bride : groom;
  const second = p.brideFirst ? groom : bride;
  return (
    <div className="k-page" style={{ position: "relative" }}>
      <div style={{ position: "absolute", inset: 0, overflow: "hidden" }}>
        <img src={plateUrl(look, 2)} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(to top, rgba(0,0,0,0.75), rgba(0,0,0,0.1) 55%)" }} />
      </div>
      <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "flex-end", textAlign: "center", padding: `0 ${u(40)} ${u(60)}`, color: "#fff", gap: u(10) }}>
        <p style={{ margin: 0, fontSize: u(10), letterSpacing: "0.22em", textTransform: "uppercase", fontWeight: 700, color: "rgba(255,255,255,0.65)" }}>{s.finaleKicker}</p>
        <p style={{ margin: 0, fontFamily: `"PL Cormorant Garamond", Georgia, serif`, fontStyle: "italic", fontSize: u(16), lineHeight: 1.5, opacity: 0.85 }}>{s.finaleLine}</p>
        <OrnRule />
        <div style={{ fontFamily: `"PL Cormorant Garamond", Georgia, serif`, fontSize: u(28), fontWeight: 500, textTransform: "uppercase", letterSpacing: "0.08em", lineHeight: 0.95 }}>{first}</div>
        <div style={{ fontFamily: `"PL Cormorant Garamond", Georgia, serif`, fontStyle: "italic", fontSize: u(44), color: "var(--kp-gold, #C9A36A)", lineHeight: 0.9 }}>&amp;</div>
        <div style={{ fontFamily: `"PL Cormorant Garamond", Georgia, serif`, fontSize: u(28), fontWeight: 500, textTransform: "uppercase", letterSpacing: "0.08em", lineHeight: 0.95 }}>{second}</div>
        {p.date && <p style={{ margin: `${u(8)} 0 0`, fontSize: u(12), letterSpacing: "0.22em", textTransform: "uppercase", opacity: 0.8 }}>{p.date}</p>}
      </div>
    </div>
  );
}

export function palacePages(p: Pp, cover: ReactNode): ReactNode[] {
  const pages: ReactNode[] = [cover];

  pages.push(<InvitationPage key="invitation" {...p} />);

  if (on("timeline", p)) {
    p.data.events.forEach((_, i) => {
      pages.push(<EventPage key={`event-${i}`} {...p} eventIndex={i} />);
    });
  }

  if (on("family", p)) {
    const fp = <FamiliesPage key="families" {...p} />;
    if (fp) pages.push(fp);
  }

  if (on("venue", p)) {
    const vp = <VenuePage key="venue" {...p} />;
    if (vp) pages.push(vp);
  }

  if (on("rsvp", p)) {
    pages.push(<RsvpPage key="rsvp" {...p} />);
  }

  pages.push(<FinalePage key="finale" {...p} />);

  return pages;
}
