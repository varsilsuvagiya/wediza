/**
 * The art of the Patang design. Drawn by scripts/render/patang; every picture exists as AVIF and WebP.
 * `w`: the pixel widths on disk (one width: the file has no width in its name). `box`: its size in design px.
 * Files are cached for a week, so a changed picture gets a new name.
 */
export const PATANG_ART = "/templates/patang";

export const art = {
  "kite-red": { w: [360, 540], box: [180, 200] },
  "kite-yellow": { w: [360, 540], box: [180, 200] },
  "kite-teal": { w: [360, 540], box: [180, 200] },
  "kite-pink": { w: [360, 540], box: [180, 200] },
  "kite-green": { w: [360, 540], box: [180, 200] },
  "kite-violet": { w: [360, 540], box: [180, 200] },
  frame: { w: [600, 900], box: [300, 330] },
  roofs: { w: [780, 1170], box: [390, 200] },
  "roofs-dusk": { w: [780, 1170], box: [390, 200] },
  flock: { w: [780], box: [390, 390] },
  cloud: { w: [480], box: [240, 110] },
  bunting: { w: [1170], box: [390, 46] },
  lantern: { w: [144], box: [48, 62] },
  firki: { w: [360], box: [120, 120] },
  "bow-red": { w: [144], box: [48, 30] },
  "bow-teal": { w: [144], box: [48, 30] },
} as const satisfies Record<string, { w: readonly number[]; box: readonly [number, number] }>;
export type ArtName = keyof typeof art;

/** srcset of one picture in one format */
export function srcSet(name: ArtName, ext: "avif" | "webp"): string {
  const { w } = art[name];
  return w.length > 1 ? w.map((n) => `${PATANG_ART}/${name}-${n}.${ext} ${n}w`).join(", ") : `${PATANG_ART}/${name}.${ext}`;
}
/** the plain address, for browsers without srcset */
export const src = (name: ArtName) => `${PATANG_ART}/${name}${art[name].w.length > 1 ? `-${art[name].w[0]}` : ""}.webp`;
