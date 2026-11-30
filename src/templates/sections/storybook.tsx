import type { ReactNode } from "react";
import { MapPin, MessageCircle, Phone } from "lucide-react";
import { eventDateParts, longDate, safeUrl, tr } from "../engine/style";
import type { SiteStrings } from "../engine/strings";
import type { ResolvedConfig, SiteLocale, WeddingData, WeddingEventData } from "../engine/types";
import { GaneshMark, Monogram, Ornament } from "./shared";
import { RsvpForm } from "./live";
import { StorybookScene } from "./storybook-scene";
import { StorybookBook } from "./storybook-book";

type Props = { config: ResolvedConfig; data: WeddingData; locale: SiteLocale; t: SiteStrings; live?: { slug: string; url: string } };

/**
 * Storybook layout: the wedding told as full-screen pages turned like a book.
 * Pages: invitation → one per function → gallery → families → RSVP → contacts → thank you.
 * Content is server-rendered; StorybookBook adds page turning on the client.
 */
export function StorybookSite(p: Props) {
  const pages = buildPages(p);
  return (
    <>
      <StorybookScene />
      <StorybookBook pages={pages} labels={{ prev: p.t.prevPage, next: p.t.nextPage, page: p.t.pageOf, hint: p.t.turnHint }} />
    </>
  );
}

function buildPages(p: Props): ReactNode[] {
  const { data, locale, t } = p;
  const groom = tr(data.groom.name, locale);
  const bride = tr(data.bride.name, locale);
  const enabled = new Set(p.config.sections.filter((s) => s.enabled).map((s) => s.key));
  const pages: ReactNode[] = [];

  // 1. Invitation
  const invitation = tr(data.invitation, locale) || tr(data.welcome, locale) || t.invite;
  pages.push(
    <ArchCard key="invitation">
      <GaneshMark className="mx-auto size-11" />
      {data.blessing && <p lang="sa" className="w-accent-text mt-2 text-[0.82rem] leading-relaxed whitespace-pre-line">{data.blessing.split("\n")[0]}</p>}
      <Ornament kind="diamond" className="my-3" />
      <p className="w-body text-[1.02rem] leading-relaxed italic">{invitation}</p>
      <Person name={groom} parents={tr(data.groom.parents, locale)} prefix={t.sonOf} />
      <p className="w-display my-1 text-sm">{t.weds}</p>
      <Person name={bride} parents={tr(data.bride.parents, locale)} prefix={t.daughterOf} />
      {data.date && <p className="w-display mt-3 text-[0.95rem] tracking-wide">{longDate(data.date, locale)}</p>}
    </ArchCard>,
  );

  // 2. One page per function
  if (enabled.has("timeline")) for (const e of data.events) pages.push(<EventPage key={e.id} e={e} locale={locale} t={t} />);

  // 3. Gallery
  const photos = data.gallery.map((g) => safeUrl(g.url)).filter((u): u is string => !!u).slice(0, 6);
  if (enabled.has("gallery") && photos.length) {
    pages.push(
      <ArchCard key="gallery" title={t.gallery}>
        <div className="grid grid-cols-2 gap-2">
          {photos.map((u, i) => (
            // eslint-disable-next-line @next/next/no-img-element -- storage URLs, resized at upload
            <img key={i} src={u} alt="" loading="lazy" className="aspect-square w-full rounded-md object-cover" />
          ))}
        </div>
      </ArchCard>,
    );
  }

  // 4. Families
  if (enabled.has("family") && data.families.length) {
    pages.push(
      <ArchCard key="family" title={t.family}>
        {data.families.map((f, i) => (
          <div key={i} className={i ? "mt-4" : undefined}>
            <p className="w-display text-lg">{tr(f.title, locale)}</p>
            <p className="w-muted mt-1 text-[0.95rem] leading-relaxed">{f.members.join(" · ")}</p>
          </div>
        ))}
      </ArchCard>,
    );
  }

  // 5. RSVP
  if (enabled.has("rsvp") && data.rsvp.enabled) {
    pages.push(
      <ArchCard key="rsvp" title={t.rsvp}>
        {data.rsvp.deadline && <p className="w-muted -mt-1 mb-2 text-sm">{t.rsvpBy} {longDate(data.rsvp.deadline, locale)}</p>}
        {p.live ? (
          <RsvpForm slug={p.live.slug} t={t} events={data.events.map((e) => ({ id: e.id, name: tr(e.name, locale) }))} />
        ) : (
          <p className="w-muted text-sm">{t.rsvpPreview}</p>
        )}
      </ArchCard>,
    );
  }

  // 6. Contacts
  if (enabled.has("contact") && data.contacts.length) {
    pages.push(
      <ArchCard key="contact" title={t.awaiting} script>
        {data.families[0] && <p className="w-display text-lg">{tr(data.families[0].title, locale)}</p>}
        <ul className="mt-3 space-y-2">
          {data.contacts.map((c) => {
            const digits = c.phone.replace(/\D/g, "");
            return (
              <li key={c.phone} className="w-radius border border-[var(--w-line)] bg-[var(--w-surface)] px-3 py-2">
                <p className="w-display">{c.name}{c.role && tr(c.role, locale) ? <span className="w-muted text-sm"> · {tr(c.role, locale)}</span> : null}</p>
                <div className="mt-1 flex justify-center gap-4 text-sm">
                  <a href={`tel:+${digits}`} className="w-accent-text inline-flex items-center gap-1"><Phone className="size-3.5" aria-hidden /> {t.call}</a>
                  <a href={`https://wa.me/${digits}`} target="_blank" rel="noopener noreferrer" className="w-accent-text inline-flex items-center gap-1"><MessageCircle className="size-3.5" aria-hidden /> {t.whatsapp}</a>
                </div>
              </li>
            );
          })}
        </ul>
      </ArchCard>,
    );
  }

  // 7. Thank you
  pages.push(
    <div key="thanks" className="flex h-full items-start justify-center px-5 pt-[13vh] pb-[24vh] text-center">
      <div className="w-radius flex w-full max-w-[22rem] flex-col items-center px-5 py-7 shadow-[0_18px_40px_-24px_rgba(60,20,20,0.45)]" style={{ background: "color-mix(in oklab, var(--w-surface) 88%, transparent)", backdropFilter: "blur(2px)" }}>
      <Monogram a={groom} b={bride} className="size-16 text-xl" />
      <p lang="sa" className="w-accent-text mt-4 text-sm">॥ शुभं भवतु ॥</p>
      <h2 className="w-display mt-2 text-[calc(2.4rem*var(--w-scale))] leading-none">{t.thankYou}</h2>
      <p className="w-body mt-2 text-lg italic">{t.thankYouLine}</p>
      <p className="w-muted mt-3 text-sm">
        {t.withLove} {groom} {t.and} {bride}
      </p>
      {data.hashtag && <p className="w-display w-accent-text mt-3 text-xl">{data.hashtag}</p>}
      </div>
    </div>,
  );

  return pages;
}

/** Jharokha arch card: cusped arch cap over a framed panel. */
function ArchCard({ children, title, script }: { children: ReactNode; title?: string; script?: boolean }) {
  return (
    <div className="flex h-full items-start justify-center px-4 pt-[11vh] pb-[26vh]">
      <div className="relative w-full max-w-[22rem] text-center">
        <svg viewBox="0 0 200 46" className="block w-full" aria-hidden>
          <path
            d="M2 46V30C2 26 6 24 12 24c6-8 16-12 26-12 6-6 14-9 22-9 10 0 18-4 26-12h28c8 8 16 12 26 12 8 0 16 3 22 9 10 0 20 4 26 12 6 0 10 2 10 6v16z"
            style={{ fill: "var(--w-surface)", stroke: "var(--w-accent)", strokeWidth: 1.2 }}
          />
          <path d="M96 4l4-4 4 4-4 5z" style={{ fill: "var(--w-accent)" }} />
        </svg>
        <div className="-mt-px border-x-[1.2px] border-b-[1.2px] border-[var(--w-accent)] bg-[var(--w-surface)] px-5 pt-1 pb-6 shadow-[0_18px_40px_-24px_rgba(60,20,20,0.45)]">
          <div className="pointer-events-none absolute inset-x-2 top-[10%] bottom-2 border border-[var(--w-line)] [border-top:none]" aria-hidden />
          {title && <h2 className={script ? "w-script mb-3 text-[2.2rem] leading-none" : "w-display mb-3 text-[calc(1.9rem*var(--w-scale))] leading-none uppercase"}>{title}</h2>}
          <div className="relative">{children}</div>
        </div>
      </div>
    </div>
  );
}

function Person({ name, parents, prefix }: { name: string; parents: string; prefix: string }) {
  return (
    <div className="mt-2">
      <p className="w-script text-[calc(2.6rem*var(--w-scale))] leading-[1.05]">{name}</p>
      {parents && <p className="w-muted text-[0.86rem] leading-snug">{prefix} {parents}</p>}
    </div>
  );
}

function EventPage({ e, locale, t }: { e: WeddingEventData; locale: SiteLocale; t: SiteStrings }) {
  const d = eventDateParts(e.startsAt, locale);
  const end = eventDateParts(e.endsAt, locale);
  const maps = safeUrl(e.mapsUrl);
  const note = tr(e.description, locale);
  return (
    <div className="relative h-full">
      <ArchCard title={tr(e.name, locale)}>
        <Ornament kind="diamond" className="-mt-1 mb-3" />
        {d && <p className="w-display text-[1.05rem]">{d.weekday}, {d.date}</p>}
        {d && <p className="w-body text-[1.05rem]">{d.time}{end ? ` – ${end.time}` : ""}</p>}
        {e.venue && <p className="w-display mt-2 text-[1.1rem]">{e.venue}</p>}
        {e.address && <p className="w-muted text-[0.92rem]">{e.address}</p>}
        {e.dressCode && <p className="w-muted mt-1 text-[0.86rem]">{t.dressCode}: {e.dressCode}</p>}
        {maps && (
          <a href={maps} target="_blank" rel="noopener noreferrer" className="w-btn w-btn-solid mt-4 rounded-full">
            <MapPin className="size-4" aria-hidden /> {t.directions}
          </a>
        )}
      </ArchCard>
      {note && (
        <div className="absolute right-4 bottom-[9vh] w-[46%] max-w-[12rem] rotate-[-2deg] border-[3px] border-double border-[var(--w-accent)] bg-[var(--w-surface)] p-3 text-center shadow-lg">
          <p className="w-script text-[1.35rem] leading-tight">{note}</p>
        </div>
      )}
    </div>
  );
}
