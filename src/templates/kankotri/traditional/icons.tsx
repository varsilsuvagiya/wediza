import type { ReactNode } from "react";
import type { Deity, EventIcon } from "./content";

/**
 * Small coloured illustrations of a Gujarati kankotri: a mark beside each function (the mandap, the haldi bowl, crossed
 * dandiya, the dhol, the agni kund of the pheras, the thali, the horse of the jaan, hands for hast melap …) and the
 * deity at the head of the pages (painted medallions of public-domain paintings, or drawn symbols). Drawn on a 48 × 48 box.
 */

const GOLD = "#c8932e";
const GOLD_D = "#8f6418";
const RED = "#b3261e";
const MAROON = "#7a1526";
const ORANGE = "#e8822a";
const YELLOW = "#f4c430";
const GREEN = "#3f7d3a";
const LEAF = "#5f9e3a";
const SKIN = "#e7b48a";
const HENNA = "#a4471d";
const BROWN = "#7b4a24";
const CREAM = "#fff3d6";

const ICONS: Record<Exclude<EventIcon, "none" | "ganesh">, ReactNode> = {
  mandap: (
    <>
      <path d="M6 16 24 5l18 11Z" fill={RED} />
      <path d="M6 16 24 5l18 11" fill="none" stroke={GOLD} strokeWidth="1.6" />
      <path d="M7 16h34v3H7Z" fill={GOLD} />
      {[9, 19, 29, 39].map((x) => (
        <rect key={x} x={x - 1.3} y="19" width="2.6" height="20" fill={GOLD_D} />
      ))}
      <path d="M8 19q4 5 8 0q4 5 8 0q4 5 8 0q4 5 8 0" fill="none" stroke={ORANGE} strokeWidth="2" />
      <path d="M17 34h14l-2 5H19Z" fill={MAROON} />
      <path d="M24 26c-2 3-2 5 0 7 2-2 2-4 0-7Z" fill={ORANGE} />
      <path d="M4 39h40v3H4Z" fill={BROWN} />
    </>
  ),
  haldi: (
    <>
      <ellipse cx="24" cy="24" rx="17" ry="5" fill={YELLOW} />
      <path d="M7 24c1 10 8 15 17 15s16-5 17-15" fill={GOLD} />
      <path d="M9 27c3 7 8 10 15 10s12-3 15-10" fill="none" stroke={RED} strokeWidth="1.6" strokeDasharray="2 2" />
      <ellipse cx="24" cy="23.5" rx="13" ry="3" fill="#f7a823" />
      <path d="M30 22 40 6" stroke={BROWN} strokeWidth="2" strokeLinecap="round" />
      {[14, 19, 34].map((x, i) => (
        <path key={i} d={`M${x} 10c-2 2-2 4 0 5 2-1 2-3 0-5Z`} fill={ORANGE} />
      ))}
      <path d="M12 41h24" stroke={GOLD_D} strokeWidth="2" strokeLinecap="round" />
    </>
  ),
  mehndi: (
    <>
      <path d="M17 44V27l-4-9c-1-2 1-4 3-2l3 6V8c0-2 3-2 3 0v11V6c0-2 3-2 3 0v13V8c0-2 3-2 3 0v12-8c0-2 3-2 3 0v16c0 9-3 16-6 16Z" fill={SKIN} />
      <circle cx="24" cy="30" r="4" fill="none" stroke={HENNA} strokeWidth="1.3" />
      <circle cx="24" cy="30" r="1.4" fill={HENNA} />
      {[0, 60, 120, 180, 240, 300].map((a) => (
        <circle key={a} cx={24 + 6.5 * Math.cos((a * Math.PI) / 180)} cy={30 + 6.5 * Math.sin((a * Math.PI) / 180)} r="1.1" fill={HENNA} />
      ))}
      <path d="M20 11v8M23 9v9M26 10v9M29 13v8" stroke={HENNA} strokeWidth="1" strokeDasharray="1.5 1.5" />
      <path d="M18 40h12" stroke={HENNA} strokeWidth="1.3" strokeDasharray="2 1.5" />
    </>
  ),
  garba: (
    <>
      <path d="M10 42 36 8" stroke={RED} strokeWidth="3.4" strokeLinecap="round" />
      <path d="M38 42 12 8" stroke={GREEN} strokeWidth="3.4" strokeLinecap="round" />
      {[0.25, 0.5, 0.75].map((t) => (
        <g key={t}>
          <circle cx={10 + 26 * t} cy={42 - 34 * t} r="1.6" fill={YELLOW} />
          <circle cx={38 - 26 * t} cy={42 - 34 * t} r="1.6" fill={YELLOW} />
        </g>
      ))}
      <path d="M36 8l-2-3 5 1ZM12 8l2-3-5 1Z" fill={GOLD} />
      <circle cx="24" cy="25" r="3.2" fill={GOLD} stroke={GOLD_D} />
      <path d="M17 40c2-4 12-4 14 0" fill="none" stroke={ORANGE} strokeWidth="1.6" />
    </>
  ),
  sangeet: (
    <>
      <path d="M8 17c0-4 32-4 32 0v14c0 4-32 4-32 0Z" fill={RED} />
      <ellipse cx="8.5" cy="24" rx="3" ry="7.5" fill={CREAM} stroke={GOLD_D} strokeWidth="1.2" />
      <ellipse cx="39.5" cy="24" rx="3" ry="7.5" fill={CREAM} stroke={GOLD_D} strokeWidth="1.2" />
      <path d="M12 16l6 16M18 15l6 17M24 15l6 17M30 15l6 17" stroke={GOLD} strokeWidth="1.3" />
      <path d="M13 13 3 4M35 13l9-9" stroke={BROWN} strokeWidth="2.2" strokeLinecap="round" />
      <path d="M17 38c2 3 12 3 14 0" fill="none" stroke={GOLD_D} strokeWidth="1.4" />
    </>
  ),
  wedding: (
    <>
      <path d="M24 4c-6 7-8 12-5 18 1-4 3-5 5-7-1 5 2 7 5 9 2-6 0-12-5-20Z" fill={ORANGE} />
      <path d="M24 12c-3 4-4 7-2 11 1-2 2-3 3-4 0 3 1 4 3 5 0-4-1-8-4-12Z" fill={YELLOW} />
      <path d="M15 24h18v5H15Z" fill={GOLD} stroke={GOLD_D} strokeWidth=".8" />
      <path d="M11 29h26v5H11Z" fill={GOLD} stroke={GOLD_D} strokeWidth=".8" />
      <path d="M7 34h34v6H7Z" fill={GOLD} stroke={GOLD_D} strokeWidth=".8" />
      <path d="M17 26.5h14M13 31.5h22M9 37h30" stroke={RED} strokeWidth="1.2" strokeDasharray="2 1.5" />
      {[10, 38].map((x) => (
        <path key={x} d={`M${x} 34c-2-4-1-7 1-9 1 3 2 6-1 9Z`} fill={LEAF} />
      ))}
      <path d="M5 42h38" stroke={BROWN} strokeWidth="2.2" strokeLinecap="round" />
    </>
  ),
  reception: (
    <>
      <path d="M8 4h32" stroke={GOLD_D} strokeWidth="2" />
      <path d="M24 4v8" stroke={GOLD_D} strokeWidth="1.6" />
      <path d="M10 14h28l-4 6H14Z" fill={GOLD} />
      <path d="M13 20c0 6 22 6 22 0" fill="none" stroke={GOLD} strokeWidth="1.6" />
      {[12, 18, 24, 30, 36].map((x) => (
        <g key={x}>
          <path d={`M${x} 22v6`} stroke={GOLD_D} strokeWidth="1" />
          <path d={`M${x} 28c-2 2-2 4 0 6 2-2 2-4 0-6Z`} fill="#bfe3ef" stroke="#7fb3c4" strokeWidth=".6" />
        </g>
      ))}
      <path d="M18 10c-1 2-1 3 0 4 1-1 1-2 0-4ZM30 10c-1 2-1 3 0 4 1-1 1-2 0-4Z" fill={YELLOW} />
      <path d="M14 40h20" stroke={GOLD_D} strokeWidth="2" strokeLinecap="round" />
    </>
  ),
  dinner: (
    <>
      <circle cx="24" cy="26" r="17" fill={GOLD} />
      <circle cx="24" cy="26" r="14" fill="#f7d776" />
      <circle cx="17" cy="21" r="4" fill={ORANGE} stroke={GOLD_D} strokeWidth=".8" />
      <circle cx="29" cy="20" r="4" fill={GREEN} stroke={GOLD_D} strokeWidth=".8" />
      <circle cx="31" cy="31" r="4" fill={RED} stroke={GOLD_D} strokeWidth=".8" />
      <ellipse cx="19" cy="32" rx="6" ry="4" fill={CREAM} />
      <circle cx="24" cy="26" r="2.4" fill={YELLOW} />
      <path d="M41 8v14M44 8v6c0 2-3 2-3 0" stroke={GOLD_D} strokeWidth="1.4" fill="none" />
    </>
  ),
  baraat: (
    <>
      <path d="M12 21c-4 1-7 5-6 11 2-3 4-5 6-6" fill={BROWN} />
      <path d="M13 22c0-4 4-6 9-6h9c3 0 5 2 5 5v3c0 3-2 5-5 5H19c-4 0-6-3-6-7Z" fill={CREAM} stroke={BROWN} strokeWidth="1.1" />
      <path d="M30 18l4-9c1-2 4-3 6-1l3 4-1 2-3-1-3 7Z" fill={CREAM} stroke={BROWN} strokeWidth="1.1" />
      <path d="M33 8l1-4 2 4" fill={BROWN} />
      <circle cx="39.5" cy="10" r=".9" fill={BROWN} />
      <path d="M36 4c1-2 3-2 4 0" fill="none" stroke={RED} strokeWidth="1.6" />
      <path d="M32 11l6 4" stroke={GOLD} strokeWidth="1.3" />
      {[16, 21, 29, 33].map((x) => (
        <path key={x} d={`M${x} 28v11`} stroke={BROWN} strokeWidth="2.6" strokeLinecap="round" />
      ))}
      <path d="M18 16h12v9c-2 2-10 2-12 0Z" fill={RED} />
      <path d="M18 16h12M18.5 25c3 1.5 8 1.5 11 0" stroke={GOLD} strokeWidth="1.3" fill="none" />
      {[20, 24, 28].map((x) => (
        <circle key={x} cx={x} cy="27" r="1" fill={GOLD} />
      ))}
      <path d="M6 41h36" stroke={GREEN} strokeWidth="2" strokeLinecap="round" />
    </>
  ),
  hastmelap: (
    <>
      <path d="M4 30c4-2 9-6 14-6l7 4c2 1 1 4-1 4l-6-1" fill="none" stroke={BROWN} strokeWidth="1.4" />
      <path d="M4 30c4-2 9-6 14-6l7 4c2 1 1 4-1 4h-5l9 2c3 0 3 3 1 4l-11 0c-5 0-9-2-14-2Z" fill={SKIN} stroke={BROWN} strokeWidth="1" />
      <path d="M44 22c-4 0-8 3-12 4l-8-3c-2 0-3 2-1 3l6 3h-6c-2 0-2 3 0 3h11c4 0 7-2 10-3Z" fill="#d79c6c" stroke={BROWN} strokeWidth="1" />
      <path d="M8 34c3 0 5 1 8 1" stroke={HENNA} strokeWidth="1" strokeDasharray="1.5 1.5" />
      <path d="M24 10c-3-4-9-1-6 4l6 5 6-5c3-5-3-8-6-4Z" fill={RED} />
      <path d="M2 40h44" stroke={GOLD} strokeWidth="1.6" strokeDasharray="3 2" />
    </>
  ),
  mameru: (
    <>
      <rect x="8" y="20" width="32" height="20" rx="2" fill={RED} />
      <rect x="6" y="15" width="36" height="7" rx="1.5" fill={MAROON} />
      <path d="M24 15v25" stroke={GOLD} strokeWidth="3" />
      <path d="M24 15c-4-8-12-6-8-1 2 2 6 1 8 1ZM24 15c4-8 12-6 8-1-2 2-6 1-8 1Z" fill={GOLD} />
      <path d="M10 30h28" stroke={GOLD} strokeWidth="1" strokeDasharray="2 2" />
      {[13, 35].map((x) => (
        <circle key={x} cx={x} cy="35" r="1.6" fill={YELLOW} />
      ))}
    </>
  ),
  ring: (
    <>
      <circle cx="19" cy="29" r="10" fill="none" stroke={GOLD} strokeWidth="3.2" />
      <circle cx="29" cy="29" r="10" fill="none" stroke={GOLD_D} strokeWidth="3.2" />
      <path d="M26 14l3-5h6l3 5-6 6Z" fill="#cfe9f5" stroke="#6aa6bd" strokeWidth="1" />
      <path d="M26 14h12M29 9l3 11 3-11" stroke="#6aa6bd" strokeWidth=".7" fill="none" />
      <path d="M8 8l2 2M40 40l2 2M6 18h3" stroke={YELLOW} strokeWidth="1.4" strokeLinecap="round" />
    </>
  ),
  puja: (
    <>
      <path d="M24 6c-4 5-5 9-2 13 1-2 2-3 2-4 1 2 2 3 2 4 3-4 2-8-2-13Z" fill={ORANGE} />
      <path d="M24 11c-2 3-2 5-1 7 1-1 1-2 1-2l1 2c1-2 1-4-1-7Z" fill={YELLOW} />
      <path d="M8 24c2 8 8 12 16 12s14-4 16-12Z" fill={GOLD} />
      <path d="M8 24h32" stroke={GOLD_D} strokeWidth="2" />
      <path d="M12 28c3 5 7 6 12 6s9-1 12-6" fill="none" stroke={RED} strokeWidth="1.4" strokeDasharray="2 2" />
      <path d="M18 36l-3 6h18l-3-6" fill={GOLD_D} />
    </>
  ),
};

/** The function's mark, or nothing. */
export function EventMark({ icon, size = "3.1em" }: { icon: EventIcon; size?: string }) {
  if (icon === "none") return null;
  if (icon === "ganesh") {
    // eslint-disable-next-line @next/next/no-img-element -- printed by Chromium
    return <img src="/kankotri/deity/ganesh.webp" alt="" aria-hidden style={{ display: "block", width: size, height: size, objectFit: "contain", margin: "0 auto 0.15em" }} />;
  }
  return (
    <svg viewBox="0 0 48 48" width={size} height={size} aria-hidden focusable="false" style={{ display: "block", margin: "0 auto 0.15em", flexShrink: 0, overflow: "visible", filter: "drop-shadow(0 0.04em 0.05em rgb(0 0 0 / 0.18))" }}>
      {ICONS[icon]}
    </svg>
  );
}

/** Words in a function's name (any language) that tell its mark, checked in order. */
const KEYWORDS: [EventIcon, RegExp][] = [
  ["ganesh", /ganesh|ganpati|ગણેશ|ગણપતિ|गणेश|गणपति/i],
  ["mandap", /mandap|mandva|maandva|મંડપ|માંડવ|मंडप|मण्डप/i],
  ["haldi", /haldi|pithi|pithee|પીઠી|હલ્દી|हल्दी|पीठी/i],
  ["mehndi", /mehndi|mehendi|mendhi|મહેંદી|મેંદી|मेहंदी|मेंहदी/i],
  ["garba", /garba|raas|ras garba|dandiya|ગરબા|રાસ|ગીત ગુંજન|गरबा|डांडिया/i],
  ["sangeet", /sangeet|music|dj|ladies|સંગીત|गीत|संगीत/i],
  ["baraat", /baraat|barat|jaan|જાન|बारात/i],
  ["hastmelap", /hast ?melap|hastmilap|પાણિગ્રહણ|હસ્ત|हस्त|पाणिग्रहण/i],
  ["mameru", /mameru|mosalu|મામેરુ|મામેરું|મોસાળ|मायरा|भात/i],
  ["ring", /engage|sagai|ring|ચાંદલ|સગાઈ|सगाई|रिंग/i],
  ["dinner", /dinner|lunch|bhojan|bhojan samaroh|jaman|ભોજન|જમણ|भोजन|प्रीतिभोज/i],
  ["reception", /reception|સ્વાગત સમારંભ|રિસેપ્શન|रिसेप्शन|स्वागत समारोह/i],
  ["puja", /puja|pooja|griha|grah shanti|ગ્રહશાંતિ|પૂજા|पूजा|ग्रह शांति/i],
  ["wedding", /wedding|vivah|lagna|lagan|phera|shaadi|shadi|ceremony|લગ્ન|ફેરા|विवाह|लग्न|फेरे|शादी/i],
];

const BY_KIND: Record<string, EventIcon> = { haldi: "haldi", mehndi: "mehndi", garba: "garba", sangeet: "sangeet", ceremony: "wedding", reception: "reception" };

/** The mark of a function: the admin's choice, else a word in its name, else its kind. */
export function eventIconFor(saved: EventIcon | undefined, kind: string, names: string[]): EventIcon {
  if (saved) return saved;
  const text = names.join(" ");
  return KEYWORDS.find(([, re]) => re.test(text))?.[0] ?? BY_KIND[kind] ?? "puja";
}

/* ----------------------------------------------------------------- deity ---- */

const SYMBOLS: Partial<Record<Deity, ReactNode>> = {
  om: (
    <text x="24" y="37" textAnchor="middle" fontSize="38" fontFamily="'Noto Serif Devanagari', 'Tiro Devanagari Hindi', serif" fontWeight="700" fill={ORANGE} stroke={GOLD_D} strokeWidth=".6">
      ॐ
    </text>
  ),
  swastik: (
    <>
      <path d="M24 8v32M8 24h32M24 8h12M40 24v12M24 40H12M8 24V12" stroke={RED} strokeWidth="4.2" strokeLinecap="round" fill="none" />
      {[
        [16, 16],
        [32, 16],
        [16, 32],
        [32, 32],
      ].map(([x, y]) => (
        <circle key={`${x}${y}`} cx={x} cy={y} r="2.4" fill={RED} />
      ))}
    </>
  ),
  kalash: (
    <>
      <path d="M17 13c-6-6-1-10 7-6 8-4 13 0 7 6Z" fill={LEAF} />
      <path d="M14 11c-3-1-6 1-5 3 3 0 5-1 5-3ZM34 11c3-1 6 1 5 3-3 0-5-1-5-3Z" fill={GREEN} />
      <circle cx="24" cy="10" r="4.5" fill="#d9a441" stroke={BROWN} strokeWidth=".8" />
      <path d="M18 16h12l-1 3H19Z" fill={GOLD_D} />
      <path d="M19 19c-9 3-9 18 0 21h10c9-3 9-18 0-21Z" fill={GOLD} />
      <path d="M15 27h18M15 32h18" stroke={RED} strokeWidth="1.6" />
      <path d="M21 29.5l3-2 3 2-3 2Z" fill={RED} />
      <path d="M16 42h16" stroke={GOLD_D} strokeWidth="2" strokeLinecap="round" />
    </>
  ),
  trishul: (
    <>
      <path d="M24 6v38" stroke={GOLD_D} strokeWidth="2.6" strokeLinecap="round" />
      <path d="M24 4c-2 3-2 6 0 9 2-3 2-6 0-9Z" fill={GOLD} />
      <path d="M12 8c0 8 4 12 12 12s12-4 12-12" fill="none" stroke={GOLD} strokeWidth="2.6" strokeLinecap="round" />
      <path d="M10 6l2 3 2-3M34 6l2 3 2-3" fill={GOLD} stroke={GOLD} strokeWidth="1.2" />
      <path d="M20 24h8l-1 3h-6Z" fill={RED} />
      <circle cx="24" cy="30" r="2" fill={RED} />
    </>
  ),
};

const PAINTED: Partial<Record<Deity, string>> = {
  "radha-krishna": "radha-krishna",
  "shiv-parvati": "shiv-parvati",
  "ram-darbar": "ram-darbar",
  hanuman: "hanuman",
  lakshmi: "lakshmi",
  saraswati: "saraswati",
  mataji: "mataji",
};

/** The deity at the head of a page: Ganesh as a cut-out, painted medallions in a gold ring, drawn symbols, or the upload. */
export function DeityMark({ deity, image, size = "3em", ring = GOLD }: { deity: Deity; image?: string; size?: string; ring?: string }) {
  if (deity === "none") return null;
  const box = { width: size, height: size, flexShrink: 0, display: "block" } as const;
  if (deity === "ganesh") {
    // eslint-disable-next-line @next/next/no-img-element -- printed by Chromium
    return <img src="/kankotri/deity/ganesh.webp" alt="" aria-hidden style={{ ...box, objectFit: "contain", filter: "drop-shadow(0 0.04em 0.06em rgb(0 0 0 / 0.2))" }} />;
  }
  const sym = SYMBOLS[deity];
  if (sym) {
    return (
      <svg viewBox="0 0 48 48" aria-hidden focusable="false" style={{ ...box, overflow: "visible" }}>
        {sym}
      </svg>
    );
  }
  const src = deity === "custom" ? image : PAINTED[deity] && `/kankotri/deity/${PAINTED[deity]}.webp`;
  if (!src) return null;
  return (
    <span aria-hidden style={{ ...box, borderRadius: "50%", padding: "0.12em", background: `conic-gradient(from 30deg, #f6dc93, ${ring}, #f3d98c, #a8741f, #f6dc93)`, boxShadow: "0 0.05em 0.12em rgb(0 0 0 / 0.25)" }}>
      {/* eslint-disable-next-line @next/next/no-img-element -- printed by Chromium */}
      <img src={src} alt="" style={{ width: "100%", height: "100%", borderRadius: "50%", objectFit: "cover", display: "block", border: "0.05em solid #fff8e6" }} />
    </span>
  );
}

export const DEITY_LABELS: Record<Deity, string> = {
  ganesh: "Ganesh",
  "radha-krishna": "Radha-Krishna",
  "shiv-parvati": "Shiv-Parvati",
  "ram-darbar": "Ram darbar",
  hanuman: "Hanuman",
  lakshmi: "Lakshmi",
  saraswati: "Saraswati",
  mataji: "Mataji (Ambe / kuldevi)",
  om: "ॐ symbol",
  swastik: "Swastik",
  kalash: "Kalash",
  trishul: "Trishul",
  custom: "Upload (kuldevi, Shrinathji …)",
  none: "None",
};

export const EVENT_ICON_LABELS: Record<EventIcon, string> = {
  mandap: "Mandap",
  ganesh: "Ganesh",
  haldi: "Haldi bowl",
  mehndi: "Mehndi hand",
  garba: "Dandiya (garba, raas)",
  sangeet: "Dhol (sangeet)",
  wedding: "Agni kund (pheras)",
  reception: "Chandelier (reception)",
  dinner: "Thali (bhojan)",
  baraat: "Horse (jaan)",
  hastmelap: "Hands (hast melap)",
  mameru: "Gift (mameru)",
  ring: "Rings (engagement)",
  puja: "Diya (puja)",
  none: "No icon",
};
