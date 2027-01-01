import type { ComponentType } from "react";
import type { SiteLocale } from "../../engine/types";
import type { SectionProps } from "../shared";
import { designs } from "./designs";
import { cardFields, type CardFields } from "./fields";
import { cardFonts } from "./fonts";
import { isEcard } from "./keys";
import { ecardStrings, type EcardStrings } from "./strings";

export type CardDesignProps = { f: CardFields; s: EcardStrings; locale: SiteLocale };
export type CardDesign = ComponentType<CardDesignProps>;

const phoneHref = (phone: string) => `tel:${phone.replace(/[^+\d]/g, "")}`;

/**
 * The card on its stage. The card is a 1:2 box and its own size container: designs measure everything in cqw
 * (1cqw = 1% of the card's width), so a card looks the same on a phone, on a desktop and as a small preview.
 * Real links (map, phone) sit under the card, so the design itself stays a clean card.
 */
export function EcardHero({ data, locale, config }: SectionProps) {
  const key = isEcard(config.base) ? config.base : "ec-neelam-ring";
  const Design = designs[key].Card;
  const f = cardFields(data, locale);
  const s = ecardStrings[locale];
  return (
    <section id="hero" className="ec-stage">
      <article className="ec-card" data-card={key} style={cardFonts(config)} aria-label={`${s.card}: ${[f.first, f.second].filter(Boolean).join(" & ")}`}>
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
