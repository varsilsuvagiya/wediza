/**
 * The art of the Saptapadi design. Drawn by scripts/render/saptapadi; every picture exists as AVIF and WebP.
 * `w`: the pixel widths on disk (one width: the file has no width in its name). `box`: its size in design px.
 * Files are cached for a week, so a changed picture gets a new name.
 */
export const SAPTAPADI_ART = "/templates/saptapadi";

export const art = {
  "field-m": { w: [1300, 1950], box: [650, 844] },
  "field-d": { w: [1920, 3072], box: [1920, 900] },
  stars: { w: [480], box: [240, 240] },
  flame: { w: [288], box: [96, 128] },
  kund: { w: [660], box: [220, 96] },
  heap: { w: [192], box: [64, 56] },
  spark: { w: [96], box: [32, 32] },
  top: { w: [1170], box: [390, 70] },
  crest: { w: [264, 396], box: [132, 166] },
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
  return w.length > 1 ? w.map((n) => `${SAPTAPADI_ART}/${name}-${n}.${ext} ${n}w`).join(", ") : `${SAPTAPADI_ART}/${name}.${ext}`;
}
/** the plain address, for browsers without srcset */
export const src = (name: ArtName) => `${SAPTAPADI_ART}/${name}${art[name].w.length > 1 ? `-${art[name].w[0]}` : ""}.webp`;
