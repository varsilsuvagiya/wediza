import { MessageCircle, Phone } from "lucide-react";
import { longDate, safeUrl, tr } from "../engine/style";
import { Heading, Monogram, Ornament, Shell, type SectionProps } from "./shared";
import { RsvpForm } from "./live";
import { cn } from "@/lib/utils";

export function Gallery(p: SectionProps) {
  const photos = p.data.gallery.map((g) => ({ ...g, url: safeUrl(g.url) })).filter((g): g is { url: string; alt?: string } => !!g.url);
  if (photos.length === 0) return null;
  const layout = ({ rajwada: "grid", kesariya: "grid", gulbahar: "masonry", shwet: "grid", noor: "strip" } as const)[p.variant];

  /* eslint-disable @next/next/no-img-element -- storage URLs, resized at upload time */
  if (layout === "strip")
    return (
      <section id="gallery" className="reveal py-20 sm:py-28">
        <div className="px-6">
          <Heading label={p.t.gallery} title={`${tr(p.data.groom.name, p.locale)} ${p.t.and} ${tr(p.data.bride.name, p.locale)}`} />
        </div>
        <div className="mt-12 flex snap-x snap-mandatory gap-3 overflow-x-auto px-6 [scrollbar-width:none]">
          {photos.map((g, i) => (
            <img key={i} src={g.url} alt={g.alt ?? ""} loading="lazy" decoding="async" className="h-[60vh] max-h-[560px] w-auto shrink-0 snap-center object-cover" />
          ))}
        </div>
      </section>
    );

  return (
    <Shell id="gallery">
      <Heading label={p.t.gallery} title={p.t.gallery} />
      <div className={cn("mt-12", layout === "masonry" ? "columns-2 gap-3 sm:columns-3 [&>img]:mb-3" : "grid grid-cols-2 gap-3 sm:grid-cols-3")}>
        {photos.map((g, i) => (
          <img key={i} src={g.url} alt={g.alt ?? ""} loading="lazy" decoding="async" className={cn("w-full object-cover", layout === "grid" && "aspect-square", "w-radius")} />
        ))}
      </div>
    </Shell>
  );
  /* eslint-enable @next/next/no-img-element */
}

/**
 * RSVP. The form is rendered for design review; submission is connected when the site is
 * published (Phase 7). Until then it is visibly disabled rather than pretending to submit.
 */
export function Rsvp(p: SectionProps) {
  if (!p.data.rsvp.enabled) return null;
  return (
    <Shell id="rsvp" narrow className="text-center">
      <Heading label={p.t.rsvp} title={p.t.rsvp} />
      {p.data.rsvp.deadline && (
        <p className="w-muted mt-3 text-sm">
          {p.t.rsvpBy} {longDate(p.data.rsvp.deadline, p.locale)}
        </p>
      )}
      {p.live ? (
        <RsvpForm slug={p.live.slug} t={p.t} events={p.data.events.map((e) => ({ id: e.id, name: tr(e.name, p.locale) }))} />
      ) : (
      <form className="mx-auto mt-10 max-w-sm space-y-3 text-left">
        <fieldset disabled className="space-y-3 opacity-70">
          <input className="w-input" placeholder={p.t.name} aria-label={p.t.name} />
          <input className="w-input" type="number" min={1} placeholder={p.t.guests} aria-label={p.t.guests} />
          <div className="grid grid-cols-2 gap-2">
            <button type="button" className="w-btn justify-center">{p.t.yes}</button>
            <button type="button" className="w-btn justify-center">{p.t.no}</button>
          </div>
        </fieldset>
        <p className="w-muted pt-2 text-center text-xs">{p.t.rsvpPreview}</p>
      </form>
      )}
    </Shell>
  );
}

export function Contact(p: SectionProps) {
  if (p.data.contacts.length === 0) return null;
  return (
    <Shell id="contact" narrow className="text-center">
      <Heading label={p.t.contact} title={p.t.contact} />
      <ul className="mt-10 grid gap-4 sm:grid-cols-2">
        {p.data.contacts.map((c) => {
          const digits = c.phone.replace(/\D/g, "");
          return (
            <li key={c.phone} className="w-surface w-radius border border-[var(--w-line)] p-6">
              <p className="w-display text-2xl">{c.name}</p>
              {c.role && <p className="w-muted text-sm">{tr(c.role, p.locale)}</p>}
              <div className="mt-4 flex justify-center gap-2">
                <a href={`tel:+${digits}`} className="w-btn" aria-label={`${p.t.call} ${c.name}`}>
                  <Phone className="size-4" aria-hidden /> {p.t.call}
                </a>
                <a href={`https://wa.me/${digits}`} target="_blank" rel="noopener noreferrer" className="w-btn" aria-label={`${p.t.whatsapp} ${c.name}`}>
                  <MessageCircle className="size-4" aria-hidden /> {p.t.whatsapp}
                </a>
              </div>
            </li>
          );
        })}
      </ul>
    </Shell>
  );
}

export function Footer(p: SectionProps) {
  const groom = tr(p.data.groom.name, p.locale);
  const bride = tr(p.data.bride.name, p.locale);
  return (
    <footer className="px-6 pt-16 pb-24 text-center">
      {p.variant === "shwet" ? <div className="mx-auto h-px max-w-5xl bg-[var(--w-text)]" /> : <Monogram a={groom} b={bride} className="mx-auto size-20 text-2xl" />}
      <p className={cn("mt-6", p.variant === "gulbahar" ? "w-script text-4xl" : "w-display text-2xl")}>
        {groom} {p.t.and} {bride}
      </p>
      <p className="w-muted mt-1 text-sm">{longDate(p.data.date, p.locale)}</p>
      <Ornament kind="line" className="mt-8 opacity-50" />
      <p className="w-muted mt-6 text-[0.7rem] opacity-70">{p.t.madeWith}</p>
    </footer>
  );
}
