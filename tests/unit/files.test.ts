import { describe, expect, it } from "vitest";
import { detectImage } from "@/lib/files";

const bytes = (...b: number[]) => new Uint8Array([...b, ...Array(16).fill(0)]);
const ascii = (s: string) => [...s].map((c) => c.charCodeAt(0));

describe("detectImage", () => {
  it("detects jpeg, png, webp, heic", () => {
    expect(detectImage(bytes(0xff, 0xd8, 0xff, 0xe0))).toBe("image/jpeg");
    expect(detectImage(bytes(0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a))).toBe("image/png");
    expect(detectImage(bytes(...ascii("RIFF"), 0, 0, 0, 0, ...ascii("WEBP")))).toBe("image/webp");
    expect(detectImage(bytes(0, 0, 0, 0x18, ...ascii("ftypheic")))).toBe("image/heic");
  });
  it("rejects disguised files", () => {
    expect(detectImage(bytes(...ascii("<svg onload=alert(1)>")))).toBeNull();
    expect(detectImage(bytes(...ascii("%PDF-1.7")))).toBeNull();
    expect(detectImage(bytes(...ascii("MZ")))).toBeNull();
    expect(detectImage(new Uint8Array([0xff, 0xd8]))).toBeNull();
  });
});
