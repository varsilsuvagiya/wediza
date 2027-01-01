import type { ComponentType } from "react";
import type { SiteLocale } from "../../engine/types";
import { cardFonts } from "../ecard/fonts";
import type { SectionProps } from "../shared";
import { designs } from "./designs";
import { babycardFields, type BabycardFields } from "./fields";
import { isBabycard } from "./keys";
import { babycardStrings, type BabycardStrings } from "./strings";

export type CardDesignProps = { f: BabycardFields; s: BabycardStrings; locale: SiteLocale };
export type CardDesign = ComponentType<CardDesignProps>;

const phoneHref = (phone: string) => `tel:${phone.replace(/[^+\d]/g, "")}`;

/** The card on its stage, same box and links as the engagement cards: a 1:2 card measured in cqw, real links under it. */
export function BabycardHero({ data, locale, config }: SectionProps) {
  const key = isBabycard(config.base) ? config.base : "bs-chunri";
  const Design = designs[key];
  const f = babycardFields(data, locale, key);
  const s = babycardStrings[locale];
  return (
    <section id="hero" className="ec-stage">
      <article className="ec-card" data-card={key} style={cardFonts(config)} aria-label={[s.card, f.names].filter(Boolean).join(": ")}>
        <Design f={f} s={s} locale={locale} />
      </article>
      {(f.mapsUrl || (data.rsvp.enabled && f.contacts.length > 0)) && (
        <nav className="ec-links" aria-label={s.rsvp}>
          {f.mapsUrl && <a href={f.mapsUrl} target="_blank" rel="noopener noreferrer">{s.directions}</a>}
          {data.rsvp.enabled && f.contacts.map((c) => <a key={c.phone} href={phoneHref(c.phone)}>{s.rsvp}: {c.name}</a>)}
        </nav>
      )}
    </section>
  );
}
