import { cn } from "@/lib/utils";

/**
 * Skeleton primitives. Each one matches the size of the real element it stands in for
 * (same heights, paddings and radii as src/components/admin/ui.tsx), so nothing moves
 * when content replaces it. Server-renderable, no JS. Pulse is disabled for reduced motion.
 */

export function Skeleton({ className, ...props }: React.ComponentProps<"div">) {
  return <div aria-hidden className={cn("wz-skeleton rounded-md", className)} {...props} />;
}

/** One line of text. `size` matches the line height of the text it replaces. */
export function SkeletonText({ width = "w-40", size = "sm", className }: { width?: string; size?: "xs" | "sm" | "base" | "lg" | "2xl"; className?: string }) {
  const h = { xs: "h-3", sm: "h-3.5", base: "h-4", lg: "h-5", "2xl": "h-7" }[size];
  const box = { xs: "h-4", sm: "h-5", base: "h-6", lg: "h-7", "2xl": "h-8" }[size];
  return (
    <div aria-hidden className={cn("flex items-center", box, className)}>
      <Skeleton className={cn(h, width, "rounded")} />
    </div>
  );
}

export function SkeletonAvatar({ className }: { className?: string }) {
  return <Skeleton className={cn("size-8 shrink-0 rounded-full", className)} />;
}

/** PageTitle stand-in: optional back link, title, optional description. */
export function SkeletonPageTitle({ back = false, description = false, actions = 0 }: { back?: boolean; description?: boolean; actions?: number }) {
  return (
    <header aria-hidden className="mb-6">
      {back && <SkeletonText width="w-20" />}
      <div className="mt-1 flex flex-wrap items-end justify-between gap-4">
        <div>
          <SkeletonText size="2xl" width="w-56" />
          {description && <SkeletonText width="w-80" className="mt-1" />}
        </div>
        {actions > 0 && (
          <div className="flex gap-2">
            {Array.from({ length: actions }).map((_, i) => (
              <Skeleton key={i} className="h-10 w-24 rounded-lg" />
            ))}
          </div>
        )}
      </div>
    </header>
  );
}

/** Card stand-in with the same border, radius and header as <Card>. */
export function SkeletonCard({ title = true, className, children }: { title?: boolean; className?: string; children?: React.ReactNode }) {
  return (
    <section aria-hidden className={cn("rounded-xl border border-black/[0.06] bg-white", className)}>
      {title && (
        <div className="flex items-center border-b border-black/[0.06] px-5 py-3.5">
          <SkeletonText width="w-32" />
        </div>
      )}
      {children ?? (
        <div className="space-y-3 p-5">
          <SkeletonText width="w-3/4" />
          <SkeletonText width="w-1/2" />
          <SkeletonText width="w-2/3" />
        </div>
      )}
    </section>
  );
}

/** Table rows inside a card: header row + `rows` body rows (row height = px-5 py-3 text-sm with a 2-line cell). */
export function SkeletonTable({ rows = 8, cols = 5, twoLine = false, className }: { rows?: number; cols?: number; twoLine?: boolean; className?: string }) {
  return (
    <div aria-hidden className={cn("overflow-hidden rounded-xl border border-black/[0.06] bg-white", className)}>
      <div className="flex gap-6 border-b border-black/[0.06] px-5 py-2.5">
        {Array.from({ length: cols }).map((_, i) => (
          <SkeletonText key={i} size="xs" width={i === 0 ? "w-24" : "w-16"} className="flex-1" />
        ))}
      </div>
      <div className="divide-y divide-black/[0.05]">
        {Array.from({ length: rows }).map((_, r) => (
          <div key={r} className="flex items-center gap-6 px-5 py-3">
            {Array.from({ length: cols }).map((_, c) => (
              <div key={c} className="flex-1">
                <SkeletonText width={c === 0 ? "w-36" : c % 2 ? "w-20" : "w-24"} />
                {twoLine && c === 0 && <SkeletonText size="xs" width="w-20" />}
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

/** Stat tile: label + value (matches the bordered <dl> tiles on dashboard and payments). */
export function SkeletonStat({ className }: { className?: string }) {
  return (
    <div aria-hidden className={cn("bg-white p-4", className)}>
      <SkeletonText size="xs" width="w-20" />
      <SkeletonText size="lg" width="w-24" className="mt-1" />
    </div>
  );
}

export function SkeletonStatRow({ count = 4, className }: { count?: number; className?: string }) {
  return (
    <div aria-hidden className={cn("grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-black/[0.06] bg-black/[0.06]", count >= 4 ? "sm:grid-cols-4" : "sm:grid-cols-3", className)}>
      {Array.from({ length: count }).map((_, i) => (
        <SkeletonStat key={i} />
      ))}
    </div>
  );
}

/** Form field: label + 40px input (same as <Field> + inputClass). */
export function SkeletonField({ tall = false, className }: { tall?: boolean; className?: string }) {
  return (
    <div aria-hidden className={className}>
      <SkeletonText width="w-24" />
      <Skeleton className={cn("mt-1.5 w-full rounded-lg", tall ? "h-24" : "h-10")} />
    </div>
  );
}

/** A row of filter pills / tabs. */
export function SkeletonTabs({ count = 4, className }: { count?: number; className?: string }) {
  return (
    <div aria-hidden className={cn("flex gap-1", className)}>
      {Array.from({ length: count }).map((_, i) => (
        <Skeleton key={i} className="h-8 w-20 rounded-lg" />
      ))}
    </div>
  );
}

/** Screen-reader announcement for a loading region. */
export function LoadingLabel({ children = "Loading…" }: { children?: React.ReactNode }) {
  return (
    <span role="status" className="sr-only">
      {children}
    </span>
  );
}
