/**
 * The art of the Mor design. Drawn by scripts/render/mor; every picture exists as AVIF and WebP.
 * `w`: the pixel widths on disk (one width: the file has no width in its name). `box`: its size in design px.
 * Files are cached for a week, so a changed picture gets a new name.
 */
export const MOR_ART = "/templates/mor";

export const art = {
  paper: { w: [780], box: [390, 390] },
  silk: { w: [480], box: [240, 240] },
  toran: { w: [1170], box: [390, 56] },
  border: { w: [780, 1170], box: [390, 90] },
  feather: { w: [200, 300], box: [100, 420] },
  peacock: { w: [480, 720], box: [240, 250] },
  medallion: { w: [580, 870], box: [290, 330] },
  frame: { w: [560, 840], box: [280, 374] },
  divider: { w: [570], box: [190, 40] },
  mark: { w: [192], box: [64, 64] },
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
  return w.length > 1 ? w.map((n) => `${MOR_ART}/${name}-${n}.${ext} ${n}w`).join(", ") : `${MOR_ART}/${name}.${ext}`;
}
/** the plain address, for browsers without srcset */
export const src = (name: ArtName) => `${MOR_ART}/${name}${art[name].w.length > 1 ? `-${art[name].w[0]}` : ""}.webp`;
