import { Car, CloudSun, Hotel, Info, Plane, Train, type LucideIcon } from "lucide-react";
import { tr } from "../engine/style";
import type { TravelIcon } from "../engine/types";
import { Heading, Ornament, Shell, type SectionProps } from "./shared";

/** Generic sections that work with every design (styled only through the --w-* variables). */

export function Rituals(p: SectionProps) {
  const items = p.data.rituals ?? [];
  if (items.length === 0) return null;
  return (
    <Shell id="rituals" narrow>
      <Heading label={p.t.ritualsTitle} title={p.t.ritualsTitle} />
      <p className="w-body w-muted mx-auto mt-4 max-w-md text-center text-lg italic">{p.t.ritualsLede}</p>
      <ol className="mt-10 space-y-4">
        {items.map((r, i) => (
          <li key={i} className="w-surface w-radius border border-[var(--w-line)] px-6 py-7 text-center">
            <Ornament className="mb-3" />
            <h3 className="w-display text-2xl">{tr(r.title, p.locale)}</h3>
            {r.native && <p className="w-accent-text mt-1 text-lg">{r.native}</p>}
            <p className="w-body mt-3 text-[1.05rem] leading-relaxed">{tr(r.text, p.locale)}</p>
          </li>
        ))}
      </ol>
    </Shell>
  );
}

export function DressCode(p: SectionProps) {
  const events = p.data.events.filter((e) => e.dressCode || (e.colors?.length ?? 0) > 0);
  if (events.length === 0) return null;
  return (
    <Shell id="dresscode" narrow>
      <Heading label={p.t.dressCode} title={p.t.dressTitle} />
      <div className="mt-10 space-y-4">
        {events.map((e) => (
          <article key={e.id} className="w-surface w-radius border border-[var(--w-line)] px-6 py-7 text-center">
            <h3 className="w-display text-2xl">{tr(e.name, p.locale)}</h3>
            {e.dressCode && <p className="w-label mt-1">{e.dressCode}</p>}
            {(e.colors?.length ?? 0) > 0 && (
              <>
                <p className="w-label mt-6">{p.t.coloursWeLove}</p>
                <ul className="mt-4 flex flex-wrap justify-center gap-4">
                  {e.colors!.map((c) => (
                    <li key={c.name + c.hex} className="w-20 text-center">
                      <span
                        className="relative mx-auto block h-14 w-12 rotate-[-3deg] rounded-[3px_3px_10px_3px] shadow-md"
                        style={{ background: `linear-gradient(135deg, ${c.hex} 55%, color-mix(in oklab, ${c.hex} 70%, #fff) 70%, ${c.hex} 85%)` }}
                        aria-hidden
                      >
                        <span className="absolute top-1 left-1/2 size-1.5 -translate-x-1/2 rounded-full bg-[var(--w-accent)] shadow" />
                      </span>
                      <span className="w-body mt-2 block text-sm">{c.name}</span>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </article>
        ))}
      </div>
    </Shell>
  );
}

const icons: Record<TravelIcon, LucideIcon> = { plane: Plane, train: Train, car: Car, hotel: Hotel, weather: CloudSun, info: Info };

export function Travel(p: SectionProps) {
  const items = p.data.travel ?? [];
  if (items.length === 0) return null;
  return (
    <Shell id="travel" narrow>
      <Heading label={p.t.travelTitle} title={p.t.travelTitle} />
      <p className="w-body w-muted mx-auto mt-4 max-w-md text-center text-lg italic">{p.t.travelLede}</p>
      <ul className="mt-10 space-y-4">
        {items.map((it, i) => {
          const Icon = icons[it.icon] ?? Info;
          return (
            <li key={i} className="w-surface w-radius flex gap-5 border border-[var(--w-line)] p-6">
              <span className="grid size-14 shrink-0 place-items-center rounded-full border border-[var(--w-line)] text-[var(--w-accent-strong,var(--w-accent))]">
                <Icon className="size-6" aria-hidden />
              </span>
              <div>
                <h3 className="w-display text-xl">{tr(it.title, p.locale)}</h3>
                <p className="w-body mt-1 text-[1.02rem] leading-relaxed">{tr(it.text, p.locale)}</p>
              </div>
            </li>
          );
        })}
      </ul>
    </Shell>
  );
}
