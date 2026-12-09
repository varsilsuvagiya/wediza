"use client";

import { useState, useTransition, type ChangeEvent, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { Plus, Trash2 } from "lucide-react";
import { saveKankotriContent } from "@/features/kankotri/actions";
import { DEITIES, EVENT_ICONS, type KankotriContent } from "@/templates/kankotri/traditional/content";
import { DEITY_LABELS, EVENT_ICON_LABELS } from "@/templates/kankotri/traditional/icons";
import { mapUrlFor, safeHttpsUrl, samePlace, type Place } from "@/templates/kankotri/traditional/maps";
import { Button, Card, inputClass, Notice, textareaClass } from "@/components/admin/ui";
import { cn } from "@/lib/utils";

type Lang = "en" | "gu" | "hi";
type L10n = Partial<Record<Lang, string>>;
const LANGS: Lang[] = ["gu", "hi", "en"];
const langNames: Record<Lang, string> = { gu: "Gujarati", hi: "Hindi", en: "English" };

/** What prints when a field is left empty, per language (shown as placeholders). */
export type KankotriDefaults = Record<
  Lang,
  { invocation: string; coverTitle: string; coupleLine: string; invitationTitle: string; lead: string; connector: string; after: string; inviterTitle: string; inviterText: string; eventsTitle: string; venueTitle: string; venueText: string; tithis: Record<string, string>; closingTitle: string; closingText: string }
>;

export function KankotriContentEditor({
  weddingId,
  initial,
  defaults,
  events,
  days,
  photos,
  venue,
}: {
  weddingId: string;
  initial: KankotriContent;
  defaults: KankotriDefaults;
  events: { id: string; name: string; when: string; autoIcon: string; place: Place }[];
  /** The project's main venue (name, address, map link) for the location preview. */
  venue: Place | null;
  days: string[];
  /** The project's photos (hero, gallery, family portraits) to pick from. */
  photos: { url: string; label: string }[];
}) {
  const router = useRouter();
  const [c, setC] = useState<KankotriContent>(initial);
  const [lang, setLang] = useState<Lang>("gu");
  const [msg, setMsg] = useState<{ tone: "success" | "error"; text: string } | null>(null);
  const [pending, start] = useTransition();
  const d = defaults[lang];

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

  const save = () =>
    start(async () => {
      const r = await saveKankotriContent(weddingId, c);
      setMsg(r.error ? { tone: "error", text: r.error } : { tone: "success", text: "Saved. The preview shows the new texts." });
      if (r.ok) router.refresh();
    });

  return (
    <div className="space-y-6">
      <div className="sticky top-14 z-10 flex items-center justify-between gap-3 rounded-xl border border-black/[0.06] bg-white/95 px-4 py-2.5 backdrop-blur lg:top-2">
        <div className="flex gap-1" role="tablist" aria-label="Kankotri language">
          {LANGS.map((l) => (
            <button key={l} type="button" role="tab" aria-selected={l === lang} onClick={() => setLang(l)} className={cn("rounded-md px-3 py-1.5 text-sm", l === lang ? "bg-ink text-white" : "text-black/60 hover:bg-black/[0.04]")}>
              {langNames[l]}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-3">
          {msg && <span className={cn("text-sm", msg.tone === "error" ? "text-red-700" : "text-emerald-700")}>{msg.text}</span>}
          <Button onClick={save} disabled={pending}>{pending ? "Saving…" : "Save kankotri texts"}</Button>
        </div>
      </div>
      <Notice>Every text is per language. Leave a field empty to print the grey suggestion (written from the project&apos;s names, parents, functions and venue).</Notice>

      <Card title="Card">
        <div className="grid gap-4 p-5 sm:grid-cols-2">
          <Row label="Sent by the family of">
            <select value={c.side} onChange={(e) => patch((x) => ({ ...x, side: e.target.value as "bride" | "groom" }))} className={inputClass}>
              <option value="bride">The bride (bride named first)</option>
              <option value="groom">The groom (groom named first)</option>
            </select>
          </Row>
          <Row label="Guest name line">
            <label className="flex h-10 items-center gap-2 text-sm">
              <input type="checkbox" checked={c.guest_line} onChange={(e) => patch((x) => ({ ...x, guest_line: e.target.checked }))} className="accent-kumkum" />
              Print “વ્હાલા સ્નેહીશ્રી, ______” for writing the guest&apos;s name
            </label>
          </Row>
        </div>
      </Card>

      <Card title="Deity and title style">
        <div className="grid gap-4 p-5 sm:grid-cols-2">
          <Row label="Deity at the head of the pages" hint="Painted medallion, symbol, or your own image (kuldevi, Shrinathji …).">
            <select value={c.deity.kind} onChange={(e) => patch((x) => ((x.deity.kind = e.target.value as KankotriContent["deity"]["kind"]), x))} className={inputClass}>
              {DEITIES.map((k) => (
                <option key={k} value={k}>
                  {DEITY_LABELS[k]}
                </option>
              ))}
            </select>
          </Row>
          <Row label="Show it on">
            <label className="flex h-10 items-center gap-2 text-sm">
              <input type="checkbox" checked={c.deity.every_page} onChange={(e) => patch((x) => ((x.deity.every_page = e.target.checked), x))} className="accent-kumkum" />
              Every page (unchecked: the cover only)
            </label>
          </Row>
          {c.deity.kind === "custom" && (
            <Row label="Deity image" hint="Pick a project photo or paste an https:// link to the image.">
              <PhotoPicker value={c.deity.image} photos={photos} allowAuto={false} onChange={(v) => patch((x) => ((x.deity.image = v), x))} />
            </Row>
          )}
          <Row label="Title lettering" hint="Calligraphy: brush lettering for Gujarati and Hindi titles (English keeps the template's face).">
            <select value={c.title_style} onChange={(e) => patch((x) => ((x.title_style = e.target.value as "calligraphy" | "plain"), x))} className={inputClass}>
              <option value="calligraphy">Calligraphy (શુભ વિવાહ in brush lettering)</option>
              <option value="plain">The template&apos;s title font</option>
            </select>
          </Row>
        </div>
      </Card>

      <Card title="Photos">
        <div className="grid gap-4 p-5 sm:grid-cols-2">
          <Row label="Couple photo on the cover" hint="Automatic: the project's main photo.">
            <PhotoPicker value={c.photos.cover} photos={photos} onChange={(v) => patch((x) => ((x.photos.cover = v), x))} />
          </Row>
          <Row label="Family photo on the closing page" hint="Automatic: a family portrait, else a gallery photo.">
            <PhotoPicker value={c.photos.closing} photos={photos} onChange={(v) => patch((x) => ((x.photos.closing = v), x))} />
          </Row>
        </div>
      </Card>

      <Card title="Photo page (અમારી યાદગાર પળો)">
        <div className="space-y-4 p-5">
          <p className="text-xs text-black/50">Pick 1 to 6 photos of the couple, in the order they should print (click again to remove). No photos: the page is left out.</p>
          <GalleryPicker value={c.gallery.photos} photos={photos} onChange={(v) => patch((x) => ((x.gallery.photos = v), x))} />
          <Row label="Heading">{text(c.gallery.title, (v) => patch((x) => ((x.gallery.title = v), x)), { placeholder: lang === "gu" ? "અમારી યાદગાર પળો" : lang === "hi" ? "हमारे यादगार पल" : "Our Moments" })}</Row>
        </div>
      </Card>

      <Card title="Sajode (two couples in one card)">
        <div className="space-y-4 p-5">
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={c.sajode.enabled} onChange={(e) => patch((x) => ((x.sajode.enabled = e.target.checked), x))} className="accent-kumkum" />
            This card invites to two weddings at the same ceremony
          </label>
          {c.sajode.enabled && (
            <>
              <p className="text-xs text-black/50">The second couple. Names typed in one language print in every language until you type them in the others.</p>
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

      <Card title="Cover">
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
              {c.invocations.length === 0 && <p className="text-xs text-black/45">None set: prints “{d.invocation}”.</p>}
            </div>
          </Row>
          <div className="grid gap-4 sm:grid-cols-2">
            <Row label="Title">{text(c.cover_title, (v) => patch((x) => ({ ...x, cover_title: v })), { placeholder: d.coverTitle })}</Row>
            <Row label="Couple line">{text(c.couple_line, (v) => patch((x) => ({ ...x, couple_line: v })), { placeholder: d.coupleLine })}</Row>
          </div>
        </div>
      </Card>

      <Card title="Invitation (વિવાહ સંસ્કાર)">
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

      <Card title="Functions (અનેરા ઉત્સવો)">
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
                    <span className="text-sm text-black/60">{ymd}</span>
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
                    <span className="truncate text-sm text-black/60">{e.name} · {e.when}</span>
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
                    <span className="truncate text-sm text-black/60">{e.name}</span>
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
                      className={inputClass}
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

      <Card title="Family lists">
        <div className="space-y-4 p-5">
          <Row label="Invocation (kuldevi)">{text(c.family.invocation, (v) => patch((x) => ((x.family.invocation = v), x)), { placeholder: "e.g. આઈશ્રી ખોડિયાર માં" })}</Row>
          <p className="text-xs text-black/50">One name per line. Put “ | ” between two names to print them side by side (husband | wife). No sections: the website&apos;s family groups are printed.</p>
          {c.family.sections.map((s, i) => (
            <div key={i} className="space-y-2 rounded-lg border border-black/[0.06] p-3">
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

      <Card title="Closing page (આપની પ્રતિક્ષામાં)">
        <div className="space-y-4 p-5">
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={c.closing.enabled} onChange={(e) => patch((x) => ((x.closing.enabled = e.target.checked), x))} className="accent-kumkum" />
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

      <Card title="Map and location">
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
                  <p className="text-sm text-red-700">This is not an https:// link, so it is ignored. Copy the link from Google Maps → Share.</p>
                ) : link ? (
                  <p className="text-sm text-black/60">
                    The card links to {source}.{" "}
                    <a href={link} target="_blank" rel="noopener noreferrer" className="font-medium text-kumkum hover:underline">
                      Test the link ↗
                    </a>
                  </p>
                ) : (
                  <p className="text-sm text-amber-700">No venue location yet: add the venue&apos;s name and address in the project, or paste a map link above.</p>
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
                          <p key={e.id} className="text-black/60">
                            {e.name} · {e.place.name || e.place.address}{" "}
                            {u && (
                              <a href={u} target="_blank" rel="noopener noreferrer" className="text-kumkum hover:underline">
                                test ↗
                              </a>
                            )}
                            {!safeHttpsUrl(e.place.mapsUrl) && <span className="text-xs text-black/40"> (search; add its map link in the project for an exact pin)</span>}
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

      <Card title="Extra pages">
        <div className="space-y-4 p-5">
          <p className="text-xs text-black/50">For છોટીસી અભિલાષા, ફર્મ, અવસરનું આંગણું (address and phones), ક્ષમા યાચના, a poem… A page with one block prints its title large.</p>
          {c.pages.map((pg, i) => (
            <div key={i} className="space-y-3 rounded-lg border border-black/[0.06] p-3">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Page {i + 1}</span>
                <IconButton label="Remove page" onClick={() => patch((x) => ((x.pages = x.pages.filter((_, j) => j !== i)), x))} />
              </div>
              <Row label="Invocation">{text(pg.invocation, (v) => patch((x) => ((x.pages[i].invocation = v), x)))}</Row>
              {pg.blocks.map((b, j) => (
                <div key={j} className="space-y-2 border-l-2 border-black/[0.08] pl-3">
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
  );
}

/** Pick up to six photos in order: project thumbnails toggle on and off, numbered; a link can be added too. */
function GalleryPicker({ value, photos, onChange }: { value: string[]; photos: { url: string; label: string }[]; onChange: (v: string[]) => void }) {
  const [link, setLink] = useState("");
  const toggle = (url: string) => onChange(value.includes(url) ? value.filter((u) => u !== url) : value.length < 6 ? [...value, url] : value);
  const extra = value.filter((u) => !photos.some((p) => p.url === u));
  return (
    <div className="space-y-2">
      {photos.length === 0 && <p className="text-sm text-black/50">This project has no photos yet. Add some in the gallery, or paste a link below.</p>}
      <div className="flex flex-wrap gap-2">
        {[...photos, ...extra.map((u) => ({ url: u, label: u }))].map((p) => {
          const n = value.indexOf(p.url);
          return (
            <button key={p.url} type="button" title={p.label} onClick={() => toggle(p.url)} className={cn("relative size-16 overflow-hidden rounded-md border-2", n >= 0 ? "border-kumkum" : "border-transparent opacity-80")}>
              {/* eslint-disable-next-line @next/next/no-img-element -- admin thumbnail */}
              <img src={p.url} alt={p.label} className="size-full object-cover" />
              {n >= 0 && <span className="absolute right-0.5 top-0.5 grid size-5 place-items-center rounded-full bg-kumkum text-[11px] font-semibold text-white">{n + 1}</span>}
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
      <p className="text-xs text-black/45">{value.length}/6 chosen</p>
    </div>
  );
}

function Toggle({ checked, onChange, children }: { checked: boolean; onChange: (v: boolean) => void; children: ReactNode }) {
  return (
    <label className="flex items-start gap-2 text-sm">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="mt-0.5 accent-kumkum" />
      <span>{children}</span>
    </label>
  );
}

/** Choose a project photo (thumbnails), automatic, none, or paste a link. */
function PhotoPicker({ value, photos, onChange, allowAuto = true }: { value: string; photos: { url: string; label: string }[]; onChange: (v: string) => void; allowAuto?: boolean }) {
  const chip = (active: boolean) => cn("rounded-md border px-2.5 py-1 text-xs", active ? "border-kumkum bg-kumkum/10 text-kumkum" : "border-black/10 text-black/60 hover:bg-black/[0.03]");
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
            <button key={p.url} type="button" title={p.label} onClick={() => onChange(p.url)} className={cn("size-14 overflow-hidden rounded-md border-2", value === p.url ? "border-kumkum" : "border-transparent")}>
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
      <span className="font-medium">{label}</span>
      {hint && <span className="mt-0.5 block text-xs text-black/50">{hint}</span>}
      <div className="mt-1.5">{children}</div>
    </div>
  );
}

function AddButton({ onClick, children }: { onClick: () => void; children: ReactNode }) {
  return (
    <button type="button" onClick={onClick} className="inline-flex items-center gap-1.5 text-sm font-medium text-kumkum hover:underline">
      <Plus className="size-4" /> {children}
    </button>
  );
}

function IconButton({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} aria-label={label} title={label} className="grid size-10 shrink-0 place-items-center rounded-md text-black/45 hover:bg-black/[0.04] hover:text-red-700">
      <Trash2 className="size-4" />
    </button>
  );
}
