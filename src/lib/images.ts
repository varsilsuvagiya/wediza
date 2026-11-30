import "server-only";
import sharp from "sharp";

/**
 * Re-encode an uploaded image: strips EXIF/GPS metadata, applies orientation, caps size,
 * and neutralises any payload hidden in the original file.
 */
export async function normalizeImage(input: Buffer, maxDimension = 3000): Promise<{ data: Buffer; width: number; height: number }> {
  const { data, info } = await sharp(input, { failOn: "error", limitInputPixels: 80_000_000 })
    .rotate()
    .resize({ width: maxDimension, height: maxDimension, fit: "inside", withoutEnlargement: true })
    .jpeg({ quality: 88, mozjpeg: true })
    .toBuffer({ resolveWithObject: true });
  return { data, width: info.width, height: info.height };
}
