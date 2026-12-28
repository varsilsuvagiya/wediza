/**
 * The art of the Meenakari design. Drawn by scripts/render/meenakari/build.mjs; every picture exists as AVIF and WebP.
 * `w`: the pixel widths on disk (one width: the file has no width in its name). `box`: its size in design px.
 * Files are cached for a week, so a changed picture gets a new name.
 */
export const MEENAKARI_ART = "/templates/meenakari";

export const art = {
  "door-m": { w: [780, 1170], box: [390, 940] },
  "door-d": { w: [1408, 2252], box: [1126, 902.4] },
  "figures-m": { w: [780, 1170], box: [390, 190] },
  "figures-d": { w: [1270, 2032], box: [1016, 320] },
  "hall-m": { w: [620], box: [310, 844] },
  "hall-d": { w: [986], box: [986, 1000] },
  plaque: { w: [612, 918], box: [306, 324] },
  "plaque-d": { w: [876, 1460], box: [584, 270] },
  haar: { w: [780, 1170], box: [390, 180] },
  "portrait-a": { w: [388, 660], box: [194, 278] },
  "portrait-b": { w: [388, 660], box: [194, 278] },
  "letter-a": { w: [388, 660], box: [194, 278] },
  "letter-b": { w: [388, 660], box: [194, 278] },
  armlet: { w: [780, 1170], box: [390, 176] },
  "drop-0": { w: [264], box: [88, 144] },
  "drop-1": { w: [264], box: [88, 162] },
  swag: { w: [1068], box: [356, 36] },
  "swag-d": { w: [1800, 2400], box: [1200, 94] },
  frame: { w: [560, 840], box: [280, 374] },
  "frame-s": { w: [444], box: [148, 216] },
  medallion: { w: [390], box: [132, 132] },
  divider: { w: [570], box: [190, 34] },
  jharokha: { w: [720, 1152], box: [360, 444] },
  "coin-peacock": { w: [252], box: [84, 84] },
  "coin-garnet": { w: [252], box: [84, 84] },
  "coin-gold": { w: [252], box: [84, 84] },
  setting: { w: [192], box: [64, 64] },
  "event-haldi": { w: [264, 396], box: [132, 166] },
  "event-mehndi": { w: [264, 396], box: [132, 166] },
  "event-dandiya": { w: [264, 396], box: [132, 166] },
  "event-dhol": { w: [264, 396], box: [132, 166] },
  "event-mandap": { w: [264, 396], box: [132, 166] },
  "event-varmala": { w: [264, 396], box: [132, 166] },
  "event-diya": { w: [264, 396], box: [132, 166] },
  "event-frame": { w: [264, 396], box: [132, 166] },
} as const satisfies Record<string, { w: readonly number[]; box: readonly [number, number] }>;
export type ArtName = keyof typeof art;

/** srcset of one picture in one format */
export function srcSet(name: ArtName, ext: "avif" | "webp"): string {
  const { w } = art[name];
  return w.length > 1 ? w.map((n) => `${MEENAKARI_ART}/${name}-${n}.${ext} ${n}w`).join(", ") : `${MEENAKARI_ART}/${name}.${ext}`;
}
/** the plain address, for browsers without srcset */
export const src = (name: ArtName) => `${MEENAKARI_ART}/${name}${art[name].w.length > 1 ? `-${art[name].w[0]}` : ""}.webp`;
