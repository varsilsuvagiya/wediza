import { Plus } from "lucide-react";

export function FaqList({ items }: { items: { q: string; a: string }[] }) {
  return (
    <div className="divide-y divide-hairline border-y border-hairline">
      {items.map((item) => (
        <details key={item.q} className="group py-5">
          <summary className="flex cursor-pointer list-none items-start justify-between gap-6 text-[1.05rem] font-medium text-ink [&::-webkit-details-marker]:hidden">
            {item.q}
            <Plus className="mt-1 size-4 shrink-0 text-kumkum transition-transform duration-300 group-open:rotate-45" aria-hidden />
          </summary>
          <p className="mt-3 max-w-2xl leading-relaxed text-muted-foreground">{item.a}</p>
        </details>
      ))}
    </div>
  );
}
