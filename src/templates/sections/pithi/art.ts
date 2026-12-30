/**
 * The art of the Pithi design. Drawn by scripts/render/pithi; every picture exists as AVIF and WebP.
 * `w`: the pixel widths on disk (one width: the file has no width in its name). `box`: its size in design px.
 * Files are cached for a week, so a changed picture gets a new name.
 */
export const PITHI_ART = "/templates/pithi";

export const art = {
  paper: { w: [780], box: [390, 390] },
  cloth: { w: [480], box: [240, 240] },
  toran: { w: [1170], box: [390, 44] },
  string: { w: [120], box: [40, 240] },
  border: { w: [780, 1170], box: [390, 100] },
  heap: { w: [780, 1170], box: [390, 110] },
  ring: { w: [780, 1170], box: [390, 390] },
  bowl: { w: [640, 960], box: [320, 240] },
  frame: { w: [560, 840], box: [280, 374] },
  divider: { w: [570], box: [190, 34] },
  "bloom-orange": { w: [168], box: [56, 56] },
  "bloom-yellow": { w: [168], box: [56, 56] },
  petal: { w: [72], box: [24, 24] },
  leaf: { w: [72], box: [24, 24] },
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
  return w.length > 1 ? w.map((n) => `${PITHI_ART}/${name}-${n}.${ext} ${n}w`).join(", ") : `${PITHI_ART}/${name}.${ext}`;
}
/** the plain address, for browsers without srcset */
export const src = (name: ArtName) => `${PITHI_ART}/${name}${art[name].w.length > 1 ? `-${art[name].w[0]}` : ""}.webp`;
