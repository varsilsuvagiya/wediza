import "server-only";
import sharp from "sharp";

/**
 * Re-encode an uploaded image (transparent areas become white, as JPEG has none): strips EXIF/GPS metadata, applies orientation, caps size,
 * and neutralises any payload hidden in the original file.
 */
export async function normalizeImage(input: Buffer, maxDimension = 3000): Promise<{ data: Buffer; width: number; height: number }> {
  const { data, info } = await sharp(input, { failOn: "error", limitInputPixels: 80_000_000 })
    .rotate()
    .flatten({ background: "#ffffff" })
    .resize({ width: maxDimension, height: maxDimension, fit: "inside", withoutEnlargement: true })
    .jpeg({ quality: 88, mozjpeg: true })
    .toBuffer({ resolveWithObject: true });
  return { data, width: info.width, height: info.height };
}

/**
 * The picture a published site actually shows: long edge 2000 px, progressive JPEG, no metadata. The private original
 * (3000 px, from normalizeImage) is never published; this smaller copy is what guests download on a phone.
 */
export async function displayDerivative(input: Buffer): Promise<{ data: Buffer; width: number; height: number }> {
  const { data, info } = await sharp(input, { failOn: "error", limitInputPixels: 80_000_000 })
    .rotate()
    .resize({ width: 2000, height: 2000, fit: "inside", withoutEnlargement: true })
    .jpeg({ quality: 80, mozjpeg: true, progressive: true })
    .toBuffer({ resolveWithObject: true });
  return { data, width: info.width, height: info.height };
}
