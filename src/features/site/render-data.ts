import "server-only";
import { log } from "@/lib/log";
import { mediaUrl } from "@/lib/media-url";
import { hydratePhotos } from "@/features/previews/photos";
import type { WeddingData } from "@/templates/engine/types";
import { signMediaToken } from "../../../workers/media/src/core";
import type { PublishedSite } from "./published";

/** Token lifetime for password-protected sites: long enough for a guest to keep the page open all day. */
const TOKEN_SECONDS = 12 * 3600;

/**
 * The data a published site renders with. A v1 snapshot already holds its URLs. A v2 snapshot holds `upload:<id>` references,
 * turned into media URLs here (the Worker, or the /media fallback), only for the assets that were published. A password-protected
 * site gets short-lived tokens; without a signing secret it shows no media at all (fails closed).
 */
export async function siteDataForRender(site: PublishedSite): Promise<WeddingData> {
  const { snapshot } = site;
  if (snapshot.v !== 2) return snapshot.data;
  const allowed = new Set(snapshot.assets ?? []);
  let token: string | null = null;
  if (site.visibility === "password") {
    const secret = process.env.MEDIA_SIGNING_SECRET;
    if (!secret) {
      log.error("site.media_secret_missing", { entity: { type: "weddings", id: site.id } });
      return hydratePhotos(snapshot.data, () => undefined);
    }
    token = await signMediaToken(secret, site.slug, Math.floor(Date.now() / 1000) + TOKEN_SECONDS);
  }
  return hydratePhotos(snapshot.data, (id) => (allowed.has(id) ? mediaUrl(site.slug, id, token) : undefined));
}
