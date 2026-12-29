/**
 * The art of the Kankavati design. Drawn by scripts/render/kankavati; every picture exists as AVIF and WebP.
 * `w`: the pixel widths on disk (one width: the file has no width in its name). `box`: its size in design px.
 * Files are cached for a week, so a changed picture gets a new name.
 */
export const KANKAVATI_ART = "/templates/kankavati";

export const art = {
  paper: { w: [780], box: [390, 390] },
  cloth: { w: [480], box: [240, 240] },
  flap: { w: [360, 540], box: [180, 600] },
  corner: { w: [270], box: [90, 90] },
  thread: { w: [1170], box: [390, 40] },
  knot: { w: [360], box: [120, 90] },
  chandlo: { w: [240], box: [80, 80] },
  grain: { w: [48], box: [16, 32] },
  thali: { w: [640, 960], box: [320, 190] },
  pot: { w: [200, 300], box: [100, 110] },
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
  return w.length > 1 ? w.map((n) => `${KANKAVATI_ART}/${name}-${n}.${ext} ${n}w`).join(", ") : `${KANKAVATI_ART}/${name}.${ext}`;
}
/** the plain address, for browsers without srcset */
export const src = (name: ArtName) => `${KANKAVATI_ART}/${name}${art[name].w.length > 1 ? `-${art[name].w[0]}` : ""}.webp`;
