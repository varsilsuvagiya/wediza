/**
 * The art of the Kamal design. Drawn by scripts/render/kamal; every picture exists as AVIF and WebP.
 * `w`: the pixel widths on disk (one width: the file has no width in its name). `box`: its size in design px.
 * Files are cached for a week, so a changed picture gets a new name.
 */
export const KAMAL_ART = "/templates/kamal";

export const art = {
  water: { w: [780], box: [390, 390] },
  paper: { w: [780], box: [390, 390] },
  garland: { w: [1170], box: [390, 60] },
  shore: { w: [780, 1170], box: [390, 130] },
  petal: { w: [240], box: [80, 150] },
  "petal-pale": { w: [240], box: [80, 150] },
  pod: { w: [222], box: [74, 52] },
  pad: { w: [660], box: [220, 100] },
  bud: { w: [180], box: [60, 150] },
  bloom: { w: [360], box: [120, 90] },
  frame: { w: [560, 840], box: [280, 374] },
  divider: { w: [570], box: [190, 34] },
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
  return w.length > 1 ? w.map((n) => `${KAMAL_ART}/${name}-${n}.${ext} ${n}w`).join(", ") : `${KAMAL_ART}/${name}.${ext}`;
}
/** the plain address, for browsers without srcset */
export const src = (name: ArtName) => `${KAMAL_ART}/${name}${art[name].w.length > 1 ? `-${art[name].w[0]}` : ""}.webp`;
