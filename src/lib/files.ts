/**
 * File type detection by magic bytes. Never trust the browser-supplied MIME type or extension.
 */
export const IMAGE_MAX_BYTES = 10 * 1024 * 1024;

export type DetectedImage = "image/jpeg" | "image/png" | "image/webp" | "image/heic";

export function detectImage(buf: Uint8Array): DetectedImage | null {
  if (buf.length < 12) return null;
  // JPEG: FF D8 FF
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return "image/jpeg";
  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47 && buf[4] === 0x0d && buf[5] === 0x0a && buf[6] === 0x1a && buf[7] === 0x0a) return "image/png";
  const ascii = (from: number, to: number) => String.fromCharCode(...buf.slice(from, to));
  // WEBP: "RIFF" .... "WEBP"
  if (ascii(0, 4) === "RIFF" && ascii(8, 12) === "WEBP") return "image/webp";
  // HEIC/HEIF: ....ftyp(heic|heix|hevc|mif1|msf1)
  if (ascii(4, 8) === "ftyp" && ["heic", "heix", "hevc", "heif", "mif1", "msf1"].includes(ascii(8, 12))) return "image/heic";
  return null;
}
