/**
 * The art of the Agni design. Drawn by scripts/render/agni; every picture exists as AVIF and WebP.
 * `w`: the pixel widths on disk (one width: the file has no width in its name). `box`: its size in design px.
 * Files are cached for a week, so a changed picture gets a new name.
 */
export const AGNI_ART = "/templates/agni";

export const art = {
  paper: { w: [480], box: [240, 240] },
  smoke: { w: [390], box: [390, 600] },
  toran: { w: [1170], box: [390, 58] },
  edge: { w: [1170], box: [390, 24] },
  kund: { w: [640, 960], box: [320, 210] },
  flame: { w: [360, 540], box: [180, 220] },
  wick: { w: [144], box: [48, 64] },
  spark: { w: [144], box: [48, 48] },
  divider: { w: [570], box: [190, 40] },
  "ev-haldi": { w: [264, 396], box: [132, 132] },
  "ev-mehndi": { w: [264, 396], box: [132, 132] },
  "ev-sangeet": { w: [264, 396], box: [132, 132] },
  "ev-dhol": { w: [264, 396], box: [132, 132] },
  "ev-mandap": { w: [264, 396], box: [132, 132] },
  "ev-varmala": { w: [264, 396], box: [132, 132] },
  "ev-diya": { w: [264, 396], box: [132, 132] },
  "ev-kalash": { w: [264, 396], box: [132, 132] },
} as const satisfies Record<string, { w: readonly number[]; box: readonly [number, number] }>;
export type ArtName = keyof typeof art;

/** srcset of one picture in one format */
export function srcSet(name: ArtName, ext: "avif" | "webp"): string {
  const { w } = art[name];
  return w.length > 1 ? w.map((n) => `${AGNI_ART}/${name}-${n}.${ext} ${n}w`).join(", ") : `${AGNI_ART}/${name}.${ext}`;
}
/** the plain address, for browsers without srcset */
export const src = (name: ArtName) => `${AGNI_ART}/${name}${art[name].w.length > 1 ? `-${art[name].w[0]}` : ""}.webp`;
