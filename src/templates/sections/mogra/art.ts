/**
 * The art of the Mogra design. Drawn by scripts/render/mogra; every picture exists as AVIF and WebP.
 * `w`: the pixel widths on disk (one width: the file has no width in its name). `box`: its size in design px.
 * Files are cached for a week, so a changed picture gets a new name.
 */
export const MOGRA_ART = "/templates/mogra";

export const art = {
  sky: { w: [780], box: [390, 390] },
  pearl: { w: [780], box: [390, 390] },
  moon: { w: [780, 1170], box: [390, 390] },
  strand: { w: [96], box: [32, 240] },
  tassel: { w: [168], box: [56, 64] },
  swag: { w: [780, 1170], box: [390, 90] },
  foot: { w: [780, 1170], box: [390, 170] },
  wreath: { w: [600, 900], box: [300, 300] },
  sprig: { w: [600], box: [200, 36] },
  bloom: { w: [288], box: [96, 72] },
} as const satisfies Record<string, { w: readonly number[]; box: readonly [number, number] }>;
export type ArtName = keyof typeof art;

/** srcset of one picture in one format */
export function srcSet(name: ArtName, ext: "avif" | "webp"): string {
  const { w } = art[name];
  return w.length > 1 ? w.map((n) => `${MOGRA_ART}/${name}-${n}.${ext} ${n}w`).join(", ") : `${MOGRA_ART}/${name}.${ext}`;
}
/** the plain address, for browsers without srcset */
export const src = (name: ArtName) => `${MOGRA_ART}/${name}${art[name].w.length > 1 ? `-${art[name].w[0]}` : ""}.webp`;
