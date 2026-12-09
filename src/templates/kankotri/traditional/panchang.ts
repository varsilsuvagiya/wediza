import type { SiteLocale } from "../../engine/types";
import { localDigits } from "./numerals";

/**
 * Vikram Samvat date of a day as printed on Gujarati kankotris ("વિક્રમ સંવત ૨૦૮૩ માગશર સુદ ૪"): the tithi at sunrise in
 * Ahmedabad, the Amanta month (named from the sidereal sign of the Sun at the new moon that opens it, Lahiri ayanamsa) and
 * the Kartikadi year. Sun and Moon follow Meeus (Astronomical Algorithms, ch. 25 and 47, main terms): good to a few minutes
 * of a tithi boundary, which is why each day's line can be overridden in the kankotri content.
 */

const rad = Math.PI / 180;
const norm = (d: number) => ((d % 360) + 360) % 360;
const sin = (d: number) => Math.sin(d * rad);

const julian = (ms: number) => ms / 86_400_000 + 2440587.5;

function sunLongitude(jd: number): number {
  const T = (jd - 2451545) / 36525;
  const L0 = 280.46646 + 36000.76983 * T + 0.0003032 * T * T;
  const M = 357.52911 + 35999.05029 * T - 0.0001537 * T * T;
  const C = (1.914602 - 0.004817 * T - 0.000014 * T * T) * sin(M) + (0.019993 - 0.000101 * T) * sin(2 * M) + 0.000289 * sin(3 * M);
  return norm(L0 + C - 0.00569 - 0.00478 * sin(125.04 - 1934.136 * T));
}

/** [D, M, M', F, coefficient in 1e-6 degrees]. */
const MOON_TERMS: [number, number, number, number, number][] = [
  [0, 0, 1, 0, 6288774], [2, 0, -1, 0, 1274027], [2, 0, 0, 0, 658314], [0, 0, 2, 0, 213618], [0, 1, 0, 0, -185116],
  [0, 0, 0, 2, -114332], [2, 0, -2, 0, 58793], [2, -1, -1, 0, 57066], [2, 0, 1, 0, 53322], [2, -1, 0, 0, 45758],
  [0, 1, -1, 0, -40923], [1, 0, 0, 0, -34720], [0, 1, 1, 0, -30383], [2, 0, 0, -2, 15327], [0, 0, 1, 2, -12528],
  [0, 0, 1, -2, 10980], [4, 0, -1, 0, 10675], [0, 0, 3, 0, 10034], [4, 0, -2, 0, 8548], [2, 1, -1, 0, -7888],
  [2, 1, 0, 0, -6766], [1, 0, -1, 0, -5163], [1, 1, 0, 0, 4987], [2, -1, 1, 0, 4036], [2, 0, 2, 0, 3994],
  [4, 0, 0, 0, 3861], [2, 0, -3, 0, 3665], [0, 1, -2, 0, -2689], [2, 0, -1, 2, -2602], [2, -1, -2, 0, 2390],
  [1, 0, 1, 0, -2348], [2, -2, 0, 0, 2236], [0, 1, 2, 0, -2120], [0, 2, 0, 0, -2069], [2, -2, -1, 0, 2048],
  [2, 0, 1, -2, -1773], [2, 0, 0, 2, -1595], [4, -1, -1, 0, 1215], [0, 0, 2, 2, -1110], [3, 0, -1, 0, -892],
];

function moonLongitude(jd: number): number {
  const T = (jd - 2451545) / 36525;
  const Lp = 218.3164477 + 481267.88123421 * T - 0.0015786 * T * T;
  const D = 297.8501921 + 445267.1114034 * T - 0.0018819 * T * T;
  const M = 357.5291092 + 35999.0502909 * T - 0.0001536 * T * T;
  const Mp = 134.9633964 + 477198.8675055 * T + 0.0087414 * T * T;
  const F = 93.272095 + 483202.0175233 * T - 0.0036539 * T * T;
  const E = 1 - 0.002516 * T - 0.0000074 * T * T;
  let sum = 0;
  for (const [d, m, mp, f, c] of MOON_TERMS) sum += c * (m === 0 ? 1 : Math.abs(m) === 1 ? E : E * E) * sin(d * D + m * M + mp * Mp + f * F);
  sum += 3958 * sin(119.75 + 131.849 * T) + 1962 * sin(Lp - F) + 318 * sin(53.09 + 479264.29 * T);
  return norm(Lp + sum / 1e6);
}

const elongation = (jd: number) => norm(moonLongitude(jd) - sunLongitude(jd));

/** Lahiri ayanamsa, linear (good to well under a degree for these centuries). */
const ayanamsa = (jd: number) => 23.853 + ((jd - 2451545) / 365.25) * 0.013969;

/** The new moon at or before `jd` (Newton steps on the elongation). */
function newMoonBefore(jd: number): number {
  let t = jd - elongation(jd) / 12.19;
  for (let i = 0; i < 6; i++) {
    let e = elongation(t);
    if (e > 180) e -= 360;
    t -= e / 12.19;
  }
  return t;
}

const rashi = (jd: number) => Math.floor(norm(sunLongitude(jd) - ayanamsa(jd)) / 30);

/** Sunrise in Ahmedabad (UTC ms) on a calendar day (NOAA approximation). */
function sunriseAhmedabad(ymd: string): number {
  const [y, mo, d] = ymd.split("-").map(Number);
  const start = Date.UTC(y, 0, 1);
  const day = Math.round((Date.UTC(y, mo - 1, d) - start) / 86_400_000) + 1;
  const lat = 23.03 * rad;
  const lon = 72.58;
  const g = ((2 * Math.PI) / 365) * (day - 1 + (6 - 12) / 24);
  const eq = 229.18 * (0.000075 + 0.001868 * Math.cos(g) - 0.032077 * Math.sin(g) - 0.014615 * Math.cos(2 * g) - 0.040849 * Math.sin(2 * g));
  const dec = 0.006918 - 0.399912 * Math.cos(g) + 0.070257 * Math.sin(g) - 0.006758 * Math.cos(2 * g) + 0.000907 * Math.sin(2 * g) - 0.002697 * Math.cos(3 * g) + 0.00148 * Math.sin(3 * g);
  const ha = Math.acos(Math.cos(90.833 * rad) / (Math.cos(lat) * Math.cos(dec)) - Math.tan(lat) * Math.tan(dec)) / rad;
  const minutes = 720 - 4 * (lon + ha) - eq;
  return Date.UTC(y, mo - 1, d) + minutes * 60_000;
}

export type Panchang = {
  /** Kartikadi Vikram Samvat year. */
  samvat: number;
  /** 0 = Chaitra … 7 = Kartik, 8 = Margashirsha … 11 = Phalgun. */
  month: number;
  adhik: boolean;
  /** "sud" (shukla) or "vad" (krishna). */
  paksha: "sud" | "vad";
  /** 1–15 within the paksha (15 of sud is Purnima, 15 of vad is Amas). */
  tithi: number;
};

export function panchang(ymd: string): Panchang {
  const jd = julian(sunriseAhmedabad(ymd));
  const index = Math.floor(elongation(jd) / 12); // 0..29
  const start = newMoonBefore(jd);
  const next = newMoonBefore(start + 31);
  const r = rashi(start);
  const month = (r + 1) % 12;
  const adhik = r === rashi(next);
  const [y, mo] = ymd.split("-").map(Number);
  // The year turns at Kartik sud 1 (the day after Diwali), in October or November.
  const samvat = month >= 7 ? (mo >= 9 ? y : y - 1) + 57 : y + 56;
  return { samvat, month, adhik, paksha: index < 15 ? "sud" : "vad", tithi: (index % 15) + 1 };
}

const MONTHS: Record<SiteLocale, string[]> = {
  gu: ["ચૈત્ર", "વૈશાખ", "જેઠ", "અષાઢ", "શ્રાવણ", "ભાદરવો", "આસો", "કારતક", "માગશર", "પોષ", "મહા", "ફાગણ"],
  hi: ["चैत्र", "वैशाख", "ज्येष्ठ", "आषाढ़", "श्रावण", "भाद्रपद", "आश्विन", "कार्तिक", "मार्गशीर्ष", "पौष", "माघ", "फाल्गुन"],
  en: ["Chaitra", "Vaishakh", "Jeth", "Ashadh", "Shravan", "Bhadarvo", "Aso", "Kartak", "Magshar", "Posh", "Maha", "Fagan"],
};
const WORDS: Record<SiteLocale, { samvat: string; sud: string; vad: string; poonam: string; amas: string; adhik: string }> = {
  gu: { samvat: "વિક્રમ સંવત", sud: "સુદ", vad: "વદ", poonam: "પૂનમ", amas: "અમાસ", adhik: "અધિક" },
  hi: { samvat: "विक्रम संवत", sud: "शुक्ल", vad: "कृष्ण", poonam: "पूर्णिमा", amas: "अमावस्या", adhik: "अधिक" },
  en: { samvat: "Vikram Samvat", sud: "Sud", vad: "Vad", poonam: "Poonam", amas: "Amas", adhik: "Adhik" },
};

/** "વિક્રમ સંવત ૨૦૮૩ માગશર સુદ ૪" in the card's language and digits. */
export function tithiLine(ymd: string, locale: SiteLocale): string {
  const p = panchang(ymd);
  const w = WORDS[locale];
  const month = `${p.adhik ? `${w.adhik} ` : ""}${MONTHS[locale][p.month]}`;
  const day = p.tithi === 15 ? (p.paksha === "sud" ? w.poonam : w.amas) : `${p.paksha === "sud" ? w.sud : w.vad} ${localDigits(String(p.tithi), locale)}`;
  return `${w.samvat} ${localDigits(String(p.samvat), locale)}${locale === "en" ? "," : ""} ${month} ${day}`;
}
