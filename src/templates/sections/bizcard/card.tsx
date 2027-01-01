import type { ComponentType } from "react";
import type { SiteLocale } from "../../engine/types";
import { cardFonts } from "../ecard/fonts";
import type { SectionProps } from "../shared";
import { designs } from "./designs";
import { bizcardFields, type BizcardFields } from "./fields";
import { isBizcard } from "./keys";
import { bizcardStrings, type BizcardStrings } from "./strings";

export type CardDesignProps = { f: BizcardFields; s: BizcardStrings; locale: SiteLocale };
export type CardDesign = ComponentType<CardDesignProps>;

const phoneHref = (phone: string) => `tel:${phone.replace(/[^+\d]/g, "")}`;

/** The card on its stage, same box as the engagement cards: a 1:2 card measured in cqw, real links under it. */
export function BizcardHero({ data, locale, config }: SectionProps) {
  const key = isBizcard(config.base) ? config.base : "go-shutter";
  const Design = designs[key];
  const f = bizcardFields(data, locale);
  const s = bizcardStrings[locale];
  const calls = data.rsvp.enabled ? f.contacts : [];
  return (
    <section id="hero" className="ec-stage">
      <article className="ec-card" data-card={key} style={cardFonts(config)} aria-label={[s.card, f.name].filter(Boolean).join(": ")}>
        <Design f={f} s={s} locale={locale} />
      </article>
      {(f.mapsUrl || calls.length > 0 || f.links.length > 0) && (
        <nav className="ec-links" aria-label={s.contact}>
          {f.mapsUrl && <a href={f.mapsUrl} target="_blank" rel="noopener noreferrer">{s.directions}</a>}
          {calls.map((c) => <a key={c.phone} href={phoneHref(c.phone)}>{s.call}: {c.name}</a>)}
          {f.links.map((l) => <a key={l.url} href={l.url} target="_blank" rel="noopener noreferrer">{l.label}</a>)}
        </nav>
      )}
    </section>
  );
}
