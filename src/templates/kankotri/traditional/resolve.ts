import { tr } from "../../engine/style";
import type { L10n, SiteLocale, WeddingData, WeddingEventData } from "../../engine/types";
import { kankotriStrings } from "../strings";
import { kankotriContentOf, type Deity, type EventIcon, type KankotriContent } from "./content";
import { eventIconFor } from "./icons";
import { mapUrlFor, samePlace } from "./maps";
import { localDigits } from "./numerals";
import { tithiLine } from "./panchang";

/**
 * Every text of the traditional kankotri in one language: the saved text for that language, or a text written from the
 * wedding data (never another language's saved text, so a Gujarati-only edit still prints a proper English card).
 */

const own = (v: L10n | undefined, locale: SiteLocale) => (v?.[locale] ?? "").trim();

type Words = {
  coverTitle: string;
  weds: string;
  datePrefix: string;
  guestLine: string;
  invitationTitle: string;
  connector: string;
  inviter: string;
  eventsTitle: string;
  venueTitle: string;
  lead: (blessed: string, parents: string, child: "bride" | "groom") => string;
  after: (otherParents: string, other: "bride" | "groom") => string;
  /** "…ના વ્હાલસોયા સંતાનો" in place of the one child, for a sajode card. */
  children: (parents: string) => string;
  closingTitle: string;
  closingText: string;
  galleryTitle: string;
  daypart: (h: number) => string;
  time: (daypart: string, hm: string) => string;
  mapLink: string;
  /** Short label of a function's own location link, and the QR caption. */
  eventMap: string;
  scan: string;
};

const WORDS: Record<SiteLocale, Words> = {
  gu: {
    coverTitle: "શુભ વિવાહ",
    weds: "સંગ",
    datePrefix: "તા.",
    guestLine: "વ્હાલા સ્નેહીશ્રી,",
    invitationTitle: "॥ વિવાહ સંસ્કાર ॥",
    connector: "ના શુભ લગ્ન",
    inviter: "નિમંત્રક",
    eventsTitle: "॥ અનેરા ઉત્સવો ॥",
    venueTitle: "શુભ લગ્ન સ્થળ",
    lead: (blessed, parents, child) =>
      `સહર્ષ ખુશાલી સાથ જણાવવાનું કે, ${blessed ? `${blessed}ની` : "પરમ કૃપાળુ પરમાત્માની"} અસીમ કૃપાથી ${parents ? `${parents}${child === "bride" ? "ની લાડલી સુપુત્રી" : "ના લાડલા સુપુત્ર"}` : child === "bride" ? "અમારી લાડલી સુપુત્રી" : "અમારા લાડલા સુપુત્ર"}`,
    after: (op, other) =>
      `${op ? `${op}${other === "groom" ? "ના લાડલા સુપુત્ર" : "ની લાડલી સુપુત્રી"} ` : ""}સાથે નિર્ધારેલ છે. તો આ શુભ અવસરે નવદંપતિને આશીર્વાદ આપવા પધારી અમારા પ્રસંગની શોભામાં અભિવૃદ્ધિ કરશોજી.`,
    children: (p) => `${p ? `${p}ના` : "અમારા"} વ્હાલસોયા સંતાનો`,
    closingTitle: "આપની પ્રતિક્ષામાં",
    galleryTitle: "અમારી યાદગાર પળો",
    closingText: "… આપ સૌ પધારજો …\nઆ ભાવભર્યું આમંત્રણ મળતા\nOK\nએવો જવાબ આપશો.",
    daypart: (h) => (h < 7 ? "વહેલી સવારે" : h < 12 ? "સવારે" : h < 16 ? "બપોરે" : h < 20 ? "સાંજે" : "રાત્રે"),
    time: (d, hm) => `${d} ${hm} કલાકે`,
    mapLink: "નકશા માટે અહીં ક્લિક કરો",
    eventMap: "લોકેશન",
    scan: "લોકેશન માટે સ્કેન કરો",
  },
  hi: {
    coverTitle: "शुभ विवाह",
    weds: "संग",
    datePrefix: "दि.",
    guestLine: "आदरणीय स्नेहीजन,",
    invitationTitle: "॥ विवाह संस्कार ॥",
    connector: "का शुभ विवाह",
    inviter: "निमंत्रक",
    eventsTitle: "॥ मांगलिक कार्यक्रम ॥",
    venueTitle: "शुभ विवाह स्थल",
    lead: (blessed, parents, child) =>
      `सहर्ष सूचित करते हैं कि ${blessed ? `${blessed} की` : "परमपिता परमेश्वर की"} असीम कृपा से ${parents ? `${parents} ${child === "bride" ? "की लाडली सुपुत्री" : "के लाडले सुपुत्र"}` : child === "bride" ? "हमारी लाडली सुपुत्री" : "हमारे लाडले सुपुत्र"}`,
    after: (op, other) =>
      `${op ? `${op} ${other === "groom" ? "के लाडले सुपुत्र" : "की लाडली सुपुत्री"} ` : ""}के साथ होना निश्चित हुआ है। इस मंगल अवसर पर सपरिवार पधारकर नवदंपति को आशीर्वाद प्रदान करें, यही विनम्र प्रार्थना है।`,
    children: (p) => `${p ? `${p} की` : "हमारी"} लाडली संतानें`,
    closingTitle: "आपकी प्रतीक्षा में",
    galleryTitle: "हमारे यादगार पल",
    closingText: "… आप सभी अवश्य पधारें …\nयह भावभरा निमंत्रण मिलने पर\nOK\nका उत्तर अवश्य दें।",
    daypart: (h) => (h < 7 ? "प्रातः" : h < 12 ? "सुबह" : h < 16 ? "दोपहर" : h < 20 ? "शाम" : "रात्रि"),
    time: (d, hm) => `${d} ${hm} बजे`,
    mapLink: "नक्शे के लिए यहाँ क्लिक करें",
    eventMap: "लोकेशन",
    scan: "लोकेशन के लिए स्कैन करें",
  },
  en: {
    coverTitle: "Shubh Vivah",
    weds: "weds",
    datePrefix: "",
    guestLine: "Dear",
    invitationTitle: "Wedding Invitation",
    connector: "will wed",
    inviter: "Invited by",
    eventsTitle: "Celebrations",
    venueTitle: "Wedding Venue",
    lead: (blessed, parents, child) =>
      `With the blessings of ${blessed || "the Almighty"}, we joyfully announce that ${parents ? `${child === "bride" ? "the daughter" : "the son"} of ${parents}` : child === "bride" ? "our daughter" : "our son"}`,
    after: (op, other) =>
      `${op ? `${other === "groom" ? "son" : "daughter"} of ${op}. ` : ""}We request the honour of your presence to bless the couple and grace the occasion.`,
    children: (p) => (p ? `the children of ${p}` : "our children"),
    closingTitle: "Awaiting your presence",
    galleryTitle: "Our Moments",
    closingText: "Do come and bless the couple.\nOn receiving this invitation, kindly reply\nOK",
    daypart: () => "",
    time: (_d, hm) => hm,
    mapLink: "Click for location",
    eventMap: "Location",
    scan: "Scan for location",
  },
};

/** The calendar day and the clock time of an ISO instant, in India. */
function indiaParts(iso: string) {
  const parts = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(new Date(iso));
  const get = (t: string) => parts.find((x) => x.type === t)?.value ?? "";
  return { ymd: `${get("year")}-${get("month")}-${get("day")}`, h: Number(get("hour")), m: Number(get("minute")) };
}

const intl = (ymd: string, locale: SiteLocale, o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat(`${locale}-IN`, { ...o, timeZone: "UTC" }).format(new Date(`${ymd}T00:00:00Z`));

export type DateBlock = { weekday: string; day: string; month: string; year: string };
const dateBlock = (ymd: string, locale: SiteLocale): DateBlock => ({
  weekday: intl(ymd, locale, { weekday: "long" }),
  day: localDigits(String(Number(ymd.slice(8, 10))), locale),
  month: intl(ymd, locale, { month: "long" }),
  year: localDigits(ymd.slice(0, 4), locale),
});

export type DayGroup = { ymd: string | null; tithi: string; block: DateBlock | null; events: { id: string; name: string; time: string; icon: EventIcon; place: string; mapUrl: string | null }[] };
export type Couple = { first: { prefix: string; name: string }; second: { prefix: string; name: string }; after: string };
export type FamilySection = { title: string; rows: string[][] };
export type FreePage = { invocation: string; blocks: { title: string; text: string }[] };

export type TraditionalTexts = {
  locale: SiteLocale;
  side: "bride" | "groom";
  invocations: string[];
  coverTitle: string;
  coupleLine: string;
  coverDate: string;
  guestLine: string | null;
  invitation: { invocation: string; title: string; lead: string; first: { prefix: string; name: string }; connector: string; second: { prefix: string; name: string }; after: string; tithi: string; block: DateBlock | null };
  /** The second couple of a sajode card (null on a single wedding). */
  sajode: { couple: Couple; coupleLine: string } | null;
  deity: { kind: Deity; image: string; everyPage: boolean };
  calligraphy: boolean;
  coverPhoto: string | null;
  closing: { photo: string | null; title: string; family: string; lines: string[] } | null;
  /** The photo page (null when no photos are chosen). */
  gallery: { title: string; photos: string[]; names: string } | null;
  inviter: { title: string; text: string };
  events: { invocation: string; title: string; days: DayGroup[]; venueTitle: string; venueText: string; mapUrl: string | null; mapLabel: string; qr: boolean; scanLabel: string; eventMapLabel: string };
  family: { invocation: string; sections: FamilySection[] };
  pages: FreePage[];
  monogram: [string, string];
};

const initial = (s: string) => Array.from(s.trim())[0] ?? "";

/** A saved name in this language, else in any language (names are often typed once). */
const anyLang = (v: L10n | undefined, locale: SiteLocale) => own(v, locale) || own(v, "gu") || own(v, "en") || own(v, "hi");

/** A photo setting: "" picks `auto`, "none" none, else the URL itself. */
const photoOf = (v: string, auto: string | null | undefined) => (v === "none" ? null : v || auto || null);

/**
 * The wedding's main place: the project's venue, else the wedding ceremony's place, else the last function with a place,
 * so the card always has a venue and a map when any place is known.
 */
export function mainVenue(data: WeddingData): { name: string | null; address: string | null; mapsUrl: string | null } | null {
  const v = data.venue;
  if (v && (v.name || v.address || v.mapsUrl)) return v;
  const placed = data.events.filter((e) => e.venue || e.address || e.mapsUrl);
  const e = placed.find((x) => x.kind === "ceremony") ?? placed[placed.length - 1];
  return e ? { name: e.venue, address: e.address, mapsUrl: e.mapsUrl } : null;
}

/** The main venue's location link (the kankotri's override, the venue's link, or a search for the venue). */
export function venueMapUrl(data: WeddingData): string | null {
  return mapUrlFor(mainVenue(data), data.kankotri?.maps.venue_url);
}

export function resolveTexts(data: WeddingData, locale: SiteLocale): TraditionalTexts {
  const c: KankotriContent = data.kankotri ?? kankotriContentOf(null);
  const w = WORDS[locale];
  const k = kankotriStrings[locale];
  const name = (who: "bride" | "groom") => tr(data[who].name, locale);
  const parents = (who: "bride" | "groom") => tr(data[who].parents, locale);
  const host = c.side;
  const other = host === "bride" ? "groom" : "bride";

  const tithiFor = (ymd: string) => own(c.tithis[ymd], locale) || tithiLine(ymd, locale);
  const fallbackInvocation = k.invocation;
  const invocations = c.invocations.map((v) => own(v, locale)).filter(Boolean);

  // Events grouped by day (in India), in time order; undated events come last.
  const byDay = new Map<string, WeddingEventData[]>();
  for (const e of [...data.events].sort((a, b) => (a.startsAt ?? "9").localeCompare(b.startsAt ?? "9"))) {
    const key = e.startsAt ? indiaParts(e.startsAt).ymd : "";
    byDay.set(key, [...(byDay.get(key) ?? []), e]);
  }
  const days: DayGroup[] = [...byDay.entries()].map(([ymd, events]) => ({
    ymd: ymd || null,
    tithi: ymd ? tithiFor(ymd) : "",
    block: ymd ? dateBlock(ymd, locale) : null,
    events: events.map((e) => {
      let time = "";
      if (e.startsAt) {
        const t = indiaParts(e.startsAt);
        const h12 = ((t.h + 11) % 12) + 1;
        const hm = `${h12}:${String(t.m).padStart(2, "0")}`;
        time = locale === "en" ? `${hm} ${t.h < 12 ? "AM" : "PM"}` : w.time(w.daypart(t.h), localDigits(hm, locale));
      }
      const note = own(c.events.notes[e.id], locale);
      const icon = eventIconFor(c.events.icons[e.id], e.kind, Object.values(e.name ?? {}).filter((v): v is string => typeof v === "string"));
      // A function held away from the main venue names its place and links to it.
      const spot = { name: e.venue, address: e.address, mapsUrl: e.mapsUrl };
      const away = (e.venue || e.address || e.mapsUrl) && !samePlace(spot, mainVenue(data));
      return {
        id: e.id,
        name: tr(e.name, locale),
        time: [time, note].filter(Boolean).join(" "),
        icon,
        place: away ? (e.venue ?? "") : "",
        mapUrl: away && c.maps.event_links ? mapUrlFor(spot) : null,
      };
    }),
  }));

  const familySections: FamilySection[] = (
    c.family.sections.length
      ? c.family.sections.map((s) => ({ title: own(s.title, locale) || tr(s.title, locale), lines: (own(s.members, locale) || tr(s.members, locale)).split("\n") }))
      : data.families.map((f) => ({ title: tr(f.title, locale), lines: f.members }))
  )
    .map((s) => ({ title: s.title, rows: s.lines.map((l) => l.split("|").map((x) => x.trim()).filter(Boolean)).filter((r) => r.length > 0) }))
    .filter((s) => s.title || s.rows.length);

  const ymd = data.date;
  const venue = mainVenue(data);
  const block = ymd ? dateBlock(ymd, locale) : null;
  const blessed = tr(data.blessedBy, locale);

  // Sajode: the second couple, the host family's child named first as in the first couple.
  const sj = c.sajode;
  const sajode = sj.enabled && anyLang(sj[host].name, locale) && anyLang(sj[other].name, locale)
    ? (() => {
        const prefix = (who: "bride" | "groom") => own(c.invitation[`${who}_prefix`], locale) || (who === "bride" ? k.bridePrefix : k.groomPrefix);
        const couple: Couple = {
          first: { prefix: prefix(host), name: anyLang(sj[host].name, locale) },
          second: { prefix: prefix(other), name: anyLang(sj[other].name, locale) },
          after: own(sj.after, locale) || w.after(anyLang(sj[other].parents, locale), other),
        };
        return { couple, coupleLine: `${couple.first.name} ${w.weds} ${couple.second.name}` };
      })()
    : null;
  const inviterText = own(c.inviter.text, locale) || [tr(data.families[0]?.title, locale) || parents(host), tr(data.city, locale)].filter(Boolean).join("\n");
  const closingPhoto = photoOf(c.photos.closing, data.families.find((f) => f.photo)?.photo ?? data.gallery[1]?.url ?? data.gallery[0]?.url);

  return {
    locale,
    side: host,
    invocations: invocations.length ? invocations : [fallbackInvocation],
    coverTitle: own(c.cover_title, locale) || w.coverTitle,
    coupleLine: own(c.couple_line, locale) || `${name(host)} ${w.weds} ${name(other)}`,
    coverDate: ymd && block ? [w.datePrefix, `${localDigits(`${ymd.slice(8, 10)}/${ymd.slice(5, 7)}/${ymd.slice(0, 4)}`, locale)},`, block.weekday].filter(Boolean).join(" ") : "",
    guestLine: c.guest_line ? w.guestLine : null,
    invitation: {
      invocation: own(c.invitation.invocation, locale) || invocations[1] || invocations[0] || fallbackInvocation,
      title: own(c.invitation.title, locale) || w.invitationTitle,
      lead: own(c.invitation.lead, locale) || (sajode ? w.lead(blessed, "", host).replace(/(અમારી લાડલી સુપુત્રી|અમારા લાડલા સુપુત્ર|हमारी लाडली सुपुत्री|हमारे लाडले सुपुत्र|our daughter|our son)$/, w.children(parents(host))) : w.lead(blessed, parents(host), host)),
      first: { prefix: own(c.invitation[`${host}_prefix`], locale) || (host === "bride" ? k.bridePrefix : k.groomPrefix), name: name(host) },
      connector: own(c.invitation.connector, locale) || w.connector,
      second: { prefix: own(c.invitation[`${other}_prefix`], locale) || (other === "bride" ? k.bridePrefix : k.groomPrefix), name: name(other) },
      after: own(c.invitation.after, locale) || w.after(parents(other), other),
      tithi: ymd ? tithiFor(ymd) : "",
      block,
    },
    inviter: {
      title: own(c.inviter.title, locale) || w.inviter,
      text: inviterText,
    },
    sajode,
    deity: { kind: c.deity.kind, image: c.deity.image, everyPage: c.deity.every_page },
    calligraphy: c.title_style === "calligraphy" && locale !== "en",
    coverPhoto: photoOf(c.photos.cover, data.heroImage),
    gallery: (() => {
      const photos = c.gallery.photos.filter((v) => v && v !== "none").slice(0, 6);
      return photos.length ? { title: own(c.gallery.title, locale) || w.galleryTitle, photos, names: `${name(host)} ❤ ${name(other)}` } : null;
    })(),
    closing: c.closing.enabled
      ? {
          photo: closingPhoto,
          title: own(c.closing.title, locale) || w.closingTitle,
          family: inviterText.split("\n")[0] ?? "",
          lines: (own(c.closing.text, locale) || w.closingText).split("\n"),
        }
      : null,
    events: {
      invocation: own(c.events.invocation, locale) || invocations[0] || fallbackInvocation,
      title: own(c.events.title, locale) || w.eventsTitle,
      days,
      venueTitle: own(c.events.venue_title, locale) || w.venueTitle,
      venueText: own(c.events.venue_text, locale) || [venue?.name, venue?.address].filter(Boolean).join("\n"),
      mapUrl: c.maps.venue_link ? venueMapUrl(data) : null,
      mapLabel: w.mapLink,
      qr: c.maps.venue_qr,
      scanLabel: w.scan,
      eventMapLabel: w.eventMap,
    },
    family: { invocation: own(c.family.invocation, locale) || blessed, sections: familySections },
    pages: c.pages
      .map((pg) => ({ invocation: own(pg.invocation, locale), blocks: pg.blocks.map((b) => ({ title: own(b.title, locale) || tr(b.title, locale), text: own(b.text, locale) || tr(b.text, locale) })).filter((b) => b.title || b.text) }))
      .filter((pg) => pg.blocks.length),
    monogram: [initial(tr(data[host].name, "en") || name(host)), initial(tr(data[other].name, "en") || name(other))],
  };
}
