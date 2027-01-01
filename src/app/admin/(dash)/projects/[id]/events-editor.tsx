"use client";

import { useConfirm } from "@/components/admin/overlays";
import { useActionState, useEffect, useState, useTransition } from "react";
import { MapPin, Pencil, Plus, Trash2 } from "lucide-react";
import { deleteEvent, saveEvent } from "@/features/projects/actions";
import { isoToIst } from "@/features/projects/schema";
import type { ProjectEvent } from "@/features/projects/queries";
import { eventKindLabels, eventKinds } from "@/features/inquiries/form-schema";
import type { OccasionText } from "@/lib/occasions";
import type { ActionState } from "@/features/customers/schema";
import { formatDate } from "@/lib/format";
import { Button, Field, inputClass, Notice, textareaClass } from "@/components/admin/ui";

type Photo = { id: string; url: string | null };

/** `functions`: suggestions of a non-wedding occasion; absent for the wedding, which uses the built-in kinds. */
export function EventsEditor({ weddingId, events, functions, photos = [] }: { weddingId: string; events: ProjectEvent[]; functions?: OccasionText[]; photos?: Photo[] }) {
  const [editing, setEditing] = useState<string | "new" | null>(null);
  const [pending, start] = useTransition();
  const confirm = useConfirm();
  const [error, setError] = useState<string | null>(null);

  return (
    <div>
      {events.length === 0 && editing !== "new" && <p className="px-5 py-8 text-center text-sm text-fg-subtle">No functions yet.</p>}
      <ul className="divide-y divide-line">
        {events.map((e) =>
          editing === e.id ? (
            <li key={e.id}>
              <EventForm weddingId={weddingId} event={e} functions={functions} photos={photos} onDone={() => setEditing(null)} />
            </li>
          ) : (
            <li key={e.id} className="flex items-start gap-4 px-5 py-3">
              <div className="w-20 shrink-0 text-xs text-fg-subtle">
                {e.starts_at ? (
                  <>
                    <p className="font-medium text-fg">{formatDate(isoToIst(e.starts_at).date)}</p>
                    <p>
                      {isoToIst(e.starts_at).time}
                      {e.ends_at ? `–${isoToIst(e.ends_at).time}` : ""}
                    </p>
                  </>
                ) : (
                  "No date"
                )}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium">
                  {e.name.en}
                  {e.name.gu && <span lang="gu" className="ml-2 font-normal text-fg-subtle">{e.name.gu}</span>}
                </p>
                <p className="truncate text-xs text-fg-muted">{[e.venue_name, e.dress_code && `Dress: ${e.dress_code}`].filter(Boolean).join(" · ") || "No venue"}</p>
                {e.maps_url && (
                  <a href={e.maps_url} target="_blank" rel="noopener noreferrer nofollow" className="mt-0.5 inline-flex items-center gap-1 text-xs text-kumkum hover:underline">
                    <MapPin className="size-3" /> Map
                  </a>
                )}
              </div>
              <div className="flex gap-1">
                <button type="button" onClick={() => setEditing(e.id)} className="grid size-8 place-items-center rounded-lg text-fg-subtle hover:bg-surface-3 hover:text-fg" aria-label={`Edit ${e.name.en}`}>
                  <Pencil className="size-4" />
                </button>
                <button
                  type="button"
                  disabled={pending}
                  onClick={async () => {
                    if (!(await confirm({ title: `Delete “${e.name.en}”?`, description: "The function is removed from the website and the Kankotri.", confirmLabel: "Delete function" }))) return;
                    start(async () => {
                      const r = await deleteEvent(weddingId, e.id);
                      setError(r.error ?? null);
                    });
                  }}
                  className="grid size-8 place-items-center rounded-lg text-fg-subtle hover:bg-danger-soft hover:text-danger"
                  aria-label={`Delete ${e.name.en}`}
                >
                  <Trash2 className="size-4" />
                </button>
              </div>
            </li>
          ),
        )}
      </ul>
      {error && (
        <div className="px-5 pb-3">
          <Notice tone="error">{error}</Notice>
        </div>
      )}
      {editing === "new" ? (
        <div className="border-t border-line">
          <EventForm weddingId={weddingId} functions={functions} photos={photos} onDone={() => setEditing(null)} />
        </div>
      ) : (
        <div className="border-t border-line px-5 py-3">
          <Button variant="secondary" onClick={() => setEditing("new")}>
            <Plus className="size-4" aria-hidden /> Add function
          </Button>
        </div>
      )}
    </div>
  );
}

function EventForm({ weddingId, event, functions, photos, onDone }: { weddingId: string; event?: ProjectEvent; functions?: OccasionText[]; photos: Photo[]; onDone: () => void }) {
  const action = saveEvent.bind(null, weddingId, event?.id ?? null);
  const [state, formAction, pending] = useActionState<ActionState, FormData>(action, {});
  useEffect(() => {
    if (state.ok) onDone();
  }, [state.ok, onDone]);

  const start = isoToIst(event?.starts_at ?? null);
  const end = isoToIst(event?.ends_at ?? null);
  const init: Record<string, string> = {
    kind: event?.kind ?? (functions ? "custom" : "ceremony"),
    name_en: event?.name.en ?? "",
    name_gu: event?.name.gu ?? "",
    name_hi: event?.name.hi ?? "",
    date: start.date,
    start_time: start.time,
    end_time: end.time,
    venue_name: event?.venue_name ?? "",
    address: event?.address ?? "",
    maps_url: event?.maps_url ?? "",
    dress_code: event?.dress_code ?? "",
    description: event?.description?.en ?? "",
    tagline: event?.details?.tagline?.en ?? "",
    image_upload_id: event?.image_upload_id ?? "",
  };
  const v = (k: string) => state.values?.[k] ?? init[k];
  const err = (k: string) => state.fieldErrors?.[k];
  const [kind, setKind] = useState(v("kind"));
  const [nameEn, setNameEn] = useState(v("name_en"));
  const [nameGu, setNameGu] = useState(v("name_gu"));
  const [nameHi, setNameHi] = useState(v("name_hi"));
  const suggestion = functions?.findIndex((f) => f.en === nameEn) ?? -1;
  const [image, setImage] = useState(v("image_upload_id"));
  const [program, setProgram] = useState<{ time: string; title: string }[]>(() => (event?.details?.program ?? []).map((p) => ({ time: p.time, title: p.title.en ?? "" })));
  const [colors, setColors] = useState<{ name: string; hex: string }[]>(() => event?.details?.colors ?? []);

  return (
    <form action={formAction} className="space-y-3 bg-surface-2 p-5" noValidate>
      <div className="grid gap-3 sm:grid-cols-2">
        {functions ? (
          <>
            <input type="hidden" name="kind" value={kind} />
            {functions.length > 0 && (
              <Field label="Function" name="suggestion">
                <select
                  id="suggestion"
                  value={suggestion < 0 ? "" : suggestion}
                  onChange={(e) => {
                    const f = e.target.value ? functions[Number(e.target.value)] : { en: "", gu: "", hi: "" };
                    setNameEn(f.en);
                    setNameGu(f.gu);
                    setNameHi(f.hi);
                    setKind("custom");
                  }}
                  className={inputClass}
                >
                  <option value="">Other (type the name)</option>
                  {functions.map((f, i) => (
                    <option key={f.en} value={i}>
                      {f.en}
                    </option>
                  ))}
                </select>
              </Field>
            )}
          </>
        ) : (
          <Field label="Type" name="kind">
            <select
              id="kind"
              name="kind"
              value={kind}
              onChange={(e) => {
                const k = e.target.value as (typeof eventKinds)[number];
                if (!nameEn || eventKinds.some((x) => eventKindLabels[x].en === nameEn)) setNameEn(k === "custom" ? "" : eventKindLabels[k].en);
                setKind(k);
              }}
              className={inputClass}
            >
              {eventKinds.map((k) => (
                <option key={k} value={k}>
                  {eventKindLabels[k].en}
                </option>
              ))}
            </select>
          </Field>
        )}
        <Field label="Name (English)" name="name_en" error={err("name_en")}>
          <input id="name_en" name="name_en" value={nameEn} onChange={(e) => setNameEn(e.target.value)} className={inputClass} />
        </Field>
        <Field label="Name (Gujarati)" name="name_gu">
          <input id="name_gu" name="name_gu" lang="gu" value={nameGu} onChange={(e) => setNameGu(e.target.value)} placeholder={kind !== "custom" ? eventKindLabels[kind as (typeof eventKinds)[number]].gu : ""} className={inputClass} />
        </Field>
        <Field label="Name (Hindi)" name="name_hi">
          <input id="name_hi" name="name_hi" lang="hi" value={nameHi} onChange={(e) => setNameHi(e.target.value)} placeholder={kind !== "custom" ? eventKindLabels[kind as (typeof eventKinds)[number]].hi : ""} className={inputClass} />
        </Field>
      </div>
      <div className="grid gap-3 sm:grid-cols-3">
        <Field label="Date" name="date" error={err("date")}>
          <input id="date" name="date" type="date" defaultValue={v("date")} className={inputClass} />
        </Field>
        <Field label="Starts (IST)" name="start_time" error={err("start_time")}>
          <input id="start_time" name="start_time" type="time" defaultValue={v("start_time")} className={inputClass} />
        </Field>
        <Field label="Ends (IST)" name="end_time" error={err("end_time")}>
          <input id="end_time" name="end_time" type="time" defaultValue={v("end_time")} className={inputClass} />
        </Field>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="Venue" name="venue_name">
          <input id="venue_name" name="venue_name" defaultValue={v("venue_name")} className={inputClass} />
        </Field>
        <Field label="Dress code" name="dress_code">
          <input id="dress_code" name="dress_code" defaultValue={v("dress_code")} className={inputClass} />
        </Field>
      </div>
      <Field label="Address" name="address">
        <input id="address" name="address" defaultValue={v("address")} className={inputClass} />
      </Field>
      <Field label="Google Maps link" name="maps_url" error={err("maps_url")}>
        <input id="maps_url" name="maps_url" type="url" defaultValue={v("maps_url")} placeholder="https://maps.app.goo.gl/…" className={inputClass} />
      </Field>
      <Field label="Note / couplet (shown on the event page)" name="description">
        <textarea id="description" name="description" rows={2} defaultValue={v("description")} className={textareaClass} />
      </Field>
      <Field label="Tagline (optional)" name="tagline" hint="Small line above the name, e.g. “The evening before”">
        <input id="tagline" name="tagline" defaultValue={v("tagline")} maxLength={80} className={inputClass} />
      </Field>

      <input type="hidden" name="image_upload_id" value={image} />
      {photos.length > 0 && (
        <fieldset>
          <legend className="text-sm font-medium">Photo for this function (optional)</legend>
          <div className="mt-2 flex gap-2 overflow-x-auto pb-1">
            <button type="button" onClick={() => setImage("")} className={`grid size-16 shrink-0 place-items-center rounded-lg border text-xs ${!image ? "border-kumkum" : "border-line-strong"}`}>None</button>
            {photos.map((ph) => (
              <button key={ph.id} type="button" onClick={() => setImage(ph.id)} className={`size-16 shrink-0 overflow-hidden rounded-lg border-2 ${image === ph.id ? "border-kumkum" : "border-transparent"}`} aria-pressed={image === ph.id} aria-label="Use this photo">
                {/* eslint-disable-next-line @next/next/no-img-element -- signed URL */}
                {ph.url && <img src={ph.url} alt="" className="size-full object-cover" />}
              </button>
            ))}
          </div>
        </fieldset>
      )}

      <input type="hidden" name="program" value={JSON.stringify(program.filter((p) => p.time.trim() && p.title.trim()))} />
      <fieldset>
        <legend className="text-sm font-medium">Programme (optional)</legend>
        <div className="mt-2 space-y-2">
          {program.map((it, i) => (
            <div key={i} className="flex gap-2">
              <input value={it.time} onChange={(e) => setProgram((p) => p.map((x, j) => (j === i ? { ...x, time: e.target.value } : x)))} placeholder="7:00 PM" maxLength={40} className={`${inputClass} w-32`} aria-label="Time" />
              <input value={it.title} onChange={(e) => setProgram((p) => p.map((x, j) => (j === i ? { ...x, title: e.target.value } : x)))} placeholder="Welcome drinks" maxLength={120} className={inputClass} aria-label="What happens" />
              <button type="button" onClick={() => setProgram((p) => p.filter((_, j) => j !== i))} className="px-2 text-fg-subtle hover:text-danger" aria-label="Remove">×</button>
            </div>
          ))}
          {program.length < 12 && <button type="button" onClick={() => setProgram((p) => [...p, { time: "", title: "" }])} className="text-sm text-kumkum hover:underline">+ Add item</button>}
        </div>
      </fieldset>

      <input type="hidden" name="colors" value={JSON.stringify(colors.filter((c) => c.name.trim()))} />
      <fieldset>
        <legend className="text-sm font-medium">Colours to wear (optional)</legend>
        <div className="mt-2 flex flex-wrap gap-2">
          {colors.map((c, i) => (
            <div key={i} className="flex items-center gap-1 rounded-lg border border-line-strong p-1">
              <input type="color" value={c.hex} onChange={(e) => setColors((cs) => cs.map((x, j) => (j === i ? { ...x, hex: e.target.value } : x)))} className="h-8 w-9 cursor-pointer" aria-label="Colour" />
              <input value={c.name} onChange={(e) => setColors((cs) => cs.map((x, j) => (j === i ? { ...x, name: e.target.value } : x)))} placeholder="Rani pink" maxLength={30} className="h-8 w-24 rounded border border-line-strong px-2 text-sm" aria-label="Colour name" />
              <button type="button" onClick={() => setColors((cs) => cs.filter((_, j) => j !== i))} className="px-1 text-fg-subtle hover:text-danger" aria-label="Remove colour">×</button>
            </div>
          ))}
          {colors.length < 8 && <button type="button" onClick={() => setColors((cs) => [...cs, { name: "", hex: "#c2185b" }])} className="text-sm text-kumkum hover:underline">+ Add colour</button>}
        </div>
      </fieldset>

      {state.error && <Notice tone="error">{state.error}</Notice>}
      <div className="flex justify-end gap-2">
        <Button type="button" variant="ghost" onClick={onDone}>
          Cancel
        </Button>
        <Button type="submit" pending={pending}>
          {pending ? "Saving…" : event ? "Save function" : "Add function"}
        </Button>
      </div>
    </form>
  );
}
