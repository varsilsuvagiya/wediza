import type { ReactNode } from "react";
import { eventDateParts, longDate, tr } from "../../engine/style";
import type { KankotriPagesProps } from "../extension";
import { kesarStrings, eventArt, ordinalDate } from "./strings";

const ART = "/templates/kesar";
const u = (n: number) => `calc(${n} * var(--k-u))`;

const ROSE_DEEP = "#931f36";
const GOLD = "#cb994d";
const INK = "#3c2c20";
const F_SERIF = `var(--wf-cormorant), var(--w-font-body)`;
const F_SCRIPT = `var(--wf-great-vibes), var(--w-font-script)`;

type Pp = KankotriPagesProps;

/* eslint-disable @next/next/no-img-element -- printed by Chromium */

function on(key: string, p: Pp) {
  return p.config.sections.find((s) => s.key === key)?.enabled !== false;
}

function KesarBg({ src, overlay = "rgba(0,0,0,0.25)" }: { src: string; overlay?: string }) {
  return (
    <>
      <img src={src} alt="" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }} />
      <div style={{ position: "absolute", inset: 0, background: overlay }} />
    </>
  );
}

function Divider() {
  return (
    <div aria-hidden style={{ textAlign: "center", fontSize: u(13), color: GOLD, margin: `${u(6)} 0`, letterSpacing: "0.15em" }}>
      ❀
    </div>
  );
}

function ScriptName({ children, style }: { children: ReactNode; style?: React.CSSProperties }) {
  return (
    <p style={{ fontFamily: F_SCRIPT, fontSize: u(36), color: "#fff", margin: 0, textShadow: `0 ${u(2)} ${u(8)} rgba(0,0,0,0.5)`, ...style }}>
      {children}
    </p>
  );
}

function CountdownPage(p: Pp) {
  const ks = kesarStrings[p.locale];
  const date = p.isoDate ? ordinalDate(p.isoDate, p.locale) : p.date;
  const groom = tr(p.data.groom.name, p.locale);
  const bride = tr(p.data.bride.name, p.locale);
  const first = p.brideFirst ? bride : groom;
  const second = p.brideFirst ? groom : bride;
  return (
    <div className="k-page" style={{ position: "relative", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", textAlign: "center", padding: u(32) }}>
      <KesarBg src={`${ART}/hero.webp`} overlay="rgba(10,0,0,0.42)" />
      <div style={{ position: "relative", zIndex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: u(10) }}>
        <img src={`${ART}/ganesh.webp`} alt="" style={{ width: u(90), height: u(90), objectFit: "contain", filter: "drop-shadow(0 0 8px rgba(203,153,77,0.6))" }} />
        <p style={{ fontFamily: F_SERIF, fontSize: u(14), color: GOLD, fontStyle: "italic", margin: 0, letterSpacing: "0.08em" }}>{ks.ganesh}</p>
        <Divider />
        <p style={{ fontFamily: F_SERIF, fontSize: u(13), color: "rgba(255,255,255,0.85)", margin: 0, maxWidth: u(380), lineHeight: 1.6 }}>{ks.inviteLine}</p>
        <Divider />
        <ScriptName style={{ fontSize: u(44) }}>{first}</ScriptName>
        <p style={{ fontFamily: F_SERIF, fontSize: u(13), color: GOLD, margin: 0, letterSpacing: "0.12em", textTransform: "uppercase" }}>{tr({ en: "weds", gu: "સાથે", hi: "संग" }, p.locale)}</p>
        <ScriptName style={{ fontSize: u(44) }}>{second}</ScriptName>
        <Divider />
        <p style={{ fontFamily: F_SERIF, fontSize: u(16), color: "#fff", margin: 0, letterSpacing: "0.06em" }}>{date}</p>
        {p.city && <p style={{ fontFamily: F_SERIF, fontSize: u(12), color: "rgba(255,255,255,0.65)", margin: 0 }}>{p.city}</p>}
      </div>
    </div>
  );
}

function EventPage(p: Pp & { eventIndex: number }) {
  const ev = p.data.events[p.eventIndex];
  if (!ev) return null;
  const ks = kesarStrings[p.locale];
  const art = eventArt(ev.kind);
  const when = eventDateParts(ev.startsAt, p.locale);
  const date = when?.date ?? "";
  const time = when?.time ?? "";
  const name = tr(ev.name, p.locale);
  const tagline = tr(ev.tagline, p.locale);
  const isOdd = p.eventIndex % 2 === 1;
  const venueStr = ev.venue ?? (typeof ev.address === "string" ? ev.address : undefined);
  return (
    <div className="k-page" style={{ position: "relative", display: "flex", flexDirection: "column" }}>
      <KesarBg src={`${ART}/bg-${art}.webp`} overlay="rgba(0,0,0,0.45)" />
      <div style={{ position: "relative", zIndex: 1, flex: 1, display: "grid", gridTemplateColumns: isOdd ? "45% 55%" : "55% 45%", alignItems: "center", padding: `${u(28)} ${u(24)}`, gap: u(16) }}>
        {!isOdd && (
          <div style={{ borderRadius: u(6), overflow: "hidden", aspectRatio: "3/4", boxShadow: `0 ${u(8)} ${u(32)} rgba(0,0,0,0.5)` }}>
            <img src={`${ART}/couple-${art}.webp`} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
          </div>
        )}
        <div style={{ display: "flex", flexDirection: "column", gap: u(8), textAlign: "center" }}>
          <ScriptName style={{ fontSize: u(32) }}>{name}</ScriptName>
          {tagline && <p style={{ fontFamily: F_SERIF, fontSize: u(12), color: "rgba(255,255,255,0.75)", margin: 0, fontStyle: "italic" }}>{tagline}</p>}
          <Divider />
          <dl style={{ margin: 0, display: "flex", flexDirection: "column", gap: u(5) }}>
            <div>
              <dt style={{ fontFamily: F_SERIF, fontSize: u(10), color: GOLD, letterSpacing: "0.1em", textTransform: "uppercase", margin: 0 }}>{ks.date}</dt>
              <dd style={{ fontFamily: F_SERIF, fontSize: u(12), color: "#fff", margin: 0 }}>{date}</dd>
            </div>
            <div>
              <dt style={{ fontFamily: F_SERIF, fontSize: u(10), color: GOLD, letterSpacing: "0.1em", textTransform: "uppercase", margin: 0 }}>{ks.time}</dt>
              <dd style={{ fontFamily: F_SERIF, fontSize: u(12), color: "#fff", margin: 0 }}>{time}</dd>
            </div>
            {venueStr && (
              <div>
                <dt style={{ fontFamily: F_SERIF, fontSize: u(10), color: GOLD, letterSpacing: "0.1em", textTransform: "uppercase", margin: 0 }}>{ks.venue}</dt>
                <dd style={{ fontFamily: F_SERIF, fontSize: u(12), color: "#fff", margin: 0 }}>{venueStr}</dd>
              </div>
            )}
          </dl>
        </div>
        {isOdd && (
          <div style={{ borderRadius: u(6), overflow: "hidden", aspectRatio: "3/4", boxShadow: `0 ${u(8)} ${u(32)} rgba(0,0,0,0.5)` }}>
            <img src={`${ART}/couple-${art}.webp`} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
          </div>
        )}
      </div>
    </div>
  );
}

function WelcomePage(p: Pp) {
  const ks = kesarStrings[p.locale];
  const groom = tr(p.data.groom.name, p.locale);
  const bride = tr(p.data.bride.name, p.locale);
  const first = p.brideFirst ? bride : groom;
  const second = p.brideFirst ? groom : bride;
  return (
    <div className="k-page" style={{ position: "relative", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", textAlign: "center", padding: u(40) }}>
      <KesarBg src={`${ART}/hero.webp`} overlay="rgba(10,0,0,0.5)" />
      <div style={{ position: "relative", zIndex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: u(14) }}>
        <ScriptName style={{ fontSize: u(32) }}>{ks.awaitingTitle}</ScriptName>
        <Divider />
        <p style={{ fontFamily: F_SERIF, fontSize: u(14), color: "rgba(255,255,255,0.85)", margin: 0, lineHeight: 1.7, maxWidth: u(380) }}>{ks.awaitingText}</p>
        <Divider />
        <p style={{ fontFamily: F_SERIF, fontSize: u(13), color: GOLD, margin: 0, fontStyle: "italic" }}>{ks.withLove}</p>
        <ScriptName style={{ fontSize: u(28) }}>{first}</ScriptName>
        <p style={{ fontFamily: F_SERIF, fontSize: u(11), color: "rgba(255,255,255,0.5)", margin: 0 }}>&amp;</p>
        <ScriptName style={{ fontSize: u(28) }}>{second}</ScriptName>
      </div>
    </div>
  );
}

function FamilyPage(p: Pp) {
  const ks = kesarStrings[p.locale];
  const groups = p.data.families.map((g) => ({ title: tr(g.title, p.locale), members: g.members }));
  if (!groups.length) return null;
  return (
    <div className="k-page" style={{ position: "relative", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: `${u(36)} ${u(32)}`, background: "#f9f4ec" }}>
      <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: u(70), overflow: "hidden" }}>
        <img src={`${ART}/hero.webp`} alt="" style={{ width: "100%", height: u(300), objectFit: "cover", objectPosition: "center top", filter: "brightness(0.6) saturate(0.7)" }} />
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(to bottom, transparent 50%, #f9f4ec)" }} />
      </div>
      <div style={{ position: "relative", zIndex: 1, width: "100%", display: "flex", flexDirection: "column", alignItems: "center", gap: u(14), marginTop: u(50) }}>
        <p style={{ fontFamily: F_SERIF, fontSize: u(11), color: ROSE_DEEP, letterSpacing: "0.18em", textTransform: "uppercase", margin: 0 }}>{ks.families}</p>
        <Divider />
        {groups.map((g, gi) => (
          <div key={`${g.title}-${gi}`} style={{ width: "100%", textAlign: "center" }}>
            {g.title && <p style={{ fontFamily: F_SERIF, fontSize: u(13), color: INK, fontWeight: 600, margin: `0 0 ${u(4)}`, letterSpacing: "0.06em" }}>{g.title}</p>}
            <ul style={{ listStyle: "none", padding: 0, margin: 0, fontFamily: F_SCRIPT, fontSize: u(20), color: ROSE_DEEP, lineHeight: 1.4 }}>
              {g.members.map((m) => <li key={m}>{m}</li>)}
            </ul>
            {gi < groups.length - 1 && <Divider />}
          </div>
        ))}
        <p style={{ fontFamily: F_SERIF, fontSize: u(12), color: ROSE_DEEP, fontStyle: "italic", marginTop: u(6) }}>{ks.graciousPresence}</p>
      </div>
    </div>
  );
}

function VenuePage(p: Pp) {
  const ks = kesarStrings[p.locale];
  const name = p.data.venue?.name;
  const address = p.data.venue?.address;
  if (!name && !address) return null;
  return (
    <div className="k-page" style={{ position: "relative", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", textAlign: "center", padding: `${u(40)} ${u(32)}`, background: "#f9f4ec" }}>
      <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: u(70), overflow: "hidden" }}>
        <img src={`${ART}/hero.webp`} alt="" style={{ width: "100%", height: u(300), objectFit: "cover", objectPosition: "center bottom", filter: "brightness(0.6) saturate(0.7)" }} />
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(to top, transparent 50%, #f9f4ec)" }} />
      </div>
      <div style={{ position: "relative", zIndex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: u(10) }}>
        <p style={{ fontFamily: F_SERIF, fontSize: u(11), color: ROSE_DEEP, letterSpacing: "0.18em", textTransform: "uppercase", margin: 0 }}>{ks.venueKicker}</p>
        <Divider />
        {name && <ScriptName style={{ fontSize: u(32), color: INK, textShadow: "none" }}>{name}</ScriptName>}
        {address && <p style={{ fontFamily: F_SERIF, fontSize: u(12), color: INK, margin: 0, lineHeight: 1.6 }}>{address}</p>}
        {p.mapQrSvg && (
          <div style={{ marginTop: u(10), width: u(110), background: "#fff", padding: u(8), border: `0.3mm solid ${GOLD}`, borderRadius: u(3) }}>
            <div className="k-qr" dangerouslySetInnerHTML={{ __html: p.mapQrSvg }} />
          </div>
        )}
      </div>
    </div>
  );
}

function RsvpPage(p: Pp) {
  const rsvp = p.data.rsvp;
  const contacts = p.data.contacts.slice(0, 3);
  const replyBy = rsvp?.deadline ? longDate(rsvp.deadline, p.locale) : null;
  return (
    <div className="k-page" style={{ position: "relative", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", textAlign: "center", padding: `${u(40)} ${u(32)}` }}>
      <KesarBg src={`${ART}/hero.webp`} overlay="rgba(10,0,0,0.52)" />
      <div style={{ position: "relative", zIndex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: u(12) }}>
        <p style={{ fontFamily: F_SERIF, fontSize: u(11), color: GOLD, letterSpacing: "0.18em", textTransform: "uppercase", margin: 0 }}>RSVP</p>
        <Divider />
        {replyBy && (
          <p style={{ fontFamily: F_SERIF, fontSize: u(13), color: "#fff", margin: 0 }}>
            {tr({ en: "Reply by", gu: "જવાબ આપો", hi: "जवाब दें" }, p.locale)}: <span style={{ color: GOLD }}>{replyBy}</span>
          </p>
        )}
        {contacts.map((c) => (
          <p key={c.name} style={{ fontFamily: F_SERIF, fontSize: u(12), color: "rgba(255,255,255,0.8)", margin: 0 }}>
            {c.name} · {c.phone}
          </p>
        ))}
        {p.qrSvg && (
          <div style={{ marginTop: u(8), width: u(110), background: "#fff", padding: u(8), border: `0.3mm solid ${GOLD}`, borderRadius: u(3) }}>
            <div className="k-qr" dangerouslySetInnerHTML={{ __html: p.qrSvg }} />
          </div>
        )}
      </div>
    </div>
  );
}

function FooterPage(p: Pp) {
  const date = p.isoDate ? ordinalDate(p.isoDate, p.locale) : p.date;
  const groom = tr(p.data.groom.name, p.locale);
  const bride = tr(p.data.bride.name, p.locale);
  const first = p.brideFirst ? bride : groom;
  const second = p.brideFirst ? groom : bride;
  return (
    <div className="k-page" style={{ position: "relative", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", textAlign: "center", padding: `${u(40)} ${u(32)}` }}>
      <KesarBg src={`${ART}/hero.webp`} overlay="rgba(10,0,0,0.48)" />
      <div style={{ position: "relative", zIndex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: u(10) }}>
        <ScriptName style={{ fontSize: u(44) }}>{first}</ScriptName>
        <p style={{ margin: 0, fontSize: u(20), lineHeight: 1, color: "rgba(255,255,255,0.4)" }}>💐</p>
        <ScriptName style={{ fontSize: u(44) }}>{second}</ScriptName>
        <Divider />
        <p style={{ fontFamily: F_SERIF, fontSize: u(13), color: "rgba(255,255,255,0.75)", margin: 0 }}>{date}</p>
        {p.city && <p style={{ fontFamily: F_SERIF, fontSize: u(11), color: "rgba(255,255,255,0.5)", margin: 0 }}>{p.city}</p>}
      </div>
    </div>
  );
}

export function kesarPages(p: Pp, cover: ReactNode): ReactNode[] {
  const pages: ReactNode[] = [cover];

  if (on("countdown", p) || on("hero", p)) {
    pages.push(<CountdownPage key="countdown" {...p} />);
  }

  if (on("timeline", p)) {
    p.data.events.forEach((_, i) => {
      pages.push(<EventPage key={`event-${i}`} {...p} eventIndex={i} />);
    });
  }

  if (on("welcome", p)) {
    pages.push(<WelcomePage key="welcome" {...p} />);
  }

  if (on("family", p)) {
    const fp = <FamilyPage key="family" {...p} />;
    if (fp) pages.push(fp);
  }

  if (on("venue", p)) {
    const vp = <VenuePage key="venue" {...p} />;
    if (vp) pages.push(vp);
  }

  if (on("rsvp", p)) {
    pages.push(<RsvpPage key="rsvp" {...p} />);
  }

  pages.push(<FooterPage key="footer" {...p} />);

  return pages;
}
