/**
 * The art of the Abhla design. Drawn by scripts/render/abhla; every picture exists as AVIF and WebP.
 * `w`: the pixel widths on disk (one width: the file has no width in its name). `box`: its size in design px.
 * Files are cached for a week, so a changed picture gets a new name.
 */
export const ABHLA_ART = "/templates/abhla";

export const art = {
  indigo: { w: [480], box: [240, 240] },
  maroon: { w: [480], box: [240, 240] },
  toran: { w: [1170], box: [390, 80] },
  band: { w: [1170], box: [390, 44] },
  edge: { w: [88], box: [44, 390] },
  chakla: { w: [780, 1170], box: [390, 390] },
  mor: { w: [300, 450], box: [150, 150] },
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
  return w.length > 1 ? w.map((n) => `${ABHLA_ART}/${name}-${n}.${ext} ${n}w`).join(", ") : `${ABHLA_ART}/${name}.${ext}`;
}
/** the plain address, for browsers without srcset */
export const src = (name: ArtName) => `${ABHLA_ART}/${name}${art[name].w.length > 1 ? `-${art[name].w[0]}` : ""}.webp`;
