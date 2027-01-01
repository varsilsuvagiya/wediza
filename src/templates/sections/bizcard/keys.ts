/**
 * Grand opening eCards (shop, office, clinic, restaurant): single cards, built like the engagement eCards in ../ecard.
 * Each key is a template whose only section is the card; its design lives in designs/<key>/.
 */
export const bizcardKeys = [
  "go-shutter", "go-shubh-labh", "go-jhalar", "go-anavaran", "go-nagada", "go-jajam",
  "go-atishbaji", "go-pagdi", "go-sikko", "go-genda", "go-addo", "go-kaatar",
  "go-rajnigandha", "go-aaino", "go-hansdi", "go-dukaan", "go-sarnamu", "go-thali",
  "go-tamba", "go-bhatti", "go-smit", "go-safar", "go-vijli", "go-aarogya",
  "go-thaan", "go-najar", "go-mithai", "go-ghau", "go-nankhatai", "go-bandhej",
  "go-dava", "go-dhingli", "go-chashma",
] as const;
export type BizcardKey = (typeof bizcardKeys)[number];

/** Cards not shown to the public: absent from the designs page, and /demo opens only for a signed-in admin. */
export const hiddenBizcards: readonly string[] = [];
export const publicBizcards: readonly BizcardKey[] = bizcardKeys.filter((k) => !hiddenBizcards.includes(k));

export const isBizcard = (key: string): key is BizcardKey => (bizcardKeys as readonly string[]).includes(key);
