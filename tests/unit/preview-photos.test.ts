import { describe, expect, it } from "vitest";
import { hydratePhotos, photoRef, referencedUploads } from "@/features/previews/photos";
import { sampleWedding } from "@/templates/sample";

const a = crypto.randomUUID();
const b = crypto.randomUUID();

describe("preview photo references", () => {
  const data = { ...sampleWedding, heroImage: photoRef(a), groom: { ...sampleWedding.groom, photo: photoRef(b) }, gallery: [{ url: photoRef(a)! }, { url: photoRef(crypto.randomUUID())! }] };

  it("collects unique referenced uploads", () => {
    expect(referencedUploads(data)).toHaveLength(3);
    expect(referencedUploads(data)).toContain(a);
  });

  it("hydrates known refs and drops unknown ones", () => {
    const urls: Record<string, string> = { [a]: "https://x/a.jpg", [b]: "https://x/b.jpg" };
    const h = hydratePhotos(data, (id) => urls[id]);
    expect(h.heroImage).toBe("https://x/a.jpg");
    expect(h.groom.photo).toBe("https://x/b.jpg");
    expect(h.gallery).toEqual([{ url: "https://x/a.jpg" }]);
  });

  it("leaves non-reference values alone", () => {
    expect(hydratePhotos({ ...sampleWedding, heroImage: null }, () => "x").heroImage).toBeNull();
  });
});
