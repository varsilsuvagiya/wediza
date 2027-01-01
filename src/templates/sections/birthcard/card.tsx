import type { ComponentType } from "react";
import type { SiteLocale } from "../../engine/types";
import { cardFonts } from "../ecard/fonts";
import type { SectionProps } from "../shared";
import { designs } from "./designs";
import { birthcardFields, type BirthcardFields } from "./fields";
import { isBirthcard } from "./keys";
import { birthcardStrings, type BirthcardStrings } from "./strings";

export type CardDesignProps = { f: BirthcardFields; s: BirthcardStrings; locale: SiteLocale };
export type CardDesign = ComponentType<CardDesignProps>;

const phoneHref = (phone: string) => `tel:${phone.replace(/[^+\d]/g, "")}`;

/** The card on its stage, same box as the engagement cards: a 1:2 card measured in cqw. Links only when there is a celebration. */
export function BirthcardHero({ data, locale, config }: SectionProps) {
  const key = isBirthcard(config.base) ? config.base : "bb-neelambar";
  const Design = designs[key];
  const f = birthcardFields(data, locale, key);
  const s = birthcardStrings[locale];
  const calls = data.rsvp.enabled ? f.contacts : [];
  return (
    <section id="hero" className="ec-stage">
      <article className="ec-card" data-card={key} style={cardFonts(config)} aria-label={`${s.card}: ${f.title}`}>
        <Design f={f} s={s} locale={locale} />
      </article>
      {(f.mapsUrl || calls.length > 0) && (
        <nav className="ec-links" aria-label={s.contact}>
          {f.mapsUrl && <a href={f.mapsUrl} target="_blank" rel="noopener noreferrer">{s.directions}</a>}
          {calls.map((c) => <a key={c.phone} href={phoneHref(c.phone)}>{s.call}: {c.name}</a>)}
        </nav>
      )}
    </section>
  );
}
