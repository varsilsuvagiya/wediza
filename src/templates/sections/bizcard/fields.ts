import { safeUrl, tr } from "../../engine/style";
import type { SiteLocale, WeddingData } from "../../engine/types";
import { cardFields, type CardFields } from "../ecard/fields";
import { bizcardStrings } from "./strings";

export { fit } from "../ecard/fields";

/**
 * What a grand opening card prints. Empty strings (and null) mean "not given": a card leaves that line out, label included.
 * The business is the project's first person, so a card never joins two names with "&".
 */
export type BizcardFields = Pick<CardFields, "ceremony" | "message" | "blessing" | "date" | "time" | "venue" | "address" | "mapsUrl" | "contacts"> & {
  /** Business name. */
  name: string;
  /** What it is: "Fine jewellery", "Multi-speciality clinic". */
  category: string;
  tagline: string;
  /** Owner, founder or family who invite. */
  owner: string;
  chiefGuest: string;
  /** Who cuts the ribbon, lamp lighting, puja time: one free line. */
  inauguration: string;
  offer: string;
  logo: string | null;
  /** A photo of the shop or product. Every card must also work without one. */
  photo: string | null;
  /** Shown as text ("kavyajewels.in"); the link is under the card. */
  website: string;
  links: { label: string; url: string }[];
};

const host = (url: string) => new URL(url).hostname.replace(/^www\./, "");

export function bizcardFields(data: WeddingData, locale: SiteLocale): BizcardFields {
  const s = bizcardStrings[locale];
  const { ceremony, message, blessing, date, time, venue, address, mapsUrl, contacts, photos, hosts } = cardFields(data, locale);
  const b = data.business ?? {};
  const website = safeUrl(b.website);
  const socials = (b.socials ?? []).map((u) => safeUrl(u)).filter((u): u is string => !!u);
  return {
    message, blessing, date, time, venue, address, mapsUrl, contacts,
    ceremony: tr(data.events[0]?.name, locale) ? ceremony : s.ceremony,
    name: tr(data.groom.name, locale),
    category: tr(b.category, locale),
    tagline: tr(b.tagline, locale),
    owner: tr(b.owner, locale) || hosts,
    chiefGuest: tr(b.chiefGuest, locale),
    inauguration: tr(b.inauguration, locale),
    offer: tr(b.offer, locale),
    logo: b.logo ?? null,
    photo: photos[0] ?? null,
    website: website ? host(website) : "",
    links: [...(website ? [{ label: s.website, url: website }] : []), ...socials.map((url) => ({ label: socialName(url), url }))],
  };
}

function socialName(url: string): string {
  const h = host(url);
  const known: [RegExp, string][] = [[/(^|\.)instagram\.com$/, "Instagram"], [/(^|\.)(facebook\.com|fb\.com)$/, "Facebook"], [/(^|\.)(youtube\.com|youtu\.be)$/, "YouTube"], [/(^|\.)(wa\.me|whatsapp\.com)$/, "WhatsApp"], [/(^|\.)linkedin\.com$/, "LinkedIn"]];
  return known.find(([re]) => re.test(h))?.[1] ?? h;
}
