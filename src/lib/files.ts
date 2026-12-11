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

/** MP3: an ID3 tag or an MPEG audio frame sync. */
export function isMp3(b: Uint8Array): boolean {
  if (b.length < 3) return false;
  if (b[0] === 0x49 && b[1] === 0x44 && b[2] === 0x33) return true; // "ID3"
  return b[0] === 0xff && (b[1] & 0xe0) === 0xe0;
}

/** MP4: an "ftyp" box right after the 4-byte size, with a brand that real MP4 files use. */
export function isMp4(b: Uint8Array): boolean {
  if (b.length < 12) return false;
  const ascii = (from: number, to: number) => String.fromCharCode(...b.slice(from, to));
  return ascii(4, 8) === "ftyp" && ["isom", "iso2", "mp41", "mp42", "avc1", "dash", "M4V "].includes(ascii(8, 12));
}
