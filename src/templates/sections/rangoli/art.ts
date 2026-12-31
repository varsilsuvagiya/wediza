/**
 * The art of the Rangoli design: poured powder on stone. Drawn by scripts/render/rangoli; every picture exists as AVIF and WebP.
 * `w`: the pixel widths on disk (one width: the file has no width in its name). `box`: its size in design px.
 * Files are cached for a week, so a changed picture gets a new name.
 */
export const RANGOLI_ART = "/templates/rangoli";

const medallion = { w: [336, 504], box: [168, 168] } as const;
const ring = { w: [780, 1170], box: [390, 390] } as const;

export const art = {
  floor: { w: [780], box: [390, 390] },
  night: { w: [480], box: [240, 240] },
  ring0: ring,
  ring1: ring,
  ring2: ring,
  ring3: ring,
  ring4: ring,
  corner: { w: [390], box: [130, 130] },
  border: { w: [1170], box: [390, 34] },
  bloom: { w: [192], box: [64, 64] },
  divider: { w: [570], box: [190, 36] },
  thali: { w: [640, 960], box: [320, 200] },
  halo: { w: [560, 840], box: [280, 280] },
  "ev-haldi": medallion,
  "ev-mehndi": medallion,
  "ev-sangeet": medallion,
  "ev-dhol": medallion,
  "ev-mandap": medallion,
  "ev-varmala": medallion,
  "ev-diya": medallion,
  "ev-kalash": medallion,
} as const satisfies Record<string, { w: readonly number[]; box: readonly [number, number] }>;
export type ArtName = keyof typeof art;

/** srcset of one picture in one format */
export function srcSet(name: ArtName, ext: "avif" | "webp"): string {
  const { w } = art[name];
  return w.length > 1 ? w.map((n) => `${RANGOLI_ART}/${name}-${n}.${ext} ${n}w`).join(", ") : `${RANGOLI_ART}/${name}.${ext}`;
}
/** the plain address, for browsers without srcset */
export const src = (name: ArtName) => `${RANGOLI_ART}/${name}${art[name].w.length > 1 ? `-${art[name].w[0]}` : ""}.webp`;
