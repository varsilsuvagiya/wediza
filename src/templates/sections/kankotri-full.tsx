import { Fragment, type CSSProperties, type ComponentType, type ReactNode } from "react";
import type { KankotriPagesProps, KankotriStyle } from "./extension";
import { eventDateParts, longDate, safeUrl, tr } from "../engine/style";
import { siteStrings } from "../engine/strings";
import type { SiteLocale, WeddingEventData } from "../engine/types";
import { KFit } from "../kankotri/fit";
import { kankotriStrings } from "../kankotri/strings";

/**
 * "Full invitation" page list shared by the self-contained templates (Midnight, Ivory, Velvet, Rose, Orchid, Peony).
 * Every section of the website that is switched on and has content becomes one or more print pages, drawn on the
 * template's own printed frame (`Frame`), with its own invocation, programme markers and QR style, in the
 * template's palette and fonts (the `--w-*` variables, the `k-display` / `k-script` / `k-accent` classes). Text is laid
 * out on `KFit`'s 559 px wide virtual page. Interactive parts become print versions: the scratch card / countdown
 * is the date, the RSVP form is the reply-by date + contacts + the wedding-site QR, the map embed is the venue +
 * the map QR; music, gate, dock and share are not printed.
 */

type Pp = KankotriPagesProps;
type Ev = WeddingEventData;
export type FullStyle = Pick<KankotriStyle, "Frame" | "Invocation" | "Marker" | "Qr" | "nameClass"> & {
  /** Extra words of the template for the closing page, per language. */
  finale?: Record<SiteLocale, { line: string; blessing?: string }>;
  /** The template's own divider line (default: a thin accent rule). */
  Rule?: ComponentType;
  /** A small emblem for pages that have no photo (date, venue, reply, closing). */
  Crest?: ComponentType;
};

/** Words only the printed card needs (the website has no such lines). */
const PRINT_COPY = {
  en: { scanRsvp: "Scan to RSVP and see the full invitation online", reply: "Kindly reply by", detail: "Details" },
  gu: { scanRsvp: "RSVP કરવા અને પૂરું આમંત્રણ જોવા સ્કેન કરો", reply: "કૃપા કરી જણાવો:", detail: "વિગત" },
  hi: { scanRsvp: "RSVP करने और पूरा निमंत्रण देखने के लिए स्कैन करें", reply: "कृपया बताएँ:", detail: "विवरण" },
} as const;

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

const CSS = `
.kfp{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;text-align:center;padding:84px 66px 78px;color:var(--w-text);font-family:var(--w-font-body);font-size:14px;line-height:1.55}
.kfp.mid{justify-content:center}
.kfp *{box-sizing:border-box}
.kfp .lb{font-size:11px;letter-spacing:.22em;line-height:1.5}
.kfp .lb:lang(gu),.kfp .lb:lang(hi){letter-spacing:.04em;font-size:12.5px}
.kfp .ti{font-size:34px;line-height:1.12;margin:6px 0 0;font-weight:400;font-family:var(--w-font-display)}
.kfp .rl{width:90px;height:1px;background:var(--w-accent);opacity:.7;margin:16px auto}
.kfp .tx{font-size:15.5px;line-height:1.75;margin:0}
.kfp .sm{font-size:12.5px;line-height:1.55;margin:0}
.kfp .nm{line-height:1.08;margin:0}
.kfp .photo{display:block;object-fit:cover;border:1.5px solid var(--w-accent);padding:3px;background:var(--w-bg)}
.kfp .photo.round{border-radius:50%}
.kfp .ev{width:100%;display:grid;grid-template-columns:30px 1fr;gap:0 12px;text-align:left;padding:13px 0;border-top:1px solid var(--w-line)}
.kfp .ev:first-child{border-top:0}
.kfp .ev h3{font-size:21px;line-height:1.2;margin:0;font-weight:400}
.kfp .ev .w{font-size:12.5px;margin-top:2px}
.kfp .ev p{margin:2px 0 0;font-size:12.5px;line-height:1.5}
.kfp .ms{width:100%;display:grid;grid-template-columns:96px 1fr;gap:0 14px;text-align:left;padding:11px 0;border-top:1px solid var(--w-line)}
.kfp .ms:first-child{border-top:0}
.kfp .ms b{font-size:19px;font-weight:400;font-family:var(--w-font-display)}
.kfp .ms strong{display:block;font-size:15.5px;font-weight:600}
.kfp .ms span{font-size:13px;line-height:1.55}
.kfp .gal{display:grid;grid-template-columns:1fr 1fr;gap:16px;width:100%;margin-top:18px}
.kfp .gal.one{grid-template-columns:1fr;width:62%}
.kfp .gal figure{margin:0}
.kfp .gal img{width:100%;aspect-ratio:4/5;object-fit:cover;display:block;border:1.5px solid var(--w-accent);padding:3px;background:var(--w-bg)}
.kfp .gal figcaption{font-size:11.5px;margin-top:5px;line-height:1.4}
.kfp .qr{background:#fff;padding:6px;display:block}
.kfp .qr svg{width:100%;height:100%;display:block}
.kfp .ct{width:100%;display:grid;gap:8px;margin-top:6px}
.kfp .ct p{margin:0;font-size:13.5px}
.kfp .ct b{display:block;font-size:16px;font-weight:600;letter-spacing:.04em}
.kfp .cd{display:grid;grid-template-columns:1fr 1fr;gap:12px;width:100%;text-align:left}
.kfp .cd>div{padding:12px 14px;border:1px solid var(--w-line)}
.kfp .cd h3{margin:0 0 4px;font-size:17px;font-weight:400}
.kfp .sw{display:inline-block;width:14px;height:14px;border-radius:50%;border:1px solid var(--w-line);vertical-align:middle;margin-right:5px}
`;

type Ctx = {
  p: Pp;
  st: FullStyle;
  t: ReturnType<typeof siteStrings>;
  k: (typeof kankotriStrings)[SiteLocale];
  c: (typeof PRINT_COPY)[SiteLocale];
  pageNo: () => number;
};

const order = (p: Pp) => (p.brideFirst ? [p.bride, p.groom] : [p.groom, p.bride]);

/** One print page: the template's frame behind, text on the 559 px wide virtual page in front. */
function Page({ x, n, mid, children, style }: { x: Ctx; n: number; mid?: boolean; children: ReactNode; style?: CSSProperties }) {
  const Frame = x.st.Frame;
  return (
    <>
      {Frame && <Frame page={n} />}
      <KFit size={x.p.size}>
        <div className={`kfp${mid ? " mid" : ""}`} style={style}>
          {children}
        </div>
      </KFit>
    </>
  );
}

function Rl({ x }: { x: Ctx }) {
  const R = x.st.Rule;
  return R ? (
    <div style={{ margin: "14px auto", width: 190 }}>
      <R />
    </div>
  ) : (
    <div className="rl" />
  );
}

function Crest({ x }: { x: Ctx }) {
  const C = x.st.Crest;
  return C ? (
    <div style={{ width: 70, height: 70, margin: "0 auto 14px", position: "relative", fontSize: 14 }}>
      <C />
    </div>
  ) : null;
}

function Head({ x, label, title, short }: { x: Ctx; label?: string; title?: string; short?: boolean }) {
  const lab = title && label === title ? undefined : label;
  return (
    <div style={{ width: "100%" }}>
      {lab && <p className="lb k-accent">{lab}</p>}
      {title && !short && <h2 className="ti k-display">{title}</h2>}
      {short && !lab && title && <h2 className="ti k-display" style={{ fontSize: 24 }}>{title}</h2>}
      <Rl x={x} />
    </div>
  );
}

function QrBox({ x, svg, size, caption }: { x: Ctx; svg: string; size: number; caption?: string }) {
  const Qr = x.st.Qr;
  const cap = caption && <p className="sm k-muted" style={{ marginTop: 8, maxWidth: 240 }}>{caption}</p>;
  return (
    <div style={{ width: size, margin: "0 auto", fontSize: 14 }}>
      {Qr ? (
        <Qr svg={svg} caption={cap} />
      ) : (
        <>
          <div className="qr k-qr" style={{ width: size, height: size, border: "1.5px solid var(--w-accent)" }} dangerouslySetInnerHTML={{ __html: svg }} />
          {cap}
        </>
      )}
    </div>
  );
}

/** Greedy split of `items` into pages by an estimated height per item. */
function paginate<T>(items: T[], est: (i: T) => number, budget: number, first = budget): T[][] {
  const out: T[][] = [];
  let cur: T[] = [];
  let used = 0;
  for (const it of items) {
    const h = est(it);
    if (cur.length && used + h > (out.length === 0 ? first : budget)) {
      out.push(cur);
      cur = [];
      used = 0;
    }
    cur.push(it);
    used += h;
  }
  if (cur.length) out.push(cur);
  return out;
}
const lines = (s: string, perLine: number) => Math.max(1, s.split("\n").reduce((a, l) => a + Math.ceil(l.length / perLine), 0));

/* ── pages ── */

function invitePage(x: Ctx): ReactNode {
  const { p, st } = x;
  const [first, second] = order(p);
  const Inv = st.Invocation;
  const nameCls = st.nameClass ?? "k-script";
  const sx = (n: number) => (p.locale === "en" ? n : n * 0.82);
  return (
    <Page x={x} n={x.pageNo()} mid>
      <div style={{ fontSize: 17, marginBottom: 6 }}>{Inv ? <Inv text={p.invocation} groom={p.groom} bride={p.bride} /> : <p className="k-accent k-display">{p.invocation}</p>}</div>
      {p.blessing && (
        <p lang="sa" className="k-accent k-display" style={{ fontSize: 16, lineHeight: 1.85, whiteSpace: "pre-line", marginTop: 12 }}>
          {p.blessing}
        </p>
      )}
      <Rl x={x} />
      <p className="lb k-accent">{p.title}</p>
      <p className="tx k-display" style={{ marginTop: 14, fontSize: 17.5 }}>
        <Lines text={p.invitation} />
      </p>
      <Rl x={x} />
      <p className={`nm ${nameCls}`} style={{ fontSize: sx(40) }}>
        {first}
      </p>
      <p className="k-accent k-display" style={{ fontSize: 18, margin: "6px 0" }}>
        {x.t.and}
      </p>
      <p className={`nm ${nameCls}`} style={{ fontSize: sx(40) }}>
        {second}
      </p>
      {p.date && (
        <p className="k-display" style={{ fontSize: 18, marginTop: 22 }}>
          {p.date}
        </p>
      )}
    </Page>
  );
}

function welcomePage(x: Ctx): ReactNode | null {
  const text = tr(x.p.data.welcome, x.p.locale);
  if (!text) return null;
  return (
    <Page x={x} n={x.pageNo()} mid>
      <Head x={x} label={x.t.welcome} title={x.t.welcome} />
      <p className="tx k-display" style={{ fontSize: 18 }}>
        <Lines text={text} />
      </p>
    </Page>
  );
}

function datePage(x: Ctx): ReactNode | null {
  const { p } = x;
  if (!p.data.date) return null;
  const main = p.data.events.find((e) => e.kind === "ceremony" && e.startsAt) ?? p.data.events.find((e) => e.startsAt);
  const d = main ? eventDateParts(main.startsAt, p.locale) : null;
  const time = d && p.data.events.some((e) => e.kind === "ceremony" && e.startsAt) ? d.time : null;
  const wd = new Intl.DateTimeFormat(`${p.locale}-IN`, { weekday: "long", timeZone: "UTC" }).format(new Date(`${p.data.date}T00:00:00Z`));
  const day = new Intl.DateTimeFormat(`${p.locale}-IN`, { day: "numeric", timeZone: "UTC" }).format(new Date(`${p.data.date}T00:00:00Z`));
  const monthYear = new Intl.DateTimeFormat(`${p.locale}-IN`, { month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(`${p.data.date}T00:00:00Z`));
  return (
    <Page x={x} n={x.pageNo()} mid>
      <Crest x={x} />
      <p className="lb k-accent">{x.t.saveTheDate}</p>
      <p className="k-display" style={{ fontSize: 22, marginTop: 28 }}>
        {wd}
      </p>
      <p className="k-display k-accent" style={{ fontSize: 120, lineHeight: 1, margin: "10px 0" }}>
        {day}
      </p>
      <p className="k-display" style={{ fontSize: 28 }}>
        {monthYear}
      </p>
      <Rl x={x} />
      {time && <p className="k-display" style={{ fontSize: 20 }}>{time}</p>}
      {p.city && <p className="k-muted" style={{ fontSize: 15, marginTop: 8 }}>{p.city}</p>}
    </Page>
  );
}

function PersonBlock({ x, who, compact }: { x: Ctx; who: "bride" | "groom"; compact: boolean }) {
  const { p, t } = x;
  const person = p.data[who];
  const name = who === "bride" ? p.bride : p.groom;
  const photo = siteUrl(person.photo);
  const parents = who === "bride" ? p.brideParents : p.groomParents;
  const bio = tr(person.bio, p.locale);
  const nameCls = x.st.nameClass ?? "k-script";
  return (
    <div style={{ width: "100%" }}>
      {photo && (
        // eslint-disable-next-line @next/next/no-img-element -- printed by Chromium
        <img className="photo round" src={photo} alt={name} style={{ width: compact ? 120 : 190, height: compact ? 120 : 190, margin: "0 auto 12px" }} />
      )}
      <p className="lb k-accent">{who === "bride" ? t.bride : t.groom}</p>
      <h3 className={`nm ${nameCls}`} style={{ fontSize: p.locale === "en" ? 44 : 36, fontWeight: 400, marginTop: 4 }}>
        {name}
      </h3>
      {parents && (
        <p className="k-muted" style={{ fontSize: 13.5, marginTop: 8 }}>
          {who === "bride" ? t.daughterOf : t.sonOf} {parents}
        </p>
      )}
      {bio && (
        <p className="tx" style={{ fontSize: compact ? 13 : 14.5, marginTop: 12 }}>
          <Lines text={bio} />
        </p>
      )}
    </div>
  );
}

function couplePages(x: Ctx): ReactNode[] {
  const { p } = x;
  const photos = siteUrl(p.data.bride.photo) || siteUrl(p.data.groom.photo);
  const bios = tr(p.data.bride.bio, p.locale).length + tr(p.data.groom.bio, p.locale).length;
  const who = (p.brideFirst ? ["bride", "groom"] : ["groom", "bride"]) as ("bride" | "groom")[];
  if (!photos && bios < 420) {
    return [
      <Page x={x} n={x.pageNo()} mid key="c">
        <Head x={x} label={x.t.ourWedding} title={x.t.ourWedding} short />
        <PersonBlock x={x} who={who[0]} compact />
        <div style={{ height: 14 }} /><Rl x={x} />
        <PersonBlock x={x} who={who[1]} compact />
      </Page>,
    ];
  }
  return who.map((w, i) => (
    <Page x={x} n={x.pageNo()} mid key={w}>
      {i === 0 && <Head x={x} label={x.t.ourWedding} short />}
      <PersonBlock x={x} who={w} compact={false} />
    </Page>
  ));
}

function familyPages(x: Ctx): ReactNode[] {
  const { p, t } = x;
  const fams = p.data.families;
  if (fams.length === 0) return [];
  const blessing = tr(p.data.blessedBy, p.locale);
  const groups = paginate(fams, (f) => 58 + 22 * lines(f.members.join("\n"), 36) + (siteUrl(f.photo) ? 190 : 0), 520);
  return groups.map((g, n) => (
    <Page x={x} n={x.pageNo()} mid={n > 0} key={n}>
      <Head x={x} label={t.family} title={t.family} short={n > 0} />
      {g.map((f, i) => {
        const photo = siteUrl(f.photo);
        return (
          <div key={i} style={{ width: "100%", marginTop: i ? 20 : 4 }}>
            {photo && (
              // eslint-disable-next-line @next/next/no-img-element -- printed by Chromium
              <img className="photo" src={photo} alt="" style={{ width: 240, height: 150, margin: "0 auto 10px" }} />
            )}
            <h3 className="k-display" style={{ fontSize: 24, fontWeight: 400, margin: 0 }}>
              {tr(f.title, p.locale)}
            </h3>
            <p className="k-muted" style={{ fontSize: 14, marginTop: 5 }}>
              <Lines text={f.members.join("\n")} />
            </p>
          </div>
        );
      })}
      {blessing && n === groups.length - 1 && (
        <p className="k-display k-accent" style={{ fontSize: 17, marginTop: 28 }}>
          {blessing}
        </p>
      )}
    </Page>
  ));
}

function eventRow(x: Ctx, e: Ev) {
  const { p } = x;
  const d = eventDateParts(e.startsAt, p.locale);
  const note = tr(e.description, p.locale);
  const Marker = x.st.Marker;
  const prog = e.program ?? [];
  return (
    <div className="ev" key={e.id}>
      <div style={{ fontSize: 22, paddingTop: 2 }}>{Marker ? <Marker kind={e.kind} /> : null}</div>
      <div>
        <h3 className="k-display">{tr(e.name, p.locale)}</h3>
        {d && (
          <p className="w k-accent" style={{ fontSize: 13 }}>
            {d.weekday}, {d.date} · {d.time}
          </p>
        )}
        {e.venue && (
          <p className="k-muted">
            {e.venue}
            {e.address ? `, ${e.address}` : ""}
          </p>
        )}
        {e.dressCode && (
          <p className="k-muted">
            {x.t.dressCode}: {e.dressCode}
          </p>
        )}
        {note && (
          <p>
            <Lines text={note} />
          </p>
        )}
        {prog.length > 0 && (
          <p className="k-muted" style={{ fontSize: 12 }}>
            {prog.map((r) => `${r.time} ${tr(r.title, p.locale)}`).join("  ·  ")}
          </p>
        )}
      </div>
    </div>
  );
}

function eventPages(x: Ctx): ReactNode[] {
  const { p, t } = x;
  const evs = p.data.events;
  if (evs.length === 0) return [];
  const est = (e: Ev) => 34 + 18 + (e.venue ? 18 * lines(`${e.venue}${e.address ? `, ${e.address}` : ""}`, 66) : 0) + (e.dressCode ? 18 : 0) + 19 * lines(tr(e.description, p.locale), 66) + (e.program?.length ? 18 * lines(e.program.map((r) => `${r.time} ${tr(r.title, p.locale)}`).join("  ·  "), 80) : 0) + 28;
  const groups = paginate(evs, est, 590, 490);
  return groups.map((g, n) => (
    <Page x={x} n={x.pageNo()} mid={n > 0 && g.length < 3} key={n}>
      <Head x={x} label={t.schedule} title={t.events} short={n > 0} />
      <div style={{ width: "100%", marginTop: 2 }}>{g.map((e) => eventRow(x, e))}</div>
    </Page>
  ));
}

function storyPages(x: Ctx): ReactNode[] {
  const { p, t } = x;
  const lead = tr(p.data.story, p.locale);
  const steps = p.data.storyMilestones ?? [];
  if (!lead && steps.length === 0) return [];
  const photo = siteUrl(p.data.storyPhoto);
  const out: ReactNode[] = [];
  const together = !photo && steps.length > 0 && steps.length <= 3 && lead.length < 420;
  const block = (g: typeof steps) => (
    <div style={{ width: "100%" }}>
      {g.map((m, i) => (
        <div className="ms" key={i}>
          <b className="k-accent">{tr(m.label, p.locale)}</b>
          <div>
            <strong>{tr(m.title, p.locale)}</strong>
            <span>{tr(m.text, p.locale)}</span>
          </div>
        </div>
      ))}
    </div>
  );
  out.push(
    <Page x={x} n={x.pageNo()} mid={!photo} key="s">
      <Head x={x} label={t.ourStory} title={t.ourStory} />
      {photo && (
        // eslint-disable-next-line @next/next/no-img-element -- printed by Chromium
        <img className="photo" src={photo} alt="" style={{ width: 300, height: 200, margin: "0 auto 18px" }} />
      )}
      {lead && (
        <p className="tx k-display" style={{ fontSize: lead.length > 700 ? 14 : 16.5 }}>
          <Lines text={lead} />
        </p>
      )}
      {together && (
        <div style={{ width: "100%", marginTop: 22 }}>
          {block(steps)}
        </div>
      )}
    </Page>,
  );
  if (steps.length && !together) {
    paginate(steps, (m) => 52 + 21 * lines(tr(m.text, p.locale), 50), 560, 560).forEach((g, k) =>
      out.push(
        <Page x={x} n={x.pageNo()} mid key={`m${k}`}>
          <Head x={x} label={t.milestones} title={t.milestones} short />
          {block(g)}
        </Page>,
      ),
    );
  }
  return out;
}

function galleryPages(x: Ctx): ReactNode[] {
  const { p, t } = x;
  const shots = p.data.gallery.flatMap((g) => {
    const url = siteUrl(g.url);
    return url ? [{ url, alt: g.alt }] : [];
  });
  if (shots.length === 0) return [];
  const groups: (typeof shots)[] = [];
  for (let i = 0; i < shots.length; i += 4) groups.push(shots.slice(i, i + 4));
  return groups.map((g, k) => (
    <Page x={x} n={x.pageNo()} mid={k > 0} key={k}>
      <Head x={x} label={t.gallery} title={t.gallery} short={k > 0} />
      <div className={g.length === 1 ? "gal one" : "gal"}>
        {g.map((s, i) => (
          <figure key={i}>
            {/* eslint-disable-next-line @next/next/no-img-element -- printed by Chromium */}
            <img src={s.url} alt={s.alt ?? ""} />
            {s.alt && <figcaption className="k-muted">{s.alt}</figcaption>}
          </figure>
        ))}
      </div>
    </Page>
  ));
}

function venuePage(x: Ctx): ReactNode | null {
  const { p, t, k } = x;
  const v = p.data.venue;
  if (!v || (!v.name && !v.address)) return null;
  return (
    <Page x={x} n={x.pageNo()} mid>
      <Head x={x} label={t.venue} title={t.venue} />
      {v.name && (
        <h3 className="k-display" style={{ fontSize: 28, fontWeight: 400, margin: 0 }}>
          {v.name}
        </h3>
      )}
      {v.address && (
        <p className="k-muted" style={{ fontSize: 15, marginTop: 8, maxWidth: 340 }}>
          {v.address}
        </p>
      )}
      {p.mapQrSvg && (
        <div style={{ marginTop: 26 }}>
          <QrBox x={x} svg={p.mapQrSvg} size={150} caption={k.scan} />
        </div>
      )}
    </Page>
  );
}

function contactBlock(x: Ctx) {
  const cs = x.p.data.contacts.slice(0, 4);
  if (cs.length === 0) return null;
  return (
    <div className="ct">
      <p className="lb k-accent">{x.t.contact}</p>
      {cs.map((c, i) => (
        <p key={i}>
          <span className="k-muted">{[c.name, tr(c.role, x.p.locale)].filter(Boolean).join(" · ")}</span>
          <b className="k-display">{c.phone.replace(/^\+91/, "+91 ")}</b>
        </p>
      ))}
    </div>
  );
}

function rsvpPage(x: Ctx, withContacts: boolean): ReactNode | null {
  const { p, t, c } = x;
  if (!p.data.rsvp.enabled) return null;
  const deadline = p.data.rsvp.deadline;
  const has = withContacts && p.data.contacts.length > 0;
  if (!deadline && !has && !p.qrSvg) return null;
  return (
    <Page x={x} n={x.pageNo()} mid>
      <Head x={x} label={t.rsvp} title={t.rsvp} />
      {deadline && (
        <p className="k-display" style={{ fontSize: 18, marginBottom: 22 }}>
          {c.reply} {longDate(deadline, p.locale)}
        </p>
      )}
      {p.qrSvg && <QrBox x={x} svg={p.qrSvg} size={150} caption={c.scanRsvp} />}
      {has && <div style={{ marginTop: 26, width: "100%" }}>{contactBlock(x)}</div>}
    </Page>
  );
}

function contactPage(x: Ctx): ReactNode | null {
  if (x.p.data.contacts.length === 0) return null;
  return (
    <Page x={x} n={x.pageNo()} mid>
      <Head x={x} label={x.t.contact} title={x.t.contact} />
      {contactBlock(x)}
    </Page>
  );
}

function ritualPages(x: Ctx): ReactNode[] {
  const items = x.p.data.rituals ?? [];
  if (items.length === 0) return [];
  return paginate(items, (r) => 60 + 22 * lines(tr(r.text, x.p.locale), 50), 540).map((g, k) => (
    <Page x={x} n={x.pageNo()} mid key={k}>
      <Head x={x} label={x.t.ritualsTitle} title={x.t.ritualsTitle} short={k > 0} />
      <div style={{ width: "100%" }}>
        {g.map((r, i) => (
          <div key={i} style={{ marginBottom: 18 }}>
            <h3 className="k-display" style={{ fontSize: 21, fontWeight: 400, margin: 0 }}>
              {tr(r.title, x.p.locale)}
              {r.native && <span className="k-accent" style={{ fontSize: 15 }}>{`  ${r.native}`}</span>}
            </h3>
            <p className="sm k-muted" style={{ fontSize: 13.5, marginTop: 3 }}>
              {tr(r.text, x.p.locale)}
            </p>
          </div>
        ))}
      </div>
    </Page>
  ));
}

function dressPage(x: Ctx): ReactNode | null {
  const evs = x.p.data.events.filter((e) => e.dressCode || e.colors?.length);
  if (evs.length === 0) return null;
  return (
    <Page x={x} n={x.pageNo()} mid>
      <Head x={x} label={x.t.dressTitle} title={x.t.dressTitle} />
      <div style={{ width: "100%", display: "grid", gap: 12 }}>
        {evs.slice(0, 6).map((e) => (
          <div key={e.id} style={{ border: "1px solid var(--w-line)", padding: "10px 14px" }}>
            <h3 className="k-display" style={{ fontSize: 18, fontWeight: 400, margin: 0 }}>
              {tr(e.name, x.p.locale)}
            </h3>
            {e.dressCode && <p className="sm k-muted">{e.dressCode}</p>}
            {e.colors && e.colors.length > 0 && (
              <p className="sm" style={{ marginTop: 4 }}>
                {e.colors.map((c) => (
                  <span key={c.hex} style={{ marginRight: 10, whiteSpace: "nowrap" }}>
                    <i className="sw" style={{ background: c.hex }} />
                    {c.name}
                  </span>
                ))}
              </p>
            )}
          </div>
        ))}
      </div>
    </Page>
  );
}

function travelPages(x: Ctx): ReactNode[] {
  const items = x.p.data.travel ?? [];
  if (items.length === 0) return [];
  return paginate(items, (r) => 54 + 22 * lines(tr(r.text, x.p.locale), 50), 540).map((g, k) => (
    <Page x={x} n={x.pageNo()} mid key={k}>
      <Head x={x} label={x.t.travelTitle} title={x.t.travelTitle} short={k > 0} />
      <div style={{ width: "100%" }}>
        {g.map((r, i) => (
          <div key={i} style={{ marginBottom: 16 }}>
            <h3 className="k-display" style={{ fontSize: 20, fontWeight: 400, margin: 0 }}>
              {r.emoji ? `${r.emoji} ` : ""}
              {tr(r.title, x.p.locale)}
            </h3>
            <p className="sm k-muted" style={{ fontSize: 13.5, marginTop: 3 }}>
              {tr(r.text, x.p.locale)}
            </p>
          </div>
        ))}
      </div>
    </Page>
  ));
}

function finalePage(x: Ctx): ReactNode {
  const { p, t } = x;
  const [first, second] = order(p);
  const closing = tr(p.data.closing, p.locale);
  const fin = x.st.finale?.[p.locale];
  const nameCls = x.st.nameClass ?? "k-script";
  const Inv = x.st.Invocation;
  void Inv;
  return (
    <Page x={x} n={x.pageNo()} mid>
      <Crest x={x} />
      <p className="lb k-accent">{t.thankYou}</p>
      <p className="k-display" style={{ fontSize: 17, marginTop: 8, maxWidth: 360 }}>
        {closing || fin?.line || t.thankYouLine}
      </p>
      <Rl x={x} />
      <p className={`nm ${nameCls}`} style={{ fontSize: p.locale === "en" ? 46 : 38 }}>
        {first}
      </p>
      <p className="k-accent k-display" style={{ fontSize: 18, margin: "6px 0" }}>
        {t.and}
      </p>
      <p className={`nm ${nameCls}`} style={{ fontSize: p.locale === "en" ? 46 : 38 }}>
        {second}
      </p>
      {p.date && (
        <p className="k-muted" style={{ fontSize: 15, marginTop: 20 }}>
          {p.date}
        </p>
      )}
      {fin?.blessing && (
        <p className="k-accent k-display" style={{ fontSize: 16, marginTop: 18 }}>
          {fin.blessing}
        </p>
      )}
    </Page>
  );
}

/** The page list of the "full invitation": the website's sections, in its order, each as one or more pages. */
export function fullPages(p: Pp, cover: ReactNode, st: FullStyle): ReactNode[] {
  let n = 0;
  const x: Ctx = { p, st, t: siteStrings(p.locale), k: kankotriStrings[p.locale], c: PRINT_COPY[p.locale], pageNo: () => n++ };
  const secs = p.config.sections.filter((s) => s.enabled).map((s) => s.key as string);
  const pages: ReactNode[] = [];
  const add = (v: ReactNode | ReactNode[] | null) => {
    if (v == null) return;
    pages.push(...(Array.isArray(v) ? v : [v]));
  };
  const rsvpOn = secs.includes("rsvp");
  for (const key of secs) {
    switch (key) {
      case "hero":
        pages.push(cover);
        n++;
        break;
      case "invitation":
        add(invitePage(x));
        break;
      case "welcome":
        add(welcomePage(x));
        break;
      case "countdown":
        add(datePage(x));
        break;
      case "couple":
        add(couplePages(x));
        break;
      case "family":
        add(familyPages(x));
        break;
      case "timeline":
        add(eventPages(x));
        break;
      case "story":
        add(storyPages(x));
        break;
      case "gallery":
        add(galleryPages(x));
        break;
      case "venue":
        add(venuePage(x));
        break;
      case "rsvp":
        add(rsvpPage(x, true));
        break;
      case "contact":
        if (!rsvpOn || !rsvpPage(x, true)) add(contactPage(x));
        break;
      case "rituals":
        add(ritualPages(x));
        break;
      case "dresscode":
        add(dressPage(x));
        break;
      case "travel":
        add(travelPages(x));
        break;
      case "footer":
        add(finalePage(x));
        break;
    }
  }
  // the shared style sheet rides on the first page that is not the cover
  const at = pages.findIndex((pg) => pg !== cover);
  if (at >= 0)
    pages[at] = (
      <>
        <style>{CSS}</style>
        {pages[at]}
      </>
    );
  return pages;
}

