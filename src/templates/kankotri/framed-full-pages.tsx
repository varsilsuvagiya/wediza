import { Fragment, type ComponentType, type CSSProperties, type ReactNode } from "react";
import type { KankotriPagesProps } from "../sections/extension";
import { safeUrl, tr } from "../engine/style";
import { siteStrings } from "../engine/strings";
import { dateText, eventWhen, weddingMoment, onwardsTime } from "../sections/dsi/format";
import { KFit, kVirtualH } from "./fit";
import { kankotriStrings } from "./strings";

/**
 * "Full invitation" print pages for the templates that draw their own cover and frame (Cathedral, Bellissimo,
 * Gulbahar, Shwet, Noor): one or more pages for every enabled website section, set in the template's own palette and
 * fonts (the `--w-*` variables) over the template's own page `Frame`. Pages are built on `KFit` (559 px wide virtual page).
 * Interactive parts: scratch card -> the revealed date; RSVP form -> reply-by date, contacts and the wedding-site QR;
 * map embed -> venue plaque and the map QR; music, countdown, gate/envelope, dock and share are not printed.
 */

type Pp = KankotriPagesProps;
export type FullStyle = {
  /** The template's page frame (drawn behind the content). */
  Frame: ComponentType<{ page: number }>;
  /** Left-aligned editorial layout (Shwet) instead of centred. */
  left?: boolean;
  /** Font for names: the script face or the display face. */
  nameFont?: "script" | "display";
  /** Ornament drawn between heading and content (default: hairline with a diamond). */
  Orn?: ComponentType;
};

const STRONG = "color-mix(in oklab, var(--w-accent) 62%, var(--w-text))";
const siteUrl = (u: string | null | undefined) => safeUrl(u) ?? (u && u.startsWith("/") && !u.startsWith("//") ? u : null);

function Lines({ text }: { text: string }) {
  return (
    <>
      {text.split("\n").map((l, i) => (
        <Fragment key={i}>
          {i > 0 && <br />}
          {l}
        </Fragment>
      ))}
    </>
  );
}

/** Splits paragraphs into chunks of at most `max` characters, never inside a sentence. */
function chunkText(text: string, max: number): string[] {
  const paras = text.split(/\n+/).filter(Boolean);
  const out: string[] = [];
  let cur = "";
  for (const para of paras) {
    if (cur && cur.length + para.length > max) {
      out.push(cur);
      cur = "";
    }
    if (para.length > max) {
      const sentences = para.match(/[^.!?।]+[.!?।]*\s*/g) ?? [para];
      for (const s of sentences) {
        if (cur && cur.length + s.length > max) {
          out.push(cur);
          cur = "";
        }
        cur += s;
      }
      if (cur) {
        out.push(cur);
        cur = "";
      }
    } else cur += (cur ? "\n" : "") + para;
  }
  if (cur) out.push(cur);
  return out;
}

/** Splits into the fewest pages of at most `n`, sized evenly. */
const chunk = <T,>(a: T[], n: number): T[][] => {
  const pages = Math.ceil(a.length / n);
  const per = Math.ceil(a.length / Math.max(1, pages));
  return Array.from({ length: pages }, (_, i) => a.slice(i * per, i * per + per));
};

/** The content is composed on a 447 px wide canvas and drawn 1.25 times larger, so type stays legible on the 559 px page. */
const Z = 1.25;

function Styles({ st }: { st: FullStyle }) {
  const al = st.left ? "left" : "center";
  return (
    <style>{`
      .kf{position:absolute;inset:0;box-sizing:border-box;padding:64px 48px 56px;display:flex;flex-direction:column;align-items:${st.left ? "stretch" : "center"};justify-content:center;text-align:${al};color:var(--w-text);font-family:var(--w-font-body);font-size:14px;line-height:1.55;overflow:hidden}
      .kf *{box-sizing:border-box}
      .kf .kick{margin:0 0 10px;color:${STRONG};font-size:11px;letter-spacing:.02em}
      .k-root:lang(en) .kf .kick{text-transform:uppercase;letter-spacing:.22em}
      .kf h2{margin:0;font-family:var(--w-font-display);font-weight:400;font-size:30px;line-height:1.15}
      .kf h3{margin:0;font-family:var(--w-font-display);font-weight:400;font-size:20px;line-height:1.25}
      .kf p{margin:0}
      .kf .muted{color:var(--w-muted)}
      .kf .acc{color:${STRONG}}
      .kf .nm{font-family:${st.nameFont === "script" ? "var(--w-font-script)" : "var(--w-font-display)"};font-weight:400;line-height:1.05;overflow-wrap:anywhere}
      .kf .orn{display:flex;align-items:center;gap:10px;margin:16px auto;width:${st.left ? "100%" : "150px"};color:var(--w-accent)}
      .kf .orn i{flex:1;height:1px;background:currentColor;opacity:.55}
      .kf .orn b{width:7px;height:7px;transform:rotate(45deg);background:currentColor;flex:none}
      .kf .body{font-size:15px;line-height:1.75}
      .kf .row{display:flex;gap:14px;padding:11px 0;border-bottom:1px solid var(--w-line);text-align:left;width:100%}
      .kf .row .when{width:116px;flex:none;color:${STRONG};font-size:13px;line-height:1.4}
      .kf .row .what{flex:1;min-width:0}
      .kf .card{border:1px solid var(--w-line);background:color-mix(in oklab,var(--w-surface,var(--w-bg)) 70%,transparent);padding:16px 18px}
      .kf .qr{width:132px;height:132px;background:#fff;padding:8px;border:1px solid var(--w-line)}
      .kf .qr svg{width:100%;height:100%;display:block}
      .kf .photo{width:100%;object-fit:cover;display:block;background:var(--w-line)}
      .kf .grid{display:grid;grid-template-columns:1fr 1fr;gap:10px;width:100%}
      .kf .dot{width:6px;height:6px;border-radius:50%;background:var(--w-accent);flex:none;margin-top:8px}
    `}</style>
  );
}

function Orn({ st }: { st: FullStyle }) {
  if (st.Orn) {
    const O = st.Orn;
    return <O />;
  }
  return (
    <div className="orn" aria-hidden>
      <i />
      <b />
      <i />
    </div>
  );
}

function Head({ st, kicker, title }: { st: FullStyle; kicker?: string; title?: string }) {
  return (
    <div style={{ marginBottom: 6 }}>
      {kicker && <p className="kick">{kicker}</p>}
      {title && <h2>{title}</h2>}
      <Orn st={st} />
    </div>
  );
}

export function framedFullPages(p: Pp, cover: ReactNode, st: FullStyle): ReactNode[] {
  const t = siteStrings(p.locale);
  const ks = kankotriStrings[p.locale];
  const d = p.data;
  const loc = p.locale;
  const h = kVirtualH(p.size);
  const [first, second] = p.brideFirst ? [p.bride, p.groom] : [p.groom, p.bride];
  const names = (
    <>
      <span className="nm" style={{ display: "block", fontSize: p.locale === "en" ? 46 : 38 }}>{first}</span>
      <span className="acc" style={{ display: "block", fontFamily: "var(--w-font-display)", fontStyle: "italic", fontSize: 20, margin: "4px 0" }}>{t.and}</span>
      <span className="nm" style={{ display: "block", fontSize: p.locale === "en" ? 46 : 38 }}>{second}</span>
    </>
  );
  const pages: ReactNode[] = [cover];
  const add = (key: string, body: ReactNode, justify?: CSSProperties["justifyContent"]) =>
    pages.push(
      <Fragment key={key + pages.length}>
        <st.Frame page={pages.length} />
        <KFit size={p.size}>
          <div className="kf" style={{ width: 559 / Z, height: h / Z, transform: `scale(${Z})`, transformOrigin: "0 0", justifyContent: justify }}>
            <Styles st={st} />
            {body}
          </div>
        </KFit>
      </Fragment>,
    );

  const enabled = p.config.sections.filter((s) => s.enabled).map((s) => s.key);
  const city = tr(d.city, loc);
  const v = d.venue;
  const venueLine = [v?.name, city.split(",")[0].trim()].filter(Boolean).join(", ");
  let invited = false;

  for (const key of enabled) {
    if ((key === "welcome" || key === "invitation") && !invited) {
      invited = true;
      const par = [p.brideFirst ? p.brideParents : p.groomParents, p.brideFirst ? p.groomParents : p.brideParents].filter(Boolean);
      for (const [i, part] of chunkText(p.invitation, 520).entries()) {
        add(
          "inv",
          <>
            <p className="kick">{i === 0 ? t.invite : t.welcome}</p>
            {i === 0 && p.blessing && <p className="acc" style={{ fontSize: 13, marginBottom: 14, whiteSpace: "pre-line" }}>{p.blessing}</p>}
            {i === 0 && par.length > 0 && <p className="muted" style={{ fontSize: 13, marginBottom: 12 }}><Lines text={par.join("\n")} /></p>}
            {i === 0 && names}
            <Orn st={st} />
            <p className="body"><Lines text={part} /></p>
            {i === 0 && d.date && <p style={{ marginTop: 18, fontFamily: "var(--w-font-display)", fontSize: 20 }}>{dateText(d.date, loc)}</p>}
            {i === 0 && venueLine && <p className="muted" style={{ marginTop: 2 }}>{venueLine}</p>}
          </>,
        );
      }
    } else if (key === "countdown") {
      const moment = weddingMoment(d);
      if (!d.date || !moment) continue;
      const weekday = new Intl.DateTimeFormat(`${loc}-IN`, { weekday: "long", timeZone: "Asia/Kolkata" }).format(new Date(moment));
      const text = dateText(d.date, loc);
      const hasTime = d.events.some((e) => e.startsAt);
      add(
        "date",
        <>
          <p className="kick">{t.saveTheDate}</p>
          <Orn st={st} />
          {!text.toLowerCase().includes(weekday.toLowerCase()) && <p className="acc" style={{ fontSize: 18, fontFamily: "var(--w-font-display)" }}>{weekday}</p>}
          <p className="nm" style={{ fontSize: 44, margin: "8px 0" }}>{text}</p>
          {hasTime && <p className="muted">{onwardsTime(moment, loc, "")}</p>}
          <Orn st={st} />
          {city && <p className="muted">{city}</p>}
        </>,
      );
    } else if (key === "couple") {
      const people = (p.brideFirst ? (["bride", "groom"] as const) : (["groom", "bride"] as const)).map((w) => ({
        w,
        name: w === "bride" ? p.bride : p.groom,
        parents: w === "bride" ? p.brideParents : p.groomParents,
        photo: siteUrl(d[w].photo),
        bio: tr(d[w].bio, loc),
      }));
      const anyPhoto = people.some((x) => x.photo);
      add(
        "couple",
        <>
          <Head st={st} kicker={`${t.groom} & ${t.bride}`} />
          <div style={{ display: "flex", flexDirection: "column", gap: 18, width: "100%" }}>
            {people.map((x, i) => (
              <div key={x.w} style={{ display: "flex", gap: 16, alignItems: "center", flexDirection: st.left || i === 0 ? "row" : "row-reverse", textAlign: st.left || i === 0 ? "left" : "right" }}>
                {anyPhoto && x.photo && (
                  // eslint-disable-next-line @next/next/no-img-element -- the couple's own photo
                  <img className="photo" src={x.photo} alt={x.name} style={{ width: 140, height: 175, flex: "none" }} />
                )}
                <div style={{ flex: 1, minWidth: 0 }}>
                  <p className="kick" style={{ marginBottom: 4 }}>{x.w === "bride" ? t.bride : t.groom}</p>
                  <h3 className="nm" style={{ fontSize: 28 }}>{x.name}</h3>
                  {x.parents && <p className="muted" style={{ fontSize: 13, marginTop: 4 }}>{x.w === "bride" ? t.daughterOf : t.sonOf} {x.parents}</p>}
                  {x.bio && <p style={{ fontSize: 13, marginTop: 8 }}><Lines text={x.bio} /></p>}
                </div>
              </div>
            ))}
          </div>
        </>,
      );
    } else if (key === "family") {
      if (d.families.length === 0) continue;
      const blessing = tr(d.blessedBy, loc);
      const grand = tr(d.grandparents, loc);
      const groups = chunk(d.families, 2);
      groups.forEach((g, n) =>
        add(
          "fam",
          <>
            <Head st={st} kicker={t.family} />
            {n === 0 && grand && <p className="muted" style={{ marginBottom: 14 }}><Lines text={grand} /></p>}
            <div style={{ display: "flex", flexDirection: "column", gap: 14, width: "100%" }}>
              {g.map((f, i) => (
                <div className="card" key={i}>
                  <h3>{tr(f.title, loc)}</h3>
                  <p className="muted" style={{ marginTop: 6 }}><Lines text={f.members.join("\n")} /></p>
                </div>
              ))}
            </div>
            {n === groups.length - 1 && blessing && <p className="acc" style={{ marginTop: 18 }}>{blessing}</p>}
          </>,
        ),
      );
    } else if (key === "timeline") {
      if (d.events.length === 0) continue;
      chunk(d.events, 4).forEach((g, n) =>
        add(
          "ev",
          <>
            <Head st={st} kicker={t.schedule} title={n === 0 ? t.events : undefined} />
            <div style={{ width: "100%" }}>
              {g.map((e) => {
                const w = e.startsAt ? eventWhen(e.startsAt, loc) : null;
                const note = tr(e.tagline, loc) || tr(e.description, loc);
                return (
                  <div className="row" key={e.id}>
                    <div className="when">{w ? <>{w.day}<br />{w.time}</> : null}</div>
                    <div className="what">
                      <h3 style={{ fontSize: 18 }}>{tr(e.name, loc)}</h3>
                      {(e.venue || e.address) && <p className="muted" style={{ fontSize: 13 }}>{[e.venue, e.address].filter(Boolean).join(", ")}</p>}
                      {e.dressCode && <p className="muted" style={{ fontSize: 12 }}>{t.dressCode}: {e.dressCode}</p>}
                      {note && <p style={{ fontSize: 12.5, marginTop: 3 }}>{note}</p>}
                    </div>
                  </div>
                );
              })}
            </div>
          </>,
          "flex-start",
        ),
      );
    } else if (key === "story") {
      const ms = d.storyMilestones ?? [];
      const text = tr(d.story, loc);
      if (text) {
        chunkText(text, 760).forEach((part, n) =>
          add("story", <><Head st={st} kicker={t.ourStory} title={n === 0 ? t.milestones : undefined} /><p className="body"><Lines text={part} /></p></>),
        );
      }
      chunk(ms, 3).forEach((g) =>
        add(
          "ms",
          <>
            <Head st={st} kicker={t.ourStory} />
            <div style={{ display: "flex", flexDirection: "column", gap: 16, width: "100%" }}>
              {g.map((m, i) => (
                <div key={i}>
                  {tr(m.label, loc) && <p className="kick" style={{ marginBottom: 2 }}>{tr(m.label, loc)}</p>}
                  <h3>{tr(m.title, loc)}</h3>
                  <p style={{ fontSize: 13.5, marginTop: 4 }}>{tr(m.text, loc)}</p>
                </div>
              ))}
            </div>
          </>,
        ),
      );
    } else if (key === "gallery") {
      const photos = d.gallery.map((g) => siteUrl(g.url)).filter((u): u is string => !!u).slice(0, 12);
      chunk(photos, 6).forEach((g) =>
        add(
          "gal",
          <>
            <Head st={st} kicker={t.gallery} />
            <div className="grid">
              {g.map((u, i) => (
                // eslint-disable-next-line @next/next/no-img-element -- the couple's photos
                <img key={i} className="photo" src={u} alt="" style={{ height: g.length <= 2 ? 250 : g.length <= 4 ? 175 : 132 }} />
              ))}
            </div>
          </>,
        ),
      );
    } else if (key === "venue") {
      if (!v?.name && !v?.address) continue;
      add(
        "venue",
        <>
          <Head st={st} kicker={t.venue} />
          <h2 className="nm" style={{ fontSize: 30 }}>{v?.name}</h2>
          {v?.address && <p className="muted" style={{ marginTop: 8 }}><Lines text={v.address} /></p>}
          {p.mapQrSvg && (
            <div style={{ marginTop: 22, display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}>
              <div className="qr" dangerouslySetInnerHTML={{ __html: p.mapQrSvg }} />
              <p className="muted" style={{ fontSize: 12 }}>{t.directions} · {ks.scan}</p>
            </div>
          )}
        </>,
      );
    } else if (key === "rituals") {
      chunk(d.rituals ?? [], 3).forEach((g) =>
        add(
          "rit",
          <>
            <Head st={st} kicker={t.ritualsTitle} />
            <div style={{ display: "flex", flexDirection: "column", gap: 16, width: "100%" }}>
              {g.map((x, i) => (
                <div key={i}>
                  <h3>{tr(x.title, loc)}{x.native ? ` · ${x.native}` : ""}</h3>
                  <p style={{ fontSize: 13.5, marginTop: 4 }}>{tr(x.text, loc)}</p>
                </div>
              ))}
            </div>
          </>,
        ),
      );
    } else if (key === "dresscode") {
      const evs = d.events.filter((e) => e.dressCode || (e.colors && e.colors.length));
      chunk(evs, 4).forEach((g) =>
        add(
          "dress",
          <>
            <Head st={st} kicker={t.dressTitle} />
            <div style={{ width: "100%" }}>
              {g.map((e) => (
                <div className="row" key={e.id}>
                  <div className="when">{tr(e.short, loc) || tr(e.name, loc)}</div>
                  <div className="what">
                    {e.dressCode && <p>{e.dressCode}</p>}
                    {e.colors && e.colors.length > 0 && (
                      <div style={{ display: "flex", gap: 8, marginTop: 6, flexWrap: "wrap" }}>
                        {e.colors.map((c) => (
                          <span key={c.hex} style={{ display: "inline-flex", alignItems: "center", gap: 5, fontSize: 12 }}>
                            <i style={{ width: 14, height: 14, borderRadius: "50%", background: c.hex, border: "1px solid var(--w-line)", display: "inline-block" }} />
                            {c.name}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </>,
          "flex-start",
        ),
      );
    } else if (key === "travel") {
      chunk(d.travel ?? [], 4).forEach((g) =>
        add(
          "travel",
          <>
            <Head st={st} kicker={t.travelTitle} />
            <div style={{ width: "100%" }}>
              {g.map((x, i) => (
                <div className="row" key={i}>
                  <span className="dot" />
                  <div className="what">
                    <h3 style={{ fontSize: 17 }}>{x.emoji ? `${x.emoji} ` : ""}{tr(x.title, loc)}</h3>
                    <p style={{ fontSize: 13, marginTop: 3 }}>{tr(x.text, loc)}</p>
                  </div>
                </div>
              ))}
            </div>
          </>,
          "flex-start",
        ),
      );
    } else if (key === "rsvp" || key === "contact") {
      if (key === "contact" && enabled.includes("rsvp")) continue;
      const showRsvp = key === "rsvp" && d.rsvp.enabled;
      if (!showRsvp && d.contacts.length === 0) continue;
      add(
        "rsvp",
        <>
          <Head st={st} kicker={t.rsvp} />
          {showRsvp && d.rsvp.deadline && <p style={{ fontFamily: "var(--w-font-display)", fontSize: 20 }}>{t.rsvpBy} {dateText(d.rsvp.deadline, loc)}</p>}
          {d.contacts.length > 0 && (
            <div style={{ marginTop: 16 }}>
              <p className="kick">{t.contact}</p>
              {d.contacts.map((c, i) => (
                <p key={i} style={{ marginTop: 6 }}>
                  <span style={{ fontFamily: "var(--w-font-display)", fontSize: 17 }}>{c.name}</span>
                  {tr(c.role, loc) ? <span className="muted"> · {tr(c.role, loc)}</span> : null}
                  <br />
                  <span className="acc">{c.phone}</span>
                </p>
              ))}
            </div>
          )}
          {p.qrSvg && (
            <div style={{ marginTop: 22, display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}>
              <div className="qr" dangerouslySetInnerHTML={{ __html: p.qrSvg }} />
              <p className="muted" style={{ fontSize: 12 }}>{ks.scan}</p>
            </div>
          )}
        </>,
      );
    } else if (key === "footer") {
      const closing = tr(d.closing, loc);
      add(
        "end",
        <>
          <p className="kick">{t.thankYou}</p>
          <Orn st={st} />
          <p className="body" style={{ maxWidth: 340 }}>{closing || t.thankYouLine}</p>
          <div style={{ marginTop: 22 }}>{names}</div>
          {d.hashtag && <p className="acc" style={{ marginTop: 14 }}>{d.hashtag}</p>}
        </>,
      );
    }
  }
  return pages;
}
