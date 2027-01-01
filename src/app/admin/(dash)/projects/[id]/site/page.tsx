import { SignedLinkRefresher } from "@/components/signed-link-refresher";
import { isR2 } from "@/lib/storage-layout";
import { previewMusicUrl } from "@/features/site/media";
import { listMusicTracks } from "@/features/site/music-library";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { ProjectHeader } from "@/components/admin/project-header";
import { sql } from "@/lib/db/sql";
import { getProject } from "@/features/projects/queries";
import { birthFromForm, businessFromForm, grandparentsFromForm, siteContentOf } from "@/templates/data.server";
import type { SiteContentInput } from "@/features/site/schema";
import { signedUrls } from "@/lib/storage";
import { formatDate } from "@/lib/format";
import { BIRTH_OCCASION, BUSINESS_OCCASION } from "@/lib/occasions";
import { weddingSlug } from "@/lib/slug";
import { toE164 } from "@/lib/phone";
import { site as siteConfig } from "@/lib/site";
import { AdminPage, Card } from "@/components/admin/ui";
import { ContentEditor } from "./content-editor";
import { PublishPanel } from "./publish-panel";

export const metadata: Metadata = { title: "Website" };

/** Publishing builds a display copy of every photo; allow the longest a function may run. */
export const maxDuration = 60;

export default async function SitePage({ params }: PageProps<"/admin/projects/[id]/site">) {
  await requireAdmin();
  const { id } = await params;
  if (!z.string().uuid().safeParse(id).success) notFound();

  // getProject runs in parallel with the queries that only need the id.
  const [project, [[pub], rsvps, [{ designs }]]] = await Promise.all([
    getProject(id),
    Promise.all([
      sql<{ slug: string | null; visibility: "public" | "unlisted" | "password"; published_at: string | null; expires_at: string | null; password_hash: string | null }[]>`
        select slug, visibility, published_at, expires_at, password_hash from weddings where id = ${id}`,
      sql<{ id: string; guest_name: string; phone: string | null; guests_count: number; status: string; event_ids: string[]; message: string | null; created_at: string }[]>`
        select id, guest_name, phone, guests_count, status, event_ids, message, created_at from rsvps where wedding_id = ${id} order by created_at desc limit 500`,
      sql<{ designs: number }[]>`select count(*)::int as designs from customization_configs where wedding_id = ${id}`,
    ]),
  ]);
  if (!project) notFound();

  const photos = project.uploads.filter((u) => u.bucket === "customer-private");
  const urls = await signedUrls("customer-private", photos.map((u) => u.path), 1800);
  const c = (project.content ?? {}) as { families?: { bride_parents?: string; groom_parents?: string }; contact?: { person?: string; phone?: string }; message?: string };

  const saved = siteContentOf(project);
  const business = project.occasion === BUSINESS_OCCASION;
  const birth = project.occasion === BIRTH_OCCASION;
  const initial: SiteContentInput = saved ?? {
    names: { bride: { en: project.bride_name ?? "" }, groom: { en: project.groom_name ?? "" } },
    parents: { bride: { en: c.families?.bride_parents ?? "" }, groom: { en: c.families?.groom_parents ?? "" } },
    city: { en: project.city ?? "" },
    welcome: { en: c.message ?? "" },
    story: {},
    invitation: {},
    blessing: business || birth ? "none" : "ganesh",
    families: [],
    contacts: c.contact?.person && c.contact.phone && toE164(c.contact.phone) ? [{ name: c.contact.person, phone: toE164(c.contact.phone)!, role: {} }] : [],
    rsvp_enabled: true,
    rsvp_deadline: null,
    hero_upload_id: photos.find((u) => u.kind === "couple")?.id ?? null,
    bride_photo_id: null,
    groom_photo_id: null,
    gallery_upload_ids: photos.filter((u) => u.kind === "couple").map((u) => u.id),
    music_path: null,
    ...(business && { business: businessFromForm(project) }),
    ...(birth && { birth: birthFromForm(project), grandparents: grandparentsFromForm(project) }),
  };

  const attending = (rsvps ?? []).filter((r) => r.status === "attending");
  const headcount = attending.reduce((n, r) => n + r.guests_count, 0);
  const eventName = new Map(project.events.map((e) => [e.id, e.name.en]));

  return (
    <AdminPage wide>
      {isR2() && <SignedLinkRefresher endpoint={`/api/admin/links?wedding=${id}`} />}
      <ProjectHeader project={project} active="site" />
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px] 2xl:grid-cols-[minmax(0,1fr)_440px]">
        <ContentEditor
          weddingId={id}
          business={business} birth={birth}
          initial={initial}
          languages={project.languages}
          photos={photos.map((u) => ({ id: u.id, kind: u.kind, url: urls.get(u.path) ?? null }))}
          musicUrl={initial.music_path ? await previewMusicUrl(initial.music_path) : null}
          library={await listMusicTracks()}
        />
        <aside className="space-y-6">
          <PublishPanel
            weddingId={id}
            hasDesign={(designs ?? 0) > 0}
            initialSlug={pub?.slug ?? weddingSlug((birth ? c.families?.groom_parents : project.groom_name) ?? "", project.bride_name ?? "", project.occasion)}
            visibility={pub?.visibility ?? "unlisted"}
            hasPassword={!!pub?.password_hash}
            publishedAt={pub?.published_at ?? null}
            expiresAt={pub?.expires_at ?? null}
            siteUrl={siteConfig.url}
          />
          <Card title={`RSVPs (${rsvps?.length ?? 0})`}>
            {!rsvps?.length ? (
              <p className="px-5 py-8 text-center text-sm text-fg-subtle">No replies yet.</p>
            ) : (
              <>
                <p className="px-5 pt-4 text-sm">
                  <strong>{headcount}</strong> guests attending · {(rsvps.length - attending.length)} declined
                </p>
                <ul className="max-h-[480px] divide-y divide-line overflow-y-auto">
                  {rsvps.map((r) => (
                    <li key={r.id} className="px-5 py-3 text-sm">
                      <p className="flex justify-between gap-2">
                        <span className="font-medium">{r.guest_name}</span>
                        <span className={r.status === "attending" ? "text-success" : "text-fg-subtle"}>{r.status === "attending" ? `+${r.guests_count}` : "Declined"}</span>
                      </p>
                      <p className="text-xs text-fg-subtle">
                        {[r.phone, (r.event_ids as string[]).map((e) => eventName.get(e)).filter(Boolean).join(", "), formatDate(r.created_at)].filter(Boolean).join(" · ")}
                      </p>
                      {r.message && <p className="mt-1 text-fg-muted">“{r.message}”</p>}
                    </li>
                  ))}
                </ul>
              </>
            )}
          </Card>
        </aside>
      </div>
    </AdminPage>
  );
}

/** Blocking on purpose: fresh admin data per request, no route skeleton (see (dash)/layout.tsx). */
export const instant = false;
