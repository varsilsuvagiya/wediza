import { tr } from "../../engine/style";
import type { SiteLocale, WeddingData } from "../../engine/types";
import { dateShort, eventWhen } from "../dsi/format";
import { fill, filmyCopy, type FilmyCopy } from "./strings";

const IST = "Asia/Kolkata";
const fmt = (locale: SiteLocale, o: Intl.DateTimeFormatOptions, d: Date) => new Intl.DateTimeFormat(`${locale}-IN`, { ...o, timeZone: IST }).format(d);

export type FilmContent = {
  c: FilmyCopy;
  first: string;
  second: string;
  city: string;
  /** "06.02.2027" */
  ddmmyyyy: string;
  /** "06 · 02 · 2027" */
  dots: string;
  title: string;
  titleOneLine: string;
  presenter: string;
  tagline: string;
  release: string;
  review: string;
  billing: string;
  certRows: { label: string; value: string }[];
  roll: { role: string; who: string; as?: string; big?: boolean }[];
  scenes: { take: string; roll: string; title: string; text: string }[];
  intervalEmoji: string;
  intervalLine: string;
  reviews: { stars: string; quote: string; by: string }[];
  endLine: string;
  endMeta: string;
  show: { name: string; time: string; screen: string };
  reserved: string[];
  maxSeats: number;
};

/** "06 · February · 2027": the day with two digits, as the original wrote its date line. */
export function dateText2(ymd: string, locale: SiteLocale): string {
  const dt = new Date(`${ymd}T12:00:00+05:30`);
  return [fmt(locale, { day: "2-digit" }, dt), fmt(locale, { month: "long" }, dt), fmt(locale, { year: "numeric" }, dt)].join(" · ");
}

/** "THU 4 FEB" in capitals, as the original wrote its tracks. */
export function trackDay(iso: string, locale: SiteLocale): string {
  const d = new Date(iso);
  return `${fmt(locale, { weekday: "short" }, d)} ${fmt(locale, { day: "numeric" }, d)} ${fmt(locale, { month: "short" }, d)}`.toUpperCase();
}

/** "06 FEB · 7 PM" (the show time on the ticket). */
function showTime(iso: string, locale: SiteLocale): string {
  const d = new Date(iso);
  const parts = new Intl.DateTimeFormat("en-IN", { timeZone: IST, hour: "numeric", minute: "2-digit", hour12: true }).formatToParts(d);
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? "";
  const m = get("minute");
  const time = locale === "en" ? `${get("hour")}${m === "00" ? "" : ":" + m} ${get("dayPeriod").toUpperCase()}` : eventWhen(iso, locale).time;
  return `${fmt(locale, { day: "2-digit" }, d)} ${fmt(locale, { month: "short" }, d).toUpperCase()} · ${time}`;
}

/** Everything the page says that is not already in the couple's data: the data's own `film` overrides first, then the written defaults. */
export function filmContent(data: WeddingData, locale: SiteLocale): FilmContent {
  const c = filmyCopy[locale];
  const f = data.film ?? {};
  const t = (v: Parameters<typeof tr>[0]) => tr(v, locale);
  const groom = tr(data.groom.name, locale);
  const bride = tr(data.bride.name, locale);
  const brideFirst = !!data.brideFirst;
  const [first, second] = brideFirst ? [bride, groom] : [groom, bride];
  const city = tr(data.city, locale);
  const ymd = data.date ?? "";
  const [y, m, d] = ymd ? ymd.split("-") : ["", "", ""];
  const ddmmyyyy = ymd ? `${d}.${m}.${y}` : "";
  const dots = ymd ? dateShort(ymd) : "";
  const famTitles = data.families.map((x) => tr(x.title, locale)).filter(Boolean);
  const v = {
    groom, bride, city: city.split(",")[0].trim(), ddmmyyyy, dots,
    famline: famTitles.length ? famTitles.join(" & ") : c.famNone,
    families: famTitles.join("\n"),
  };
  const title = f.title || c.title;
  const titleOneLine = title.replace(/\n/g, " ");
  const vt = { ...v, title: titleOneLine };

  const certRows = f.certificate?.rows?.length
    ? f.certificate.rows.map((r) => ({ label: t(r.label), value: t(r.value) }))
    : c.certRows.map((r) => ({ label: r.label, value: fill(r.value, vt) }));
  const roll = f.credits?.length
    ? f.credits.map((r) => ({ role: t(r.role), who: t(r.who), as: t(r.as), big: !!r.big }))
    : c.roll.filter((r) => !(r.who === "{families}" && !famTitles.length)).map((r) => ({ ...r, who: fill(r.who, v), as: r.as ? fill(r.as, v) : "" }));
  const miles = data.storyMilestones ?? [];
  const scenes = f.scenes?.length
    ? f.scenes.map((s) => ({ take: s.take, roll: s.roll, title: t(s.title), text: t(s.text) }))
    : miles.map((mm) => ({ take: "1", roll: tr(mm.label, locale), title: tr(mm.title, locale), text: tr(mm.text, locale) }));
  const ceremony = data.events.find((e) => e.kind === "ceremony" && e.startsAt)?.startsAt;
  return {
    c,
    first,
    second,
    city,
    ddmmyyyy,
    dots,
    title,
    titleOneLine,
    presenter: t(f.presenter) || fill(c.presenter, v),
    tagline: t(f.tagline) || c.tagline,
    release: t(f.release) || fill(c.release, v),
    review: t(f.review) || c.review,
    billing: t(f.billing) || fill(c.billing, v),
    certRows,
    roll,
    scenes,
    intervalEmoji: f.interval?.emoji ?? c.intervalEmoji,
    intervalLine: t(f.interval?.line) || c.intervalLine,
    reviews: f.reviews?.length ? f.reviews.map((r) => ({ stars: r.stars, quote: t(r.quote), by: t(r.by) })) : c.reviews,
    endLine: t(f.ending?.line) || c.endLine,
    endMeta: [[first, second].join(" ❤ "), ddmmyyyy, city].filter(Boolean).join(" · ").toUpperCase(),
    show: {
      name: t(f.boxoffice?.showName) || c.showName,
      time: t(f.boxoffice?.showTime) || (ceremony ? showTime(ceremony, locale) : ""),
      screen: t(f.boxoffice?.screenName) || data.venue?.name || city,
    },
    reserved: String(f.boxoffice?.reservedSeats ?? "").split(",").map((s) => s.trim().toUpperCase()).filter(Boolean),
    maxSeats: Math.max(1, Math.round(f.boxoffice?.maxSeats ?? 6)),
  };
}

/** The few strings the opening needs (it is rendered outside the sections and cannot see the site's data). */
export function filmyIntroExtra(data: WeddingData, locale: SiteLocale): Record<string, string> {
  const x = filmContent(data, locale);
  return { presenter: x.presenter, title: x.title, line: fill(x.c.gateLine, { ddmmyyyy: x.ddmmyyyy }) };
}
