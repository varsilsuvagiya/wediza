import { describe, expect, it } from "vitest";
import { panchang, tithiLine } from "@/templates/kankotri/traditional/panchang";
import { localDigits } from "@/templates/kankotri/traditional/numerals";

describe("panchang", () => {
  // 14 Dec 2026 is Vivah Panchami (Margashirsha shukla 5) in published panchangs; a printed sample card said sud 4.
  it("finds Margashirsha sud 5 on Vivah Panchami 2026 (VS 2083)", () => {
    expect(panchang("2026-12-13")).toEqual({ samvat: 2083, month: 8, adhik: false, paksha: "sud", tithi: 4 });
    expect(panchang("2026-12-14")).toEqual({ samvat: 2083, month: 8, adhik: false, paksha: "sud", tithi: 5 });
  });

  it("turns the year at Kartak sud 1 (Gujarati New Year 2025)", () => {
    expect(panchang("2025-10-22")).toMatchObject({ samvat: 2082, month: 7, paksha: "sud", tithi: 1 });
  });

  it("writes the line in each language", () => {
    expect(tithiLine("2026-12-14", "gu")).toBe("વિક્રમ સંવત ૨૦૮૩ માગશર સુદ ૫");
    expect(tithiLine("2026-12-14", "hi")).toBe("विक्रम संवत २०८३ मार्गशीर्ष शुक्ल ५");
    expect(tithiLine("2026-12-14", "en")).toBe("Vikram Samvat 2083, Magshar Sud 5");
  });

  it("converts digits", () => {
    expect(localDigits("14/12/2026", "gu")).toBe("૧૪/૧૨/૨૦૨૬");
    expect(localDigits("10:30", "hi")).toBe("१०:३०");
    expect(localDigits("10:30", "en")).toBe("10:30");
  });
});
