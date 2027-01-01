"use client";

import { uploadAdminMedia } from "@/lib/image-upload";
import { useState, useTransition } from "react";
import { Music, Trash2 } from "lucide-react";
import { saveSiteContent } from "@/features/site/actions";
import { addToMusicLibrary, deleteMusicTrack, musicTrackUrl, copyMusicTrack, type MusicTrack } from "@/features/site/music-library";
import { blessingPresets, type SiteContentInput } from "@/features/site/schema";
import { ritualPresets } from "@/features/site/rituals";
import { Button, Card, inputClass, Notice, textareaClass } from "@/components/admin/ui";
import { cn } from "@/lib/utils";
import type { PhotoTreatment } from "@/templates/engine/types";

type Lang = "en" | "gu" | "hi";
type L10n = Partial<Record<Lang, string>>;
type Photo = { id: string; kind: string; url: string | null };
const langNames: Record<Lang, string> = { en: "English", gu: "Gujarati", hi: "Hindi" };


const treatmentNames: Record<PhotoTreatment, string> = { original: "Original colour", bw: "Black & white", contrast: "High contrast", soft: "Soft monochrome" };
export function ContentEditor({ weddingId, business = false, birth = false, initial, languages, photos, musicUrl, library: initialLibrary }: { weddingId: string; /** Grand opening: business details instead of bride and groom. */ business?: boolean; /** Birth announcement: the baby instead of bride and groom. */ birth?: boolean; initial: SiteContentInput; languages: string[]; photos: Photo[]; musicUrl: string | null; library: MusicTrack[] }) {
  const [c, setC] = useState<SiteContentInput>(initial);
  const [lang, setLang] = useState<Lang>((languages.includes("gu") ? "gu" : languages[0] ?? "en") as Lang);
  const [msg, setMsg] = useState<{ tone: "success" | "error"; text: string } | null>(null);
  const [pending, start] = useTransition();
  const [uploading, setUploading] = useState(false);
  const tabs = (["en", "gu", "hi"] as Lang[]).filter((l) => l === "en" || languages.includes(l));

  const set = <K extends keyof SiteContentInput>(k: K, v: SiteContentInput[K]) => setC((x) => ({ ...x, [k]: v }));
  const l10n = (value: L10n | undefined, onChange: (v: L10n) => void, opts: { multiline?: boolean; rows?: number; placeholder?: string } = {}) => {
    const props = { lang, value: value?.[lang] ?? "", placeholder: lang !== "en" && value?.en ? value.en : opts.placeholder, onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => onChange({ ...value, [lang]: e.target.value }) };
    return opts.multiline ? <textarea rows={opts.rows ?? 3} className={textareaClass} {...props} /> : <input className={inputClass} {...props} />;
  };

  const save = () =>
    start(async () => {
      const r = await saveSiteContent(weddingId, c);
      setMsg(r.error ? { tone: "error", text: r.error } : { tone: "success", text: "Saved. Republish to update the live site." });
    });

  const [playUrl, setPlayUrl] = useState(musicUrl);

  const [musicPct, setMusicPct] = useState(0);

  const uploadMusic = async (file: File) => {
    setUploading(true);
    setMsg(null);
    setMusicPct(0);
    // Straight to storage when the server offers it (no 4.5 MB request limit); otherwise through the server as before.
    let result = await uploadAdminMedia(weddingId, "music", file, setMusicPct);
    if (!result.ok && result.code === "direct_upload_unavailable") {
      const body = new FormData();
      body.set("file", file);
      const res = await fetch(`/api/admin/projects/${weddingId}/music`, { method: "POST", body });
      const json = await res.json().catch(() => ({}));
      result = res.ok ? { ok: true, json } : { ok: false, code: json.error ?? "server" };
    }
    setUploading(false);
    if (!result.ok) {
      const code = result.code;
      setMsg({ tone: "error", text: code === "unsupported_type" ? "Please upload an MP3 file." : code === "too_large" ? "That file is too large (music up to 20 MB)." : code === "network" || code === "timeout" ? "The connection dropped. Please try again." : "Upload failed." });
    } else {
      const json = result.json as { path: string; url: string };
      setPlayUrl(json.url);
      setC((x) => ({ ...x, music_path: json.path, music_title: x.music_title || file.name.replace(/\.mp3$/i, "") }));
    }
  };

  const [library, setLibrary] = useState(initialLibrary);
  const [pickId, setPickId] = useState("");
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [libBusy, libStart] = useTransition();

  const pickTrack = (id: string) => {
    setPickId(id);
    setPreviewUrl(null);
    if (id) void musicTrackUrl(id).then(setPreviewUrl);
  };
  const applyTrack = () =>
    libStart(async () => {
      const r = await copyMusicTrack(weddingId, pickId);
      if (!r.ok) return setMsg({ tone: "error", text: r.error });
      setPlayUrl(r.url);
      setC((x) => ({ ...x, music_path: r.path, music_title: r.title }));
      setMsg({ tone: "success", text: "Song added. Save content, then republish." });
    });
  const saveToLibrary = () =>
    libStart(async () => {
      if (!c.music_path) return;
      const r = await addToMusicLibrary(weddingId, c.music_path, c.music_title ?? "");
      if (!r.ok) return setMsg({ tone: "error", text: r.error });
      setLibrary((l) => [r.track, ...l]);
      setMsg({ tone: "success", text: "Saved to the music library." });
    });
  const removeTrack = () =>
    libStart(async () => {
      if (!window.confirm("Delete this song from the library? Projects already using it keep their copy.")) return;
      const r = await deleteMusicTrack(pickId);
      if (!r.ok) return setMsg({ tone: "error", text: r.error });
      setLibrary((l) => l.filter((t) => t.id !== pickId));
      pickTrack("");
    });

  return (
    <div className="space-y-6">
      <div className="sticky top-14 z-10 flex items-center justify-between gap-3 rounded-xl border border-line bg-surface/95 px-4 py-2.5 backdrop-blur lg:top-2">
        <div className="flex gap-1" role="tablist" aria-label="Content language">
          {tabs.map((l) => (
            <button key={l} type="button" role="tab" aria-selected={l === lang} onClick={() => setLang(l)} className={cn("rounded-md px-3 py-1.5 text-sm", l === lang ? "bg-primary-soft font-medium text-primary" : "text-fg-muted hover:bg-surface-3")}>
              {langNames[l]}
            </button>
          ))}
        </div>
        <Button onClick={save} pending={pending}>
          {pending ? "Saving…" : "Save content"}
        </Button>
      </div>
      {msg && <Notice tone={msg.tone}>{msg.text}</Notice>}

      {business ? <BusinessCard c={c} set={set} l10n={l10n} photos={photos} language={langNames[lang]} /> : birth ? <BirthCard c={c} set={set} l10n={l10n} language={langNames[lang]} /> : (
      <Card title={`Names & families (${langNames[lang]})`}>
        <div className="grid gap-4 p-5 sm:grid-cols-2">
          <Labeled label="Groom">{l10n(c.names.groom, (v) => set("names", { ...c.names, groom: v }))}</Labeled>
          <Labeled label="Bride">{l10n(c.names.bride, (v) => set("names", { ...c.names, bride: v }))}</Labeled>
          <Labeled label="Groom's parents">{l10n(c.parents.groom, (v) => set("parents", { ...c.parents, groom: v }))}</Labeled>
          <Labeled label="Bride's parents">{l10n(c.parents.bride, (v) => set("parents", { ...c.parents, bride: v }))}</Labeled>
          <Labeled label="City">{l10n(c.city, (v) => set("city", v))}</Labeled>
          <Labeled label="Couple hashtag (optional)">
            <input value={c.hashtag ?? ""} onChange={(e) => set("hashtag", e.target.value.replace(/\s/g, ""))} placeholder="#DhruvKiKavya" maxLength={40} className={inputClass} />
          </Labeled>
        </div>
      </Card>
      )}

      <Card title={`Words (${langNames[lang]})`}>
        <div className="space-y-4 p-5">
          <Labeled label="Welcome message">{l10n(c.welcome, (v) => set("welcome", v), { multiline: true })}</Labeled>
          <Labeled label="With the blessings of" hint="Optional. E.g. “With the blessings of Lord Shiva and Kuldevi Bahuchar Maa”. Shown by Vrindavan.">{l10n(c.blessed_by ?? {}, (v) => set("blessed_by", v), { multiline: true, rows: 2 })}</Labeled>
          <Labeled label="Grandparents" hint="Optional. E.g. “Late Chimanlal Somnath Trivedi & Kokilaben Chimanlal Trivedi”. Shown by Vrindavan.">{l10n(c.grandparents ?? {}, (v) => set("grandparents", v), { multiline: true, rows: 2 })}</Labeled>
          <Labeled label="Invitation wording" hint="Formal nimantran from the family.">{l10n(c.invitation, (v) => set("invitation", v), { multiline: true, rows: 4 })}</Labeled>
          <Labeled label="Couple story">{l10n(c.story, (v) => set("story", v), { multiline: true, rows: 4 })}</Labeled>
          <Labeled label="Blessing / shloka">
            <select value={c.blessing} onChange={(e) => set("blessing", e.target.value as SiteContentInput["blessing"])} className={inputClass}>
              {Object.entries(blessingPresets).map(([k, v]) => (
                <option key={k} value={k}>
                  {v.label}
                </option>
              ))}
              <option value="custom">Custom text</option>
              <option value="none">None</option>
            </select>
          </Labeled>
          {c.blessing === "custom" && <textarea rows={3} maxLength={500} value={c.blessing_custom ?? ""} onChange={(e) => set("blessing_custom", e.target.value)} className={textareaClass} aria-label="Custom blessing" />}
          {c.blessing !== "custom" && c.blessing !== "none" && <p lang="sa" className="rounded-lg bg-surface-2 p-3 text-sm whitespace-pre-line">{blessingPresets[c.blessing].text}</p>}
        </div>
      </Card>

      <Card title="Family members" actions={c.families.length < 4 && <button type="button" onClick={() => set("families", [...c.families, { title: {}, members: [] }])} className="text-sm text-kumkum hover:underline">Add group</button>}>
        <div className="space-y-4 p-5">
          {c.families.length === 0 && <p className="text-sm text-fg-subtle">No family groups. Add one to show a “With blessings from” section.</p>}
          {c.families.map((f, i) => (
            <div key={i} className="rounded-lg border border-line p-3">
              <div className="flex gap-2">
                <div className="flex-1">{l10n(f.title, (v) => set("families", c.families.map((x, j) => (j === i ? { ...x, title: v } : x))), { placeholder: "e.g. Patel family" })}</div>
                <button type="button" onClick={() => set("families", c.families.filter((_, j) => j !== i))} className="grid size-10 place-items-center rounded-lg text-fg-subtle hover:bg-danger-soft hover:text-danger" aria-label="Remove group">
                  <Trash2 className="size-4" />
                </button>
              </div>
              <textarea
                rows={3}
                value={f.members.join("\n")}
                onChange={(e) => set("families", c.families.map((x, j) => (j === i ? { ...x, members: e.target.value.split("\n").map((m) => m.trimStart()).slice(0, 30) } : x)))}
                onBlur={() => set("families", c.families.map((x, j) => (j === i ? { ...x, members: x.members.map((m) => m.trim()).filter(Boolean) } : x)))}
                placeholder="One name per line"
                className={cn(textareaClass, "mt-2")}
                aria-label="Members"
              />
            </div>
          ))}
        </div>
      </Card>

      <Card title="Contacts for guests" actions={c.contacts.length < 4 && <button type="button" onClick={() => set("contacts", [...c.contacts, { name: "", phone: "+91", role: {} }])} className="text-sm text-kumkum hover:underline">Add contact</button>}>
        <div className="space-y-3 p-5">
          {c.contacts.length === 0 && <p className="text-sm text-fg-subtle">No contacts shown.</p>}
          {c.contacts.map((ct, i) => (
            <div key={i} className="grid gap-2 sm:grid-cols-[1fr_1fr_1fr_auto]">
              <input value={ct.name} onChange={(e) => set("contacts", c.contacts.map((x, j) => (j === i ? { ...x, name: e.target.value } : x)))} placeholder="Name" className={inputClass} aria-label="Contact name" />
              <input value={ct.phone} onChange={(e) => set("contacts", c.contacts.map((x, j) => (j === i ? { ...x, phone: e.target.value.replace(/[^\d+]/g, "") } : x)))} placeholder="+919800000000" className={inputClass} aria-label="Contact phone" />
              {l10n(ct.role, (v) => set("contacts", c.contacts.map((x, j) => (j === i ? { ...x, role: v } : x))), { placeholder: "Role, e.g. Bride's brother" })}
              <button type="button" onClick={() => set("contacts", c.contacts.filter((_, j) => j !== i))} className="grid size-10 place-items-center rounded-lg text-fg-subtle hover:bg-danger-soft hover:text-danger" aria-label="Remove contact">
                <Trash2 className="size-4" />
              </button>
            </div>
          ))}
        </div>
      </Card>

      <Card title="Photos">
        <div className="p-5">
          {photos.length === 0 ? (
            <p className="text-sm text-fg-subtle">No photos uploaded for this project yet.</p>
          ) : (
            <>
              <p className="mb-3 text-xs text-fg-subtle">Only selected photos are copied to the public site when you publish.</p>
              <Labeled label="Photo treatment" hint="How photos are shown (originals are never changed). Templates without a treatment style ignore this.">
                <select value={c.photo_treatment ?? ""} onChange={(e) => set("photo_treatment", (e.target.value || undefined) as SiteContentInput["photo_treatment"])} className={cn(inputClass, "mb-4 max-w-xs")}>
                  <option value="">Template default</option>
                  {Object.entries(treatmentNames).map(([k, v]) => (
                    <option key={k} value={k}>
                      {v}
                    </option>
                  ))}
                </select>
              </Labeled>
              <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">
                {photos.map((p) => {
                  const inGallery = c.gallery_upload_ids.includes(p.id);
                  return (
                    <div key={p.id} className={cn("overflow-hidden rounded-lg border", inGallery || c.hero_upload_id === p.id ? "border-kumkum" : "border-line")}>
                      {/* eslint-disable-next-line @next/next/no-img-element -- signed URL */}
                      {p.url ? <img src={p.url} alt="" className="aspect-square w-full object-cover" /> : <div className="aspect-square bg-surface-3" />}
                      <div className="space-y-1 p-2 text-xs">
                        <label className="flex items-center gap-1.5">
                          <input type="checkbox" checked={inGallery} onChange={(e) => set("gallery_upload_ids", e.target.checked ? [...c.gallery_upload_ids, p.id].slice(0, 24) : c.gallery_upload_ids.filter((x) => x !== p.id))} className="accent-kumkum" /> Gallery
                        </label>
                        <label className="flex items-center gap-1.5">
                          <input type="radio" name="hero" checked={c.hero_upload_id === p.id} onChange={() => set("hero_upload_id", p.id)} className="accent-kumkum" /> Hero
                        </label>
                        <select value={c.groom_photo_id === p.id ? "groom" : c.bride_photo_id === p.id ? "bride" : ""} onChange={(e) => setC((x) => ({ ...x, groom_photo_id: e.target.value === "groom" ? p.id : x.groom_photo_id === p.id ? null : x.groom_photo_id, bride_photo_id: e.target.value === "bride" ? p.id : x.bride_photo_id === p.id ? null : x.bride_photo_id }))} className="h-7 w-full rounded border border-line-strong bg-surface text-xs" aria-label="Portrait">
                          <option value="">Portrait…</option>
                          <option value="groom">Groom portrait</option>
                          <option value="bride">Bride portrait</option>
                        </select>
                        <select
                          value={c.photo_treatments?.[p.id] ?? ""}
                          onChange={(e) =>
                            setC((x) => {
                              const next = { ...(x.photo_treatments ?? {}) };
                              if (e.target.value) next[p.id] = e.target.value as PhotoTreatment;
                              else delete next[p.id];
                              return { ...x, photo_treatments: next };
                            })
                          }
                          className="h-7 w-full rounded border border-line-strong bg-surface text-xs"
                          aria-label="Treatment for this photo"
                        >
                          <option value="">Treatment: site</option>
                          {Object.entries(treatmentNames).map(([k, v]) => (
                            <option key={k} value={k}>
                              {v}
                            </option>
                          ))}
                        </select>
                        {inGallery && (
                          <input
                            type="text"
                            maxLength={80}
                            value={c.photo_captions?.[p.id] ?? ""}
                            onChange={(e) =>
                              setC((x) => {
                                const next = { ...(x.photo_captions ?? {}) };
                                if (e.target.value.trim()) next[p.id] = e.target.value;
                                else delete next[p.id];
                                return { ...x, photo_captions: next };
                              })
                            }
                            placeholder="Caption"
                            className="h-7 w-full rounded border border-line-strong bg-surface px-1.5 text-xs"
                            aria-label="Caption for this photo"
                          />
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
              {c.hero_upload_id && (
                <button type="button" onClick={() => set("hero_upload_id", null)} className="mt-3 text-xs text-fg-subtle hover:underline">
                  Clear hero photo
                </button>
              )}
            </>
          )}
        </div>
      </Card>

      <Card title={`Story milestones (${langNames[lang]})`} actions={(c.story_milestones?.length ?? 0) < 8 && <button type="button" onClick={() => set("story_milestones", [...(c.story_milestones ?? []), { label: {}, title: {}, text: {}, photo_ids: [] }])} className="text-sm text-kumkum hover:underline">Add milestone</button>}>
        <div className="space-y-4 p-5">
          {!(c.story_milestones?.length) && <p className="text-sm text-fg-subtle">Shown as a timeline in designs that support it (e.g. Toran). Example: “June 2019 · Where we first met”.</p>}
          {(c.story_milestones ?? []).map((m, i) => {
            const upd = (patch: Partial<typeof m>) => set("story_milestones", (c.story_milestones ?? []).map((x, j) => (j === i ? { ...x, ...patch } : x)));
            return (
              <div key={i} className="space-y-2 rounded-lg border border-line p-3">
                <div className="grid gap-2 sm:grid-cols-[1fr_2fr_auto]">
                  {l10n(m.label, (v) => upd({ label: v }), { placeholder: "June 2019 · the first monsoon" })}
                  {l10n(m.title, (v) => upd({ title: v }), { placeholder: "Where we first met" })}
                  <button type="button" onClick={() => set("story_milestones", (c.story_milestones ?? []).filter((_, j) => j !== i))} className="grid size-10 place-items-center rounded-lg text-fg-subtle hover:bg-danger-soft hover:text-danger" aria-label="Remove milestone"><Trash2 className="size-4" /></button>
                </div>
                {l10n(m.text, (v) => upd({ text: v }), { multiline: true, rows: 2 })}
                {photos.length > 0 && (
                  <div className="flex gap-2 overflow-x-auto">
                    {photos.map((ph) => {
                      const on = m.photo_ids.includes(ph.id);
                      return (
                        <button key={ph.id} type="button" onClick={() => upd({ photo_ids: on ? m.photo_ids.filter((x) => x !== ph.id) : [...m.photo_ids, ph.id].slice(-2) })} aria-pressed={on} aria-label="Use photo" className={cn("size-12 shrink-0 overflow-hidden rounded border-2", on ? "border-kumkum" : "border-transparent opacity-70")}>
                          {/* eslint-disable-next-line @next/next/no-img-element -- signed URL */}
                          {ph.url && <img src={ph.url} alt="" className="size-full object-cover" />}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </Card>

      <Card title={`Rituals explained (${langNames[lang]})`}>
        <div className="space-y-3 p-5">
          <div className="flex flex-wrap items-center gap-2">
            <select value="" onChange={(e) => { const r = ritualPresets[e.target.value]; if (r) set("rituals", [...(c.rituals ?? []), { title: { ...r.title }, native: r.native, text: { ...r.text } }].slice(0, 14)); }} className={`${inputClass} h-9 w-auto`} aria-label="Add a ritual">
              <option value="">+ Add a ritual…</option>
              {Object.entries(ritualPresets).map(([k, r]) => <option key={k} value={k}>{r.title.en}</option>)}
            </select>
            <button type="button" onClick={() => set("rituals", [...(c.rituals ?? []), { title: {}, native: "", text: {} }])} className="text-sm text-kumkum hover:underline">+ Custom</button>
          </div>
          {(c.rituals ?? []).map((r, i) => {
            const upd = (patch: Partial<typeof r>) => set("rituals", (c.rituals ?? []).map((x, j) => (j === i ? { ...x, ...patch } : x)));
            return (
              <div key={i} className="space-y-2 rounded-lg border border-line p-3">
                <div className="grid gap-2 sm:grid-cols-[2fr_1fr_auto]">
                  {l10n(r.title, (v) => upd({ title: v }), { placeholder: "Ritual name" })}
                  <input value={r.native ?? ""} onChange={(e) => upd({ native: e.target.value })} placeholder="Native script (optional)" className={inputClass} aria-label="Native script name" />
                  <button type="button" onClick={() => set("rituals", (c.rituals ?? []).filter((_, j) => j !== i))} className="grid size-10 place-items-center rounded-lg text-fg-subtle hover:bg-danger-soft hover:text-danger" aria-label="Remove ritual"><Trash2 className="size-4" /></button>
                </div>
                {l10n(r.text, (v) => upd({ text: v }), { multiline: true, rows: 2 })}
              </div>
            );
          })}
        </div>
      </Card>

      <Card title={`Travel & stay (${langNames[lang]})`} actions={(c.travel?.length ?? 0) < 6 && <button type="button" onClick={() => set("travel", [...(c.travel ?? []), { icon: "plane", title: {}, text: {} }])} className="text-sm text-kumkum hover:underline">Add item</button>}>
        <div className="space-y-3 p-5">
          {!(c.travel?.length) && <p className="text-sm text-fg-subtle">Flights, trains, where to stay, the weather. Shown in the “Travel & stay” section.</p>}
          {(c.travel ?? []).map((t, i) => {
            const upd = (patch: Partial<typeof t>) => set("travel", (c.travel ?? []).map((x, j) => (j === i ? { ...x, ...patch } : x)));
            return (
              <div key={i} className="space-y-2 rounded-lg border border-line p-3">
                <div className="grid gap-2 sm:grid-cols-[auto_1fr_auto]">
                  <select value={t.icon} onChange={(e) => upd({ icon: e.target.value as typeof t.icon })} className={`${inputClass} w-32`} aria-label="Icon">
                    {[["plane", "Flight"], ["train", "Train"], ["car", "Road"], ["hotel", "Stay"], ["weather", "Weather"], ["info", "Info"]].map(([k, l]) => <option key={k} value={k}>{l}</option>)}
                  </select>
                  {l10n(t.title, (v) => upd({ title: v }), { placeholder: "Flying in" })}
                  <button type="button" onClick={() => set("travel", (c.travel ?? []).filter((_, j) => j !== i))} className="grid size-10 place-items-center rounded-lg text-fg-subtle hover:bg-danger-soft hover:text-danger" aria-label="Remove item"><Trash2 className="size-4" /></button>
                </div>
                {l10n(t.text, (v) => upd({ text: v }), { multiline: true, rows: 2 })}
              </div>
            );
          })}
          <Labeled label="Closing message" hint="Shown at the end of the site, e.g. “Your presence will make our celebration complete.”">{l10n(c.closing, (v) => set("closing", v), { multiline: true, rows: 2 })}</Labeled>
        </div>
      </Card>

      <Card title="Music & RSVP">
        <div className="space-y-4 p-5">
          <div>
            <p className="text-sm font-medium">Background music</p>
            <p className="text-xs text-fg-subtle">Guests start it with a button. It never autoplays. MP3, max 10 MB.</p>
            {c.music_path ? (
              <div className="mt-2 flex flex-wrap items-center gap-2">
                <audio controls src={playUrl ?? undefined} className="h-9" preload="none" />
                <input value={c.music_title ?? ""} onChange={(e) => set("music_title", e.target.value)} placeholder="Song title" className={`${inputClass} max-w-xs`} aria-label="Song title" />
                <Button variant="ghost" onClick={() => setC((x) => ({ ...x, music_path: null, music_title: "" }))}>
                  Remove
                </Button>
                <Button variant="ghost" onClick={saveToLibrary} pending={libBusy} disabled={!c.music_title?.trim()}>
                  Save to library
                </Button>
              </div>
            ) : (
              <div className="mt-2 space-y-3">
                <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-line-strong px-3 py-2 text-sm hover:bg-surface-2">
                  <Music className="size-4" /> {uploading ? `Uploading… ${musicPct}%` : "Upload MP3"}
                  <input type="file" accept="audio/mpeg,.mp3" className="sr-only" disabled={uploading} onChange={(e) => e.target.files?.[0] && uploadMusic(e.target.files[0])} />
                </label>
                {library.length > 0 && (
                  <div className="flex flex-wrap items-center gap-2">
                    <select value={pickId} onChange={(e) => pickTrack(e.target.value)} className={`${inputClass} max-w-xs`} aria-label="Song from library">
                      <option value="">Or pick from the library…</option>
                      {library.map((t) => (
                        <option key={t.id} value={t.id}>
                          {t.title}
                        </option>
                      ))}
                    </select>
                    {pickId && previewUrl && <audio controls src={previewUrl} className="h-9" preload="none" />}
                    <Button onClick={applyTrack} pending={libBusy} disabled={!pickId}>
                      Use this song
                    </Button>
                    <Button variant="ghost" onClick={removeTrack} disabled={!pickId || libBusy}>
                      <Trash2 className="size-4" /> Delete from library
                    </Button>
                  </div>
                )}
              </div>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-4 border-t border-line pt-4">
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={c.rsvp_enabled} onChange={(e) => set("rsvp_enabled", e.target.checked)} className="accent-kumkum" /> Collect RSVPs
            </label>
            {c.rsvp_enabled && (
              <label className="flex items-center gap-2 text-sm">
                Reply by
                <input type="date" value={c.rsvp_deadline ?? ""} onChange={(e) => set("rsvp_deadline", e.target.value || null)} className={`${inputClass} w-44`} />
              </label>
            )}
          </div>
        </div>
      </Card>

      <div className="flex justify-end">
        <Button onClick={save} pending={pending}>
          {pending ? "Saving…" : "Save content"}
        </Button>
      </div>
    </div>
  );
}

function Labeled({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <div>
      <p className="text-sm font-medium">{label}</p>
      {hint && <p className="text-xs text-fg-subtle">{hint}</p>}
      <div className="mt-1.5">{children}</div>
    </div>
  );
}

type L10nField = (value: L10n | undefined, onChange: (v: L10n) => void, opts?: { multiline?: boolean; rows?: number; placeholder?: string }) => React.ReactNode;

/** Birth announcement. The card never prints the baby's name. Empty fields are left off the card. */
function BirthCard({ c, set, l10n, language }: { c: SiteContentInput; set: <K extends keyof SiteContentInput>(k: K, v: SiteContentInput[K]) => void; l10n: L10nField; language: string }) {
  const b = c.birth ?? {};
  const upd = (patch: Partial<typeof b>) => set("birth", { ...b, ...patch });
  return (
    <Card title={`Baby (${language})`}>
      <div className="grid gap-4 p-5 sm:grid-cols-2">
        <Labeled label="Boy or girl" hint="The card says “It's a Boy!” or “It's a Girl!”. The baby's name is not shown.">
          <select value={b.gender ?? ""} onChange={(e) => upd({ gender: e.target.value === "boy" || e.target.value === "girl" ? e.target.value : null })} className={inputClass} aria-label="Boy or girl">
            <option value="">As the design</option>
            <option value="boy">Boy</option>
            <option value="girl">Girl</option>
          </select>
        </Labeled>
        <Labeled label="Parents">{l10n(c.parents.groom, (v) => set("parents", { ...c.parents, groom: v }))}</Labeled>
        <Labeled label="Time of birth" hint="The birth date is the project's date (Overview).">
          <input type="time" value={b.time ?? ""} onChange={(e) => upd({ time: e.target.value })} className={inputClass} aria-label="Time of birth" />
        </Labeled>
        <Labeled label="Weight">{l10n(b.weight, (v) => upd({ weight: v }), { placeholder: "3.1 kg" })}</Labeled>
        <Labeled label="Length">{l10n(b.length, (v) => upd({ length: v }), { placeholder: "50 cm" })}</Labeled>
        <Labeled label="Photo crop" hint="Which part of the main photo to keep.">
          <select value={b.photo_position ?? "middle"} onChange={(e) => upd({ photo_position: e.target.value as "top" | "middle" | "bottom" })} className={inputClass} aria-label="Photo crop">
            <option value="top">Top</option>
            <option value="middle">Middle</option>
            <option value="bottom">Bottom</option>
          </select>
        </Labeled>
        <Labeled label="City">{l10n(c.city, (v) => set("city", v))}</Labeled>
      </div>
      <p className="px-5 pb-5 text-xs text-fg-subtle">A welcome party is the project&apos;s first function (Overview). Without one, the card shows no party, directions or phone numbers.</p>
    </Card>
  );
}

/** Grand opening: the business is stored as the first person, everything else in `business`. Empty fields are left off the card. */
function BusinessCard({ c, set, l10n, photos, language }: { c: SiteContentInput; set: <K extends keyof SiteContentInput>(k: K, v: SiteContentInput[K]) => void; l10n: L10nField; photos: Photo[]; language: string }) {
  const b = c.business ?? {};
  const upd = (patch: Partial<typeof b>) => set("business", { ...b, ...patch });
  const socials = b.socials ?? [];
  return (
    <Card title={`Business (${language})`}>
      <div className="grid gap-4 p-5 sm:grid-cols-2">
        <Labeled label="Business name">{l10n(c.names.groom, (v) => set("names", { ...c.names, groom: v }))}</Labeled>
        <Labeled label="Business type">{l10n(b.category, (v) => upd({ category: v }), { placeholder: "Jewellery showroom" })}</Labeled>
        <Labeled label="Tagline" hint="Printed instead of the invitation wording.">{l10n(b.tagline, (v) => upd({ tagline: v }))}</Labeled>
        <Labeled label="Invited by">{l10n(b.owner, (v) => upd({ owner: v }), { placeholder: "Owner or family" })}</Labeled>
        <Labeled label="Chief guest">{l10n(b.chief_guest, (v) => upd({ chief_guest: v }))}</Labeled>
        <Labeled label="Inauguration">{l10n(b.inauguration, (v) => upd({ inauguration: v }), { placeholder: "Ribbon cutting at 11:00 am by …" })}</Labeled>
        <Labeled label="Opening offer">{l10n(b.offer, (v) => upd({ offer: v }), { placeholder: "20% off for the first week" })}</Labeled>
        <Labeled label="City">{l10n(c.city, (v) => set("city", v))}</Labeled>
        <Labeled label="Website" hint="A button under the card.">
          <input type="url" value={b.website ?? ""} onChange={(e) => upd({ website: e.target.value.trim() })} placeholder="https://" maxLength={300} className={inputClass} />
        </Labeled>
        <Labeled label="Instagram, Facebook or other link" hint="A button under the card.">
          <input type="url" value={socials[0] ?? ""} onChange={(e) => upd({ socials: [e.target.value.trim(), ...socials.slice(1)] })} placeholder="https://" maxLength={300} className={inputClass} />
        </Labeled>
        <div className="sm:col-span-2">
          <p className="text-sm font-medium">Logo</p>
          {photos.length === 0 ? (
            <p className="text-xs text-fg-subtle">No pictures uploaded for this project yet.</p>
          ) : (
            <div className="mt-2 flex flex-wrap gap-2">
              {photos.map((p) => {
                const on = b.logo_upload_id === p.id;
                return (
                  <button key={p.id} type="button" onClick={() => upd({ logo_upload_id: on ? null : p.id })} aria-pressed={on} aria-label="Use as logo" className={cn("size-16 overflow-hidden rounded border-2 bg-white", on ? "border-kumkum" : "border-line")}>
                    {/* eslint-disable-next-line @next/next/no-img-element -- signed URL */}
                    {p.url && <img src={p.url} alt="" className="size-full object-contain" />}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </Card>
  );
}
