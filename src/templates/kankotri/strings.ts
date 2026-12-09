import type { SiteLocale } from "../engine/types";

/**
 * Kankotri wording. Default invitation text uses {groom} and {bride} placeholders and is used
 * only when the project has no invitation wording of its own in that language.
 * Have a native speaker review final wording for each family; these are respectful defaults.
 */
export const kankotriStrings: Record<
  SiteLocale,
  { invocation: string; title: string; programme: string; venue: string; inviter: string; welcome: string; contact: string; scan: string; groomPrefix: string; bridePrefix: string; weds: string; defaultInvitation: string; blessingsFrom: string }
> = {
  gu: {
    invocation: "॥ શ્રી ગણેશાય નમઃ ॥",
    title: "શુભ લગ્ન",
    programme: "શુભ પ્રસંગો",
    venue: "લગ્ન સ્થળ",
    inviter: "નિમંત્રક",
    welcome: "સ્વાગતોત્સુક",
    contact: "સંપર્ક",
    scan: "નકશો અને વિગતો માટે સ્કેન કરો",
    groomPrefix: "ચિ.",
    bridePrefix: "ચિ.",
    weds: "સંગ",
    defaultInvitation:
      "પરમ કૃપાળુ પરમાત્માની અસીમ કૃપાથી તથા વડીલોના આશીર્વાદથી અમારા પરિવારના ચિ. {groom} ના શુભ લગ્ન ચિ. {bride} સાથે નિર્ધાર્યા છે. આ શુભ પ્રસંગે આપ સહકુટુંબ પધારી નવદંપતીને આશીર્વાદ આપશો એવી અમારી ભાવભરી વિનંતી છે.",
    blessingsFrom: "આશીર્વાદ સહ",
  },
  hi: {
    invocation: "॥ श्री गणेशाय नमः ॥",
    title: "शुभ विवाह",
    programme: "मांगलिक कार्यक्रम",
    venue: "विवाह स्थल",
    inviter: "निमंत्रक",
    welcome: "स्वागतोत्सुक",
    contact: "संपर्क",
    scan: "नक्शे और जानकारी के लिए स्कैन करें",
    groomPrefix: "चि.",
    bridePrefix: "आयु.",
    weds: "संग",
    defaultInvitation:
      "परमपिता परमेश्वर की असीम कृपा एवं बड़ों के आशीर्वाद से हमारे परिवार के चि. {groom} का शुभ विवाह आयु. {bride} के साथ होना निश्चित हुआ है। इस मंगल अवसर पर आप सपरिवार पधारकर नवदंपति को आशीर्वाद प्रदान करें, यही हमारी विनम्र प्रार्थना है।",
    blessingsFrom: "आशीर्वाद सहित",
  },
  en: {
    invocation: "|| Shri Ganeshaya Namah ||",
    title: "Wedding Invitation",
    programme: "Celebrations",
    venue: "Venue",
    inviter: "Invited by",
    welcome: "Awaiting your presence",
    contact: "Contact",
    scan: "Scan for directions and details",
    groomPrefix: "",
    bridePrefix: "",
    weds: "weds",
    defaultInvitation:
      "With the blessings of the Almighty and our elders, we joyfully invite you and your family to the wedding of {groom} and {bride}. Your presence and blessings will make the celebration complete.",
    blessingsFrom: "With blessings from",
  },
};

/**
 * "full": the same pages as the website, one or more print pages per website section (templates that define `Pages`; others fall back to the booklet).
 * "traditional": the Gujarati digital kankotri (cover, વિવાહ સંસ્કાર, અનેરા ઉત્સવો, family lists, free pages) in the template's skin.
 */
export const kankotriFormats = ["traditional", "single", "two", "booklet", "full"] as const;
export type KankotriFormat = (typeof kankotriFormats)[number];

export const kankotriSizes = {
  a5: { label: "A5 (148 × 210 mm)", w: 148, h: 210 },
  a4: { label: "A4 (210 × 297 mm)", w: 210, h: 297 },
  card: { label: "Card 5 × 7 in (127 × 178 mm)", w: 127, h: 178 },
} as const;
export type KankotriSize = keyof typeof kankotriSizes;
