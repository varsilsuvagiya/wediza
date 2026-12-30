/**
 * The art of the Diva design. Drawn by scripts/render/diva; every picture exists as AVIF and WebP.
 * `w`: the pixel widths on disk (one width: the file has no width in its name). `box`: its size in design px.
 * Files are cached for a week, so a changed picture gets a new name.
 */
export const DIVA_ART = "/templates/diva";

export const art = {
  night: { w: [780], box: [390, 390] },
  clay: { w: [480], box: [240, 240] },
  court: { w: [1170], box: [390, 260] },
  arch: { w: [780, 1170], box: [390, 480] },
  diya: { w: [120, 180], box: [60, 34] },
  flame: { w: [90], box: [30, 52] },
  bigdiya: { w: [440, 660], box: [220, 130] },
  toran: { w: [1170], box: [390, 44] },
  parapet: { w: [1170], box: [390, 100] },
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
  return w.length > 1 ? w.map((n) => `${DIVA_ART}/${name}-${n}.${ext} ${n}w`).join(", ") : `${DIVA_ART}/${name}.${ext}`;
}
/** the plain address, for browsers without srcset */
export const src = (name: ArtName) => `${DIVA_ART}/${name}${art[name].w.length > 1 ? `-${art[name].w[0]}` : ""}.webp`;
