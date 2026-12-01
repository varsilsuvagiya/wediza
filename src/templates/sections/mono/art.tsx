import type { CSSProperties } from "react";
import { cn } from "@/lib/utils";
import { photoTreatment, safeUrl } from "../../engine/style";
import type { PhotoTreatment, WeddingData } from "../../engine/types";

/** Rendered black-and-white artwork (scripts/render/render-mono.mjs); portrait screens get portrait crops. */
export type ArtKind = "hall" | "doorway" | "stairs" | "window";
export const ART = (k: ArtKind) => ({
  d: `/templates/mono/${k}.webp`,
  m: `/templates/mono/${k}-m.webp`,
});

/** Template default when admin has not chosen a treatment: classic black and white. */
const DEFAULT: PhotoTreatment = "bw";

/**
 * A photograph with the admin's display treatment (original / B&W / high contrast / soft), or the
 * template artwork when there is no photo. Originals are never altered: the treatment is CSS.
 */
export function Frame({
  data,
  src,
  alt = "",
  art,
  pos,
  eager,
  className,
  imgClassName,
}: {
  data: Pick<WeddingData, "photoTreatment">;
  src?: string | null;
  alt?: string;
  art: ArtKind;
  pos?: string;
  eager?: boolean;
  className?: string;
  imgClassName?: string;
}) {
  const url = safeUrl(src);
  const style: CSSProperties | undefined = pos
    ? { objectPosition: pos }
    : undefined;
  return (
    <div
      className={cn(
        "wzk-frame relative overflow-hidden bg-[#202020]",
        className,
      )}
    >
      {url ? (
        // eslint-disable-next-line @next/next/no-img-element -- storage URLs; optimised at upload time
        <img
          src={url}
          alt={alt}
          loading={eager ? "eager" : "lazy"}
          decoding="async"
          data-treatment={photoTreatment(data, url, DEFAULT)}
          className={cn("size-full object-cover", imgClassName)}
          style={style}
        />
      ) : (
        <picture>
          <source media="(max-aspect-ratio: 1/1)" srcSet={ART(art).m} />
          <img
            src={ART(art).d}
            alt=""
            width={1920}
            height={1200}
            loading={eager ? "eager" : "lazy"}
            decoding="async"
            className={cn("size-full object-cover", imgClassName)}
            style={style}
          />
        </picture>
      )}
    </div>
  );
}

/** Film edge code: mono metadata separated by small squares, like the print along a film's edge. */
export function EdgeCode({
  items,
  className,
}: {
  items: (string | false | null | undefined)[];
  className?: string;
}) {
  return (
    <p
      className={cn(
        "wzk-code flex flex-wrap items-center gap-x-4 gap-y-1",
        className,
      )}
    >
      {items.filter(Boolean).map((t, i) => (
        <span key={i} className="flex items-center gap-4">
          {i > 0 && (
            <span
              className="inline-block size-1 bg-current opacity-60"
              aria-hidden
            />
          )}
          {t}
        </span>
      ))}
    </p>
  );
}

/** Row of sprocket holes (decorative). */
export function Sprockets({ className }: { className?: string }) {
  return <div className={cn("wzk-sprockets h-3", className)} aria-hidden />;
}
