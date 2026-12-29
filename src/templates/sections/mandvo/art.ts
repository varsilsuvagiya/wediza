/**
 * The art of the Mandvo design. Drawn by scripts/render/mandvo; every picture exists as AVIF and WebP.
 * `w`: the pixel widths on disk (one width: the file has no width in its name). `box`: its size in design px.
 * Files are cached for a week, so a changed picture gets a new name.
 */
export const MANDVO_ART = "/templates/mandvo";

export const art = {
  post: { w: [340, 510], box: [170, 760] },
  canopy: { w: [1170], box: [390, 100] },
  toran: { w: [1170], box: [390, 110] },
  pots: { w: [288], box: [96, 180] },
  ground: { w: [1170], box: [390, 180] },
  chowk: { w: [520, 780], box: [260, 110] },
  kalash: { w: [200, 300], box: [100, 110] },
  leaves: { w: [480], box: [240, 240] },
  petal: { w: [96], box: [32, 32] },
  border: { w: [780, 1170], box: [390, 100] },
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
  return w.length > 1 ? w.map((n) => `${MANDVO_ART}/${name}-${n}.${ext} ${n}w`).join(", ") : `${MANDVO_ART}/${name}.${ext}`;
}
/** the plain address, for browsers without srcset */
export const src = (name: ArtName) => `${MANDVO_ART}/${name}${art[name].w.length > 1 ? `-${art[name].w[0]}` : ""}.webp`;
