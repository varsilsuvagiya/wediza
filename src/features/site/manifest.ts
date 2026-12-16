import "server-only";
import { parseManifest, type Manifest } from "../../../workers/media/src/core";
import { downloadObject, headObject, removeObjects, uploadObject } from "@/lib/storage";

/**
 * The manifest is the switch for a wedding's published media: `state/<slug>.json` in the private published bucket.
 * The Worker (and the /media fallback) read it on every request. Publishing writes it LAST; unpublishing deletes it FIRST.
 */
const pathOf = (slug: string) => `${slug}.json`;

export async function writeManifest(m: Manifest): Promise<void> {
  await uploadObject("state", pathOf(m.slug), Buffer.from(JSON.stringify(m)), { contentType: "application/json", cacheControl: "no-store" });
}

/** Throws if storage fails; resolves even when there is no manifest (nothing to delete). */
export async function deleteManifest(slug: string): Promise<void> {
  await removeObjects("state", [pathOf(slug)]);
}

/** The validated manifest of a slug, or null when there is none (or it is damaged). */
export async function readManifest(slug: string): Promise<Manifest | null> {
  if (!(await headObject("state", pathOf(slug)))) return null;
  try {
    return parseManifest(JSON.parse((await downloadObject("state", pathOf(slug))).toString("utf8")), slug);
  } catch {
    return null;
  }
}

/** Change (or remove) the hosting-term end of an existing manifest without touching its assets. No-op when not published. */
export async function setManifestExpiry(slug: string, expiresAtMs: number | null): Promise<boolean> {
  const m = await readManifest(slug);
  if (!m) return false;
  const next: Manifest = { ...m };
  if (expiresAtMs === null) delete next.expiresAt;
  else next.expiresAt = Math.floor(expiresAtMs / 1000);
  await writeManifest(next);
  return true;
}
