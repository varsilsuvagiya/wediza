import { previewMusicUrl } from "@/features/site/media";
import "server-only";
import type { ProjectDetail } from "@/features/projects/queries";
import { blessingText, siteContentSchema, type SiteContent } from "@/features/site/schema";
import { BIRTH_OCCASION, BUSINESS_OCCASION } from "@/lib/occasions";
import { signedUrls } from "@/lib/storage";
import { toE164 } from "@/lib/phone";
import type { L10n, WeddingData } from "./engine/types";
import { kankotriContentOf } from "./kankotri/traditional/content";

type FormContent = {
  kankotri?: unknown;
  families?: { bride_parents?: string | null; groom_parents?: string | null };
  contact?: { person?: string | null; phone?: string | null };
  venue?: { name?: string | null; address?: string | null; maps_url?: string | null; time?: string | null };
  message?: string | null;
  business?: BusinessAnswers | null;
  birth?: { gender?: string | null; weight?: string | null; length?: string | null; grandparents?: string | null } | null;
  site?: unknown;
};

/** Business details from the customer form, before the admin saves the site content. */
type BusinessAnswers = Partial<Record<"category" | "tagline" | "owner" | "chief_guest" | "inauguration" | "offer" | "website" | "social", string | null>>;

/** Starting value of the site's business details: the customer's answers and the logo they sent. */
export function businessFromForm(p: Pick<ProjectDetail, "content" | "uploads">): NonNullable<SiteContent["business"]> {
  const b = (p.content as FormContent | null)?.business ?? {};
  return {
    category: l(b.category), tagline: l(b.tagline), owner: l(b.owner), chief_guest: l(b.chief_guest), inauguration: l(b.inauguration), offer: l(b.offer),
    website: b.website ?? "", socials: b.social ? [b.social] : [],
    logo_upload_id: p.uploads.find((u) => u.bucket === "customer-private" && u.kind === "custom")?.id ?? null,
  };
}

/** Starting value of the birth details: the customer's answers. */
export function birthFromForm(p: Pick<ProjectDetail, "content">): NonNullable<SiteContent["birth"]> {
  const c = (p.content ?? {}) as FormContent;
  const g = c.birth?.gender;
  return { gender: g === "boy" || g === "girl" ? g : null, time: c.venue?.time ?? "", weight: l(c.birth?.weight), length: l(c.birth?.length) };
}

/** Grandparents named in the birth form, until the admin saves the site content. */
export const grandparentsFromForm = (p: Pick<ProjectDetail, "content">): L10n => l(((p.content ?? {}) as FormContent).birth?.grandparents);

const l = (s: string | null | undefined): L10n => (s ? { en: s } : {});
const merge = (fallback: L10n, override: L10n | undefined): L10n => ({ ...fallback, ...(override ?? {}) });

/** Saved site content, or null if none / invalid. */
export function siteContentOf(p: ProjectDetail): SiteContent | null {
  const parsed = siteContentSchema.safeParse((p.content as FormContent)?.site);
  return parsed.success ? parsed.data : null;
}

/** Only a grand opening has business details; every other occasion gets none. */
const businessOf = (p: ProjectDetail, site: SiteContent | null) => (p.occasion === BUSINESS_OCCASION ? (site ? site.business : businessFromForm(p)) : undefined);

/** Only a birth announcement has birth details. */
const birthOf = (p: ProjectDetail, site: SiteContent | null) => (p.occasion === BIRTH_OCCASION ? (site ? site.birth ?? {} : birthFromForm(p)) : undefined);

/** Upload ids used by the site, in display roles. Falls back to upload order when not chosen. */
export function photoPlan(p: ProjectDetail, site: SiteContent | null) {
  const photos = p.uploads.filter((u) => u.bucket === "customer-private" && ["couple", "gallery", "family", "event", "custom"].includes(u.kind));
  const ids = new Set(photos.map((u) => u.id));
  const pick = (id: string | null | undefined) => (id && ids.has(id) ? id : null);
  const business = businessOf(p, site);
  const couple = photos.filter((u) => u.kind === "couple").map((u) => u.id);
  // Photos used by event cards and story milestones (also copied to public storage on publish).
  const extra = [
    ...p.events.map((e) => pick(e.image_upload_id)),
    ...(site?.story_milestones ?? []).flatMap((m) => m.photo_ids.map((id) => pick(id))),
  ].filter((x): x is string => !!x);
  return {
    extra,
    hero: pick(site?.hero_upload_id) ?? (site ? null : couple[0] ?? null),
    bride: pick(site?.bride_photo_id),
    groom: pick(site?.groom_photo_id),
    logo: pick(business?.logo_upload_id),
    gallery: site ? site.gallery_upload_ids.filter((id) => ids.has(id)) : couple,
  };
}

/**
 * Build renderer input from a project.
 * `photoUrl` maps an upload id to a displayable URL (signed for previews, public for published sites).
 */
export function buildWeddingData(p: ProjectDetail, photoUrl: (uploadId: string | null) => string | null, musicUrl: string | null): WeddingData {
  const c = (p.content ?? {}) as FormContent;
  const site = siteContentOf(p);
  const plan = photoPlan(p, site);
  const business = businessOf(p, site);
  const birth = birthOf(p, site);
  const photos_ = new Set(p.uploads.filter((u) => u.bucket === "customer-private").map((u) => u.id));

  return {
    bride: { name: merge(l(p.bride_name), site?.names.bride), parents: merge(l(c.families?.bride_parents), site?.parents.bride), photo: photoUrl(plan.bride) },
    groom: { name: merge(l(p.groom_name), site?.names.groom), parents: merge(l(c.families?.groom_parents), site?.parents.groom), photo: photoUrl(plan.groom) },
    date: p.wedding_date,
    city: merge(l(p.city), site?.city),
    heroImage: photoUrl(plan.hero),
    welcome: site && Object.keys(site.welcome).length ? site.welcome : l(c.message),
    story: site?.story ?? {},
    invitation: site?.invitation ?? {},
    blessing: site ? blessingText(site) : null,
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
      image: photoUrl(e.image_upload_id && photos_.has(e.image_upload_id) ? e.image_upload_id : null),
      tagline: e.details?.tagline ?? {},
      program: e.details?.program ?? [],
      colors: e.details?.colors ?? [],
    })),
    venue: c.venue?.name || c.venue?.address || c.venue?.maps_url ? { name: c.venue.name ?? null, address: c.venue.address ?? null, mapsUrl: c.venue.maps_url ?? null } : null,
    gallery: plan.gallery
      .map((id) => ({ url: photoUrl(id), caption: site?.photo_captions?.[id] }))
      .filter((g): g is { url: string; caption: string | undefined } => !!g.url)
      .map((g) => (g.caption ? { url: g.url, alt: g.caption } : { url: g.url })),
    families: site?.families ?? [],
    contacts: site ? site.contacts : c.contact?.phone && c.contact.person && toE164(c.contact.phone) ? [{ name: c.contact.person, phone: toE164(c.contact.phone)! }] : [],
    music: musicUrl ? { url: musicUrl, title: site?.music_title } : null,
    rsvp: { enabled: site?.rsvp_enabled ?? true, deadline: site?.rsvp_deadline ?? null },
    hashtag: site?.hashtag || null,
    storyMilestones: (site?.story_milestones ?? []).map((m) => ({
      label: m.label,
      title: m.title,
      text: m.text,
      photos: m.photo_ids.filter((id) => photos_.has(id)).map((id) => photoUrl(id)).filter((u): u is string => !!u),
    })),
    rituals: (site?.rituals ?? []).map((r) => ({ title: r.title, native: r.native || null, text: r.text })),
    travel: site?.travel ?? [],
    closing: site?.closing ?? {},
    blessedBy: site?.blessed_by ?? {},
    grandparents: site?.grandparents ?? (birth && !site ? grandparentsFromForm(p) : {}),
    ...(birth && { birth: { gender: birth.gender, time: birth.time || null, weight: birth.weight, length: birth.length, photoPosition: birth.photo_position } }),
    ...(business && {
      business: {
        category: business.category, tagline: business.tagline, owner: business.owner, chiefGuest: business.chief_guest, inauguration: business.inauguration,
        offer: business.offer, logo: photoUrl(plan.logo), website: business.website || null, socials: business.socials ?? [],
      },
    }),
    kankotri: kankotriContentOf(c.kankotri),
    photoTreatment:
      site?.photo_treatment || site?.photo_treatments
        ? {
            default: site.photo_treatment ?? "original",
            byUrl: Object.fromEntries(
              Object.entries(site.photo_treatments ?? {})
                .map(([id, t]) => [photoUrl(id), t] as const)
                .filter(([u]) => !!u),
            ),
          }
        : undefined,
  };
}

/** Preview data: private photos via short-lived signed URLs. */
export async function previewWeddingData(p: ProjectDetail): Promise<WeddingData> {
  const byId = new Map(p.uploads.map((u) => [u.id, u]));
  const urls = await signedUrls("customer-private", p.uploads.filter((u) => u.bucket === "customer-private").map((u) => u.path), 3600);
  const site = siteContentOf(p);
  return buildWeddingData(
    p,
    (id) => (id ? (urls.get(byId.get(id)?.path ?? "") ?? null) : null),
    site?.music_path ? await previewMusicUrl(site.music_path) : null,
  );
}
