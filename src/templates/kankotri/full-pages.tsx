import { type CSSProperties, type ReactNode } from "react";
import type { KankotriPagesProps, KankotriStyle } from "../sections/extension";
import { eventDateParts, longDate, safeUrl, tr } from "../engine/style";
import { siteStrings } from "../engine/strings";
import type { WeddingEventData } from "../engine/types";
import { kankotriStrings } from "./strings";

/**
 * "Full invitation" pages shared by the culture-family and base templates (Vrindavan, Dakshin, Kesar, Garba, Toran,
 * Kesariya). Every enabled website section (in the website's own order) becomes one or more print pages drawn on the
 * template's own Kankotri page: its Frame artwork, its Invocation, its event Marker, its QR plate, its fonts and
 * colours (the page text uses the same `k-*` classes the booklet uses, which each template's Frame styles). Texts come
 * from the wedding data and the website's own strings, in the card's language.
 *
 * Interactive parts: the scratch card / countdown become the date; the RSVP form becomes the reply-by date, the
 * contacts and the wedding-site QR; the map becomes the venue plaque and the map QR. Music, gate, dock, share and
 * animated parts are not printed.
 */

type Pp = KankotriPagesProps;

const PRINT_COPY = {
  en: { scanRsvp: "Scan to reply and see the full invitation online", scanMap: "Scan for the map" },
  gu: { scanRsvp: "જવાબ આપવા અને પૂરું આમંત્રણ જોવા સ્કેન કરો", scanMap: "નકશા માટે સ્કેન કરો" },
  hi: { scanRsvp: "जवाब देने और पूरा निमंत्रण देखने के लिए स्कैन करें", scanMap: "नक्शे के लिए स्कैन करें" },
} as const;

const siteUrl = (u: string | null | undefined) => safeUrl(u) ?? (u && u.startsWith("/") && !u.startsWith("//") ? u : null);

const chunk = <T,>(items: T[], size: number): T[][] => {
  const out: T[][] = [];
  for (let i = 0; i < items.length; i += size) out.push(items.slice(i, i + size));
  return out;
};

/** Pack items on pages by weight so a page never overflows. */
function pack<T>(items: T[], weight: (t: T) => number, cap: number): T[][] {
  const out: T[][] = [];
  let cur: T[] = [];
  let w = 0;
  for (const it of items) {
    const iw = weight(it);
    if (cur.length > 0 && w + iw > cap) {
      out.push(cur);
      cur = [];
      w = 0;
    }
    cur.push(it);
    w += iw;
  }
  if (cur.length > 0) out.push(cur);
  return out;
}

type Env = { p: Pp; st: KankotriStyle; n: { i: number } };

/** One page: the template's Frame, then the content in the same inner area the booklet uses. */
function Sheet({ e, children, top }: { e: Env; children: ReactNode; top?: boolean }) {
  const F = e.st.Frame;
  void e.n;
  return (
    <>
      {F ? <F page={1} /> : null}
      <div className="k-inner" style={{ justifyContent: top ? "flex-start" : "center", fontSize: "1.18em" }}>
        {children}
      </div>
    </>
  );
}

function Head({ title, kicker }: { title: string; kicker?: string }) {
  return (
    <div style={{ width: "100%", marginBottom: "0.5em" }}>
      {kicker && <p className="k-accent" style={{ fontSize: "0.8em", letterSpacing: "0.12em", textTransform: "uppercase" }}>{kicker}</p>}
      <p className="k-display k-accent" style={{ fontSize: "1.5em", margin: "0.1em 0 0" }}>{title}</p>
      <div className="k-rule" />
    </div>
  );
}

const body: CSSProperties = { fontSize: "0.95em", lineHeight: 1.6, whiteSpace: "pre-line", margin: 0 };

function Photo({ src, ratio = "1 / 1", style }: { src: string; ratio?: string; style?: CSSProperties }) {
  // eslint-disable-next-line @next/next/no-img-element -- printed by Chromium
  return <img src={src} alt="" style={{ display: "block", width: "100%", aspectRatio: ratio, objectFit: "cover", border: "0.3mm solid var(--w-line)", borderRadius: "1.2mm", ...style }} />;
}

function QrBox({ e, svg, caption, width = "34%" }: { e: Env; svg: string; caption: string; width?: string }) {
  const Q = e.st.Qr;
  const cap = <p className="k-muted" style={{ fontSize: "0.75em", marginTop: "0.4em", lineHeight: 1.4 }}>{caption}</p>;
  return (
    <div style={{ width, textAlign: "center", margin: "0.4em auto 0" }}>
      {Q ? (
        <Q svg={svg} caption={cap} />
      ) : (
        <>
          <div className="k-qr" style={{ background: "#fff", padding: "5%", borderRadius: "1mm", border: "0.3mm solid var(--w-line)" }} dangerouslySetInnerHTML={{ __html: svg }} />
          {cap}
        </>
      )}
    </div>
  );
}

const order = (p: Pp) => (p.brideFirst ? [p.bride, p.groom] : [p.groom, p.bride]);

/* ───────────── pages ───────────── */

function invitationPage(e: Env): ReactNode {
  const { p } = e;
  const k = kankotriStrings[p.locale];
  const t = siteStrings(p.locale);
  const I = e.st.Invocation;
  const [a, b] = order(p);
  const cls = e.st.nameClass ?? "k-script";
  const parents = [p.groomParents && `${t.sonOf} ${p.groomParents}`, p.brideParents && `${t.daughterOf} ${p.brideParents}`].filter(Boolean) as string[];
  if (p.brideFirst) parents.reverse();
  const ids = [tr(p.data.blessedBy, p.locale), tr(p.data.grandparents, p.locale)].filter(Boolean);
  return (
    <Sheet e={e}>
      {I ? <I text={k.invocation} groom={p.groom} bride={p.bride} /> : <p className="k-accent">{k.invocation}</p>}
      {p.blessing && <p lang="sa" className="k-accent k-display" style={{ fontSize: "0.95em", lineHeight: 1.9, whiteSpace: "pre-line", marginTop: "0.8em" }}>{p.blessing}</p>}
      {ids.length > 0 && <p className="k-muted" style={{ ...body, fontSize: "0.85em", marginTop: "0.6em" }}>{ids.join("\n")}</p>}
      <div className="k-rule" />
      <p style={{ ...body, maxWidth: "92%" }}>{p.invitation}</p>
      <div style={{ marginTop: "0.9em" }}>
        <p className={cls} style={{ fontSize: "2.2em" }}>{a}</p>
        <p className="k-accent k-display" style={{ fontSize: "1em", margin: "0.2em 0" }}>{k.weds}</p>
        <p className={cls} style={{ fontSize: "2.2em" }}>{b}</p>
      </div>
      {parents.length > 0 && <p className="k-muted" style={{ ...body, fontSize: "0.8em", marginTop: "0.6em" }}>{parents.join("\n")}</p>}
      {p.date && <p className="k-display k-accent" style={{ fontSize: "1.1em", marginTop: "0.8em" }}>{p.date}</p>}
      {p.data.venue?.name && <p className="k-muted" style={{ fontSize: "0.85em" }}>{[p.data.venue.name, p.city.split(",")[0]].filter(Boolean).join(", ")}</p>}
    </Sheet>
  );
}

function welcomePage(e: Env): ReactNode {
  const { p } = e;
  const t = siteStrings(p.locale);
  const text = tr(p.data.welcome, p.locale);
  if (!text) return null;
  return (
    <Sheet e={e}>
      <Head title={t.welcome} />
      <p style={{ ...body, maxWidth: "92%" }}>{text}</p>
    </Sheet>
  );
}

function datePage(e: Env): ReactNode {
  const { p } = e;
  const t = siteStrings(p.locale);
  if (!p.isoDate) return null;
  const cer = p.data.events.find((x) => x.kind === "ceremony" && x.startsAt) ?? p.data.events.find((x) => x.startsAt);
  const d = eventDateParts(cer?.startsAt ?? `${p.isoDate}T00:00:00+05:30`, p.locale);
  return (
    <Sheet e={e}>
      <Head title={t.saveTheDate} />
      {d && <p className="k-display" style={{ fontSize: "1.2em", margin: "0.4em 0 0" }}>{d.weekday}</p>}
      <p className="k-display k-accent" style={{ fontSize: "5em", lineHeight: 1, margin: "0.15em 0" }}>{d?.day ?? ""}</p>
      <p className="k-display" style={{ fontSize: "1.6em" }}>{d ? `${d.month} ${p.isoDate.slice(0, 4)}` : p.date}</p>
      <div className="k-rule" />
      {cer?.startsAt && d && <p className="k-muted" style={{ fontSize: "0.95em" }}>{d.time}</p>}
      {p.city && <p className="k-muted" style={{ fontSize: "0.95em", marginTop: "0.3em" }}>{p.city}</p>}
    </Sheet>
  );
}

function couplePage(e: Env): ReactNode {
  const { p } = e;
  const t = siteStrings(p.locale);
  const cls = e.st.nameClass ?? "k-script";
  const people = [
    { who: t.groom, name: p.groom, d: p.data.groom, parents: p.groomParents },
    { who: t.bride, name: p.bride, d: p.data.bride, parents: p.brideParents },
  ];
  if (p.brideFirst) people.reverse();
  return (
    <Sheet e={e} top>
      <Head title={t.groom + " & " + t.bride} />
      <div style={{ display: "flex", flexDirection: "column", gap: "1em", width: "100%", flex: 1, justifyContent: "space-around" }}>
        {people.map((x, i) => {
          const photo = siteUrl(x.d.photo);
          const bio = tr(x.d.bio, p.locale);
          return (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: "1em", flexDirection: i % 2 ? "row-reverse" : "row", textAlign: i % 2 ? "right" : "left" }}>
              {photo && <div style={{ width: "34%", flexShrink: 0 }}><Photo src={photo} ratio="3 / 4" /></div>}
              <div style={{ flex: 1, textAlign: photo ? undefined : "center" }}>
                <p className="k-accent" style={{ fontSize: "0.75em", letterSpacing: "0.12em", textTransform: "uppercase" }}>{x.who}</p>
                <p className={cls} style={{ fontSize: "1.9em" }}>{x.name}</p>
                {x.parents && <p className="k-muted" style={{ fontSize: "0.8em" }}>{x.parents}</p>}
                {bio && <p style={{ ...body, fontSize: "0.82em", marginTop: "0.4em" }}>{bio}</p>}
              </div>
            </div>
          );
        })}
      </div>
    </Sheet>
  );
}

function familyPages(e: Env): ReactNode[] {
  const { p } = e;
  const t = siteStrings(p.locale);
  const fams = p.data.families.filter((f) => tr(f.title, p.locale) || f.members.length);
  if (fams.length === 0) return [];
  const groups = pack(fams, (f) => 1.3 + f.members.length * 0.35 + (siteUrl(f.photo) ? 3 : 0), 9);
  return groups.map((g, gi) => (
    <Sheet e={e} key={`fam${gi}`}>
      <Head title={t.family} />
      <div style={{ display: "flex", flexDirection: "column", gap: "1em", width: "100%" }}>
        {g.map((f, i) => {
          const photo = siteUrl(f.photo);
          return (
            <div key={i}>
              {photo && <div style={{ width: "62%", margin: "0 auto 0.5em" }}><Photo src={photo} ratio="3 / 2" /></div>}
              <p className="k-display k-accent" style={{ fontSize: "1.15em" }}>{tr(f.title, p.locale)}</p>
              {f.members.length > 0 && <p style={{ ...body, fontSize: "0.88em" }}>{f.members.join(" · ")}</p>}
            </div>
          );
        })}
      </div>
    </Sheet>
  ));
}

function eventPages(e: Env): ReactNode[] {
  const { p } = e;
  const t = siteStrings(p.locale);
  const M = e.st.Marker;
  const events = p.data.events;
  if (events.length === 0) return [];
  const weight = (ev: WeddingEventData) => 1 + (ev.venue ? 0.35 : 0) + (ev.address ? 0.3 : 0) + (ev.dressCode ? 0.3 : 0) + (tr(ev.description, p.locale) ? 0.9 : 0) + (ev.program ? ev.program.length * 0.3 : 0);
  return pack(events, weight, 12.5).map((g, gi, all) => (
    <Sheet e={e} key={`ev${gi}`} top>
      <Head title={t.events} kicker={all.length > 1 ? `${gi + 1} / ${all.length}` : undefined} />
      <div style={{ display: "flex", flexDirection: "column", gap: "0.7em", width: "100%", flex: 1, justifyContent: "space-around" }}>
        {g.map((ev) => {
          const d = eventDateParts(ev.startsAt, p.locale);
          const desc = tr(ev.description, p.locale);
          return (
            <div key={ev.id} style={{ display: "flex", gap: "0.7em", alignItems: "flex-start", textAlign: "left", borderBottom: "0.2mm solid var(--w-line)", paddingBottom: "0.5em" }}>
              {M && <div style={{ flexShrink: 0 }}><M kind={ev.kind} /></div>}
              <div style={{ flex: 1 }}>
                <p className="k-display" style={{ fontSize: "1.15em" }}>{tr(ev.name, p.locale)}</p>
                {d && <p className="k-accent" style={{ fontSize: "0.85em" }}>{d.weekday}, {d.date} · {d.time}</p>}
                {(ev.venue || ev.address) && <p className="k-muted" style={{ fontSize: "0.82em" }}>{[ev.venue, ev.address].filter(Boolean).join(", ")}</p>}
                {ev.dressCode && <p className="k-muted" style={{ fontSize: "0.8em" }}>{t.dressCode}: {ev.dressCode}</p>}
                {desc && <p style={{ ...body, fontSize: "0.8em", lineHeight: 1.45 }}>{desc}</p>}
                {ev.program && ev.program.length > 0 && (
                  <p className="k-muted" style={{ fontSize: "0.78em", lineHeight: 1.4 }}>
                    {ev.program.map((x) => `${x.time} ${tr(x.title, p.locale)}`).join(" · ")}
                  </p>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </Sheet>
  ));
}

function dressPages(e: Env): ReactNode[] {
  const { p } = e;
  const t = siteStrings(p.locale);
  const ev = p.data.events.filter((x) => x.dressCode || (x.colors && x.colors.length > 0));
  if (ev.length === 0) return [];
  return pack(ev, (x) => 1 + (x.colors?.length ? 0.6 : 0), 10).map((g, gi) => (
    <Sheet e={e} key={`dr${gi}`}>
      <Head title={t.dressTitle} />
      <div style={{ display: "flex", flexDirection: "column", gap: "0.8em", width: "100%" }}>
        {g.map((x) => (
          <div key={x.id}>
            <p className="k-display k-accent" style={{ fontSize: "1.05em" }}>{tr(x.name, p.locale)}</p>
            {x.dressCode && <p style={{ ...body, fontSize: "0.88em" }}>{x.dressCode}</p>}
            {x.colors && x.colors.length > 0 && (
              <div style={{ display: "flex", justifyContent: "center", gap: "0.8em", marginTop: "0.3em", flexWrap: "wrap" }}>
                {x.colors.map((c, i) => (
                  <span key={i} style={{ display: "inline-flex", alignItems: "center", gap: "0.3em", fontSize: "0.78em" }}>
                    <i style={{ width: "1em", height: "1em", borderRadius: "50%", background: c.hex, border: "0.2mm solid var(--w-line)", display: "inline-block" }} />
                    {c.name}
                  </span>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
    </Sheet>
  ));
}

function storyPages(e: Env): ReactNode[] {
  const { p } = e;
  const t = siteStrings(p.locale);
  const ms = p.data.storyMilestones ?? [];
  const story = tr(p.data.story, p.locale);
  const photo = siteUrl(p.data.storyPhoto) ?? siteUrl(p.data.gallery[0]?.url);
  const out: ReactNode[] = [];
  if (story) {
    out.push(
      <Sheet e={e} key="story">
        <Head title={t.ourStory} />
        {photo && <div style={{ width: "58%", margin: "0 0 0.8em" }}><Photo src={photo} ratio="4 / 3" /></div>}
        <p style={{ ...body, maxWidth: "94%", fontSize: story.length > 700 ? "0.82em" : "0.95em" }}>{story}</p>
      </Sheet>,
    );
  }
  if (ms.length > 0) {
    pack(ms, (m) => 1.2 + tr(m.text, p.locale).length / 260 + (siteUrl(m.photos[0]) ? 1.6 : 0), 5.2).forEach((g, gi) =>
      out.push(
        <Sheet e={e} key={`ms${gi}`} top>
          <Head title={t.milestones} />
          <div style={{ display: "flex", flexDirection: "column", gap: "0.8em", width: "100%", flex: 1, justifyContent: "space-around" }}>
            {g.map((m, i) => {
              const ph = siteUrl(m.photos[0]);
              return (
                <div key={i} style={{ display: "flex", gap: "0.8em", alignItems: "center", textAlign: "left" }}>
                  {ph && <div style={{ width: "28%", flexShrink: 0 }}><Photo src={ph} ratio="1 / 1" /></div>}
                  <div style={{ flex: 1 }}>
                    <p className="k-accent" style={{ fontSize: "0.75em", letterSpacing: "0.1em", textTransform: "uppercase" }}>{tr(m.label, p.locale)}</p>
                    <p className="k-display" style={{ fontSize: "1.1em" }}>{tr(m.title, p.locale)}</p>
                    <p style={{ ...body, fontSize: "0.8em", lineHeight: 1.45 }}>{tr(m.text, p.locale)}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </Sheet>,
      ),
    );
  }
  return out;
}

function listPages(e: Env, key: string, title: string, lede: string, items: { title: string; sub?: string; text: string }[], cap: number): ReactNode[] {
  if (items.length === 0) return [];
  return pack(items, (x) => 1 + (x.sub ? 0.25 : 0) + x.text.length / 220, cap).map((g, gi) => (
    <Sheet e={e} key={`${key}${gi}`}>
      <Head title={title} />
      {gi === 0 && lede && <p className="k-muted" style={{ ...body, fontSize: "0.82em", marginBottom: "0.6em" }}>{lede}</p>}
      <div style={{ display: "flex", flexDirection: "column", gap: "0.8em", width: "100%" }}>
        {g.map((x, i) => (
          <div key={i}>
            <p className="k-display k-accent" style={{ fontSize: "1.1em" }}>{x.title}</p>
            {x.sub && <p className="k-muted" style={{ fontSize: "0.82em", fontStyle: "italic" }}>{x.sub}</p>}
            {x.text && <p style={{ ...body, fontSize: "0.85em", lineHeight: 1.5 }}>{x.text}</p>}
          </div>
        ))}
      </div>
    </Sheet>
  ));
}

function galleryPages(e: Env): ReactNode[] {
  const { p } = e;
  const t = siteStrings(p.locale);
  const photos = p.data.gallery.map((g) => siteUrl(g.url)).filter((u): u is string => !!u).slice(0, 12);
  if (photos.length === 0) return [];
  return chunk(photos, 4).map((g, gi) => (
    <Sheet e={e} key={`ga${gi}`}>
      <Head title={t.gallery} />
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.7em", width: "100%" }}>
        {g.map((u, i) => (
          <Photo key={i} src={u} ratio="4 / 5" />
        ))}
      </div>
    </Sheet>
  ));
}

function venuePage(e: Env): ReactNode {
  const { p } = e;
  const t = siteStrings(p.locale);
  const v = p.data.venue;
  if (!v || (!v.name && !v.address)) return null;
  return (
    <Sheet e={e}>
      <Head title={t.venue} />
      {v.name && <p className="k-display" style={{ fontSize: "1.6em" }}>{v.name}</p>}
      {v.address && <p style={{ ...body, marginTop: "0.4em", maxWidth: "88%" }}>{v.address}</p>}
      {p.city && <p className="k-accent" style={{ marginTop: "0.4em" }}>{p.city}</p>}
      {p.mapQrSvg && <div style={{ marginTop: "1em", width: "100%" }}><QrBox e={e} svg={p.mapQrSvg} caption={PRINT_COPY[p.locale].scanMap} width="38%" /></div>}
    </Sheet>
  );
}

function contactsBlock(p: Pp, label: string) {
  const contacts = p.data.contacts.filter((c) => c.name || c.phone);
  if (contacts.length === 0) return null;
  return (
    <div style={{ width: "100%", marginTop: "0.8em" }}>
      <p className="k-accent" style={{ fontSize: "0.8em", letterSpacing: "0.1em", textTransform: "uppercase" }}>{label}</p>
      {contacts.map((c, i) => (
        <p key={i} style={{ fontSize: "0.9em", margin: "0.3em 0 0" }}>
          <span className="k-display">{c.name}</span>
          {c.role && tr(c.role, p.locale) ? <span className="k-muted"> ({tr(c.role, p.locale)})</span> : null}
          {c.phone ? <span> · {c.phone.replace(/^\+91/, "+91 ")}</span> : null}
        </p>
      ))}
    </div>
  );
}

function rsvpPage(e: Env, withContacts: boolean): ReactNode {
  const { p } = e;
  const t = siteStrings(p.locale);
  const r = p.data.rsvp;
  const by = r?.enabled && r.deadline ? longDate(r.deadline, p.locale) : "";
  if (!by && !p.qrSvg && !(withContacts && p.data.contacts.length)) return null;
  return (
    <Sheet e={e}>
      <Head title={t.rsvp} />
      {by && (
        <p style={{ margin: 0 }}>
          <span className="k-muted" style={{ fontSize: "0.85em" }}>{t.rsvpBy}</span>
          <br />
          <span className="k-display k-accent" style={{ fontSize: "1.4em" }}>{by}</span>
        </p>
      )}
      {p.qrSvg && <QrBox e={e} svg={p.qrSvg} caption={PRINT_COPY[p.locale].scanRsvp} width="40%" />}
      {withContacts && contactsBlock(p, t.contact)}
    </Sheet>
  );
}

function finalePage(e: Env): ReactNode {
  const { p } = e;
  const t = siteStrings(p.locale);
  const cls = e.st.nameClass ?? "k-script";
  const [a, b] = order(p);
  const closing = tr(p.data.closing, p.locale);
  return (
    <Sheet e={e}>
      <p className="k-display k-accent" style={{ fontSize: "1.6em" }}>{t.thankYou}</p>
      <p className="k-muted" style={{ fontSize: "0.9em", marginTop: "0.3em" }}>{t.thankYouLine}</p>
      <div className="k-rule" />
      {closing && <p style={{ ...body, maxWidth: "90%", marginBottom: "0.8em" }}>{closing}</p>}
      <p className="k-muted" style={{ fontSize: "0.85em" }}>{t.warmRegards}</p>
      <p className={cls} style={{ fontSize: "2.1em", marginTop: "0.2em" }}>{a} &amp; {b}</p>
      {p.data.hashtag && <p className="k-accent" style={{ fontSize: "0.95em", marginTop: "0.5em" }}>{p.data.hashtag}</p>}
      {p.date && <p className="k-muted" style={{ fontSize: "0.85em", marginTop: "0.4em" }}>{p.date}</p>}
    </Sheet>
  );
}

/** The page list: the cover, then one or more pages for every enabled website section, in the website's order. */
export function fullPages(p: Pp, cover: ReactNode, st: KankotriStyle): ReactNode[] {
  const env: Env = { p, st, n: { i: 0 } };
  const t = siteStrings(p.locale);
  const out: ReactNode[] = [];
  const add = (nodes: ReactNode | ReactNode[]) => {
    for (const nd of Array.isArray(nodes) ? nodes : [nodes]) {
      if (nd == null || nd === false) continue;
      env.n.i = out.length;
      out.push(nd);
    }
  };
  // Pages are built lazily so the Frame gets the page's own index: build each with the index it will have.
  const build = (fn: () => ReactNode | ReactNode[]) => {
    env.n.i = out.length;
    add(fn());
  };
  const rsvpOn = p.config.sections.some((s) => s.enabled && s.key === "rsvp");
  const contactAlso = p.config.sections.some((s) => s.enabled && s.key === "contact");
  for (const s of p.config.sections) {
    if (!s.enabled) continue;
    switch (s.key) {
      case "hero":
        add(cover);
        break;
      case "invitation":
        build(() => invitationPage(env));
        break;
      case "welcome":
        build(() => welcomePage(env));
        break;
      case "countdown":
        build(() => datePage(env));
        break;
      case "couple":
        build(() => couplePage(env));
        break;
      case "family":
        build(() => familyPages(env));
        break;
      case "timeline":
        build(() => eventPages(env));
        break;
      case "dresscode":
        build(() => dressPages(env));
        break;
      case "story":
        build(() => storyPages(env));
        break;
      case "rituals":
        build(() =>
          listPages(env, "ri", t.ritualsTitle, t.ritualsLede, (p.data.rituals ?? []).map((r) => ({ title: tr(r.title, p.locale), sub: r.native ?? undefined, text: tr(r.text, p.locale) })), 9),
        );
        break;
      case "travel":
        build(() => listPages(env, "tr", t.travelTitle, t.travelLede, (p.data.travel ?? []).map((r) => ({ title: tr(r.title, p.locale), text: tr(r.text, p.locale) })), 9));
        break;
      case "gallery":
        build(() => galleryPages(env));
        break;
      case "venue":
        build(() => venuePage(env));
        break;
      case "rsvp":
        build(() => rsvpPage(env, true));
        break;
      case "contact":
        if (!rsvpOn && p.data.contacts.length > 0)
          build(() => (
            <Sheet e={env}>
              <Head title={t.contact} />
              {contactsBlock(p, "")}
            </Sheet>
          ));
        break;
      case "footer":
        build(() => finalePage(env));
        break;
    }
  }
  void contactAlso;
  return out;
}
