/**
 * Baby birth announcement eCards: single cards, built like the engagement eCards in ../ecard.
 * Each key is a template whose only section is the card; its design lives in designs/<key>/.
 */
const boyKeys = [
  "bb-neelambar", "bb-rui", "bb-yuvraj", "bb-jhumar", "bb-savaari", "bb-gubbaro",
  "bb-kurinji", "bb-dori", "bb-orado", "bb-jhablu", "bb-meghdhanush", "bb-nakshatra",
  "bb-timi", "bb-udaan", "bb-varta", "bb-akshar", "bb-pagla", "bb-chokdi",
  "bb-limdo", "bb-pehlo-ank",
] as const;
const girlKeys = [
  "bb-boganvel", "bb-rajkumari", "bb-phugga", "bb-patangiyu", "bb-chandrika", "bb-satrangi",
  "bb-hansini", "bb-sasli", "bb-kusum", "bb-swapna", "bb-komal", "bb-ramtu-ghar",
  "bb-vihar", "bb-kumkum", "bb-padmak", "bb-parikatha", "bb-gulistan", "bb-namaste",
  "bb-akashganga", "bb-chhabi",
] as const;
export const birthcardKeys = [...boyKeys, ...girlKeys] as const;
export type BirthcardKey = (typeof birthcardKeys)[number];

/** Who a card was drawn for. The project's own choice wins over it (see fields.ts). */
export const genderOf = (key: BirthcardKey): "boy" | "girl" => ((boyKeys as readonly string[]).includes(key) ? "boy" : "girl");

/** Cards not shown to the public: absent from the designs page, and /demo opens only for a signed-in admin. None at the moment. */
export const hiddenBirthcards: readonly string[] = [];
export const publicBirthcards: readonly BirthcardKey[] = birthcardKeys.filter((k) => !hiddenBirthcards.includes(k));

export const isBirthcard = (key: string): key is BirthcardKey => (birthcardKeys as readonly string[]).includes(key);
