"use client";

import { useActionState, useEffect, useState, useTransition } from "react";
import { MapPin, Pencil, Plus, Trash2 } from "lucide-react";
import { deleteEvent, saveEvent } from "@/features/projects/actions";
import { isoToIst } from "@/features/projects/schema";
import type { ProjectEvent } from "@/features/projects/queries";
import { eventKindLabels, eventKinds } from "@/features/inquiries/form-schema";
import type { ActionState } from "@/features/customers/schema";
import { formatDate } from "@/lib/format";
import { Button, Field, inputClass, Notice, textareaClass } from "@/components/admin/ui";

export function EventsEditor({ weddingId, events }: { weddingId: string; events: ProjectEvent[] }) {
  const [editing, setEditing] = useState<string | "new" | null>(null);
  const [pending, start] = useTransition();
  const [error, setError] = useState<string | null>(null);

  return (
    <div>
      {events.length === 0 && editing !== "new" && <p className="px-5 py-8 text-center text-sm text-black/45">No functions yet.</p>}
      <ul className="divide-y divide-black/[0.05]">
        {events.map((e) =>
          editing === e.id ? (
            <li key={e.id}>
              <EventForm weddingId={weddingId} event={e} onDone={() => setEditing(null)} />
            </li>
          ) : (
            <li key={e.id} className="flex items-start gap-4 px-5 py-3">
              <div className="w-20 shrink-0 text-xs text-black/50">
                {e.starts_at ? (
                  <>
                    <p className="font-medium text-ink">{formatDate(isoToIst(e.starts_at).date)}</p>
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
                  {e.name.gu && <span lang="gu" className="ml-2 font-normal text-black/50">{e.name.gu}</span>}
                </p>
                <p className="truncate text-xs text-black/55">{[e.venue_name, e.dress_code && `Dress: ${e.dress_code}`].filter(Boolean).join(" · ") || "No venue"}</p>
                {e.maps_url && (
                  <a href={e.maps_url} target="_blank" rel="noopener noreferrer nofollow" className="mt-0.5 inline-flex items-center gap-1 text-xs text-kumkum hover:underline">
                    <MapPin className="size-3" /> Map
                  </a>
                )}
              </div>
              <div className="flex gap-1">
                <button type="button" onClick={() => setEditing(e.id)} className="grid size-8 place-items-center rounded-lg text-black/45 hover:bg-black/[0.05] hover:text-ink" aria-label={`Edit ${e.name.en}`}>
                  <Pencil className="size-4" />
                </button>
                <button
                  type="button"
                  disabled={pending}
                  onClick={() => {
                    if (!confirm(`Delete “${e.name.en}”?`)) return;
                    start(async () => {
                      const r = await deleteEvent(weddingId, e.id);
                      setError(r.error ?? null);
                    });
                  }}
                  className="grid size-8 place-items-center rounded-lg text-black/45 hover:bg-red-50 hover:text-red-600"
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
        <div className="border-t border-black/[0.06]">
          <EventForm weddingId={weddingId} onDone={() => setEditing(null)} />
        </div>
      ) : (
        <div className="border-t border-black/[0.06] px-5 py-3">
          <Button variant="secondary" onClick={() => setEditing("new")}>
            <Plus className="size-4" aria-hidden /> Add function
          </Button>
        </div>
      )}
    </div>
  );
}

function EventForm({ weddingId, event, onDone }: { weddingId: string; event?: ProjectEvent; onDone: () => void }) {
  const action = saveEvent.bind(null, weddingId, event?.id ?? null);
  const [state, formAction, pending] = useActionState<ActionState, FormData>(action, {});
  useEffect(() => {
    if (state.ok) onDone();
  }, [state.ok, onDone]);

  const start = isoToIst(event?.starts_at ?? null);
  const end = isoToIst(event?.ends_at ?? null);
  const init: Record<string, string> = {
    kind: event?.kind ?? "ceremony",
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
  };
  const v = (k: string) => state.values?.[k] ?? init[k];
  const err = (k: string) => state.fieldErrors?.[k];
  const [kind, setKind] = useState(v("kind"));
  const [nameEn, setNameEn] = useState(v("name_en"));

  return (
    <form action={formAction} className="space-y-3 bg-black/[0.015] p-5" noValidate>
      <div className="grid gap-3 sm:grid-cols-2">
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
        <Field label="Name (English)" name="name_en" error={err("name_en")}>
          <input id="name_en" name="name_en" value={nameEn} onChange={(e) => setNameEn(e.target.value)} className={inputClass} />
        </Field>
        <Field label="Name (Gujarati)" name="name_gu">
          <input id="name_gu" name="name_gu" lang="gu" defaultValue={v("name_gu")} placeholder={kind !== "custom" ? eventKindLabels[kind as (typeof eventKinds)[number]].gu : ""} className={inputClass} />
        </Field>
        <Field label="Name (Hindi)" name="name_hi">
          <input id="name_hi" name="name_hi" lang="hi" defaultValue={v("name_hi")} placeholder={kind !== "custom" ? eventKindLabels[kind as (typeof eventKinds)[number]].hi : ""} className={inputClass} />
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
      {state.error && <Notice tone="error">{state.error}</Notice>}
      <div className="flex justify-end gap-2">
        <Button type="button" variant="ghost" onClick={onDone}>
          Cancel
        </Button>
        <Button type="submit" disabled={pending}>
          {pending ? "Saving…" : event ? "Save function" : "Add function"}
        </Button>
      </div>
    </form>
  );
}
