/**
 * Engagement eCards: single-card invitations (one tall card, not a full website).
 * Each key is a template whose only section is the card; its design lives in designs/<key>/.
 */
export const ecardKeys = ["ec-neelam-ring", "ec-jaali-noor", "ec-monsoon-leaf", "ec-poonam", "ec-mandala", "ec-phulwari",
  "ec-sonal", "ec-locket", "ec-album", "ec-gulmohar", "ec-meadow", "ec-neel-kamal",
  "ec-navratna", "ec-titli", "ec-gulabi", "ec-teen-pal", "ec-gulab-bagh", "ec-kurmai",
  "ec-jugnu", "ec-resham", "ec-aamne-saamne", "ec-dil", "ec-jharokha", "ec-popat",
  "ec-kalam", "ec-sarus", "ec-dariya", "ec-solitaire", "ec-haan", "ec-kundan",
  "ec-chameli", "ec-shikara", "ec-gulab-gold", "ec-kaagaz", "ec-raat-rani", "ec-mayur",
  "ec-ghanti", "ec-alpona", "ec-anaar", "ec-masti", "ec-chitrakathi", "ec-kesudo",
  "ec-sheesham", "ec-tulsi", "ec-padma", "ec-aasmani", "ec-aparajita", "ec-lal-ishq",
  "ec-ginti", "ec-chandni", "ec-sutar", "ec-jheel", "ec-mehfil", "ec-shagun",
] as const;
export type EcardKey = (typeof ecardKeys)[number];

/** Cards waiting for approval: their public /demo page is closed to everyone but a signed-in admin. */
export const hiddenEcards: readonly string[] = [...ecardKeys];

export const isEcard = (key: string): key is EcardKey => (ecardKeys as readonly string[]).includes(key);
