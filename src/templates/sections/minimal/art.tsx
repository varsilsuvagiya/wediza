import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * A photograph plate: monochrome by default (`colour` keeps the original). With no photo, a
 * typographic panel on soft stone (a giant initial or short mark) so layouts never show empty boxes.
 */
export function Plate({
  src,
  alt = "",
  mark,
  colour,
  eager,
  className,
  markClass,
  caption,
}: {
  src?: string | null;
  alt?: string;
  mark?: ReactNode;
  colour?: boolean;
  eager?: boolean;
  className?: string;
  markClass?: string;
  caption?: ReactNode;
}) {
  return (
    <figure className={cn("wzm-plate relative overflow-hidden", className)}>
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element -- storage URLs; optimised at upload time
        <img
          src={src}
          alt={alt}
          loading={eager ? "eager" : "lazy"}
          decoding="async"
          className={cn("wzm-img size-full object-cover", !colour && "wzm-mono")}
        />
      ) : (
        <div className="grid size-full place-items-center" aria-hidden>
          <span className={cn("w-display wzm-mark leading-none", markClass)}>{mark}</span>
        </div>
      )}
      {caption && <figcaption className="wzm-meta absolute bottom-3 left-3">{caption}</figcaption>}
    </figure>
  );
}

/** Fine hairline that draws from left to right as it scrolls into view (complete by default). */
export function Rule({ className, accent }: { className?: string; accent?: boolean }) {
  return <span className={cn("wzm-rule block h-px w-full", accent ? "bg-[var(--w-accent)]" : "bg-[var(--w-line-strong)]", className)} aria-hidden />;
}
