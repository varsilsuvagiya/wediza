/**
 * The art of the Gaja design. Drawn by scripts/render/gaja; every picture exists as AVIF and WebP.
 * `w`: the pixel widths on disk (one width: the file has no width in its name). `box`: its size in design px.
 * Files are cached for a week, so a changed picture gets a new name.
 */
export const GAJA_ART = "/templates/gaja";

export const art = {
  paper: { w: [780], box: [390, 390] },
  brocade: { w: [480], box: [240, 240] },
  canopy: { w: [1170], box: [390, 60] },
  carpet: { w: [1170], box: [390, 48] },
  divider: { w: [570], box: [190, 34] },
  parasol: { w: [330], box: [110, 96] },
  knot: { w: [180], box: [60, 92] },
  /** the elephant without its trunk, facing right */
  body: { w: [520, 780], box: [260, 280] },
  /** eight trunks side by side, hanging to raised; each frame covers x 140..260 of the elephant */
  trunks: { w: [1920, 2880], box: [960, 280] },
  /** the left half of the garland arch, tall screens */
  "garland-tall": { w: [400, 600], box: [200, 430] },
  /** the same, wide screens */
  "garland-wide": { w: [360, 720], box: [180, 250] },
} as const satisfies Record<string, { w: readonly number[]; box: readonly [number, number] }>;
export type ArtName = keyof typeof art;

/** srcset of one picture in one format */
export function srcSet(name: ArtName, ext: "avif" | "webp"): string {
  const { w } = art[name];
  return w.length > 1 ? w.map((n) => `${GAJA_ART}/${name}-${n}.${ext} ${n}w`).join(", ") : `${GAJA_ART}/${name}.${ext}`;
}
/** the plain address, for browsers without srcset */
export const src = (name: ArtName) => `${GAJA_ART}/${name}${art[name].w.length > 1 ? `-${art[name].w[0]}` : ""}.webp`;
