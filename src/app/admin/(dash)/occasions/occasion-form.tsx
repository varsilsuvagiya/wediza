"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Plus, Trash2 } from "lucide-react";
import { saveOccasion } from "@/features/occasions/actions";
import { DEFAULT_OCCASION, occasionStatuses, optionalFormFields, type Occasion, type OccasionStatus, type OccasionText } from "@/lib/occasions";
import { useUnsavedChanges } from "@/components/admin/unsaved-guard";
import { Button, Card, Field, inputClass, labelClass, Notice, selectClass } from "@/components/admin/ui";
import type { DesignOption, PackageOption } from "./shared";

const fieldLabels: Record<(typeof optionalFormFields)[number], string> = {
  groom_parents: "Parents of person 1",
  bride_parents: "Parents of person 2",
  wedding_time: "Muhurat / time",
  events: "Functions",
  styles: "Styles they like",
  color_palette: "Preferred colours",
  reference_images: "Reference designs",
  couple_photos: "Photographs",
  family_photos: "Family photographs",
  music: "Song",
  special_message: "Message for guests",
};

const blank: OccasionText = { en: "", gu: "", hi: "" };
const languages = [["en", "English"], ["gu", "Gujarati"], ["hi", "Hindi"]] as const;
const toggle = <T,>(list: T[], item: T) => (list.includes(item) ? list.filter((x) => x !== item) : [...list, item]);

type State = Omit<Occasion, "people" | "sort_order"> & {
  /** Both are kept while editing, so switching person 2 off and on doesn't lose the text. */
  person1: OccasionText;
  person2: OccasionText;
  two: boolean;
  sort_order: string;
  designs: string[];
  packages: string[];
};

export function OccasionForm({ initial, nextOrder, designs, packages }: { initial: Occasion | null; nextOrder: number; designs: DesignOption[]; packages: PackageOption[] }) {
  const router = useRouter();
  const [s, setS] = useState<State>(() => ({
    slug: initial?.slug ?? "",
    name: initial?.name ?? blank,
    date_label: initial?.date_label ?? blank,
    functions: initial?.functions ?? [],
    hidden_fields: initial?.hidden_fields ?? [],
    kankotri: initial?.kankotri ?? false,
    status: initial?.status ?? "draft",
    person1: initial?.people[0] ?? blank,
    person2: initial?.people[1] ?? blank,
    two: (initial?.people.length ?? 2) === 2,
    sort_order: String(nextOrder),
    designs: designs.filter((d) => d.checked).map((d) => d.key),
    packages: packages.filter((p) => p.checked).map((p) => p.id),
  }));
  const current = JSON.stringify(s);
  const [saved, setSaved] = useState(current);
  const [msg, setMsg] = useState<{ tone: "success" | "error"; text: string } | null>(null);
  const [pending, start] = useTransition();
  const dirty = current !== saved;
  useUnsavedChanges(dirty, "Your changes to this occasion have not been saved and will be lost.");

  const set = (patch: Partial<State>) => {
    setS((prev) => ({ ...prev, ...patch }));
    setMsg(null);
  };
  const isWedding = initial?.slug === DEFAULT_OCCASION;
  const available = designs.filter((d) => d.status !== null).map((d) => d.key);

  function save() {
    const { person1, person2, two, sort_order, designs: designKeys, packages: packageIds, ...rest } = s;
    const occasion = {
      ...rest,
      people: two ? [person1, person2] : [person1],
      functions: s.functions.filter((f) => f.en.trim() || f.gu.trim() || f.hi.trim()),
      sort_order: Number(sort_order),
    };
    start(async () => {
      const r = await saveOccasion(initial?.slug ?? null, occasion, { designs: designKeys, packages: packageIds });
      if (r.error) return setMsg({ tone: "error", text: r.error });
      setSaved(current);
      setMsg({ tone: "success", text: "Saved." });
      if (!initial) router.replace(`/admin/occasions/${s.slug.trim()}`);
    });
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        save();
      }}
    >
      {/* Locked while saving: edits made then would be marked as saved without being sent. */}
      <fieldset disabled={pending} className="min-w-0 space-y-6">
        <Card title="Basics">
          <div className="space-y-5 p-5">
            <div className="grid gap-4 sm:grid-cols-3">
              <Field label="Slug" name="slug" hint={initial ? "Can't be changed." : "Lowercase letters, numbers and hyphens. Can't be changed later."}>
                <input id="slug" required maxLength={40} pattern="[a-z0-9]+(-[a-z0-9]+)*" placeholder="baby-shower" value={s.slug} disabled={!!initial} onChange={(e) => set({ slug: e.target.value })} className={inputClass} />
              </Field>
              <Field label="Status" name="status" hint={isWedding ? "The wedding is always active." : "Active needs at least one design. Archive an occasion to stop offering it."}>
                <select id="status" value={s.status} disabled={isWedding} onChange={(e) => set({ status: e.target.value as OccasionStatus })} className={`${selectClass} capitalize`}>
                  {occasionStatuses.map((x) => (
                    <option key={x} value={x}>
                      {x}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="Sort order" name="sort_order" hint="Lower numbers come first.">
                <input id="sort_order" type="number" required min={0} max={9999} step={1} value={s.sort_order} onChange={(e) => set({ sort_order: e.target.value })} className={inputClass} />
              </Field>
            </div>
            <p className="text-xs text-fg-subtle">English is required below. Gujarati and Hindi use the English text when left empty.</p>
            <TextFields id="name" label="Name" value={s.name} onChange={(name) => set({ name })} />
            <TextFields id="date_label" label="Date label" value={s.date_label} onChange={(date_label) => set({ date_label })} />
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={s.kankotri} onChange={(e) => set({ kankotri: e.target.checked })} className="accent-kumkum" /> Offer the printed kankotri
            </label>
          </div>
        </Card>

        <Card title="People">
          <div className="space-y-5 p-5">
            <TextFields id="person1" label="Person 1" value={s.person1} onChange={(person1) => set({ person1 })} />
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={s.two} disabled={isWedding} onChange={(e) => set({ two: e.target.checked })} className="accent-kumkum" /> The invitation is about two people
            </label>
            {s.two && <TextFields id="person2" label="Person 2" value={s.person2} onChange={(person2) => set({ person2 })} />}
          </div>
        </Card>

        <Card title="Suggested functions">
          <div className="space-y-3 p-5">
            <p className="text-xs text-fg-subtle">
              {isWedding
                ? "Leave empty to use the built-in wedding functions (Haldi, Mehndi, Garba, …)."
                : "Offered in the customer form. With an empty list, customers type each function's name themselves."}
            </p>
            {s.functions.map((f, i) => (
              <div key={i} className="flex items-end gap-2">
                <div className="min-w-0 flex-1">
                  <TextFields id={`function-${i}`} label={`Function ${i + 1}`} value={f} required={!!(f.gu.trim() || f.hi.trim())} onChange={(v) => set({ functions: s.functions.map((x, j) => (j === i ? v : x)) })} />
                </div>
                <Button type="button" variant="ghost" size="icon" aria-label={`Remove function ${i + 1}`} onClick={() => set({ functions: s.functions.filter((_, j) => j !== i) })}>
                  <Trash2 aria-hidden />
                </Button>
              </div>
            ))}
            <Button type="button" variant="secondary" size="sm" disabled={s.functions.length >= 20} onClick={() => set({ functions: [...s.functions, blank] })}>
              <Plus aria-hidden /> Add function
            </Button>
          </div>
        </Card>

        <Card title="Customer form">
          <fieldset className="p-5">
            <legend className="sr-only">Fields switched off by default</legend>
            <p className="mb-3 text-xs text-fg-subtle">Tick the fields to switch off by default. You can still turn them on when you send a form.</p>
            <div className="grid gap-2 text-sm sm:grid-cols-2 lg:grid-cols-3">
              {optionalFormFields.map((k) => (
                <label key={k} className="flex items-center gap-2">
                  <input type="checkbox" checked={s.hidden_fields.includes(k)} onChange={() => set({ hidden_fields: toggle(s.hidden_fields, k) })} className="accent-kumkum" /> {fieldLabels[k]}
                </label>
              ))}
            </div>
          </fieldset>
        </Card>

        <Card
          title={`Designs (${s.designs.length} of ${designs.length})`}
          actions={
            <div className="flex gap-1">
              <Button type="button" variant="ghost" size="sm" onClick={() => set({ designs: available })}>
                Select all
              </Button>
              <Button type="button" variant="ghost" size="sm" onClick={() => set({ designs: [] })}>
                Clear
              </Button>
            </div>
          }
        >
          <div className="grid gap-2 p-5 text-sm sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
            {designs.map((d) => (
              <label key={d.key} className="flex items-center gap-2">
                <input type="checkbox" checked={s.designs.includes(d.key)} disabled={d.status === null} onChange={() => set({ designs: toggle(s.designs, d.key) })} className="accent-kumkum" />
                <span>
                  {d.name}
                  {d.status !== "active" && <span className="text-xs text-fg-subtle"> ({d.status ?? "not in DB"})</span>}
                </span>
              </label>
            ))}
          </div>
        </Card>

        <Card title="Packages">
          <div className="grid gap-2 p-5 text-sm sm:grid-cols-3">
            {packages.length === 0 && <p className="text-fg-subtle">No packages yet.</p>}
            {packages.map((p) => (
              <label key={p.id} className="flex items-center gap-2">
                <input type="checkbox" checked={s.packages.includes(p.id)} onChange={() => set({ packages: toggle(s.packages, p.id) })} className="accent-kumkum" />
                <span>
                  {p.name}
                  {!p.active && <span className="text-xs text-fg-subtle"> (inactive)</span>}
                </span>
              </label>
            ))}
          </div>
        </Card>

        {msg && <Notice tone={msg.tone}>{msg.text}</Notice>}
        <Button type="submit" pending={pending}>
          {pending ? "Saving…" : initial ? "Save occasion" : "Create occasion"}
        </Button>
      </fieldset>
    </form>
  );
}

/** One text in English, Gujarati and Hindi. */
function TextFields({ id, label, value, onChange, required = true }: { id: string; label: string; value: OccasionText; onChange: (v: OccasionText) => void; required?: boolean }) {
  return (
    <div role="group" aria-labelledby={`${id}-label`}>
      <p id={`${id}-label`} className={labelClass}>
        {label}
      </p>
      <div className="mt-1.5 grid gap-2 sm:grid-cols-3">
        {languages.map(([lang, name]) => (
          <input
            key={lang}
            lang={lang}
            aria-label={`${label} in ${name}`}
            placeholder={name}
            maxLength={80}
            required={required && lang === "en"}
            value={value[lang]}
            onChange={(e) => onChange({ ...value, [lang]: e.target.value })}
            className={inputClass}
          />
        ))}
      </div>
    </div>
  );
}
