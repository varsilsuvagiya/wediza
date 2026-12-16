import { PDFDocument } from "pdf-lib";
import { describe, expect, it } from "vitest";
import { stampOwnership } from "@/lib/pdf";

describe("stampOwnership", () => {
  it("names Wediza as author and keeps every page", async () => {
    const source = await PDFDocument.create();
    source.addPage([300, 400]);
    source.addPage([300, 400]);
    const out = await PDFDocument.load(await stampOwnership(Buffer.from(await source.save())), { updateMetadata: false });
    expect(out.getAuthor()).toBe("Wediza");
    expect(out.getPageCount()).toBe(2);
  });
  it("returns the original bytes when the file cannot be read", async () => {
    const bad = Buffer.from("not a pdf");
    await expect(stampOwnership(bad)).resolves.toBe(bad);
  });
});
