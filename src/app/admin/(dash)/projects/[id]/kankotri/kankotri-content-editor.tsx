"use client";

import { useEffect, useMemo, useState, useTransition, type ChangeEvent, type ReactNode } from "react";
import { CheckCircle2, Eye, Plus, Trash2, Undo2 } from "lucide-react";
import { saveKankotriContent } from "@/features/kankotri/actions";
import { DEITIES, EVENT_ICONS, type KankotriContent } from "@/templates/kankotri/traditional/content";
import { DEITY_LABELS, EVENT_ICON_LABELS } from "@/templates/kankotri/traditional/icons";
import { mapUrlFor, safeHttpsUrl, samePlace, type Place } from "@/templates/kankotri/traditional/maps";
import { Badge, Button, Card, inputClass, labelClass, Notice, selectClass, textareaClass } from "@/components/admin/ui";
import { Tip, toast, useConfirm } from "@/components/admin/overlays";
import { useUnsavedChanges } from "@/components/admin/unsaved-guard";
import { JumpLink } from "@/components/admin/jump-link";
import { cn } from "@/lib/utils";

export type Lang = "en" | "gu" | "hi";
type L10n = Partial<Record<Lang, string>>;
const LANGS: Lang[] = ["gu", "hi", "en"];
const langNames: Record<Lang, string> = { gu: "Gujarati", hi: "Hindi", en: "English" };

/** What prints when a field is left empty, per language (shown as placeholders). */
export type KankotriDefaults = Record<
  Lang,
  { invocation: string; coverTitle: string; coupleLine: string; invitationTitle: string; lead: string; connector: string; after: string; inviterTitle: string; inviterText: string; eventsTitle: string; venueTitle: string; venueText: string; tithis: Record<string, string>; closingTitle: string; closingText: string }
>;

export type KankotriContentEditorProps = {
  weddingId: string;
  initial: KankotriContent;
  defaults: KankotriDefaults;
  events: { id: string; name: string; when: string; autoIcon: string; place: Place }[];
  /** The project's main venue (name, address, map link) for the location preview. */
  venue: Place | null;
  days: string[];
  /** The project's photos (hero, gallery, family portraits) to pick from. */
  photos: { url: string; label: string }[];
};

const jumps = [
  { id: "k-card", label: "Card" },
  { id: "k-deity", label: "Deity" },
  { id: "k-photos", label: "Photos" },
  { id: "k-gallery", label: "Photo page" },
  { id: "k-sajode", label: "Sajode" },
  { id: "k-cover", label: "Cover" },
  { id: "k-invitation", label: "Invitation" },
  { id: "k-functions", label: "Functions" },
  { id: "k-family", label: "Family" },
  { id: "k-closing", label: "Closing" },
  { id: "k-map", label: "Map" },
  { id: "k-extra", label: "Extra pages" },
] as const;

/** Controlled by the workspace: it owns the language (shared with the preview) and is told about saves and unsaved state. */
export function KankotriContentEditor({
  weddingId,
  initial,
  defaults,
  events,
  days,
  photos,
  venue,
  lang,
  onLangChange,
  onSaved,
  onDirtyChange,
  onOpenPreview,
}: KankotriContentEditorProps & { lang: Lang; onLangChange: (l: Lang) => void; onSaved: () => void; onDirtyChange: (dirty: boolean) => void; onOpenPreview: () => void }) {
  const confirm = useConfirm();
  const [c, setC] = useState<KankotriContent>(initial);
  // The last saved state. Discard restores exactly this; it moves forward only after a successful save.
  const [saved, setSaved] = useState<KankotriContent>(() => structuredClone(initial));
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const d = defaults[lang];
  const dirty = useMemo(() => JSON.stringify(c) !== JSON.stringify(saved), [c, saved]);
  useUnsavedChanges(dirty, "Your Kankotri text changes have not been saved and will be lost.");
  useEffect(() => {
    onDirtyChange(dirty);
  }, [dirty, onDirtyChange]);

  const text = (value: L10n | undefined, onChange: (v: L10n) => void, opts: { rows?: number; placeholder?: string } = {}) => {
    const props = {
      lang,
      value: value?.[lang] ?? "",
      placeholder: opts.placeholder ?? "",
      onChange: (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => onChange({ ...value, [lang]: e.target.value }),
    };
    return opts.rows ? <textarea rows={opts.rows} className={textareaClass} {...props} /> : <input className={inputClass} {...props} />;
  };
  const patch = (fn: (x: KankotriContent) => KankotriContent) => setC((x) => fn(structuredClone(x)));

  const save = () => {
    if (pending || !dirty) return;
    start(async () => {
      let r: Awaited<ReturnType<typeof saveKankotriContent>>;
      try {
        r = await saveKankotriContent(weddingId, c);
      } catch {
        // Network failure or server crash: same as a refused save, edits stay.
        r = { error: "The server could not be reached. Check your connection and try again." };
      }
      if (r.error) {
        // Edits stay exactly as they are; nothing is reset on failure.
        setError(r.error);
        toast("Texts not saved", { type: "error", description: r.error });
        return;
      }
      setError(null);
      setSaved(structuredClone(c));
      toast("Kankotri texts saved", { description: "The preview is refreshing." });
      onSaved();
    });
  };

  const discard = async () => {
    if (!(await confirm({ title: "Discard unsaved changes?", description: "The texts go back to the last saved version.", confirmLabel: "Discard changes" }))) return;
    setC(structuredClone(saved));
    setError(null);
  };

  return (
    <div className="min-w-0">
      {/* Language (shared with the preview) and jump links. Same-page anchors never trigger the unsaved-changes guard. */}
      <div className="sticky top-14 z-10 -mx-1 mb-4 space-y-1 bg-canvas/90 px-1 py-2 backdrop-blur-md">
        <div className="flex items-center justify-between gap-2">
          <div className="flex min-w-0 gap-0.5 rounded-lg border border-line-strong bg-surface p-0.5" role="tablist" aria-label="Editing and preview language">
            {LANGS.map((l) => (
              <button
                key={l}
                type="button"
                role="tab"
                aria-selected={l === lang}
                onClick={() => onLangChange(l)}
                className={cn("h-7.5 rounded-md px-2.5 text-sm transition-colors sm:px-3", l === lang ? "bg-primary-soft font-medium text-primary" : "text-fg-muted hover:text-fg")}
              >
                {langNames[l]}
              </button>
            ))}
          </div>
          <Button variant="secondary" size="sm" className="lg:hidden" onClick={onOpenPreview} aria-label="Preview and PDF">
            <Eye aria-hidden /> Preview
          </Button>
        </div>
        <nav aria-label="Kankotri sections" className="-mx-1 flex items-center gap-0.5 overflow-x-auto px-1">
          {jumps.map((g) => (
            <JumpLink key={g.id} id={g.id} className="inline-flex h-7 shrink-0 items-center rounded-md px-2 text-[0.8rem] text-fg-muted transition-colors hover:bg-surface-3/70 hover:text-fg">
              {g.label}
            </JumpLink>
          ))}
        </nav>
      </div>
      <div className="mb-5">
        <Notice>Every text is per language. Leave a field empty to print the grey suggestion (written from the project&apos;s names, parents, functions and venue).</Notice>
      </div>

      <div className="space-y-5">

      <Card id="k-card" className="scroll-mt-44" title="Card">
        <div className="grid gap-4 p-5 sm:grid-cols-2">
          <Row label="Sent by the family of">
            <select value={c.side} onChange={(e) => patch((x) => ({ ...x, side: e.target.value as "bride" | "groom" }))} className={selectClass}>
              <option value="bride">The bride (bride named first)</option>
              <option value="groom">The groom (groom named first)</option>
            </select>
          </Row>
          <Row label="Guest name line">
            <label className="flex h-10 items-center gap-2 text-sm">
              <input type="checkbox" checked={c.guest_line} onChange={(e) => patch((x) => ({ ...x, guest_line: e.target.checked }))} className="size-4 accent-primary" />
              Print “વ્હાલા સ્નેહીશ્રી, ______” for writing the guest&apos;s name
            </label>
          </Row>
        </div>
      </Card>

      <Card id="k-deity" className="scroll-mt-44" title="Deity and title style">
        <div className="grid gap-4 p-5 sm:grid-cols-2">
          <Row label="Deity at the head of the pages" hint="Painted medallion, symbol, or your own image (kuldevi, Shrinathji …).">
            <select value={c.deity.kind} onChange={(e) => patch((x) => ((x.deity.kind = e.target.value as KankotriContent["deity"]["kind"]), x))} className={selectClass}>
              {DEITIES.map((k) => (
                <option key={k} value={k}>
                  {DEITY_LABELS[k]}
                </option>
              ))}
            </select>
          </Row>
          <Row label="Show it on">
            <label className="flex h-10 items-center gap-2 text-sm">
              <input type="checkbox" checked={c.deity.every_page} onChange={(e) => patch((x) => ((x.deity.every_page = e.target.checked), x))} className="size-4 accent-primary" />
              Every page (unchecked: the cover only)
            </label>
          </Row>
          {c.deity.kind === "custom" && (
            <Row label="Deity image" hint="Pick a project photo or paste an https:// link to the image.">
              <PhotoPicker value={c.deity.image} photos={photos} allowAuto={false} onChange={(v) => patch((x) => ((x.deity.image = v), x))} />
            </Row>
          )}
          <Row label="Title lettering" hint="Calligraphy: brush lettering for Gujarati and Hindi titles (English keeps the template's face).">
            <select value={c.title_style} onChange={(e) => patch((x) => ((x.title_style = e.target.value as "calligraphy" | "plain"), x))} className={selectClass}>
              <option value="calligraphy">Calligraphy (શુભ વિવાહ in brush lettering)</option>
              <option value="plain">The template&apos;s title font</option>
            </select>
          </Row>
        </div>
      </Card>

      <Card id="k-photos" className="scroll-mt-44" title="Photos">
        <div className="grid gap-4 p-5 sm:grid-cols-2">
          <Row label="Couple photo on the cover" hint="Automatic: the project's main photo.">
            <PhotoPicker value={c.photos.cover} photos={photos} onChange={(v) => patch((x) => ((x.photos.cover = v), x))} />
          </Row>
          <Row label="Family photo on the closing page" hint="Automatic: a family portrait, else a gallery photo.">
            <PhotoPicker value={c.photos.closing} photos={photos} onChange={(v) => patch((x) => ((x.photos.closing = v), x))} />
          </Row>
        </div>
      </Card>

      <Card id="k-gallery" className="scroll-mt-44" title="Photo page (અમારી યાદગાર પળો)">
        <div className="space-y-4 p-5">
          <p className="text-xs text-fg-subtle">Pick 1 to 6 photos of the couple, in the order they should print (click again to remove). No photos: the page is left out.</p>
          <GalleryPicker value={c.gallery.photos} photos={photos} onChange={(v) => patch((x) => ((x.gallery.photos = v), x))} />
          <Row label="Heading">{text(c.gallery.title, (v) => patch((x) => ((x.gallery.title = v), x)), { placeholder: lang === "gu" ? "અમારી યાદગાર પળો" : lang === "hi" ? "हमारे यादगार पल" : "Our Moments" })}</Row>
        </div>
      </Card>

      <Card id="k-sajode" className="scroll-mt-44" title="Sajode (two couples in one card)">
        <div className="space-y-4 p-5">
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={c.sajode.enabled} onChange={(e) => patch((x) => ((x.sajode.enabled = e.target.checked), x))} className="size-4 accent-primary" />
            This card invites to two weddings at the same ceremony
          </label>
          {c.sajode.enabled && (
            <>
              <p className="text-xs text-fg-subtle">The second couple. Names typed in one language print in every language until you type them in the others.</p>
              <div className="grid gap-4 sm:grid-cols-2">
                <Row label="Second groom">{text(c.sajode.groom.name, (v) => patch((x) => ((x.sajode.groom.name = v), x)))}</Row>
                <Row label="Second bride">{text(c.sajode.bride.name, (v) => patch((x) => ((x.sajode.bride.name = v), x)))}</Row>
                <Row label="Second groom's parents (and town)">{text(c.sajode.groom.parents, (v) => patch((x) => ((x.sajode.groom.parents = v), x)), { rows: 2 })}</Row>
                <Row label="Second bride's parents (and town)">{text(c.sajode.bride.parents, (v) => patch((x) => ((x.sajode.bride.parents = v), x)), { rows: 2 })}</Row>
              </div>
              <Row label="Paragraph under the second couple" hint="Empty: written from the other family's parents.">
                {text(c.sajode.after, (v) => patch((x) => ((x.sajode.after = v), x)), { rows: 3 })}
              </Row>
            </>
          )}
        </div>
      </Card>

      <Card id="k-cover" className="scroll-mt-44" title="Cover">
        <div className="space-y-4 p-5">
          <Row label="Invocation lines (top of the cover)" hint="e.g. ॥ શ્રી ગણેશાય નમઃ ॥, ॥ શ્રીનાથજી બાવા સત્ય છે ॥, the kuldevi">
            <div className="space-y-2">
              {c.invocations.map((v, i) => (
                <div key={i} className="flex gap-2">
                  {text(v, (nv) => patch((x) => ((x.invocations[i] = nv), x)), { placeholder: i === 0 ? d.invocation : "" })}
                  <IconButton label="Remove line" onClick={() => patch((x) => ((x.invocations = x.invocations.filter((_, j) => j !== i)), x))} />
                </div>
              ))}
              {c.invocations.length < 4 && <AddButton onClick={() => patch((x) => ((x.invocations = [...x.invocations, {}]), x))}>Add invocation line</AddButton>}
              {c.invocations.length === 0 && <p className="text-xs text-fg-subtle">None set: prints “{d.invocation}”.</p>}
            </div>
          </Row>
          <div className="grid gap-4 sm:grid-cols-2">
            <Row label="Title">{text(c.cover_title, (v) => patch((x) => ({ ...x, cover_title: v })), { placeholder: d.coverTitle })}</Row>
            <Row label="Couple line">{text(c.couple_line, (v) => patch((x) => ({ ...x, couple_line: v })), { placeholder: d.coupleLine })}</Row>
          </div>
        </div>
      </Card>

      <Card id="k-invitation" className="scroll-mt-44" title="Invitation (વિવાહ સંસ્કાર)">
        <div className="space-y-4 p-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <Row label="Invocation">{text(c.invitation.invocation, (v) => patch((x) => ((x.invitation.invocation = v), x)), { placeholder: "Second cover line, or the first" })}</Row>
            <Row label="Title">{text(c.invitation.title, (v) => patch((x) => ((x.invitation.title = v), x)), { placeholder: d.invitationTitle })}</Row>
          </div>
          <Row label="Opening paragraph (up to the first name)" hint="Kuldevi, the inviting parents' full names.">
            {text(c.invitation.lead, (v) => patch((x) => ((x.invitation.lead = v), x)), { rows: 3, placeholder: d.lead })}
          </Row>
          <div className="grid gap-4 sm:grid-cols-3">
            <Row label="Bride prefix">{text(c.invitation.bride_prefix, (v) => patch((x) => ((x.invitation.bride_prefix = v), x)), { placeholder: lang === "en" ? "" : "ચિ." })}</Row>
            <Row label="Between the names">{text(c.invitation.connector, (v) => patch((x) => ((x.invitation.connector = v), x)), { placeholder: d.connector })}</Row>
            <Row label="Groom prefix">{text(c.invitation.groom_prefix, (v) => patch((x) => ((x.invitation.groom_prefix = v), x)), { placeholder: lang === "en" ? "" : "ચિ." })}</Row>
          </div>
          <Row label="Paragraph after the second name" hint="Native place (… નિવાસી), the other parents, the request to come.">
            {text(c.invitation.after, (v) => patch((x) => ((x.invitation.after = v), x)), { rows: 3, placeholder: d.after })}
          </Row>
          <div className="grid gap-4 sm:grid-cols-2">
            <Row label="Inviter heading">{text(c.inviter.title, (v) => patch((x) => ((x.inviter.title = v), x)), { placeholder: d.inviterTitle })}</Row>
            <Row label="Inviter (family, town)">{text(c.inviter.text, (v) => patch((x) => ((x.inviter.text = v), x)), { rows: 2, placeholder: d.inviterText })}</Row>
          </div>
        </div>
      </Card>

      <Card id="k-functions" className="scroll-mt-44" title="Functions (અનેરા ઉત્સવો)">
        <div className="space-y-4 p-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <Row label="Invocation">{text(c.events.invocation, (v) => patch((x) => ((x.events.invocation = v), x)), { placeholder: d.invocation })}</Row>
            <Row label="Title">{text(c.events.title, (v) => patch((x) => ((x.events.title = v), x)), { placeholder: d.eventsTitle })}</Row>
          </div>
          {days.length > 0 && (
            <Row label="Tithi of each day" hint="Calculated (Vikram Samvat, sunrise in Ahmedabad). Type your panchang's wording to replace it.">
              <div className="space-y-2">
                {days.map((ymd) => (
                  <div key={ymd} className="grid items-center gap-2 sm:grid-cols-[110px_1fr]">
                    <span className="text-sm text-fg-muted">{ymd}</span>
                    {text(c.tithis[ymd], (v) => patch((x) => ((x.tithis[ymd] = v), x)), { placeholder: d.tithis[ymd] ?? "" })}
                  </div>
                ))}
              </div>
            </Row>
          )}
          {events.length > 0 && (
            <Row label="Place word after the time" hint="Optional, e.g. “સમાજે”, “નિવાસસ્થાને”.">
              <div className="space-y-2">
                {events.map((e) => (
                  <div key={e.id} className="grid items-center gap-2 sm:grid-cols-[220px_1fr]">
                    <span className="truncate text-sm text-fg-muted">{e.name} · {e.when}</span>
                    {text(c.events.notes[e.id], (v) => patch((x) => ((x.events.notes[e.id] = v), x)))}
                  </div>
                ))}
              </div>
            </Row>
          )}
          {events.length > 0 && (
            <Row label="Icon beside each function" hint="Automatic: chosen from the function's name (મંડપ → mandap, ભોજન → thali, જાન → horse …).">
              <div className="space-y-2">
                {events.map((e) => (
                  <div key={e.id} className="grid items-center gap-2 sm:grid-cols-[220px_1fr]">
                    <span className="truncate text-sm text-fg-muted">{e.name}</span>
                    <select
                      value={c.events.icons[e.id] ?? ""}
                      onChange={(ev) =>
                        patch((x) => {
                          const v = ev.target.value as KankotriContent["events"]["icons"][string] | "";
                          if (v) x.events.icons[e.id] = v;
                          else delete x.events.icons[e.id];
                          return x;
                        })
                      }
                      className={selectClass}
                    >
                      <option value="">Automatic ({EVENT_ICON_LABELS[e.autoIcon as keyof typeof EVENT_ICON_LABELS] ?? e.autoIcon})</option>
                      {EVENT_ICONS.map((k) => (
                        <option key={k} value={k}>
                          {EVENT_ICON_LABELS[k]}
                        </option>
                      ))}
                    </select>
                  </div>
                ))}
              </div>
            </Row>
          )}
          <div className="grid gap-4 sm:grid-cols-2">
            <Row label="Venue heading">{text(c.events.venue_title, (v) => patch((x) => ((x.events.venue_title = v), x)), { placeholder: d.venueTitle })}</Row>
            <Row label="Venue (name, address)">{text(c.events.venue_text, (v) => patch((x) => ((x.events.venue_text = v), x)), { rows: 3, placeholder: d.venueText })}</Row>
          </div>
        </div>
      </Card>

      <Card id="k-family" className="scroll-mt-44" title="Family lists">
        <div className="space-y-4 p-5">
          <Row label="Invocation (kuldevi)">{text(c.family.invocation, (v) => patch((x) => ((x.family.invocation = v), x)), { placeholder: "e.g. આઈશ્રી ખોડિયાર માં" })}</Row>
          <p className="text-xs text-fg-subtle">One name per line. Put “ | ” between two names to print them side by side (husband | wife). No sections: the website&apos;s family groups are printed.</p>
          {c.family.sections.map((s, i) => (
            <div key={i} className="space-y-2 rounded-lg border border-line p-3">
              <div className="flex gap-2">
                {text(s.title, (v) => patch((x) => ((x.family.sections[i].title = v), x)), { placeholder: "e.g. સ્વાગતાભિલાષી, મોંઘેરા મહેમાન, લી. સ્નેહાધિન, રૂડુ મોસાળ" })}
                <IconButton label="Remove section" onClick={() => patch((x) => ((x.family.sections = x.family.sections.filter((_, j) => j !== i)), x))} />
              </div>
              {text(s.members, (v) => patch((x) => ((x.family.sections[i].members = v), x)), { rows: 5 })}
            </div>
          ))}
          {c.family.sections.length < 10 && <AddButton onClick={() => patch((x) => ((x.family.sections = [...x.family.sections, { title: {}, members: {} }]), x))}>Add section</AddButton>}
        </div>
      </Card>

      <Card id="k-closing" className="scroll-mt-44" title="Closing page (આપની પ્રતિક્ષામાં)">
        <div className="space-y-4 p-5">
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={c.closing.enabled} onChange={(e) => patch((x) => ((x.closing.enabled = e.target.checked), x))} className="size-4 accent-primary" />
            Print the closing page (family photo, the family&apos;s name and the OK-reply request)
          </label>
          {c.closing.enabled && (
            <div className="grid gap-4 sm:grid-cols-2">
              <Row label="Heading">{text(c.closing.title, (v) => patch((x) => ((x.closing.title = v), x)), { placeholder: d.closingTitle })}</Row>
              <Row label="Text" hint="A line with only “OK” prints large.">
                {text(c.closing.text, (v) => patch((x) => ((x.closing.text = v), x)), { rows: 4, placeholder: d.closingText })}
              </Row>
            </div>
          )}
        </div>
      </Card>

      <Card id="k-map" className="scroll-mt-44" title="Map and location">
        <div className="space-y-4 p-5">
          {(() => {
            const override = c.maps.venue_url.trim();
            const bad = override !== "" && !safeHttpsUrl(override);
            const link = mapUrlFor(venue, bad ? "" : override);
            const source = !bad && override ? "your link above" : safeHttpsUrl(venue?.mapsUrl) ? "the project's venue map link" : link ? "a Google Maps search for the venue's name and address (add the exact map link for a precise pin)" : "";
            return (
              <>
                <div className="grid gap-4 sm:grid-cols-3">
                  <Toggle checked={c.maps.venue_link} onChange={(v) => patch((x) => ((x.maps.venue_link = v), x))}>Clickable “click for location” link under the venue</Toggle>
                  <Toggle checked={c.maps.venue_qr} onChange={(v) => patch((x) => ((x.maps.venue_qr = v), x))}>QR code beside the venue (for printed copies)</Toggle>
                  <Toggle checked={c.maps.event_links} onChange={(v) => patch((x) => ((x.maps.event_links = v), x))}>Location link for functions held at another place</Toggle>
                </div>
                <Row label="Venue map link" hint="Paste the Google Maps share link (Share → Copy link, e.g. https://maps.app.goo.gl/…). Empty: the project's venue link, else a search.">
                  <input className={inputClass} value={c.maps.venue_url} placeholder={venue?.mapsUrl || "https://maps.app.goo.gl/…"} onChange={(e) => patch((x) => ((x.maps.venue_url = e.target.value), x))} />
                </Row>
                {bad ? (
                  <p className="text-sm text-danger">This is not an https:// link, so it is ignored. Copy the link from Google Maps → Share.</p>
                ) : link ? (
                  <p className="text-sm text-fg-muted">
                    The card links to {source}.{" "}
                    <a href={link} target="_blank" rel="noopener noreferrer" className="font-medium text-primary hover:underline">
                      Test the link ↗
                    </a>
                  </p>
                ) : (
                  <p className="text-sm text-warning">No venue location yet: add the venue&apos;s name and address in the project, or paste a map link above.</p>
                )}
                {(() => {
                  const away = events.filter((e) => (e.place.name || e.place.address || e.place.mapsUrl) && !samePlace(e.place, venue));
                  if (!away.length) return null;
                  return (
                    <div className="space-y-1 text-sm">
                      <p className="font-medium">Functions at another place</p>
                      {away.map((e) => {
                        const u = mapUrlFor(e.place);
                        return (
                          <p key={e.id} className="text-fg-muted">
                            {e.name} · {e.place.name || e.place.address}{" "}
                            {u && (
                              <a href={u} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">
                                test ↗
                              </a>
                            )}
                            {!safeHttpsUrl(e.place.mapsUrl) && <span className="text-xs text-fg-subtle"> (search; add its map link in the project for an exact pin)</span>}
                          </p>
                        );
                      })}
                    </div>
                  );
                })()}
              </>
            );
          })()}
        </div>
      </Card>

      <Card id="k-extra" className="scroll-mt-44" title="Extra pages">
        <div className="space-y-4 p-5">
          <p className="text-xs text-fg-subtle">For છોટીસી અભિલાષા, ફર્મ, અવસરનું આંગણું (address and phones), ક્ષમા યાચના, a poem… A page with one block prints its title large.</p>
          {c.pages.map((pg, i) => (
            <div key={i} className="space-y-3 rounded-lg border border-line p-3">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Page {i + 1}</span>
                <IconButton label="Remove page" onClick={() => patch((x) => ((x.pages = x.pages.filter((_, j) => j !== i)), x))} />
              </div>
              <Row label="Invocation">{text(pg.invocation, (v) => patch((x) => ((x.pages[i].invocation = v), x)))}</Row>
              {pg.blocks.map((b, j) => (
                <div key={j} className="space-y-2 border-l-2 border-line pl-3">
                  <div className="flex gap-2">
                    {text(b.title, (v) => patch((x) => ((x.pages[i].blocks[j].title = v), x)), { placeholder: "Heading" })}
                    <IconButton label="Remove block" onClick={() => patch((x) => ((x.pages[i].blocks = x.pages[i].blocks.filter((_, k) => k !== j)), x))} />
                  </div>
                  {text(b.text, (v) => patch((x) => ((x.pages[i].blocks[j].text = v), x)), { rows: 4 })}
                </div>
              ))}
              {pg.blocks.length < 6 && <AddButton onClick={() => patch((x) => ((x.pages[i].blocks = [...x.pages[i].blocks, { title: {}, text: {} }]), x))}>Add block</AddButton>}
            </div>
          ))}
          {c.pages.length < 5 && <AddButton onClick={() => patch((x) => ((x.pages = [...x.pages, { invocation: {}, blocks: [{ title: {}, text: {} }] }]), x))}>Add page</AddButton>}
        </div>
      </Card>
      </div>

      {/* Sticky save bar: state, discard, save. */}
      <div className="sticky bottom-3 z-10 mt-5 rounded-xl border border-line bg-surface/95 shadow-[0_8px_24px_-12px_rgb(40_20_10/0.25)] backdrop-blur-md">
        <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2 p-3">
          <div className="flex items-center gap-2 text-[0.82rem]" role="status" aria-live="polite">
            {dirty ? (
              <Badge tone="warning" dot>
                Unsaved changes
              </Badge>
            ) : (
              <span className="inline-flex items-center gap-1.5 text-fg-subtle">
                <CheckCircle2 className="size-4 text-success" aria-hidden />
                All texts saved
              </span>
            )}
          </div>
          <div className="flex items-center gap-2">
            <Button variant="ghost" onClick={discard} disabled={!dirty || pending}>
              <Undo2 aria-hidden /> Discard
            </Button>
            <Button onClick={save} pending={pending} disabled={!dirty}>
              {pending ? "Saving…" : "Save kankotri texts"}
            </Button>
          </div>
        </div>
        {error && (
          <div className="border-t border-line px-3 py-2.5">
            <Notice tone="error">Not saved: {error} Your changes are still here.</Notice>
          </div>
        )}
      </div>
    </div>
  );
}

/** Pick up to six photos in order: project thumbnails toggle on and off, numbered; a link can be added too. */
function GalleryPicker({ value, photos, onChange }: { value: string[]; photos: { url: string; label: string }[]; onChange: (v: string[]) => void }) {
  const [link, setLink] = useState("");
  const toggle = (url: string) => onChange(value.includes(url) ? value.filter((u) => u !== url) : value.length < 6 ? [...value, url] : value);
  const extra = value.filter((u) => !photos.some((p) => p.url === u));
  return (
    <div className="space-y-2">
      {photos.length === 0 && <p className="text-sm text-fg-subtle">This project has no photos yet. Add some in the gallery, or paste a link below.</p>}
      <div className="flex flex-wrap gap-2">
        {[...photos, ...extra.map((u) => ({ url: u, label: u }))].map((p) => {
          const n = value.indexOf(p.url);
          return (
            <button key={p.url} type="button" title={p.label} onClick={() => toggle(p.url)} className={cn("relative size-16 overflow-hidden rounded-md border-2", n >= 0 ? "border-primary" : "border-transparent opacity-80")}>
              {/* eslint-disable-next-line @next/next/no-img-element -- admin thumbnail */}
              <img src={p.url} alt={p.label} className="size-full object-cover" />
              {n >= 0 && <span className="absolute right-0.5 top-0.5 grid size-5 place-items-center rounded-full bg-primary text-[11px] font-semibold text-primary-foreground">{n + 1}</span>}
            </button>
          );
        })}
      </div>
      {value.length < 6 && (
        <div className="flex gap-2">
          <input className={inputClass} value={link} placeholder="https://… photo link" onChange={(e) => setLink(e.target.value)} />
          <Button
            type="button"
            variant="secondary"
            onClick={() => {
              const v = link.trim();
              if (/^https:\/\//i.test(v) && !value.includes(v)) onChange([...value, v]);
              setLink("");
            }}
          >
            Add
          </Button>
        </div>
      )}
      <p className="text-xs text-fg-subtle">{value.length}/6 chosen</p>
    </div>
  );
}

function Toggle({ checked, onChange, children }: { checked: boolean; onChange: (v: boolean) => void; children: ReactNode }) {
  return (
    <label className="flex items-start gap-2 text-sm">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="mt-0.5 size-4 accent-primary" />
      <span>{children}</span>
    </label>
  );
}

/** Choose a project photo (thumbnails), automatic, none, or paste a link. */
function PhotoPicker({ value, photos, onChange, allowAuto = true }: { value: string; photos: { url: string; label: string }[]; onChange: (v: string) => void; allowAuto?: boolean }) {
  const chip = (active: boolean) => cn("rounded-md border px-2.5 py-1 text-xs", active ? "border-primary bg-primary-soft text-primary" : "border-line-strong text-fg-muted hover:bg-surface-2");
  return (
    <div className="space-y-2">
      <div className="flex flex-wrap gap-2">
        {allowAuto && (
          <button type="button" className={chip(value === "")} onClick={() => onChange("")}>
            Automatic
          </button>
        )}
        <button type="button" className={chip(value === "none")} onClick={() => onChange("none")}>
          None
        </button>
      </div>
      {photos.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {photos.map((p) => (
            <button key={p.url} type="button" title={p.label} onClick={() => onChange(p.url)} className={cn("size-14 overflow-hidden rounded-md border-2", value === p.url ? "border-primary" : "border-transparent")}>
              {/* eslint-disable-next-line @next/next/no-img-element -- admin thumbnail */}
              <img src={p.url} alt={p.label} className="size-full object-cover" />
            </button>
          ))}
        </div>
      )}
      <input className={inputClass} value={value === "none" ? "" : value} placeholder="https://… (or pick above)" onChange={(e) => onChange(e.target.value.trim())} />
    </div>
  );
}

function Row({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return (
    <div className="block text-sm">
      <span className={labelClass}>{label}</span>
      {hint && <span className="mt-0.5 block text-xs text-fg-subtle">{hint}</span>}
      <div className="mt-1.5">{children}</div>
    </div>
  );
}

function AddButton({ onClick, children }: { onClick: () => void; children: ReactNode }) {
  return (
    <Button type="button" variant="ghost" size="sm" onClick={onClick} className="-ml-2 text-primary hover:text-primary-hover">
      <Plus aria-hidden /> {children}
    </Button>
  );
}

function IconButton({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <Tip label={label}>
      <Button type="button" variant="ghost" size="icon" onClick={onClick} aria-label={label} className="shrink-0 text-fg-subtle hover:text-danger">
        <Trash2 />
      </Button>
    </Tip>
  );
}
