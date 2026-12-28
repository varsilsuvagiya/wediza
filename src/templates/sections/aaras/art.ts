/**
 * The art of the Aaras design. Drawn by scripts/render/aaras; every picture exists as AVIF and WebP.
 * `w`: the pixel widths on disk (one width: the file has no width in its name). `box`: its size in design px.
 * Files are cached for a week, so a changed picture gets a new name.
 */
export const AARAS_ART = "/templates/aaras";

export const art = {
  "door-l": { w: [390, 780], box: [195, 844] },
  "door-r": { w: [390, 780], box: [195, 844] },
  "arch-m": { w: [780, 1170], box: [390, 844] },
  "arch-d": { w: [1280, 2048], box: [1280, 900] },
  toran: { w: [1170], box: [390, 70] },
  lamp: { w: [264, 396], box: [132, 166] },
  lotus: { w: [780, 1170], box: [390, 120] },
  jali: { w: [240], box: [120, 120] },
  frame: { w: [560, 840], box: [280, 374] },
  divider: { w: [570], box: [190, 34] },
  petal: { w: [96], box: [32, 32] },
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
  return w.length > 1 ? w.map((n) => `${AARAS_ART}/${name}-${n}.${ext} ${n}w`).join(", ") : `${AARAS_ART}/${name}.${ext}`;
}
/** the plain address, for browsers without srcset */
export const src = (name: ArtName) => `${AARAS_ART}/${name}${art[name].w.length > 1 ? `-${art[name].w[0]}` : ""}.webp`;
