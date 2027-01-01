/**
 * Baby shower eCards (shrimant, godh bharai, seemantham): single cards, built like the engagement eCards in ../ecard.
 * Each key is a template whose only section is the card; its design lives in designs/<key>/.
 */
export const babycardKeys = [
  "bs-hatheli", "bs-champ", "bs-gir", "bs-ghughro", "bs-magar", "bs-pari",
  "bs-shing", "bs-chunri", "bs-pallav", "bs-chhatri", "bs-kamalini", "bs-surajmukhi",
  "bs-jamun", "bs-gulkand", "bs-sevanti", "bs-madhumalti", "bs-bhalu", "bs-angithi",
  "bs-dhaba", "bs-achaar", "bs-chatai", "bs-valaiyal", "bs-potli", "bs-kadali",
  "bs-panchang", "bs-yaadein", "bs-chandamama", "bs-kaathi", "bs-sohar", "bs-basant",
  "bs-tokri", "bs-hawa", "bs-jodi", "bs-oti", "bs-ghodiyu", "bs-antariksh",
  "bs-teen-cup", "bs-jasud", "bs-yashoda",
] as const;
export type BabycardKey = (typeof babycardKeys)[number];

/** Cards not shown to the public: absent from the designs page, and /demo opens only for a signed-in admin. */
export const hiddenBabycards: readonly string[] = [];
export const publicBabycards: readonly BabycardKey[] = babycardKeys.filter((k) => !hiddenBabycards.includes(k));

/** Cards for a party after the birth; they say "welcome baby" instead of "baby shower". */
export const welcomeBabycards: readonly string[] = ["bs-chandamama", "bs-kaathi"];

export const isBabycard = (key: string): key is BabycardKey => (babycardKeys as readonly string[]).includes(key);
