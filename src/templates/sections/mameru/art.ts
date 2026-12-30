/**
 * The art of the Mameru design. Drawn by scripts/render/mameru; every picture exists as AVIF and WebP.
 * `w`: the pixel widths on disk (one width: the file has no width in its name). `box`: its size in design px.
 * Files are cached for a week, so a changed picture gets a new name.
 */
export const MAMERU_ART = "/templates/mameru";

export const art = {
  ivory: { w: [780], box: [390, 390] },
  cloth: { w: [480], box: [240, 240] },
  swag: { w: [780, 1170], box: [390, 130] },
  toran: { w: [1170], box: [390, 40] },
  hang: { w: [180], box: [60, 150] },
  kada: { w: [210], box: [70, 40] },
  trunk: { w: [720, 1080], box: [360, 150] },
  lid: { w: [740, 1110], box: [370, 80] },
  lidup: { w: [720, 1080], box: [360, 130] },
  goods: { w: [660, 990], box: [330, 150] },
  latch: { w: [120], box: [40, 60] },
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
  return w.length > 1 ? w.map((n) => `${MAMERU_ART}/${name}-${n}.${ext} ${n}w`).join(", ") : `${MAMERU_ART}/${name}.${ext}`;
}
/** the plain address, for browsers without srcset */
export const src = (name: ArtName) => `${MAMERU_ART}/${name}${art[name].w.length > 1 ? `-${art[name].w[0]}` : ""}.webp`;
