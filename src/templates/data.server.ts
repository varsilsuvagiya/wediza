import "server-only";
import type { ProjectDetail } from "@/features/projects/queries";
import { signedUrls } from "@/lib/storage";
import { createServiceClient } from "@/lib/db/service";
import type { L10n, WeddingData } from "./engine/types";

type Content = {
  families?: { bride_parents?: string | null; groom_parents?: string | null };
  contact?: { person?: string | null; phone?: string | null };
  venue?: { name?: string | null; address?: string | null; maps_url?: string | null };
  message?: string | null;
  site?: { welcome?: L10n; story?: L10n; invitation?: L10n; blessing?: string | null; rsvp_deadline?: string | null; rsvp_enabled?: boolean };
};

const l = (s: string | null | undefined): L10n => (s ? { en: s } : {});

/**
 * Build renderer input from a project. Photos come from the private bucket via signed URLs
 * (preview) or from the public bucket (published sites, Phase 7).
 */
export async function weddingDataFromProject(p: ProjectDetail, { photoSource }: { photoSource: "signed" | "public" }): Promise<WeddingData> {
  const c = (p.content ?? {}) as Content;
  const photos = p.uploads.filter((u) => ["couple", "gallery"].includes(u.kind));
  let urls = new Map<string, string>();
  if (photoSource === "signed") {
    urls = await signedUrls("customer-private", photos.filter((u) => u.bucket === "customer-private").map((u) => u.path), 3600);
  } else {
    const storage = createServiceClient().storage.from("wedding-public");
    for (const u of photos.filter((x) => x.bucket === "wedding-public")) urls.set(u.path, storage.getPublicUrl(u.path).data.publicUrl);
  }
  const gallery = photos.map((u) => urls.get(u.path)).filter((x): x is string => !!x);

  return {
    bride: { name: l(p.bride_name), parents: l(c.families?.bride_parents) },
    groom: { name: l(p.groom_name), parents: l(c.families?.groom_parents) },
    date: p.wedding_date,
    city: l(p.city),
    heroImage: gallery[0] ?? null,
    welcome: c.site?.welcome ?? l(c.message),
    story: c.site?.story ?? {},
    invitation: c.site?.invitation ?? {},
    blessing: c.site?.blessing ?? null,
    events: p.events.map((e) => ({
      id: e.id,
      kind: e.kind,
      name: e.name,
      startsAt: e.starts_at,
      endsAt: e.ends_at,
      venue: e.venue_name,
      address: e.address,
      mapsUrl: e.maps_url,
      dressCode: e.dress_code,
      description: e.description ?? {},
    })),
    venue: c.venue?.name || c.venue?.address ? { name: c.venue.name ?? null, address: c.venue.address ?? null, mapsUrl: c.venue.maps_url ?? null } : null,
    gallery: gallery.map((url) => ({ url })),
    families: [],
    contacts: c.contact?.phone && c.contact.person ? [{ name: c.contact.person, phone: c.contact.phone }] : [],
    music: null,
    rsvp: { enabled: c.site?.rsvp_enabled ?? true, deadline: c.site?.rsvp_deadline ?? null },
  };
}
